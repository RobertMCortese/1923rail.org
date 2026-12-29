"""Alameda: second track 4.4 m from the first; writes lineRB4..7.json and loop_al.json"""
import json,math,shutil
O='/tmp/w/rb/out/';P=[]
for k in('RB4','RB5','RB6','RB7'):
    d=json.load(open(f'/work/ride/line{k}.json'));q=d['steam'][0];x,z=d['x'],d['z'];n=len(x);nx,nz=[],[]
    for i in range(n):
        a,b=max(0,i-1),min(n-1,i+1);tx,tz=x[b]-x[a],z[b]-z[a];l=math.hypot(tx,tz);nx.append(round(x[i]-tz/l*4.4,2));nz.append(round(z[i]+tx/l*4.4,2))
    q['x'],q['z']=nx,nz;print(k,d['stations'],(n-1)*5,[(len(t['x']),t.get('second'),t.get('el')) for t in d['steam']]);json.dump(d,open(O+f'line{k}.json','w'),separators=(',',':'));P.append(json.load(open(f'/tmp/w/net/part{k}.json')))
json.dump(P,open(O+'loop_al.json','w'),separators=(',',':'))
