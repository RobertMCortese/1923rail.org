"""San Jose to Alum Rock Park in the second half of 1923: Santa Clara Street, Alum Rock Avenue, King Road, Berryessa Road (streets of the 1953 sheet), then the Peninsular Railway's own right of way: the straight strip that a later irrigation canal uses, and in the canyon the shelf that still shows in the 2020 lidar survey."""
import sys;sys.path.insert(0,'/work/net')
from sar_line import make
import numpy as np
P=[(9330,25478),(9424,25539),(9601,25647),(9881,25816),(10163,25988),(10533,26214),(11054,26535),(11400,26742),(11700,26920),(12000,27098),(12330,27296),(12686,27508),
 (12420,27850),(12210,28100),(11860,28540),(11440,29068),(11200,29480),(11018,29745),
 (11180,29930),(11560,30440),(11800,30745),(11965,30960),(12010,31005),(12100,31078),(12260,31190),(12645,31482),(13000,31578),(13450,31685),(13850,31772),(14300,31905),(14480,31968),(14570,32030),(14640,32095),(14700,32130),(14800,32185),(14900,32234),(14965,32268),(15035,32300),(15120,32314),(15190,32308),(15290,32300),(15345,32310),(15405,32348),(15440,32371),(15500,32346),(15600,32297),(15640,32282),(15700,32252),(15775,32212),(15830,32188),(15905,32146),(15950,32134),(16000,32132),(16100,32132),(16200,32141),(16300,32172),(16400,32201),(16480,32208),(16565,32216),(16615,32232),(16652,32262),(16676,32330),(16692,32388),(16703,32424),(16723,32457),(16752,32480),(16792,32489),(16900,32480),(17000,32466),(17100,32436),(17200,32430),(17300,32434),(17400,32438),(17500,32456),(17610,32462)]
# out of town the track lay beside the road, not in it: 11 m to the right of the middle of King Road and Berryessa Road (which side is a guess)
ROAD=[P[i] for i in range(11,22)]   # King Road from Alum Rock Avenue, Berryessa Road as far as the turn-off
def _side():
    K=np.array(P[11:18],float);B=np.array(P[17:22],float);o=lambda Q:Q+11*np.c_[np.gradient(Q[:,1]),-np.gradient(Q[:,0])]/np.hypot(np.gradient(Q[:,0]),np.gradient(Q[:,1]))[:,None]
    a,b=o(K),o(B);d1,d2=a[-1]-a[-2],b[1]-b[0];t=np.linalg.solve(np.c_[d1,-d2],b[0]-a[-1]);c=a[-1]+d1*t[0];return [P[11]]+[tuple(q) for q in a[1:-1]]+[tuple(c)]+[tuple(q) for q in b[1:]]
P=P[:11]+_side()+P[22:]
N=[('First Street',9490,25565),('Fourth and Santa Clara',9881,25816),('Tenth and Santa Clara',10370,26115),('Seventeenth and Santa Clara',10900,26440),('Coyote Creek',11060,26538),('Twenty-fourth',11410,26748),('WP crossing',11890,27033),('King Road',12686,27508),('McKee Road',12210,28100),('Mabury Road',11440,29068),('Penitencia Creek 1',11210,29470),('Berryessa Road',11018,29745),('Capitol',12260,31190),('White Road',13850,31772),('Toyon',14560,32020),('Horseshoe W',15240,32303),('Horseshoe E',15420,32358),('gully',15670,32267),('B3',15792,32204),('B4',15870,32166),('B5',16520,32212),('Depot',17580,32460)]
if __name__=='__main__':
    S,u=make(P,'sjs')
    for nm,x,z in N:
        d=np.hypot(S[:,0]-x,S[:,1]-z);print(nm,int(u[d.argmin()]),round(d.min()))
