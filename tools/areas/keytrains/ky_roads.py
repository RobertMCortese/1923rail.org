"""Streets by name plus the survey's houses -> roads.pkl"""
import os,pickle,glob,numpy as np
from scipy.spatial import cKDTree
LN=os.environ['LINE'];O=f'/tmp/w/net/{LN}/';L=np.load(O+'line.npz');T=cKDTree(L['S']);N=pickle.load(open(O+'named.pkl','rb'))[0]
h=[]
for f in glob.glob(O+'vec/*.pkl'):h+=[q[:5] for q in pickle.load(open(f,'rb'))[1]]
h=np.array(h);h=h[(h[:,2]*h[:,3]>70)&(h[:,3]>7.5)];HT=cKDTree(h[:,:2]);R=[]
import ky_shore as _s   # the hatching of the marsh looks like streets on the sheet: there were none
_N=[]
for k,l,p in N:
    b=_s.marsh(p[:,0],p[:,1]);r=np.flatnonzero(np.diff(np.r_[0,(~b).astype(int),0]))
    for i,j in zip(r[::2],r[1::2]):
        if j-i>8:_N.append((k,l,p[i:j]))
N=_N
main={'Adeline St west','Shattuck Ave','University Ave','Ashby Ave','Dwight Way','Solano Ave','Sacramento St','College Ave','Alcatraz Ave','Stanford Ave','Hopkins St','Market St','Park St','Webster St','Central Ave','Encinal Ave','Lincoln Ave','Santa Clara Ave','Grand St','Pacific Ave','Fernside Blvd','Main St','Adeline St','Peralta St','Webster St','14th St','12th St','7th St','Seminary Ave','Grand Ave','Foothill Blvd','Mission Blvd','E 14th St','International Blvd','Hesperian Blvd','San Leandro Blvd','Bancroft Ave','Fruitvale Ave','High St','Park Blvd','Broadway','Telegraph Ave','San Pablo Ave','Lakeside Dr','Castro Valley Blvd','E Lewelling Blvd','Davis St','Dolores Ave','Estudillo Ave','A St'}
N=sorted(N,key=lambda q:-q[1]);M_=[];G_={}
for k,l,p in N:   # one street that carries two names in today's file counts once
    t_=np.gradient(p,axis=0);t_/=np.linalg.norm(t_,axis=1)[:,None]+1e-9;keep=np.ones(len(p),bool)
    for i,(q,t) in enumerate(zip(p,t_)):
        a,b=int(q[0]//12),int(q[1]//12)
        if any(np.hypot(*(o-q))<11 and abs(u@t)>.85 for x in(-1,0,1) for y in(-1,0,1) for o,u in G_.get((a+x,b+y),())):keep[i]=False
    r=np.flatnonzero(np.diff(np.r_[0,keep.astype(int),0]))
    for a,b in zip(r[::2],r[1::2]):
        if b-a>8:M_.append((k,l,p[a:b]))
    for q,t in zip(p[keep],t_[keep]):G_.setdefault((int(q[0]//12),int(q[1]//12)),[]).append((q,t))
print('streets',len(N),len(M_));N=M_
AT=cKDTree(np.vstack([q[2] for q in N]))
for k,l,p in N:
    n=np.mean([len(q) for q in HT.query_ball_point(p[::12],110)]);m=np.mean([len(q) for q in AT.query_ball_point(p[::12],170)]);town=n>7 or m>150 or p[:,0].mean()<-15500 and p[:,1].mean()>69700
    if not town and len(p)*4<110:continue
    dt=p[:,1].mean()>76000 and p[:,0].mean()<-23900
    R.append(('street' if town else 'road',(13. if dt or k in main and p[:,0].mean()<-15500 else 10. if k in main else 8.5) if town else (6.5 if k in main else 5.),p))
RT=cKDTree(np.vstack([r[2] for r in R]));d=RT.query(h[:,:2])[0];dt=T.query(h[:,:2])[0];nn=np.array([len(q) for q in HT.query_ball_point(h[:,:2],70)])
k=(d>7.2)&(dt>13)&((d<62)|((d<420)&(nn<5)&(h[:,4]<2)));h=h[k];import ky_shore as so;h=h[~(so.water(h[:,0],h[:,1])|so.marsh(h[:,0],h[:,1]))];
# rows of houses are printed as solid black strips along the streets: one house to every lot of 13 m there
import lpmap
from scipy.ndimage import map_coordinates as mc,uniform_filter
_c={}
def blk(q):
    k=(int(q[0]//1200),int(q[1]//1200))
    if k not in _c:
        A=lpmap.warp(k[0]*1200-60,k[0]*1200+1260,k[1]*1200-60,k[1]*1200+1260,3.)[...,:3].astype(int);lim=150 if np.percentile(A.max(2),2)>70 else 125;_c[k]=(A.max(2)<lim).astype(np.float32)
    D=_c[k];i=int((k[1]*1200+1260-q[1])/3);j=int((q[0]-k[0]*1200+60)/3);return D[max(0,i),max(0,j)] if i<D.shape[0] and j<D.shape[1] else 0
add=[];G2={}
def near(q,r):
    a,b=int(q[0]//20),int(q[1]//20);return any((o[0]-q[0])**2+(o[1]-q[1])**2<r*r for x in(-1,0,1) for y in(-1,0,1) for o in G2.get((a+x,b+y),()))
for q in h:G2.setdefault((int(q[0]//20),int(q[1]//20)),[]).append(q)
for kd,w_,p in R:
    if kd!='street':continue
    t=np.gradient(p,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]+1e-9
    for e in(-1,1):
        nn_=np.c_[t[:,1],-t[:,0]]*e;f=np.array([max(blk(p[i]+nn_[i]*v) for v in(12,15,18,21)) for i in range(len(p))]);f=np.convolve(f,np.ones(5)/5,'same');l_=-99
        for i in range(3,len(p)-3):
            if f[i]<.55 or (i-l_)*4<13:continue
            q=p[i]+nn_[i]*(w_/2+13)
            if T.query(q)[0]<17 or near(q,11.5) or RT.query(q)[0]<w_/2+8.5:continue
            add.append([q[0],q[1],12,12,1]);G2.setdefault((int(q[0]//20),int(q[1]//20)),[]).append(q);l_=i
print('from strips',len(add));h=np.vstack([h,np.array(add)]);h=h[~(so.water(h[:,0],h[:,1])|so.marsh(h[:,0],h[:,1]))]
pickle.dump((R,h),open(O+'roads.pkl','wb'));print('roads',len(R),'houses',len(h),'dropped',(~k).sum(),[(a,int(((T.query(h[:,:2])[1]*5>=a)&(T.query(h[:,:2])[1]*5<a+1000)).sum())) for a in range(0,int(L['s'][-1]),1000)])

# ---- shop lots on the side streets of the three town centres
import json
A=np.vstack([q[2] for q in N]);own=np.concatenate([np.full(len(q[2]),i) for i,q in enumerate(N)]);AK=cKDTree(A);st=dict(json.load(open(O+'stops.json')));S=L['S'];O_=[]
rng=np.random.default_rng(7)
CN=dict(kybe=[('sh','Alcatraz Key station',150,150,.4),('dt','University Avenue Key station',330,330,.85)],kynb=[('uni','Sacramento and University',130,130,.35)],kycl=[('tel','55th and Telegraph',130,130,.5),('col','Claremont and College',150,150,.55)],kypi=[('gr','40th and Grove',120,120,.4),('tel','40th and Telegraph',150,150,.6),('bw','40th and Broadway',130,130,.5),('pa','Piedmont Avenue station',200,200,.6)],kygl=[('mk','22nd and Market',110,110,.4),('sp','22nd and San Pablo',200,200,.6),('inn','Key Route Inn',330,330,.75)],kytw=[('ad','12th and Adeline Key station',130,130,.4),('mk','12th and Market Key station',130,130,.45),('bw','12th and Broadway Key station',420,420,.9)])[LN]
for nm,c,rad,mx,f in [(a_,S[st[b_]//5],c_,d_,e_) for a_,b_,c_,d_,e_ in CN]:
    for i,(k,l,p) in enumerate(N):
        d=np.hypot(*(p-c).T)
        if d.min()>rad or len(p)<12:continue
        t=np.gradient(p,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]
        for j in range(4,len(p)-3,2):
            if d[j]>rad or T.query(p[j])[0]>mx:continue
            for e in(-1,1):
                q=p[j]+np.array([t[j][1],-t[j][0]])*e*18.4
                if T.query(q)[0]<30 or rng.random()>f:continue
                if any(own[m]!=i for m in AK.query_ball_point(q,14.5)):continue
                if O_ and min((q[0]-o[0])**2+(q[1]-o[1])**2 for o in O_[-900:])<67:continue
                r=np.arctan2(-e*t[j][1],e*t[j][0]);O_.append([round(float(q[0]),1),round(float(q[1]),1),round(float(r),2)])
    print(nm,len(O_))
json.dump(O_,open(O+'shops.json','w'),separators=(',',':'))
