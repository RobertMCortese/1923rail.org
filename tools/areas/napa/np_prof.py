"""Rail heights of the Napa Valley Route. Streets and county road: the ground itself, smoothed; bridges level over the creeks."""
from lp_base import *
import pickle,json
from scipy.spatial import cKDTree
g1=gaussian_filter1d;LW='/tmp/w/net/np/';L=np.load(LW+'line.npz');S,s=L['S'],L['s'];n=len(s);t=np.gradient(S,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]
H=np.stack([height(S[:,0]+t[:,1]*o,S[:,1]-t[:,0]*o) for o in(-30,-20,-10,-5,0,5,10,20,30)]);c=np.median(H[2:7],0)
y=median_filter(grey_opening(grey_closing(c,41),31),21);y=g1(y,10,mode='nearest');G=.045
def grade(y):
    e=G*5;up=y.copy();lo=y.copy()
    for i in range(1,n):up[i]=max(up[i],up[i-1]-e);lo[i]=min(lo[i],lo[i-1]+e)
    for i in range(n-2,-1,-1):up[i]=max(up[i],up[i+1]-e);lo[i]=min(lo[i],lo[i+1]+e)
    return (up+lo)/2
y=g1(grade(y),8,mode='nearest');y=np.maximum(y,2.4)
if __name__=='__main__':
    B=[]
    if os.path.exists(LW+'streams2.pkl'):
        for nm,w,P in pickle.load(open(LW+'streams2.pkl','rb')):
            d,_=cKDTree(P).query(S);k=np.flatnonzero(d<9)
            for q in np.split(k,np.flatnonzero(np.diff(k)>14)+1):
                if len(q)==0 or len(q)*5>200:continue
                a,b=q[0],q[-1];B.append((float(s[(a+b)//2]),nm,w*7.6+6))
    gr=np.gradient(y,5);print('grade %',(gr.min()*100).round(2),(gr.max()*100).round(2),'steepest at',int(s[abs(gr).argmax()]));br=sorted([c_-h,c_+h] for c_,_,h in B)
    print('bridges',[(int(c_),nm) for c_,nm,h in sorted(B)]);print([(int(a),round(float(b),1),round(float(q),1)) for a,b,q in zip(s[::160],y[::160],c[::160])]);i=np.argsort(-abs(y-c))[:400];print('rail far from ground',sorted({(int(s[j]//200*200),round(float(y[j]-c[j]),1)) for j in i[::20]}))
    np.savez(LW+'prof.npz',y=y,br=np.array(br).reshape(-1,2),tun=np.zeros((0,2)));json.dump([(c_,nm) for c_,nm,h in sorted(B)],open(LW+'bridges.json','w'))
