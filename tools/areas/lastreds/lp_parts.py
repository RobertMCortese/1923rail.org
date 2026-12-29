"""How the Peninsula line is cut into landscapes, and its stops. Metres from the same zero as the San Jose stretch (945 m before the San Jose depot); the ride adds 500000."""
G0=5e5
P=[('P1',3425,20000,[['Santa Clara',4925,-1],['Lawrence',10800,-1,'s'],['Sunnyvale',13940,-1],['Mountain View',18310,-1]]),
 ('P2',16800,37150,[['Mountain View',18310,-1],['Castro',20400,-1,'s'],['Mayfield',25300,-1],['Palo Alto',27940,-1],['Menlo Park',29890,-1],['Atherton',31655,-1,'s'],['Redwood City',35510,-1]]),
 ('P3',34000,51750,[['Redwood City',35510,-1],['San Carlos',38980,-1],['Belmont',41000,-1],['Beresford',43860,-1,'s'],['San Mateo',47690,-1],['Burlingame',50110,-1]]),
 ('P4',48600,63100,[['Burlingame',50110,-1],['Broadway',51910,-1,'s'],['Millbrae',54420,-1],['Lomita Park',56850,-1,'s'],['San Bruno',58580,-1],['South San Francisco',61490,-1]]),
 ('P5',59980,76280,[['South San Francisco',61490,-1],['Visitacion',65960,-1,'s'],['Bayshore',68060,-1],['23rd Street',73290,-1,'s'],['San Francisco',76130,-1]])]
# the lines through Fremont: LINE=fre from the same zero as the Peninsula line; LINE=nil from 1500 m west of the Newark depot
BASE={'pen':5e5,'fre':7e5,'nil':8e5,'hay':8e5}
FRE=[('F1',3425,20300,[['Santa Clara',4925,-1],['Agnew',9914,-1],['Alviso',14098,-1],['Drawbridge',18283,-1]]),
 ('F2',16700,37900,[['Drawbridge',18283,-1],['Mallard',19891,-1,'s'],['Albrae',22144,-1],['Mowry',24236,-1,'s'],['Newark',27930,-1],['Arden',31317,-1],['Hall',35000,-1,'s'],['Alvarado',36260,-1]]),
 ('N1',0,12400,[['Newark',1500,1],['Mattos',4397,-1,'s'],['Centerville',6167,-1],['Niles',10850,-1]])]
import os
if os.environ.get('LINE') in('fre','nil'):P=FRE;G0=BASE[os.environ['LINE']]

import json as _j
for _k,_l,_b in(('K1','cal',9e5),('K2','ojh',11e5),('K3','pm',111e4)):
    try:P=P+[(_k,0,99999,[[n,s,1] for n,s in _j.load(open(f'/tmp/w/net/{_l}/stops.json'))])];BASE[_l]=_b
    except FileNotFoundError:pass
try:
    _S=[[n,s,1] for n,s in _j.load(open('/tmp/w/net/car/stops.json'))];BASE['car']=13e5
    P=P+[('Q1',0,5500,_S[:8]),('Q2',4200,99999,_S[7:])]
except FileNotFoundError:pass

try:
    _R=[[n,s,1] for n,s in _j.load(open('/tmp/w/net/smt/stops.json'))];BASE['smt']=15e5;_f=lambda a,b:[q for q in _R if a+20<q[1]<b-20]
    P=P+[(k,a,b,_f(a,b)) for k,a,b in(('R1',0,5900),('R2',4700,11800),('R3',10300,20500),('R4',19500,28300),('R5',26300,99999))]
except FileNotFoundError:pass

try:
    _Y=[[n,s,1] for n,s in _j.load(open('/tmp/w/net/ssf/stops.json'))];BASE['ssf']=18e5;P=P+[('Y1',0,99999,_Y)]
except FileNotFoundError:pass

try:
    _Z=_j.load(open('/tmp/w/net/pal/stops.json'));BASE['pal']=19e5;P=P+[('Z1',0,99999,[[n,s,1] for n,s in _Z['a']]),('Z2',0,99999,[[n,s,1] for n,s in _Z['b']])]
except FileNotFoundError:pass

try:
    _V=[[n,s,1] for n,s in _j.load(open('/tmp/w/net/kin/stops.json'))];BASE['kin']=192e4;_f=lambda a,b:[q for q in _V if a+20<=q[1]<=b-20]
    P=P+[(k,a,b,_f(a,b)) for k,a,b in(('V1',0,5300),('V2',5150,8500),('V3',8350,99999))]
except FileNotFoundError:pass

try:
    BASE['tar']=194e4;P=P+[('X1',0,99999,[[n,s,1] for n,s in _j.load(open('/tmp/w/net/tar/stops.json'))])]
except FileNotFoundError:pass

try:
    BASE['jch']=195e4;P=P+[('X2',0,99999,[[n,s,1] for n,s in _j.load(open('/tmp/w/net/jch/stops.json'))])]
except FileNotFoundError:pass

try:
    _E=[[n,s,1] for n,s in _j.load(open('/tmp/w/net/uni/stops.json'))];BASE['uni']=196e4;_f=lambda a,b:[q for q in _E if a+20<=q[1]<=b-20]
    P=P+[(k,a,b,_f(a,b)) for k,a,b in(('E1',0,3320),('E2',2230,99999))]
except FileNotFoundError:pass

