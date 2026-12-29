"""L Taraval of 1923: outbound rail, heights, stops, streets and houses, from the K line's work. After kin_streets.py, kin_line.py, kin_base.py."""
import json,pickle,numpy as np,sys
sys.argv=['x']
from lp_base import height,gaussian_filter1d
from scipy.spatial import cKDTree
from shapely.geometry import LineString
O='/tmp/w/net/tar/';KI='/tmp/w/net/kin/';S=json.load(open(KI+'streets.json'));LN=json.load(open(KI+'lines.json'))['l']
def rs(P,st=5.):
    P=np.asarray(P,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];s=np.arange(0,d[-1],st);return np.c_[np.interp(s,d,P[:,0]),np.interp(s,d,P[:,1])]
sm=lambda P,k:np.c_[gaussian_filter1d(P[:,0],k,mode='nearest'),gaussian_filter1d(P[:,1],k,mode='nearest')]
def nr(P):t=np.gradient(P,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]+1e-9;return t,np.c_[t[:,1],-t[:,0]]
pts=lambda k:np.vstack([np.array(LineString(g).segmentize(3).coords) for g in S[k]])
def X(a,b):
    A,B=pts(a),pts(b);d,i=cKDTree(B).query(A);return ((A+B[i])/2)[d.argmin()]
C=np.c_[LN['x'],LN['z']];_,n=nr(sm(C,1));P=rs(sm(rs(C+n*1.55),1.2));s=np.arange(len(P))*5.;T=cKDTree(P);at=lambda q:float(s[T.query(q)[1]])
g=height(P[:,0],P[:,1]);y=gaussian_filter1d(g,7,mode='nearest')+.15;gr=np.gradient(y,5)*100;print('len',s[-1],'grade',gr.min().round(1),gr.max().round(1),'ends',y[0].round(1),y[-1].round(1))
np.savez(O+'line.npz',S=P,s=s);np.savez(O+'prof.npz',y=y,br=np.zeros((0,2)),tun=np.zeros((0,2)))
av={a:at(X('Taraval',a)) for a in('15th','19th','20th','22nd','26th','28th','31st','32nd','33rd','40th','46th','48th')};print(av)
st=[['West Portal and Ulloa (L car)',30],['Fifteenth and Taraval',av['15th']+30],['Twentieth and Taraval',av['20th']-14],['Twenty-sixth and Taraval',av['26th']-14],['Thirty-third and Taraval',av['33rd']-14],['Fortieth and Taraval',av['40th']-14],['Taraval and the beach',int(s[-1])-26]]
st=[[a,int(round(b))] for a,b in st];print(st);json.dump(st,open(O+'stops.json','w'));json.dump(av,open(O+'marks.json','w'))
R,H=pickle.load(open(KI+'roads.pkl','rb'));runs=lambda k,m:[(a,b) for a,b in (lambda r:zip(r[::2],r[1::2]))(np.flatnonzero(np.diff(np.r_[0,k.astype(int),0]))) if b-a>=m]
# streets the K line runs in were left out there; here they are ordinary ones
for k,w in(('W Portal',10.5),('Junipero Serra Blvd',12.)):
    for gg in S[k]:
        p=rs(gg,4.)
        if len(p)>8 and cKDTree(np.vstack([q for _,_,q in R])).query(p)[0].mean()>3:R.append(('street',w,p))
th,_=nr(P);out=[]
for k,w,p in R:
    p=np.asarray(p,float);d,j=T.query(p);par=(abs((nr(p)[0]*th[j]).sum(1))>.8)&(d<13)
    for a,b in runs(~par,4):out.append((k,w,p[a:b]))
d,_=T.query(H);H=H[d>13.5];print('streets',len(out),'houses near',int((T.query(H)[0]<900).sum()));pickle.dump((out,H),open(O+'roads.pkl','wb'));pickle.dump([],open(O+'streams2.pkl','wb'))
