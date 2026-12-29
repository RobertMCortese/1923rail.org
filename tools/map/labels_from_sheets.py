"""Names read off the real old sheets (Mt Hamilton 1897, Pleasanton 1906, Concord 1915), in reading-picture pixels, turned into lon and lat -> labels.json"""
import json
F={'h':((115,110,1518,1868),(-121.75,37.5,-121.5,37.25)),'p':((120,108,1520,1862),(-122,37.75,-121.75,37.5)),'c':((103,100,1513,1874),(-122.25,38,-122,37.75))}
def ll(s,x,y):
    (a,b,c,d),(w,n,e,q)=F[s];return [round(w+(x-a)/(c-a)*(e-w)-.00098,5),round(n-(y-b)/(d-b)*(n-q)-.0001,5)]
O=[]
def add(s,kind,name,*p,**k):O.append(dict(kind=kind,name=name,at=[ll(s,*q) for q in p],**k))
# land grants: roman capitals spread between two points
for s,n,a,b in [('h','CANADA DE PALA',(344,1460),(346,950)),('h','LOS HUECOS',(462,1528),(1315,1528)),
 ('p','SAN RAMON',(415,250),(800,250)),('p','SANTA RITA',(536,520),(1050,520)),('p','LAS POSITAS',(1385,445),(1385,165)),('p','VALLE DE SAN JOSE',(810,1000),(1412,1000)),('p','EX MISSION SAN JOSE',(170,1552),(712,1552)),('p','ARROYO',(172,1182),(270,1182)),('p','DE LA ALAMEDA',(140,1223),(326,1223)),
 ('c','SAN LORENZO',(874,1840),(1310,1840)),('c','LAGUNA DE LOS PALOS',(566,1090),(990,1090)),('c','COLORADOS',(672,1166),(888,1166)),('c','SAN RAMON',(1160,925),(1455,1290))]:add(s,'grant',n,a,b)
# ridges and valleys: block capitals along the feature
for s,n,*p in [('h','POVERTY RIDGE',(140,612),(205,690),(268,778)),('h','VALPE RIDGE',(668,305),(745,400),(790,510),(862,602)),('h','EYLAR MOUNTAIN',(1172,252),(1250,302),(1318,362)),('h','MASON RIDGE',(1020,490),(1100,478),(1178,474)),
 ('h','BURNT HILLS',(1174,830),(1298,752)),('h','PACKARD RIDGE',(682,766),(765,840),(812,912),(872,922),(900,860),(890,795)),('h','SEEBOY RIDGE',(996,1014),(1035,1100),(1080,1180)),('h','ISABEL VALLEY',(1240,1384),(1330,1440),(1430,1490)),('h','SAN FELIPE HILLS',(688,1474),(760,1540),(835,1615)),('h','PINE RIDGE',(1124,1552),(1175,1640),(1240,1785)),('h','HALLS VALLEY',(234,1155),(306,1262)),
 ('p','DIVIDE RIDGE',(150,195),(225,262),(280,410)),('p','AMADOR VALLEY',(500,292),(560,410),(640,560)),('p','LIVERMORE VALLEY',(896,612),(1100,572),(1300,550)),('p','PLEASANTON RIDGE',(528,730),(600,860),(670,985)),('p','SUNOL RIDGE',(455,838),(530,960),(620,1088)),('p','WALPERT RIDGE',(168,864),(280,945),(312,1092)),('p','SUNOL VALLEY',(765,1228),(820,1330),(890,1490)),('p','VALPE RIDGE',(1175,1518),(1270,1590),(1370,1700)),
 ('c','SAN LEANDRO HILLS',(622,1558),(735,1645),(855,1770)),('c','LAS TRAMPAS RIDGE',(1158,1300),(1260,1370),(1375,1470)),('c','Rocky Ridge',(1086,1360),(1148,1440)),('c','Moraga Valley',(662,1225),(735,1290),(805,1380))]:add(s,'ridge',n,*p)
for s,n,*p in [('p','Haywards Pass',(268,466),(368,466)),('p','Stonybrook Canyon',(394,915),(440,985),(460,1080)),('p','Sinbad Canyon',(542,858),(620,950),(700,1070)),('p','Vallecitos Valley',(935,1155),(1010,1115)),('p','La Costa Valley',(1072,1322),(1150,1258),(1270,1278)),('p','Wauhab Ridge',(1315,1455),(1435,1615)),('p','Doolan Canyon',(1024,190),(1108,318)),('p','Collier Canyon',(1172,160),(1190,300)),('p','Mission Pass',(642,1440),(690,1440)),
 ('h','San Felipe Valley',(510,1670),(520,1760)),('h','Horse Valley',(888,1678),(982,1702)),('h','Blackbird Valley',(1434,455),(1485,505)),('h','Ingram Flat',(1318,466),(1365,466))]:add(s,'small',n,*p)
# summits
for s,n,x,y in [('h','Mt Lewis',500,258),('h','Mt Day',402,572),('h','Black Mountain',402,684),('h','Rattlesnake Butte',770,858),('h','Copernicus Pk.',850,1186),('h','Mt Isabel',852,1346),('h','Sugarloaf Mt.',1180,1200),('h','Pyramid Rock',960,1480),('h','Round Mt.',1262,1600),('h','Masters Hill',205,1262),('h','Panochita Hill',450,1500),
 ('p','Maguire Peaks',1045,1522),('p','Mission Pk',812,1772),('c','Round Top',480,1180),('c','Redwood Peak',518,1402),('c','Las Trampas Peak',1190,1282)]:add(s,'summit',n,(x,y))
# towns and places: roman
for s,n,x,y,z in [('h','Mt Hamilton\nLick Observatory',726,1246,0),('h','Hotel',574,1362,0),('p','Livermore',1395,590,1),('p','Pleasanton',845,728,1),('p','Dublin',480,452,0),('p','Sunol',762,1192,1),('p','Verona',785,966,0),('p','Brightside',548,1165,0),('p','Farwell',425,1165,0),('p','Niles',283,1328,1),('p','Irvington',378,1612,1),('p','Mission San Jose',580,1634,1),('p','Remillard',950,660,0),('p','Merienda',352,1240,0),
 ('c','Moraga',780,1292,0),('c','Valle Vista',768,1374,0),('c','Pinehurst',700,1392,0),('c','Redwood Inn',576,1306,0),('c','Eastport',488,1240,0),('c','Danville',1500,1380,1),('c','Piedmont',185,1385,1),('c','Leona',505,1642,0),('c','Mills College',480,1684,0),('c','Fruitvale',255,1696,1),('c','Fitchburg',465,1815,0)]:add(s,'town',n,(x,y),big=z)
add('c','grant','OAKLAND',(386,1662),(492,1662))
# county names either side of the line
for s,a,b,p,q in [('h','ALAMEDA CO.','SANTA CLARA CO.',(478,240),(592,240)),('p','CONTRA COSTA CO.','ALAMEDA CO.',(290,350),(425,302)),('c','CONTRA COSTA CO.','ALAMEDA CO.',(1120,1535),(1265,1555))]:add(s,'county',a,p,q,below=b)
json.dump(O,open('labels.json','w'),indent=0);print(len(O))
