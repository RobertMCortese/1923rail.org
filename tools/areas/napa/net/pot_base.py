"""H Potrero of 1923: Potrero Avenue, Division and Eleventh Streets, Van Ness Avenue, the cars' own way through Fort Mason to Laguna and Beach Streets. After kin_streets.py. Writes /tmp/w/net/pot/."""
import json,re,pickle,numpy as np
from lp_base import height,gaussian_filter1d
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
from shapely.geometry import LineString
from shapely.ops import linemerge
O='/tmp/w/net/pot/';S=json.load(open('/tmp/w/net/kin/streets.json'))
def rs(P,st=5.):
    P=np.asarray(P,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];s=np.arange(0,d[-1],st);return np.c_[np.interp(s,d,P[:,0]),np.interp(s,d,P[:,1])]
sm=lambda P,k:np.c_[gaussian_filter1d(P[:,0],k,mode='nearest'),gaussian_filter1d(P[:,1],k,mode='nearest')]
def nr(P):t=np.gradient(P,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]+1e-9;return t,np.c_[t[:,1],-t[:,0]]
pts=lambda k:np.vstack([np.array(LineString(g).segmentize(3).coords) for g in S[k]])
def X(a,b,near=None):
    A,B=pts(a),pts(b);d,i=cKDTree(B).query(A);c=(A+B[i])/2
    if near is not None:d=d+np.hypot(*(c-near).T)*.02
    return c[d.argmin()]
NN=np.array([-.1631,.9866]);EE=np.array([.9866,.1631]);V=pts('Van Ness');V=V[(V[:,1]>73960)&(V[:,1]<77150)];o=np.array([-37545.,73960]);t=(V-o)@NN;e=(V-o)@EE   # Van Ness Avenue has two roadways in the federal file: its middle
VM=[]
for q in np.arange(60,3215,40):
    m=abs(t-q)<22
    if m.any():VM.append(o+NN*q+EE*((e[m].min()+e[m].max())/2))
VM=np.array(VM);VM[:,0]=gaussian_filter1d(VM[:,0]+.1653*VM[:,1],1.5,mode='nearest')-.1653*VM[:,1];w0=e.max()-e.min();print('Van Ness',len(VM),VM[0].round(),VM[-1].round())
po=[X('Potrero',k) for k in('Cesar Chavez','25th','24th','23rd','22nd','20th','Mariposa','17th','16th')];M1=X('11th','Mission');M0=X('11th','Market');u=(M0-M1)/np.hypot(*(M0-M1))
L1=X('Laguna','N Point');L0=X('Laguna','Bay');ul=(L1-L0)/np.hypot(*(L1-L0))
WAY=[(-38083,77185),(-38096,77232),(-38118,77266),(-38150,77284),(-38190,77284),(-38250,77272),(-38335,77254),(-38420,77227),(-38500,77208),(-38590,77196),(-38650,77190)]
C0=[po[0]+(po[1]-po[0])*.06,*po[1:],np.array([-36508.,73041]),np.array([-36522.,73215]),np.array([-36570.,73277]),X('Division','Bryant'),X('Division','11th'),X('11th','Folsom'),M1,M0-u*24,np.array([-37512.,73972]),*VM,*[np.array(q,float) for q in WAY],L1+ul*50,L1+ul*105]
def dens(P):
    P=np.asarray(P,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];q=np.arange(0,d[-1],1.);return np.c_[np.interp(q,d,P[:,0]),np.interp(q,d,P[:,1])]
