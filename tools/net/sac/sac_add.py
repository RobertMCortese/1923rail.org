"""Joins Sacramento's streetcars (SC1 to SC13, metres from 4200000): python3 sac_add.py RIDE. The landscape files come from /work/ridew."""
import sys,os,json,shutil,subprocess
R=sys.argv[1].rstrip('/')+'/';F='/work/ridew/';H='/work/net/sac/';rd=lambda f:open(R+f).read()
def wr(f,s):open(R+f,'w').write(s)
def ed(f,a,b,n=1):
    s=rd(f)
    if b in s and a not in s.replace(b,''):return
    assert s.count(a)==n,(f,a[:60],s.count(a));wr(f,s.replace(a,b))
for i in range(1,14):
    for f in('line%s.json','town%s.json','height%s.png','plants%s.png','far%s.png'):shutil.copyfile(F+f%f'SC{i}',R+f%f'SC{i}')
P=json.load(open('/tmp/w/net/sac/places.json'));s=open(H+'saccity.js').read().replace('__PLACES__',json.dumps({k:[[round(x),round(z)] for x,z in v] for k,v in P.items()},separators=(',',':')).replace('"','')).replace('__MARKS__',open(H+'marks.js.txt').read());wr('saccity.js',s)
for f in('sac_lines.py','sac_signs.py'):subprocess.run([sys.executable,f],cwd=H,env={**os.environ,'RIDE':R.rstrip('/')},check=True,stdout=subprocess.DEVNULL)
if 'saccity.js' not in rd('index.html'):
    ed('index.html','<script src="stnet.js"></script>','<script src="stnet.js"></script><script src="sacnet.js"></script>');ed('index.html','<script src="traction.js"></script>','<script src="traction.js"></script><script src="saccity.js"></script>')
    s=rd('parts.js');j=s.index(")}\nconst LINES=[");assert s[j-2:j]=='})'
    s=s[:j]+",\n // Sacramento's own streetcars, metres from 4200000 (sacnet.js, saccity.js)\n ...SACLINES.flatMap(l=>l.parts.map(p=>inland({...EBCITY,...p})))"+s[j:]
    a="hours:Array.from({length:Math.round(18/l.every)},(_,i)=>l.first+i*l.every)}}))(PARTS.findIndex(p=>p.key==='AL1')),";assert s.count(a)==1
    k=s.index("}))(PARTS.findIndex(p=>p.key==='CJ'))];");e="}))(PARTS.findIndex(p=>p.key==='CJ'))"
    s=s[:k]+e+",\n ...(k=>SACLINES.map(l=>{const a=k;k+=l.parts.length;return{id:l.id,name:l.name,by:l.by,a,b:k-1,electric:1,stop:7.24,at:l.at,dest:l.dest,town:1,hours:Array.from({length:Math.round(18/l.every)},(_,i)=>l.first+i*l.every)}}))(PARTS.findIndex(p=>p.key==='SC1'))"+s[k+len(e):];wr('parts.js',s)
    ed('plan.js','...EBLINES,...ALLINES]','...EBLINES,...ALLINES,...SACLINES]',2);ed('plan.js','...ALWALK,','...ALWALK,...SACWALK,')
    ed('pace.js','[4100000,30],[4101950,12]]}','[4100000,30],[4101950,12],...SACPACE]}')
    s=rd('stcity.js');a="Object.assign(W0,{stockton(){";assert s.count(a)==1;wr('stcity.js',s.replace(a,"World.kit={base,hall,wins,gable,nave,hip,block};\n"+a))
    ed('ships.js','this.part.sea','(this.part.river??this.part.sea)',3)
    ed('cityblocks.js','|RB1)$/.test(w.part.key)&&w.part.main;','|RB1)$/.test(w.part.key)&&w.part.main||/^SC\\d/.test(w.part.key);')
    ed('cityblocks.js','<16&&w.onMain(X,Z,2.5)','<16&&(!w.part.main||w.onMain(X,Z,2.5))')
    f='ebcity.js'
    ed(f,'[61200,98000,110,.35]];',"[61200,98000,110,.35],\n // Sacramento: K and J Streets, Oak Park, the corners of the car lines\n [42190,164100,520,1],[41780,164270,420,.95],[42700,163930,330,.8],[43250,163760,260,.6],[44780,160950,230,.95],[44560,161240,170,.6],[44660,163340,120,.4],[44330,162330,110,.35],[44910,163580,120,.4],[43560,163280,110,.35],[45900,163330,100,.3],[42230,162490,130,.45],[41700,163700,260,.6],[43180,164720,130,.4]];")
    ed(f,'// the middle of Oakland and of Berkeley',"// the middle of Sacramento: J and K Streets from the river to Twelfth, thinner to Fifteenth\nconst sac=(X,Z)=>{const x=X-41997,z=Z-163272,u=x*.9521-z*.3058+190,v=x*.3058+z*.9521-930;return clamp(1.5-Math.hypot(u/(u>0?560:520),v/215),0,1)};\n// the middle of Oakland and of Berkeley")
    ed(f,'X>5e4?stc(X,Z):0);','Z>15e4?sac(X,Z):X>5e4?stc(X,Z):0);')
    ed(f,'[[61000,94330],[61500,94270],[61500,94130],[61000,94180]]];','[[61000,94330],[61500,94270],[61500,94130],[61000,94180]],\n [[41180,163420],[41290,163760],[41420,163720],[41310,163380]],[[42050,163330],[43800,162770],[43770,162660],[42010,163220]],[[41290,163760],[41480,164400],[41560,164370],[41380,163730]]];')
    ed(f,"  if(X>5e4)return c>.55","  if(Z>15e4)return c>.6?(u<.05?11:u<.12?14:u<.24?7:u<.5?6:u<.78?5:u<.95?4:3):c>.2?(u<.14?6:u<.38?5:u<.72?4:u<.9?3:13):own?(u<.36?4:u<.62?3:u<.72?6:u<.8?13:2):u<.4?3:u<.74?2:u<.78?13:u<.94?4:6;\n  if(X>5e4)return c>.55")
    ed('map.js',"'cct':",'\'cct\':') if False else None
