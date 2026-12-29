"""Adds Muni's B Geary streetcar (landscapes Q1, Q2) to the ride. usage: join_car.py LIVE_FOLDER TEST_FOLDER. The live folder is only read; it must already hold the Hyde Street
and Powell-Mason lines. In TEST_FOLDER: cable.js and muni.js of this folder, and lineQ1, townQ1, heightQ1, plantsQ1, farQ1 and the same for Q2."""
import json,sys,os,re
M,R=[a.rstrip('/')+'/' for a in sys.argv[1:3]];H=os.path.dirname(os.path.abspath(__file__))+'/'
rd=lambda f:open(f).read()
def put(f,*ab):
    s=rd(M+f)
    for a,b in ab:
        assert s.count(a)==1,(f,s.count(a),a[:70]);s=s.replace(a,b)
    open(R+f,'w').write(s)
m=json.load(open(M+'loop.json'));assert not any(p.get('key') in('Q1','Q2') for p in m['parts']);n=len(m['parts']);P=json.load(open(H+'loop_car.json'));m['parts']+=P;json.dump(m,open(R+'loop.json','w'),separators=(',',':'));print('landscapes',n,n+1)
s=rd(M+'parts.js');k=s.index('const LINES=[');i=s.rindex('}))}',0,k);assert s[i+4:k].strip()==''
L1,L2=[int(p['len']) for p in P]
s=s[:i]+"}),\n // San Francisco's Municipal Railway, the B Geary line from the Ferry Building to Ocean Beach, metres from 1300000 (muni.js)\n inland({key:'Q1',electric:1,city:'muni',four:1035,wide:[[0,13],[1015,6.9],[2660,8.4]],sea:.1,wet:0,streets:[[0,%d]],double:[0,%d],crops:{hay:1},beast:[]}),\n inland({key:'Q2',electric:1,city:'muni',wide:[[0,8.4],[%d,7.4]],sea:.1,wet:0,streets:[[0,%d]],double:[0,%d],crops:{hay:1},beast:[]}))}"%(L1,L1,9055-4200,L2,L2)+s[i+4:]
i=s.index('}];',s.index('const LINES=['))
s=s[:i]+"},\n {id:'geary',name:'B Geary streetcar',by:'San Francisco Municipal Railway',a:%d,b:%d,electric:1,stop:7.24,at:13e5,dest:'B GEARY-OCEAN',hours:Array.from({length:108},(_,i)=>6+i/6)"%(n,n+1)+s[i:]
open(R+'parts.js','w').write(s)
put('index.html',('<script src="city.js"></script>','<script src="city.js"></script><script src="muni.js"></script>'))
s=rd(M+'pace.js');i=s.index(']]};');s=s[:i]+"],[1300000,14],[1301040,18],[1304800,22],[1311100,12"+s[i:];open(R+'pace.js','w').write(s)
a='hyde:1,powell:1'
put('plan.js',(a,a+',geary:1'),("['San Francisco','Powell and Market',20,.9]","['San Francisco','Powell and Market',20,.9],['San Francisco','Market and Montgomery',17,.8],['Geary and Powell','Powell and Geary',1,.05],['Market Street and California','Ferry Building',4,.2]"),("t.line==='santacruz'?","/^(santacruz|geary)$/.test(t.line)?"))
for f in('hotels.js','marks.js'):
    s=rd(M+f)
    if f=='hotels.js':a="'Powell and Geary':'St. Francis Hotel'";assert s.count(a)==1;s=s.replace(a,a+",'Geary and Powell':'St. Francis Hotel','Market and Montgomery':'Palace Hotel'")
    else:
        a='const MARKS=[\n';assert s.count(a)==1
        if os.path.exists(H+'marks_car.txt'):s=s.replace(a,a+rd(H+'marks_car.txt').strip()+'\n')
    open(R+f,'w').write(s)
# the corner map: a view of the whole city for the cable cars and the streetcars
q=rd(M+'map.js')
if 'mapslv.jpg' in q:sys.exit('map.js is older than the whole-Bay map: use the newest ride')
put('map.js',('const SHEETS={','const SHEETS={sf:[-47200,79400,17600,13600],'),("k=g>=12e5&&g<13e5?'slv':","k=g>=9e5&&g<1e6||g>=11e5&&g<12e5||g>=13e5&&g<14e5?'sf':g>=12e5&&g<13e5?'slv':"))
