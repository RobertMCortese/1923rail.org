"""Adds the red trains of Alameda (landscapes RB4 to RB6, metres 3050000 to 3068215, and RB7 over the Fruitvale Bridge, 3070000 to 3072085). Run it after join_rb.py. usage: join_al.py LIVE_FOLDER TARGET_FOLDER. The live folder is only read.
In TARGET_FOLDER afterwards: rb.js of this folder (it replaces the first one and holds both), and line, town, height, plants and far of RB4 to RB7. Works by key."""
import json,sys,os
M,R=[a.rstrip('/')+'/' for a in sys.argv[1:3]];H=os.path.dirname(os.path.abspath(__file__))+'/'
rd=lambda f:open(f).read()
def sub(s,a,b):
    assert s.count(a)==1,(s.count(a),a[:90]);return s.replace(a,b)
m=json.load(open(M+'loop.json'));P=m['parts'];K=[p.get('key') for p in P];assert 'RB4' not in K;i=K.index('RB3')+1;assert i==len(P) or P[i]['base']>3.073e6,P[i]['base']
P[i:i]=json.load(open(H+'loop_al.json'));json.dump(m,open(R+'loop.json','w'),separators=(',',':'));print('RB4 is landscape',i+1)
J=rd(H+'parts_al.txt').strip('\n').rstrip().rstrip(',')
s=rd(M+'parts.js');a=s.index("inland({key:'RB3'");e=s.index('\n',a);l=s[a:e].rstrip();last=l.endswith(')}')
if last:s=s[:a]+l[:-2]+",\n"+J+")}"+s[e:]
else:s=s[:e]+"\n"+J+","+s[e:]
q="(PARTS.findIndex(p=>p.key==='RB1'))";s=sub(s,q,q+",\n (n=>({id:'redalameda',name:'Red trains, Alameda loop',by:'Southern Pacific',a:n,b:n+2,electric:1,stop:33.6,at:305e4,dest:'ALAMEDA',min:20}))(PARTS.findIndex(p=>p.key==='RB4')),\n (n=>({id:'redfruitvale',name:'Red trains, Alameda to Fruitvale',by:'Southern Pacific',a:n,b:n,electric:1,stop:33.6,at:307e4,dest:'FRUITVALE',min:20}))(PARTS.findIndex(p=>p.key==='RB7'))")
open(R+'parts.js','w').write(s)
a='const MARKS=[\n';open(R+'marks.js','w').write(sub(rd(M+'marks.js'),a,a+rd(H+'marks_al.txt').strip().rstrip(',')+',\n'))
open(R+'pace.js','w').write(sub(rd(M+'pace.js'),'[3049100,12]','[3049100,12],[3050000,12],[3050420,34],[3054300,26],[3055650,20],[3060950,18],[3061250,28],[3063500,20],[3067400,22],[3068000,12],[3070000,14],[3070350,24],[3071000,16],[3071300,24],[3071900,12]'))
s=rd(M+'plan.js');s=sub(s,'redseventh:1,','redseventh:1,redalameda:1,redfruitvale:1,');s=sub(s,'const WALK=[',"const WALK=[['Pacific and Main','Main Street, Alameda',3,.15],");open(R+'plan.js','w').write(s)
