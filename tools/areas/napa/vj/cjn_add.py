"""Joins the Mayfield cutoff, Monta Vista to Congress Junction (L4, metres from 1070000), to the ride's shared files. Run once on version 28."""
import json,os,re,numpy as np
R='/work/ride/';M=json.load(open(R+'loop.json'));M['parts']=[q for q in M['parts'] if q.get('key') not in('L4',)]
for key,s0 in(('L4',0),):
    d=json.load(open(R+f'line{key}.json'));P=np.c_[d['x'],d['z']]+[d['dx'],d['dz']];print(key,d.get('s0'),d['stations'])
    M['parts'].append(dict(key=key,base=float(1070000+d.get('s0',s0)),len=(len(d['x'])-1)*5,dx=d['dx'],dz=d['dz'],nx=d['nx'],nz=d['nz'],tunnels=[],stations=[[n,s,0,1] for n,s in d['stations']],pts=[[round(x,1),round(z,1)] for x,z in P[::6]],gap=30,size=[os.path.getsize(R+f+key+'.png') for f in('height','plants','far')]))
M['parts'].sort(key=lambda q:q['base']);json.dump(M,open(R+'loop.json','w'),separators=(',',':'));print([(i,q.get('key')) for i,q in enumerate(M['parts'])][29:36])
def ed(f,*S):
    s=open(R+f).read()
    for a,b in S:
        assert s.count(a)==1,(f,a[:60],s.count(a));s=s.replace(a,b)
    open(R+f,'w').write(s)
p=open(R+'parts.js').read()
if "'L4'" not in p:
    i=p.index('const LINES=');h,l=p[:i],p[i:]
    n=l.index("{id:'hyde'");l=l[:n]+re.sub(r'\b([ab]):(\d+)',lambda m:f'{m[1]}:{int(m[2])+1}',l[n:l.index('const lineOf')]) + l[l.index('const lineOf'):]
    l=re.sub(r"(\['[a-z]+','[A-Za-z ]+',)(\d+),(\d+),",lambda m:f'{m[1]}{int(m[2])+1},{int(m[3])+1},',l)
    l=l.replace("{id:'hyde'","{id:'cutoff',name:'Los Gatos trolley, Monta Vista to Congress Junction',by:'Peninsular Railway',a:33,b:33,electric:1,stop:7.24,at:107e4,dest:'PALO ALTO - SARATOGA - LOS GATOS',hours:Array.from({length:18},(_,i)=>6.7+i)},\n {id:'hyde'",1)
    h=h.replace(" // San Francisco's Hyde Street line,",""" // Peninsular Railway, Palo Alto to Los Gatos cars on the Mayfield cutoff, Monta Vista to Congress Junction, metres from 1070000 (losaltos.js)
 inland({key:'L4',electric:1,wet:.1,streets:[],crops:{prune:.58,apricot:.2,cherry:.1,hay:.06,vines:.06},beast:['horse','cow']}),
 // San Francisco's Hyde Street line,""",1)
    assert "'L4'" in h;open(R+'parts.js','w').write(h+l)
    ed('plan.js',("losaltos:1,boulder","losaltos:1,cutoff:1,boulder"),("...SJWALK,","...SJWALK,['Monta Vista','Monta Vista (Los Gatos car)',1,.02],['Congress Junction','Congress Junction (Palo Alto car)',1,.02],"))
    ed('pace.js',("[1064650,12],","[1064650,12],[1070000,20],[1070400,38],[1077050,14],"))
