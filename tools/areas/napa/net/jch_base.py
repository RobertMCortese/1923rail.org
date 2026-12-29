"""J Church of 1923: outbound rail, heights, stops, streets and houses. Church Street from Market to 18th, its own way beside Dolores Park and round the hill
(read off the federal map of 1947, which draws the track), Church Street from 22nd to 30th. After kin_streets.py, kin_survey.py, kin_base.py."""
import json,pickle,numpy as np
from lp_base import height,gaussian_filter1d
from scipy.spatial import cKDTree
from shapely.geometry import LineString
O='/tmp/w/net/jch/';KI='/tmp/w/net/kin/';S=json.load(open(KI+'streets.json'))
def rs(P,st=5.):
    P=np.asarray(P,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];s=np.arange(0,d[-1],st);return np.c_[np.interp(s,d,P[:,0]),np.interp(s,d,P[:,1])]
sm=lambda P,k:np.c_[gaussian_filter1d(P[:,0],k,mode='nearest'),gaussian_filter1d(P[:,1],k,mode='nearest')]
def nr(P):t=np.gradient(P,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]+1e-9;return t,np.c_[t[:,1],-t[:,0]]
pts=lambda k:np.vstack([np.array(LineString(g).segmentize(3).coords) for g in S[k]])
def X(a,b):
    A,B=pts(a),pts(b);d,i=cKDTree(B).query(A);return ((A+B[i])/2)[d.argmin()]
ch=pts('Church');ch=ch[np.argsort(-ch[:,1])]
def street(z0,z1):
    m=(ch[:,1]<=z0)&(ch[:,1]>=z1);g=np.arange(z0,z1,-15.);return [np.array([np.median(ch[m][abs(ch[m][:,1]-z)<16][:,0]),z]) for z in g if (abs(ch[m][:,1]-z)<16).any()]
PX=[(318,300),(338,450),(352,610),(366,880),(376,1035),(400,1090),(455,1128),(515,1168),(549,1222),(563,1340),(574,1430),(552,1498),(510,1558),(484,1615),(481,1700),(480,1765),(455,1808)]
W=[np.array([(a*.26+200)*1.6-38750+2,73700-(b*.26+780)*1.6+3]) for a,b in PX]
C=np.array(street(73078,72392)+W+street(71668,70262));C=rs(C,2.);C=rs(sm(C,7),5.)
_,n=nr(sm(C,1));P=rs(sm(rs(C+n*1.55),1.2));s=np.arange(len(P))*5.;T=cKDTree(P);at=lambda q:float(s[T.query(q)[1]])
g=height(P[:,0],P[:,1]);y=gaussian_filter1d(g,8,mode='nearest')+.15;gr=np.gradient(y,5)*100;th,_=nr(P);h=np.unwrap(np.arctan2(th[:,0],th[:,1]));k=abs(np.gradient(h,5));print('len',s[-1],'grade',gr.min().round(1),gr.max().round(1),'at',s[abs(gr).argmax()],'tightest',(1/k.max()).round(),'at',s[k.argmax()],'cut/fill',(g-y).min().round(1),(g-y).max().round(1))
print([(int(a),int(b)) for a,b in zip(s[::20],y[::20])])
np.savez(O+'line.npz',S=P,s=s);np.savez(O+'prof.npz',y=y,br=np.zeros((0,2)),tun=np.zeros((0,2)))
av={a:at(X('Church',a)) for a in('15th','16th','17th','18th','22nd','24th','25th','26th','27th','28th','29th','30th')};av['20th']=at((W[4]));av['21st']=at(W[10]);av['liberty']=at(W[8]);av['19th']=at(W[2]);print(av)
st=[['Church and Market (J car)',30],['Church and Sixteenth',av['16th']-14],['Church and Eighteenth',av['18th']-14],['Dolores Park',av['20th']-14],['Twenty-first and Chattanooga',av['21st']-16],['Church and Twenty-fourth',av['24th']-14],['Church and Twenty-seventh',av['27th']-14],['Church and Thirtieth',int(s[-1])-26]]
st=[[a,int(round(b))] for a,b in st];print(st);json.dump(st,open(O+'stops.json','w'));json.dump(av,open(O+'marks.json','w'))
R,H=pickle.load(open(KI+'roads.pkl','rb'));runs=lambda k,m:[(a,b) for a,b in (lambda r:zip(r[::2],r[1::2]))(np.flatnonzero(np.diff(np.r_[0,k.astype(int),0]))) if b-a>=m]
# Market Street carried the K line and was left out there; here it is a wide street like the rest
for gg in S['Market']:
    p=rs(gg,4.)
    if len(p)>8 and p[:,0].min()>-39400:R.append(('street',21.,p))
# Church Street beside the park stayed a narrow street west of the track
from matplotlib.path import Path
park=Path([(-38302,72374),(-38145,72391),(-38117,72060),(-38262,72045)])   # 19th Street stopped at the park; only footpaths went through
out=[]
for k,w,p in R:
    p=np.asarray(p,float);d,j=T.query(p);par=(abs((nr(p)[0]*th[j]).sum(1))>.8)&(d<13)
    near=((d<15)|((d<27)&(abs((nr(p)[0]*th[j]).sum(1))<.6)))&(s[j]>740)&(s[j]<1020);
    for a,b in runs(~par&~park.contains_points(p)&~near,4):out.append((k,w,p[a:b]))
d,_=T.query(H);H=H[d>13.5]
# the Southern Pacific's old main line by the Bernal Cut, from the survey of 1915, freight mostly by 1923
Q=[(960,190),(850,290),(750,370),(690,412),(600,475),(545,528),(503,582),(476,640),(463,690),(468,740),(480,790),(497,840),(512,890),(521,930),(520,980),(500,1015),(455,1060),(380,1122),(300,1185),(232,1235),(130,1285),(60,1330)]
q=rs(sm(rs([(a*2.4-39200,72200-b*2.4) for a,b in Q]),4));np.save(O+'sp.npy',q);H=H[cKDTree(q).query(H)[0]>9]
print('streets',len(out),'houses near',int((T.query(H)[0]<900).sum()),'to sp',T.query(q)[0].min());pickle.dump((out,H),open(O+'roads.pkl','wb'));pickle.dump([],open(O+'streams2.pkl','wb'))
import lpmap as L
from PIL import Image,ImageDraw
x0,z0,x1,z1,D=-38750,70150,-37450,73200,1.6;I=Image.fromarray(L.warp(x0,x1,z0,z1,D,300).copy()).convert('RGB');g=ImageDraw.Draw(I);f=lambda p:[((a-x0)/D,(z1-b)/D) for a,b in p]
for k,w,p in out:g.line(f(p),fill=(0,110,255),width=1)
g.line(f(P),fill=(230,0,120),width=3);g.line(f(q),fill=(0,150,60),width=3);I.save(O+'t.png')
