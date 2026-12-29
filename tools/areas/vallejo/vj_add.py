"""Joins Oakland Sixteenth Street by Richmond to Port Costa (P6, P7, P8, P9, P0; metres from 3710000): python3 vj_add.py RIDE. Run once; the five files of each landscape, loop_vj.json and eastshore.js must be there."""
import json,os,re,sys
R=sys.argv[1].rstrip('/')+'/';rd=lambda f:open(R+f).read()
def wr(f,s):open(R+f,'w').write(s)
def ed(f,a,b,n=1):
    s=rd(f);assert s.count(a)==n,(f,a[:60],s.count(a));wr(f,s.replace(a,b))
B=3710000;KEYS=['P6','P7','P8','P9','P0'];A=json.loads(rd('loop.json'));assert not any(p.get('key') in KEYS for p in A['parts'])
NEW=json.loads(rd('loop_vj.json'));os.remove(R+'loop_vj.json');SIDE={}
for p in NEW:
    K=p['key'];d=json.loads(rd(f'line{K}.json'));d['stations']=[[q[0],q[1]] for q in p['stations']];wr(f'line{K}.json',json.dumps(d,separators=(',',':')));p['size']=[os.path.getsize(R+f+K+'.png') for f in('height','plants','far')]
bases=[p.get('base',-1) for p in A['parts']];k=[p.get('key') for p in A['parts']];n=k.index('RBG')+1;assert bases[n]>=4e6;A['parts'][n:n]=NEW;wr('loop.json',json.dumps(A,separators=(',',':')));print('landscape',n+1,'to',n+5,'of',len(A['parts']))
s=rd('parts.js');i=s.index("inland({key:'CA'") if "inland({key:'CA'" in s else -1
if i<0:raise SystemExit('where do the Traction landscapes start in parts.js?')
i=s.rindex('\n',0,i)+1
while s[s.rindex('\n',0,i-1)+1:i].strip().startswith('//'):i=s.rindex('\n',0,i-1)+1
T=lambda k,ln,wet,crops,beast,tanks,pas,x='':" inland({key:'%s',%ssea:.1,wet:%s,double:[0,%d],crops:{%s},beast:[%s],tanks:[%s],pass:[%s]}),\n"%(k,x,wet,ln,crops,beast,','.join("'%s'"%q for q in tanks),','.join("'%s'"%q for q in pas))
L={p['key']:int(p['len']) for p in NEW}
s=s[:i]+" // Oakland Sixteenth Street by Berkeley and Richmond along the bay to Port Costa, metres from 3710000 (eastshore.js)\n"+"".join([
 T('P6',L['P6'],'0',"hay:.3,row:.5,pasture:.2","'horse','cow'",['Sixteenth Street Station'],[]),
 T('P7',L['P7'],'.05',"hay:.4,row:.3,pasture:.3","'cow','horse'",['Richmond'],[]),
 T('P8',L['P8'],'.05',"hay:.45,row:.2,pasture:.35","'cow','horse'",['San Pablo'],['Krieger']),
 T('P9',L['P9'],'0',"hay:.5,row:.1,pasture:.4","'cow','horse'",['Pinole'],['Krieger']),
 T('P0',L['P0'],'0',"hay:.4,pasture:.6","'cow','sheep'",['Port Costa'],[],"tunnels:['Tunnel No. 1','Tunnel No. 2'],")])+s[i:]
