"""After fre_prep and fre_steam: python3 fre_fix.py KEY [--new]. The street tracer takes the hatching of the marshes for streets; the only streets there were
Alviso's. Also grass instead of today's planted trees, and the big black factory squares kept off the list of houses. Starts from .raw copies."""
import json,os,shutil,sys,numpy as np
from scipy.spatial import cKDTree
from PIL import Image
import shore_fre as shore
R='/work/ride/';RAW='/tmp/w/raw/';K=sys.argv[1];L=json.load(open(R+f'line{K}.json'));ox,oz=L['dx'],L['dz']
for f in(f'town{K}.json',f'plants{K}.png'):
    if not os.path.exists(RAW+f) or '--new' in sys.argv:shutil.copy(R+f,RAW+f)
t=json.load(open(RAW+f'town{K}.json'));wet=lambda p:shore.marsh(p[:,0]+ox,p[:,1]+oz)|shore.water(p[:,0]+ox,p[:,1]+oz)
keep=[];
for r in t['roads']:
    p=np.array(r['p'],float);w=wet(p)
    if w.mean()>.5:continue
    if w.any():
        e=np.flatnonzero(np.diff(np.r_[0,(~w).astype(int),0]));i=np.argmax(e[1::2]-e[::2]);p=p[e[2*i]:e[2*i+1]]
        if len(p)<5:continue
        r={**r,'p':p.tolist()}
    keep.append(r)
# parallel combs left over outside the marsh outline
P=np.vstack([np.array(r['p']) for r in keep]);who=np.concatenate([[i]*len(r['p']) for i,r in enumerate(keep)]);D=np.vstack([np.gradient(np.array(r['p'],float),axis=0) for r in keep]);D/=np.hypot(*D.T)[:,None]+1e-9;tr=cKDTree(P);bad=set()
for i,r in enumerate(keep):
    m=np.where(who==i)[0];n=0;S=m[::max(1,len(m)//25)]
    for a in S:
        nb=np.array(tr.query_ball_point(P[a],58));nb=nb[who[nb]!=i];nb=nb[np.abs(D[nb]@D[a])>.94];v=(P[nb]-P[a])@np.array([-D[a][1],D[a][0]]);n+=len(np.unique(np.round(np.sort(v[np.abs(v)>8])/14)))>=2
    if n/len(S)>.45:bad.add(i)
keep=[r for i,r in enumerate(keep) if i not in bad];gt=cKDTree(np.vstack([np.array(r['p']) for r in keep]));H=np.array(t['houses'],float);h=H[~wet(H)];d=gt.query(h[:,:2])[0];h=h[d<260]
json.dump({**t,'roads':keep,'houses':h.round().astype(int).tolist()},open(R+f'town{K}.json','w'),separators=(',',':'))
print(K,'roads',len(t['roads']),'->',len(keep),'comb',len(bad),'houses',len(H),'->',len(h))
from PIL import ImageDraw
im=Image.open(f"/tmp/w/net/{'nil' if K=='N1' else 'hay' if K=='I1' else 'fre'}/land{K}.png").convert('RGB');A=np.array(im);I=Image.fromarray(A);nz=L['nz'];g=ImageDraw.Draw(I)
a=np.array(Image.open(RAW+f'plants{K}.png'));sc=Image.fromarray(np.array([[0]*3,[150,150,90]]+[[60,90,50]]*10+[[205,195,120],[95,150,125],[70,140,70],[0]*3,[190,150,130],[180,180,140]],np.uint8)[np.clip((a[...,0]/10).round().astype(int),0,17)][::-1]).resize(I.size);g=ImageDraw.Draw(sc)
for s in L['streams']:g.line([(q[0]/6,nz-q[2]/6) for q in s['p']],fill=(40,90,220),width=max(1,int(s['w']*2.4)))
for r in keep:g.line([(p/6,nz-q/6) for p,q in r['p']],fill=(60,40,20))
for x,z in h[:,:2]:g.rectangle([x/6-1,nz-z/6-1,x/6+1,nz-z/6+1],fill=(200,0,0))
g.line([(x/6,nz-z/6) for x,z in zip(L['x'],L['z'])],fill=(255,0,200),width=2)
for q in L['steam']:g.line([(x/6,nz-z/6) for x,z in zip(q['x'],q['z'])],fill=(0,0,0))
for n,s in L['stations']:i=int(s/5);g.text((L['x'][i]/6+6,nz-L['z'][i]/6),n,fill=(255,255,255))
sc.save(f'/tmp/w/plan{K}.png')
