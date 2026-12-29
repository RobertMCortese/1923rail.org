"""K Ingleside: outbound rail, heights with the Twin Peaks Tunnel, stops, streets and houses of 1923. After kin_streets.py, kin_line.py, kin_survey.py."""
import json,re,pickle,shutil,numpy as np
from lp_base import height,gaussian_filter1d
from scipy.spatial import cKDTree
from scipy.ndimage import map_coordinates
from shapely.geometry import LineString,MultiLineString,Polygon
from shapely.ops import linemerge
import shapely
O='/tmp/w/net/kin/';S=json.load(open(O+'streets.json'));LN=json.load(open(O+'lines.json'))
def rs(P,st=5.):
    P=np.asarray(P,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];s=np.arange(0,d[-1],st);return np.c_[np.interp(s,d,P[:,0]),np.interp(s,d,P[:,1])]
sm=lambda P,k:np.c_[gaussian_filter1d(P[:,0],k,mode='nearest'),gaussian_filter1d(P[:,1],k,mode='nearest')]
def nr(P):t=np.gradient(P,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]+1e-9;return t,np.c_[t[:,1],-t[:,0]]
pts=lambda k:np.vstack([np.array(LineString(g).segmentize(3).coords) for g in S[k]])
def X(a,b,near=None):
    A,B=pts(a),pts(b);d,i=cKDTree(B).query(A);c=(A+B[i])/2
    if near is not None:d=d+np.hypot(*(c-near).T)*.02
    return c[d.argmin()]
def rail(C,four=0):
    """The outbound rail. On Market Street the city's pair lies outside the company's: 4.65 m right of the middle, else 1.55 m"""
    t,n=nr(sm(C,1));i=np.arange(len(C))*5.;o=gaussian_filter1d(np.where(i<four,4.65,1.55),4,mode='nearest');return rs(sm(rs(C+n*o[:,None]),1.2))
C=np.c_[LN['k']['x'],LN['k']['z']];cas=X('Market','Castro');u=X('W Portal','Ulloa');FOUR=4960
P=rail(C,FOUR);s=np.arange(len(P))*5.;T=cKDTree(P);at=lambda q:float(s[T.query(q)[1]])
sC,sU=at(cas),at(u);EP,WPt=sC+38,sU-26;print('Castro',sC,'Ulloa',sU,'tunnel',EP,WPt,WPt-EP)
g=height(P[:,0],P[:,1]);y=gaussian_filter1d(g,6,mode='nearest')+.15
yE=float(np.interp(EP,s,g))-1.2;yW=float(np.interp(WPt,s,g))+.1;top=at(np.array([-41000.,70830]))   # the summit by Laguna Honda station: 3 per cent up from the east at most, 1.15 per cent down to the west
yT=yW+(WPt-top)*.0105;print('grade up',(yT-yE)/(top-EP)*100,'heights',yE,yT,yW,'summit',top)
inn=(s>=EP-25)&(s<=WPt+15);y[inn]=np.interp(s[inn],[EP-25,EP,top,WPt,WPt+15],[float(np.interp(EP-25,s,y)),yE,yT,yW,float(np.interp(WPt+15,s,y))])
dn=(s>=EP)&(s<=top);y[dn]=np.maximum(yT-.03*(top-s[dn]),yE-.012*(s[dn]-EP))   # it dips below Eureka Valley first, then climbs at the 3 per cent on record
y=gaussian_filter1d(y,5,mode='nearest');y=np.maximum(y,2.9);gr=np.gradient(y,5)*100;print('len',s[-1],'grade',gr.min().round(1),gr.max().round(1),'at',s[abs(gr).argmax()],'cover least',(g-y)[(s>EP+60)&(s<WPt-60)].min().round(1))
np.savez(O+'line.npz',S=P,s=s);np.savez(O+'prof.npz',y=y,br=np.zeros((0,2)),tun=np.array([[EP,WPt]]))
th,_=nr(P);h=np.unwrap(np.arctan2(th[:,0],th[:,1]));k=np.abs(np.gradient(h,5));_c=(g-y);_m=(s>EP+40)&(s<WPt-40)&(_c<9);print('shallow at',[(int(a),round(float(b),1)) for a,b in zip(s[_m],_c[_m])][::6]);print('tightest',(1/k.max()).round(1),'at',s[k.argmax()])
WPA='W Portal';OC='Ocean';J=np.array([-42145.,69015])
cr=lambda a,b,near=None:at(X(a,b,near))-14
st=[['Ferry Building (K car)',40],['Market and Montgomery (K car)',cr('Market','Montgomery')],['Market and Fifth (K car)',cr('Market','5th')],['Market and Eighth (K car)',cr('Market','8th')],['Market and Van Ness (K car)',cr('Market','Van Ness')],['Market and Church (K car)',cr('Market','Church')],['Market and Castro (K car)',sC-20],
 ['Eureka Valley station',round(at(np.array([-39250.,72380])))],['Laguna Honda station',at(np.array([-41000.,70830]))],['West Portal (K car)',sU+22],['West Portal and Vicente',cr(WPA,'Vicente')],['St. Francis Circle (K car)',at(np.array([-42117,69437.]))-14],['Junipero Serra and Ocean',at(J)-26],['Ocean and Victoria',cr(OC,'Victoria')],['Ocean and Miramar',cr(OC,'Miramar')],['Brighton and Grafton',int(s[-1])-26]]
