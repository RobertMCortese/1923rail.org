import os;LW='/tmp/w/net/'+os.environ['LINE']+'/'
import sys;sys.path.insert(0,'/work');sys.path.insert(0,'/work/net');sys.argv=sys.argv[:1]
from lp_vec import *
import pickle
from concurrent.futures import ProcessPoolExecutor
Tl=2400;M=120
def job(k):
    x0,z0=k[0]*Tl,k[1]*Tl;A,D,I,sk,H,d=extract(x0-M,x0+Tl+M,z0-M,z0+Tl+M);sk&=d<1350;ins=lambda p:x0<=p[0]<x0+Tl and z0<=p[1]<z0+Tl;R=[]
    for r in trace(sk,x0-M,z0+Tl+M):
        cur=[]
        for p in r:
            if ins(p):cur.append(p)
            else:
                if len(cur)>4:R.append(np.array(cur))
                cur=[]
        if len(cur)>4:R.append(np.array(cur))
    H=[q for q in H if ins(q)];hd=TR.query(np.array([q[:2] for q in H]))[0] if H else [];H=[q for q,e in zip(H,hd) if e<1350]
    B=(A[...,2]-A[...,0]>28)&(A[...,2]>85);B[d>1800]=0;pickle.dump((R,H,np.packbits(B),B.shape),open(f'{LW}vec/{k[0]}_{k[1]}.pkl','wb'));return k,len(R),len(H)
if __name__=='__main__':
    os.makedirs(LW+'vec',exist_ok=True);o=LS[(Ls>float(os.environ.get('START',-1700)))&((LS[:,1]<65500)&(LS[:,1]>57000) if 'smt' in LW else True)];K=set()
    for p in o[::20]:
        for a in(-1350,0,1350):
            for b in(-1350,0,1350):K.add((int((p[0]+a)//Tl),int((p[1]+b)//Tl)))
    K=[k for k in sorted(K) if not os.path.exists(f'{LW}vec/{k[0]}_{k[1]}.pkl')];print(len(K),flush=True)
    with ProcessPoolExecutor(4) as ex:
        for i,r in enumerate(ex.map(job,K)):
            if i%20==0:print(i,r,flush=True)
