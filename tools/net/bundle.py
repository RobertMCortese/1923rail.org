"""The Claude page holds at most 512 files: joins neighbouring scripts into bundles. python3 bundle.py PUBC"""
import sys,os,re
D=sys.argv[1].rstrip('/')+'/';s=open(D+'index.html').read()
for name,a,b in[('lines.js','msrlines.js','ferrylines.js'),('b_town.js','buildings.js','homes.js'),('b_lines.js','cable.js','losaltos.js'),('b_you.js','phone.js','vr.js'),('b_scene.js','cattails.js','ferryride.js')]:
    A,B=[f'<script src="{f}"></script>' for f in(a,b)];i=s.index(A);j=s.index(B)+len(B);F=re.findall(r'<script src="([\w.]+)"></script>',s[i:j]);assert re.sub(r'<script src="[\w.]+"></script>|\s','',s[i:j])=='',s[i:j]
    open(D+name,'w').write('\n;\n'.join(open(D+f).read() for f in F));s=s[:i]+f'<script src="{name}"></script>'+s[j:]
    for f in F:os.remove(D+f)
    print(name,len(F))
open(D+'index.html','w').write(s)
# the station calls as plain sound files instead of text: a quarter smaller (this page holds 256 MiB)
import base64,json
c=D+'calls.js';t=open(c).read();a="fetch('call/'+n+'.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer)";assert t.count(a)==1
open(c,'w').write(t.replace(a,"fetch('call/'+n+'.mp3',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()})"))
for f in os.listdir(D+'call'):
    if f.endswith('.json'):open(D+'call/'+f[:-4]+'mp3','wb').write(base64.b64decode(json.load(open(D+'call/'+f))));os.remove(D+'call/'+f)
print('MiB',round(sum(os.path.getsize(os.path.join(d,x)) for d,_,F in os.walk(D) for x in F)/2**20,1),'of 256, files',sum(len(F) for _,_,F in os.walk(D)))

# the free books do not fit beside the rest (this page holds 512 files and 256 MiB): a rider's own .txt still works, and a line says where the others are
b=D+'book.js'
if 'const BOOKS=[];' not in open(b).read():
    import re,shutil
    t=open(b).read();t,n=re.subn(r'const BOOKS=\[.*?\n\];','const BOOKS=[];',t,count=1,flags=re.S);assert n==1
    a="if(BOOKS.length)e.append(";assert t.count(a)==1
    t=t.replace(a,"if(!BOOKS.length)e.append(el('p',{textContent:'The twelve free books are on 1923rail.org.'}));"+a);open(b,'w').write(t);shutil.rmtree(D+'books',ignore_errors=True)
