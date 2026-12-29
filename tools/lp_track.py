import sys;sys.path.insert(0,'/work')
exec(open('/work/lp_chain.py').read())
from lpmap import OX,OZ
W=[(-122.0265,36.9700),(-121.7462,36.8950),(-121.5665,37.0045),(-121.8960,37.3410),(-121.9837,37.2222)];O=[];leg=[0]
for a,b in zip(W,W[1:]):
    p,d=path(near(*a),near(*b));O+=p if not O else p[1:];q=np.array([T.transform(*v) for v in O]);leg.append(float(np.hypot(*np.diff(q,axis=0).T).sum()))
P=np.array([T.transform(*v) for v in O])-[OX,OZ];np.savez('/tmp/w/loop/track.npz',P=P,leg=leg);print(len(P),leg,P.min(0),P.max(0))
