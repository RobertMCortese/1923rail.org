# Cuts the sounds of town life into snd/people.mp3 and adds their places to snd/clips.json. usage: people_cut.py WAVDIR RIDE
# All from the USC Optical Sound Effects Library on archive.org (CC0): Gold Tape 16-18, 31, 38, Red Library Crowds, Voices, Doors, Bells and Animals,
# SSE Vehicles. House sparrows: radio aporee 27778, Dartington (public domain mark).
import sys,json,subprocess,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfiltfilt,stft,istft
SR=32000;D,R=sys.argv[1:3]
def load(n):return wavfile.read(f'{D}/{n}.wav')[1].astype(np.float32)/32768
def flt(x,lo,hi=0):
    x=sosfiltfilt(butter(4,lo,'high',fs=SR,output='sos'),x);return sosfiltfilt(butter(4,hi,'low',fs=SR,output='sos'),x) if hi else x
def clean(x,lo,down=.15,k=2):
    x=flt(x,lo);F,t,Z=stft(x,SR,nperseg=1024,noverlap=768);M=abs(Z);fl=np.percentile(M,35,axis=1,keepdims=True)*k;G=np.clip((M-fl)/np.maximum(M,1e-9),down,1);G=np.apply_along_axis(lambda v:np.convolve(v,np.ones(5)/5,'same'),1,G);return istft(Z*G,SR,nperseg=1024,noverlap=768)[1]
def shot(x,a,b,fi=.03,fo=.2,peak=.85):
    y=x[int(a*SR):int(b*SR)].copy();n=int(fi*SR);y[:n]*=np.linspace(0,1,n);n=int(fo*SR);y[-n:]*=np.linspace(1,0,n)**1.5;return y/abs(y).max()*peak,0,0
def loop(x,a,b,xf=1.2,rms=.13):
    T=int((b-a)*SR);k=int(xf*SR);y=x[int(a*SR):int(a*SR)+T+k];t=np.linspace(0,np.pi/2,k);h=y[:T].copy();h[:k]=h[:k]*np.sin(t)+y[T:T+k]*np.cos(t)
    # even out slow swells so that the repeat is not heard as a wave
    e=np.sqrt(np.convolve(np.r_[h[-SR:],h,h[:SR]]**2,np.ones(2*SR)/2/SR,'same'))[SR:-SR];h=h/np.maximum(e,.3*e.max())**.7;h*=rms/np.sqrt((h**2).mean());h=np.tanh(h/.9)*.9;p=int(.1*SR);return np.concatenate([h[-p:],h,h[:p]]),.1,.1+T/SR
L=[]
P=lambda k,v:L.append((k,v))
P('street',loop(flt(load('street1'),70),4,16.4,1.5));P('crowd',loop(flt(load('voices1'),160),11.2,33,1.5));P('steps',loop(flt(load('steps1'),220),3,17,1));P('hoof',loop(flt(load('hoof2'),120),16,30,.5));P('ford',loop(flt(load('ford2'),80),6,14,.8))
k=clean(load('kids1'),450)
for i,(a,b) in enumerate([(4,9),(19,24.5),(41,47),(56,61)]):P(f'kids{i}',shot(k,a,b,.3,.7))
x=flt(load('bike'),700);P('bike0',shot(x,.25,2.2,.004,.4));P('bike1',shot(x,8.4,10.4,.004,.4))
x=clean(load('screen2'),120,.25,1.6);P('screen0',shot(x,7.6,10.5,.05,.3));P('screen1',shot(x,14.2,16.8,.05,.3))
P('laugh0',shot(clean(load('laugh2'),200),.95,3.7));P('laugh1',shot(clean(load('laugh1'),200),3.6,5.8));P('laugh2',shot(clean(load('laugh3'),200),3.9,6.9))
x=flt(load('pigeon'),180,4500);P('pigeon0',shot(x,.78,2.8));P('pigeon1',shot(x,5.92,7.95))
x=clean(load('sparrow'),2300,.1,2.4);P('sparrow0',shot(x,6,10));P('sparrow1',shot(x,22,26));P('sparrow2',shot(x,44,47.6))
c=np.zeros(int(.4*SR));c[int(.1*SR):int(.1*SR)+24]=.9*np.hanning(24);buf=[c];p=len(c);q={};g=np.zeros(int(.1*SR))
for n,(y,a,b) in L:q[n]=[round(p/SR,4),round(len(y)/SR,4)]+([round(a,4),round(b,4)] if b else []);buf+=[y,g];p+=len(y)+len(g);print(n,q[n],'rms %.3f'%np.sqrt((y**2).mean()))
wavfile.write('/tmp/w/hum/out/people.wav',SR,(np.clip(np.concatenate(buf),-1,1)*32767).astype(np.int16));subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/w/hum/out/people.wav','-c:a','libmp3lame','-b:a','72k',f'{R}/snd/people.mp3'],check=True)
f=f'{R}/snd/clips.json';T=json.load(open(f));T['people']=q;json.dump(T,open(f,'w'),separators=(',',':'))
