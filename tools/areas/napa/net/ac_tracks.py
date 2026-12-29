"""Other tracks around Alameda's streetcar lines: the red trains' loop, the lines of rb_tracks.py and al_tracks.py, Oakland's streetcars, and each other."""
import sys,json,numpy as np
from scipy.spatial import cKDTree
import rb_tracks as R,al_tracks as A
SPM=[(-60000,60000),(-60000,61000)]   # no raised main line here
J=lambda l:np.array(json.load(open(f'/tmp/w/net/{l}/draw.json'))[0])
OWN={'AL1':('acsc',0,3900),'AL2':('acsc',3700,7635),'AL3':('acsj',0,4990),'AL4':('acpk',0,3800),'AL5':('acdk',0,3870)}
_K=next((a for a in sys.argv if a.startswith('AL')),'')
T_=[q for q in A.T_ if q[0] in('pier tracks','North shore track','Western Pacific','Southern Pacific south')]+[q for q in R.T_ if q[0]=='First Street']
T_=[q if q[0]!='pier tracks' else (q[0],q[1],q[2],(-9,-19)) for q in T_]
def rail(k,a,b):
    from ac_line import ride;return ride(k,a,b)
def rest(q,own,pad):
    d=cKDTree(own).query(q)[0];e=np.flatnonzero(np.diff(np.r_[0,(d>pad).astype(int),0]));return [q[a:b] for a,b in zip(e[::2],e[1::2]) if b-a>20]
if _K:
    l,a,b=OWN[_K];own=J(l)[a//5:b//5+1]
    L=[(o,J(o)) for o in [l]+[x for x in('acsc','acsj','acpk','acdk') if x!=l]]+[('loop',J('al')),('fb',J('fb')),('Seventh Street',J('rb'))]
    D=lambda k:np.array((lambda d:np.c_[np.array(d['x'])+d['dx'],np.array(d['z'])+d['dz']])(json.load(open(f'/tmp/w/r44/line{k}.json'))))
    L+=[('Broadway cars',D('OA07')),('East 14th cars',D('I4')),('14th Street cars',D('OA13'))]
    for n,q in L:
        for r in rest(q,own,1.5 if n==l else 7.):
            if cKDTree(r).query(own)[0].min()<1500:T_.append((n+' line',{'second':1},[tuple(v) for v in r[::3]],(0,)));own=np.vstack([own,r])
if __name__=='__main__':
    for t in T_:print(t[0],len(t[2]),t[2][0],t[2][-1])
