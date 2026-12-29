"""Height of the rails for the Santa Cruz city lines: the streets as they lie, smoothed; bridges where a street crosses a creek of the streams file."""
import os,sys,pickle
from lp_base import *
from scipy.spatial import cKDTree
W=pickle.load(open(os.environ.get('STR','/tmp/w/net/ocl/streams2.pkl'),'rb'))
for k in sys.argv[1:]:
    L=np.load(f'/tmp/w/net/{k}/line.npz');S,s=L['S'],L['s'];n=len(s);t=np.gradient(S,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]
    g=np.median(np.stack([height(S[:,0]+t[:,1]*o,S[:,1]-t[:,0]*o) for o in(-12,-6,0,6,12)]),0);B=[]
    for nm,w,P in W:
        d,_=cKDTree(P).query(S);c=np.flatnonzero(d<9)
        for r in np.split(c,np.flatnonzero(np.diff(c)>12)+1) if len(c) else []:
            m=s[r[d[r].argmin()]];h=max(13,w*7.6+7)
            if 30<m<s[-1]-30:B.append((m-h,m+h,nm))
    B.sort();M=[]
    for a,b,nm in B:
        if M and a<M[-1][1]+10:M[-1][1]=max(b,M[-1][1])
        else:M.append([a,b])
    y=gaussian_filter1d(np.minimum(grey_closing(gaussian_filter1d(g,1),size=61),g+7),5,mode='nearest');u=gaussian_filter1d(grey_opening(y,size=71),12,mode='nearest');y=np.where(y-u>1.3,u,y)   # underpass dips filled, overpass humps shaved
    y=gaussian_filter1d(median_filter(y,31,mode='nearest'),14,mode='nearest')+.1
    for i in range(1,n):y[i]=np.clip(y[i],y[i-1]-.4,y[i-1]+.4)
    y=gaussian_filter1d(y,6,mode='nearest');gr=np.gradient(y,5)*100
    print(k,'grade',gr.min().round(1),gr.max().round(1),'fill',(y-g).max().round(1),'cut',(y-g).min().round(1),'bridges',[(int(a),int(b)) for a,b in M],[q[2] for q in B],'y',y[::120].round(1).tolist())
    np.savez(f'/tmp/w/net/{k}/prof.npz',y=y,br=np.array(M,float).reshape(-1,2))
