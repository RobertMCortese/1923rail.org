"""Central California Traction, Stockton (Hotel Stockton, Weber and El Dorado) to Sacramento (Eighth and K), 1923.
Streets: Weber, Aurora, Park, Wilson Way, Cherokee Road (Stockton research notes); X Street, Alhambra, Sacramento Boulevard, 2nd Avenue, Stockton Boulevard, 21st Avenue (Wikipedia, Streetcars in Sacramento; Stockton Boulevard plan, appendix G).
Country: today's rails as far as Dougherty (USGS transportation dataset), from there the 1953 survey sheets (rails still there)."""
import sys,json;sys.path.insert(0,'/work/net')
import numpy as np
D='/tmp/w/net/cct/';W=json.load(open(D+'streets.json'))
def cross(a,b,near):
    A=[np.array(q) for q in W[a]];B=[np.array(q) for q in W[b]];m=(1e9,None)
    for p in A:
        for q in B:
            p2=np.vstack([np.linspace(u,v,12) for u,v in zip(p,p[1:])]);q2=np.vstack([np.linspace(u,v,12) for u,v in zip(q,q[1:])]);d=np.hypot(p2[:,None,0]-q2[None,:,0],p2[:,None,1]-q2[None,:,1]);i,j=np.unravel_index(d.argmin(),d.shape);c=(p2[i]+q2[j])/2;e=d[i,j]+np.hypot(*(c-near))*.02
            if e<m[0]:m=(e,c,d[i,j])
    return m[1].round(1).tolist(),round(float(m[2]),1)
import shapefile,networkx as nx
from ntd import T,OX,OZ
from scipy.ndimage import gaussian_filter1d as gf
def along(n,a,b):
    """The street's own bends between two corners, in order."""
    a=np.array(a,float);b=np.array(b,float);v=b-a;L=np.hypot(*v);v/=L;Q=[]
    for q in W[n]:
        for p in q:
            d=np.array(p)-a;t=d@v;e=abs(d[0]*v[1]-d[1]*v[0])
            if 25<t<L-25 and e<max(12,.16*min(t,L-t,900)):Q.append((t,*p))
    Q.sort();o=[a]
    for t,x,z in Q:
        if np.hypot(*(np.array((x,z))-o[-1]))>40:o.append(np.array((x,z)))
    return o+[b]
def fillet(P,R):
    """Rounds each corner sharper than about 12 degrees with radius R."""
    o=[P[0]]
    for a,b,c in zip(P,P[1:],P[2:]):
        u=b-a;v=c-b;lu,lv=np.hypot(*u),np.hypot(*v);u/=lu;v/=lv;t=np.arccos(np.clip(u@v,-1,1))
        if t<.2:o.append(b);continue
        d=min(R*np.tan(t/2),.48*lu,.48*lv);r=d/np.tan(t/2);n=np.array([-u[1],u[0]])*np.sign(u[0]*v[1]-u[1]*v[0]);C=b-u*d+n*r;w=(b-u*d)-C
        for k in np.linspace(0,1,9):f=k*t*np.sign(u[0]*v[1]-u[1]*v[0]);o.append(C+np.array([w[0]*np.cos(f)-w[1]*np.sin(f),w[0]*np.sin(f)+w[1]*np.cos(f)]))
    return o+[P[-1]]
