import json,os,numpy as np
R='/work/ride/';M=json.load(open(R+'loop.json'));sm={'Carnadero','Plantel','Sawyer','Fep','Hudner','Duri','Agate'};SD={'Hollister':1,'Tres Pinos':1}
base=1600000.
for key in('H1','H2'):
    d=json.load(open(R+f'line{key}.json'));p=dict(key=key,base=base+d['s0'],len=(len(d['x'])-1)*5,dx=d['dx'],dz=d['dz'],nx=d['nx'],nz=d['nz'],tunnels=[],stations=[[n,s,SD.get(n,0),int(n in sm)] for n,s in d['stations']],pts=[[round(d['x'][i]+d['dx'],1),round(d['z'][i]+d['dz'],1)] for i in range(0,len(d['x']),6)],gap=30,size=[os.path.getsize(R+f+key+'.png') for f in('height','plants','far')])
    M['parts']=[q for q in M['parts'] if q.get('key')!=key]+[p];print(key,p['base'],p['len'],p['stations'])
M['parts'].sort(key=lambda q:q['base']);json.dump(M,open(R+'loop.json','w'),separators=(',',':'))