C=rs(sm(dens(C0),7),5.);_,n=nr(sm(C,1));P=rs(sm(rs(C+n*1.55),.8));s=np.arange(len(P))*5.;T=cKDTree(P);at=lambda q:float(s[T.query(q)[1]])
g=height(P[:,0],P[:,1]);TA,TB=-999,-990
q_=np.clip((s-6550)/120,0,1);y=np.maximum(gaussian_filter1d(g,3.2,mode='nearest')*(1-q_)+gaussian_filter1d(gaussian_filter1d(g,14,mode='nearest'),6,mode='nearest')*q_+.15,2.6);gr=np.gradient(y,5)*100;th,_=nr(P);h=np.unwrap(np.arctan2(th[:,0],th[:,1]));k=abs(np.gradient(h,5));print('len',s[-1],'grade',gr.min().round(1),gr.max().round(1),'at',s[abs(gr).argmax()],'tightest',(1/k.max()).round(1),'at',s[k.argmax()])
print([(int(a),round(float(b),1),round(float(c),1)) for a,b,c in zip(s[1300::10],y[1300::10],g[1300::10])])
np.savez(O+'line.npz',S=P,s=s);np.savez(O+'prof.npz',y=y,br=np.zeros((0,2)),tun=np.zeros((0,2)))
av={n:at(X(*v)) for n,v in dict(a25=('Potrero','25th'),a24=('Potrero','24th'),a23=('Potrero','23rd'),a22=('Potrero','22nd'),a20=('Potrero','20th'),mar=('Potrero','Mariposa'),a17=('Potrero','17th'),a16=('Potrero','16th'),bry=('Division','Bryant'),d11=('Division','11th'),fol=('11th','Folsom'),mis=('11th','Mission'),mkt=('11th','Market'),hay=('Van Ness','Hayes'),gro=('Van Ness','Grove'),mca=('Van Ness','McAllister'),gg=('Van Ness','Golden Gate'),eddy=('Van Ness','Eddy'),ofa=('Van Ness',"O'Farrell"),gea=('Van Ness','Geary'),sut=('Van Ness','Sutter'),cal=('Van Ness','California'),sac=('Van Ness','Sacramento'),clay=('Van Ness','Clay'),pac=('Van Ness','Pacific'),bro=('Van Ness','Broadway'),val=('Van Ness','Vallejo'),uni=('Van Ness','Union'),che=('Van Ness','Chestnut'),bay=('Van Ness','Bay')).items()};av['way']=at(WAY[0]);av['lag']=at(WAY[-1]);print(av)
json.dump(av,open(O+'marks.json','w'))
st=[['Potrero and Army',24],['Potrero and Twenty-fourth',av['a24']-14],['San Francisco Hospital',av['a22']-14],['Potrero and Seventeenth',av['a17']-14],['Division and Bryant',av['bry']-14],['Eleventh and Folsom',av['fol']-14],['Eleventh and Mission',av['mis']-14],['Van Ness and Market (H car)',av['mkt']+92],['City Hall, Van Ness Avenue',av['mca']-60],['Van Ness and Geary',av['gea']-18],['Van Ness and Sutter',av['sut']-18],['Van Ness and California',av['cal']-18],['Van Ness and Broadway',av['bro']-18],['Van Ness and Union',av['uni']-18],['Van Ness and Bay',av['bay']-24],['Fort Mason',(av['way']+av['lag'])/2-50],['Laguna and Beach',int(s[-1])-24]]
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
        if 'Van Ness' in k:keep&=p[:,1]<77165
        if 'Van Ness' in k:keep&=~((p[:,1]<73945)&(p[:,1]>73330))   # South Van Ness Avenue was cut through to Market Street about 1930
        keep&=~inp([(-38690,77176),(-38104,77176),(-38070,77270),(-38050,77760),(-38800,77760),(-38740,77300)],p)   # Fort Mason had no city streets
        if k.startswith(('Starr King','Peter Yorke')):keep&=False
        if seen is not None:keep&=cKDTree(seen).query(p)[0]>24
        d,i=T.query(p)
        if k in('Bay','N Point','Beach','Chestnut','Van Ness'):keep&=~((d<16)&(s[i]>av['bay']+15)&(s[i]<av['lag']+10))
        if k in('Van Ness','Potrero','Division','11th','Laguna'):keep&=~((d<(40 if k=='Van Ness' else 16))&(abs((nr(p)[0]*th[i]).sum(1))>.8))
        over=(s[i]>TA+8)&(s[i]<TB-4);keep&=~((d<9)&(abs((nr(p)[0]*th[i]).sum(1))>.8))|over;keep&=~((d<5)&(s[i]>TB-4)&(s[i]<TB+20))
        if k in('Richardson','Marina Blvd','Doyle Dr','Palace','Mason','Halleck','Old Mason'):keep&=(k=='Mason')&(p[:,0]>-37600)
        if k not in('Chestnut','Lombard','Scott','Fillmore','Laguna','Van Ness','Bay','Polk'):keep&=~inp(FAIR,p)
        r=np.flatnonzero(np.diff(np.r_[0,keep.astype(int),0]));seen=p if seen is None else np.vstack([seen,p]);w=12.6 if k=='Stockton' else 16. if k in('Van Ness','Market') else 13. if k in('Columbus','Geary','The Embarcadero') else 9.5 if ln>900 else 7.
        R+=[('street',w,p[a:b]) for a,b in zip(r[::2],r[1::2]) if b-a>(12 if len(seen)>len(p) else 5)]
print('roads',len(R));pickle.dump((R,np.zeros((0,2))),open(O+'roads.pkl','wb'));pickle.dump([],open(O+'streams2.pkl','wb'))
import lpmap as L
from PIL import Image,ImageDraw
x0,z0,x1,z1,D=-39000,70800,-35500,77700,3.;I=Image.fromarray(L.warp(x0,x1,z0,z1,D,300).copy()).convert('RGB');dr=ImageDraw.Draw(I);f=lambda p:[((a-x0)/D,(z1-b)/D) for a,b in p]
for _,w,p in R:dr.line(f(p),fill=(0,110,255),width=1)
dr.line(f(P),fill=(230,0,120),width=4)
for _,v in st:a=f([P[int(v/5)]])[0];dr.ellipse([a[0]-5,a[1]-5,a[0]+5,a[1]+5],fill=(0,160,0))
I.save(O+'t.png')

# how much of each block was built on: dark ink of the survey of 1915 in cells of 90 m; the fair's own buildings were gone
G0=(-40700,70200);nx,nz=66,87;A=L.warp(G0[0],G0[0]+nx*90,G0[1],G0[1]+nz*90,3.,300).astype(int).max(-1)<118;A=A[::-1][:nz*30,:nx*30].reshape(nz,30,nx,30).mean((1,3));q=np.clip(gaussian_filter(A,.45)/.42,0,1)
cx,cz=np.meshgrid(G0[0]+np.arange(nx)*90+45,G0[1]+np.arange(nz)*90+45);fa=inp(FAIR,np.c_[cx.ravel(),cz.ravel()]).reshape(cx.shape);q=np.where(fa,.02,q);q=np.where(cx>-37900,np.maximum(q,.75),q);open(O+'grid.txt','w').write(''.join(str(int(round(v*9))) for v in q.ravel()))
