"""local shift of the old sheets along the Fremont lines: tries shifts in 1.4 km windows until the printed railway lies on the real one"""
import numpy as np,json,lpmap,pickle
from scipy.ndimage import gaussian_filter,map_coordinates
from concurrent.futures import ProcessPoolExecutor
ALL=dict(lpmap.SH);F={l:np.load(f'/tmp/w/net/{l}/line.npz')['S'] for l in('fre','nil')}
R=[r for r in pickle.load(open('/tmp/w/net/fre/tnmrail.pkl','rb'))]
def job(q):
    k,c,L=q;lpmap.OFF=dict(lpmap.OFF);lpmap.OFF[k]=(0,0);SH={k:ALL[k]};lpmap.SH=SH;r=1400
    A=lpmap.warp(c[0]-r-300,c[0]+r+300,c[1]-r-300,c[1]+r+300,3.)[...,:3].astype(int);D=gaussian_filter((A.max(2)<120).astype(float),1.3);S=F[L];S=S[(abs(S-c)<r).all(1)][::2];x0,z1=c[0]-r-300,c[1]+r+300;res=[]
    base=np.array([57,-114]) if k=='pl' else np.array([90,170])
    for dx in range(-60,241,10):
        for dz in (range(-200,261,10)):
            q=S-(dx,dz);v=map_coordinates(D,[(z1-q[:,1])/3.,(q[:,0]-x0)/3.],order=1).mean();res.append((v-np.hypot(dx-base[0],dz-base[1])/1500,round(v,2),dx,dz))
    res.sort(reverse=True);return k,c.round().tolist(),L,res[0][1:],res[1][1:]
J=[]
B={'sj':(-122,37.25,-121.75,37.5),'pa':(-122.25,37.25,-122,37.5),'hw':(-122.25,37.5,-122,37.75),'pl':(-122,37.5,-121.75,37.75)}
for L,st,a in(('fre',200,1000),('nil',300,0)):
    for i in range(a,len(F[L]),st):
        c=F[L][i];lo,la=lpmap.T.transform(c[0]+lpmap.OX,c[1]+lpmap.OZ,direction='INVERSE')
        for k,b in B.items():
            if b[0]-.003<lo<b[2]+.003 and b[1]-.003<la<b[3]+.003:J.append((k,c,L))
with ProcessPoolExecutor(4) as ex:O=list(ex.map(job,J))
for o in O:print(o)
json.dump(O,open('/tmp/w/net/fre/field0.json','w'))
