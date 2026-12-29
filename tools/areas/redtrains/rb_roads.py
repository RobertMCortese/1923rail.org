"""Streets by name plus the survey's houses -> roads.pkl"""
import pickle,glob,numpy as np
from scipy.spatial import cKDTree
O='/tmp/w/net/rb/';L=np.load(O+'line.npz');T=cKDTree(L['S']);N=pickle.load(open(O+'named.pkl','rb'))[0]
h=[]
for f in glob.glob(O+'vec/*.pkl'):h+=[q[:5] for q in pickle.load(open(f,'rb'))[1]]
h=np.array(h);h=h[(h[:,2]*h[:,3]>70)&(h[:,3]>7.5)];HT=cKDTree(h[:,:2]);R=[]
main={'Market St','Adeline St','Peralta St','Webster St','14th St','12th St','7th St','Seminary Ave','Grand Ave','Foothill Blvd','Mission Blvd','E 14th St','International Blvd','Hesperian Blvd','San Leandro Blvd','Bancroft Ave','Fruitvale Ave','High St','Park Blvd','Broadway','Telegraph Ave','San Pablo Ave','Lakeside Dr','Castro Valley Blvd','E Lewelling Blvd','Davis St','Dolores Ave','Estudillo Ave','A St'}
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
    dt=p[:,0].mean()<-23900
    R.append(('street' if town else 'road',(13. if dt or k in main and p[:,0].mean()<-15500 else 10. if k in main else 8.5) if town else (6.5 if k in main else 5.),p))
RT=cKDTree(np.vstack([r[2] for r in R]));d=RT.query(h[:,:2])[0];dt=T.query(h[:,:2])[0];nn=np.array([len(q) for q in HT.query_ball_point(h[:,:2],70)])
k=(d>7.2)&(dt>13)&((d<62)|((d<420)&(nn<5)&(h[:,4]<2)));h=h[k];import rb_shore as so;h=h[~(so.water(h[:,0],h[:,1])|so.marsh(h[:,0],h[:,1]))];pickle.dump((R,h),open(O+'roads.pkl','wb'));print('roads',len(R),'houses',len(h),'dropped',(~k).sum(),[(a,int(((T.query(h[:,:2])[1]*5>=a)&(T.query(h[:,:2])[1]*5<a+1000)).sum())) for a in range(0,19500,1000)])

# ---- shop lots on the side streets of the three town centres
import json
A=np.vstack([q[2] for q in N]);own=np.concatenate([np.full(len(q[2]),i) for i,q in enumerate(N)]);AK=cKDTree(A);st=dict(json.load(open(O+'stops.json')));S=L['S'];O_=[]
rng=np.random.default_rng(7)
for nm,c,rad,mx,f in(('bway',S[st["Seventh and Broadway"]//5],560,520,.9),('west',S[st["Seventh and Peralta"]//5],300,260,.5),('west2',S[st["Seventh and Adeline"]//5],260,240,.4),('fru',S[st["Fruitvale"]//5],260,240,.55),('mel',S[st["Melrose"]//5],220,220,.4),('sem',S[st["Seminary"]//5],140,140,.4)):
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
