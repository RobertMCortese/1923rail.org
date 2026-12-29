"""Joins Niles by Livermore and Tracy to Stockton (WA to WI, metres from 2800000): python3 liv_add.py RIDE. Run once on a ride that has milpitas.js; the five files of each landscape and altamont.js must be there."""
import json,os,re,sys
R=sys.argv[1].rstrip('/')+'/';rd=lambda f:open(R+f).read()
def wr(f,s):open(R+f,'w').write(s)
def ed(f,a,b,n=1):
    s=rd(f);assert s.count(a)==n,(f,a[:60],s.count(a));wr(f,s.replace(a,b))
B=2800000.;KEYS=['W'+c for c in 'ABCDEFGHI']
A=json.loads(rd('loop.json'));assert not any(p.get('key') in KEYS for p in A['parts'])
SD={'Niles':-1,'Sunol':1,'Pleasanton':-1,'Livermore':1,'Altamont':1,'Midway':1,'Tracy':-1,'Banta':1,'Lathrop':-1,'French Camp':1,'Stockton':1}
sm={'Merienda','Farwell','Brightside','Bonita','Verona','Radum','Eliot','Trevarno','Ulmar','Cayley','Medal','Mossdale'}
NEW=[]
for K in KEYS:
    d=json.loads(rd(f'line{K}.json'));d['stations']=[[n,s] for n,s,*_ in d['stations']];wr(f'line{K}.json',json.dumps(d,separators=(',',':')))
    NEW.append(dict(key=K,base=B+d['s0'],len=(len(d['x'])-1)*5.,dx=d['dx'],dz=d['dz'],nx=d['nx'],nz=d['nz'],tunnels=d['tunnels'],stations=[[n,s_,SD.get(n,1),int(n in sm)] for n,s_ in d['stations']],pts=[[round(d['x'][i]+d['dx'],1),round(d['z'][i]+d['dz'],1)] for i in range(0,len(d['x']),6)],gap=30,size=[os.path.getsize(R+f+K+'.png') for f in('height','plants','far')]))
n=[p.get('key') for p in A['parts']].index('KC')+1;A['parts'][n:n]=NEW;k=[p.get('key') for p in A['parts']];assert k.index('WA')==k.index('KC')+1;wr('loop.json',json.dumps(A,separators=(',',':')));print('landscape',k.index('WA')+1,'to',k.index('WI')+1,'of',len(k))
s=rd('parts.js');i=s.index("inland({key:'KC'");j=s.index('\n',i)+1
T=lambda k,wet,crops,beast,tanks,pas,x='':" inland({key:'%s',%swet:%s,crops:{%s},beast:[%s],tanks:[%s],pass:[%s]}),\n"%(k,x,wet,crops,beast,','.join("'%s'"%q for q in tanks),','.join("'%s'"%q for q in pas))
s=s[:j]+" // Niles by Niles Canyon, Livermore, Altamont Pass and Tracy to Stockton, metres from 2800000 (altamont.js)\n"+"".join([
 T('WA','-.1',"apricot:.2,hay:.3,pasture:.5","'cow','horse'",['Niles','Sunol'],['Merienda','Brightside']),
 T('WB','-.2',"hay:.36,row:.2,pasture:.3,prune:.08,pear:.06","'cow','horse'",['Sunol','Pleasanton'],['Bonita','Verona']),
 T('WC','-.35',"hay:.4,row:.2,beets:.2,prune:.08,pasture:.12","'horse','cow'",['Pleasanton','Livermore'],['Radum']),
 T('WD','-.5',"hay:.62,pasture:.3,apricot:.08","'sheep','cow','horse'",['Livermore','Altamont'],['Trevarno']),
 T('WE','-.6',"hay:.4,pasture:.6","'sheep','cow'",['Altamont'],[],"tunnels:['the Altamont tunnel'],"),
 T('WF','-.6',"hay:.7,pasture:.2,row:.1","'sheep','horse','cow'",['Tracy'],['Medal']),
 T('WG','-.4',"hay:.4,row:.34,pasture:.26","'cow','horse'",['Tracy'],[]),
 T('WH','-.2',"hay:.34,row:.36,beets:.14,pasture:.16","'cow','horse'",['Lathrop'],['Mossdale']),
 T('WI','-.2',"row:.4,hay:.3,pasture:.18,prune:.06,apricot:.06","'cow','horse'",['Lathrop','Stockton'],[])])+s[j:]
