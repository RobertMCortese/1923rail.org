import sys;sys.argv=['x']
from lp_base import *
import pickle
from scipy.spatial import cKDTree
q=np.load('/tmp/w/net/con/line.npz');S,s=q['S'],q['s'];t=np.gradient(S,axis=0);t/=np.linalg.norm(t,axis=1)[:,None]
P=[r for r in pickle.load(open('/tmp/w/net/con/streams2.pkl','rb')) if r[0]=='Saratoga Creek'][0][2]
O=np.array([-80,-60,-40,-20,-8,0,8,20,40,60,80])
for i in range(0,len(s),12):
    d,j=cKDTree(P).query(S[i]);v=P[j]-S[i];print(int(s[i]),S[i].round().tolist(),'creek lat',round(v[0]*t[i,1]-v[1]*t[i,0]),height(S[i,0]+t[i,1]*O,S[i,1]-t[i,0]*O).round(1).tolist())