try:
    _F=[[n,s,1] for n,s in _j.load(open('/tmp/w/net/fst/stops.json'))];BASE['fst']=197e4;_f=lambda a,b:[q for q in _F if a+20<=q[1]<=b-20]
    P=P+[(k,a,b,_f(a,b)) for k,a,b in(('Y2',0,3010),('Y3',1950,99999))]
except FileNotFoundError:pass

try:
    _H=[[n,s,1] for n,s in _j.load(open('/tmp/w/net/pot/stops.json'))];BASE['pot']=1975e3;_f=lambda a,b:[q for q in _H if a+20<=q[1]<=b-20]
    P=P+[(k,a,b,_f(a,b)) for k,a,b in(('X3',0,4300),('X4',3400,99999))]
except FileNotFoundError:pass

for _k,_l,_b in(('X5','dvn',1987325.),('X6','cal2',1895765.),('X7','ten',1998520.)):   # D, C and A past the corner where they leave Geary Street
    try:P=P+[(_k,0,99999,[[n,s,1] for n,s in _j.load(open(f'/tmp/w/net/{_l}/stops.json'))])];BASE[_l]=_b
    except FileNotFoundError:pass
if os.environ.get('LINE')=='hay':P=[('I1',11300,27700,[['Decoto',15330,-1],['Halvern',19420,-1,'s'],['Hayward',25530,-1]])];G0=8e5
if os.environ.get('LINE')=='hwd':
    _K=[[n,s,1] for n,s in _j.load(open('/tmp/w/net/hwd/stops.json'))];BASE['hwd']=3e6;_f=lambda a,b:[q for q in _K if a+20<=q[1]<=b-20]
    P=[(k,a,b,_f(a,b)) for k,a,b in(('I2',0,8700),('I3',8500,16300),('I4',16000,99999))]

if os.environ.get('LINE')=='rb':
    _K=[[n,s,1] for n,s in _j.load(open('/tmp/w/net/rb/stops.json'))];BASE['rb']=3030000.;_f=lambda a,b:[q for q in _K if a+20<=q[1]<=b-20]
    P=[(k,a,b,_f(a,b)) for k,a,b in(('RB1',0,6900),('RB2',6700,13300),('RB3',13100,99999))]

if os.environ.get('LINE') in('al','fb'):
    _K=[[n,s,1] for n,s in _j.load(open('/tmp/w/net/'+os.environ['LINE']+'/stops.json'))];BASE['al']=3050000.;BASE['fb']=3070000.;_f=lambda a,b:[q for q in _K if a+20<=q[1]<=b-20]
    P=[(k,a,b,_f(a,b)) for k,a,b in((('RB4',0,6450),('RB5',6250,12350),('RB6',12150,99999)) if os.environ['LINE']=='al' else (('RB7',0,99999),))]

_X='be'
if os.environ.get('LINE') in('sh','ca','ni','el'):
    _l=os.environ['LINE'];_K=[[n,s,1] for n,s in _j.load(open('/tmp/w/net/'+_l+'/stops.json'))];BASE.update(sh=3075000.,ca=3500000.,ni=3515000.,el=3530000.);_f=lambda a,b:[q for q in _K if a+20<=q[1]<=b-20]
    P=[(k,a,b,_f(a,b)) for k,a,b in dict(sh=[('RB8',1350,7150),('RB9',6950,11200),('RBA',11000,99999)],ca=[('RBB',6750,99999)],ni=[('RBC',5350,9700),('RBD',9500,99999)],el=[('RBE',7950,99999)])[_l]]

if os.environ.get('LINE','').startswith('ky'):   # Key System trains
    _l=os.environ['LINE'];_K=[[n,s,1] for n,s in _j.load(open('/tmp/w/net/'+_l+'/stops.json'))];BASE.update(kybe=3550000.,kynb=3565000.,kycl=3580000.,kypi=3595000.,kygl=3610000.,kytw=3625000.);_f=lambda a,b:[q for q in _K if a+20<=q[1]<=b-20]
    P=[(k,a,b,_f(a,b)) for k,a,b in dict(kybe=[('KY1',0,3500),('KY2',3300,7200),('KY3',6950,99999)],kynb=[('KY4',6900,99999)],kycl=[('KY5',6900,99999)],kypi=[('KY6',6150,99999)],kygl=[('KY7',5050,9000),('KY8',8800,99999)],kytw=[('KY9',6600,99999)])[_l]]

if os.environ.get('LINE','') in('acsc','acsj','acpk','acdk'):   # Alameda's own streetcars and the Southern Pacific's Dinky
    _l=os.environ['LINE'];_K=[[n,s,1] for n,s in _j.load(open('/tmp/w/net/'+_l+'/stops.json'))];BASE.update(acsc=3640000.,acsj=3650000.,acpk=3660000.,acdk=3670000.);_f=lambda a,b:[q for q in _K if a+20<=q[1]<=b-1]
    P=[(k,a,b,_f(a,b)) for k,a,b in dict(acsc=[('AL1',0,3900),('AL2',3700,99999)],acsj=[('AL3',0,99999)],acpk=[('AL4',0,99999)],acdk=[('AL5',0,99999)])[_l]]


if os.environ.get('LINE','') in('e18','eal'):   # the Southern Pacific's last two red lines
    _l=os.environ['LINE'];_K=[[n,s,1] for n,s in _j.load(open('/tmp/w/net/'+_l+'/stops.json'))];BASE.update(e18=3692859.42,eal=3702603.19)
    P=[(dict(e18='RBF',eal='RBG')[_l],0,99999,_K)]
