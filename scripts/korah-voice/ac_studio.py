"""Opt-in local audition tools. No network, lesson writes or reference alignment."""
from pathlib import Path
import re


from engine import Korah, RATE, ort, sf, HOME, np, ndimage, signal

def blend(x,y,w):
    z=w*x+(1-w)*y
    return (z*(w*np.linalg.norm(x)+(1-w)*np.linalg.norm(y))/np.linalg.norm(z)).astype('float32')

def load_ac(a,c):
    x,r=sf.read(a,dtype='float32')
    if r!=RATE or x.ndim!=1: raise ValueError('Expected mono 24k')
    enc=ort.InferenceSession(str(HOME/'speech_encoder.onnx'),providers=['CPUExecutionProvider'])
    cond,_,spk,_=enc.run(None,{'audio_values':x[None]})
    del enc
    m=Korah(match_reference=c)
    m.cond=blend(cond,m.cond,.65)
    m.spk=blend(spk,m.spk,.35)
    return m

def sampler(seed):
    rng=np.random.default_rng(seed)
    def select(scores,tokens):
        # Allow near ties to vary syllable length and stress. Keep endings stable.
        s=scores.astype(np.float64)
        top=np.argsort(s)[-12:][::-1]
        if top[0]==6562 or len(tokens)<4: return top[0]
        p=np.exp((s[top]-s[top[0]])/.72)
        p/=p.sum()
        p[np.cumsum(p)-p>.86]=0
        return rng.choice(top,p=p/p.sum())
    return select

def raw(model,text,seed=None):
    samples=model.synthesize(text,sampler=None if seed is None else sampler(seed),processor=lambda x:x)
    if not np.isfinite(samples).all() or np.std(samples)<.001: raise ValueError('Unusable output')
    return samples



def rms(x,window):
    return np.sqrt(np.maximum(0,ndimage.uniform_filter1d(x*x,window)))

def polish(x):
    """Smooth broadband shaping without fine STFT masks or phase reconstruction."""
    x=np.asarray(x,dtype=np.float64)
    x=signal.sosfiltfilt(signal.butter(2,63,fs=RATE,btype='highpass',output='sos'),x)
    x*=.09/max(np.std(x),1e-6)
    # Smooth the fizzy upper band during vowels but keep high-energy fricatives.
    high=signal.sosfiltfilt(signal.butter(3,4300,fs=RATE,btype='highpass',output='sos'),x)
    air=rms(high,480)
    body=rms(x,480)
    amount=np.interp(air/(body+.001),[.02,.09,.3,.7],[.26,.16,.035,.02])
    y=x-high*ndimage.uniform_filter1d(amount,720)
    hz=[0,90,145,330,540,900,1600,2450,3150,4150,5300,7000,9100,11000,12000]
    db=[-6,-.8,1.1,-1.8,-4.6,-4.7,-1.5,.2,.65,.3,1.1,1.45,.25,-6,-18]
    kernel=signal.firwin2(961,hz,10**(np.array(db)/20),fs=RATE)
    y=signal.fftconvolve(y,kernel,mode='same')
    # Slow, shallow leveling preserves natural changes in loudness.
    env=rms(y,1920)
    gain=np.interp(env,[0,.0006,.002,.025,.09,.21,.4],[.35,.6,.92,.88,.96,1,.84])
    # Attenuate loud sibilants only, leaving the quieter breath texture intact.
    deess=np.interp(air,[0,.022,.055,.1],[1,1,.84,.7])
    return y*ndimage.uniform_filter1d(gain,1200)*ndimage.uniform_filter1d(deess,480)

def inflect(x,phrases):
    """Lift the first stressed syllable and vary phrase endings using punctuation."""
    import parselmouth as pm
    from parselmouth.praat import call
    m=call(pm.Sound(x,sampling_frequency=RATE),'To Manipulation',.01,68,320)
    source=call(m,'Extract pitch tier')
    tier=call(m,'Extract pitch tier')
    for j in range(1,call(source,'Get number of points')+1):
        t=call(source,'Get time from index',j)
        for index,(start,stop,words) in enumerate(phrases):
            if not start<=t<=stop:continue
            u=(t-start)/(stop-start)
            question=words.endswith('?')
            contrast=bool(re.match(r'(?i)\s*(but|yet|instead|however|while|whereas)\b',words))
            ending=.85 if words.endswith((',',':',';')) else -.8
            lift=np.interp(u,[0,.14,.37,.58,.8,1],
                [.3,1.85 if question else 1.1,.15,1.4 if contrast else -.4,1.2 if contrast or question else .3,ending])
            if index and any(prev.endswith('?') for _,_,prev in phrases[:index]):
                lift+=np.interp(u,[0,.21,.47,.78,1],[.9,1.7,.3,1.15,.65])
            hz=call(source,'Get value at index',j)
            call(tier,'Remove point',j)
            call(tier,'Add point',t,hz*2**(lift/12))
            break
    call([tier,m],'Replace pitch tier')
    return call(m,'Get resynthesis (overlap-add)').values[0]

