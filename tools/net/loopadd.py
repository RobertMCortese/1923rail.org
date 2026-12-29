import json,os
R='/work/ride/';M=json.load(open(R+'loop.json'));d=json.load(open(R+'lineB1.json'))
sm={'Bonny Brae','Brackney','Glen Arbor','Newell Junction','Phillipshurst','Siesta','Fish Hatchery','Harris','Filbert'}
p=dict(key='B1',base=1200000.0,len=(len(d['x'])-1)*5,dx=d['dx'],dz=d['dz'],nx=d['nx'],nz=d['nz'],tunnels=[],stations=[[n,s,0,int(n in sm)] for n,s in d['stations']],pts=[[round(d['x'][i]+d['dx'],1),round(d['z'][i]+d['dz'],1)] for i in range(0,len(d['x']),6)],gap=30,size=[os.path.getsize(R+f) for f in('heightB1.png','plantsB1.png','farB1.png')])
M['parts']=[q for q in M['parts'] if q.get('key')!='B1']+[p];json.dump(M,open(R+'loop.json','w'),separators=(',',':'));print(len(M['parts']),p['len'])
# lanes of dirt everywhere but in the middle of Boulder Creek; the later house tracts are thinned
import numpy as np
T=json.load(open(R+'townB1.json'));L=np.c_[d['x'],d['z']];C=L[11700//5]+[-40,0]
if not T.get('lanes'):
    out=[]
    for r in T['roads']:
        P=np.array(r['p'])[:,:2];dc=np.hypot(*(P-C).T).min();dl=min(np.hypot(*(L-p).T).min() for p in P[::4])
        n=np.hypot(*np.diff(P,axis=0).T).sum()
        if r['k']=='street' and dc>420:
            if dl>420 and n<260:continue
            r['k']='road'
        if r['k']=='road':r['w']=min(r['w'],5.0)
        else:r['w']=min(r['w'],8.4)
        out.append(r)
    print('roads',len(T['roads']),len(out));T['roads']=out;T['lanes']=1;json.dump(T,open(R+'townB1.json','w'),separators=(',',':'))
