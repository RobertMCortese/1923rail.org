"""Local shift of the old sheets along Niles to Stockton: tries shifts until both printed railways lie on the real ones (after bayarea/fremont/tools/fieldfit.py). -> liv_field.json"""
import sys;sys.path.insert(0,'/work/net')
import numpy as np,json,lpmap_lv as M
from scipy.ndimage import gaussian_filter,map_coordinates
from concurrent.futures import ProcessPoolExecutor
L=np.load('/tmp/w/net/liv/line.npz');SP=L['S'];s=L['s'];WP=np.load('/tmp/w/net/liv/wp.npy');ALL=dict(M.SH)
def job(q):
    k,a=q;c=SP[int(a//5)];M.FIELD={};M.OFF={};M.SH={k:ALL[k]};r=1500
    A=M.warp(c[0]-r-300,c[0]+r+300,c[1]-r-300,c[1]+r+300,3.)[...,:3].astype(int);D=gaussian_filter((A.max(2)<120).astype(float),1.3);x0,z1=c[0]-r-300,c[1]+r+300;res=[]
    f=lambda S:S[(abs(S-c)<r).all(1)][::3]
    P,W=f(SP),f(WP) if k in('pl','tr','la','st','mw') else SP[:0]
    v_=lambda S,dx,dz:map_coordinates(D,[(z1-S[:,1]+dz)/3.,(S[:,0]-dx-x0)/3.],order=1).mean()
    for dx in range(-160,161,10):
        for dz in range(-160,161,10):
            v=v_(P,dx,dz)+(.6*v_(W,dx,dz) if len(W)>60 else 0);res.append((v-np.hypot(dx,dz)/1800,round(v,2),dx,dz))
    res.sort(reverse=True);return k,int(a),c.round().tolist(),res[0][1:],res[1][1:]
if __name__=='__main__':
    J=[];from lpmap_lv import T,OX,OZ
    for a in range(1400,int(s[-1]),1500):
        c=SP[a//5];lo,la=T.transform(c[0]+OX,c[1]+OZ,direction='INVERSE')
        for k,(_f,b) in ALL.items():
            if b[0]-.004<lo<b[2]+.004 and b[1]-.004<la<b[3]+.004:J.append((k,a))
    with ProcessPoolExecutor(4) as ex:O=list(ex.map(job,J))
    for o in O:print(o)
    json.dump(O,open('/tmp/w/net/liv/field0.json','w'))
