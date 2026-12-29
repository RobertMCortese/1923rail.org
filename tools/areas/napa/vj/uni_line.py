"""Union Traction, Santa Cruz beach to Capitola in 1923: streets named by santacruztrains.com, corners read off the 1954 sheets, from Seabright on the railway drawn on the 1914 sheet."""
import sys;sys.path.insert(0,'/work/net')
from sar_line import make
import numpy as np
a2=lambda *p:[(-2200+1.1*x,-14300-1.1*y) for x,y in p];a1=lambda *p:[(-900+1.2*x,-14000-1.2*y) for x,y in p];a3=lambda *p:[(200+1.4*x,-15300-1.4*y) for x,y in p];a4=lambda *p:[(2600+1.4*x,-14500-1.4*y) for x,y in p];a6=lambda *p:[(4100+.6*x,-14550-.6*y) for x,y in p]
P=a2((1010,1262),(890,1284),(785,1300),(690,1318),(600,1362),(520,1402),(455,1434),(395,1441),(362,1428),(265,1330),(208,1272),(222,1222),(310,1128),(341,1075),(325,960),(310,880),(300,800),(265,650),(235,490),(224,424),(320,403),(480,374),(575,350),(700,306),(785,275),(850,222),(940,102),(1018,42))
# BEACH: along Beach Street the cars ran beside the Southern Pacific; 7.5 m on the inland side of the ride's own steam track
L_=np.load('/tmp/w/loop/line.npz')['S'];k_=(L_[:,0]>-1760)&(L_[:,0]<-1085)&(L_[:,1]<-15600);t_=np.gradient(L_,axis=0);t_/=np.linalg.norm(t_,axis=1)[:,None];B_=(L_+np.c_[-t_[:,1],t_[:,0]]*7.5)[k_][::-4];P=[tuple(q) for q in B_]+[q for q in P if q[0]<-1765 or q[1]>-15640]
P+=[(-836,-14175),(-716,-14092)]+a1((205,250),(260,440),(272,620),(292,803),(350,828),(434,842),(442,1000),(450,1140),(466,1385),(530,1384),(640,1385),(700,1400),(760,1424),(838,1462))
d1=lambda *p:[(-100+1.6*x,-14900-1.6*y) for x,y in p];d2=lambda *p:[(2600+1.4*x,-14500-1.4*y) for x,y in p]
# Twin Lakes to Capitola: the railway of the 1914 sheet, laid on the streets of the 1954 sheet (the 1914 one is drawn up to 45 m off here)
P+=d1((150,556),(220,596),(300,640),(400,698),(455,730),(503,728),(560,640),(622,538),(652,512),(690,521),(830,586),(920,611),(1000,626),(1120,640),(1230,622),(1290,600),(1350,576),(1400,547),(1460,533),(1540,538),(1620,546),(1687,550))
P+=d2((300,908),(560,906),(612,900),(650,880),(700,836),(800,740),(900,644),(1000,549),(1060,510),(1110,490))+[(x-9,z+57) for x,z in a6((345,905),(425,795),(500,690),(570,585),(612,524),(640,486),(715,424),(775,398),(868,348),(942,372),(925,470),(916,520))]
if __name__=='__main__':
    S,u=make(P,'uni')
    for nm,x,z in [('Beach',-1089,-15690),('Pacific foot',-1971,-15700),('Laurel',-1870,-15180),('Soquel Pacific',-1953,-14768),('River',-1700,-14730),('Cayuga',-716,-14092),('Seabright',-375,-15010),('SP xing',-360,-15368),('Atlantic',-340,-15660),('Woods',130,-15760),('Twin Lakes',690,-16050),('17th',1418,-15860),('Corcoran',2350,-15740),('41st',3500,-15760),('Capitola bridge',4530,-14810),('Hotel',4650,-14862)]:
        d=np.hypot(S[:,0]-x,S[:,1]-z);print(nm,int(u[d.argmin()]),round(d.min()))
