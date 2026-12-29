# Cuts the public-domain (CC0) recordings into two small sound sheets and a table of where each clip sits.
# Source: USC Optical Sound Effects Library / Sunset Editorial, archive.org. usage: snd_cut.py WAVDIR OUTDIR BIRDDIR
# Birds: US National Park Service sound libraries (public domain); red-winged blackbirds at Point Reyes Station and spotted towhee
# from radio aporee on archive.org (public domain mark)
import sys,glob,json,subprocess,numpy as np
from scipy.io import wavfile
from scipy.signal import butter,sosfiltfilt
SR=32000;D,OUT,BD=sys.argv[1:4]
def load(n):
    sr,x=wavfile.read(glob.glob(f'{D}/{n}*.wav')[0]);assert sr==SR;return x.astype(np.float32)/32768
def flt(x,lo,hi):
    if lo:x=sosfiltfilt(butter(4,lo,'high',fs=SR,output='sos'),x)
    if hi:x=sosfiltfilt(butter(4,hi,'low',fs=SR,output='sos'),x)
    return x
def cut(n,a,b,lo=60,hi=0):
    x=load(n);p=int(.05*SR);i=max(0,int(a*SR)-p);y=flt(x[i:int(b*SR)+p],lo,hi);return y[int(a*SR)-i:][:int((b-a)*SR)]
def shot(n,a,b,fi=.006,fo=.08,lo=60,hi=0,peak=.85):
    y=cut(n,a,b,lo,hi).copy();k=max(1,int(fi*SR));y[:k]*=np.linspace(0,1,k);k=int(fo*SR);y[-k:]*=np.linspace(1,0,k)**1.5;return y/abs(y).max()*peak,0,0
def loop(n,a,b,x=.8,lo=60,hi=0,rms=.13):
    # crossfade the tail into the head at equal power, then repeat .1 s on both sides so the seam is never at the edge
    y=cut(n,a,b+x,lo,hi);T=int((b-a)*SR);k=max(2,int(x*SR));t=np.linspace(0,np.pi/2,k);h=y[:T].copy();h[:k]=h[:k]*np.sin(t)+y[len(y)-k:]*np.cos(t)
    h*=rms/np.sqrt((h**2).mean());m=abs(h).max()
    if m>.95:h=np.tanh(h/.95)*.95
    p=int(.1*SR);return np.concatenate([h[-p:],h,h[:p]]),.1,.1+T/SR
def onsets(n,a,b,gap,thr):
    y=cut(n,a,b,80);w=int(.012*SR);e=np.sqrt(np.convolve(y*y,np.ones(w)/w,'same'))[::64];q=np.convolve(e,np.ones(9)/9,'same');r=np.r_[np.zeros(10),q[10:]-q[:-10]];o=[]
    for i in np.argsort(-r):
        if r[i]<thr*r.max():break
        t=a+(i-14)*64/SR
        if all(abs(t-u)>gap for u in o):o.append(float(t))
    return sorted(o)
