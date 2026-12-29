"""Joins the line Watsonville Junction to Pacific Grove (O1 to O3, metres from 1640000) into the ride, by key and by metres. Safe to run again: python3 mt_join.py RIDE"""
import json,os,re,sys
R=sys.argv[1].rstrip('/')+'/';rd=lambda f:open(R+f).read()
def wr(f,s):open(R+f,'w').write(s)
KEYS=('O1','O2','O3');BASE=1640000.
sm={'Lyda','Elkhorn','Nashua','Neponset','Lapis','Bardin','Marina','Gigling','Workfield','Prattco','Seaside','Retreat','Sard','Ord','Hoffman Avenue','Asilomar'};SD={'Watsonville Junction':1,'Del Monte Junction':1,'Del Monte':-1,'Monterey':-1,'Pacific Grove':-1}
M=json.load(open(R+'loop.json'));new=not any(p.get('key')=='O1' for p in M['parts']);old=len(M['parts'])
M['parts']=[q for q in M['parts'] if q.get('key') not in KEYS]
for key in KEYS:
    d=json.load(open(R+f'line{key}.json'));M['parts'].append(dict(key=key,base=BASE+d['s0'],len=(len(d['x'])-1)*5,dx=d['dx'],dz=d['dz'],nx=d['nx'],nz=d['nz'],tunnels=[],stations=[[n,s,SD.get(n,0),int(n in sm)] for n,s in d['stations']],pts=[[round(d['x'][i]+d['dx'],1),round(d['z'][i]+d['dz'],1)] for i in range(0,len(d['x']),6)],gap=30,size=[os.path.getsize(R+f+key+'.png') for f in('height','plants','far')]))
M['parts'].sort(key=lambda q:q['base']);wr('loop.json',json.dumps(M,separators=(',',':')));n=[p.get('key') for p in M['parts']].index('O1');n0=n
print('loop.json index',n,'parts',len(M['parts']))
if not new:raise SystemExit('already joined: only loop.json renewed')
s=rd('parts.js');L=s.split('\n');y=[i for i,l in enumerate(L) if l.startswith(" inland({key:'H2'")][0]
add=""" // Watsonville Junction by Castroville to Monterey, Pacific Grove and Asilomar, metres from 1640000 (monterey.js)
 inland({key:'O1',dig:1,wet:.15,crops:{row:.26,beets:.24,hay:.26,berries:.06,apple:.05,pasture:.13},beast:['cow','cow','horse'],tanks:['Watsonville Junction','Del Monte Junction'],pass:['Lyda','Elkhorn','Nashua']}),
 inland({key:'O2',dig:1,sea:.1,wet:-.1,crops:{row:.3,beets:.26,hay:.24,pasture:.2},beast:['cow','sheep','horse'],tanks:['Neponset'],pass:['Nashua','Neponset','Lapis','Bardin','Marina','Gigling']}),
 inland({key:'O3',dig:1,sea:.1,wet:.35,pines:1,crops:{hay:.4,row:.2,pasture:.4},beast:['cow','horse'],tanks:['Pacific Grove'],pass:['Gigling','Workfield','Prattco','Seaside','Retreat','Sard','Ord','Hoffman Avenue','Asilomar'],
  age(x,z){const n=noise(x/170+3,z/170+9);return[.78+n*.3,.03]}}),"""
