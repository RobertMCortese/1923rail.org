"""The Claude page holds at most 512 files: joins neighbouring scripts into bundles. python3 bundle.py PUBC"""
import sys,os,re
D=sys.argv[1].rstrip('/')+'/';s=open(D+'index.html').read()
for name,a,b in[('lines.js','msrlines.js','stnet.js'),('b_town.js','buildings.js','homes.js'),('b_lines.js','cable.js','losaltos.js')]:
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
