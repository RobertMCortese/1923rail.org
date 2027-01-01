# Cuts the recorded sounds of director mode's props and effects: snd/stage.mp3 and its table snd/stage.json.
# Source: USC Optical Sound Effects Library (Gold Tapes, Red Library), archive.org, CC0. usage: stage_cut.py WAVDIR OUTDIR
import sys,json,subprocess,os,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfiltfilt
SR=32000;D,OUT=sys.argv[1:3]
def load(n):sr,x=wavfile.read(f'{D}/{n}.wav');assert sr==SR;return x.astype(np.float32)/32768
def cut(n,a,b,lo,hi):
    x=load(n);p=int(.05*SR);i=max(0,int(a*SR)-p);y=x[i:int(b*SR)+p]
    if lo:y=sosfiltfilt(butter(3,lo,'high',fs=SR,output='sos'),y)
    if hi:y=sosfiltfilt(butter(4,hi,'low',fs=SR,output='sos'),y)
    return y[int(a*SR)-i:][:int((b-a)*SR)]
def shot(n,a,b,fi=.004,fo=.4,lo=28,hi=0,peak=.9):
    y=cut(n,a,b,lo,hi).copy();k=max(1,int(fi*SR));y[:k]*=np.linspace(0,1,k);k=int(fo*SR);y[-k:]*=np.linspace(1,0,k)**1.5;return y/abs(y).max()*peak,0,0
def loop(n,a,b,x=1,lo=28,hi=0,rms=.16):
    y=cut(n,a,b+x,lo,hi);T=int((b-a)*SR);k=int(x*SR);t=np.linspace(0,np.pi/2,k);h=y[:T].copy();h[:k]=h[:k]*np.sin(t)+y[len(y)-k:]*np.cos(t);h*=rms/np.sqrt((h**2).mean());h=np.where(abs(h)>.6,np.sign(h)*(.6+.35*np.tanh((abs(h)-.6)/.35)),h);p=int(.1*SR);return np.concatenate([h[-p:],h,h[:p]]),.1,.1+T/SR
L=[('fire',loop('R27-25',10,24,1.2)),('crackle',loop('R09-66',14,25,.8,80)),
 ('blast0',shot('R09-52',.36,9,.002,4)),('blast1',shot('R28-38',2.2,7.6,.002,1.5)),('blast2',shot('R30-07',19.9,25.9,.002,2)),('debris',shot('R09-48',1.5,6.9,.15,.5,60)),('far',shot('G43-14',5.75,13,.02,1.2)),
 ('quake',loop('R29-03',2,15,1.5,22)),('bricks0',shot('G26-04',4.25,8,.01,.3,50)),('bricks1',shot('G26-04',8.05,12.9,.01,.5,50)),('wood0',shot('R29-04',.12,7.3,.01,1,45)),('wood1',shot('R25-09',.5,5.3,.01,.6,60)),('wood2',shot('R01-01',1.2,8,.5,1,60)),
 ('split0',shot('R27-16',8.15,9.2,.004,.25,120)),('split1',shot('R27-16',2.6,4.3,.004,.3,120)),('rocks',loop('G43-02',8,20,1.2)),
 ('rain',loop('R23-32',15,27,1.2,80)),('thunder0',shot('G46-11',.72,11.6,.01,2.5)),('thunder1',shot('R22-13',.93,5.9,.005,.8)),
 ('wave0',shot('G53-05',3.3,10.9,.25,1)),('wave1',shot('G53-05',14.9,22.4,.25,1)),('river',loop('G53-24',20,32,1)),('jet',loop('G39-11',40,49,.8,100)),
 ('cheer',loop('R02-08',8,22,1.2,120)),('snare',loop('R17-07',10.0,20,.05,80)),('boom0',shot('G35-09',1.28,2.55,.002,.35)),('boom1',shot('G35-09',5.3,6.6,.002,.35)),('ratchet',loop('G27-01',12.2,17.2,.5,100)),('screech',shot('R16-42',8,12.3,.1,.8,150)),('steam',loop('G39-23',24,33,1,150))]
g=np.zeros(int(.1*SR),np.float32);c=np.zeros(int(.4*SR));c[int(.1*SR):int(.1*SR)+24]=.9*np.hanning(24);buf=[c];p=len(c);q={}
for k,(y,a,b) in L:q[k]=[round(p/SR,4),round(len(y)/SR,4)]+([round(a,4),round(b,4)] if b else []);buf+=[y,g];p+=len(y)+len(g)
x=np.clip(np.concatenate(buf),-1,1);wavfile.write('/tmp/stage.wav',SR,(x*32767).astype(np.int16));subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/stage.wav','-c:a','libmp3lame','-b:a','72k',f'{OUT}/stage.mp3'],check=True);json.dump(q,open(f'{OUT}/stage.json','w'),separators=(',',':'));print(len(x)/SR,os.path.getsize(f'{OUT}/stage.mp3'))