L[y+1:y+1]=add.split('\n');s='\n'.join(L)
k=s.index('const LINES=[');e=k+re.search(r'[})]\];',s[k:]).end();t=s[k:e]
f=lambda a:int(a)+(3 if int(a)>=n0 else 0)
t=re.sub(r"\ba:(\d+),b:(\d+)",lambda v:'a:%d,b:%d'%(f(v[1]),f(v[2])),t)
t=re.sub(r"(\['\w+','[^']*',)(\d+),(\d+),(\d)",lambda v:v[1]+'%d,%d,%s'%(f(v[2]),f(v[3]),v[4]),t)
line="{id:'monterey',name:'Watsonville Junction to Monterey and Pacific Grove',by:'Southern Pacific',a:%d,b:%d,stop:34,at:164e4},"%(n0,n0+2)
i=t.index("{id:'alumrock'");t=t[:i]+line+'\n '+t[i:];wr('parts.js',s[:k]+t+s[e:])
g=json.loads(rd('signs.json'));wr('signs.json',json.dumps({(str(f(q)) if q.isdigit() else q):v for q,v in g.items()},separators=(',',':')))
s=rd('index.html');a='<script src="hollister.js"></script>';assert s.count(a)==1;wr('index.html',s.replace(a,a+'<script src="monterey.js"></script>'))
s=rd('plan.js');assert 'hollister:1' in s;wr('plan.js',s.replace('hollister:1','hollister:1,monterey:1',1))
s=rd('map.js');s=s.replace("sj:[2500,36500,19000,20000]","sj:[2500,36500,19000,20000],mty:[4200,-20500,25000,38500]").replace("g>=16e5&&g<17e5?'hol'","g>=16e5&&g<164e4?'hol':g>=164e4&&g<17e5?'mty'");assert "'mty'" in s and 'mty:[' in s;wr('map.js',s)
s=rd('pace.js');assert s.count(',[1700000,12]')==1;wr('pace.js',s.replace(',[1700000,12]',',[1640000,15],[1641700,45],[1657300,20],[1658800,30],[1681900,20],[1682700,25],[1686000,15],[1700000,12]'))   # timetable 116, page 20
s=rd('trains.js');a="Agate 98.7,Tres Pinos 101.1'};";assert s.count(a)==1
s=s.replace(a,"Agate 98.7,Tres Pinos 101.1',\n    monterey:'Watsonville Junction 100.4,Lyda 103.6,Elkhorn 105.6,Del Monte Junction 110.4,Nashua 112.4,Neponset 113.9,Lapis 114.8,Bardin 115.4,Marina 117.3,Gigling 119.7,Workfield 120.4,Prattco 122.1,Seaside 123.3,Retreat 124.3,Del Monte 124.9,Monterey 125.7,Sard 126,Ord 126.4,Hoffman Avenue 126.9,Pacific Grove 128.3,Asilomar 129.9'};")
s=s.replace("pages 2 to 7, 15, 16 and 17","pages 2 to 9, 13, 15, 16 and 17")
W,E_,J,N,P,L,B,A,G,K,T,S,D,Y,Z,H,C='Watsonville Junction','Elkhorn','Del Monte Junction','Nashua','Neponset','Lapis','Bardin','Marina','Gigling','Workfield','Prattco','Seaside','Del Monte','Monterey','Sard','Hoffman Avenue','Pacific Grove'
def tr(no,name,*S_):return f"{no}|{name}||monterey|"+','.join(a+' '+b for a,b in S_)
X=[tr('28','Del Monte Express',(W,'4:55ps'),(E_,'5:05pf'),(J,'5:15ps'),(N,'5:20pf'),(P,'5:23p'),(B,'5:27p'),(G,'5:36p'),(S,'5:43p'),(D,'5:50ps'),(Y,'5:58ps'),(C,'6:10ps')),
tr('84','Scenic Local',(W,'12:50ps'),(E_,'1:00pf'),(J,'1:10ps'),(N,'1:15pf'),(P,'1:20pf'),(L,'f'),(B,'1:25pf'),(A,'f'),(G,'1:34pf'),(T,'f'),(S,'1:41pf'),(D,'1:45ps'),(Y,'1:48ps'),(H,'f'),(C,'2:00ps')),
tr('27','Del Monte Express',(C,'7:55as'),(Z,'s'),(Y,'8:15as'),(D,'8:23as'),(S,'8:28a'),(G,'8:35a'),(B,'8:44a'),(P,'8:47a'),(N,'8:50af'),(J,'8:55as'),(E_,'9:05a'),(W,'9:17as')),
tr('85','San Francisco Passenger',(C,'3:30ps'),(H,'f'),(Z,'s'),(Y,'3:40ps'),(D,'3:43ps'),(S,'3:47pf'),(T,'f'),(G,'3:54pf'),(A,'f'),(B,'4:03pf'),(L,'f'),(P,'4:07pf'),(N,'4:11pf'),(J,'4:15ps'),(E_,'4:25pf'),('Lyda','f'),(W,'4:35ps'))]
for no,t_ in((140,'7:25a 7:30a 7:35a 7:40a 7:49a 7:56a 8:00a 8:15a 8:25a'),(144,'11:15a 11:20a 11:25a 11:30a 11:39a 11:46a 11:50a 11:53a 12:03p'),(146,'7:20p 7:25p 7:30p 7:35p 7:44p 7:51p 7:55p 7:58p 8:10p'),(148,'8:05p 8:10p 8:15p 8:20p 8:29p 8:36p 8:40p 8:43p 8:55p')):
    q=t_.split();a=dict(zip((J,N,P,B,G,S,D,Y,C),q));k=[(J,a[J]+'s'),(N,a[N]+'f'),(P,a[P]+'f'),(L,'f'),(B,a[B]+'f'),(A,'f'),(G,a[G]+'f'),(K,'f'),(T,'f'),(S,a[S]+'f'),(D,a[D]+'s'),(Y,a[Y]+'s')]+([(Z,'s')] if no==140 else [])+([(H,'f')] if no!=144 else [])+[(C,a[C]+'s')]
    X.append(tr(no,'Pacific Grove Passenger',*k))
