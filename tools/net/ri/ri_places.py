"""Parks, campuses and cemeteries of the East Bay in 1923 on the ride's grid: /tmp/w/net/ri/places.json. Corners from street crossings, or read off the survey of 1915."""
import json,numpy as np
from ri_route import cross,S
V=lambda *p:[[-27500+2.6*x,80600-2.6*y] for x,y in p]
def P(*c,m=9):
    q=np.array([cross(a,b,None if not r else r[0]) for a,b,*r in c]);o=q.mean(0);v=q-o;l=np.hypot(*v.T)[:,None];return (o+v*(l-m*1.4)/l).round(1).tolist()
G='Martin Luther King Jr Way'
D={'lakeside':V((1500,1015),(1550,1040),(1560,1080),(1640,1110),(1650,1140),(1765,1140),(1765,1155),(1660,1165),(1625,1210),(1590,1265),(1560,1260),(1530,1200),(1475,1130),(1480,1030))}
D['campus']=[[-24500+1.3*x,85800-1.3*y] for x,y in((280,612),(430,585),(1000,485),(1045,550),(1040,760),(900,830),(720,900),(560,928),(318,934))]
D['cemetery']=[[-23000+1.6*x,81700-1.6*y] for x,y in((478,852),(370,720),(590,560),(700,480),(780,370),(830,335),(900,335),(1080,475),(1400,735),(1130,825),(920,875),(700,900),(625,945))]
T=dict(idora=[('Telegraph Ave','56th St'),('Telegraph Ave','58th St'),('Shattuck Ave','58th St'),('Shattuck Ave','56th St')],
 defremery=[('Adeline St','18th St'),('Poplar St','18th St'),('Poplar St','16th St'),('Adeline St','16th St')],
 bushrod=[('Shattuck Ave','59th St'),('Shattuck Ave','61st St'),('Racine St','61st St'),('Racine St','59th St')],
 sanpablo=[('Park St','Russell St'),('Park St','Ward St'),('Mabel St','Ward St'),('Mabel St','Russell St')],
 liveoak=[('Shattuck Ave','Berryman St'),('Walnut St','Berryman St'),('Walnut St','Eunice St'),('Shattuck Ave','Eunice St')],
 mosswood=[('Broadway','W Macarthur Blvd'),('Webster St','W Macarthur Blvd'),('Webster St','37th St'),('Broadway','37th St')],
 lincoln=[('10th St','Jackson St'),('11th St','Jackson St'),('11th St','Alice St'),('10th St','Alice St')],
 lafayette=[('10th St','Jefferson St'),('11th St','Jefferson St'),('11th St','Martin Luther King Jr Way'),('10th St','Martin Luther King Jr Way')],
 jefferson=[('6th St','Jefferson St'),('7th St','Jefferson St'),('7th St',G),('6th St',G)])
if __name__=='__main__':
    for k,v in T.items():
        try:
            D[k]=P(*v);q=np.array(D[k]);print(k,q.min(0).round().tolist(),np.ptp(q,0).round().tolist())
        except Exception as e:print(k,'ERR',repr(e)[:120])
    json.dump(D,open('/tmp/w/net/ri/places.json','w'))
