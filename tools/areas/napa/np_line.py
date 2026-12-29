"""San Francisco, Napa & Calistoga Railway in 1923. Streets and the county road from the federal road file (they have not moved), the private way by hand from the sheets of 1916, 1927 and 1949,
the last miles beside the Southern Pacific (OpenHistoricalMap). Offsets from the road are guesses: west of it Vallejo to Napa (sheet of 1916), east of it Napa to St. Helena (steam line lies close on the west)."""
import pickle,json,numpy as np,networkx as nx
from pyproj import Transformer
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter1d as gf
D='/tmp/w/net/np/';T=Transformer.from_crs('EPSG:4326','EPSG:26910',always_xy=True);OX,OZ=map(round,T.transform(-122.002,37.106))
R=pickle.load(open(D+'modern.pkl','rb'));G=nx.Graph()
for nm,_,_,sr,cl,p in R:
    for m,n in zip(p,p[1:]):
        d=float(np.hypot(*(m-n)))
        if d>.01:G.add_edge(tuple(m.round(1)),tuple(n.round(1)),weight=d,name=nm)
ND=np.array(G.nodes());KD=cKDTree(ND)
def dens(P,st=5.):
    P=np.asarray(P,float);c=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];P=P[np.r_[True,np.diff(c)>0]];c=c[np.r_[True,np.diff(c)>0]];u=np.arange(0,c[-1],st);return np.c_[np.interp(u,c,P[:,0]),np.interp(u,c,P[:,1])]
def road(W,pull=40.):
    g=dens(W,20.);t=cKDTree(g);sub=G.subgraph([tuple(n) for n in ND[t.query(ND)[0]<260]]).copy()
    for u,v,q in sub.edges(data=True):q['w']=q['weight']*(1+(t.query((np.array(u)+v)/2)[0]/pull)**2)
    n=np.array(sub.nodes());V=[tuple(n[np.hypot(*(n-w).T).argmin()]) for w in(W[0],W[-1])];w=nx.shortest_path(sub,*V,weight='w');nm=[]
    for a,b in zip(w,w[1:]):
        q=sub[a][b]['name']
        if not nm or nm[-1]!=q:nm.append(q)
    p=np.array(w);print('road',V,round(nx.path_weight(sub,w,'weight')),'m; off the sketch',round(float(t.query(dens(p,10))[0].max())),nm[:14]);return p
def off(P,o):
    P=dens(P);t=np.c_[gf(np.gradient(P[:,0]),4),gf(np.gradient(P[:,1]),4)];t/=np.linalg.norm(t,axis=1)[:,None];return P+np.c_[t[:,1],-t[:,0]]*o       # + is right of the way north
def px(q,x0,z1,m):return [(x0+m*a,z1-m*b) for a,b in q]
H=json.load(open(D+'ohm.json'))['elements'];sp=[]
for i in(200464956,200466319,200466320):
    for e in H:
        if e['id']==i:x,z=T.transform([p['lon'] for p in e['geometry']],[p['lat'] for p in e['geometry']]);sp+=list(np.c_[x,z]-(OX,OZ))
SP=dens(sp)
import shapefile;r=shapefile.Reader('/tmp/w/tran/r/Trans_RailFeature.shp');FR=[]
for q in r.iterShapes(bbox=(-122.62,38.05,-122.15,38.62)):p=np.array(q.points);x,z=T.transform(p[:,0],p[:,1]);FR.append(dens(np.c_[x,z]-(OX,OZ)))
FR=np.vstack([f for f in FR if len(f)>1])
def main():
    V=road([(-24075,110225),(-23700,110215),(-23346,110200)]);V2=road([(-23346,110200),(-23335,111000),(-23325,111690)])
    way=[(-23304,111805),(-23226,112090),(-23184,112330),(-23170,112700),(-23165,113050),(-23154,113530),(-23145,114100),(-23145,114700),(-23150,115300),(-23175,115900),(-23214,116500),(-23226,116800),(-23205,117400),(-23207,117690),(-23282,118230),(-23372,118800),(-23456,119430),(-23507,119910),(-23546,120120),(-23564,120600),(-23558,121950),(-23564,122400),(-23597,122850),(-23672,123300),(-23740,123900),(-23790,124600)]
    N1=road(px([(712,1345),(660,1285),(605,1225),(590,1130),(578,1060),(572,1000),(585,900),(572,800),(550,700),(536,620),(520,560)],-29500,135500,8)+[(-25640,131640)]+px([(872,975)],-28700,135200,3.2),60)
    N2=road([px([(872,975)],-28700,135200,3.2)[0]]+px([(820,1000),(730,1055),(680,1090),(560,1075)],-28700,135200,3.2),30)
    N3=road(px([(560,1075),(570,960),(520,690),(470,480),(452,425)],-28700,135200,3.2),30)
    A=px([(830,1452),(650,1190),(570,1000),(490,800),(440,680),(390,560),(300,410),(262,335)],-34500,145500,7.5)
    Y=px([(430,390),(355,258),(280,205),(210,150),(175,85),(100,45),(30,0)],-33900,144300,2.985)
    B=px([(1280,1605),(1170,1430),(1050,1260),(930,1090),(830,940),(760,830),(690,720),(620,640),(540,560),(470,480),(410,420)],-45000,157500,8)
    C=px([(1660,1455),(1560,1380),(1440,1270),(1340,1190),(1296,1125)],-54000,165000,7)
    N5=np.vstack([road(A+Y[:1],45),Y[1:-1],road(Y[-1:]+B+C,45)])
    return V,V2,way,N1,N2,N3,N5