st=[[a,int(round(b))] for a,b in st];print(st);json.dump(st,open(O+'stops.json','w'))
mk={n:at(X(*v)) for n,v in dict(geary=('Market','Geary'),powell=('Market','Powell'),s4=('Market','4th'),s5=('Market','5th'),mason=('Market','Mason'),taylor=('Market','Taylor'),jones=('Market','Jones'),s7=('Market','7th'),s8=('Market','8th'),hyde=('Market','Hyde'),larkin=('Market','Larkin'),grove=('Market','Grove'),s9=('Market','9th'),s10=('Market','10th'),vn=('Market','Van Ness'),haight=('Market','Haight'),church=('Market','Church'),s14=('Market','14th'),noe=('Market','Noe'),sanchez=('Market','Sanchez')).items() if v[1] in S}
mk.update(castro=sC,ulloa=sU,east=EP,west=WPt,top=top,circle=at(np.array([-42117,69437.])),js=at(J),bri=at(X('Ocean','Brighton')));json.dump(mk,open(O+'marks.json','w'));print(mk)
# ---- streets. In pixels of the survey picture of kin_survey.py at 4.7 m
PX=lambda *q:Polygon([(-46200+a*4.7,73900-b*4.7) for a,b in q])
UNBUILT=[(PX((0,240),(345,240),(600,300),(600,385),(665,420),(725,430),(740,580),(727,752),(440,757),(425,830),(520,870),(700,900),(800,905),(800,985),(340,985),(200,985)),{'Taraval','Great Hwy','19th','Sloat Blvd','Lincoln Way'}),
 (PX((800,370),(940,400),(940,560),(1000,560),(985,640),(900,720),(866,700),(866,560),(832,550)),set()),
 (PX((1005,330),(1060,350),(1180,280),(1290,350),(1395,440),(1385,655),(1320,668),(1255,695),(1110,655),(1040,560)),{'Twin Peaks Blvd','Laguna Honda Blvd','Clarendon','Woodside','Portola Dr','Portola'}),
 (PX((1165,715),(1250,708),(1380,685),(1460,760),(1440,920),(1300,930),(1210,990),(1120,1000),(1105,900),(1060,820),(1150,790)),{'Portola Dr','Portola','Bosworth'}),
 (PX((1236,1085),(1322,1085),(1322,1215),(1236,1215)),{'Phelan','Ocean'}),(PX((200,990),(862,985),(862,1470),(870,1700),(200,1700)),{'19th','Junipero Serra Blvd','Lake Merced Blvd','Sloat Blvd'}),
 (PX((700,820),(870,830),(865,975),(700,975)),{'19th','Sloat Blvd','20th','Wawona'})]
BEACH=PX((130,240),(345,240),(345,480),(150,480)),PX((180,735),(300,735),(300,850),(190,850));BN={'46th','47th','48th','la Playa','Great Hwy','Lincoln Way','45th'}
no=re.compile('Brg|Bridge|Fwy|Freeway|Ramp|Tunl|Tunnel|Path|Trl|Trail|Plz|Plaza|Ct$|Ln$|I- |I-|US|Hwy|Aly|Skyway|Garage|Driveway|Pier|Lot$|Access|Route|Stair|Steps|Cir$',re.I);R=[];seen={}
runs=lambda k,m:[(a,b) for a,b in (lambda r:zip(r[::2],r[1::2]))(np.flatnonzero(np.diff(np.r_[0,k.astype(int),0]))) if b-a>=m]
WIDE={'Market':21.,'Van Ness':16.,'Sloat Blvd':16.,'19th':11.,'Dolores':15.,'Junipero Serra Blvd':12.,'Portola Dr':11.,'Portola':11.,'Lincoln Way':13.}
names=sorted((k for k in S if not no.search(k) or k=='Great Hwy'),key=lambda k:-sum(LineString(g).length for g in S[k]))
for k in names:
    m=linemerge(MultiLineString([LineString(g) for g in S[k]])) if len(S[k])>1 else LineString(S[k][0]);mine=None
    for q in sorted((m.geoms if hasattr(m,'geoms') else[m]),key=lambda e:-e.length):
        if q.length<45:continue
        p=np.array([q.interpolate(d).coords[0] for d in np.arange(0,q.length,4.)]);keep=(p[:,0]>-46400)&(p[:,0]<-34800)&(p[:,1]>66300)
        for Z,ex in UNBUILT:
            if k in ex:continue
            i=shapely.contains_xy(Z,p[:,0],p[:,1])
            if k in BN:i&=~(shapely.contains_xy(BEACH[0],p[:,0],p[:,1])|shapely.contains_xy(BEACH[1],p[:,0],p[:,1]))
            keep&=~i
        if mine is not None:keep&=cKDTree(mine).query(p)[0]>26
        mine=p if mine is None else np.vstack([mine,p])
        for a,b in runs(keep,6):R.append((k,WIDE.get(k,9.5 if q.length>900 else 7.5),p[a:b]))
