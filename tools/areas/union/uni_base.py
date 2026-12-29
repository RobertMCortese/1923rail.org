"""E Union of 1923: outbound rail, heights, stops, streets. The Embarcadero from the north end of the Ferry Building, Jackson, Columbus, Union, Larkin, Vallejo, Franklin, Union, Baker,
Greenwich to the Presidio gate. After kin_streets.py. Writes /tmp/w/net/uni/."""
import json,re,pickle,numpy as np
from lp_base import height,gaussian_filter1d
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
from shapely.geometry import LineString
from shapely.ops import linemerge
O='/tmp/w/net/uni/';S=json.load(open('/tmp/w/net/kin/streets.json'))
def rs(P,st=5.):
    P=np.asarray(P,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];s=np.arange(0,d[-1],st);return np.c_[np.interp(s,d,P[:,0]),np.interp(s,d,P[:,1])]
sm=lambda P,k:np.c_[gaussian_filter1d(P[:,0],k,mode='nearest'),gaussian_filter1d(P[:,1],k,mode='nearest')]
def nr(P):t=np.gradient(P,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]+1e-9;return t,np.c_[t[:,1],-t[:,0]]
pts=lambda k:np.vstack([np.array(LineString(g).segmentize(3).coords) for g in S[k]])
def X(a,b,near=None):
    A,B=pts(a),pts(b);d,i=cKDTree(B).query(A);c=(A+B[i])/2
    if near is not None:d=d+np.hypot(*(c-near).T)*.02
    return c[d.argmin()]
F=np.array([-35360.,76152]);j1,j2=X('Jackson','Battery'),X('Jackson','Kearny');u=(j1-j2)/np.hypot(*(j1-j2));e=np.array([-.709,.705])   # the Embarcadero in front of the ferry house
q=np.linalg.solve(np.c_[e,-u],j1-F);JE=F+e*q[0];print('Embarcadero and Jackson',JE.round(),q.round())
C0=[F,JE,X('Jackson','Columbus'),X('Columbus','Union'),X('Union','Larkin'),X('Larkin','Vallejo'),X('Vallejo','Franklin'),X('Franklin','Union'),X('Union','Baker'),X('Baker','Greenwich'),X('Greenwich','Lyon')]
u=(C0[-1]-C0[-2])/np.hypot(*(C0[-1]-C0[-2]));C0.append(C0[-1]+u*70)
C=rs(sm(rs(C0,1.),7),5.);_,n=nr(sm(C,1));P=rs(sm(rs(C+n*1.55),.8));s=np.arange(len(P))*5.;T=cKDTree(P);at=lambda q:float(s[T.query(q)[1]])
g=height(P[:,0],P[:,1]);y=np.maximum(gaussian_filter1d(g,3.2,mode='nearest')+.15,2.9);gr=np.gradient(y,5)*100;th,_=nr(P);h=np.unwrap(np.arctan2(th[:,0],th[:,1]));k=abs(np.gradient(h,5));print('len',s[-1],'grade',gr.min().round(1),gr.max().round(1),'at',s[abs(gr).argmax()],'tightest',(1/k.max()).round(1),'at',s[k.argmax()],'cut/fill',(g-y).min().round(1),(g-y).max().round(1))
print([(int(a),int(b)) for a,b in zip(s[::20],y[::20])])
np.savez(O+'line.npz',S=P,s=s);np.savez(O+'prof.npz',y=y,br=np.zeros((0,2)),tun=np.zeros((0,2)))
av={n:at(X(*v)) for n,v in dict(sans=('Jackson','Sansome'),mont=('Jackson','Montgomery'),jc=('Jackson','Columbus'),bway=('Columbus','Broadway'),stock=('Columbus','Stockton'),uc=('Columbus','Union'),mason=('Union','Mason'),taylor=('Union','Taylor'),jones=('Union','Jones'),leav=('Union','Leavenworth'),hyde=('Union','Hyde'),ul=('Union','Larkin'),lv=('Larkin','Vallejo'),polk=('Vallejo','Polk'),vn=('Vallejo','Van Ness'),vf=('Vallejo','Franklin'),fu=('Franklin','Union'),gough=('Union','Gough'),octa=('Union','Octavia'),lag=('Union','Laguna'),fill=('Union','Fillmore'),stein=('Union','Steiner'),scott=('Union','Scott'),div=('Union','Divisadero'),ub=('Union','Baker'),bg=('Baker','Greenwich'),lyon=('Greenwich','Lyon')).items()};av['je']=at(JE);print(av)
json.dump(av,open(O+'marks.json','w'))
st=[['Ferry Building (E car)',26],['Jackson and Sansome',av['sans']-14],['Columbus and Broadway',av['bway']-14],['Washington Square (E car)',av['uc']-24],['Union and Mason (E car)',av['mason']-14],['Union and Hyde (E car)',av['hyde']-14],['Vallejo and Polk',av['polk']-14],['Vallejo and Van Ness',av['vn']-18],['Union and Octavia',av['octa']-14],['Union and Fillmore',av['fill']-14],['Union and Divisadero',av['div']-14],['Greenwich and Lyon, the Presidio',int(s[-1])-26]]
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
        if seen is not None:keep&=cKDTree(seen).query(p)[0]>24
        d,i=T.query(p);keep&=~((d<9)&(abs((nr(p)[0]*th[i]).sum(1))>.8))
        if k in('Richardson','Marina Blvd','Doyle Dr','Palace','Mason','Halleck','Old Mason'):keep&=(k=='Mason')&(p[:,0]>-37600)
        if k not in('Chestnut','Lombard','Scott','Fillmore','Laguna','Van Ness','Bay','Polk'):keep&=~inp(FAIR,p)
        r=np.flatnonzero(np.diff(np.r_[0,keep.astype(int),0]));seen=p if seen is None else np.vstack([seen,p]);w=16. if k in('Van Ness','Market') else 13. if k in('Columbus','Geary','The Embarcadero') else 9.5 if ln>900 else 7.
        R+=[('street',w,p[a:b]) for a,b in zip(r[::2],r[1::2]) if b-a>(12 if len(seen)>len(p) else 5)]