i=s.index(" {id:'milpitas'");j=s.index('\n',i)+1
s=s[:j]+" (n=>({id:'altamont',name:'Niles to Livermore, Tracy and Stockton',by:'Southern Pacific',a:n,b:n+8,stop:34,at:28e5}))(PARTS.findIndex(p=>p.key==='WA')),\n"+s[j:];wr('parts.js',s)
ed('index.html','<script src="milpitas.js"></script>','<script src="milpitas.js"></script><script src="altamont.js"></script>')
ed('plan.js','milpitas:1,','milpitas:1,altamont:1,');ed('plan.js',"t.line==='milpitas'?'w':''","t.line==='milpitas'||t.line==='altamont'?'w':''")
ed('peninsula.js',"dig=w=>/^[PV]\\d/","dig=w=>/^([PV]\\d|WE$)/")
ed('map.js',"g>=27e5&&g<28e5?'mil'","g>=28e5&&g<29e5?'alt':g>=27e5&&g<28e5?'mil'");ed('map.js','mil:[','alt:[-2500,99500,68500,51000],mil:[')
ed('map.js','[[-3,-2,2,4],[0,-4,3,-1]]','[[-3,-2,2,4],[0,-4,3,-1],[3,4,4,6]]') # close-up map16 squares for Tracy, Lathrop and Stockton
ed('pace.js',"[2727900,15]","[2727900,15],"+','.join(f'[{int(B+a)},{v}]' for a,v in[(0,15),(1900,40),(7100,30),(8000,40),(19800,15),(20700,45),(29400,10),(30400,45),(38000,40),(45300,30),(47700,40),(55800,45),(67500,15),(69000,45),(80000,20),(80500,45),(85300,20),(86200,45),(99300,20),(100000,12)]))
N=[('Niles',1415),('Merienda',3665),('Farwell',5435),('Brightside',8335),('Sunol',11790),('Bonita',14285),('Verona',16120),('Pleasanton',20175),('Radum',22010),('Eliot',23620),('Livermore',29875),('Trevarno',32505),('Ulmar',35830),('Altamont',43020),('Cayley',50260),('Midway',55815),('Medal',65069),('Tracy',68295),('Banta',73435),('Mossdale',80430),('Lathrop',85645),('French Camp',92975),('Stockton',100415)]
s=rd('trains.js');a="milpitas:'San Jose 0,";assert s.count(a)==1
s=s.replace(a,"altamont:'"+','.join(f'{n} {(v-1415)/1609.344:.1f}' for n,v in N)+"',\n    "+a)
def tr(no,name,t,back=0,first=0,last='Stockton'):
    t={k.replace('_',' '):v for k,v in(q.split('=') for q in t.split())};q=[(n,t.get(n,'f')) for n,_ in N];L=[n for n,_ in N];q=q[:L.index(last)+1]
    if back:q=q[::-1]
    return f"{no}|{name}||altamont|"+','.join(n+' '+v for n,v in q)
E='Farwell={} Sunol={} Pleasanton={} Eliot={} Livermore={} Ulmar={} Altamont={} Cayley={} Midway={} Tracy={}'
X=[tr('32','Stockton Passenger','Niles=8:46as '+E.format('8:54af','9:00as','9:12as','9:16af','9:28as','9:38af','9:50as','10:00af','10:08af','10:20as')+' Banta=10:29af Lathrop=10:43as French_Camp=10:52af Stockton=11:03as'),
 tr('82','Stockton Passenger','Niles=9:55as '+E.format('9:59a','10:06af','10:15as','10:18a','10:25as','10:32a','10:39a','10:48a','10:56a','11:04as')+' Banta=11:17a Lathrop=11:31as French_Camp=11:39af Stockton=11:50as'),
 tr('38','Stockton Passenger','Niles=5:29ps '+E.format('5:38p','5:45ps','5:54ps','5:57p','6:04ps','6:12p','6:20p','6:28p','6:35p','6:50ps')+' Banta=6:59pf Lathrop=7:12ps French_Camp=7:21pf Stockton=7:32ps'),
 tr('80','Tracy Passenger','Niles=7:06ps '+E.format('7:10p','7:17pf','7:24pf','7:27p','7:34ps','7:40p','7:48p','8:00p','8:08p','8:20ps'),last='Tracy'),
 tr('24','Tracy Night Passenger','Niles=2:44as '+E.format('2:49a','2:58a','3:09a','3:13a','3:19as','3:28a','3:40a','3:50a','4:00a','4:15as'),last='Tracy'),
 tr('79','Oakland Passenger','Stockton=7:00as French_Camp=7:11af Lathrop=7:20as Banta=7:33af Tracy=7:43as Midway=7:53a Cayley=7:59a Altamont=8:07a Ulmar=8:14a Livermore=8:20as Eliot=8:26a Pleasanton=8:30as Sunol=8:40af Farwell=8:52a Niles=8:57as',1),
 tr('31','Oakland Passenger','Stockton=11:10as French_Camp=11:21af Lathrop=11:30as Banta=11:44af Tracy=11:55as Midway=12:07p Cayley=12:14p Altamont=12:24p Ulmar=12:31p Livermore=12:38ps Eliot=12:43p Pleasanton=12:49ps Sunol=12:59ps Farwell=1:06p Niles=1:15ps',1),
 tr('37','Oakland Passenger','Stockton=3:49ps French_Camp=4:00pf Lathrop=4:09ps Banta=4:23pf Tracy=4:33ps Midway=4:43pf Cayley=4:49p Altamont=4:58ps Ulmar=5:05pf Livermore=5:11ps Eliot=5:17pf Pleasanton=5:23ps Sunol=5:31ps Farwell=5:38pf Niles=5:45ps',1),
 tr('51','Oakland Passenger','Tracy=7:40ps Midway=7:50p Cayley=8:00p Altamont=8:10p Livermore=8:21pf Eliot=8:26p Pleasanton=8:30p Sunol=8:38p Farwell=8:45p Niles=8:50pf',1,last='Tracy')]
i=s.index("504|Niles Passenger||niles|");s=s[:i]+'\n'.join(X)+'\n'+s[i:];wr('trains.js',s);print('joined')
