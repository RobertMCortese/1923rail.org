"""Homes that front on the street the car itself runs in: the 1899 survey stops short of The Alameda's middle, Lincoln Avenue and San Carlos Street. Thickness is a guess."""
import json,random,re,numpy as np
from scipy.spatial import cKDTree
R='/work/ride/';M=json.loads(re.search(r'SJMAIN=(\{.*?\});\n',open(R+'sjlots.js').read())[1]);random.seed(1923)
def clara(K,t,d):   # Santa Clara's own streets and houses, as surveyed for the railroad line
    if K!='J1':return t
    m=json.load(open(R+'townM1.json'));e=json.load(open(R+'lineM1.json'));o=np.array([e['dx']-d['dx'],e['dz']-d['dz']]);P=np.c_[d['x'],d['z']];T=cKDTree(P);tg=np.gradient(P,axis=0);tg/=np.hypot(*tg.T)[:,None];G=np.array([d['dx'],d['dz']]);old=t['houses'];inn=lambda q:(q[:,0]+G[0]<6150)&(q[:,1]+G[1]>26250)&(q[:,0]>45)&(q[:,1]<d['nz']*6-50)&(q[:,1]>45)
    keep=[r for r in t['roads'] if not inn(np.array(r['p'])).mean()>.5]
    for r in m['roads']:
        q=np.array(r['p'])+o;ok=inn(q)
        if ok.sum()<4:continue
        v=np.gradient(q,axis=0);v/=np.hypot(*v.T)[:,None]+1e-9;dd,j=T.query(q);ok&=~((dd<14)&(abs((v*tg[j]).sum(1))>.8));w=np.flatnonzero(np.diff(np.r_[0,ok.astype(int),0]))
        for a,b in zip(w[::2],w[1::2]):
            if b-a>3:keep.append(dict(k=r['k'],w=r['w'],p=np.round(q[a:b],1).tolist()))
    h=np.array([x[:2] for x in m['houses']])+o;h=h[inn(h)&(T.query(h)[0]>24)];hh=[x for x in old if not inn(np.array([x[:2]],float))[0]];print('Santa Clara',len(t['roads']),len(keep),len(h));return dict(roads=keep,houses=hh+[[round(a),round(b),12] for a,b in h])
for K,m in M.items():
    t=json.load(open(f'/tmp/w/net/sjc/town0/town{K}.json'));d=json.load(open(R+f'line{K}.json'));P=np.c_[d['x'],d['z']];t=clara(K,t,d);g=np.gradient(P,axis=0);g/=np.hypot(*g.T)[:,None];H=[tuple(h[:2]) for h in t['houses']];RD=np.array([(x,z,r['w']) for r in t['roads'] for x,z in r['p']]);RT=cKDTree(RD[:,:2]);LT=cKDTree(P);C=cKDTree(np.array([q[:2] for s in d['streams'] for q in (s['p'] if isinstance(s,dict) else s)])) if d['streams'] else None
    ST=[np.c_[e['x'],e['z']] for e in d['steam'] if len(e['x'])>3 and not e.get('second')];S=[cKDTree(q) for q in ST];n0=len(H);X0,Z0=d['nx']*6,d['nz']*6
    half=lambda s:[h for a,h in m['half'] if a<=s][-1];full=lambda s:([f for a,b,f in m['rows'] if a<=s<=b] or [0])[-1]
    pr=lambda s,x,z:0 if full(s)>=.3 else {'J1':.8,'J2':.7,'J4':.12 if s>900 else .3,'J8':.55,'JA':.6 if x<7700 else .8,'JB':.5 if z<23300 else .8}.get(K,.8)
    for e in(1,-1):
        s=20.
        while s<m['len']-20:
            i=int(s/5);h=half(s)+random.uniform(15,18);x=P[i][0]+g[i][1]*h*e;z=P[i][1]-g[i][0]*h*e;s+=random.uniform(17,24)
            gx,gz=x+d['dx'],z+d['dz']
            if random.random()>pr(i*5,gx,gz) or not(60<x<X0-60 and 60<z<Z0-60):continue
            if LT.query((x,z))[0]<half(i*5)+12.5 or any(np.hypot(RD[j,0]-x,RD[j,1]-z)<RD[j,2]/2+9 for j in RT.query_ball_point((x,z),16)):continue
            if C is not None and C.query((x,z))[0]<36 or any(q.query((x,z))[0]<14 for q in S):continue
            if any((x-a)**2+(z-b)**2<15.5**2 for a,b in H):continue
            H.append((x,z))
    t['houses']=[[round(a),round(b),12] for a,b in H];json.dump(t,open(R+f'town{K}.json','w'),separators=(',',':'));print(K,n0,len(H))
