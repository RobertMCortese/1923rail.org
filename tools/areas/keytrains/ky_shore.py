"""Shore for the Key System trains: be_shore with the pier of 1923 (fill 26 m wide, its last 1,160 m a timber trestle over open water)."""
import json,numpy as np,be_shore as be,shore as _sh
from scipy.spatial import cKDTree
inside=_sh.inside
_l=json.load(open('/tmp/w/net/kybe/line.json'));_P=np.c_[_l['x'],_l['z']];_T=cKDTree(_P[:1030]);TRE=1160
def water(X,Z):
    X=np.asarray(X,float);Z=np.asarray(Z,float);w=be.water(X,Z);d,i=_T.query(np.c_[X.ravel(),Z.ravel()]);d=d.reshape(X.shape);i=i.reshape(X.shape)*5
    w=np.where((X<-26345)&(d<130),True,w);return w&~((d<13)&(i>TRE))
def marsh(X,Z):return be.marsh(X,Z)&~water(X,Z)
