"""D, C and A of the Municipal Railway, 1923, where they leave Geary Street: python3 tri_base.py dvn|cal2|ten. The first 330 m lie on the rails of the B line (landscapes Q1, Q2), so the ride can change over there.
D: Geary, Van Ness, Union, Steiner, Greenwich, the Presidio (X5). C: Geary, Second Avenue, Cornwall, California to 33rd Avenue (X6). A: Geary, Tenth Avenue to Fulton Street (X7). Writes /tmp/w/net/<name>/."""
from sf_lib import *;from lp_base import height
import sys
W=sys.argv[1];O=f'/tmp/w/net/{W}/';os.makedirs(O,exist_ok=True)
tr=np.load('/tmp/w/net/car/line.npz');TP,TS=tr['S'],tr['s'];TY=np.load('/tmp/w/net/car/prof.npz')['y'];TT=cKDTree(TP);tt=np.gradient(TP,axis=0);tt/=np.linalg.norm(tt,axis=1)[:,None];MID=TP-np.c_[tt[:,1],-tt[:,0]]*1.55
E=np.array
def cross(name,near,r=120):
    """where a street meets the middle of Geary Street"""
    A=pts(name);A=A[np.hypot(*(A-E(near)).T)<r];d,i=cKDTree(MID).query(A);return MID[i[d.argmin()]],int(i[d.argmin()])
if W=='dvn':
    c0,i0=cross('Van Ness',(-37727,75098));V=pts('Van Ness');NN=E([-.1631,.9866]);EE=E([.9866,.1631]);o=E([-37545.,73960]);t=(V-o)@NN;e=(V-o)@EE;VM=[]
    for q in np.arange(1160,2960,40):
        m=(abs(t-q)<22)&(abs(e)<60);VM.append(o+NN*q+EE*((e[m].min()+e[m].max())/2))
    VM=E(VM);VM[:,0]=gaussian_filter1d(VM[:,0]+.1653*VM[:,1],1.5,mode='nearest')-.1653*VM[:,1]
    j=int(np.argmin([np.hypot(*(MID-v).T).min() for v in VM[:3]]));k=np.array([np.hypot(*(MID-v).T).argmin() for v in VM[:2]]);a,b=VM[0],VM[8];u=(b-a)/np.hypot(*(b-a))
    h=(MID-a)@E([u[1],-u[0]]);i0=int(abs(h[400:620]).argmin())+400;c0=MID[i0]
    # Van Ness Avenue at Union Street, from its own middle
    U=pts('Union');U=U[(abs((U-a)@E([u[1],-u[0]]))<60)];cu=np.median((U-a)@u);c1=np.array([np.interp(cu,(VM-a)@u,VM[:,q]) for q in(0,1)]);VM=VM[((VM-c0)@u>40)&((VM-c1)@u<-40)]
    up=np.load('/tmp/w/net/uni/line.npz')['S'];ut=np.gradient(up,axis=0);ut/=np.linalg.norm(ut,axis=1)[:,None];um=up-np.c_[ut[:,1],-ut[:,0]]*1.55
    BG=X('Baker','Greenwich');z=int(np.hypot(*(um-BG).T).argmin());LG=X('Lyon','Greenwich');print('end',um[-1].round(),LG.round())
    fu,st=X('Franklin','Union'),X('Union','Steiner');zu,zs=[int(np.hypot(*(um-q).T).argmin()) for q in(fu,st)];C0=[*VM,c1,*um[zu+14:zs-8:8],st,X('Steiner','Greenwich'),*um[z+14::8],um[-1]]
if W=='cal2':
    c0,i0=cross('2nd',(-41110,74560),400);cc=X('Cornwall','2nd');co=max((l for l in S['Cornwall']),key=lambda l:0);Cw=pts('Cornwall');Cw=Cw[Cw[:,0].argsort()[::-1]];Cw=Cw[Cw[:,0]<cc[0]-8];Ca=pts('California');Ca=Ca[Ca[:,0].argsort()[::-1]];e=X('California','33rd');Ca=Ca[(Ca[:,0]<Cw[-1,0]-60)&(Ca[:,0]>-44066)]
    C0=[cc,*Cw[::14],*Ca[:-6:40],Ca[-1]]
if W=='ten':
    c0,i0=cross('10th',(-41800,74500),400);T_=pts('10th');T_=T_[(T_[:,0]<-41500)&(T_[:,1]<c0[1]-30)&(T_[:,1]>73720)];T_=T_[T_[:,1].argsort()[::-1]];C0=[*T_[::30],T_[-1]]
print(W,'corner',c0.round(1),'at',TS[i0],'of the B line')
i1=i0-66;C0=[*MID[i1:i0-3:6],c0,*[E(q,float) for q in C0]]
def dens(P):
    P=np.asarray(P,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];q=np.arange(0,d[-1],1.);return np.c_[np.interp(q,d,P[:,0]),np.interp(q,d,P[:,1])]
sm=lambda P,k:np.c_[gaussian_filter1d(P[:,0],k,mode='nearest'),gaussian_filter1d(P[:,1],k,mode='nearest')]
def rs(P,st=5.):
    P=np.asarray(P,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];s=np.arange(0,d[-1],st);return np.c_[np.interp(s,d,P[:,0]),np.interp(s,d,P[:,1])]
