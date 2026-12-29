"""Joins the Peninsular Railway's Palo Alto line (L1 to L3, metres from 1040000) to the ride's shared files. Run once on version 27."""
import json,os,re,numpy as np
R='/work/ride/';M=json.load(open(R+'loop.json'));M['parts']=[q for q in M['parts'] if q.get('key') not in('L1','L2','L3')]
for key,s0 in(('L1',0),('L2',7200),('L3',15000)):
    d=json.load(open(R+f'line{key}.json'));P=np.c_[d['x'],d['z']]+[d['dx'],d['dz']];print(key,d.get('s0'),d['stations'])
    M['parts'].append(dict(key=key,base=float(1040000+d.get('s0',s0)),len=(len(d['x'])-1)*5,dx=d['dx'],dz=d['dz'],nx=d['nx'],nz=d['nz'],tunnels=[],stations=[[n,s,0,1] for n,s in d['stations']],pts=[[round(x,1),round(z,1)] for x,z in P[::6]],gap=30,size=[os.path.getsize(R+f+key+'.png') for f in('height','plants','far')]))
M['parts'].sort(key=lambda q:q['base']);json.dump(M,open(R+'loop.json','w'),separators=(',',':'));print([(i,q.get('key')) for i,q in enumerate(M['parts'])][27:36])
def ed(f,*S):
    s=open(R+f).read()
    for a,b in S:
        assert s.count(a)==1,(f,a[:60],s.count(a));s=s.replace(a,b)
    open(R+f,'w').write(s)
p=open(R+'parts.js').read()
if "'L1'" not in p:
    i=p.index('const LINES=');h,l=p[:i],p[i:]
    n=l.index("{id:'hyde'");l=l[:n]+re.sub(r'\b([ab]):(\d+)',lambda m:f'{m[1]}:{int(m[2])+3}',l[n:l.index('const lineOf')]) + l[l.index('const lineOf'):]
    l=re.sub(r"(\['[a-z]+','[A-Za-z ]+',)(\d+),(\d+),",lambda m:f'{m[1]}{int(m[2])+3},{int(m[3])+3},',l)
    l=l.replace("{id:'hyde'","{id:'losaltos',name:'Palo Alto trolley, by Cupertino and Los Altos',by:'Peninsular Railway',a:30,b:32,electric:1,stop:7.24,at:104e4,dest:'SAN JOSE - LOS ALTOS - PALO ALTO',hours:Array.from({length:18},(_,i)=>6.4+i)},\n {id:'hyde'",1)
    h=h.replace(" // San Francisco's Hyde Street line,",""" // Peninsular Railway, Meridian Corners to Palo Alto by Cupertino and Los Altos, metres from 1040000 (losaltos.js)
 inland({key:'L1',electric:1,wet:0,streets:[],crops:{prune:.5,apricot:.24,cherry:.12,pear:.04,hay:.07,row:.03},beast:['horse','cow']}),
 inland({key:'L2',electric:1,wet:.1,streets:[],crops:{apricot:.42,prune:.36,cherry:.08,hay:.1,vines:.04},beast:['horse','cow']}),
 inland({key:'L3',electric:1,wet:.1,streets:[],crops:{apricot:.3,prune:.14,hay:.36,pasture:.16,berries:.04},beast:['cow','horse']}),
 // San Francisco's Hyde Street line,""",1)
    assert "'L1'" in h;open(R+'parts.js','w').write(h+l)
    ed('plan.js',("laveaga:1,boulder","laveaga:1,losaltos:1,boulder"),("...SJWALK,","...SJWALK,['Meridian Corners','Meridian Corners (Palo Alto car)',1,.03],['Palo Alto (San Jose car)','Depot Circle',1,.1],['Palo Alto (San Jose car)','Palo Alto',2,.1],['Palo Alto (San Jose car)','Palo Alto depot',1,.1],"))
    ed('pace.js',("[1033180,12],","[1033180,12],[1040000,12],[1040150,38],[1061500,14],[1061900,28],[1064650,12],"))
    ed('index.html',('<script src="calls.js">','<script src="losaltos.js"></script><script src="calls.js">'))
