import json,os,numpy as np
R='/work/ride/';M=json.load(open(R+'loop.json'));d=json.load(open(R+'lineD1.json'))
sm={'Orby','Wilder','Gordola','Majors'}
p=dict(key='D1',base=1400000.0,len=(len(d['x'])-1)*5,dx=d['dx'],dz=d['dz'],nx=d['nx'],nz=d['nz'],tunnels=[],stations=[[n,s,1 if n in('Davenport','Gordola') else 0,int(n in sm)] for n,s in d['stations']],pts=[[round(d['x'][i]+d['dx'],1),round(d['z'][i]+d['dz'],1)] for i in range(0,len(d['x']),6)],gap=30,size=[os.path.getsize(R+f) for f in('heightD1.png','plantsD1.png','farD1.png')])
M['parts']=[q for q in M['parts'] if q.get('key')!='D1']+[p];M['parts'].sort(key=lambda q:q['base']);json.dump(M,open(R+'loop.json','w'),separators=(',',':'));print(len(M['parts']),p['len'])
T=json.load(open(R+'townD1.json'));L=np.c_[d['x'],d['z']]
if not T.get('lanes'):
    out=[];D=L[18450//5]
    for r in T['roads']:
        P=np.array(r['p'])[:,:2];town=P[:,0].mean()+d['dx']>-3950;dv=np.hypot(*(P-D).T).min()<520
        if r['k']=='street' and not town and not dv:r['k']='road'
        r['w']=min(r['w'],5.2 if r['k']=='road' else 8.6);out.append(r)
    T['roads']=out;T['lanes']=1;json.dump(T,open(R+'townD1.json','w'),separators=(',',':'))
import collections;print(collections.Counter(r['k'] for r in T['roads']),len(T['houses']))