T={}
def put(S,k,v):T.setdefault(S,[]).append((k,v))
o=onsets('G47-17',49.6,62,.42,.3);print('beats',np.round(o,2))
for i in range(8):put('train',f'ch{i}',shot('G47-17',o[i],min(o[i]+.95,o[i+1]-.03),.004,.16,70))
o=onsets('G47-09',35,39.4,.5,.3);print('deep',np.round(o,2))
for i in range(min(5,len(o)-1)):put('train',f'big{i}',shot('G47-09',o[i],min(o[i]+.6,o[i+1]-.03),.004,.2,45,5000))
put('train','run',loop('R20-40',2,13.9,.6,60));put('train','idle',loop('TRNSteam_Old',.3,6.2,.6,50))
put('train','vent0',shot('G48-18',6.8,9.6,.02,.6,200));put('train','vent1',shot('G48-18',15.45,18.2,.02,.6,200))
# whistle: a natural start, then a seamless held note
w=cut('G47-03',71.0,76.9,200);k=int(.25*SR);w[:k]*=np.linspace(0,1,k);env=np.sqrt(np.convolve(w*w,np.ones(6400)/6400,'same'));w=w/np.maximum(env,.35*env.max());A=int(1.4*SR);B=int(5.2*SR);X=int(.45*SR)
t=np.linspace(0,np.pi/2,X);h=w[:B].copy();h[-X:]=h[-X:]*np.cos(t)+w[A-X:A]*np.sin(t);h=np.concatenate([h,h[A:A+3200]]);put('train','whistle',(h/abs(h).max()*.85,(A+1600)/SR,(B+1600)/SR))
for i,a in enumerate([3.16,4.22,5.24]):put('train',f'bell{i}',shot('BELLLrg',a,a+(1.03 if i<2 else .93),.002,.35,200))
o=onsets('R20-46',.2,9.4,.12,.45);print('clicks',np.round(o,2))
for i,a in enumerate(o[:6]):put('train',f'click{i}',shot('R20-46',a,a+.15,.004,.07,120))
put('train','roll',loop('R16-20',6,17,.8,45));put('train','coach',loop('TRNMisc',3,15,.8,45));put('train','inside',loop('R20-47',5,16,.8,40))
put('train','couple',shot('R20-33',1.1,3.2,.05,.5,60));put('train','squeal',shot('TRNBrake',.2,4.2,.15,.8,150));put('train','creak0',shot('G47-14',2.05,2.75,.06,.2,250));put('train','creak1',shot('G47-14',2.7,3.55,.08,.15,250));put('train','bump',shot('G47-14',3.55,4.7,.02,.5,50))
W=lambda k,v:put('wild',k,v)
for i,(a,b) in enumerate([(2.5,4.8),(6.7,8.3),(10.7,12.5)]):W(f'lark{i}',shot('R30-40',a,b,.02,.1,900))
W('hawk0',shot('R30-34',2.5,4.5,.03,.3,700));W('hawk1',shot('R30-34',7.4,9.4,.03,.3,700))
W('swallow',loop('R30-36',2.2,10,.6,900));
W('rooster0',shot('R01-73',.35,2.7,.02,.2,250));W('hens',loop('R01-58',.05,6.7,.05,300))
W('owl0',shot('R01-27',2.5,5.2,.05,.2,130,2500));W('owl1',shot('R01-27',6.55,9.0,.05,.2,130,2500))
for i,(a,b) in enumerate([(.03,1.0),(1.75,2.85),(8.3,9.1),(9.9,10.9)]):W(f'gull{i}',shot('R04-46',a,b,.03,.12,500))
W('duck0',shot('R30-32',5.1,8.4,.05,.2,300));W('wings0',shot('R21-40b',8.7,10.8,.05,.5,150));W('wings1',shot('R21-40b',12.9,14.6,.03,.6,150))
W('cow0',shot('R01-65',5.05,5.95,.12,.25,210));W('cow1',shot('R01-65',7.6,8.75,.15,.25,210));W('sheep',loop('R01-41',4,16,.8,250))
W('neigh0',shot('ANMLHors_Classic',.45,2.15,.03,.15,200));W('neigh1',shot('ANMLHors_Classic',3.4,5.7,.03,.15,200));W('gallop',loop('ANMLHors_Foley',4.6,9.0,.3,60))
o=onsets('ANMLDog_Dog_barking',.4,18,.2,.35);print('barks',np.round(o,2))
for i,a in enumerate(o[:5]):W(f'bark{i}',shot('ANMLDog_Dog_barking',a,a+.24,.004,.1,150))
for i,a in enumerate([28.62,30.35,34.8]):W(f'woof{i}',shot('ANMLDog_Dog_whines',a,a+.6,.004,.3,150))
# local birds, with the steady hiss of each recording turned down
from scipy.signal import stft,istft
def bird(k,f,a,b,lo,cutdown=.12):
    sr,x=wavfile.read(f'{BD}/{f}.wav');x=flt(x.astype(np.float32)/32768,lo,0);F,t,Z=stft(x,SR,nperseg=1024,noverlap=768);M=abs(Z);fl=np.percentile(M,35,axis=1,keepdims=True)*2.2;G=np.clip((M-fl)/np.maximum(M,1e-9),cutdown,1)
    G=np.apply_along_axis(lambda v:np.convolve(v,np.ones(5)/5,'same'),1,G);x=istft(Z*G,SR,nperseg=1024,noverlap=768)[1];y=x[int(a*SR):int(b*SR)].copy();n=int(.03*SR);y[:n]*=np.linspace(0,1,n);n=int(.18*SR);y[-n:]*=np.linspace(1,0,n)**1.5;W(k,(y/abs(y).max()*.85,0,0))
