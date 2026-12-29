"""F Stockton of 1923: Market Street to Chestnut and Scott Streets through the Stockton Street Tunnel. After kin_streets.py. Writes /tmp/w/net/fst/."""
import json,re,pickle,numpy as np
from lp_base import height,gaussian_filter1d
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
from shapely.geometry import LineString
from shapely.ops import linemerge
O='/tmp/w/net/fst/';S=json.load(open('/tmp/w/net/kin/streets.json'))
def rs(P,st=5.):
    P=np.asarray(P,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];s=np.arange(0,d[-1],st);return np.c_[np.interp(s,d,P[:,0]),np.interp(s,d,P[:,1])]
sm=lambda P,k:np.c_[gaussian_filter1d(P[:,0],k,mode='nearest'),gaussian_filter1d(P[:,1],k,mode='nearest')]
def nr(P):t=np.gradient(P,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]+1e-9;return t,np.c_[t[:,1],-t[:,0]]
pts=lambda k:np.vstack([np.array(LineString(g).segmentize(3).coords) for g in S[k]])
def X(a,b,near=None):
    A,B=pts(a),pts(b);d,i=cKDTree(B).query(A);c=(A+B[i])/2
    if near is not None:d=d+np.hypot(*(c-near).T)*.02
    return c[d.argmin()]
X0=X('Stockton',"O'Farrell");u=X('Stockton','Geary')-X0;u/=np.hypot(*u);X0=X0-u*104   # Stockton Street ran straight to Market Street
C0=[X0+u*16,X("Stockton","O'Farrell"),X('Stockton','Geary'),X('Stockton','Sutter'),X('Stockton','Sacramento'),X('Stockton','Green'),X('Columbus','Greenwich'),X('Columbus','N Point'),X('N Point','Van Ness'),X('Van Ness','Chestnut'),X('Chestnut','Scott')]
u=(C0[-1]-C0[-2])/np.hypot(*(C0[-1]-C0[-2]));C0.append(C0[-1]+u*34)
C=rs(sm(rs(C0,1.),7),5.);_,n=nr(sm(C,1));P=rs(sm(rs(C+n*1.55),.8));s=np.arange(len(P))*5.;T=cKDTree(P);at=lambda q:float(s[T.query(q)[1]])
g=height(P[:,0],P[:,1]);TA=round(at(X('Stockton','Bush'))-14);TB=TA+278;i=(s>=TA-6)&(s<=TB+6);g[i]=np.interp(s[i],[TA-6,TB+6],[np.interp(TA-16,s,g),np.interp(TB+22,s,g)]);print('tunnel',TA,TB,'Sacramento',at(X('Stockton','Sacramento')))
y=np.maximum(gaussian_filter1d(g,3.2,mode='nearest')+.15,2.6);gr=np.gradient(y,5)*100;th,_=nr(P);h=np.unwrap(np.arctan2(th[:,0],th[:,1]));k=abs(np.gradient(h,5));print('len',s[-1],'grade',gr.min().round(1),gr.max().round(1),'at',s[abs(gr).argmax()],'in tunnel',gr[i].max().round(1),'tightest',(1/k.max()).round(1),'at',s[k.argmax()])
gh=height(P[:,0],P[:,1]);print('ground over the tunnel',[(int(q),round(float(np.interp(q,s,gh-y)),1)) for q in range(TA-20,TB+30,10)])
print([(int(a),int(b)) for a,b in zip(s[::20],y[::20])])
np.savez(O+'line.npz',S=P,s=s);np.savez(O+'prof.npz',y=y,br=np.zeros((0,2)),tun=np.array([[TA,TB]],float))
av={n:at(X(*v)) for n,v in dict(of=('Stockton',"O'Farrell"),geary=('Stockton','Geary'),post=('Stockton','Post'),sutter=('Stockton','Sutter'),bush=('Stockton','Bush'),sac=('Stockton','Sacramento'),clay=('Stockton','Clay'),wash=('Stockton','Washington'),jack=('Stockton','Jackson'),pac=('Stockton','Pacific'),bway=('Stockton','Broadway'),val=('Stockton','Vallejo'),green=('Stockton','Green'),union=('Columbus','Union'),filb=('Columbus','Filbert'),mason=('Columbus','Mason'),lomb=('Columbus','Lombard'),taylor=('Columbus','Taylor'),ches=('Columbus','Chestnut'),jones=('Columbus','Jones'),bay=('Columbus','Bay'),cnp=('Columbus','N Point'),hyde=('N Point','Hyde'),lark=('N Point','Larkin'),polk=('N Point','Polk'),nv=('N Point','Van Ness'),vb=('Van Ness','Bay'),vc=('Van Ness','Chestnut'),frank=('Chestnut','Franklin'),gough=('Chestnut','Gough'),octa=('Chestnut','Octavia'),lag=('Chestnut','Laguna'),buch=('Chestnut','Buchanan'),web=('Chestnut','Webster'),fill=('Chestnut','Fillmore'),stei=('Chestnut','Steiner'),pierce=('Chestnut','Pierce'),scott=('Chestnut','Scott')).items()};print(av)
json.dump(av,open(O+'marks.json','w'))
st=[['Stockton and Market',24],['Union Square, Stockton Street',av['geary']+16],['Stockton and Sutter',av['sutter']-14],['Stockton and Sacramento',av['sac']-14],['Stockton and Washington',av['wash']-14],['Stockton and Broadway',av['bway']-14],['Washington Square (F car)',av['union']-14],['Columbus and Taylor',av['taylor']-14],['North Point and Columbus',av['cnp']+30],['North Point and Larkin',av['lark']-14],['North Point and Van Ness',av['nv']-28],['Van Ness and Chestnut',av['vc']-28],['Chestnut and Laguna',av['lag']-14],['Chestnut and Fillmore',av['fill']-14],['Chestnut and Scott',int(s[-1])-24]]
st=[[a,int(round(b))] for a,b in st];print(st,[round(float(np.interp(v,s,gr)),1) for _,v in st]);json.dump(st,open(O+'stops.json','w'))
R=[];no=re.compile('Brg|Bridge|Fwy|Freeway|Ramp|Tunl|Tunnel|Path|Trl|Trail|Plz|Plaza|Cir$|Ct$|I- |I-|US-|US Hwy|State Hwy|Ln$|Aly|Skyway|Garage|Driveway| Dr$|Pier|Mason St|Lower|Embarcadero (N|S)',re.I);lo,hi=P.min(0)-1500,P.max(0)+1500
def inp(Q,p):
    from matplotlib.path import Path
    return Path(Q).contains_points(p)
