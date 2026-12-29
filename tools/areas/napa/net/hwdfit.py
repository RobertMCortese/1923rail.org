"""Local shift of the 1915 sheets along the Hayward car line: the streets that still stand are laid over the printed ones in 1.6 km windows."""
import os;os.environ['LINE']='x'
import numpy as np,json,lpmap
from scipy.ndimage import gaussian_filter,map_coordinates
from concurrent.futures import ProcessPoolExecutor
from shapely.geometry import LineString
ALL=dict(lpmap.SH);l=json.load(open('/tmp/w/net/hwd/line.json'));P=np.c_[l['x'],l['z']];S=json.load(open('/tmp/w/net/hwd/streets.json'))
import re
R=np.vstack([np.array(LineString(q).segmentize(8).coords) for k,v in S.items() if re.search(' (St|Ave|Blvd|Rd)$|E 14th',k) for q in v if len(q)>1])
def job(q):
    k,i=q;c=P[i];lpmap.OFF={k:(0,0)};lpmap.FIELD={};lpmap.SH={k:ALL[k]};r=800
    A=lpmap.warp(c[0]-r-300,c[0]+r+300,c[1]-r-300,c[1]+r+300,3.)[...,:3].astype(int);D=gaussian_filter((A.max(2)<(150 if k=='cc' else 120)).astype(float),1.2);T=R[(abs(R-c)<r).all(1)];x0,z1=c[0]-r-300,c[1]+r+300;res=[]
    for dx in range(-40,241,8):
        for dz in range(-40,281,8):
            u=T-(dx,dz);v=map_coordinates(D,[(z1-u[:,1])/3.,(u[:,0]-x0)/3.],order=1).mean();res.append((v-np.hypot(dx-110,dz-180)/6000,round(v,3),dx,dz))
    res.sort(reverse=True);far=next(x for x in res if np.hypot(x[2]-res[0][2],x[3]-res[0][3])>30);return k,i*5,c.round().tolist(),res[0][1:],far[1:]
J=[]
for i in range(0,len(P),240):
    lo,la=lpmap.T.transform(P[i][0]+lpmap.OX,P[i][1]+lpmap.OZ,direction='INVERSE')
    for k in('hw','cc','sf'):
        b=ALL[k][1]
        if b[0]-.002<lo<b[2]+.002 and b[1]-.002<la<b[3]+.002:J.append((k,i))
with ProcessPoolExecutor(4) as ex:O=list(ex.map(job,J))
for o in O:print(o)
json.dump(O,open('/tmp/w/net/hwd/field0.json','w'))