def cadence(x,text,breath_bank=(),expressive=False):
    """Find phrase boundaries locally, without timestamps from a target clip."""
    power=rms(x,480)[::240]
    voiced=np.flatnonzero(power>.008)
    if len(voiced)<10: raise ValueError('Silent take')
    cuts=[(a,b) for a,b in zip(voiced,voiced[1:]) if b-a>=13]
    # Estimate clause positions by syllable count, then snap to real pauses.
    spans=re.findall(r'[^,.?!;:]+[,.?!;:]*',re.sub(r'(?<=[0-9])[.,](?=[0-9])',' ',text))
    weights=np.array([max(1,len(re.findall('[aeiouy]+',s.lower()))) for s in spans])
    ends=np.cumsum(weights)/weights.sum()
    used=set()
    gaps=[]
    phrases=[]
    origin=voiced[0]
    for i,s in enumerate(spans[:-1]):
        expected=voiced[0]+(voiced[-1]-voiced[0])*ends[i]
        options=[(abs((a+b)/2-expected)-min(20,(b-a)/2),a,b) for a,b in cuts if a not in used and abs((a+b)/2-expected)<min(86,len(power)*.16)]
        if not options: continue
        _,a,b=min(options)
        if a<=origin:continue
        used.add(a)
        phrases.append((origin/100,a/100,s))
        origin=b
        target=77 if s.endswith('?') else 72 if s.endswith(('.','!')) else 49
        if i and spans[i-1].endswith('?'):target=48
        gaps.append((a,b,target))
    gaps.extend((a,b,58) for a,b in cuts if a not in used and b-a>90)
    phrases.append((origin/100,voiced[-1]/100,text.strip() if not spans else spans[-1]))
    if expressive:
        x=inflect(x,phrases)
    # Small changes in local playback speed at phrase boundaries. Smooth
    # interpolation keeps consonants intact and avoids phase-vocoder smear.
    rate=np.ones(len(power))
    gain=np.ones(len(power))
    start=voiced[0]
    for stop,nxt in sorted([(a,b) for a,b,_ in gaps]+[(voiced[-1],len(power))]):
        if stop-start>32:
            u=np.linspace(0,1,stop-start)
            rate[start:stop]=np.interp(u,[0,.13,.42,.69,.84,1],[.99,1.012,.985,1.018,.982,.951])
            gain[start:stop]=np.interp(u,[0,.12,.5,.72,.86,1],[.74,1.03,.97,1.02,.90,.65])
            if any(w.endswith('?') and end<=start/100 for _,end,w in phrases):
                gain[start:stop]*=np.interp(u,[0,.38,1],[.73,.83,.63])
                rate[start:stop]*=1.09
        start=nxt
    speaking_frames=voiced[-1]-voiced[0]-sum(b-a for a,b in cuts)
    if len(text.split())>=10:
        rate*=np.clip(speaking_frames/(len(text.split())*31),.929,1)
    # Short, low-level room breaths at sentence breaks only. Trim excess
    # silence from the middle, never the leading or trailing consonant.
    for a,b,target in sorted(gaps,reverse=True):
        n=target-(b-a)
        idx=(a+b)//2
        if power[idx]>.004:continue
        offset=idx*240
        if n>0:
            n=min(n,32)
            x=np.insert(x,offset,np.zeros(n*240))
            rate=np.insert(rate,idx,np.ones(n))
            gain=np.insert(gain,idx,np.ones(n))
        elif n<-8:
            left=idx+n//2
            right=left-n
            if np.max(power[left:right])>.004:continue
            x=np.r_[x[:left*240],x[right*240:]]
            rate=np.r_[rate[:left],rate[right:]]
            gain=np.r_[gain[:left],gain[right:]]
        else:
            n=0
        # Leave adjacent sentence breaks quiet. Repeating an inhale on each
        # short sentence sounds conspicuous even at a low level.
        recent=any(0<a-i<380 and t>=65 for i,_,t in gaps)
        if breath_bank and target>=65 and b+n-a>=46 and not recent:
            air=breath_bank[a%len(breath_bank)]
            width=min(len(air),(b+n-a-16)*240)
            air=air[:width]*np.hanning(width)**.5
            pos=(a+b+n)*120-width//2
            if np.std(air)>1e-6 and np.std(x[pos:pos+width])<.001:
                x[pos:pos+width]+=air*(.00065/np.std(air))
    ticks=np.arange(len(rate))*240
    speed=np.interp(np.arange(len(x)),ticks,ndimage.gaussian_filter1d(rate,4))
    x=x*np.interp(np.arange(len(x)),ticks,ndimage.gaussian_filter1d(gain,3))
    at=np.cumsum(1/speed)
    loc=np.interp(np.arange(1,at[-1]),at,np.arange(len(x)))
    y=ndimage.map_coordinates(x,[loc],order=3)
    active=np.flatnonzero(rms(y,480)>.004)
    y=y[max(0,active[0]-1900):active[-1]+4800]
    y[:180]*=np.linspace(0,1,180)
    y[-180:]*=np.linspace(1,0,180)
    return y*min(.081/np.std(y),.90/max(abs(y)))

