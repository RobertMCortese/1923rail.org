"""Joins the road pieces read off the sheets into whole roads, adds the highway beside the track, sorts out the houses. -> roads.pkl"""
import os;LW='/tmp/w/net/'+os.environ['LINE']+'/'
import sys;sys.path.insert(0,'/work');sys.path.insert(0,'/work/net')
import pickle,glob,numpy as np
from scipy.spatial import cKDTree
from skimage.measure import approximate_polygon
L=np.load(LW+'line.npz');LS,Ls=L['S'],L['s'];TR=cKDTree(LS);TG=np.gradient(LS,axis=0);TG/=np.linalg.norm(TG,axis=1)[:,None]
segs=[];H=[]
for f in glob.glob(LW+'vec/*.pkl'):
    R,h,_,_=pickle.load(open(f,'rb'));H+=h
    for r in R:
        l=np.hypot(*np.diff(r,axis=0).T).sum()
        if l>=14:segs.append(approximate_polygon(r,3.2))
if os.environ['LINE']=='uni':   # the 1914 sheet is drawn up to 55 m too far north by Twin Lakes; measured on the steam track
    f_=lambda x:np.interp(x,[200,900,1500,2600,3400],[-55,-50,-36,-34,0]);segs=[np.c_[p[:,0],p[:,1]+f_(p[:,0])] for p in segs];H=[(q[0],q[1]+f_(q[0]),*q[2:]) for q in H]
ln=lambda p:np.hypot(*np.diff(p,axis=0).T).sum()
# drop pieces that merely run along the rails
def alongrail(p):
    q=np.vstack([p,(p[1:]+p[:-1])/2]);d,i=TR.query(q);v=p[-1]-p[0];v=v/(np.linalg.norm(v)+1e-9);return d.max()<34 and abs(v@TG[i[0]])>.85
segs=[p for p in segs if not alongrail(p)];print('pieces',len(segs))
def dirs(p,e):
    q=p if e else p[::-1];a=q[-1];k=len(q)-2
    while k>0 and np.linalg.norm(a-q[k])<22:k-=1
    v=a-q[k];return a,v/(np.linalg.norm(v)+1e-9)
for gap,ca,cb in((30,.85,.6),(75,.94,.88),(135,.975,.95)):
    E=[(i,e,*dirs(p,e)) for i,p in enumerate(segs) for e in(0,1)];XY=np.array([q[2] for q in E]);tr=cKDTree(XY);C=[]
    for a,b in tr.query_pairs(gap):
        i,j=E[a],E[b]
        if i[0]==j[0]:continue
        v=j[2]-i[2];d=np.linalg.norm(v);u=v/d if d>6 else i[3]
        if i[3]@u>ca and -(j[3]@u)>ca and -(i[3]@j[3])>cb:C.append((d*(2-i[3]@u-(-(j[3]@u))+.3),a,b))
    C.sort();used=set();lk={}
    for _,a,b in C:
        if a in used or b in used:continue
        used|={a,b};lk[a]=b;lk[b]=a
    done=set();new=[]
    for i in range(len(segs)):
        if i in done:continue
        # walk to one end
        cur,e=i,0;seen={i}
        while (2*cur+e) in lk:
            o=lk[2*cur+e];cur,e=o//2,1-(o%2)
            if cur in seen:break
            seen.add(cur)
        start=cur;P=[];se=e;vis=set()
        while cur not in vis:
            vis.add(cur);done.add(cur);p=segs[cur] if e==0 else segs[cur][::-1];P.append(p);o=lk.get(2*cur+1-e)
            if o is None:break
            cur,e=o//2,o%2
        new.append(np.vstack(P))
    segs=new;print('gap',gap,'roads',len(segs))
# meet the road ahead at a junction
def dens(p,st=6.):
    c=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];k=np.r_[True,np.diff(c)>1e-6];n=max(2,int(c[-1]/st)+1);u=np.linspace(0,c[-1],n);return np.c_[np.interp(u,c[k],p[k,0]),np.interp(u,c[k],p[k,1])]
segs=[p for p in segs if ln(p)>30];D=[dens(p) for p in segs];own=np.concatenate([np.full(len(d),i) for i,d in enumerate(D)]);A=np.vstack(D);tr=cKDTree(A);att=np.zeros((len(segs),2),bool)
for i,p in enumerate(segs):
    for e in(0,1):
        a,v=dirs(p,e);best=None
        for k in tr.query_ball_point(a,62):
            if own[k]==i:continue
            w=A[k]-a;d=np.linalg.norm(w)
            if d<9 or w@v/d>.93:
                if best is None or d<best[0]:best=(d,A[k])
        if best:
            att[i,e]=True
            if best[0]>1:segs[i]=np.vstack([segs[i],best[1]]) if e else np.vstack([best[1],segs[i]])
