"""Outlines of the 1923 landmarks along Market Street, cut from the blocks between the streets. Writes kin_lots.json (whole-ride metres) and the grid of how built up the western hills were."""
import json,pickle,numpy as np,shapely
from shapely.geometry import LineString,Polygon,MultiPolygon,box
from shapely.ops import unary_union
O='/tmp/w/net/kin/';S=json.load(open(O+'streets.json'));L=np.load(O+'line.npz')['S'];s=np.arange(len(L))*5.
t=np.gradient(L,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]
mid=lambda q:-4.65 if q<4920 else -1.55
def at(q,l):
    i=min(int(round(q/5)),len(L)-1);d=q-i*5;p=L[i]+t[i]*d;return p+np.array([t[i][1],-t[i][0]])*(mid(q)+l)
near=lambda n:[LineString(g) for g in S.get(n,[])]
use='Geary,Grant,Stockton,Powell,Mason,Taylor,Jones,Leavenworth,Hyde,Larkin,Grove,Hayes,Fell,Oak,Page,Haight,Van Ness,Polk,Ofarrell,Ellis,Eddy,Turk,Golden Gate,McAllister,Fulton,Franklin,Gough,Octavia,Laguna,Buchanan,Church,Sanchez,Noe,Castro,17th,16th,15th,14th,Dolores,1st,2nd,3rd,4th,5th,6th,7th,8th,9th,10th,11th,12th,Mission,Stevenson,Jessie,Montgomery,New Montgomery,Kearny,Sutter,Post,Bush,Sansome,Battery,Pine,California,Drumm,Davis,Front,Main,Beale,Spear,Steuart,Fremont'.split(',')
allk={k.lower().replace("'",''):k for k in S};no=[k for k in use if k.lower().replace("'",'') not in allk];print('missing',no)
cut=unary_union([LineString(g).buffer(6.5 if k in('Stevenson','Jessie') else 10.6) for u in use if u.lower().replace("'",'') in allk for k in[allk[u.lower().replace("'",'')]] for g in S[k]])
M=LineString([at(q,0) for q in range(0,5040,20)]);X={}
for u in use:
    k=allk.get(u.lower().replace("'",''))
    if not k or k=='Market':continue
    for g in S[k]:
        d=LineString(g).distance(M)
        if d<25:
            p=shapely.ops.nearest_points(LineString(g),M)[1];X[k]=int(np.hypot(*(L-[p.x,p.y]).T).argmin()*5)
print(sorted(X.items(),key=lambda v:v[1]))
cut2=unary_union([LineString(g).buffer(10.6) for u in use if u not in('Stevenson','Jessie') for g in S[allk[u.lower().replace("'",'')]]])
def lot(a,b,side,depth,l0=17.3,cut=cut):
    P=Polygon([at(a,side*l0),at(b,side*l0),at(b,side*(l0+depth)),at(a,side*(l0+depth))]).difference(cut)
    if isinstance(P,MultiPolygon):P=max(P.geoms,key=lambda g:g.area)
    P=P.simplify(1.6);c=[[round(x,1),round(z,1)] for x,z in P.exterior.coords[:-1]];return c,round(P.area)
W=json.load(open('kin_want.json'));R={}
for n,(a,b,sd,dp) in W.items():
    c,A=lot(a,b,sd,dp,cut=cut2 if n in('emporium','crystal','hale') else cut);R[n]=c;print(n,len(c),A)
json.dump(R,open('kin_lots.json','w'))
H=pickle.load(open(O+'roads.pkl','rb'));H=H if isinstance(H,dict) else dict(zip('ab',H));print({k:(type(v),len(v)) for k,v in H.items()})

rd=H['a'];h=np.asarray(H['b'])[:,:2].astype(float);x0,z0,nx,nz,C=-40400,71200,62,61,100
from scipy.ndimage import gaussian_filter
A=np.zeros((nz,nx));B=np.zeros((nz,nx))
i=((h[:,0]-x0)//C).astype(int);j=((h[:,1]-z0)//C).astype(int);k=(i>=0)&(j>=0)&(i<nx)&(j<nz);np.add.at(A,(j[k],i[k]),1)
for q in rd:
    p=np.asarray(q[2]);l=np.hypot(*np.diff(p,axis=0).T);c=(p[1:]+p[:-1])/2;i=((c[:,0]-x0)//C).astype(int);j=((c[:,1]-z0)//C).astype(int);k=(i>=0)&(j>=0)&(i<nx)&(j<nz);np.add.at(B,(j[k],i[k]),l[k])
r=gaussian_filter(A,.8)/np.maximum(gaussian_filter(B,.8)*2/11.5*.72,.8);D=np.clip(np.round(r*9),0,9).astype(int)
for row in D[::-3]:print(''.join(map(str,row)))
json.dump(dict(x=x0,z=z0,nx=nx,c=C,g=''.join(map(str,D.ravel()))),open('kin_grid.json','w'),separators=(',',':'))
