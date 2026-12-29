"""How the loop is cut into landscapes, and where the stops are (metres from the Santa Cruz end of the mountain line)."""
G0=39620.96;LOOP=168100.96;SC=-190;LG=128542
# key, first and last metre of track, swap point at the end, stations [name, s, side or 0, kind]
P=[
 ('3',-900,14450,[['Santa Cruz',-190,0],['Casino',1000,0,'s'],['Seabright',2050,0,'s'],['Walti',2800,0,'s'],['Twin Lakes',3600,0,'s'],['Del Mar',5650,0,'s'],['Capitola',7640,1],['New Brighton',9250,0,'s'],['Aptos',12960,0]]),
 ('4',11500,34400,[['Aptos',12960,0],['Farley',14000,0,'s'],['Leonard',17350,0,'s'],['Manresa',18600,0,'s'],['Ellicott',22000,0,'s'],['Nuga',26750,0,'s'],['Watsonville',30350,0],['Watsonville Junction',32950,0]]),
 ('5',31500,47400,[['Watsonville Junction',32950,0],['Vega',37500,0,'s'],['Aromas',41950,0],['Logan',44150,0],['Chittenden',45950,0]]),
 ('6',44500,65600,[['Chittenden',45950,0],['Newria',48900,0,'s'],['Betabel',50700,0,'s'],['Sargent',53650,0],['Corporal',56000,0,'s'],['Miller',58150,0,'s'],['Carnadero',60150,0,'s'],['Gilroy',64050,1]]),
 ('7',62600,81500,[['Gilroy',64050,1],['Rucker',70050,1,'s'],['San Martin',73500,1],['Tennant',77800,1,'s'],['Morgan Hill',79950,-1]]),
 ('8',78500,93800,[['Morgan Hill',79950,-1],['Madrone',82850,-1],['Perrys',87600,-1,'s'],['South Coyote',90000,-1,'s'],['Coyote',92300,-1]]),
 ('9',90800,114300,[['Coyote',92300,-1],['Pomar',96700,-1,'s'],['Edenvale',101250,-1],['Hillsdale',104350,-1,'s'],['San Jose',112700,0]]),
 ('10',111200,129350,[['San Jose',112700,0],['College Park',113480,0,'s'],['West San Jose',114800,0],['Campbell',120700,1],['Vasona',124900,0],['Los Gatos',LG,0]])]
# the Peninsular Railway's line, metres from the electric depot on Market Street
P+=[('C1',0,12300,[['Market Street',30,0,'s'],['Delmas Avenue',1895,0,'s'],['Willow Glen',4335,0,'s'],['Meridian and Hamilton',6695,0,'s'],['Hamilton and Bascom',8385,0,'s'],['Campbell',10210,0,'s']]),
 ('C2',8300,20615,[['Hamilton and Bascom',8385,0,'s'],['Campbell',10210,0,'s'],['Camden Avenue',13130,0,'s'],['Shannon Road',18245,0,'s'],['Los Gatos',20560,0,'s']])]
# San Jose - Saratoga - Los Gatos, and the short branch up the canyon to Congress Springs
P+=[('S1',0,9700,[['Market Street',30,0,'s'],['Delmas Avenue',1895,0,'s'],["O'Connor Sanitarium",4150,0,'s'],['Meridian Road',5230,0,'s'],['Meridian Corners',8560,0,'s']]),
 ('S2',8000,18500,[['Meridian Corners',8560,0,'s'],['Gubserville',12215,0,'s'],['Congress Junction',14870,0,'s'],['Fruitvale',15730,0,'s'],['Saratoga',17840,0,'s']]),
 ('S3',17300,24465,[['Saratoga',17840,0,'s'],['Bonnie Brae',19000,0,'s'],['Cherry Avenue',19700,0,'s'],['Glen Una',20400,0,'s'],['Austin Corners',21560,0,'s'],['Los Gatos',24410,0,'s']]),
 ('G1',0,2020,[['Saratoga',60,0,'s'],['Congress Springs',1960,0,'s']])]
# the real tracks at San Jose: the main line by College Park to Santa Clara, and the Los Gatos line from College Park to West San Jose
P+=[('M1',0,5660,[['San Jose',945,0],['College Park',2700,0,'s'],['Santa Clara',4925,0]]),
 ('W1',0,4780,[['College Park',720,0,'s'],['West San Jose',3190,0]])]
