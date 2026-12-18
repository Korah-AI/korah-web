"""Word-level expression for offline AC auditions, on 24 kHz speech."""
import re
import numpy as np
from scipy import signal,ndimage

LIGHT=set("a an the and of or to its it is are them can with from that this be how which what does do we i you in at for on their by your was as he she than".split())
FOCUS=set("only more less most fewer least first last but yet however instead never not why much many twice same different higher lower increase decrease one two three four five six seven eight nine ten".split())

def syllables(word):
    if word.isdigit():return 2 if len(word)>1 else 1
    return max(1,len(re.findall('[aeiouy]+',re.sub(r'(?<![l])e$','',word))))

def anchors(x,text):
    # Match expected vowel positions to detected syllable nuclei, monotonically.
    words=re.findall(r"[a-zA-Z0-9]+(?:['’][a-zA-Z]+)*",text.lower())
    if not words or len(x)<4800:return []
    band=signal.sosfilt(signal.butter(2,[200,3300],fs=24000,btype='bandpass',output='sos'),x)
    env=np.sqrt(np.maximum(0,ndimage.uniform_filter1d(band**2,960)))[::120]
    env=ndimage.gaussian_filter1d(env,2)
    peaks=signal.find_peaks(env,distance=15,prominence=.006)[0]
    if len(peaks)<2:return []
    mass=np.array([(.52 if w in LIGHT else 1.)*(.35+syllables(w)*.65+.045*len(w)) for w in words])
    pos=(np.cumsum(mass)-mass/2)/mass.sum()
    spoken=np.flatnonzero(env>.006)
    expected=spoken[0]+pos*(spoken[-1]-spoken[0])
    candidates=[]
    for i,w in enumerate(words):
        if w in LIGHT:continue
        first=spoken[0] if not i else (expected[i-1]+expected[i])/2
        last=spoken[-1] if i==len(words)-1 else (expected[i]+expected[i+1])/2
        near=peaks[(peaks>=first)&(peaks<last)]
        if not len(near):continue
        j=near[np.argmax(env[near]/(1+abs(near-expected[i])/36))]
        weight=(1.45 if w in FOCUS or w.isnumeric() else 1 if i==len(words)-1 else .74)
        candidates.append((int(j),weight,w))
    # Leave enough unstressed material between accents.
    keep=[]
    for j,v,w in sorted(candidates,key=lambda z:-z[1]):
        if all(abs(j-k)>=85 for k,_,_ in keep):keep.append((j,v,w))
    return sorted(keep)

def shape(x,text):
    """Move pitch, energy and vowel length together, avoiding changes to silent gaps."""
    import parselmouth as pm
    from parselmouth.praat import call
    n=len(x)
    intervals=np.arange(0,n,120)
    env=np.sqrt(np.maximum(0,ndimage.uniform_filter1d(x*x,720)))[::120]
    live=np.flatnonzero(env>.007)
    if len(live)<30:return x
    pitch=np.zeros(len(env))
    db=np.zeros(len(env))
    length=np.zeros(len(env))
    gaps=np.where(np.diff(live)>32)[0]+1
    sections=np.split(live,gaps)
    clauses=[s.strip() for s in re.split(r'(?<=[.!?,;:])\s+',text) if s.strip()]
    # Associate punctuation with the longest actual gaps; do not assume each
    # consonant closure or comma starts a new clause.
    if len(sections)!=len(clauses):
        if len(sections)>len(clauses):
            longest=np.sort(gaps[np.argsort(np.diff(live)[gaps-1])[-(len(clauses)-1):]]) if len(clauses)>1 else []
            sections=np.split(live,longest)
        else:
            clauses=[text]
            sections=[live]
    for frames,clause in zip(sections,clauses):
        a,b=frames[0],frames[-1]+1
        if b-a<40:continue
        t=np.arange(b-a)
        u=t/(b-a)
        # Ease into a syllable, peak early, let the end trail off.
        pitch[a:b]=np.interp(u,[0,.15,.47,.78,1],[.55,1.05,.2,.05,-.45])
        db[a:b]=np.interp(u,[0,.15,.55,.86,1],[-.9,.1,-.5,-1,-2.7])
        length[a:b]=-.024
        for j,w,word in anchors(x[a*120:b*120],clause):
            nucleus=np.exp(-.5*((t-j)/14)**2)
            lift=np.exp(-.5*((t-j+5)/21)**2)
            pitch[a:b]+=w*(1.65*lift-.55*np.exp(-.5*((t-j-36)/17)**2))
            db[a:b]+=w*1.42*nucleus
            length[a:b]+=w*.10*nucleus
        if clause.endswith((',',';')) or (b<live[-1] and clause.endswith('.') and a>live[0]):
            # Keep the thought moving when a supporting sentence follows.
            pitch[a:b]+=1.85*np.exp(-.5*((u-.91)/.10)**2)
        if clause.endswith('?'):
            pitch[a:b]+=1.15*np.exp(-.5*((u-.38)/.16)**2)
            length[a:b]+=.04
        if clause.lower().startswith(('but ','yet ','however ')):
            pitch[a:b]+=1.25*np.exp(-.5*((u-.35)/.11)**2)
            length[a:b]+=.065
    sound=pm.Sound(x,24000)
    manip=call(sound,'To Manipulation',.01,67,310)
    tier=call(manip,'Extract pitch tier')
    for i in range(1,call(tier,'Get number of points')+1):
        sec=call(tier,'Get time from index',i)
        hz=call(tier,'Get value at index',i)
        idx=min(len(pitch)-1,int(sec*200))
        delta=np.clip(pitch[idx],-.9,3.2)
        if hz>155:delta*=.38
        call(tier,'Remove point',i)
        call(tier,'Add point',sec,hz*2**(delta/12))
    call([tier,manip],'Replace pitch tier')
    dur=call(manip,'Extract duration tier')
    for i in range(0,len(env),4):
        call(dur,'Add point',i/200,1+length[i])
    call([dur,manip],'Replace duration tier')
    y=call(manip,'Get resynthesis (overlap-add)').values[0]
    at=np.r_[0,np.cumsum(1+length[:-1])]*120
    gain=np.interp(np.arange(len(y)),at,ndimage.gaussian_filter1d(db,4))
    y*=10**(gain/20)
    return y*min(.9/max(abs(y)),np.std(x)/max(np.std(y),1e-9))

