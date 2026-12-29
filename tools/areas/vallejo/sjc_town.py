"""Streets and houses of San Jose, Santa Clara and Willow Glen about 1923, one set for every landscape: streets of the 1953 sheets that the Thomas Bros. map
of 1926 also shows; houses where the survey of 1899 has them and along the streets laid out since, thinning outward. Run after sjc_prep.sh."""
import os;os.environ['MODERN']='sj'
import json,random,pickle,glob,sys,numpy as np
from scipy.spatial import cKDTree
from scipy.ndimage import map_coordinates,gaussian_filter
from tb_reg import topx,I
import sjc_def as D
R_='/work/ride/';C=np.load('/tmp/w/net/sjs/tb.npz');Cc,dg=C['C'],int(C['deg']);dk=gaussian_filter(np.clip(150-I,0,150)/150,.8)
def dens(a,s=6.):
    a=np.array(a,float);c=np.r_[0,np.cumsum(np.hypot(*np.diff(a,axis=0).T))];k=np.r_[True,np.diff(c)>1e-6];u=np.arange(0,c[-1]+.1,s);return np.c_[np.interp(u,c[k],a[k,0]),np.interp(u,c[k],a[k,1])]
def onmap(q):   # inside the drawn part of the 1926 map, away from its title and tables
    x,y=q[...,0],q[...,1];return (x>110)&(x<3800)&(y>650)&(y<3600)&~((x>1270)&(x<2000)&(y<1240))&~((x>670)&(x<1110)&(y>1860)&(y<2260))&~((x>2740)&(y>2990))&~((x>3400)&(y<900))&~((x>1230)&(x<1860)&(y>2960))&~((x>3420)&(y>2540))
def in26(a):
    q=topx(a,Cc,dg);m=onmap(q)
    if m.mean()<.5:return None
    t=np.gradient(a,axis=0);t/=np.hypot(*t.T)[:,None]+1e-9;n=np.c_[t[:,1],-t[:,0]];v=[]
    for off in range(-14,15,2):
        s=[]
        for w in(4,6,8,10):
            for e in(1,-1):
                p=topx(a+n*(off+e*w),Cc,dg);s.append(map_coordinates(dk,[p[:,1],p[:,0]],order=1,mode='nearest'))
        s=np.array(s);v.append(np.minimum(s[::2].max(0),s[1::2].max(0)))
    return float((np.max(v,0)[m]>.3).mean())
LATE=[[(12700,27560),(14300,28500),(14900,27700),(13900,26500),(12750,27430)],[(13950,31250),(14450,30950),(15900,31500),(15600,31950),(14900,31900)],[(12330,28100),(12600,28350),(13150,27800),(12900,27550),(12690,27540)],[(14050,29150),(14500,29550),(14950,29000),(14500,28650)],[(15080,28950),(14600,28500),(15900,27800),(16700,28500),(16300,29700),(15500,30400),(15250,29200)],[(14900,29150),(15150,29150),(15700,30300),(14900,30500),(14300,29700)]]
def inside(P,x,z):
    c=False
    for (a,b),(d,e) in zip(P,P[1:]+P[:1]):
        if (b>z)!=(e>z) and x<(d-a)*(z-b)/(e-b)+a:c=not c
    return c
late=lambda x,z:any(inside(P,x,z) for P in LATE)
ALL=dict(D.LN);OLD={k:np.load(f'/tmp/w/net/{k}/line.npz')['S'] for k in('cam','sar')};OLD['cam']=OLD['cam'][:1200];OLD['sar']=OLD['sar'][300:1740]
def build():
    R,H=pickle.load(open('/tmp/w/net/sjc/roads.pkl','rb'));out=[];no=0
    for k,w,q in R:
        a=dens(q)
        if len(a)<4:continue
        f=in26(a)
        if f is None:
            if np.mean([late(*v) for v in a[::3]])>.5:no+=1;continue
            out.append(['road',5.6,a,.0]);continue
        if f<.62:no+=1;continue
        out.append(['street',9.,a,f])
    # the streets that carry cars were left out of the vectors: put them back once each
    seen=None
    for k,S in list(ALL.items())+list(OLD.items()):
        S=S[::1];ok=np.ones(len(S),bool) if seen is None else cKDTree(seen).query(S)[0]>9
        r=np.flatnonzero(np.diff(np.r_[0,ok.astype(int),0]))
        for a,b in zip(r[::2],r[1::2]):
            if b-a>8:out.append(['rail',11. if k in('scl','cot') else 9.5,S[a:b],1.])
        seen=S if seen is None else np.vstack([seen,S])
    print('roads',len(R),'kept',len(out),'not there in 1926',no);return out,H
def old_houses():
    h=[]
    for d in('sar','cam'):
        for f in glob.glob(f'/tmp/w/net/{d}/vec/*.pkl'):h+=[q[:2] for q in pickle.load(open(f,'rb'))[1]]
    h=np.array(h);return h[np.unique(np.round(h/9),axis=0,return_index=True)[1]]
O=np.array([9601,25647.]);U=np.array([1564,970.]);U/=np.hypot(*U);V=np.array([-U[1],U[0]]);uv=lambda q:((np.asarray(q)-O)@U,(np.asarray(q)-O)@V)
PARK=[(9425,25950,150),(10190,25600,215),(10180,27440,120),(9700,25230,60),(4795,26840,75),(5060,27060,170),(7150,26330,190)]   # St. James, the Normal School, Backesto, City Hall plaza, Santa Clara's plaza and university, College of the Pacific
def core(x,z):   # the business blocks
    u,v=uv((x,z));return -330<u<430 and -480<v<360
