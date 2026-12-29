"""The copy for a web server: python3 tosite.py PUB SITE. Copies what changed, uses the engine beside the page, and gives every script the first letters of its checksum,
so that a browser never keeps an old script with a new page. Prints the changed files."""
import sys,os,re,hashlib,filecmp,shutil,json,subprocess,tempfile
A,B=[a.rstrip('/')+'/' for a in sys.argv[1:3]];o=[]
# the scripts go out in their two forms, so that the next landscape can be built bit by bit while riding (slices.js here, beside this file)
J=tempfile.mkdtemp()+'/'
for f in os.listdir(A):
    if f.endswith('.js'):shutil.copy(A+f,J+f)
subprocess.run(['node',os.path.join(os.path.dirname(os.path.abspath(__file__)),'slices.js'),J],check=True)
for d,_,F in os.walk(A):
    for f in F:
        r=os.path.relpath(os.path.join(d,f),A)
        if r=='index.html':continue
        os.makedirs(os.path.dirname(B+r) or '.',exist_ok=True)
        q=J+r if os.path.exists(J+r) else A+r
        if not os.path.exists(B+r) or not filecmp.cmp(q,B+r,False):shutil.copy(q,B+r);o.append(r)
s=re.sub(r'https://cdn\.jsdelivr[^"]*babylon\.js','babylon.js',open(A+'index.html').read())
h=lambda f:hashlib.sha256(open(B+f,'rb').read()).hexdigest()[:8]
s=re.sub(r'(<script src=")([\w./-]+\.js)"',lambda m:f'{m[1]}{m[2]}?v={h(m[2])}"' if os.path.exists(B+m[2]) else m[0],s)
# the ride's page is ride.html on the server; index.html there is the landing page, with about, how, contribute, home.css and shots/ (project folder landing/site)
if not os.path.exists(B+'ride.html') or open(B+'ride.html').read()!=s:open(B+'ride.html','w').write(s);o.append('ride.html')
G='/work/project/landing/site/'
for d,_,F in os.walk(G):
    for f in F:
        r=os.path.relpath(os.path.join(d,f),G);os.makedirs(os.path.dirname(B+r) or '.',exist_ok=True)
        if not os.path.exists(B+r) or not filecmp.cmp(G+r,B+r,False):shutil.copyfile(G+r,B+r);o.append(r)
json.dump(sorted(o),open('/tmp/w/site_delta.json','w'));print(len(o),'changed',[f for f in sorted(o) if not f.startswith('pack/')])
