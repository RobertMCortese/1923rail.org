"""The Western Pacific of 1909 beside the Southern Pacific, Niles to Stockton: today's track (USGS transportation dataset), on its own bed. Run after lp_prep.py: writes 'steam' into line*.json and cuts the bed into height*.png."""
import sys,json;sys.path.insert(0,'/work/net')
import numpy as np,shapefile,networkx as nx
from ntd import *
from scipy.ndimage import gaussian_filter1d as gf,median_filter,map_coordinates
from scipy.spatial import cKDTree
def route(W):
    r=shapefile.Reader('/tmp/w/net/dav/ntd/Trans_RailFeature.shp');A=T.transform(-1000+OX,50000+OZ,direction='INVERSE');B=T.transform(67000+OX,99000+OZ,direction='INVERSE');G=nx.Graph()
    for q in r.iterShapes(bbox=(A[0],A[1],B[0],B[1])):
        p=np.array(q.points);x,z=T.transform(p[:,0],p[:,1]);w=[(round(u-OX,1),round(v-OZ,1)) for u,v in zip(x,z)]
        for m,n in zip(w,w[1:]):G.add_edge(m,n,weight=float(np.hypot(m[0]-n[0],m[1]-n[1])))
    N=np.array(G.nodes());V=[tuple(N[np.hypot(*(N-w).T).argmin()]) for w in np.array(W,float)];P=[]
    for a,b in zip(V,V[1:]):
        try:w=nx.shortest_path(G,a,b,weight='weight')
        except Exception as e:print('no path',a,b);continue
        print(np.round(a),np.round(b),'km',round(nx.shortest_path_length(G,a,b,weight='weight')/1000,1));P+=w if not P else w[1:]
    P=np.array(P,float);c=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];k=np.r_[True,np.diff(c)>1e-6];u=np.arange(0,c[-1],5.);S=np.c_[np.interp(u,c[k],P[k,0]),np.interp(u,c[k],P[k,1])];return np.c_[gf(S[:,0],6,mode='nearest'),gf(S[:,1],6,mode='nearest')]
