"""Measures each sheet's paper and inks and writes them to sheets.json. Run once after adding a sheet: python3 calibrate.py KEY ..."""
import sys,json,numpy as np,sheets as S
from grid import *
def one(k):
    q=S.SH[k];b=q['box'];x,z=to_grid(np.array([b[0],b[2],b[0],b[2]]),np.array([b[1],b[1],b[3],b[3]]))
    X,Z=np.meshgrid(np.arange(x.min(),x.max(),24),np.arange(z.max(),z.min(),-24));m=S.inside(k,X,Z);v=S.sample(k,X,Z,200,raw=True)[m];L=v.sum(1)
    p=np.percentile(v,93,axis=0) if q.get('dark') else np.median(v[L>=np.percentile(L,72)],0)
    D=np.clip(-np.log(np.clip(v,6,255)/p),-.05,3);u=lambda d,e:np.median(d/np.linalg.norm(d,axis=1,keepdims=True),0) if len(d)>800 else np.array(e)
    br=u(D[(D[:,2]-D[:,0]>.35)&(D[:,0]<.45)&(D[:,1]>.08)],[.14,.5,.86]);bl=np.array([.80,.49,.32])
    q['paper']=[round(float(a),1) for a in p];br=br if br[0]<.18 else np.array([.14,.5,.86]);q['brown']=[round(float(a),3) for a in br];q['blue']=[round(float(a),3) for a in bl]
    # contour ink: the same on every sheet for the same steepness of ground (all sheets here use 50 foot contours, bar Santa Cruz at 100)
    import drawn as Dr
    if Dr._H is None:Dr._H=Dr.dem()
    w=np.zeros(X.shape+(3,),'f4');w[m]=S.unmix(k,np.maximum(D-S.HAZE,0));lo,la=to_ll(X,Z);r=((Dr.DN-la)/Dr.DR).astype(int);c=((lo-Dr.DW)/Dr.DR).astype(int);h=np.asarray(Dr._H[0][r.min():r.max()+1,c.min():c.max()+1])[r-r.min(),c-c.min()]
    gy,gx=np.gradient(h,24.);G=np.hypot(gx,gy);t=m&(G>.25)&(G<.45);q['gain']=1.0;b=S.squeeze(w[t][:,1])
    for _ in range(12):q['gain']*=.300/float(S.squeeze(w[t][:,1]*q['gain']).mean())
    q['gain']=round(q['gain'],3);k0=float(w[t][:,0].mean());q['soot']=round(min(1.,max(.55,.055/k0)),3);print(k,q['paper'],q['gain'],'black',round(k0,3),q['soot'],int(t.sum()))
for k in sys.argv[1:] or S.SH:one(k)
open(S.HERE+'/sheets.json','w').write('{\n'+',\n'.join(json.dumps(k)+':'+json.dumps(v) for k,v in S.SH.items())+'\n}\n')