i=s.index("{id:'traction'");i=s.rindex('\n',0,i)+1
s=s[:i]+" (n=>({id:'eastshore',name:'Oakland by Richmond to Vallejo Junction and Port Costa',by:'Southern Pacific',a:n,b:n+4,stop:34,at:371e4}))(PARTS.findIndex(p=>p.key==='P6')),\n"+s[i:];wr('parts.js',s)
s=rd('index.html');a='<script src="calls.js"></script>';assert s.count(a)==1;wr('index.html',s.replace(a,'<script src="eastshore.js"></script>'+a))
ed('plan.js','altamont:1,','altamont:1,eastshore:1,');ed('plan.js',"t.line==='altamont'?'w':''","t.line==='altamont'?'w':t.line==='eastshore'?'e':''")
BK='Berkeley Depot'
W=[[BK,'University and Third (Key University car)',3,.12],[BK,'Sixth and University (Key Dwight car)',5,.21],[BK,'Ninth and University',8,.4],['Richmond','Macdonald and 15th (Key Richmond car)',3,.11],['San Pablo','Church Lane and Market (Key East Richmond car)',19,.92]]
ed('plan.js','const WALK=[','const WALK=['+json.dumps(W,separators=(',',':'))[1:-1]+',')
ed('plan.js',"const SCENIC=[","const SCENIC=[['along the Carquinez Strait',['Vallejo Junction','Crockett','Port Costa']],")
ed('map.js',"g>=4e6?'cct'","g>=4e6?'cct':g>=371e4?'esh'");ed('map.js','const SHEETS={','const SHEETS={esh:[-40000,112000,26000,35500],')
s=rd('pace.js');i=s.index('[3703') if '[3703' in s else None
ed('crops.js',"['oakland',/^(I4|","['oakland',/^(P[67]|I4|");ed('crops.js',"['eden',/^(I[23]|RB3)$/]","['eden',/^(P8|I[23]|RB3)$/],['strait',/^P[90]$/]")
ed('crops.js',"    amador:{add:","    strait:{add:0,alf:0,row:{garden:.5,tomato:.3,potato:.2},garden:['tomato','cabbage','onion','corn','lettuce']},\n    amador:{add:")
import re as _r
P=[(0,20),(900,40),(5500,30),(6900,45),(14700,30),(16500,45),(24700,40),(28000,30),(28900,40),(29300,30),(30000,40),(32000,30),(32700,40),(33500,30),(36100,20),(36900,35),(37500,20),(38400,35),(40700,15)]
m=[(x.start(),float(x[1])) for x in _r.finditer(r'\[(\d{7}(?:\.\d+)?),\d+\]',s)];j=[a for a,v in m if v>=4e6]
E=','.join(f'[{B+a},{v}]' for a,v in P)+','
if j:s=s[:j[0]]+E+s[j[0]:]
else:raise SystemExit('pace.js: no place found')
wr('pace.js',s)
N=[('Sixteenth Street Station',335),(BK,6115),('Stege',12310),('Richmond',15600),('San Pablo',18185),('Giant',21750),('Sobrante',23350),('Krieger',26070),('Pinole',28440),('Hercules',29600),('Rodeo',32300),('Oleum',33800),('Tormey',35083),('Selby',35640),('Vallejo Junction',36531),('Crockett',37860),('Eckley',39910),('Port Costa',41510)]
# timetable names have no commas inside a stop: the lists are split on commas
NM={BK:BK.replace(',',' ~')}
SH=['Sixteenth Street Station',BK,'Richmond','San Pablo','Pinole','Rodeo','Vallejo Junction','Crockett','Port Costa']
MIN=['Stege','Giant','Sobrante','Hercules','Oleum','Tormey','Selby','Eckley']
E="""20|Pacific Limited||6.40ps 6.48ps 6.55p - 7.06p - 7.16p - 7.23ps
26|The Owl||6.33ps 6.41ps 6.48p - 6.59p - 7.08p - 7.17ps
12|The Shasta||6.55ps 7.05ps 7.15ps - 7.27p - 7.37p - 7.45ps
130|Martinez Passenger|*|5.54ps 6.02ps 6.10ps 6.13pf 6.23ps 6.27ps 6.33ps 6.36ps 6.43ps
48|El Dorado||5.32ps 5.39ps 5.48ps - 5.59p - 6.08p - 6.15ps
50|San Joaquin Valley Passenger||4.35ps 4.45ps 4.55ps - 5.05ps - 5.17p - 5.27ps
44|Santa Rosa Passenger|*|4.12ps 4.20ps 4.30ps - 4.43ps - 4.58ps 5.00ps 5.08ps
46|Sacramento Passenger||3.12ps 3.19ps 3.30ps 3.34ps 3.46ps 3.52p 4.04p - 4.15ps
22|St. Louis Express||1.38ps 1.48ps 1.58p - 2.11p - 2.22ps - 2.30ps
2|Overland Limited||11.38as 11.46as 11.55as - 12.07p - 12.17p - 12.25ps
8|Los Angeles Express||11.14as 11.21as 11.32as 11.35a 11.44a - 11.54as 11.57as 12.02ps
14|Portland Express||10.52as 11.00as 11.10as - 11.22a - 11.32a - 11.40as
84|Fresno Passenger||9.12as 9.19as 9.27as - 9.38a - 9.47a - 9.55as
42|Calistoga and Santa Rosa Passenger|*|8.35as 8.43as 8.51as 8.55af 9.06af - 9.20as 9.22as 9.27as
18|Sacramento Passenger||8.12as 8.19as 8.27as - 8.38a - 8.47a - 8.55as
122|Port Costa Passenger|*|7.11as 7.19as 7.28as - 7.43as s 7.55as 7.57as 8.05as
36|Stockton Passenger|123456*|6.38as 6.48as 7.00as 7.05as 7.18as s 7.35as 7.38as 7.50as
124|Bay Point Passenger|*|6.33as 6.41as 6.52as 6.56a 7.06as - 7.19as - 7.30as
28|Sacramento Passenger||6.30as 6.38a 6.47as 6.50a 7.00a - 7.10a - 7.20as
54|The Oregonian||12.55as 1.04as 1.14a - 1.27a - 1.39a - 1.50as
16|Sacramento Passenger||8.12ps 8.19ps 8.27p - 8.38p - 8.47p - 8.55ps
126|Martinez Passenger|7*|8.15ps 8.23ps 8.33ps - 8.45ps 8.49ps 8.59ps 9.02ps 9.10ps
4|Atlantic Express||9.02ps 9.10ps 9.20ps - 9.32p - 9.42p - 9.50ps
10|Fast Mail||9.53ps 10.02ps 10.12ps - 10.26p - 10.36p - 10.45ps
128|Port Costa Passenger|*|11.33ps 11.43pf 11.53ps - 12.12af - 12.23a 12.26as 12.35as"""
Wt="""5|Nevada Express||6.10as - 6.20a - 6.31a 6.41a 6.45as 6.57as 7.10as
87|Oil Fields Passenger||6.27as - 6.37a - 6.48a 6.58a 7.02as 7.13as 7.26as
13|San Francisco Passenger||6.40as - 6.48a - 6.58a 7.08a 7.12a 7.23as 7.36as
19|Pacific Limited||7.00as - 7.08a - 7.18a 7.28a 7.31a 7.41as 7.51as
123|Martinez Passenger|*|7.05as - 7.15as - 7.28as 7.38af 7.43as 7.52as 8.00as
25|The Owl||7.23as - 7.31a - 7.41a 7.51a 7.53a 8.03as 8.13as
53|The Oregonian||7.30as - 7.40a - 7.50a 8.00a 8.04a 8.14as 8.30as
81|Napa and Santa Rosa Passenger|*|8.30as 8.34as 8.49as - 9.00as 9.09a 9.14as 9.26as 9.36as
21|St. Louis Express||9.00as - 9.08a - 9.18a 9.28a 9.30a 9.40as 9.50as
11|The Shasta||9.57as - 10.05a - 10.15a 10.23a 10.26a 10.36as 10.46as
47|El Dorado||10.02as - 10.09a - 10.19a 10.29a 10.32a 10.42as 10.52as
45|San Francisco Passenger|*|10.07as 10.11as 10.17as - 10.31as 10.43af 10.48as 10.58as 11.10as
9|Fast Mail||10.55as - 11.01a - 11.09a 11.17a 11.20a 11.30as 11.42as
127|Port Costa Passenger|*|11.05as 11.09as 11.12as - 11.25as 11.36as 11.39as 11.50as 11.59as
109|Sunset Limited||12.30ps 12.34ps 12.40ps - 12.50p 1.00p 1.04ps 1.14ps 1.30ps
1|Overland Limited||12.42ps - 12.52p - 1.04p 1.15p 1.19p 1.31ps 1.46ps
29|San Francisco Passenger|*|2.20ps 2.24ps 2.28ps - 2.38ps 2.48p 2.51ps 3.01ps 3.10ps
15|California Express||4.15ps - 4.23p - 4.33p 4.42p 4.45p 4.58ps 5.10ps
43|Santa Rosa Passenger|*|4.25ps 4.29ps 4.45ps - 4.55ps 5.05ps 5.08ps 5.18ps 5.28ps
17|Sacramento Passenger||5.08ps 5.12p 5.16p - 5.24p 5.33p 5.35ps 5.46ps 5.55ps
125|Avon Passenger|7*|5.23ps 5.28ps 5.31ps - 5.41ps 5.51p 5.55ps 6.05ps 6.15ps
49|San Joaquin Valley Passenger||5.35ps - 5.43p - 5.53p 6.05p 6.08ps 6.19ps 6.30ps
23|San Francisco Passenger|*|5.55ps 6.00ps 6.05ps - 6.16ps 6.26pf 6.31ps 6.41ps 6.50ps
209|Sacramento Passenger||8.40ps - 8.50p - 8.58p 9.08p 9.11ps 9.21ps 9.31ps
35|Tracy Passenger|*|9.43ps 9.49ps 9.52pf - 10.02ps 10.14pf 10.19ps 10.30ps 10.38ps"""
def tr(row,back):
    no,name,day,t=row.split('|');loc='*' in day;day=day.replace('*','');H=SH[::-1] if back else SH
    if back:H=['Port Costa','Crockett','Vallejo Junction','Rodeo','Pinole','San Pablo','Richmond',BK,'Sixteenth Street Station']
    v=dict(zip(H,t.split()));assert len(t.split())==9,row;out=[]
    def mn(x):
        a=_r.match(r'(\d+)\.(\d+)([ap])',x);return (int(a[1])%12+(12 if a[3]=='p' else 0))*60+int(a[2])
    last=None
    for n,_ in(N[::-1] if back else N):
        x=v.get(n)
        if x and x!='-':
            if x!='s':
                m=mn(x)
                if last is not None:assert 0<(m-last)%1440<35,(row,n)
                last=m
            out.append((n,x.replace('.',':')))
        elif loc and(n in MIN or n in('San Pablo','Rodeo','Crockett')):out.append((n,'f'))
    return f"{no}|{name}|{day}|eastshore|"+','.join(n+' '+x for n,x in out)
rows=[tr(r,0) for r in E.split('\n')]+[tr(r,1) for r in Wt.split('\n')]
s=rd('trains.js');a="    altamont:'Niles 0.0,";assert s.count(a)==1
MI="    eastshore:'"+','.join(f'{n} {(v-335)/1609.344:.1f}' for n,v in N)+"', // Western Division timetable No. 185, August 19, 1923\n"
s=s.replace(a,MI+a);i=s.index('32|Stockton Passenger||altamont|');s=s[:i]+'\n'.join(rows)+'\n'+s[i:]
wr('trains.js',s);print('joined',len(rows),'trains')
