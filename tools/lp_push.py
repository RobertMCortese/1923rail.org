"""Streams that run beside the rails are kept clear of the bed; only the true crossings go under."""
from lp_base import *
import pickle
from scipy.spatial import cKDTree
L=np.load('/tmp/w/loop/line.npz');S,s=L['S'],L['s'];t=np.gradient(S,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];tr=cKDTree(S)
REAL=[1770,2655,3520,5230,5880,7465,9235,10680,12655,13260,25800,26625,31285,45230,54945,59435,75080,113185]
R=pickle.load(open('/tmp/w/loop/streams.pkl','rb'));O=[]
import json;c1=np.array(json.load(open('ride/line.json'))['creek'])[:,[0,2]];c1=c1[c1[:,1]>11000];c1=c1[np.argsort(-c1[:,1])] if 0 else (c1 if c1[0,1]>c1[-1,1] else c1[::-1])
for nm,w,P in R:
    P=P.copy()
    if nm=='Los Gatos Creek':j=np.argmin(np.hypot(*(P-c1[0]).T));P=np.vstack([P[:max(1,j-6)],c1])
    need=w*7.6+20
    for it in range(12):
        d,i=tr.query(P);lat=(P[:,0]-S[i,0])*t[i,1]-(P[:,1]-S[i,1])*t[i,0];sg=np.where(gaussian_filter1d(np.sign(lat)*np.clip(abs(lat),0,60),40 if nm=='Pajaro River' else 6,mode='nearest')>=0,1,-1);free=np.min([abs(s[i]-c) for c in REAL],0)<need*2.2
        if nm=='Pajaro River':sg=np.where((s[i]>46200)&(s[i]<54800),1,sg)
        mv=np.where(free|(d>need),0,need-sg*lat);mv=np.where(d>300,0,mv);P+=np.c_[t[i,1],-t[i,0]]*(sg*np.clip(mv,0,80))[:,None]
        if it<11:P=np.c_[gaussian_filter1d(P[:,0],1.2,mode='nearest'),gaussian_filter1d(P[:,1],1.2,mode='nearest')]
    c=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];k=np.r_[True,np.diff(c)>1e-3];u=np.arange(0,c[-1],8.);O.append((nm,w,np.c_[np.interp(u,c[k],P[k,0]),np.interp(u,c[k],P[k,1])]))
pickle.dump(O,open('/tmp/w/loop/streams2.pkl','wb'))
