"""Joins Santa Cruz's Ocean Cliff and Laveaga cars (U2, U3) to loop.json, parts.js, plan.js, pace.js, index.html and santacruz.js. Run once on version 26."""
import json,os,re,numpy as np
import scc_def as D
R='/work/ride/';M=json.load(open(R+'loop.json'));M['parts']=[q for q in M['parts'] if q.get('key') not in('U2','U3')]
for key,a,b,_ in D.parts():
    k=D.LOF[key];d=json.load(open(R+f'line{key}.json'));P=np.c_[d['x'],d['z']]+[d['dx'],d['dz']]
    M['parts'].append(dict(key=key,base=float(D.ID[k][1]+d['s0']),len=(len(d['x'])-1)*5,dx=d['dx'],dz=d['dz'],nx=d['nx'],nz=d['nz'],tunnels=[],stations=[[n,s,0,1] for n,s in d['stations']],pts=[[round(x,1),round(z,1)] for x,z in P[::6]],gap=30,size=[os.path.getsize(R+f+key+'.png') for f in('height','plants','far')]))
M['parts'].sort(key=lambda q:q['base']);json.dump(M,open(R+'loop.json','w'),separators=(',',':'));print([q.get('key') for q in M['parts']][26:32])
def ed(f,*S):
    s=open(R+f).read()
    for a,b in S:
        assert s.count(a)==1,(f,a[:60],s.count(a));s=s.replace(a,b)
    open(R+f,'w').write(s)
p=open(R+'parts.js').read()
if "'U2'" not in p:
    i=p.index('const LINES=');h,l=p[:i],p[i:]
    n=l.index("{id:'hyde'");l=l[:n]+re.sub(r'\b([ab]):(\d+)',lambda m:f'{m[1]}:{int(m[2])+2}',l[n:l.index('const lineOf')]) + l[l.index('const lineOf'):]
    l=re.sub(r"(\['[a-z]+','[A-Za-z ]+',)(\d+),(\d+),",lambda m:f'{m[1]}{int(m[2])+2},{int(m[3])+2},',l)
    l=l.replace("{id:'hyde'","{id:'oceancliff',name:'Ocean Cliff streetcar, Santa Cruz',by:'Union Traction Company',a:28,b:28,electric:1,stop:4.27,at:102e4,dest:'OCEAN CLIFF',town:1,hours:Array.from({length:34},(_,i)=>6.25+i/2)},\n {id:'laveaga',name:'Laveaga Park streetcar, Santa Cruz',by:'Union Traction Company',a:29,b:29,electric:1,stop:4.27,at:103e4,dest:'LAVEAGA PARK',town:1,hours:Array.from({length:34},(_,i)=>6.4+i/2)},\n {id:'hyde'",1)
    h=h.replace(" // San Francisco's Hyde Street line,",""" // Santa Cruz's two other car lines: Ocean Cliff, metres from 1020000, and Laveaga Park, from 1030000 (cliffcar.js)
 inland({key:'U2',electric:1,birney:1,main:{a:0,b:4095,half:[[0,9.5],[400,8],[2740,6.5],[3440,8.5]],walk:2740,dirt:[[2750,4090]],rows:[[0,390,.95],[390,520,.5],[2700,2760,.3]]},sea:.1,wet:0,double:[0,395],streets:[[0,4095]],crops:{hay:.4,row:.3,berries:.1,pasture:.2},beast:['cow']}),
 inland({key:'U3',electric:1,birney:1,main:{a:0,b:3530,half:[[0,9.5],[400,8],[3180,6]],walk:2290,dirt:[[3185,3525]],rows:[[0,390,.95],[390,600,.6],[930,1010,.3],[1640,1720,.3],[2230,2290,.3]]},wet:0,double:[0,395],streets:[[0,3530]],crops:{apple:.3,hay:.3,pasture:.3,berries:.1},beast:['cow','horse']}),
 // San Francisco's Hyde Street line,""",1)
    open(R+'parts.js','w').write(h+l)
    ed('plan.js',("santacruz:1,boulder","santacruz:1,oceancliff:1,laveaga:1,boulder"),("...SJWALK,","...SJWALK,['Lower Plaza','Soquel and Pacific (Ocean Cliff car)',1,.05],['Lower Plaza','Soquel and Pacific (Laveaga car)',1,.05],['Soquel and Pacific (Ocean Cliff car)','Soquel and Pacific (Laveaga car)',1,.02],['Lower Plaza (Ocean Cliff car)','Lower Plaza (Laveaga car)',1,.05],"))
    ed('pace.js',("[1010440,10],","[1010440,10],[1020000,10],[1020420,14],[1020900,18],[1022750,14],[1030000,10],[1030440,14],[1031700,18],[1033180,12],"))
    ed('index.html',('<script src="calls.js">','<script src="cliffcar.js"></script><script src="calls.js">'))
    ed('santacruz.js',("this.w.label(e>0?'CAPITOLA':'BEACH'","this.w.label((World.signs?.[this.w.part.key]||['CAPITOLA','BEACH'])[e>0?0:1]"),("id!=='santacruz')return","id.match(/^(santacruz|oceancliff|laveaga)$/))return".replace("id.match","id?.match")),("if(U(this)){const k=sand","if(U(this)||this.part.key==='U2'){const k=sand"))
    s=open(R+'santacruz.js').read();s=s.replace("if(window.ride?.line?.id?.match(/^(santacruz|oceancliff|laveaga)$/))return","if(!window.ride?.line?.id?.match(/^(santacruz|oceancliff|laveaga)$/))return");open(R+'santacruz.js','w').write(s)