H=np.array([q[:5] for q in H]);HT=cKDTree(H[:,:2])
keep=[]
for i,p in enumerate(segs):
    l=ln(p);n=att[i].sum()
    if l<150 and n==0 or l<75 and n<2 or l<28:continue
    if alongrail(p):continue
    keep.append(p)
# a road that stops short in open, level country is carried straight on to the road ahead of it
from lp_base import height
D=[dens(p) for p in keep];own=np.concatenate([np.full(len(d),i) for i,d in enumerate(D)]);A=np.vstack(D);tr=cKDTree(A);ext=0
for i,p in enumerate(keep):
    if ln(p)<130:continue
    for e in(0,1):
        a,v=dirs(keep[i],e)
        if any(own[k]!=i for k in tr.query_ball_point(a,14)):continue
        u=np.arange(14,760,7.);q=a+v*u[:,None];hit=None
        for c,k in enumerate(tr.query_ball_point(q,8)):
            k=[z for z in k if own[z]!=i or np.linalg.norm(A[z]-a)>400]
            if k:hit=c;tgt=A[k[0]];break
        if hit is None:continue
        q=q[:hit+1];h=height(q[:,0],q[:,1])
        if len(q)>3 and abs(np.gradient(h,7)).max()>.07 or h.min()<1.3:continue
        keep[i]=np.vstack([keep[i],tgt]) if e else np.vstack([tgt,keep[i]]);ext+=1
print('carried on',ext)
# loose pieces joined to nothing are dropped unless they are long or serve houses
D=[dens(p) for p in keep];own=np.concatenate([np.full(len(d),i) for i,d in enumerate(D)]);A=np.vstack(D);tr=cKDTree(A);par=list(range(len(keep)))
def root(i):
    while par[i]!=i:par[i]=par[par[i]];i=par[i]
    return i
for i,j in tr.query_pairs(12,output_type='ndarray'):
    a,b=root(own[i]),root(own[j])
    if a!=b:par[a]=b
tot={}
for i,p in enumerate(keep):tot[root(i)]=tot.get(root(i),0)+ln(p)
keep=[p for i,p in enumerate(keep) if tot[root(i)]>420]
print('kept',len(keep),'km',sum(map(ln,keep))/1000)
# the state highway (Monterey Road) beside the rails; metres to the right of travel. Fourth Street carries the track itself
import json;HW=json.load(open(LW+'streets.json'))
O=[]
for a,b,la,k,w in HW:
    m=(Ls>=a)&(Ls<=b);t=TG[m];O.append((k,w,(LS[m]+np.c_[t[:,1],-t[:,0]]*la)[::2]))
hw=cKDTree(np.vstack([o[2] for o in O] or [np.array([[-1e6,-1e6]])]));out=[]
for p in keep:
    q=dens(p);d,i=hw.query(q);tt=np.gradient(q,axis=0);tt/=np.linalg.norm(tt,axis=1)[:,None]+1e-9;_,j=TR.query(q);par=(d<17)&(abs((tt*TG[j]).sum(1))>.9);dr=TR.query(q)[0];par|=(dr<15)&(abs((tt*TG[j]).sum(1))>.8)
    run=np.flatnonzero(np.diff(np.r_[0,(~par).astype(int),0]))
    for a,b in zip(run[::2],run[1::2]):
        if (b-a)*6>=30:out.append(q[a:b])
nh=[len(HT.query_ball_point(q[len(q)//2],130)) for q in out]
R=[(k,w,p) for k,w,p in O]
for q,n in zip(out,nh):
    town=n>14;R.append(('street' if town else 'road',8.5 if town else 5.6 if ln(q)>500 else 4.4,q))
RT=cKDTree(np.vstack([dens(r[2],5) for r in R]));d,_=RT.query(H[:,:2]);dt,_=TR.query(H[:,:2]);k=(d>7.2)&(H[:,2]*H[:,3]>70)&(H[:,3]>7.5)&(dt>15);H=H[k]
# lettering makes rows of false squares: keep small blobs only where they are near a road or stand alone
d,_=RT.query(H[:,:2]);t2=cKDTree(H[:,:2]);nn=np.array([len(q) for q in t2.query_ball_point(H[:,:2],70)]);H=H[(d<75)|((d<420)&(nn<6)&(H[:,4]<2))]
pickle.dump((R,H),open(LW+'roads.pkl','wb'));print('roads',len(R),'houses',len(H))
