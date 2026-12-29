"""After pen_prep and pen_steam: python3 pen_fix.py. Corrects what today's maps got wrong for 1923. Always starts from the .raw copies.
1 drops 'streets' that are really the hatching of the map's marsh and flat symbols (three or more parallel lines closer than 50 m)
2 houses that stood only on those; San Francisco's detached houses (peninsula.js builds rows)
3 woodland north of San Bruno: grazed grass in 1923, kept only in Golden Gate Park, the Presidio and Sutro's planted forest
4 El Palo Alto"""
import json,os,shutil,sys,numpy as np
from scipy.spatial import cKDTree
from PIL import Image
R='/work/ride/';RAW='/tmp/w/raw/';os.makedirs(RAW,exist_ok=True)
for K in sys.argv[1:] or['P1','P2','P3','P4','P5']:
    L=json.load(open(R+f'line{K}.json'));ox,oz=L['dx'],L['dz']
    for f in(f'town{K}.json',f'plants{K}.png'):
        if not os.path.exists(RAW+f) or '--new' in sys.argv:shutil.copy(R+f,RAW+f)
    t=json.load(open(RAW+f'town{K}.json'));RD=t['roads'];pts=[];who=[];dr=[]
    for i,r in enumerate(RD):
        p=np.array(r['p'],float)
        if len(p)<2:continue
        g=np.gradient(p,axis=0);g/=np.hypot(*g.T)[:,None]+1e-9;pts.append(p);dr.append(g);who+=[i]*len(p)
    P=np.vstack(pts);D=np.vstack(dr);who=np.array(who);tr=cKDTree(P);bad=set()
    for i,r in enumerate(RD):
        m=np.where(who==i)[0]
        if r['k']!='street' or len(m)<2:continue
        n=0;S=m[::max(1,len(m)//25)]
        for a in S:
            nb=np.array(tr.query_ball_point(P[a],58));nb=nb[who[nb]!=i];nb=nb[np.abs(D[nb]@D[a])>.94];v=(P[nb]-P[a])@np.array([-D[a][1],D[a][0]])
            off=np.unique(np.round(np.sort(v[np.abs(v)>8])/14));n+=len(off)>=2
        if n/len(S)>.45:bad.add(i)
    if K in('P3','P4','P5'):   # the comb lines run due east and west; no real street of the Peninsula towns does
        ew=np.abs(D[:,0])>.985;ok=np.array([r['k']!='hwy' for r in RD])[who]&~((K=='P5')&(P[:,1]>12800));C=ew&ok
        for i,r in enumerate(RD):
            m=np.where(who==i)[0]
            if len(m)>1 and ok[m[0]] and C[m].mean()>.55:bad.add(i)
        for _ in range(4):   # bits left over between them
            bt=cKDTree(P[np.isin(who,list(bad))]) if bad else None
            if bt is None:break
            for i,r in enumerate(RD):
                m=np.where(who==i)[0]
                if i in bad or len(m)<2 or not ok[m[0]]:continue
                l=np.hypot(*np.diff(P[m],axis=0).T).sum()
                if l<420 and (bt.query(P[m])[0]<70).mean()>.6:bad.add(i)
    keep=[r for i,r in enumerate(RD) if i not in bad];bt=cKDTree(P[np.isin(who,list(bad))]) if bad else None;gt=cKDTree(P[~np.isin(who,list(bad))])
    H=t['houses'];h2=[]
    for h in H:
        if bt is not None and bt.query(h[:2])[0]<34 and gt.query(h[:2])[0]>40:continue
        if K=='P5' and h[1]>11300:continue
        h2.append(h)
    new=[]
    if K in('P4','P5'):
        from shapely.geometry import LineString,MultiLineString
        from shapely.ops import linemerge
        old=json.load(open('/work/net/osm_old.json'));rg=np.random.default_rng(1923);nx,nz=L['nx']*6,L['nz']*6;kp=[np.array(r['p']) for r in keep];tk=cKDTree(np.vstack(kp)) if kp else None;rl=cKDTree(np.c_[L['x'],L['z']]);by={}
        for a_,Q in old.items():
            for n_,p in Q:
                if 'Airport' in n_ or n_.startswith('E Grand') or a_=='bay' and 'Bay' in n_:continue
                by.setdefault((a_,n_),[]).append(p)
        for(a_,n_),Q in sorted(by.items()):
            g=linemerge(MultiLineString([q for q in Q if len(q)>1]))
            for l in(g.geoms if hasattr(g,'geoms') else[g]):
                if l.length<45:continue
                p=np.array([l.interpolate(d).coords[0] for d in np.arange(0,l.length,6.)])-[ox,oz]
                q=(p[:,0]>30)&(p[:,1]>30)&(p[:,0]<nx-30)&(p[:,1]<nz-30)&(tk.query(p)[0]>16)&(rl.query(p)[0]<1500)
                for run in np.split(np.arange(len(p)),np.where(~q)[0]):
                    run=run[q[run]]
                    if len(run)<8:continue
                    u=p[run]
                    if new:   # two carriageways of one street count once
                        d=cKDTree(np.vstack([r['p'] for r in new])).query(u)[0]
                        if (d<13).mean()>.6:continue
                    new.append({'k':'street','w':8.5,'p':[[round(float(x),1),round(float(z),1)] for x,z in u]});ch={'ssf':.62,'vis':.4,'bay':.42}[a_]
                    if K=='P5' and u[:,1].mean()>11300:continue
                    for k in range(2,len(u)-2,3):
                        t_=u[k+1]-u[k-1];t_/=np.hypot(*t_)
                        for e in(-1,1):
                            if rg.random()<ch:
                                x,z=u[k]+np.array([t_[1],-t_[0]])*e*(15.5+rg.random()*3)
                                if rl.query([x,z])[0]<700:h2.append([int(round(x)),int(round(z)),12])
        keep=keep+new
    json.dump({**t,'roads':keep,'houses':h2},open(R+f'town{K}.json','w'),separators=(',',':'))
    a=np.array(Image.open(RAW+f'plants{K}.png'));T=(a[...,0]/10).round().astype(int);nz,nx=T.shape;X=np.arange(nx)[None]*12.+ox;Z=np.arange(nz)[:,None]*12.+oz
    wood=np.isin(T,[1,2,3,4,5,6,7,8,9,10,11]);n0=wood.sum()
    if K in('P4','P5'):
        from scipy.ndimage import gaussian_filter
        rs=np.random.default_rng(8);q=gaussian_filter(rs.random(T.shape),5);q=(q-q.mean())/q.std()
        w=wood&(Z>57500);scrub=w&(q>1.2);T=np.where(w,0,T);T=np.where(scrub,1,T);a[...,2]=np.where(w,np.where(scrub,45,5),a[...,2]);a[...,1]=np.where(w,4,a[...,1])
    if K=='P2':
        s=28560-L['s0'];i=int(s/5);tx,tz=np.array([L['x'][i+1]-L['x'][i],L['z'][i+1]-L['z'][i]])/5;u,v=int(round((L['x'][i]+23*tz)/12)),int(round((L['z'][i]-23*tx)/12));pass
        print('El Palo Alto',u*12,v*12)
    a[...,0]=T*10;Image.fromarray(a).save(R+f'plants{K}.png',compress_level=9)
    print(K,'roads',len(RD),'dropped',len(bad),'added',len(new),'houses',len(H),'->',len(h2),'wood cells',n0,'->',np.isin(T,range(1,12)).sum())
