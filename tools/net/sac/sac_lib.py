"""Sacramento's streets on the ride's grid. S: today's names (one each). u = metres east, v = metres north on the street grid of 1848, from Eighth and R Streets."""
import sys;sys.path.insert(0,'/work/net');sys.path.insert(1,'/work/net/sf')
import json,os,re,numpy as np
from shapely.geometry import LineString
from scipy.ndimage import gaussian_filter1d
from scipy.spatial import cKDTree
SRC='/tmp/w/net/sac/';_S=json.load(open('/tmp/w/net/cct/names.json'))
O8=np.array([41997,163272.]);E8=np.array([.9521,-.3058]);U8=np.array([.3058,.9521])
uv=lambda p:((np.atleast_2d(p)-O8)@E8,(np.atleast_2d(p)-O8)@U8);xz=lambda u,v:(O8+E8*u+U8*v).tolist()
_no=re.compile(r'Aly|Fwy|Ramp|Viaduct|Path|Trail|Driveway|Access|Capitol Mall$',re.I);S={}
for n,v in _S.items():
    if _no.search(n):continue
    q=[]
    for l in v:
        if len(l)<2:continue
        u,w=uv(l)
        if u.max()>-1100 and u.min()<7200 and w.max()>-4200 and w.min()<3200:q.append(l)
    if q:S[n]=q
from sf_lib import smooth,right,line_of,save
# the old street grid runs unbroken where freeways, malls and the capitol annex interrupt it today
def _mid(n):
    q=np.vstack([np.array(LineString(l).segmentize(8).coords) for l in S[n]]);u,v=uv(q);return q,u,v
for i in range(2,28):
    n=f'{i}'+('nd' if i%10==2 and i!=12 else 'rd' if i%10==3 and i!=13 else 'st' if i%10==1 and i!=11 else 'th')+' St'
    q,u,v=_mid(n);m=(v>-200)&(v<900);a=np.median(u[m]) if m.sum()>3 else (i-8)*123.5
    keep=[]
    for l in S[n]:
        d,w=uv(l)
        if w.max()>1920 or w.min()<-860:keep.append([p for p,z in zip(l,w) if z>1900 or z<-840])
    S[n]=[l for l in keep if len(l)>1]+[[xz(a,z) for z in np.arange(-900 if i<30 else -840,1165.1 if i<4 else 1900.1,25)]]
for c,n in dict(I='I St',J='J St',K='K St',L='L St',N='N St',O='O St',P='P St',Q='Q St',R='R St',S='S St',T='T St').items():
    q,u,v=_mid(n);m=(u>100)&(u<2800);a=np.median(v[m]);keep=[]
    for l in S[n]:
        d,w=uv(l)
        if d.max()>2800:keep.append([p for p,z in zip(l,d) if z>2780])
    S[n]=[l for l in keep if len(l)>1]+[[xz(z,a) for z in np.arange(-850,2801,25)]]
S['M St W']=[[xz(z,645) for z in np.arange(-980,252,25)]];S['M St E']=[[xz(z,646) for z in np.arange(879,2850,25)]]
if __name__=='__main__':print(len(S),{n:(round(float(np.median(uv(S[n][-1])[0]))),round(float(np.median(uv(S[n][-1])[1])))) for n in('2nd St','8th St','28th St','J St','K St','T St')})
