"""Hand-traced from the 1915 survey sheets: the steam railroad's Ocean View line through Colma and Baden, and the road and roadside strip the interurban used beside it"""
import numpy as np
A=lambda q:[(-42900+x*1.85,66600-y*1.85) for x,y in q]
B=lambda q:[(-41500+(x-865)*1.2335,63900-y*1.2335) for x,y in q]
C=lambda q:[(-40300+x*1.25,62100-y*1.25) for x,y in q]
SP=np.array(A([(800,-130),(700,-60),(640,0),(610,30),(565,90),(535,160),(525,230),(525,600),(530,900),(532,1130),(545,1240),(585,1330),(650,1420),(740,1500)])
 +B([(930,145),(1000,205),(1050,250),(1110,310),(1165,385),(1210,460),(1270,550),(1330,640),(1390,720),(1430,765),(1500,815),(1570,865),(1640,920),(1700,975),(1760,1040),(1810,1110),(1870,1195),(1910,1290),(1935,1370),(1960,1430)])
 +C([(150,20),(185,75),(245,145),(320,210),(390,275),(460,330),(530,385),(600,440),(670,490),(740,545),(820,610),(880,670),(935,745),(980,830),(1035,920),(1080,990),(1130,1050),(1200,1105)]))
ROAD=np.array(B([(985,110),(990,160),(1000,220),(1012,310),(1060,365),(1120,420),(1180,470),(1200,510),(1245,590),(1290,660),(1350,742),(1410,810),(1510,905),(1590,993),(1650,1058),(1730,1143),(1800,1210)]))
def rs(P,st=5.):
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];s=np.arange(0,d[-1],st);return np.c_[np.interp(s,d,P[:,0]),np.interp(s,d,P[:,1])]
def smooth(P,k):
    from scipy.ndimage import gaussian_filter1d
    return np.c_[gaussian_filter1d(P[:,0],k,mode='nearest'),gaussian_filter1d(P[:,1],k,mode='nearest')]
import json
from pyproj import Transformer
_T=Transformer.from_crs(4326,26910,always_xy=True)
_g=[f for f in json.load(open('/work/project/bayarea/lines.geojson'))['features'] if f['properties']['id']=='sp-oceanview'][0]['geometry'];_o=rs(np.array([_T.transform(*v[:2]) for v in _g['coordinates']])-(588676,4107097))
SP=smooth(rs(np.vstack([SP,_o[int(np.hypot(*(_o-SP[-1]).T).argmin())+60:]])),12)   # beyond Baden the railroad map takes over
t=np.gradient(SP,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];W=SP+np.c_[t[:,1],-t[:,0]]*13.7   # travelling south-east, the right-hand (west) side
i=int(np.hypot(*(SP-np.array(B([(1870,1195)]))).T).argmin());CAR=np.vstack([ROAD,W[i:int(np.hypot(*(W-np.array([-38000,60150])).T).argmin())]])