# Union Traction, Santa Cruz: the beach to Capitola
P+=[('U1',0,10960,[['Casino',40,0,'s'],['Union Depot',1005,0,'s'],['Lower Plaza',1975,0,'s'],['Soquel and Cayuga',3410,0,'s'],['Seabright',4825,0,'s'],['Woods Lagoon',5400,0,'s'],['Twin Lakes',6235,0,'s'],['Del Mar',7220,0,'s'],['Opal',9340,0,'s'],['Capitola',10900,0,'s']])]
# Southern Pacific, Felton to Boulder Creek
P+=[('B1',0,11965,[['Felton',131,0],['Bonny Brae',1765,0,'s'],['Brackney',3135,0,'s'],['Glen Arbor',3845,0,'s'],['Newell Junction',5080,0,'s'],['Ben Lomond',6440,0],['Phillipshurst',8120,0,'s'],['Siesta',8500,0,'s'],['Fish Hatchery',8960,0,'s'],['Brookdale',9540,0],['Harris',10340,0,'s'],['Filbert',10745,0,'s'],['Boulder Creek',11780,0]])]
# Southern Pacific, Santa Cruz to Davenport
P+=[('D1',0,19700,[['Santa Cruz',200,0],['Orby',3350,0,'s'],['Wilder',6750,0,'s'],['Gordola',11250,0,'s'],['Majors',12420,0,'s'],['Davenport',18300,0]])]
# Southern Pacific, Gilroy to Hollister and Tres Pinos, by the mileposts of the 1923 timetable
P+=[('H1',0,16900,[['Gilroy',220,0],['Carnadero',4240,0,'s'],['Plantel',5500,0,'s'],['Sawyer',7415,0,'s'],['Fep',8795,0,'s'],['Hudner',15760,0,'s']]),
 ('H2',15000,33300,[['Hudner',15760,0,'s'],['Duri',21240,0,'s'],['Hollister',22985,0],['Agate',29190,0,'s'],['Tres Pinos',33000,0]])]
# San Jose Railroads and Peninsular Railway, San Jose to Alum Rock Park, second half of 1923
P+=[('T1',0,5300,[['First and Santa Clara',320,0,'s'],['Fourth and Santa Clara',645,0,'s'],['Tenth and Santa Clara',1325,0,'s'],['Seventeenth and Santa Clara',1985,0,'s'],['Twenty-fourth and Santa Clara',2680,0,'s'],['King Road',3880,0,'s']]),
 ('T2',3500,11500,[['King Road',3880,0,'s'],['McKee Road',4670,0,'s'],['Mabury Road',5905,0,'s'],['Berryessa Road',6740,0,'s'],['Capitol Avenue',8590,0,'s'],['White Road',10320,0,'s']]),
 ('T3',9900,14460,[['White Road',10320,0,'s'],['Penitencia Creek',11600,0,'s'],['Alum Rock Avenue',13130,0,'s'],['Alum Rock Park',14400,0]])]
# San Jose's other streetcar lines, 1923
import os
if os.environ.get('LINE') in('scl','ten','lin','han','dlm','cot','wil','sev','nag','glen'):
    import sjc_def;P+=sjc_def.parts()
# Santa Cruz's two other car lines
if os.environ.get('LINE') in('ocl','lav'):
    import scc_def;P+=scc_def.parts()
# Peninsular Railway, Meridian Corners to Cupertino, Los Altos and Palo Alto
P+=[('L1',0,9900,[['Meridian Corners (Palo Alto car)',320,0,'s'],['Lawrence Station Road',2590,0,'s'],['Cupertino',5880,0,'s'],['Monta Vista',7860,0,'s']]),
 ('L2',7200,17600,[['Monta Vista',7860,0,'s'],['Simla',9780,0,'s'],['Grant Road',11060,0,'s'],['Loyola',12330,0,'s'],['Springer Road',13290,0,'s'],['Los Altos',15850,0]]),
 ('L3',15000,25020,[['Los Altos',15850,0],['Alta Mesa',19070,0,'s'],['Neal',20450,0,'s'],['Mayfield Junction',21740,0,'s'],['Stanford Avenue',22690,0,'s'],['Palo Alto (San Jose car)',24960,0,'s']])]
