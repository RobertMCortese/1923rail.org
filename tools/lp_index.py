"""loop.json: what the page needs to know about every landscape before it loads one."""
import sys;sys.path.insert(0,'/work')
import json,os,lp_parts as Q
LOOP=Q.LOOP;out=[]
for k,f,b in((0,'line.json',0),(1,'line2.json',14805.96)):
    d=json.load(open('ride/'+f));out.append(dict(base=b,len=(len(d['x'])-1)*d['step'],dx=d.get('dx',0),dz=d.get('dz',0),nx=d['nx'],nz=d['nz'],tunnels=d['tunnels'],stations=[[n,s,0,0] for n,s in d['stations']],pts=[[round(x+d.get('dx',0)),round(z+d.get('dz',0))] for x,z in list(zip(d['x'],d['z']))[::6]],gap=6*d['step']))
for key,a,b,st in Q.P:
    d=json.load(open(f'ride/line{key}.json'));out.append(dict(key=key,base=round(d['s0']+Q.G0,2),len=(len(d['x'])-1)*5,dx=d['dx'],dz=d['dz'],nx=d['nx'],nz=d['nz'],tunnels=[],stations=[[q[0],round(q[1]-d['s0']),q[2],1 if len(q)>3 else 0] for q in st],pts=[[round(x+d['dx']),round(z+d['dz'])] for x,z in list(zip(d['x'],d['z']))[::6]],gap=30,size=[os.path.getsize(f'ride/{f}{key}.png') for f in('height','plants','far')]))
json.dump(dict(loop=LOOP,parts=out),open('ride/loop.json','w'),separators=(',',':'));print([(p['base'],p['len'],len(p['stations'])) for p in out],os.path.getsize('ride/loop.json'))
