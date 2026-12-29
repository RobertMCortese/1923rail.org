# Birds of the Central Valley into snd/valley.mp3 and its places into snd/clips.json. usage: valley_cut.py GOOSE.mp3 CRANE.mp3 RIDE
# Sandhill cranes: the same library, https://archive.org/details/nps-yell-sounds-sandhillcrane (public domain).
# Canada geese: National Park Service, Yellowstone Sound Library, https://archive.org/details/nps-yell-sounds-canadagoose (public domain).
import sys,json,subprocess,numpy as np
from scipy.signal import butter,sosfiltfilt
SR=32000;G,C,R=sys.argv[1:4]
buf=[np.zeros(SR//10)];p=SR//10;q={}
def cut(f,name,k,D):
    global p
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
    x=sosfiltfilt(butter(4,220,'high',fs=SR,output='sos'),x);e=np.array([np.sqrt((x[i:i+SR//2]**2).mean()) for i in range(0,len(x)-SR//2,SR//2)]);print(name,(e/e.max()).round(2).tolist())
    w=sorted([(e[i:i+2*D].mean(),i/2) for i in range(len(e)-2*D+1)],reverse=True);pick=[]
    for v,t in w:
        if all(abs(t-o)>D+.4 for o in pick):pick.append(t)
        if len(pick)==k:break
    for i,t in enumerate(sorted(pick)):
        y=x[int(t*SR):int((t+D)*SR)].copy();n=SR//3;y[:n]*=np.linspace(0,1,n);y[-2*n:]*=np.linspace(1,0,2*n);y*=.85/abs(y).max();q[f'{name}{i}']=[round(p/SR,4),D];buf.extend([y,np.zeros(SR//10)]);p+=len(y)+SR//10
    print(pick)
cut(G,'goose',3,5);cut(C,'crane',3,5)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','72k',f'{R}/snd/valley.mp3'],input=np.concatenate(buf).astype(np.float32).tobytes(),check=True)
f=f'{R}/snd/clips.json';T=json.load(open(f));T['valley']=q;json.dump(T,open(f,'w'),separators=(',',':'));print(q)
