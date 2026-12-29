"""Second step: the routes of the other railroads, cut into each landscape of the ride: python3 cct_rails2.py CA CB ... writes 'steam' into line*.json and lays the bed in height*.png."""
import sys,json,pickle,numpy as np,networkx as nx
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter1d as gf,median_filter,map_coordinates
SH=pickle.load(open('/tmp/w/net/cct/railshapes.pkl','rb'));G=nx.Graph()
for p in SH:
    w=[(round(float(u),1),round(float(v),1)) for u,v in p]
    for m,n in zip(w,w[1:]):
        if m!=n:G.add_edge(m,n,weight=float(np.hypot(m[0]-n[0],m[1]-n[1])))
N=np.array(G.nodes())
def route(W,sm=6):
    V=[tuple(N[np.hypot(*(N-w).T).argmin()]) for w in np.array(W,float)];P=[]
    for a,b in zip(V,V[1:]):
        try:w=nx.shortest_path(G,a,b,weight='weight')
        except Exception:print('  no path',a,b);w=[a,b]
        k=nx.shortest_path_length(G,a,b,weight='weight') if nx.has_path(G,a,b) else 0;print('  ',np.round(a),np.round(b),'km',round(k/1000,1),'straight',round(float(np.hypot(a[0]-b[0],a[1]-b[1]))/1000,1));P+=w if not P else w[1:]
    return step(np.array(P,float),sm)
def step(P,sm=6):
    c=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];k=np.r_[True,np.diff(c)>1e-6];u=np.arange(0,c[-1],5.);return np.c_[gf(np.interp(u,c[k],P[k,0]),sm,mode='nearest'),gf(np.interp(u,c[k],P[k,1]),sm,mode='nearest')]
if __name__=='__main__':
    R={'sp':route([(62000,97500),(62400,114900),(62300,118000),(58900,129000),(55000,142000),(50000,158000),(48800,161200)]),
       'wp':route([(61700,98300),(60500,101000),(48900,126000),(47600,130500),(45300,151500),(42800,161000),(43700,164300),(44500,167300)]),
       'ione':route([(59000,129100),(69000,136500)])}
    q=R['wp'];R['wp']=step(np.vstack([q[:67940//5],q[71830//5:]]),10)   # not round the wye at R Street and back
    L_=np.load('/tmp/w/net/cct/line.npz');S_,s_=L_['S'],L_['s'];u=S_[np.searchsorted(s_,82600)]-S_[np.searchsorted(s_,81400)];u/=np.hypot(*u);a=route([(48800,161200),(42299,163238)]);C=S_[np.searchsorted(s_,83740)];n_=np.array([-u[1],u[0]]);print('R Street off the crossing by',((a[-1]-C)@n_).round(1),a[-1].round(),u.round(3));e=a[-1]+np.outer(np.arange(1,220)*5.,u);v=np.vstack([a,e]);k=np.clip((44700-v[:,0])/500,0,1);k=k*k*(3-2*k);v=v-n_*(((v-C)@n_)*np.where(v[:,0]<44700,k,0))[:,None];R['r']=step(v)
    pickle.dump(R,open('/tmp/w/net/cct/rails.pkl','wb'));d=np.load('/tmp/w/net/cct/line.npz');S,s=d['S'],d['s'];T=cKDTree(S)
    for k,p in R.items():
        e,i=T.query(p);j=np.flatnonzero((e<12));q=s[i[j]];g=[]
        for a in j:
            if not g or s[i[a]]-g[-1][1]>60 and abs(s[i[a]]-g[-1][1])>60:g.append([s[i[a]],s[i[a]],0])
            g[-1][1]=s[i[a]];g[-1][2]+=5
        print(k,len(p)*5,'meets the line at',[(int(a),int(b),n) for a,b,n in g][:14])
