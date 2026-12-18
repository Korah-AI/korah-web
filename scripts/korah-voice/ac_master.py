"""Offline AC audition mastering, 24 kHz mono. Timings in seconds."""
import numpy as np
from scipy import signal, ndimage
R=24000

def stretch(x,n):
    """Waveform similarity overlap-add. Keep pitch and anchor both ends."""
    if abs(len(x)-n)<12:
        return signal.resample(x,n)
    if len(x)<2400 or not .84<n/len(x)<1.20:
        raise ValueError('Review timing anchors')
    hop=720
    y=np.empty(n)
    y[:2*hop]=x[:2*hop]
    weight=.5-.5*np.cos(np.linspace(0,np.pi,hop))
    last=0
    for pos in range(hop,n-hop,hop):
        length=min(n-pos,2*hop)
        center=round(pos*(len(x)-2*hop)/(n-2*hop))
        lo=max(last+120,center-340,0)
        hi=min(center+340,len(x)-length)
        if length<2*hop or hi<=lo:
            idx=len(x)-length
        else:
            # Normalize the cross correlation to avoid selecting louder vowels.
            buf=x[lo:hi+hop]
            energy=np.r_[0,np.cumsum(buf*buf)]
            score=signal.correlate(buf,y[pos:pos+hop],mode='valid')/np.sqrt(energy[hop:]-energy[:-hop]+1e-9)
            idx=lo+np.argmax(score)
        y[pos:pos+hop]+=weight*(x[idx:idx+hop]-y[pos:pos+hop])
        y[pos+hop:pos+length]=x[idx+hop:idx+length]
        last=idx
    return y

def clarity(x):
    # Broad, smooth tonal correction. Gate only the top band in voiced
    # stretches. Let full-energy consonant attacks through.
    hz=[0,55,90,150,330,570,1000,1600,2350,3300,4300,5400,6900,8200,9900,12000]
    db=[-38,-10,-1,0,-1.3,-1,.1,1.2,2.0,1.6,.2,-1.4,-2.6,-3.7,-7,-24]
    fir=signal.firwin2(961,hz,10**(np.array(db)/20),fs=R)
    y=signal.fftconvolve(x,fir,mode='same')
    high=signal.sosfiltfilt(signal.butter(3,4800,fs=R,btype='highpass',output='sos'),y)
    def rms(z):
        return np.sqrt(np.maximum(0,ndimage.uniform_filter1d(z*z,360)))
    fraction=rms(high)/(rms(y)+.001)
    amount=ndimage.gaussian_filter1d(np.interp(fraction,[.04,.15,.38],[.32,.19,0]),100)
    return y-high*amount

def arrange(takes,regions,total,breaths=()):
    y=np.zeros(round(total*R))
    end=0
    for line,a,b,start,stop in regions:
        left,right=round(start*R),round(stop*R)
        if left<end: raise ValueError('Overlapping speech')
        src=takes[line][round(a*R):round(b*R)]
        clip=stretch(src,right-left)
        fade=np.sin(np.linspace(0,np.pi/2,240))**2
        clip[:240]*=fade
        clip[-240:]*=fade[::-1]
        y[left:right]=clip
        end=right
    y=clarity(y)
    y*=min(.087/np.std(y),.92/max(abs(y)))
    for start,air,db in breaths:
        if np.std(air)>.005 or len(air)<2400: raise ValueError('Check breath sample')
        v=air*np.hanning(len(air))**.5
        i=round(start*R)
        if max(abs(y[i:i+len(v)]))>.015: raise ValueError('Breath overlaps speech')
        y[i:i+len(v)]+=v*10**(db/20)/max(np.std(v),1e-8)
    assert np.isfinite(y).all() and max(abs(y))<.99
    return y
