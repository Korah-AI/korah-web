"""Standalone delivery pass for 24 kHz IndexTTS auditions."""
import re
import numpy as np
from scipy import signal, ndimage
R=24000

def smooth_take(x,text,air=()):
    """Identify natural pause candidates and leave unvoiced consonants intact."""
    if x.ndim!=1 or not np.isfinite(x).all() or np.std(x)<.001:
        raise ValueError('Invalid voice take')
    x=x.astype(float)*(.083/np.std(x))
    # Apply a broad cut to boxy vowels while retaining crisp consonants.
    eq=signal.firwin2(641,[0,70,160,380,730,1350,2700,4000,6200,8400,11000,12000],
                      10**(np.array([-20,-1,.65,-.6,-1.8,-1.05,.25,.2,-.5,-.9,-4,-16])/20),fs=R)
    x=signal.fftconvolve(x,eq,mode='same')
    env=np.sqrt(np.maximum(0,ndimage.uniform_filter1d(x*x,480)))[::240]
    on=np.flatnonzero(env>.006)
    gaps=[(a,b) for a,b in zip(on,on[1:]) if b-a>=13]
    clauses=[s for s in re.split(r'(?<=[,;:.?!])\s+',text.strip()) if s]
    weights=np.array([len(re.findall(r'[aeiouy]+',s.lower()))+.25*len(s.split()) for s in clauses])
    fractions=np.cumsum(weights)/max(1,weights.sum())
    # Estimate punctuation in speaking time (exclude existing silence).
    voiced=np.r_[0,np.cumsum(env>.006)]
    boundaries=[]
    previous=-1
    for clause,f in zip(clauses[:-1],fractions[:-1]):
        candidates=[(abs(voiced[a]/voiced[-1]-f)-min(.04,(b-a)*.0006),a,b)
                    for a,b in gaps if a>previous and abs(voiced[a]/voiced[-1]-f)<.14]
        if not candidates:continue
        _,a,b=min(candidates)
        previous=b
        target=78 if clause.endswith('?') else 46 if clause.endswith((',',':',';')) else 64
        boundaries.append((a,b,target,clause))
    gain=np.ones(len(env))
    speed=np.ones(len(env))
    follow=False
    start=on[0]
    for stop,nxt,target,phrase in boundaries+[(on[-1],len(env),0,clauses[-1])]:
        if stop<=start:continue
        u=np.linspace(0,1,stop-start)
        # Ease in, lean on the middle of a question, taper at the end.
        gain[start:stop]=np.interp(u,[0,.12,.4,.75,.9,1],[.72,1.02,1,.97,.83,.60])
        speed[start:stop]=np.interp(u,[0,.19,.44,.74,.9,1],[.985,1.014,.99,1.015,.97,.955])
        if follow:
            gain[start:stop]*=.78
            speed[start:stop]*=1.055
        if phrase.endswith('?'):
            speed[start:stop]*=np.interp(u,[0,.32,.58,.76,1],[1.024,1.042,.965,1,.99])
            follow=True
        if re.match(r'(?i)(but|yet|only|however)\b',phrase):
            gain[start:stop]*=np.interp(u,[0,.28,.58,.85,1],[.88,1.13,.92,1.12,.91])
        start=nxt
    # Avoid pitch resynthesis on consonants. Smooth the time map continuously.
    def apply(arr):
        return np.interp(np.arange(len(x)),np.arange(len(arr))*240,ndimage.gaussian_filter1d(arr,3))
    x*=apply(gain)
    times=np.cumsum(1/apply(speed))
    t=np.interp(np.arange(1,times[-1]),times,np.arange(len(x)))
    y=ndimage.map_coordinates(x,[t],order=3)
    last_air=-1000
    inserts=[]
    for a,b,target,phrase in boundaries:
        left,right=int(times[a*240]),int(times[b*240])
        n=max(0,min(int(.42*R),int(target*.01*R)-(right-left)))
        mid=(left+right)//2
        if n and np.max(abs(y[mid-120:mid+120]))<.009:
            mid=mid-120+int(np.argmin(abs(y[mid-120:mid+120])))
        else:n=0
        gap=right-left+n
        breath=None
        if air and target>=60 and a-last_air>390 and gap>.41*R and np.std(y[left+1200:right-1200])<.00095:
            v=air[a%len(air)][:min(int(.34*R),gap-3600)]
            if len(v)>2000 and .00001<np.std(v)<.006:
                breath=v*np.hanning(len(v))**.5
                breath*=.0011/max(np.std(breath),1e-8)
                last_air=a
        inserts.append((mid,n,breath,left,gap))
    for mid,n,breath,left,gap in reversed(inserts):
        if n:y=np.insert(y,mid,np.zeros(n))
        if breath is not None:
            i=left+(gap-len(breath))//2
            y[i:i+len(breath)]+=breath
    return y*min(.90/max(abs(y)),.081/np.std(y))