if __name__=='__main__':
    random.seed(1923);ST,H53=build();OH=old_houses();OT=cKDTree(OH);PTS=np.vstack([s[2] for s in ST]);ow=np.concatenate([np.full(len(s[2]),i) for i,s in enumerate(ST)]);W=np.array([s[1] for s in ST]);T=cKDTree(PTS)
    RL=cKDTree(np.vstack(list(ALL.values())+list(OLD.values())));SW=cKDTree(np.vstack([q for n,w,q in pickle.load(open('/tmp/w/net/sjc/streams2.pkl','rb'))]))
    lp=np.load('/tmp/w/loop/line.npz')['S'];ex=[lp]+[np.load(f'/tmp/w/net/{k}/line.npz')['S'] for k in('spm','wye')];SR=cKDTree(np.vstack(ex))
    cell={};HS=[]
    def near(x,z,r=15.5):
        i,j=int(x//16),int(z//16);return any((x-p)**2+(z-q)**2<r*r for a in(-1,0,1) for b in(-1,0,1) for p,q in cell.get((i+a,j+b),()))
    def put(x,z):HS.append((x,z));cell.setdefault((int(x//16),int(z//16)),[]).append((x,z))
    def free(x,z,c=14.):
        for i in T.query_ball_point((x,z),18):
            if np.hypot(PTS[i,0]-x,PTS[i,1]-z)<W[ow[i]]/2+8.5:return False
        return RL.query((x,z))[0]>20 and SW.query((x,z))[0]>32 and SR.query((x,z))[0]>22 and not near(x,z) and not any(np.hypot(x-a,z-b)<r for a,b,r in PARK) and not core(x,z)
    for k,w,a,f in ST:
        if k=='road':continue
        g=np.gradient(a,axis=0);g/=np.linalg.norm(g,axis=1)[:,None]+1e-9;sp=np.hypot(*(a[1]-a[0]))
        for e in(1,-1):
            c=random.uniform(4,16)
            while c<(len(a)-1)*sp-4:
                i=int(c/sp);o=w/2+random.uniform(12.5,15);x=a[i][0]+g[i][1]*o*e;z=a[i][1]-g[i][0]*o*e;n=len(OT.query_ball_point((x,z),110));pr=min(.94,.34+n*.045);c+=random.uniform(16,21) if n>6 else random.uniform(17,30)
                if random.random()<pr and free(x,z):put(x,z)
    n1=len(HS)
    for x,z in OH:   # farmhouses and what stands off the streets
        if in26(np.array([(x-6,z),(x,z),(x+6,z),(x+9,z)])) is None or len(OT.query_ball_point((x,z),150))<9:
            if free(x,z):put(x,z)
    print('houses',n1,len(HS));HA=np.array(HS)
    biz=[]   # brick business blocks along the streets of the middle of town
    for k,w,a,f in ST:
        g=np.gradient(a,axis=0);g/=np.linalg.norm(g,axis=1)[:,None]+1e-9;sp=np.hypot(*(a[1]-a[0]));c=9.
        while c<(len(a)-1)*sp-6:
            i=int(c/sp)
            if core(*a[i]):
                for e in(1,-1):
                    o=w/2+3.6+9.5;x=a[i][0]+g[i][1]*o*e;z=a[i][1]-g[i][0]*o*e
                    if core(x,z) and all(np.hypot(PTS[j,0]-x,PTS[j,1]-z)>W[ow[j]]/2+12 for j in T.query_ball_point((x,z),20)) and not any(np.hypot(x-p,z-q)<18 for p,q,_ in biz) and not any(np.hypot(x-p,z-q)<r+6 for p,q,r in PARK) and SR.query((x,z))[0]>20:biz.append((round(float(x),1),round(float(z),1),round(float(np.arctan2(-e*g[i][1],e*g[i][0])),3)))
            c+=5
    print('business blocks',len(biz));json.dump(biz,open('/tmp/w/net/sjc/biz.json','w'))
    for K,ln in D.LOF.items():
        d=json.load(open(R_+f'line{K}.json'));dx,dz,X,Z=d['dx'],d['dz'],d['nx']*6,d['nz']*6;own=cKDTree(np.c_[d['x'],d['z']]+[dx,dz]);ro=[]
        for k,w,a,f in ST:
            q=a-[dx,dz];ok=(q[:,0]>40)&(q[:,1]>40)&(q[:,0]<X-48)&(q[:,1]<Z-48);dd=own.query(a)[0];ok&=(dd<1000)
            t=np.gradient(a,axis=0);j=own.query(a)[1];P=np.c_[d['x'],d['z']];tg=np.gradient(P,axis=0);tg/=np.hypot(*tg.T)[:,None];t/=np.hypot(*t.T)[:,None]+1e-9;ok&=~((dd<13)&(abs((t*tg[j]).sum(1))>.8))
            r=np.flatnonzero(np.diff(np.r_[0,ok.astype(int),0]))
            for s,e in zip(r[::2],r[1::2]):
                if e-s>3:ro.append(dict(k='street' if k!='road' else 'road',w=w,p=np.round(q[s:e][::1 if k!='rail' else 2],1).tolist()))
        h=HA-[dx,dz];dd=own.query(HA)[0];h=h[(dd<820)&(h[:,0]>40)&(h[:,1]>40)&(h[:,0]<X-48)&(h[:,1]<Z-48)]
        json.dump(dict(roads=ro,houses=[[round(a),round(b),12] for a,b in h]),open(R_+f'town{K}.json','w'),separators=(',',':'));print(K,'streets',len(ro),'houses',len(h),os.path.getsize(R_+f'town{K}.json')//1000)
