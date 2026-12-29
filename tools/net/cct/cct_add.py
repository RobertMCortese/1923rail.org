"""Joins the Central California Traction line (CA to CK, metres from 4000000) and its Lodi branch (CJ, from 4100000): python3 cct_add.py RIDE FILES. FILES holds the five files of each landscape; traction.js and cctpace must fit."""
import json,os,sys,shutil
R=sys.argv[1].rstrip('/')+'/';F=sys.argv[2].rstrip('/')+'/';rd=lambda f:open(R+f).read()
def wr(f,s):open(R+f,'w').write(s)
def ed(f,a,b,n=1):
    s=rd(f);assert s.count(a)==n,(f,a[:60],s.count(a));wr(f,s.replace(a,b))
B=4000000.;KEYS=['CA','CB','CC','CD','CE','CF','CG','CH','CI','CK','CJ'];A=json.loads(rd('loop.json'));assert not any(p.get('key') in KEYS for p in A['parts'])
for K in KEYS:
    for f in('line%s.json','town%s.json','height%s.png','plants%s.png','far%s.png'):shutil.copyfile(F+f%K,R+f%K)
    d=json.loads(rd(f'line{K}.json'))
    A['parts'].append(dict(key=K,base=B+d['s0'],len=(len(d['x'])-1)*5.,dx=d['dx'],dz=d['dz'],nx=d['nx'],nz=d['nz'],tunnels=[],stations=[[n,s,0,1] for n,s in d['stations']],pts=[[round(d['x'][i]+d['dx'],1),round(d['z'][i]+d['dz'],1)] for i in range(0,len(d['x']),6)],gap=30,size=[os.path.getsize(R+f+K+'.png') for f in('height','plants','far')]))
wr('loop.json',json.dumps(A,separators=(',',':')));k=[p.get('key') for p in A['parts']];print('landscape',k.index('CA')+1,'to',k.index('CJ')+1)
T=lambda k,wet,crops,beast='',x='':" inland({key:'%s',electric:1,birney:'cct',rail3:1,steamToo:1,wet:%s,%scrops:{%s},beast:[%s]}),\n"%(k,wet,x,crops,beast or "'cow','horse'")
P=",\n // Central California Traction, Stockton by Lodi Junction to Sacramento, metres from 4000000, and the branch into Lodi, from 4100000 (traction.js)\n"+"".join([
 T('CA',-.1,'cherry:.2,row:.24,hay:.3,vines:.12,pasture:.14','',"main:{a:0,b:3400,half:[[0,11],[590,8.4],[1290,7.3]],walk:2000,rows:[[0,590,.95],[600,1270,.4],[1290,1960,.12]]},streets:[[0,3400]],"),
 T('CB',-.1,'cherry:.26,vines:.36,hay:.2,row:.08,pasture:.1',"'horse','cow'"),
 T('CC',0,'vines:.62,cherry:.14,hay:.12,pasture:.12',"'horse','cow'"),
 T('CD',-.1,'vines:.4,hay:.3,pasture:.3'),
 T('CE',-.2,'hay:.4,pasture:.54,vines:.06',"'cow','sheep','horse'"),
 T('CF',-.1,'pasture:.55,hay:.4,vines:.05',"'cow','sheep','horse'"),
 T('CG',-.1,'hay:.3,vines:.3,pasture:.3,berries:.1'),
 T('CH',-.2,'vines:.4,berries:.24,hay:.24,pasture:.12'),
 T('CI',-.1,'vines:.24,berries:.16,hay:.36,pasture:.24','',"main:{a:3950,b:7500,half:7.3,walk:7500,rows:[[3950,7500,.05]]},streets:[[3950,7500]],"),
 T('CK',.1,'hay:.6,pasture:.4','',"main:{a:0,b:7245,half:[[0,7.3],[5700,8.4]],walk:7245,rows:[[0,5700,.04],[5700,6500,.16],[6500,7245,.95]]},streets:[[0,7245]],"),
 T('CJ',0,'vines:.7,cherry:.1,hay:.1,pasture:.1',"'horse','cow'","main:{a:1950,b:3865,half:[[1950,7.3],[3085,9]],walk:3865,rows:[[2700,3085,.1],[3110,3840,.85]]},streets:[[1950,3865]],")]).rstrip(',\n')
