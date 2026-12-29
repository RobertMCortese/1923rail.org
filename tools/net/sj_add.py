import json,os,numpy as np
R='/work/ride/';M=json.load(open(R+'loop.json'));SD={'McKee Road':1,'Mabury Road':1,'Berryessa Road':1,'Capitol Avenue':1,'White Road':-1,'Penitencia Creek':-1,'Alum Rock Avenue':1,'Alum Rock Park':1}
base=1700000.
for key in('T1','T2','T3'):
    d=json.load(open(R+f'line{key}.json'));p=dict(key=key,base=base+d['s0'],len=(len(d['x'])-1)*5,dx=d['dx'],dz=d['dz'],nx=d['nx'],nz=d['nz'],tunnels=[],stations=[[n,s,SD.get(n,0),int(n!='Alum Rock Park')] for n,s in d['stations']],pts=[[round(d['x'][i]+d['dx'],1),round(d['z'][i]+d['dz'],1)] for i in range(0,len(d['x']),6)],gap=30,size=[os.path.getsize(R+f+key+'.png') for f in('height','plants','far')])
    M['parts']=[q for q in M['parts'] if q.get('key')!=key]+[p];print(key,p['base'],p['len'],p['stations'])
M['parts'].sort(key=lambda q:q['base']);json.dump(M,open(R+'loop.json','w'),separators=(',',':'))
