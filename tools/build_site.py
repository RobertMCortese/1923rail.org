"""Puts the scripts and the page from src/ into site/: python3 tools/build_site.py
Each script gets its second, pausable form (tools/net/slices.js) so that the next landscape can be built bit by bit while riding.
The landscapes, sounds and maps already in site/ stay as they are; their sizes are read from site/index.html. Needs Node.js."""
import hashlib,os,re,shutil,subprocess,tempfile
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));A,B=R+'/src/',R+'/site/'
T=tempfile.mkdtemp()+'/'
for f in os.listdir(A):
    if f.endswith('.js'):shutil.copy(A+f,T+f)
subprocess.run(['node',R+'/tools/net/slices.js',T],check=True)
for f in os.listdir(T):shutil.copy(T+f,B+f)
shutil.rmtree(T)
packed=re.search(r'<script>window\.PACKED=.*?</script>',open(B+'index.html',encoding='utf8').read(),re.S)[0]
s=re.sub(r'https://cdn\.jsdelivr[^"]*babylon\.js','babylon.js',open(A+'index.html',encoding='utf8').read())
i=s.index('<script src="sjlots.js"');s=s[:i]+packed+s[i:]
v=lambda f:hashlib.sha256(open(B+f,'rb').read()).hexdigest()[:8]
s=re.sub(r'(<script src=")([\w./-]+\.js)"',lambda m:f'{m[1]}{m[2]}?v={v(m[2])}"',s)
open(B+'index.html','w',encoding='utf8').write(s)
