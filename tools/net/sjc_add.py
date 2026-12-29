"""Joins the ten San Jose city lines to loop.json and writes sjlines.json: for every landscape the paved street, the shops along it and the lots of the middle of town."""
import json,os,re,numpy as np
import sjc_def as D
R='/work/ride/';M=json.load(open(R+'loop.json'));T1=[('First and Santa Clara',320),('Fourth and Santa Clara',645),('Tenth and Santa Clara',1325),('Seventeenth and Santa Clara',1985),('Twenty-fourth and Santa Clara',2680),('King Road',3880)]
M['parts']=[q for q in M['parts'] if not str(q.get('key','')).startswith('J')]
for q in M['parts']:
    if q.get('key')=='T1':q['stations']=[[n,s,0 if n!='King Road' else q['stations'][-1][2],1] for n,s in T1]
d=json.load(open(R+'lineT1.json'));d['stations']=[[n,s] for n,s in T1];json.dump(d,open(R+'lineT1.json','w'),separators=(',',':'))
biz=np.array(json.load(open('/tmp/w/net/sjc/biz.json')))
def full(x,z,k):   # (how full of shops, half the street, dirt)
    sc=abs((x-9601)*-.524+(z-25647)*.852)   # metres off Santa Clara Street
    if k=='T1':fs=0
    fs=abs((x-9601)*.852+(z-25647)*.524) # metres off First Street
    if z>26700 and x<5000:return(.85 if 4560<x<4950 else .1,8,0)
    if x<6300 and k=='scl':return(.02,8,0)
    if x<9000 and k=='scl':return(.6 if x>8822 else .02,11.2,0)
    if sc<30 and k not in('nag','glen','cot','wil','sev') and 9000<x<10560:return(.95 if x<9881 else .6,11.2,0)
    if sc<60 and x<12720 and k in('scl','ten','lin'):return(.18,11.2,0)
    if fs<60 and k in('cot','wil','sev') and 23960<z<26450:return(.95 if 25000<z<26000 else .6 if z>24690 else .25,11.2 if z>24690 else 9.5,0)
    if k=='lin':return(0,5.5,1)
    if abs(x-9478)<130 and 25200<z<25950:return(.7,8.5,0)
    if 9400<x<9900 and z>25250 and z<25700:return(.6,8,0)
    if k in('wil','glen') and 21990<z<22600 and x<9300:return(.35,8,0)
    if k in('wil','glen') and z<23300 and x<9500 or k=='nag' and x<7750:return(.01,6.5,1)
    if z<23300 or x<8000:return(.02,7.5,0)
    return(.03,7.5,0)
out={}
for key,a,b,_ in D.parts():
    k=D.LOF[key];d=json.load(open(R+f'line{key}.json'));base=D.ID[k][1]+d['s0'];P=np.c_[d['x'],d['z']]+[d['dx'],d['dz']]
    p=dict(key=key,base=float(base),len=(len(d['x'])-1)*5,dx=d['dx'],dz=d['dz'],nx=d['nx'],nz=d['nz'],tunnels=[],stations=[[n,s,0,1] for n,s in d['stations']],pts=[[round(x,1),round(z,1)] for x,z in P[::6]],gap=30,size=[os.path.getsize(R+f+key+'.png') for f in('height','plants','far')])
    M['parts'].append(p);F=[full(x,z,k) for x,z in P];rows=[];half=[];dirt=[];dbl=[]
    for i,(f,h,m) in enumerate(F):
        s=i*5
        if rows and rows[-1][2]==f:rows[-1][1]=s
        else:
            if rows:rows[-1][1]=s
            rows.append([s,s,f])
        if not half or half[-1][1]!=h:half.append([s,h])
        if m:
            if dirt and dirt[-1][1]==s-5:dirt[-1][1]=s
            else:dirt.append([s,s])
        x,z=P[i]
        if (h==11.2 and (k in('scl','ten','lin') or 24690<z<26010)):dbl.append(s)
    n=[int(dbl[0]),int(dbl[-1])] if len(dbl)>50 else None
    m=np.min(np.hypot(biz[:,None,0]-P[None,::2,0],biz[:,None,1]-P[None,::2,1]),axis=1);near=biz[m<430]
    out[key]=dict(rows=rows,half=half,dirt=dirt,double=n,biz=near.tolist(),len=p['len']);print(key,base,p['len'],rows,half,dirt,n,len(near))
M['parts'].sort(key=lambda q:q['base']);json.dump(M,open(R+'loop.json','w'),separators=(',',':'))
# the business lots are the same for every landscape: one list, and each landscape takes those near it
js='// Written by tools/net/sjc_add.py: pavement and shops along the San Jose city lines, and the brick shops of the streets round First and Santa Clara (places estimated).\nconst SJMAIN='+json.dumps({k:{a:b for a,b in v.items() if a!='biz'} for k,v in out.items()},separators=(',',':'))+';\nconst SJSHOPS='+json.dumps([[round(x,1),round(z,1),round(r,2)] for x,z,r in biz],separators=(',',':'))+';\n'
open(R+'sjlots.js','w').write(js);print(len(js),[q.get('key') for q in M['parts']])

# short walks between stops of different lines
P=[]
for q in M['parts']:
    if not q.get('key') or q['key'] not in('9','10','C1','S1','M1','W1','T1') and not q['key'].startswith('J'):continue
    for st in q['stations']:
        i=min(int(st[1]/30),len(q['pts'])-1);P.append((st[0],q['base'],q['key'],q['pts'][i]))
W=[];seen=set()
for i,a in enumerate(P):
    for b in P[i+1:]:
        r=float(np.hypot(a[3][0]-b[3][0],a[3][1]-b[3][1]))*1.15
        if a[0]==b[0] or r>210 or not(a[2][0] in 'JT' or b[2][0] in 'JT') or (a[2] in('J1','J2') and b[2] in('J1','J2')) or a[2]==b[2] or (a[0],b[0]) in seen:continue
        seen.add((a[0],b[0]));W.append([a[0],b[0],max(1,round(r/78)),round(r/1609,2)])
names={p[0] for p in P}
print(len(W),[w for w in W if not(w[0].endswith('car)') and w[1].endswith('car)'))])
open(R+'sjlots.js','a').write('const SJWALK='+json.dumps(W,separators=(',',':'))+';\n')