s=rd('parts.js');i=s.index('const LINES=');q=s.rindex(')}',0,i);assert "key:'RBG'" in s[q-900:q] and s[q+2:i].strip()=='';s=s[:q]+P+s[q:]
j=s.index('const lineOf');e=s.rindex('];',0,j);H=lambda a,b,st:'['+','.join(f'{a+st*n:g}' for n in range(b))+']'
L=",\n (n=>({id:'traction',name:'Stockton by Lodi to Sacramento',by:'Central California Traction',a:n,b:n+9,electric:1,stop:7.24,at:4e6,dest:'SACRAMENTO - LODI - STOCKTON',hours:%s}))(PARTS.findIndex(p=>p.key==='CA')),\n (n=>({id:'lodicar',name:'Lodi Junction to Lodi',by:'Central California Traction',a:n,b:n,electric:1,stop:7.24,at:41e5,dest:'LODI',hours:%s}))(PARTS.findIndex(p=>p.key==='CJ'))"%(H(6.25,8,2),H(6,33,.5))
s=s[:e].rstrip().rstrip(',')+L+s[e:];wr('parts.js',s)
ed('index.html','<script src="calls.js">','<script src="traction.js"></script><script src="calls.js">')
ed('plan.js','altamont:1,','altamont:1,traction:1,lodicar:1,')
W=[['Lodi Junction','Lodi Junction (Lodi car)',1,.02],['Stockton (Traction car)','Weber and California (Key Center and Aurora car)',2,.08],['Stockton (Traction car)','Main and California (Key Stockton Main car)',2,.11],['Stockton (Traction car)','Main and California (Key Vine and Ophir car)',2,.1],['Stockton (Traction car)','Main and Sutter (Key Stockton California car)',2,.08],['Stockton (Traction car)','Weber and San Joaquin (Key Stockton Poplar car)',2,.08],['Weber and Aurora (Traction car)','Weber and Sacramento (Key Stockton Poplar car)',1,.06],['Weber and Aurora (Traction car)','Weber and Grant (Key Center and Aurora car)',1,.06],['Weber and Aurora (Traction car)','Stockton',4,.19],['Wilson Way (Traction car)','East and Waterloo (Key Sunnyside car)',2,.07]]
s=rd('plan.js');a='...SJWALK,';assert s.count(a)==1;wr('plan.js',s.replace(a,a+json.dumps(W,separators=(',',':'))[1:-1]+','))

s=rd('main.js');assert 'W:610,H:626' in s;wr('main.js',s.replace('W:610,H:626','W:750,H:1160'));shutil.copy('/work/net/wide2/wide.png',R+'wide.png')

import glob
for f in glob.glob('/work/net/mapsq/map*.jpg'):shutil.copyfile(f,R+os.path.basename(f))
ed('map.js','const SHEETS={','const SHEETS={cct:[36000,168500,36000,77500],');ed('map.js',"k=g>=333e4&&g<338e4?'ri'","k=g>=4e6?'cct':g>=333e4&&g<338e4?'ri'")
ed('map.js','[0,-2,1,-2]]','[0,-2,1,-2],[0,2,1,2]]');ed('map.js','[3,4,4,6]]','[3,4,4,6],[3,7,4,8],[2,8,2,10],[3,9,3,10]]')
ed('pace.js','[3706503,10]]}','[3706503,10],[4000000,12],[4003400,25],[4004300,48],[4024000,40],[4026000,48],[4038800,30],[4041200,48],[4054000,42],[4056200,48],[4075300,30],[4076100,18],[4083600,10],[4100000,30],[4101950,12]]}') # an estimate: 53 miles in nearly two hours with the stops
ed('crops.js',"['delta',/^(WH|WI|SK)/]","['delta',/^(WH|WI|SK|CA$)/]")
