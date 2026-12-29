"""Adds San Francisco's cable lines to the ride's files in a test copy. usage: join_cab.py LIVE_FOLDER TEST_FOLDER (the live folder is only read;
it must already hold the Fremont lines). The files lineK1, townK1, heightK1, plantsK1, farK1 and cable.js must be in TEST_FOLDER."""
import json,sys,os
M,R=[a.rstrip('/')+'/' for a in sys.argv[1:3]];H=os.path.dirname(os.path.abspath(__file__))+'/'
rd=lambda f:open(f).read()
def put(f,*ab):
    s=rd(M+f)
    for a,b in ab:
        assert s.count(a)==1,(f,s.count(a),a[:70]);s=s.replace(a,b)
    open(R+f,'w').write(s)
m=json.load(open(M+'loop.json'));P=json.load(open(H+'loop_cable.json'));m['parts']=[p for p in m['parts'] if p.get('key') not in('K1',)]+P;json.dump(m,open(R+'loop.json','w'),separators=(',',':'))
put('parts.js',("tanks:['Niles'],pass:['Mattos']}))}","tanks:['Niles'],pass:['Mattos']}),\n // San Francisco's California Street cable line, metres from 900000 (cable.js)\n inland({key:'K1',electric:1,cable:1,sea:.1,wet:0,streets:[[0,4470]],double:[0,4470],crops:{hay:1},beast:[]}))}"),
 ("a:25,b:25,stop:34,at:8e5}];","a:25,b:25,stop:34,at:8e5},\n {id:'california',name:'California Street cable car',by:'California Street Cable Railroad',a:26,b:26,electric:1,cable:1,stop:4.61,at:9e5,dest:'CALIFORNIA STREET',hours:Array.from({length:108},(_,i)=>6+i/6)}]; // a car every ten minutes is a guess"))
put('index.html',('<script src="sprite.js"></script>','<script src="sprite.js"></script><script src="cable.js"></script>'),('The trolleys ran every hour; their minutes, and the Congress Springs times, are guesses.','The trolleys ran every hour; their minutes, and the Congress Springs times, are guesses. So are the ten minutes between cable cars.'))
# the side of a row house was painted 2 m short, which left a black slit at every corner house (in the landscape of San Francisco too)
s=rd(M+'peninsula.js')
for a,b in(("f.wall(Q.vs,e*W/2,0,e*Math.PI/2,D,0,undefined,6.75);","for(const v of[-3,3])f.wall(Q.vs,e*W/2,v,e*Math.PI/2,D/2,0,undefined,6.75);"),("cut(Q.vs,e*W/2,0,e*Math.PI/2,D)","for(const v of[-3,3])cut(Q.vs,e*W/2,v,e*Math.PI/2,D/2)")):
    assert s.count(a)==1,a;s=s.replace(a,b)
open(R+'peninsula.js','w').write(s)
put('pace.js',("[600000,20],[603890,40]]}","[600000,20],[603890,40],[900000,9.5]]}"))
put('plan.js',('bay:1,niles:1}','bay:1,niles:1,california:1}'),("['Los Gatos','Los Gatos trolley stop',4,.2]]","['Los Gatos','Los Gatos trolley stop',4,.2],['San Francisco','Market Street and California',29,1.3]]"),
 ("t.car?short?'Trolley':`Trolley, ${t.name}`","t.car?t.line==='california'?short?'Cable car':`Cable car, ${t.name}`:short?'Trolley':`Trolley, ${t.name}`"))
put('riders.js',("      if(T.electric){const n=T.notch.rotation.y","      if(T.crew)T.crew(D,W,t,v,this.k);else if(T.electric){const n=T.notch.rotation.y"))
put('main.js',(".08+1.15*dark,1.25*nt)",".08+1.15*dark,(train.cable?.55:1.25)*nt)"),("lamp.position.set(...train.beam);","lamp.position.set(...train.beam);lamp.exponent=train.cable?22:5;"),("train=PARTS[k].electric?new Trolley(world):new Train(world)","train=PARTS[k].electric?newCar(world):new Train(world)"),
 ("st.cabin=st.auto&&train.electric?{x:.64*st.cab,z:6.12}","st.cabin=train.perch?{...train.perch,x:train.perch.x*st.cab}:st.auto&&train.electric?{x:.64*st.cab,z:6.12}"),
 ("function stroll(dt){","function stroll(dt){const room=train.room||room0;"),("    seat:(x,z)=>{const a=Math.abs(x),e=Math.abs(z);if(e<8.02)","    seat:(x,z)=>{const a=Math.abs(x),e=Math.abs(z);if(e<8.02)"))
s=rd(R+'main.js');import re
i=s.index('function stroll(');j=[k.start() for k in re.finditer(r'\broom=\{', s[:i])];assert len(j)==1,j;s=s[:j[0]]+'room0='+s[j[0]+5:];open(R+'main.js','w').write(s)
put('hotels.js',("'San Francisco':'Hotel Utah'}","'San Francisco':'Hotel Utah','Powell Street':'Fairmont Hotel'}"))
put('ontime.js',("/60*1.22;T.push","/60*(l.cable?1.03:1.22);T.push"),("this.n=(this.n||0)+(this.want","if(this.st.line.cable)this.want=Math.min(0,this.want);this.n=(this.n||0)+(this.want"),("pace(v,low=.7){return this.here","pace(v,low=.7){return this.st.line.cable||this.here"))
s=rd(R+'main.js');a="line.electric?'Trolley mile";assert s.count(a)==1;open(R+'main.js','w').write(s.replace(a,"line.cable?'Cable car mile':"+a))
if os.path.exists(H+'marks_cable.txt'):put('marks.js',('const MARKS=[\n','const MARKS=[\n'+rd(H+'marks_cable.txt').strip()+'\n'))