for no,t_ in((141,'6:25a 6:34a 6:37a 6:41a 6:48a 6:57a 7:01a 7:05a 7:10a'),(143,'9:50a 10:00a 10:05a 10:09a 10:16a 10:25a 10:29a 10:34a 10:40a'),(147,'2:30p 2:39p 2:42p 2:46p 2:53p 3:02p 3:06p 3:11p 3:15p'),(149,'6:15p 6:25p 6:29p 6:33p 6:40p 6:49p 6:54p 6:59p 7:05p')):
    a=dict(zip((C,Y,D,S,G,B,P,N,J),t_.split()));X.append(tr(no,'Del Monte Junction Passenger',(C,a[C]+'s'),(H,'f'),(Y,a[Y]+'s'),(D,a[D]+'s'),(S,a[S]+'f'),(T,'f'),(K,'f'),(G,a[G]+'f'),(A,'f'),(B,a[B]+'f'),(L,'f'),(P,a[P]+'f'),(N,a[N]+'f'),(J,a[J]+'s')))
for no,nm,d,a,b,c in((24,'San Luis Obispo Passenger',1,'12:55ps','1:05pf','1:15ps'),(78,'Shore Line Limited',1,'10:50as','11:00a','11:10as'),(102,'Sunset Limited',1,'7:45ps','7:55p','8:05ps'),(76,'The Lark',1,'10:40p','10:49p','10:56p'),(74,'The Padre',1,'10:54p','11:03p','11:10p'),(110,'Sunset Express',1,'11:30ps','11:39p','11:56ps'),(17,'Seashore Express',0,'4:57as','5:05a','5:15as'),(75,'The Lark',0,'6:25a','6:33a','6:42as'),(73,'The Padre',0,'6:31a','6:40a','6:49as'),(101,'Sunset Limited',0,'7:22as','7:31a','7:40as'),(23,'San Francisco Passenger',0,'10:45as','11:00af','11:10as'),(77,'Shore Line Limited',0,'7:20ps','7:30p','7:45ps')):X.append(tr(no,nm,*zip((W,E_,J) if d else (J,E_,W),(a,b,c))))
i=s.index("`;",s.index("205|Gilroy Mixed"));s=s[:i]+'\n'+'\n'.join(X)+s[i:];wr('trains.js',s)
print('joined; lines from',n0,'moved by 3')
