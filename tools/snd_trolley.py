# The electric car's sounds, from public-domain (CC0) recordings of real streetcars: USC Gold Tape 50 (motors) and the
# USC Red Library (trolley bell), archive.org. usage: snd_trolley.py WAVDIR OUTDIR ; adds a third sheet to clips.json
import sys,json,subprocess,glob,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfiltfilt
SR=32000;D,OUT=sys.argv[1:3]
def load(n,lo):
    sr,x=wavfile.read(glob.glob(f'{D}/{n}*.wav')[0]);assert sr==SR;return sosfiltfilt(butter(4,lo,'high',fs=SR,output='sos'),x.astype(np.float64)/32768)
def shot(n,a,b,fo,lo,peak=.85):
    y=load(n,lo)[int(a*SR):int(b*SR)].copy();k=96;y[:k]*=np.linspace(0,1,k);k=int(fo*SR);y[-k:]*=np.linspace(1,0,k)**1.5;return y/abs(y).max()*peak,0,0
def loop(n,a,b,x,lo,rms=.14):
    y=load(n,lo)[int(a*SR):int((b+x)*SR)];T=int((b-a)*SR);k=int(x*SR);t=np.linspace(0,np.pi/2,k);h=y[:T].copy();h[:k]=h[:k]*np.sin(t)+y[T:T+k]*np.cos(t);h*=rms/np.sqrt((h**2).mean());h=np.tanh(h);p=int(.1*SR);return np.concatenate([h[-p:],h,h[:p]]),.1,.1+T/SR
L=[('gong0',shot('R04-39',.27,1.2,.1,200)),('gong1',shot('R04-39',1.235,3.2,.5,200)),('motor',loop('G50-04',8,22,.8,45))]
g=np.zeros(int(.1*SR));c=np.zeros(int(.4*SR));c[int(.1*SR):int(.1*SR)+24]=.9*np.hanning(24);buf=[c];p=len(c);q={}
for k,(y,a,b) in L:q[k]=[round(p/SR,4),round(len(y)/SR,4)]+([round(a,4),round(b,4)] if b else []);buf+=[y,g];p+=len(y)+len(g)
wavfile.write('/tmp/trolley.wav',SR,(np.clip(np.concatenate(buf),-1,1)*32767).astype(np.int16));subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/trolley.wav','-c:a','libmp3lame','-b:a','80k',f'{OUT}/trolley.mp3'],check=True)
T=json.load(open(f'{OUT}/clips.json'));T['trolley']=q;json.dump(T,open(f'{OUT}/clips.json','w'),separators=(',',':'));print(q)
