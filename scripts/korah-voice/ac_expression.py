"""Offline phrase-level delivery. No reference audio is mixed into the speech."""
import numpy as np
from scipy import signal, ndimage
from ac_master import R

def express(samples, points):
    """Control points are (seconds, semitone lift, level dB, extra duration fraction).
    Time/pitch modification uses pitch synchronous overlap-add on voiced spans.
    Unvoiced consonants retain the original waveform at pitch-only transitions.
    """
    import parselmouth as pm
    from parselmouth.praat import call
    s=pm.Sound(samples, sampling_frequency=R)
    m=call(s,'To Manipulation',.01,68,310)
    t,h,g,d=np.array(points).T
    pitch=call(m,'Extract pitch tier')
    for i in range(1,call(pitch,'Get number of points')+1):
        at=call(pitch,'Get time from index',i)
        f=call(pitch,'Get value at index',i)
        call(pitch,'Remove point',i)
        call(pitch,'Add point',at,f*2**(np.interp(at,t,h)/12))
    call([pitch,m],'Replace pitch tier')
    dur=call(m,'Extract duration tier')
    for at,v in zip(t,d):
        call(dur,'Add point',at,1+v)
    call([dur,m],'Replace duration tier')
    y=call(m,'Get resynthesis (overlap-add)').values[0]
    times=np.r_[0,np.cumsum(np.diff(t)*(1+(d[:-1]+d[1:])*.5))]
    gain=np.interp(np.arange(len(y))/R,times,g)
    return y*10**(gain/20)

def presence(x):
    # Reduce boxiness and fine high-frequency fizz without gating the breath.
    hz=[0,55,95,155,360,670,1050,1900,2900,3700,4600,6200,7900,9900,12000]
    db=[-32,-9,-.5,.6,-1.1,-1.5,-.4,.8,1.6,1.1,0,-1.7,-3,-6,-20]
    fir=signal.firwin2(769,hz,10**(np.array(db)/20),fs=R)
    return signal.fftconvolve(x,fir,mode='same')


def perform(samples,parts,level=.085,breath_gain=.45):
    """Apply timed delivery cues to a local take while keeping room for breaths."""
    y=samples*breath_gain
    previous=0
    for start_s,end_s,points in parts:
        start,end=round(start_s*R),round(end_s*R)
        if not previous<=start<end<=len(samples):
            raise ValueError('Review overlapping or out-of-bounds delivery cues')
        z=express(samples[start:end],points)
        z[:160]*=np.linspace(0,1,160)
        z[-160:]*=np.linspace(1,0,160)
        previous=start+len(z)
        if previous>len(y) and max(abs(z[len(y)-start:]))>.01:
            raise ValueError('Extend the final phrase to avoid truncation')
        y[start:end]=0
        y[start:min(previous,len(y))]=z[:len(y)-start]
    y=presence(y)
    if not np.isfinite(y).all() or np.std(y)<.0001:
        raise ValueError('Invalid local take')
    return y*min(level/np.std(y),.91/max(abs(y)))
