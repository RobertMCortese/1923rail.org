"""Stops, landscapes and main streets of the San Jose city lines (keys J1..JB). Which line ran where: Thomas Bros. map of 1926 and Railroad Commission decision 27719 of 1935."""
import numpy as np,json,os
def p(a,b):
    from sjc_line import p as q;return q(a,b)
LN={k:np.load(f'/tmp/w/net/{k}/line.npz')['S'] for k in 'scl ten lin han dlm cot wil sev nag glen'.split() if os.path.exists(f'/tmp/w/net/{k}/line.npz')}
def at(k,xz):
    d=np.hypot(*(LN[k]-np.array(xz)).T);i=int(d.argmin())
    if d[i]>45:print('!! far',k,xz,round(d[i]))
    return i*5
F1=(9601,25647);SCM=(9478,25565);REED=(10195,24690);DEP=p(2462,1668)
SF1=(9720,25455)
ST={
'scl':[('Franklin and Madison',(4275,26875)),('Santa Clara Plaza',(4790,27090)),('University of Santa Clara',(5215,27160)),('Newhall Street',(6440,26334)),('College of the Pacific',p(1625,1795)),('Hester Avenue',p(1790,1985)),('Race Street',(7690,25112)),('Stockton Avenue',(8200,25140)),('River Street',(8985,25272)),('Market and Santa Clara',SCM),('First and Santa Clara',F1),('Fourth and Santa Clara',(9881,25816)),('Tenth and Santa Clara',(10460,26170)),('Seventeenth and Santa Clara',(11000,26560)),('Seventeenth and Julian',(10740,26998)),('Backesto Park',p(2870,1190)),('Seventeenth and Rosa',(9950,28290))],
'ten':[('Market and Santa Clara',SCM),('First and Santa Clara',F1),('Fourth and Santa Clara',(9881,25816)),('Tenth and Santa Clara',(10460,26170)),('Tenth and San Carlos',(10800,25620)),('Tenth and William',(11090,25130)),('Tenth and Margaret',(11330,24720)),('Tenth and Keyes',(11525,24390))],
'lin':[('Thirtieth and Santa Clara',(12370,27320)),('King Road',(12686,27508)),('Jackson Avenue',(13690,28130)),('Capitol Avenue',(14470,28640)),('White Road',(15060,28990)),('Toyon Avenue',(15330,29480)),('Linda Vista',(15580,30010))],
'han':[('The Alameda',p(1868,2091)),('Sequoia Avenue',p(1826,2119)),('Martin and Tillman',p(1773,2182)),('Park and Tillman',p(1884,2298))],
'dlm':[('Delmas and Willow',p(2496,2872)),('Delmas and Fuller',p(2503,2650)),('Delmas and William',p(2508,2425)),('Delmas and San Carlos',p(2425,2262)),('Delmas and Park',p(2393,2212)),('Market and San Fernando',p(2595,1997)),('Second and Santa Clara',(9700,25712)),('St. John and Third',(9680,25925)),('Sixth and St. James',(9890,26240)),('Eleventh and Julian',(10250,26690)),('Seventeenth and Julian',(10740,26998)),('Coyote Creek',(11010,27185))],
'cot':[('First and Rosa',p(2187,1190)),('First and Taylor',p(2300,1365)),('First and Empire',p(2368,1475)),('Southern Pacific Depot',DEP),('St. James Park',(9445,25885)),('First and Santa Clara',F1),('First and San Carlos',(9870,25210)),('First and Reed',REED),('First and Virginia',(10440,24330)),('First and Willow',(10649,24023)),('Cottage Grove',(11060,23515))],
'wil':[('Southern Pacific Depot',p(2475,1688)),('St. James Park',(9445,25885)),('First and Santa Clara',F1),('First and San Carlos',(9870,25210)),('First and Reed',REED),('First and Virginia',(10440,24330)),('First and Willow',(10640,23990)),('Willow and Almaden',p(2800,2665)),('Delmas and Willow',p(2490,2885)),('Bird and Willow',p(2410,2940)),('Lincoln and Willow',p(2255,3037)),('Lincoln and Minnesota',p(2360,3235))],
'sev':[('Southern Pacific Depot',p(2475,1688)),('St. James Park',(9445,25885)),('First and Santa Clara',F1),('First and San Carlos',(9870,25210)),('First and Reed',(10180,24705)),('Fourth and Reed',(10480,24830)),('Seventh and Reed',(10780,24975)),('Seventh and Margaret',(10960,24670)),('Seventh and Keyes',(11240,24205))],
'nag':[('Naglee Park',(11125,25955)),('Fifteenth and San Fernando',(10940,26205)),('Tenth and San Fernando',(10570,25985)),('State Normal School',(10150,25725)),('First and San Fernando',SF1),('Market and San Fernando',p(2595,1997)),('Delmas and Park',p(2393,2212)),('Sunol Street',p(2075,2303)),('Park and Tillman',p(1888,2308)),('Meridian and San Carlos',p(1826,2400)),('Burbank',p(1400,2405)),('Bascom Avenue',p(1222,2405))],
'glen':[('Southern Pacific Depot',(9172,26160)),('Market and Santa Clara',SCM),('Market and San Fernando',p(2595,1997)),('Delmas and Park',p(2393,2212)),('Bird and San Carlos',p(2258,2368)),('Bird and Home',p(2349,2560)),('Bird and Coe',p(2338,2752)),('Coe and Lincoln',p(2155,2858)),('Lincoln and Willow',p(2247,3035)),('Lincoln and Minnesota',p(2360,3235))]}
ID={'scl':('santaclara',1720000,'Santa Clara car'),'ten':('tenth',1731000,'Tenth Street car'),'lin':('lindavista',1735000,'Linda Vista car'),'han':('hanchett',1740000,'Hanchett Park car'),'dlm':('delmas',1742000,'Delmas and Julian car'),'cot':('cottage',1748000,'Cottage Grove car'),'wil':('willow',1753000,'First and Willow car'),'sev':('seventh',1759000,'Seventh and Reed car'),'nag':('naglee',1763000,'Naglee Park car'),'glen':('birdave',1770000,'Bird Avenue car')}
KEY={'scl':['J1','J2'],'ten':['J3'],'lin':['J4'],'han':['J5'],'dlm':['J6'],'cot':['J7'],'wil':['J8'],'sev':['J9'],'nag':['JA'],'glen':['JB']}
CUT={'scl':'Race Street'}
def suffix():
    old=[s[0] for q in json.load(open('/work/ride/loop.json'))['parts'] if not str(q.get('key','')).startswith('J') for s in q['stations']];cnt={}
    for k in ST:
        for n,_ in ST[k]:cnt[n]=cnt.get(n,0)+1
    return lambda k,n:n if cnt[n]==1 and n not in old else f"{n} ({ID[k][2]})"
def stations(k):f=suffix();return [(f(k,n),at(k,xz)) for n,xz in ST[k]]
def parts():
    P=[]
    for k in ST:
        s=stations(k);L=(len(LN[k])-1)*5
        if len(KEY[k])==1:P.append((KEY[k][0],0,L,[[n,u,0,'s'] for n,u in s]));continue
        c=[i for i,(n,_) in enumerate(s) if n.startswith(CUT[k])][0];P.append((KEY[k][0],0,min(L,s[c][1]+1400),[[n,u,0,'s'] for n,u in s[:c+1]]));P.append((KEY[k][1],s[c][1]-400,L,[[n,u,0,'s'] for n,u in s[c:]]))
    return P
LOF={q:k for k,v in KEY.items() for q in v}
if __name__=='__main__':
    for q in parts():print(q[0],q[1],q[2],[(a,b) for a,b,*_ in q[3]])
