"""Acoustic calibration for local auditions. All quantities in 24 kHz mono."""
import numpy as np
from scipy import signal,ndimage
R=24000

def pitch(x):
    y=signal.resample_poly(x,1,4)
    frames=np.lib.stride_tricks.sliding_window_view(y,270)[::60]
    frames=frames-frames.mean(1,keepdims=True)
    ac=np.fft.irfft(abs(np.fft.rfft(frames,540))**2)
    a=ac[:,24:86]/(ac[:,:1]+1e-10)
    peaks=(a>=np.roll(a,1,1))&(a>np.roll(a,-1,1))
    ix=np.argmax(peaks*a,axis=1)
    valid=(ac[:,0]>0.03)&(a.max(1)>.42)
    return 6000/(ix[valid]+24)

def spectrum(x):
    f,p=signal.welch(x,R,nperseg=1200,noverlap=960)
    return np.interp(np.geomspace(85,10000,32),f,10*np.log10(ndimage.gaussian_filter1d(p,3)+1e-12))

def pauses(x):
    rms=np.sqrt(np.mean(x[:len(x)//240*240].reshape(-1,240)**2,axis=1))
    active=np.flatnonzero(rms>.006)
    return [(int(a+1),int(b)) for a,b in zip(active,active[1:]) if b-a>20]

def profile(reference):
    x=np.asarray(reference,dtype=np.float64)
    if x.ndim!=1 or len(x)<R*3 or not np.isfinite(x).all():
        raise ValueError("Expected mono 24 kHz voice reference")
    hz=pitch(x)
    if len(hz)<80:
        raise ValueError("Insufficient voiced reference frames")
    gaps=[(b-a)*.01 for a,b in pauses(x) if .35<=(b-a)*.01<=1.1]
    return dict(hz=np.median(hz),tone=spectrum(x),level=np.std(x),
                pause=np.clip(np.median(gaps) if gaps else .6,.5,.78))

def match_voice(samples,target):
    """Calibrate local PCM using only summary statistics, never reference samples."""
    x=np.asarray(samples,dtype=np.float64)
    hz=pitch(x)
    if len(hz)<30 or not np.isfinite(x).all():
        raise ValueError("Unusable local speech")
    # Limit resampling to under one semitone. Do not try to shift a whole
    # octave when the pitch tracker locks onto a harmonic.
    ratio=np.clip(target['hz']/np.median(hz),.95,1.045)
    if abs(ratio-1)>.004:
        x=signal.resample_poly(x,1000,round(1000*ratio))
    # Extend the quiet centre of phrase breaks, retaining both breath tails.
    for a,b in reversed(pauses(x)):
        gap=(b-a)*.01
        if gap<.35 or gap>=target['pause']:
            continue
        mid=(a+b)*120
        cut=mid-1200+int(np.argmin(abs(x[mid-1200:mid+1200])))
        x=np.insert(x,cut,np.zeros(round(R*min(.2,target['pause']-gap))))
    diff=target['tone']-spectrum(x)
    correction=np.clip(ndimage.gaussian_filter1d(diff-np.median(diff),.9),-4,4)
    taps=signal.firwin2(769,np.r_[0,np.geomspace(85,10000,32),R/2],
                        10**(np.r_[0,correction,0]/20),fs=R)
    y=signal.fftconvolve(x,taps,mode='same')
    return y*min(.91/max(abs(y)),np.clip(target['level'],.085,.105)/np.std(y))