SWAP={k:st[-1][1]+42 for k,a,b,st in P}
def load():
    import numpy as np;d=np.load('/tmp/w/loop/line.npz');return d['S'],d['s']
if __name__=='__main__':
    import numpy as np
    S,s=load()
    for k,a,b,st in P:
        m=(s>=a)&(s<=b);l,h=S[m].min(0)-1300,S[m].max(0)+1300;print(k,(l/1000).round(1),(h/1000).round(1),'cells',((h-l)/6).round(),round(np.prod((h-l)/6)/1e6,1),[(q[0],*np.round(S[np.searchsorted(s,q[1])]/1000,2).tolist()) for q in st])

P+=[('L4',0,7600,[['Monta Vista (Los Gatos car)',340,0,'s'],['Sunny Brae',1680,0,'s'],['Fremont (Los Gatos car)',2950,0,'s'],['Azule',4690,0,'s'],['Moreland',5560,0,'s'],['Congress Junction (Palo Alto car)',7480,0,'s']])]
# Southern Pacific, Watsonville Junction to Monterey, Pacific Grove and Lake Majella's Asilomar stop
P+=[('O1',0,21900,[['Watsonville Junction',920,0],['Lyda',6070,0,'s'],['Elkhorn',10235,0,'s'],['Del Monte Junction',18120,1],['Nashua',20940,0,'s']]),
 ('O2',20100,34000,[['Nashua',20940,0,'s'],['Neponset',23335,0,'s'],['Lapis',24865,0,'s'],['Bardin',25780,0,'s'],['Marina',28305,0,'s'],['Gigling',32810,0,'s']]),
 ('O3',31900,49425,[['Gigling',32810,0,'s'],['Workfield',33937,0,'s'],['Prattco',37110,0,'s'],['Seaside',38490,0,'s'],['Retreat',39710,0,'s'],['Del Monte',40890,-1],['Monterey',42370,-1],['Sard',42733,0,'s'],['Ord',43377,0,'s'],['Hoffman Avenue',44181,0,'s'],['Pacific Grove',46290,-1],['Asilomar',49065,0,'s']])]
# Monterey's streetcar
if os.environ.get('LINE')=='mtc':
    import mtc_def;P+=mtc_def.parts()
# Southern Pacific, San Jose by Milpitas and Irvington to Niles
P+=[('KA',0,13000,[['San Jose',730,-1],['Ruric',2015,0,'s'],['Wayne',6200,0,'s'],['Milpitas',10420,1]]),
 ('KB',9300,20900,[['Milpitas',10420,1],['Warm Springs',17465,1]]),
 ('KC',16300,29350,[['Warm Springs',17465,1],['Irvington',23095,1],['Overacker',26640,0,'s'],['Niles',28875,-1]])]

# Southern Pacific, Niles by Sunol, Pleasanton and Livermore
P+=[('WA',0,12900,[['Niles',1415,-1],['Merienda',3665,0,'s'],['Farwell',5435,0,'s'],['Brightside',8335,0,'s'],['Sunol',11790,1]]),
 ('WB',10600,21900,[['Sunol',11790,1],['Bonita',14285,0,'s'],['Verona',16120,0,'s'],['Pleasanton',20175,1]]),
 ('WC',18900,32000,[['Pleasanton',20175,1],['Radum',22010,0,'s'],['Eliot',23620,0,'s'],['Livermore',29875,1]])]

# on over the Altamont Pass to Tracy, Lathrop and Stockton (mileposts: Ulmar 50.6, Altamont 55.0, Cayley 59.5, Midway 63.1, Medal 68.7, Tracy 70.8)
P+=[('WD',28900,44300,[['Livermore',29875,1],['Trevarno',32505,0,'s'],['Ulmar',35830,0,'s'],['Altamont',43020,-1]]),
 ('WE',41900,57600,[['Altamont',43020,-1],['Cayley',50260,0,'s'],['Midway',55815,-1]]),
 ('WF',54900,69700,[['Midway',55815,-1],['Medal',65069,0,'s'],['Tracy',68295,1]]),
 ('WG',66900,74900,[['Tracy',68295,1],['Banta',73435,1]]),
 ('WH',72100,87100,[['Banta',73435,1],['Mossdale',80430,0,'s'],['Lathrop',85645,1]]),
 ('WI',84400,102455,[['Lathrop',85645,1],['French Camp',92975,1],['Stockton',100415,-1]])]
