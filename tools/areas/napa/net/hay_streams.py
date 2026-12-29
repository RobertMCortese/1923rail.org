"""Creeks from Niles to Hayward, read off the 1915 Hayward sheet, mouth first, kilometres."""
import os,pickle
os.environ['LINE']='hay'
from lp_base import *
from pen_streams import push
from scipy.spatial import cKDTree
from scipy.interpolate import PchipInterpolator
g1=gaussian_filter1d
N=[('Dry Creek',.6,[(-3.28,53.34),(-2.92,53.34),(-2.42,53.31),(-2.1,53.28),(-1.87,53.52),(-1.64,53.64),(-1.5,53.77),(-1.29,54.0),(-.99,54.19),(-.85,54.5),(-.61,54.69),(-.28,54.88),(-.09,54.82)]),
('Decoto Creek',.7,[(-3.49,53.67),(-3.3,53.92),(-3.17,54.17),(-3.22,54.39),(-3.07,54.71),(-3.07,55.01),(-3.03,55.3),(-2.95,55.51),(-2.74,55.59),(-2.32,55.63),(-2.06,55.7),(-1.66,55.84),(-1.37,55.64),(-1.12,55.46),(-.78,55.51),(-.61,55.7),(-.32,55.64),(-.19,55.47),(.52,55.49)]),
('San Lorenzo Creek',.9,[(-11.2,64.25),(-10.7,64.24),(-10.36,64.13),(-10.1,64.22),(-9.35,64.26),(-9.18,64.13),(-8.97,63.84),(-8.72,63.69),(-8.47,63.65),(-8.22,63.46),(-7.99,63.31),(-7.71,63.31),(-7.42,63.48),(-7.17,63.61),(-7.06,63.84),(-6.75,63.92),(-6.33,64.11),(-6.16,64.26)]),
('Sorenson Creek',.35,[(-6.87,60.23),(-6.58,60.23),(-6.16,60.16),(-5.78,60.31),(-5.51,60.48),(-5.19,60.27),(-4.73,60.02)]),
('Ward Creek',.35,[(-7.57,61.82),(-7.25,62.16),(-7.0,62.22),(-6.58,62.2),(-6.03,62.14),(-5.45,62.07)])]
q=np.load('/tmp/w/net/hay/line.npz');S,s=q['S'],q['s'];t=np.gradient(S,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];tr=cKDTree(S)
R=[r for r in pickle.load(open('/tmp/w/net/nil/streams2.pkl','rb')) if r[0]=='Alameda Creek']
for nm,w,W in N:
    W=np.array(W)*1000;c=np.r_[0,np.cumsum(np.hypot(*np.diff(W,axis=0).T))];u=np.arange(0,c[-1],8.);P=np.c_[PchipInterpolator(c,W[:,0])(u),PchipInterpolator(c,W[:,1])(u)];P=np.c_[g1(P[:,0],3,mode='nearest'),g1(P[:,1],3,mode='nearest')]
    P,sc=push(nm,w,P,S,s,t,tr);R.append((nm,w,P));d,j=tr.query(P);print(nm,'crosses at',sc,'nearest',d.min().round(),'at',int(s[j[d.argmin()]]))
pickle.dump(R,open('/tmp/w/net/hay/streams2.pkl','wb'))