print('streets',len(R))
surf=(s<EP+10)|(s>WPt-4);TS=cKDTree(P[surf]);ts=th[surf];out=[]
for k,w,p in R:
    d,j=TS.query(p);tp=nr(p)[0];par=(abs((tp*ts[j]).sum(1))>.8)&(d<(26 if k in('Market','Portola Dr','Portola','Junipero Serra Blvd','Sloat Blvd') else 11))
    for a,b in runs(~par,4):out.append(('street',w,p[a:b],k))
# ---- houses: where the survey is dark beside a street, and what was added by 1923 (a guess, more of it near the new tunnel)
from lpmap import warp
x0,x1,z0,z1,G=-46200,-36800,66200,73900,2.;I=np.asarray(warp(x0,x1,z0,z1,G,300)).astype(int).max(-1)<118
dk=lambda x,z:float(I[min(I.shape[0]-1,max(0,int((z1-z)/G))),min(I.shape[1]-1,max(0,int((x-x0)/G)))])
allp=cKDTree(np.vstack([p for _,_,p,_ in out]+[P[surf]]));rng=np.random.default_rng(1923);N=[];cell={}
BOOM=[(PX((960,730),(1060,700),(1110,790),(880,1040),(865,850)),.42),(PX((870,890),(1000,960),(1110,1040),(1200,1190),(1060,1180),(960,1090),(870,1060)),.36),(PX((880,1130),(1060,1190),(1060,1270),(880,1270)),.5),(PX((975,560),(1110,650),(1070,760),(960,700)),.4),(PX((430,740),(860,730),(860,860),(430,870)),.16)]
for kd,w,p,k in out:
    if k in('Market','Portola Dr','Great Hwy','Junipero Serra Blvd'):continue
    q=rs(p,11.5)
    if len(q)<3:continue
    t_,n_=nr(q)
    for a,b_,c in zip(q,t_,n_):
        for sd in(-1,1):
            h=a+c*sd*(19.5+rng.uniform(-1,1.5))
            if not(x0<h[0]<x1 and z0<h[1]<z1) or allp.query(h)[0]<14.5:continue
            v=max(np.mean([dk(*(a+c*sd*o+b_*e)) for e in(-4,0,4)]) for o in(14,18,22,26));pr=1. if v>.5 else .1
            for Z,b2 in BOOM:
                if shapely.contains_xy(Z,h[0],h[1]):pr=max(pr,b2);break
            if rng.random()>pr:continue
            c_=(int(h[0]//11),int(h[1]//11))
            if any(np.hypot(*(h-r))<10.8 for i in(-1,0,1) for j in(-1,0,1) for r in cell.get((c_[0]+i,c_[1]+j),[])):continue
            cell.setdefault(c_,[]).append(h);N.append(h)
H=np.array(N);print('houses',len(H));pickle.dump(([(a,b,c) for a,b,c,_ in out],H),open(O+'roads.pkl','wb'));pickle.dump([],open(O+'streams2.pkl','wb'))
from PIL import Image,ImageDraw
im=Image.new('RGB',(2000,1640),(235,230,210));g=ImageDraw.Draw(im);f=lambda p:((p[0]+46200)/4.7,(73900-p[1])/4.7)
for _,w,p,_ in out:g.line([f(q) for q in p],fill=(120,110,100),width=1)
for h in H:g.point(f(h),fill=(170,40,20))
g.line([f(q) for q in P],fill=(220,0,120),width=2);im.save('/tmp/w/s.png')