# Central California Traction: Stockton by Lodi Junction to Sacramento, and the branch into Lodi (metres 100000 on), mileage of the 1910s sheets
P+=[('CA',0,11900,[['Stockton (Traction car)',60,0,'s'],['Weber and Aurora (Traction car)',600,0,'s'],['Park and Aurora (Traction car)',1270,0,'s'],['Wilson Way (Traction car)',1960,0,'s'],['Car Shops',3240,0,'s'],['Foppiano',10150,0,'s']]),
 ('CB',9300,19400,[['Foppiano',10150,0,'s'],['Morada',11700,0,'s'],['Black Lands',13955,0,'s'],['Norton',16355,0,'s'],['Haight',17855,0,'s'],['Ampere',18755,0,'s']]),
 ('CC',18000,27700,[['Ampere',18755,0,'s'],['Kettleman',20455,0,'s'],['Lodi Junction',21580,0,'s'],['Roma',22950,0,'s'],['Dougherty',25305,0,'s'],['Youngstown',26900,0,'s']]),
 ('CD',26000,36800,[['Youngstown',26900,0,'s'],['Peltier',28505,0,'s'],['Kennefick',33360,0,'s']]),
 ('CE',32500,43800,[['Kennefick',33360,0,'s'],['Herald',40350,0,'s'],['Centralia',42965,0,'s']]),
 ('CF',42000,55000,[['Centralia',42965,0,'s'],['Walmort',49745,0,'s'],['Dillard',52540,0,'s'],['Wilton',54375,0,'s']]),
 ('CG',53500,62500,[['Wilton',54375,0,'s'],['Sheldon',57730,0,'s'],['Coffing',61430,0,'s']]),
 ('CH',60500,73900,[['Coffing',61430,0,'s'],['Pioneer',66840,0,'s'],['Polk',72990,0,'s']]),
 ('CI',72000,79500,[['Polk',72990,0,'s'],['Colonial Heights',76130,0,'s'],['State Fair Grounds',77785,0,'s'],['Second Avenue',78300,0,'s']]),
 ('CK',77400,84645,[['Second Avenue',78300,0,'s'],['Alhambra and Y',79985,0,'s'],['Twenty-first and X (Traction car)',81350,0,'s'],['Tenth and X (Traction car)',82720,0,'s'],['Eighth and R (Traction car)',83770,0,'s'],['Sacramento, Eighth and K',84580,0,'s']]),
 ('CJ',100000,103865,[['Lodi Junction (Lodi car)',100160,0,'s'],['Cherokee Lane',102090,0,'s'],['Lodi Avenue',103090,0,'s'],['Lodi, Sacramento and Pine',103500,0,'s'],['Lodi, Locust Street',103790,0,'s']])]

if os.environ.get('LINE')=='vj':   # Southern Pacific's shore line, Oakland to Port Costa, by the mileposts of the 1923 timetable
    BASE=3710000
    P=[('P6',0,8900,[['Sixteenth Street Station',335,-1],['Berkeley Depot',6115,-1]]),
     ('P7',7600,17300,[['Stege',12310,-1,'s'],['Richmond',15600,-1]]),
     ('P8',16500,26900,[['San Pablo',18185,-1],['Giant',21750,-1,'s'],['Sobrante',23350,-1,'s'],['Krieger',26070,-1,'s']]),
     ('P9',25600,34050,[['Krieger',26070,-1,'s'],['Pinole',28440,-1],['Hercules',29600,-1,'s'],['Rodeo',32300,-1],['Oleum',33800,-1,'s']]),
     ('P0',33000,42590,[['Oleum',33800,-1,'s'],['Tormey',35083,-1,'s'],['Selby',35640,-1,'s'],['Vallejo Junction',36531,-1],['Crockett',37860,-1],['Eckley',39910,-1,'s'],['Port Costa',41510,-1]])]