if 'sc=/^SC/' not in rd('ebcity.js'):
    ed('ebcity.js',"const ri=this.part.key[1]==='R';let o","const sc=/^SC/.test(this.part.key),ri=sc||this.part.key[1]==='R';let o")
    ed('ebcity.js',"Math.max(n*.8,c>0?.5:0)+.02","(sc&&c>.2?.45:Math.max(n*.8,c>0?.5:0)+.02)")
    ed('cityblocks.js','a[0]-2','a[0]-2') if 0 else None
    ed('cityblocks.js',"Math.max(0,Math.min(1,(w.downtown(x,z,70)-2)/4))","Math.max(sac?Math.min(1,World.eb.core(x+w.d.dx,z+w.d.dz)*3):0,Math.min(1,(w.downtown(x,z,70)-2)/4))")
    ed('cityblocks.js',"const c=hex('#a2947a'),A=12","const sac=/^SC/.test(w.part.key),c=hex('#a2947a'),A=12")
ed('ebcity.js',"if(c>0)return ri(X,Z)?","if(c>0)return own&&/^SC/.test(k)?.95:ri(X,Z)?") if '/^SC/.test(k)?.95' not in rd('ebcity.js') else None
if 'warehouses along Front' not in rd('ebcity.js'):
    ed('ebcity.js',"const works=(X,Z)=>WORKS","// Sacramento's warehouses along Front Street\n{const q=(u,v)=>[41997+.9521*u+.3058*v,163272-.3058*u+.9521*v];WORKS.push([q(-915,-60),q(-790,-60),q(-790,1130),q(-915,1130)])}\nconst works=(X,Z)=>WORKS")
if '^SC' not in rd('town.js'):ed('town.js',"if(m>8||w.inT(s,5)","if(m>8||/^SC\\d/.test(w.part.key)||w.inT(s,5)") # no country crossing signs in the streets
if 'a lamp never' not in rd('cable.js'):ed('cable.js',"y=L.at(t).y;e=-e;","y=L.at(t).y;e=-e;if(w.onRails(p[0],p[2],2))continue; // a lamp never stands on another line's track\n ")
if 'onRails(e[0]' not in rd('muni.js'):ed('muni.js',"for(const e of E)(S.concrete","for(const e of E)if(!w.onRails(e[0],e[2],1.7))(S.concrete")
if 0:pass
if "'sac'" not in rd('map.js'):
    ed('map.js',"const SHEETS={","const SHEETS={sac:[40000,166300,7700,7300],");ed('map.js',"k=g>=4e6?'cct'","k=g>=42e5?'sac':g>=4e6?'cct'")
l=json.loads(rd('loop.json'));print(len(l['parts']),[p.get('key') for p in l['parts']][-26:])
# Stockton's Vine and Ophir and Poplar Street cars: the lengths were cut short in version 50, so the last stops had no trains
t=rd('loop.json');q=json.loads(t)
for p in q['parts']:
    if p.get('key') in('SK3','SK4'):p['len']={'SK3':2170,'SK4':4215}[p['key']]
wr('loop.json',json.dumps(q,separators=(',',':')))
for a,b in((',"streets":[[0,1965]]',',"streets":[[0,2170]]'),('"streets":[[0,3175]],"birney":"stk","double":[2320,3175]','"streets":[[0,4215]],"birney":"stk","double":[2320,3175]')):
    if b not in rd('stnet.js'):ed('stnet.js',a,b)
