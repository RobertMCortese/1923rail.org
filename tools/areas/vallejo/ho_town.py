"""Hollister's built-up blocks are shaded on the survey map, without single houses: fill them along the streets. Tres Pinos had dirt roads; lines read off its rail yard are not streets. Run after lp_prep and ho_add."""
import json,random,numpy as np
from scipy.spatial import cKDTree
R='/work/ride/';lp=json.load(open(R+'loop.json'));P=lp['parts'] if isinstance(lp,dict) and 'parts' in lp else lp
p=[q for q in P if q.get('key')=='H2'][0];dx,dz=p['dx'],p['dz'];t=json.load(open(R+'townH2.json'));random.seed(1923)
if t.get('filled'):raise SystemExit('already done')
rail=np.array([q[:2] if len(q)==2 else (q[0],q[-1]) for q in p['pts']],float);print('rail',rail[0],rail[-1],len(p['pts'][0]))
if rail[:,0].min()<20000 and rail[:,0].max()<20000:rail=rail+[dx,dz]
def dens(a,s=3.):
    a=np.array(a,float);c=np.r_[0,np.cumsum(np.hypot(*np.diff(a,axis=0).T))];u=np.arange(0,c[-1],s);return np.c_[np.interp(u,c,a[:,0]),np.interp(u,c,a[:,1])]
tr=cKDTree(dens(rail));roads=[];drop=0
for r in t['roads']:
    a=dens(np.array(r['p'])+[dx,dz])
    if not len(a):continue
    m=a.mean(0);d=tr.query(a)[0]
    if r['k']=='street' and m[1]<-33000 and np.median(d)<75 and len(a)*3<700:drop+=1;continue
    main=r['k']=='street' and np.percentile(np.abs(a[:,0]-53862),80)<25
    if main:r['w']=12
    elif r['k']=='street' and not(53700<m[0]<54000 and -27900<m[1]<-27200):r['k'],r['w']='road',5.6
    roads.append(r)
t['roads']=roads;D=[dens(np.array(r['p'])+[dx,dz]) for r in roads];own=np.concatenate([np.full(len(a),i) for i,a in enumerate(D)]);T=cKDTree(np.vstack(D));A=np.vstack(D)
H=[(h[0]+dx,h[1]+dz) for h in t['houses']];n0=len(H)
for i,a in enumerate(D):
    r=roads[i]
    if len(a)<8:continue
    g=np.gradient(a,axis=0);g/=np.linalg.norm(g,axis=1)[:,None]+1e-9
    for e in(1,-1):
        k=random.randint(1,5)
        while k<len(a):
            o=r['w']/2+(15 if r['w']<8 else 18);x=a[k][0]+g[k][1]*o*e;z=a[k][1]-g[k][0]*o*e;k0=k;k+=random.choice([6,7,7,8])
            if not(53110<x<53990 and -28230<z<-27150) or random.random()<.14:continue
            if np.hypot(x-53860,z+27500)<215 and abs(x-53862)<42:continue
            if T.query((x,z))[0]<o-2.5 or tr.query((x,z))[0]<38:continue
            if min((x-u)**2+(z-v)**2 for u,v in H)<16**2:continue
            H.append((x,z));t['houses'].append([round(x-dx),round(z-dz),12])
t['filled']=1;json.dump(t,open(R+'townH2.json','w'),separators=(',',':'));print('dropped',drop,'houses',n0,len(H))