MAP=[(65232, 118501), (65203, 119543), (65159, 120324), (65125, 121141), (65086, 121965), (65067, 122465), (65049, 122964), (65029, 123464), (65007, 123964), (64986, 124463), (64970, 124963), (64952, 125462), (64937, 125962), (64927, 126662), (64931, 127462), (64931, 127638), (64925, 128138), (64915, 128638), (64908, 129138), (64900, 129938), (64888, 130638), (64856, 132001), (64842, 132698), (64836, 133320), (64829, 133723), (64820, 134244), (64805, 135000), (64692, 141501), (64689, 142366), (64681, 142854), (64667, 143358), (64659, 143484), (64625, 143601), (64580, 143715), (64511, 143823), (64432, 143917), (64340, 143999), (64239, 144083), (64138, 144167), (63517, 144690), (63274, 144906), (62694, 145392), (62122, 145878), (61744, 146206), (61532, 146378), (61258, 146620), (60988, 146850), (60889, 146944), (60862, 146976), (60835, 147021), (60812, 147052), (60754, 147138), (60616, 147357), (60412, 147664), (60280, 147868), (60244, 147916), (60184, 147976), (60088, 148036), (59884, 148149), (59668, 148305), (59464, 148444), (59411, 148485), (59368, 148528), (59296, 148624), (59152, 148823), (58924, 149128), (58696, 149421), (58396, 149824), (58079, 150261), (57796, 150621), (57496, 151024), (57196, 151420), (56605, 152200), (55982, 153030), (55733, 153363), (55036, 154318), (54488, 155044), (54135, 155513), (53304, 156610), (52599, 157577), (51747, 158698), (51623, 158864), (51540, 158947), (51457, 158985), (51374, 158997), (51000, 158997)]
if __name__=='__main__':
    N=lambda n,m,p:cross(n,m,np.array(p,float))[0]
    we,wa,ap,pw=N('E Weber Ave','N el Dorado St',(61780,95015)),N('Weber Ave','Aurora St',(62463,95177)),N('Aurora St','E Park St',(62309,95832)),N('E Park St','N Wilson Way',(62993,95993));print('Stockton',we,wa,ap,pw)
    K=json.load(open('/work/ride50/loop.json'));K=[p for p in K['parts'] if p.get('key')=='SK8'][0];sk=np.array(K['pts'],float);i=np.hypot(*(sk-pw).T).argmin()
    S=along('E Weber Ave',we,wa)[:-1]+[np.array(wa)]+[np.array(ap)];P=fillet([np.array(q,float) for q in S+[sk[1]]],22)[:-1]+[q for q in sk[1:-3]];print('Sunnyside end',sk[-4])
    r=shapefile.Reader('/tmp/w/net/dav/ntd/Trans_RailFeature.shp');G=nx.Graph()
    for t in r.iterShapes(bbox=(-121.32,37.95,-121.2,38.2)):
        p=np.array(t.points);x,z=T.transform(p[:,0],p[:,1]);w=[(round(u-OX,1),round(v-OZ,1)) for u,v in zip(x,z)]
        for m,n in zip(w,w[1:]):G.add_edge(m,n,weight=float(np.hypot(m[0]-n[0],m[1]-n[1])))
    M=np.array(G.nodes());near=lambda x,z:tuple(M[np.hypot(*(M-(x,z)).T).argmin()]);a,b=near(*sk[-4]),near(65232,118501);w=np.array(nx.shortest_path(G,a,b,weight='weight'));print('rails from',a,'to',b,'gap',np.hypot(*(np.array(a)-sk[-4])).round(1))
    q0=sk[-4];v=(q0-sk[-6])/np.hypot(*(q0-sk[-6]));P+=[q for q in w if (q-q0)@v>40]
    P+=[np.array(q,float) for q in MAP if q[1]>w[-1][1]+150]
    c=[N('21st Ave','Power Inn Rd',(49983,158985)),N('Stockton Blvd','21st Ave',(46792,158878)),N('2nd Ave','Stockton Blvd',(45720,161350)),N('Broadway St','2nd Ave',(44640,161250)),N('Alhambra Blvd','Broadway St',(44424,161530)),N('X St','Alhambra Blvd',(44468,161667)),N('X St','8th St',(41760,162537)),N('8th St','K St',(42275,164135))];print('Sacramento',c)
    nm=['21st Ave','Stockton Blvd','2nd Ave','Broadway St','Alhambra Blvd','X St','8th St'];Q=[]
    for n,u,v in zip(nm,c,c[1:]):Q+=[np.array(u)] if n=='21st Ave' else along(n,u,v)[:-1]
    Q.append(np.array(c[-1]));P+=fillet(Q,24)
    P=np.array(P);l=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];k=np.r_[True,np.diff(l)>.5];P,l=P[k],l[k];u=np.arange(int(l[-1]//5)+1)*5.;S=np.c_[np.interp(u,l,P[:,0]),np.interp(u,l,P[:,1])]
    rural=(S[:,1]>96900)&(S[:,1]<158990)&(S[:,0]>50000);A,B=[np.stack([gf(S[:,i],s,mode='nearest') for i in(0,1)],1) for s in(2,9)];f=gf(rural.astype(float),10)[:,None];S=A*(1-f)+B*f
    l=np.r_[0,np.cumsum(np.hypot(*np.diff(S,axis=0).T))];u=np.arange(int(l[-1]//5)+1)*5.;S=np.c_[np.interp(u,l,S[:,0]),np.interp(u,l,S[:,1])];np.savez(D+'line.npz',S=S,s=u);np.save(D+'approx.npy',S)
    h=np.unwrap(np.arctan2(*np.gradient(S,axis=0).T));R=1/np.maximum(abs(gf(np.gradient(h,5),1.5)),1e-6);print('len',u[-1]);print('tight',[(int(u[k]),int(R[k]),S[k].astype(int).tolist()) for k in range(len(u)) if R[k]<150 and R[k]==R[max(0,k-12):k+13].min()])