def finish(samples,text,breath_bank=()):
    return cadence(polish(samples),text,breath_bank)




def breaths():
    f=HOME/'calm-lesson.wav'
    if not f.exists():return []
    x,r=sf.read(f)
    if r!=RATE or x.ndim!=1:return []
    bank=[x[round(a*RATE):round(b*RATE)] for a,b in [(7.21,7.6),(7.44,7.84)]]
    return [v for v in bank if len(v)>7200 and 0.0001<np.std(v)<.005]

def render(model,text,seed=17,*,word_stress=False):
    """Render spoken English chunks without target recordings or per-script cues."""
    from engine import phrases
    def generate(chunk):
        words=chunk.split()
        for pick in [seed,None]:
            try:
                x=raw(model,chunk,pick)
                sec=len(x)/RATE
                if sec<.145*len(words) or sec>2+.78*len(words):continue
                return x
            except ValueError:
                continue
        if len(words)<6:raise ValueError('Review incomplete take')
        midpoint=len(words)//2
        n=min((i for i in range(3,len(words)-2) if words[i-1][-1] in ',.;!?'),
              key=lambda i:abs(i-midpoint),default=midpoint)
        return np.r_[generate(' '.join(words[:n])),np.zeros(6000),generate(' '.join(words[n:]))]
    if not text.strip():raise ValueError('Empty script')
    bank=breaths()
    pieces=[]
    chunks=[]
    for sentence in re.split(r'(?<=[.?!])\s+',text.strip()):
        if chunks and len(chunks[-1].split())+len(sentence.split())<=28 and len(chunks[-1])+len(sentence)<230:
            chunks[-1]+=' '+sentence
        else:
            chunks.append(sentence)
    for chunk in (part for s in chunks for part in phrases(s)):
        if pieces:pieces.append(np.zeros(6000))
        clip=finish(generate(chunk),chunk,bank)
        if word_stress:
            from ac_stress import shape
            clip=shape(clip,chunk)
        pieces.append(clip)
    return np.concatenate(pieces)

if __name__=='__main__':
    import argparse
    parser=argparse.ArgumentParser(description='Offline audition only')
    parser.add_argument('script',type=Path)
    parser.add_argument('output',type=Path)
    parser.add_argument('--seed',type=int,default=17)
    parser.add_argument('--word-stress',action='store_true')
    parser.add_argument('--delivery',type=Path,help='Alternate local 24 kHz delivery sample')
    args=parser.parse_args()
    root=HOME.parent
    model=load_ac(args.delivery or root/'ap-media/voice-auditions/korah-pilot-0/preview-2.wav',root/'ap-media/voice-auditions/korah-pilot-3/original-1.wav')
    sf.write(args.output,render(model,args.script.read_text(encoding='utf-8-sig'),args.seed,
                                word_stress=args.word_stress),RATE,subtype='PCM_16')


