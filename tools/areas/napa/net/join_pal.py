"""Adds the Palo Alto and Stanford town cars (landscapes Z1 and Z2) to the ride. usage: join_pal.py LIVE_FOLDER TEST_FOLDER. The live folder is only read; version 25 or later.
In TEST_FOLDER: paloalto.js of this folder, and the line, town, height, plants and far files of Z1 and Z2."""
import json,sys,os,re
M,R=[a.rstrip('/')+'/' for a in sys.argv[1:3]];H=os.path.dirname(os.path.abspath(__file__))+'/'
rd=lambda f:open(f).read()
W_=set()
def put(f,*ab):
    s=rd((R if f in W_ else M)+f);W_.add(f)
    for a,b in ab:
        assert s.count(a)==1,(f,s.count(a),a[:70]);s=s.replace(a,b)
    open(R+f,'w').write(s)
m=json.load(open(M+'loop.json'));assert not any(p.get('key')=='Z1' for p in m['parts']);P=json.load(open(H+'loop_pal.json'));T=json.load(open(H+'marks_pal.json'))
WHAT=[('Z1',19e5,'paloalto','Palo Alto: University Avenue to Stanford','STANFORD',"[[0,%d],[%d,%d]]"%(T['crossA']-25,T['crossA']+25,T['galA']),"main:{a:905,b:1655,half:8.6,walk:1655,rows:[[905,1655,.92]]}"),
 ('Z2',191e4,'paloaltob','Palo Alto: Waverley Street to Stanford','STANFORD',"[[0,%d],[%d,%d]]"%(T['crossB']-25,T['crossB']+25,T['galB']),"main:{a:%d,b:3055,half:8.6,walk:3055,rows:[[%d,3055,.92]]}"%(T['turn']+35,T['turn']+35))]
s=rd(M+'parts.js')
for q,(key,AT,lid,name,dest,streets,main) in zip(P,WHAT):
    B=[p['base'] for p in m['parts']];n=sum(v<AT for v in B);assert all(v<AT for v in B[:n]) and q['key']==key   # landscapes stand in the order of their metres
    nx=m['parts'][n]['key'] if n<len(B) else None;m['parts'][n:n]=[q];print('landscape',n,'before',nx)
    new=(" // the Peninsular Railway's town cars in Palo Alto, metres from 1900000 (paloalto.js)\n" if key=='Z1' else '')+" inland({key:'%s',electric:1,birney:'pal',%s,wet:0,streets:%s,crops:{hay:.5,pasture:.35,apricot:.15},beast:['cow','horse']})"%(key,main,streets)
    if nx:
        i=s.index("\n inland({key:'%s'"%nx)
        while s[s.rindex('\n',0,i)+1:i].strip().startswith('//'):i=s.rindex('\n',0,i)
        s=s[:i+1]+new+",\n"+s[i+1:]
    else:
        k=s.index('const LINES=[');i=s.rindex('}))}',0,k);s=s[:i]+"}),\n"+new+")}"+s[i+4:]
    k=s.index('const LINES=[');e=s.index('}];',k)+3;t=s[k:e];t=re.sub(r"\ba:(\d+),b:(\d+)",lambda v:'a:%d,b:%d'%tuple(int(x)+(1 if int(x)>=n else 0) for x in v.groups()),t)
    line="{id:'%s',name:'%s',by:'Peninsular Railway',a:%d,b:%d,electric:1,stop:4.27,at:%d,dest:'%s',hours:Array.from({length:52},(_,i)=>6.%s+i/3)}"%(lid,name,n,n,AT,dest,'0' if key=='Z1' else '1')
    z=[v for v in re.finditer(r"\{id:'\w+'[^{}]*?at:(\d+(?:e\d+)?)\b",t) if float(v[1])>AT]
    t=t[:z[0].start()]+line+",\n "+t[z[0].start():] if z else t[:-2]+",\n "+line+"];"
    s=s[:k]+t+s[e:]
json.dump(m,open(R+'loop.json','w'),separators=(',',':'));open(R+'parts.js','w').write(s)
put('index.html',('<script src="mainstreet.js"></script>','<script src="mainstreet.js"></script><script src="paloalto.js"></script>'))
s=rd(M+'pace.js');i=s.index(']]};')+1
for v in re.finditer(r",\[(\d{7,}),",s):
    if int(v[1])>191e4:i=v.start();break
lim=lambda at,x,g,sr:"[%d,14],[%d,8],[%d,14],[%d,22],[%d,12]"%(at,at+x-60,at+x+60,at+g+90,at+sr-120)
open(R+'pace.js','w').write(s[:i]+","+lim(19e5,T['crossA'],T['galA'],T['serA'])+","+lim(191e4,T['crossB'],T['galB'],T['serB'])+s[i:])
put('plan.js',('southcity:1','southcity:1,paloalto:1,paloaltob:1'),("const WALK=[","const WALK=[['Palo Alto','Palo Alto depot',2,.1],['Palo Alto','Depot Circle',2,.1],['Palo Alto depot','Depot Circle',1,.1],['University and Waverley','Waverley and Hamilton',2,.1],['Stanford Quad','Stanford Oval',1,.1],['Encina Hall','Encina Gymnasium',2,.1],['Stanford Stadium','Stadium gate',1,.1],['Embarcadero and the highway','Union High School',1,.1],"))
s=rd(M+'marks.js');a='const MARKS=[\n';assert s.count(a)==1;open(R+'marks.js','w').write(s.replace(a,a+rd(H+'marks_pal.txt').strip()+'\n'))
put('southcity.js',("if(!Y(w)&&!w.part.car40||w.part.city)return;","if(!Y(w)&&!w.part.car40&&!w.part.wideCut||w.part.city)return;"))
# each spot of ground takes its height from the nearest metre of the street, not from the last one: on a grade the ground came up through the pavement
put('mainstreet.js',("const L=w.line;for(let s=Math.max(5,M.a)","const L=w.line,N=new Map();for(let s=Math.max(5,M.a)"),("(i,d)=>{const y=p.y-(d<M.half+4?.5:.05);if(Math.abs(w.H[i]-y)<1.8)w.H[i]=y})}};","(i,d)=>{const o=N.get(i);if(!o||d<o[0])N.set(i,[d,p.y-(d<M.half+4?.5:.05)])})}for(const[i,[,y]]of N)if(Math.abs(w.H[i]-y)<1.8)w.H[i]=y};"))