C=rs(sm(dens(C0),7));P=sm(rs(right(sm(C,1),1.55)),.8);n0=52
off=np.arange(len(P));T0=TP[i1:i1+n0+30];q=TT.query(P[:n0+10])[0];print('off the B rails before the change',q[:n0].max().round(2))
P=np.vstack([TP[i1:i1+n0],P[int(cKDTree(P).query(TP[i1+n0])[1])+1:]]);_k=np.clip(1-(np.abs(np.arange(len(P))-n0-2)-4)/5,0,1)[:,None];P=P*(1-_k)+sm(P,3)*_k;P=np.vstack([P[:n0-12],rs(P[n0-12:])]);s=np.arange(len(P))*5.
g=height(P[:,0],P[:,1]);g=np.r_[TY[i1:i1+n0]-.15,g[n0:]];y=np.maximum(gaussian_filter1d(g,4.2 if W=='dvn' else 6,mode='nearest')+.15,2.6);w=np.clip((np.arange(len(P))-n0+20)/20,0,1);y[:n0]=TY[i1:i1+n0]*(1-w[:n0])+y[:n0]*w[:n0];gr=np.gradient(y,5)*100
h=np.unwrap(np.arctan2(*np.gradient(P,axis=0).T));k=abs(np.gradient(h,5));st_=np.hypot(*np.diff(P,axis=0).T);print('len',s[-1],'step',st_.min().round(2),st_.max().round(2),'grade',gr.min().round(1),gr.max().round(1),'at',s[abs(gr).argmax()],'tightest',(1/k.max()).round(1),'at',s[k.argmax()])
T=cKDTree(P);at=lambda q:float(s[T.query(q)[1]]);near=lambda a,b,c:at(X(a,b,E(c,float)))
turn=[int(v) for v in s[(k>1/60)]];print('turns',[v for i,v in enumerate(turn) if not i or v-turn[i-1]>20])
if W=='dvn':
    a={n:near(*v,P[len(P)//2]) for n,v in dict(sut=('Van Ness','Sutter'),cal=('Van Ness','California'),clay=('Van Ness','Clay'),bro=('Van Ness','Broadway'),val=('Van Ness','Vallejo'),oct=('Union','Octavia'),fil=('Union','Fillmore'),ste=('Union','Steiner'),gre=('Steiner','Greenwich'),div=('Greenwich','Divisadero'),bak=('Greenwich','Baker')).items()}
    st=[['Van Ness and Sutter (D car)',a['sut']-18],['Van Ness and California (D car)',a['cal']-18],['Van Ness and Broadway (D car)',a['bro']-18],['Union and Octavia (D car)',a['oct']-14],['Union and Fillmore (D car)',a['fil']-14],['Greenwich and Divisadero',a['div']-14],['Greenwich and Lyon, the Presidio (D car)',s[-1]-26]]
if W=='cal2':
    m=P[len(P)//2];a={str(n):near('California',n,m) for n in('6th','8th','12th','19th','25th','30th')};a['cle']=near('2nd','Clement',P[70]);a['cor']=near('2nd','Cornwall',P[90])
    st=[['Second Avenue and Clement',a['cle']-14],['California and Sixth Avenue',a['6th']-14],['California and Twelfth Avenue',a['12th']-14],['California and 19th Avenue',a['19th']-14],['California and 25th Avenue',a['25th']-14],['California and 33rd Avenue',s[-1]-24]]
if W=='ten':
    m=P[-40];a={n:near('10th',n,m) for n in('Anza','Balboa','Cabrillo')};st=[['Tenth Avenue and Balboa',a['Balboa']-14],['Tenth Avenue and Fulton',s[-1]-24]]
st=[[n,int(round(v))] for n,v in st];print(a);print(st,[round(float(np.interp(v,s,gr)),1) for _,v in st]);json.dump(dict(a,corner=TS[i0]-TS[i1],trunk=float(TS[i1])),open(O+'marks.json','w'))
st.insert(0,['Geary and Van Ness (D car)' if W=='dvn' else 'Geary and Second Avenue' if W=='cal2' else 'Geary and Tenth Avenue (A car)',280]);save(W,P,y,st);R=streets(W,P);print('roads',len(R))
import lpmap as L
from PIL import Image,ImageDraw
(x0,z0),(x1,z1)=P.min(0)-350,P.max(0)+350;D=2.6 if W!='ten' else 1.6;I=Image.fromarray(L.warp(x0,x1,z0,z1,D,300).copy()).convert('RGB');dr=ImageDraw.Draw(I);f=lambda p:[((a-x0)/D,(z1-b)/D) for a,b in p]
for _,w,p in R:dr.line(f(p),fill=(0,110,255),width=1)
dr.line(f(P),fill=(230,0,120),width=3)
for _,v in st:a=f([P[int(v/5)]])[0];dr.ellipse([a[0]-4,a[1]-4,a[0]+4,a[1]+4],fill=(0,160,0))
I.save(O+'t.png');print(I.size)
