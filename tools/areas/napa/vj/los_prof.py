"""Height of the rails, Meridian Corners to Palo Alto: the streets as they lie, smoothed; bridges where a street crosses a creek of the streams file."""
import os,sys,pickle
from lp_base import *
from scipy.spatial import cKDTree
W=pickle.load(open('/tmp/w/net/los/streams2.pkl'.replace('/los/',f'/{sys.argv[1]}/'),'rb'))
for k in sys.argv[1:]:
    L=np.load(f'/tmp/w/net/{k}/line.npz');S,s=L['S'],L['s'];n=len(s);t=np.gradient(S,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]
    g=np.median(np.stack([height(S[:,0]+t[:,1]*o,S[:,1]-t[:,0]*o) for o in(-12,-6,0,6,12)]),0);B=[]
    if k=='los':g=np.where(s>22000,np.interp(s,[22000,22500,23100,23700,24100,24300,24600,24940],[11.4,12.8,14.9,16.7,17.6,18.1,18.7,19.2]),g)   # past the underpasses of today, by the heights of the Palo Alto cars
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
    up=y.copy();lo=y.copy();G=.085
    for i in range(1,n):up[i]=max(up[i],up[i-1]-G);lo[i]=min(lo[i],lo[i-1]+G)
    for i in range(n-2,-1,-1):up[i]=max(up[i],up[i+1]-G);lo[i]=min(lo[i],lo[i+1]+G)
    y=(up+lo)/2
    y=gaussian_filter1d(y,6,mode='nearest');gr=np.gradient(y,5)*100
    print(k,'grade',gr.min().round(1),gr.max().round(1),'fill',(y-g).max().round(1),'cut',(y-g).min().round(1),'bridges',[(int(a),int(b)) for a,b in M],[q[2] for q in B],'y',y[::200].round(1).tolist())
    np.savez(f'/tmp/w/net/{k}/prof.npz',y=y,br=np.array(M,float).reshape(-1,2))
