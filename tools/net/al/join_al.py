"""Adds Alameda's own streetcars (AL1 to AL4, metres 3640000 on) and the Southern Pacific's crosstown Dinky (RB5, RB6 again, then AL5, 3671000).
Run it on a ride that has the Key System trains (KY1 to KY9). usage: join_al.py LIVE_FOLDER TARGET_FOLDER. The live folder is only read.
In TARGET_FOLDER afterwards: rb.js, alnet.js and almarks.js of this folder, and line, town, height, plants and far of AL1 to AL5. Works by key."""
import json,sys,os,glob
M,R=[a.rstrip('/')+'/' for a in sys.argv[1:3]];H=os.path.dirname(os.path.abspath(__file__))+'/'
CACHE={f:open(f).read() for f in glob.glob(M+'*.js')+[M+'index.html',M+'loop.json']}
rd=lambda f:CACHE[f] if f in CACHE else open(f).read()
def sub(s,a,b):
    assert s.count(a)==1,(s.count(a),a[:90]);return s.replace(a,b)
G=json.load(open(H+'loop_al.json'))['lines'];m=json.loads(rd(M+'loop.json'));P=m['parts'];assert 'AL1' not in [p.get('key') for p in P]
new=[q for l in G for q in l['parts']];assert P[-1]['base']<new[0]['base'],P[-1]['base'];n0=len(P);P+=new;json.dump(m,open(R+'loop.json','w'),separators=(',',':'));print('AL1 is landscape',n0+1,'of',len(P))
s=rd(M+'parts.js')
# what the ride already says about I4, RB5 and RB6 is used again for the repeats
def desc(k):
    import re
    i=s.index("inland({key:'%s'"%k)+len('inland(');d=0
    for j in range(i,len(s)):
        if s[j]=='{':d+=1
        elif s[j]=='}':
            d-=1
            if not d:return s[i:j+1]
import re
OLD='{'+','.join(k+':'+re.sub(r"key:'\w+',|cut:[\d.e]+,",'',desc(k)) for k in('I4','RB5','RB6'))+'}'
e=")}\nconst LINES=[";assert s.count(e)==1;b=s.index(e)
s=s[:b]+",\n // Alameda's own streetcars and the crosstown Dinky (alnet.js, almarks.js)\n ...(D=>ALLINES.flatMap(l=>l.parts.map(p=>inland({...(D[p.key]||EBCITY),...p}))))("+OLD+")"+s[b:]
e="(PARTS.findIndex(p=>p.key==='KY9')-3)]";assert s.count(e)==1
s=s.replace(e,e[:-1]+",\n ...(k=>ALLINES.map(l=>{const a=k;k+=l.parts.length;return{id:l.id,name:l.name,by:l.by,a,b:k-1,electric:1,stop:7.24,at:l.at,dest:l.dest,town:1,hours:Array.from({length:Math.round(18/l.every)},(_,i)=>l.first+i*l.every)}}))(PARTS.findIndex(p=>p.key==='AL1'))]")
open(R+'parts.js','w').write(s)
a='const MARKS=[\n';open(R+'marks.js','w').write(sub(rd(M+'marks.js'),a,a+rd(H+'marks_al.txt').strip().rstrip(',')+',\n'))
s=rd(M+'plan.js');assert s.count('[...MSRLINES,...EBLINES]')==2;s=s.replace('[...MSRLINES,...EBLINES]','[...MSRLINES,...EBLINES,...ALLINES]');s=sub(s,'|Bosworth|Jones) car','|Bosworth|Jones|Crosstown) car');s=sub(s,'const WALK=[','const WALK=[...ALWALK,');open(R+'plan.js','w').write(s)
s=rd(M+'map.js');s=sub(s,"g>=355e4?'key'","g>=364e4?'oak':g>=355e4?'key'");open(R+'map.js','w').write(s)
s=rd(M+'ebcity.js');s=sub(s,'const NODES=[','const NODES=[[-21910,72960,330,.95],[-22000,72800,260,.9],[-24980,73830,210,.7],[-24978,74140,150,.5],[-23440,73590,110,.35],[-22200,72470,110,.4],[-22860,73440,90,.35],[-21460,74880,170,.6],');open(R+'ebcity.js','w').write(s)
s=rd(M+'pace.js');open(R+'pace.js','w').write(sub(s,'[3634100,12]','[3634100,12],...ALPACE'))
s=rd(M+'index.html');s=sub(s,'<script src="rinet.js"></script>','<script src="rinet.js"></script><script src="alnet.js"></script>');s=sub(s,'<script src="rimarks.js"></script>','<script src="rimarks.js"></script><script src="almarks.js"></script>');open(R+'index.html','w').write(s)

# a stretch with its own right of way has no paving or walks: leave those meshes out where they would be empty
s=rd(M+'cable.js');s=sub(s,"p.mesh('ballast',this.sc,this.stone)),w.mesh('walk',this.sc,this.solid)];ms.forEach(","p.p.length&&p.mesh('ballast',this.sc,this.stone)),w.p.length&&w.mesh('walk',this.sc,this.solid)].filter(Boolean);ms.forEach(");open(R+'cable.js','w').write(s)