print('roads',len(R));pickle.dump((R,np.zeros((0,2))),open(O+'roads.pkl','wb'));pickle.dump([],open(O+'streams2.pkl','wb'))
import lpmap as L
from PIL import Image,ImageDraw
x0,z0,x1,z1,D=-40700,75500,-35100,77600,2.8;I=Image.fromarray(L.warp(x0,x1,z0,z1,D,300).copy()).convert('RGB');dr=ImageDraw.Draw(I);f=lambda p:[((a-x0)/D,(z1-b)/D) for a,b in p]
for _,w,p in R:dr.line(f(p),fill=(0,110,255),width=1)
dr.line(f(P),fill=(230,0,120),width=4)
for _,v in st:a=f([P[int(v/5)]])[0];dr.ellipse([a[0]-5,a[1]-5,a[0]+5,a[1]+5],fill=(0,160,0))
I.save(O+'t.png')

# how much of each block was built on: dark ink of the survey of 1915 in cells of 90 m; the fair's own buildings were gone
G0=(-40700,74800);nx,nz=62,36;A=L.warp(G0[0],G0[0]+nx*90,G0[1],G0[1]+nz*90,3.,300).astype(int).max(-1)<118;A=A[::-1][:nz*30,:nx*30].reshape(nz,30,nx,30).mean((1,3));q=np.clip(gaussian_filter(A,.45)/.42,0,1)
cx,cz=np.meshgrid(G0[0]+np.arange(nx)*90+45,G0[1]+np.arange(nz)*90+45);fa=inp(FAIR,np.c_[cx.ravel(),cz.ravel()]).reshape(cx.shape);q=np.where(fa,.02,q);q=np.where(cx>-37900,np.maximum(q,.75),q);open(O+'grid.txt','w').write(''.join(str(int(round(v*9))) for v in q.ravel()))
