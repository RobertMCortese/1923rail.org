"""How the Napa Valley Route is cut into landscapes, and its stops (metres from the Georgia Street wharf; a stop near a join stands in both)."""
ST=[('Vallejo',40),('Sonoma and Georgia',720),('Tennessee Street',1530),('Flosden',5710),('Collins',7910),('Napa Junction',9960),('Kelly',13100),('Suscol',16685),('State Hospital',20220),('Napa Shops',22400),('Napa',23520),('Third and Jefferson',24200),('Calistoga Avenue',25100),('Union',27645),('Oak Knoll',31655),('Trubody',33735),('Veterans Home',36700),('Yountville',37800),('Oakville',43300),('Rutherford',46325),('Zinfandel',49535),('Thomann',50420),('Crane',50915),('St. Helena',53120),('Krug',54700),('Bale',59465),('Larkmead',60555),('Maple',62025),('Dunaweal',63960),('Calistoga',66160)]
CUT=[('NV1',0,9000),('NV2',7500,18000),('NV3',16300,26900),('NV4',25200,35000),('NV5',33300,43000),('NV6',41300,51200),('NV7',49500,58800),('NV8',57100,66205)]
P=[(k,a,b,[[n,s,0,'s'] for n,s in ST if a<=s<=b]) for k,a,b in CUT]
STREETS=[(0,2240),(22480,26560),(37000,38700),(52300,53950),(66020,66205)]
if __name__=='__main__':
    for p in P:print(p)