# the Presidio and Fort Mason had roads of their own; the old fairground north of Chestnut Street was being laid out in streets
PRES=[(-42500,75000),(-40060,75000),(-40095,76480),(-40200,76900),(-40250,77700),(-42500,77700)]
FAIR=[(-40400,76700),(-38150,76985),(-38085,77430),(-38700,77900),(-40400,77900)]   # the fairground, cleared since 1916
for k,G in S.items():
    ln=sum(LineString(g).length for g in G)
    if no.search(k) or ln<150 or not any(((np.array(g)>lo)&(np.array(g)<hi)).all(1).any() for g in G):continue
    m=linemerge([LineString(g) for g in G]) if len(G)>1 else LineString(G[0]);seen=None
    for q in sorted((m.geoms if hasattr(m,'geoms') else[m]),key=lambda g:-g.length):
        if q.length<40:continue
        p=np.array([q.interpolate(d).coords[0] for d in np.arange(0,q.length,4.)]);keep=((p>lo)&(p<hi)).all(1)&~inp(PRES,p)
        if k=='Stockton':keep&=p[:,1]>75225
        if seen is not None:keep&=cKDTree(seen).query(p)[0]>24
        d,i=T.query(p)
        if k=='Van Ness':keep&=~((d<40)&(abs((nr(p)[0]*th[i]).sum(1))>.8))
        over=(s[i]>TA+8)&(s[i]<TB-4);keep&=~((d<9)&(abs((nr(p)[0]*th[i]).sum(1))>.8))|over;keep&=~((d<5)&(s[i]>TB-4)&(s[i]<TB+20))
        if k in('Richardson','Marina Blvd','Doyle Dr','Palace','Mason','Halleck','Old Mason'):keep&=(k=='Mason')&(p[:,0]>-37600)
        if k not in('Chestnut','Lombard','Scott','Fillmore','Laguna','Van Ness','Bay','Polk'):keep&=~inp(FAIR,p)
        r=np.flatnonzero(np.diff(np.r_[0,keep.astype(int),0]));seen=p if seen is None else np.vstack([seen,p]);w=12.6 if k=='Stockton' else 16. if k in('Van Ness','Market') else 13. if k in('Columbus','Geary','The Embarcadero') else 9.5 if ln>900 else 7.
        R+=[('street',w,p[a:b]) for a,b in zip(r[::2],r[1::2]) if b-a>(12 if len(seen)>len(p) else 5)]
print('roads',len(R));pickle.dump((R,np.zeros((0,2))),open(O+'roads.pkl','wb'));pickle.dump([],open(O+'streams2.pkl','wb'))
import lpmap as L
from PIL import Image,ImageDraw
x0,z0,x1,z1,D=-39500,74900,-35900,77700,2.;I=Image.fromarray(L.warp(x0,x1,z0,z1,D,300).copy()).convert('RGB');dr=ImageDraw.Draw(I);f=lambda p:[((a-x0)/D,(z1-b)/D) for a,b in p]
for _,w,p in R:dr.line(f(p),fill=(0,110,255),width=1)
dr.line(f(P),fill=(230,0,120),width=4)
for _,v in st:a=f([P[int(v/5)]])[0];dr.ellipse([a[0]-5,a[1]-5,a[0]+5,a[1]+5],fill=(0,160,0))
I.save(O+'t.png')

# how much of each block was built on: dark ink of the survey of 1915 in cells of 90 m; the fair's own buildings were gone
G0=(-40700,74800);nx,nz=62,36;A=L.warp(G0[0],G0[0]+nx*90,G0[1],G0[1]+nz*90,3.,300).astype(int).max(-1)<118;A=A[::-1][:nz*30,:nx*30].reshape(nz,30,nx,30).mean((1,3));q=np.clip(gaussian_filter(A,.45)/.42,0,1)
cx,cz=np.meshgrid(G0[0]+np.arange(nx)*90+45,G0[1]+np.arange(nz)*90+45);fa=inp(FAIR,np.c_[cx.ravel(),cz.ravel()]).reshape(cx.shape);q=np.where(fa,.02,q);q=np.where(cx>-37900,np.maximum(q,.75),q);open(O+'grid.txt','w').write(''.join(str(int(round(v*9))) for v in q.ravel()))