for k,f,a,b,lo in [('jay0','StellerJay2',.2,1.2,700),('jay1','StellerJay2',1.4,3.6,700),('thrush0','HermitThrushYOSE',1.1,2.8,1300),('thrush1','HermitThrushYOSE',4.85,6.5,1300),('beers0','Olivesidedflycatcher1',2.25,3.6,1500),('beers1','Olivesidedflycatcher1',8.3,9.7,1500),
  ('dipper0','Dipper',24.1,25.6,2600),('dipper1','Dipper',26.6,27.8,2600),('raven0','CommonRavenGRTE',.35,1.3,250),('raven1','CommonRavenGRTE',3.4,5.4,250),('flicker0','NorthernFlickerYOSE',.1,4.15,900),('towhee0','Towhee',1.7,2.75,1500),('towhee1','Towhee',8.05,9.1,1500),
  ('vireo0','Vireo',1.7,3.45,1400),('vireo1','Vireo',9.2,11.05,1400),('robin0','Robin2',.5,3.4,1200),('robin1','Robin2',7.75,10.1,1200),('robin2','Robin2',10.15,13.9,1200),('mead0','Meadowlark',2.05,3.55,1000),('mead1','Meadowlark',11.55,13.05,1000),
  ('savan0','Savannah',2.8,5.55,2800),('savan1','Savannah',16.8,19.6,2800),('kill0','KILLDEER1',.05,1.4,900),('kill1','KILLDEER1',1.6,3.45,900),('red0','Red',5.0,6.3,900),('red1','Red',6.8,9.8,900),('red2','Red',21.6,23.9,900),
  ('yell0','Yellowthroat',16.3,18.0,1900),('yell1','Yellowthroat',11.4,13.7,1900),('coot0','Coot',7.35,9.0,500),('coot1','Coot',3.45,4.1,500),('crown0','SparrowGRTE',0,3.0,1500),('crown1','SparrowGRTE',10.35,13.6,1500),('wgull0','WesternGull',.1,4.6,350),('wgull1','WesternGull',.1,1.75,350),('coyote0','Coyote',14.7,28,300)]:bird(k,f,a,b,lo)
W('cricket',loop('R24-14',10,20,.8,800));W('frogs',loop('R01-44',1.5,12.3,.3,250));W('brook',loop('G53-19a',12,22,1,150));W('surf',loop('G53-02',18.5,44.5,2,60))
W('wagon',loop('R21-57',6,17,.8,80));W('church0',shot('R30-18',2.25,6.7,.004,2,150))
# mourning dove by davidells, archive.org/details/20110428195929MourningDoveHalfSong, CC BY-SA 3.0: kept in a file of its own, so that licence covers it alone
def dove():
    global W
    old,W=W,lambda k,v:put('dove',k,v)
    bird('dove0','Dove',11.75,16.2,400,.04);W=old
    k,(y,a,b)=T['dove'][0];y=sosfiltfilt(butter(6,760,'low',fs=SR,output='sos'),y);T['dove'][0]=(k,(y/abs(y).max()*.85,a,b))
dove()
tab={}
for S,L in T.items():
    g=np.zeros(int(.1*SR),np.float32);c=np.zeros(int(.4*SR));c[int(.1*SR):int(.1*SR)+24]=.9*np.hanning(24);buf=[c]  # a tick at .1 s lets the page find any encoder delay
    p=len(c);q=tab[S]={}
    for k,(y,a,b) in L:
        q[k]=[round(p/SR,4),round(len(y)/SR,4)]+([round(a,4),round(b,4)] if b else []);buf+=[y,g];p+=len(y)+len(g)
    x=np.clip(np.concatenate(buf),-1,1);wavfile.write(f'/tmp/w/snd/{S}.wav',SR,(x*32767).astype(np.int16));subprocess.run(['ffmpeg','-v','error','-y','-i',f'/tmp/w/snd/{S}.wav','-c:a','libmp3lame','-b:a','80k' if S=='train' else '72k',f'{OUT}/{S}.mp3'],check=True);print(S,round(p/SR,1),'s')
json.dump(tab,open(f'{OUT}/clips.json','w'),separators=(',',':'))
