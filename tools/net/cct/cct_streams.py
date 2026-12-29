"""Creeks and rivers along the line from Stockton to Sacramento, from the federal hydrography, mouth first. -> streams2.pkl"""
import pickle,numpy as np
from scipy.spatial import cKDTree
LW='/tmp/w/net/cct/';X=pickle.load(open(LW+'nhd.pkl','rb'));L=np.load(LW+'line.npz');S,s=L['S'],L['s'];tr=cKDTree(S)
W={'Mokelumne River':3.6,'Cosumnes River':2.4,'Dry Creek':1.3,'Deer Creek':.8,'Badger Creek':.6,'Laguna Creek':.6,'Morrison Creek':.7,'Elder Creek':.5,'Skunk Creek':.5,'Laguna':.6,'North Fork Badger Creek':.45,'Jahant Slough':.5,'Mosher Creek':.6,'Bear Creek':.8,'Pixley Slough':.5,'Sacramento River':9,'Calaveras River':1.4,'Stockton Diverting Canal':2.2,'Mormon Slough':1.2}
E=[q for q in X if q[1] in(460,558,334)];key=lambda p:(round(p[0]),round(p[1]));A={};B={}
for i,q in enumerate(E):A.setdefault(key(q[2][0]),[]).append(i);B.setdefault(key(q[2][-1]),[]).append(i)
used=set();R=[]
def nxt(i,dn):
    q=E[i];c=(A if dn else B).get(key(q[2][-1] if dn else q[2][0]),[]);c=[j for j in c if j not in used and (E[j][0]==q[0] or E[j][1]==558 and not E[j][0])]
    return c[0] if c else None
def chain(i):
    P=[E[i][2]];used.add(i);j=i
    while (j:=nxt(j,1)) is not None:used.add(j);P.append(E[j][2][1:])
    j=i
    while (j:=nxt(j,0)) is not None:used.add(j);P.insert(0,E[j][2][:-1])
    return np.vstack(P)[::-1]
ln=lambda P:np.hypot(*np.diff(P,axis=0).T).sum()
for i,q in sorted(enumerate(E),key=lambda e:(not e[1][0],e[1][3])):
    if i in used or q[1]!=460 and not q[0]:continue
    if not q[0] and q[3]>60:continue
    P=chain(i)
    if ln(P)<(500 if q[0] else 900):continue
    c=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];k=np.r_[True,np.diff(c)>1e-3];u=np.arange(0,c[-1],8.);P=np.c_[np.interp(u,c[k],P[k,0]),np.interp(u,c[k],P[k,1])]
    d,j=tr.query(P);R.append((q[0] or 'Creek',W.get(q[0],.35),P));m=np.argmin(d)
    if d.min()<40:print(R[-1][0],len(P)*8,'at',int(s[j[m]]),round(float(d.min())))
pickle.dump(R,open(LW+'streams2.pkl','wb'));print(len(R))
