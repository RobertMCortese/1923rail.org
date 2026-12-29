"""Seventh Street red train line of 1923 (Southern Pacific): Oakland Pier, Seventh Street, the Southern Pacific main line by Fruitvale to Melrose, then today's Bancroft Avenue to Dutton Avenue in San Leandro.
Read off the 1915 survey sheets. Writes /tmp/w/net/rb/line.json, 5 m steps"""
import json,numpy as np
from shapely.geometry import LineString,Point
from shapely.ops import linemerge,unary_union
from scipy.ndimage import gaussian_filter1d as g1
from scipy.spatial import cKDTree
O='/tmp/w/net/rb/';S=json.load(open(O+'streets.json'))
def mid(k,A,step=20):   # middle of the named street along the way points A
    allp=np.vstack([np.array(LineString(l).segmentize(3).coords) for l in S[k]]);out=[]
    for a,b in zip(A[:-1],A[1:]):
        a,b=map(np.array,(a,b));L=np.hypot(*(b-a));t=(b-a)/L;n=np.array([t[1],-t[0]])
        for s in np.arange(0,L,step):
            q=allp-(a+t*s);w=abs(q@t)<8;v=(q@n)[w];v=v[abs(v)<30]
            if len(v):out.append(a+t*s+n*(v.min()+v.max())/2)
    return np.array(out)
def fit(P,tol):   # straights between real bends
    return np.array(LineString(P).simplify(tol).coords)
PIER=[(-29700,77727),(-29400,77727),(-28880,77738),(-28330,77682),(-28000,77645),(-27758,77623),(-27600,77590)]
MAIN=[(-23768,76234),(-23540,76078),(-23444,75994),(-23336,75886),(-23228,75795),(-23084,75730),(-22940,75682),(-22616,75556),(-22412,75470),(-22220,75365),(-21916,75136),(-21556,74884),(-21112,74440),(-20932,74308),(-20680,74116),(-20440,73900),(-20200,73684),(-20020,73540),(-19888,73408),(-19770,73300),(-19700,73268),(-19620,73264),(-19545,73306),(-19470,73373),(-19272,73538),(-19170,73623),(-19090,73676)]
s7=mid('7th St',[(-27369,77590),(-26800,77404),(-26500,77316),(-26110,77220),(-25735,77126),(-25500,77072),(-25204,76926),(-24725,76694),(-23960,76330)]);ban=mid('Bancroft Ave',[(-19050,73690),(-18050,73693),(-16500,73470),(-16000,72900),(-15000,71450),(-14480,70500),(-14250,70130),(-13880,69500)])
if __name__=='__main__':
    print('7th',s7[::6].round().tolist());print('ban',ban[::12].round().tolist())
    P=np.vstack([PIER,fit(s7,6),MAIN,fit(ban,6)]).astype(float);Q=np.array(LineString(P).segmentize(1).coords);Q=np.c_[g1(Q[:,0],22,mode='nearest'),g1(Q[:,1],22,mode='nearest')]
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))];u=np.arange(0,d[-1],5.);Q=np.c_[np.interp(u,d,Q[:,0]),np.interp(u,d,Q[:,1])]
    json.dump(dict(x=Q[:,0].round(2).tolist(),z=Q[:,1].round(2).tolist()),open(O+'line.json','w'));json.dump([Q.tolist()],open(O+'draw.json','w'))
    t=np.gradient(Q,axis=0);h=np.unwrap(np.arctan2(t[:,0],t[:,1]));c=abs(np.gradient(g1(h,2)))/5;print('len',len(Q)*5);print([(i*5,round(1/c[i]),Q[i].round().tolist()) for i in range(3,len(c)-3) if c[i]>1/250 and c[i]==c[max(0,i-20):i+21].max()])