D_='/tmp/w/net/liv/';RI=sys.argv[-1]
if __name__=='__main__':
    L=np.load(D_+'line.npz')['S'];Ly=np.load(D_+'prof.npz')['y'];tr=cKDTree(L);t=np.gradient(L,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];N_=np.c_[t[:,1],-t[:,0]]
    if sys.argv[1]!='bed':
        S=route([(2031,51449),(6776,54360),(10282,56844),(26270,69000),(42500,66800),(54000,69100),(63950,80500),(63300,89500),(62900,95000)])
        d,i=tr.query(S);e=((S-L[i])*N_[i]).sum(1);near=np.abs(e)<28;run=np.flatnonzero(np.diff(np.r_[0,near.astype(int),0]))
        for a,b in zip(run[::2],run[1::2]):
            sa,sb=np.sign(e[max(a-3,0)]),np.sign(e[min(b+3,len(e)-1)]);print('near',a*5,b*5,S[a].round(),sa,sb,'m',(b-a)*5)
            if (b-a)*5>300:
                g=sa if (b-a)*5<900 or sa==sb or 30000<a*5<30500 else sb;   # at Livermore it stays north
                e2=np.full(b-a,30.*g)
                S[a:b]=L[i[a:b]]+N_[i[a:b]]*e2[:,None]
        S=np.c_[gf(S[:,0],14,mode='nearest'),gf(S[:,1],14,mode='nearest')];np.save(D_+'wp.npy',S)
    from PIL import Image
    S=np.load(D_+'wp.npy');d,i=tr.query(S);R='/work/ride/'
    for K in sys.argv[2:]:
        P=D_+'out/';l=json.load(open(P+f'line{K}.json'));im=np.array(Image.open(P+f'height{K}.png'));H=(im[...,0].astype(int)*256+im[...,1])/50.-20;nz,nx=H.shape;o=np.array([l['dx'],l['dz']]);q=S-o
        ins=(q[:,0]>40)&(q[:,1]>40)&(q[:,0]<nx*6-40)&(q[:,1]<nz*6-40);r=np.flatnonzero(np.diff(np.r_[0,ins.astype(int),0]));own=np.c_[np.array(l['x']),np.array(l['z'])];oy=np.array(l['y']);to=cKDTree(own);out=[];Y=S[:,0]*0
        for a,b in zip(r[::2],r[1::2]):
            if b-a<40:continue
            p=q[a:b];h=np.median([map_coordinates(H,[(p[:,1]+v)/6,(p[:,0]+u)/6],order=1) for u,v in((0,0),(7,0),(-7,0),(0,7),(0,-7))],0);a_=S[a:b];tun=((a_[:,0]>30740)&(a_[:,0]<30895)&(a_[:,1]>70900)&(a_[:,1]<71200))|((a_[:,0]>4040)&(a_[:,0]<5210)&(abs(a_[:,1]-53850)<60));n0=h.copy();h=np.interp(np.arange(len(h)),np.flatnonzero(~tun),h[~tun]);   # its tunnels: Niles Canyon, and east of Altamont (sheet of 1953)
            y=median_filter(h,41,mode='nearest');G=.013*5;up=y.copy();lo=y.copy()
            for k in range(1,len(y)):up[k]=max(up[k],up[k-1]-G);lo[k]=min(lo[k],lo[k-1]+G)
            for k in range(len(y)-2,-1,-1):up[k]=max(up[k],up[k+1]-G);lo[k]=min(lo[k],lo[k+1]+G)
            y=gf((up+lo)/2,14,mode='nearest')+.3;c,j=to.query(p);x_=c<12
            if x_.any():   # where it crosses, at the other railway's height
                w=np.zeros(len(y))
                for k in np.flatnonzero(x_):w=np.maximum(w,np.clip(1-(abs(np.arange(len(y))-k)-6)/60,0,1))
                y=y*(1-w)+oy[j]*w
            pass
            m=np.flatnonzero(np.diff(np.r_[0,(~tun).astype(int),0]))
            for u,v in zip(m[::2],m[1::2]):
                if v-u>25:out.append(dict(x=[round(float(k),2) for k in p[u:v,0]],y=[round(float(k),2) for k in y[u:v]],z=[round(float(k),2) for k in p[u:v,1]],step=5,plain=1,wp09=1))
            print(K,(a*5,b*5),'tunnels',[(int(u),int(v)) for u,v in zip(*(np.flatnonzero(np.diff(np.r_[0,tun.astype(int),0]))[k::2]*5 for k in(0,1)))],'cut/fill',np.percentile(h-y,[2,50,98]).round(1))
            X,Z=np.meshgrid(np.arange(nx)*6.,np.arange(nz)*6.);bb=(X>p[:,0].min()-50)&(X<p[:,0].max()+50)&(Z>p[:,1].min()-50)&(Z<p[:,1].max()+50);dd,jj=cKDTree(p).query(np.c_[X[bb],Z[bb]],distance_upper_bound=34);g=np.isfinite(dd);jj[~g]=0;own_d=to.query(np.c_[X[bb],Z[bb]],distance_upper_bound=60)[0]
            f=np.clip((dd-6)/24,0,1);f=f*f*(3-2*f);f=1-f;f=np.where(g&~tun[jj],f,0)*np.clip((np.minimum(own_d,60)-7)/9,0,1);H[bb]=H[bb]*(1-f)+(y[jj]-.7)*f
        # water under it stays open
        v=np.clip(np.round((H+20)*50),0,65535).astype(np.uint16)
        for s_ in l['streams']:
            W=np.array(s_['p']);c=((W[:,2]/6).astype(int),(W[:,0]/6).astype(int));keep=np.zeros(H.shape,bool);keep[np.clip(c[0],0,nz-1),np.clip(c[1],0,nx-1)]=1
            from scipy.ndimage import binary_dilation;keep=binary_dilation(keep,iterations=max(1,int(s_['w']*7.6/6)+1));o_=(im[...,0].astype(int)*256+im[...,1]);v=np.where(keep,o_,v).astype(np.uint16)
        l['steam']=[z for z in l.get('steam',[]) if not z.get('wp09')]+out;json.dump(l,open(P+f'line{K}.json','w'),separators=(',',':'));Image.fromarray(np.dstack([(v>>8).astype(np.uint8),(v&255).astype(np.uint8),im[...,2]])).save(P+f'height{K}.png',compress_level=9)