K=1.8665;UP=[(-49200+3.2*(a*K-2350),161400-3.2*b*K) for a,b in((1926,372),(1840,288),(1760,215),(1705,158),(1640,130),(1500,82),(1390,47),(1300,20))]+[(-52600+3*(a*K-1008),163800-3*b*K) for a,b in((1150,428),(1040,388),(940,315),(780,197),(700,150))]   # both lines, sheet of 1927
def smooth(P,w):
    P=dens(P);Q=P.copy()
    for k in(0,1):Q[:,k]=gf(P[:,k],w,mode='nearest')
    Q[0]=P[0];Q[-1]=P[-1];return dens(Q)
def build():
    V,V2,way,N1,N2,N3,N5=main();i=np.hypot(*(SP-(-45208,159190)).T).argmin()
    steam=smooth(np.vstack([SP[i-420:i-12],UP]),14);j=np.hypot(*(SP-(-27250,133830)).T).argmin();u=np.hypot(*(SP-(-28260,134580)).T).argmin()
    k=np.hypot(*(steam-(-44740,157900)).T).argmin()
    end=[(-51691,162972),(-51815,163022),(-51938,163072)]
    P=[V[::1],V2,way,off(N1[:np.flatnonzero(N1[:,1]>131500)[0]],-11),N1[np.flatnonzero(N1[:,1]>131560)[0]:],N2,N3[:-2],off(SP[j+10:u-6],8),off(N5[2:np.hypot(*(N5-(-32560,143020)).T).argmin()],11),N5[np.hypot(*(N5-(-32700,143220)).T).argmin():np.hypot(*(N5-(-33650,144170)).T).argmin()]]
    a=np.hypot(*(N5-(-33900,144420)).T).argmin();b=np.hypot(*(N5-(-41900,154750)).T).argmin();P+=[off(N5[a:b],11),N5[np.hypot(*(N5-(-42150,154980)).T).argmin():np.hypot(*(N5-(-43200,155900)).T).argmin()],off(N5[np.hypot(*(N5-(-43400,156080)).T).argmin():np.hypot(*(N5-(-44440,156580)).T).argmin()],-11),[(-44520,156680),(-44590,156830),(-44640,157050),(-44680,157300)],off(steam[k:np.hypot(*(steam-(-51560,162880)).T).argmin()],-9),end]
    A=dens(np.vstack([np.asarray(p,float) for p in P]));return A,steam
if __name__=='__main__':
    A,steam=build();n=len(A);Q=A.copy()
    for k in(0,1):Q[:,k]=gf(A[:,k],6,mode='nearest')       # curves of about 30 m at street corners, wider outside
    S=dens(Q);s=np.arange(len(S))*5.;h=np.unwrap(np.arctan2(*np.gradient(S,axis=0).T));kk=abs(gf(np.gradient(h,5),2));print('len',s[-1],'miles',s[-1]/1609.344)
    o=0
    for i in np.flatnonzero(kk>1/110.):
        if s[i]-o>80:print('sharp',int(s[i]),S[i].round().astype(int).tolist(),int(1/kk[max(0,i-4):i+16].max()))
        o=s[i]
    np.savez(D+'line.npz',S=S,s=s);np.save(D+'steam.npy',steam)
    ST=[('Georgia Street wharf',-24075,110225),('Sonoma and Georgia',-23346,110200),('Flosden',-23150,115200),('Collins',-23205,117400),('Napa Junction',-23456,119430),('Suscol',-24700,125800),('State Hospital',-24990,129300),('Napa carhouse',-25600,131500),('Napa',-26000,132030),('Union',-28260,134580),('Oak Knoll',-30230,138050),('Trubody',-31060,139950),('Yountville',-32900,143300),('Oakville',-36560,147350),('Rutherford',-38330,149800),('Zinfandel',-40100,152450),('Thomann',-40700,153100),('Crane',-41000,153500),('St. Helena',-42450,155200),('Bale',-46000,160000),('Larkmead',-46900,160600),('Maple',-48300,161050),('Dunaweal',-50000,161900),('Calistoga',-51938,163072)]
    for q in ST:d=np.hypot(*(S-q[1:]).T);print(q[0],int(s[d.argmin()]),int(d.min()),end='; ')
