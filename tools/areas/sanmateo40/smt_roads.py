"""All streets of the San Mateo line in one list: the federal file by name north of Colma (smt_base.py), the 1915 survey through Colma and Baden (LINE=smtv lp_roads.py), and from San Bruno
south the streets and houses already checked for the steam line (townP3, townP4, townP5)."""
import json,pickle,numpy as np
from scipy.spatial import cKDTree
O='/tmp/w/net/smt/';L=np.load(O+'line.npz');P=L['S'];T=cKDTree(P);t=np.gradient(P,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]
sf,_=pickle.load(open(O+'roads_sf.pkl','rb'));sv,hv=pickle.load(open('/tmp/w/net/smtv/roads.pkl','rb'));R=list(sf);H=[]
def runs(k,m):r=np.flatnonzero(np.diff(np.r_[0,k.astype(int),0]));return [(a,b) for a,b in zip(r[::2],r[1::2]) if b-a>=m]
from shapely.geometry import LineString,MultiLineString
from shapely.ops import linemerge
import glob,re
# Colma and Baden: the old roads by name, and the drives of the cemeteries traced by eye from the survey of 1915
S=json.load(open(O+'streets.json'));NM=['Hillside Blvd','el Camino Real','Lawndale Blvd','F St','E St','D St','C St','B St','A St','Clark Ave','San Pedro Rd','E Market St','Market St','Washington St','Collins Ave','Serramonte Blvd','Grand Ave','Oak Ave','Chestnut Ave','Price St','Castle St','1st St','2nd St','Reiner St','Bryant St','Albert St','Hill St','Mission Rd']
def dens(p,h=5):return np.array(LineString(p).segmentize(h).coords)
new=[]
for k in NM:
    for g in S.get(k,[]):
        p=dens(g)
        for a,b in runs((p[:,1]<64300)&(p[:,1]>(59300 if k=='el Camino Real' else 60700))&(p[:,0]<-38250)&(p[:,0]>-42200),3):new.append((k,p[a:b]))
by={}
for k,p in new:by.setdefault(k,[]).append(p)
seen=None
for k,Q in by.items():
    m=linemerge(MultiLineString([LineString(q) for q in Q]))
    for g in sorted((m.geoms if hasattr(m,'geoms') else[m]),key=lambda e:-e.length):
        if g.length<40:continue
        p=dens(g.coords);keep=np.ones(len(p),bool) if seen is None else cKDTree(seen).query(p)[0]>18   # two carriageways of one road count once
        for a,b in runs(keep,6):R.append(('road',6.5 if k in('el Camino Real','Hillside Blvd') else 5.2,p[a:b]))
        seen=p if seen is None else np.vstack([seen,p])
l2=lambda *q:[(-40600+2*x-8,63500-2*y) for x,y in q];l3=lambda *q:[(-42200+2*x-10,66600-2*y) for x,y in q]
DR=[l2((300,390),(415,500),(605,605)),l2((520,380),(350,492),(258,600),(275,692),(385,800)),l2((412,372),(520,500),(610,600)),l2((275,692),(435,552),(505,495)),l2((365,620),(470,725)),l2((265,560),(365,620),(440,690)),l2((225,410),(300,390)),l2((228,215),(120,300),(35,370)),l2((345,212),(265,330),(150,400)),l2((230,260),(265,215),(300,235),(295,275),(250,285),(230,260)),l2((130,270),(180,250),(225,275),(205,320),(155,330),(130,270)),
 l3((655,1390),(740,1280),(870,1200)),l3((655,1390),(760,1440),(800,1390),(890,1210)),l3((740,1280),(775,1340),(700,1330),(655,1390)),l3((790,1165),(900,1210),(1015,1285)),l3((440,1550),(400,1545),(360,1540),(325,1560),(320,1600),(205,1640),(240,1670),(380,1655),(420,1620),(400,1560)),l3((565,1630),(480,1680),(400,1690),(390,1760),(440,1850),(480,1800),(465,1730),(480,1680)),l3((770,1790),(900,1700),(910,1740),(830,1830))]
for q in DR:R.append(('road',4.2,dens(q)))
h=[]
for f in glob.glob(O+'vec/*.pkl'):h+=[q[:5] for q in pickle.load(open(f,'rb'))[1]]
h=np.array(h);rt=cKDTree(np.vstack([np.asarray(p) for _,_,p in R]+[P]));d=rt.query(h[:,:2])[0];q=(h[:,1]>60700)&(h[:,1]<64300)&(h[:,0]<-38300)&(h[:,0]>-42200)&(d<70)&(d>9)&(h[:,2]*h[:,3]>70)&(h[:,3]>7.5);H+=h[q][:,:2].tolist();print('Colma and Baden houses',q.sum())
Z0=64300;seen=None
for K in('P4','P3'):
    d=json.load(open(f'/work/ride/town{K}.json'));l=json.load(open(f'/work/ride/line{K}.json'));o=np.array([l['dx'],l['dz']]);new=[]
    old=cKDTree(np.vstack([np.asarray(p) for _,_,p in R]))
    for r in d['roads']:
        p=np.array(r['p'],float)+o
        if K=='P4' and p[:,1].max()>66000:continue
        keep=old.query(p)[0]>16
        if seen is not None:keep&=cKDTree(seen).query(p)[0]>22
        for a,b in runs(keep,4):R.append((r['k'],r['w'],p[a:b]));new.append(p[a:b])
    seen=np.vstack(new) if seen is None else seen
    h=np.array(d['houses'],float)[:,:2]+o;h=h[h[:,1]<=64000]
    if H:h=h[cKDTree(np.array(H)).query(h)[0]>14]
    H+=h.tolist();print(K,len(d['roads']),len(h))
out=[];cut=0
for k,w,p in R:   # the street the cars run in is laid by the line itself
    d,j=T.query(p);tp=np.gradient(p,axis=0);tp/=np.linalg.norm(tp,axis=1)[:,None]+1e-9;par=(abs((tp*t[j]).sum(1))>.8)&(d<(15 if p[:,1].mean()>60700 or p[:,0].mean()>-31000 else 9));cut+=par.sum()
    for a,b in runs(~par,4):out.append((k,w,p[a:b]))
pickle.dump((out,np.array(H)),open(O+'roads.pkl','wb'));print('roads',len(out),'houses',len(H),'cut',cut)
import shutil;shutil.copy('/tmp/w/net/pen/streams2.pkl',O+'streams2.pkl')
