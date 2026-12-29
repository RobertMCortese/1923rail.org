"""Alameda loop of the red trains, 1923: Alameda Pier, Main Street, Central and Encinal Avenues, Fernside, Lincoln Avenue (then Railroad Avenue), Pacific Avenue back to Main Street; and the link from Park Street over the Fruitvale Bridge to Fruitvale.
Read off the 1915 sheets, street stretches from the middle of today's streets. Writes /tmp/w/net/al|fb/line.json"""
import json,numpy as np
from shapely.geometry import LineString
from scipy.ndimage import gaussian_filter1d as g1
import rb_line as R
mid,fit=R.mid,R.fit
PIER=[(-29790,76341),(-29620,76303),(-29500,76274),(-29260,76214),(-28876,76126),(-28540,76026),(-28220,75938),(-27900,75858),(-27580,75770),(-27340,75698),(-27180,75664),(-26940,75655),(-26760,75656),(-26624,75648),(-26528,75614),(-26432,75554),(-26360,75486),(-26300,75396),(-26264,75300),(-26246,75184),(-26240,75040),(-26234,74800),(-26226,74560),(-26216,74260),(-26222,74140),(-26230,74040),(-26210,73945),(-26150,73852),(-26000,73745),(-25880,73665),(-25830,73634)]
cen=mid('Central Ave',[(-25760,73618),(-24950,73602),(-23880,73574)]);enc=mid('Encinal Ave',[(-23740,73530),(-22112,72645),(-21704,72360),(-21221,71952),(-21050,71813)])
FERN=[(-20985,71780),(-20925,71768),(-20868,71782),(-20818,71826),(-20700,71960),(-20600,72065),(-20535,72160),(-20490,72270),(-20470,72450),(-20455,72620),(-20480,72705),(-20535,72768),(-20700,72895),(-20790,72968),(-20960,73082),(-21100,73168),(-21180,73188),(-21300,73180),(-21420,73142),(-21580,73106),(-21768,73094),(-21850,73108)]
lin=mid('Lincoln Ave',[(-21944,73158),(-23420,73940),(-23560,73979),(-23800,73984),(-24635,74010),(-25440,74030)]);pac=mid('Pacific Ave',[(-25760,74148),(-26130,74154)])
LINK=[(-21950,73156),(-21850,73108),(-21768,73094),(-21580,73106),(-21420,73148),(-21300,73196),(-21180,73235),(-21020,73264),(-20942,73286),(-20905,73312),(-20885,73338),(-20820,73426),(-20800,73462),(-20792,73560),(-20775,73680),(-20718,73820),(-20690,73960),(-20700,74060),(-20760,74140),(-20850,74224)]
def go(n,P,sg=16):
    P=np.array(P,float);Q=np.array(LineString(P).segmentize(1).coords);Q=np.c_[g1(Q[:,0],sg,mode='nearest'),g1(Q[:,1],sg,mode='nearest')];d=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))];u=np.arange(0,d[-1],5.);Q=np.c_[np.interp(u,d,Q[:,0]),np.interp(u,d,Q[:,1])]
    O=f'/tmp/w/net/{n}/';json.dump(dict(x=Q[:,0].round(2).tolist(),z=Q[:,1].round(2).tolist()),open(O+'line.json','w'));json.dump([Q.tolist()],open(O+'draw.json','w'))
    t=np.gradient(Q,axis=0);h=np.unwrap(np.arctan2(t[:,0],t[:,1]));c=abs(np.gradient(g1(h,2)))/5;print(n,'len',len(Q)*5);print([(i*5,round(1/c[i]),Q[i].round().tolist()) for i in range(3,len(c)-3) if c[i]>1/120 and c[i]==c[max(0,i-20):i+21].max()]);return Q
if __name__=='__main__':
    print('cen',cen[::10].round().tolist());print('enc',enc[::12].round().tolist());print('lin',lin[::14].round().tolist(),'pac',pac[::6].round().tolist())
    go('al',np.vstack([PIER,fit(cen,5),fit(enc,5),FERN,fit(lin,5),[(-25482,74054),(-25565,74098),(-25680,74140)],fit(pac,5)]));go('fb',LINK)
