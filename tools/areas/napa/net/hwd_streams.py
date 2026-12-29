"""Creeks from Hayward to Oakland, read off the 1915 sheets, mouth first, kilometres."""
import os,pickle
os.environ['LINE']='hwd'
from lp_base import *
from pen_streams import push
from scipy.spatial import cKDTree
from scipy.interpolate import PchipInterpolator
g1=gaussian_filter1d
N=[('San Lorenzo Creek',.9,[(-11.2,64.25),(-10.7,64.24),(-10.36,64.13),(-10.1,64.22),(-9.35,64.26),(-9.18,64.13),(-8.97,63.84),(-8.72,63.69),(-8.47,63.65),(-8.22,63.46),(-7.99,63.31),(-7.71,63.31),(-7.42,63.48),(-7.17,63.61),(-7.06,63.84),(-6.75,63.92),(-6.33,64.11),(-6.16,64.26)]),
('San Leandro Creek',1.0,[(-16.9,69.3),(-16.2,69.0),(-15.52,68.83),(-15.30,68.73),(-14.99,68.62),(-14.65,68.61),(-14.49,68.70),(-14.43,68.86),(-14.31,68.97),(-14.05,68.96),(-13.77,68.95),(-13.66,69.2),(-13.40,69.33),(-13.12,69.25),(-12.9,69.27),(-12.2,69.3)]),
('Sausal Creek',.6,[(-19.48,72.75),(-19.6,72.855),(-19.735,73.065),(-19.66,73.2),(-19.66,73.59),(-19.645,73.8),(-19.675,73.95),(-19.75,74.13),(-19.87,74.37),(-19.945,74.7),(-20.02,74.91)]),
('Peralta Creek',.35,[(-19.12,74.04),(-19.03,74.25),(-18.85,74.46),(-18.67,74.7),(-18.355,74.88)]),
('Courtland Creek',.3,[(-20.635,74.40),(-20.59,74.61),(-20.515,74.82),(-20.47,75.0)]),
('Lion Creek',.4,[(-18.34,71.865),(-18.175,72.0),(-18.055,72.21),(-17.83,72.42),(-17.61,72.56)]),
('Lion Creek above',.35,[(-17.125,73.41),(-16.84,73.68),(-16.84,74.1),(-16.75,74.31)]),
('Seminary Creek',.3,[(-18.175,73.08),(-17.92,73.32),(-17.68,73.53),(-17.5,73.65),(-17.38,73.83)]),
('Arroyo Viejo',.45,[(-16.78,72.17),(-16.54,72.33),(-16.39,72.44),(-16.29,72.62),(-16.1,72.7),(-15.7,72.95)])]
q=np.load('/tmp/w/net/hwd/line.npz');S,s=q['S'],q['s'];t=np.gradient(S,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];tr=cKDTree(S)
R=[]
for nm,w,W in N:
    W=np.array(W)*1000;c=np.r_[0,np.cumsum(np.hypot(*np.diff(W,axis=0).T))];u=np.arange(0,c[-1],8.);P=np.c_[PchipInterpolator(c,W[:,0])(u),PchipInterpolator(c,W[:,1])(u)];P=np.c_[g1(P[:,0],3,mode='nearest'),g1(P[:,1],3,mode='nearest')]
    P,sc=push(nm,w,P,S,s,t,tr);R.append((nm,w,P));d,j=tr.query(P);print(nm,'crosses at',sc,'nearest',d.min().round(),'at',int(s[j[d.argmin()]]))
pickle.dump(R,open('/tmp/w/net/hwd/streams2.pkl','wb'))
