"""python3 changed.py OLD NEW OUT.json : files that differ between two packed copies, in batches for publish_files (main.js first, index.html last)"""
import sys,os,json,hashlib
A,B,O=sys.argv[1:4];h=lambda f:hashlib.sha256(open(f,'rb').read()).hexdigest();L=[]
for d,_,F in os.walk(B):
    for f in F:
        p=os.path.join(d,f);r=os.path.relpath(p,B)
        if not os.path.exists(f'{A}/{r}') or h(p)!=h(f'{A}/{r}'):L.append((r,os.path.getsize(p)))
gone=[os.path.relpath(os.path.join(d,f),A) for d,_,F in os.walk(A) for f in F if not os.path.exists(os.path.join(B,os.path.relpath(os.path.join(d,f),A)))]
L.sort(key=lambda q:(q[0]=='index.html',q[0]!='main.js',not q[0].endswith('.js'),q[0]));T=[[]];s=0
for r,z in L:
    if s+z>50e6 or len(T[-1])>=100:T.append([]);s=0
    T[-1].append(r);s+=z
json.dump(T,open(O,'w'));print(len(L),'files',round(sum(z for _,z in L)/1e6),'MB',[len(t) for t in T],'gone',gone)
