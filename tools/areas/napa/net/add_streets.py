"""Puts back streets that a name filter had dropped by mistake: it looked for "US" roads and so also removed Bush, Columbus, Austin, Russ, Locust and Laussat Streets.
usage: add_streets.py LIVE_FOLDER OUT_FOLDER. Reads town and line files of LIVE_FOLDER, writes the changed town files to OUT_FOLDER."""
import json,sys,os,numpy as np
from scipy.spatial import cKDTree
M,R=[a.rstrip('/')+'/' for a in sys.argv[1:3]];S=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'missing_streets.json')))
for k in 'Q1 Q2 K1 K2 K3 V1 X2 E1 E2'.split():
    if not os.path.exists(M+f'town{k}.json'):continue
    d=json.load(open(M+f'town{k}.json'));L=json.load(open(M+f'line{k}.json'));o=np.array([L['dx'],L['dz']]);P=np.c_[L['x'],L['z']];t=np.gradient(P,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]+1e-9
    T=cKDTree(P);A=cKDTree(np.vstack([np.array(r['p']) for r in d['roads']]));n=[]
    for nm,w,g in S:
        q=np.array(g)-o;m=((q>45)&(q<[(L['nx']-8)*6,(L['nz']-8)*6])).all(1);u=np.gradient(q,axis=0);u/=np.linalg.norm(u,axis=1)[:,None]+1e-9;e,i=T.query(q);m&=~((e<12)&(abs((u*t[i]).sum(1))>.8))
        r=np.flatnonzero(np.diff(np.r_[0,m.astype(int),0]))
        for a,b in zip(r[::2],r[1::2]):
            if b-a<8 or e[a:b].min()>950 or (A.query(q[a:b])[0]>8).mean()<.4:continue
            d['roads'].append(dict(k='street',w=w,p=q[a:b].round(1).tolist()));n.append((nm,(b-a)*4))
    print(k,n)
    if n:json.dump(d,open(R+f'town{k}.json','w'),separators=(',',':'))
