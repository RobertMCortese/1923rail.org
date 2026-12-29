"""The Claude page holds at most 512 files: joins neighbouring scripts into bundles. python3 bundle.py PUBC"""
import sys,os,re
D=sys.argv[1].rstrip('/')+'/';s=open(D+'index.html').read()
for name,a,b in[('lines.js','msrlines.js','stnet.js'),('b_town.js','buildings.js','homes.js'),('b_lines.js','cable.js','losaltos.js')]:
    A,B=[f'<script src="{f}"></script>' for f in(a,b)];i=s.index(A);j=s.index(B)+len(B);F=re.findall(r'<script src="([\w.]+)"></script>',s[i:j]);assert re.sub(r'<script src="[\w.]+"></script>|\s','',s[i:j])=='',s[i:j]
    open(D+name,'w').write('\n;\n'.join(open(D+f).read() for f in F));s=s[:i]+f'<script src="{name}"></script>'+s[j:]
    for f in F:os.remove(D+f)
    print(name,len(F))
open(D+'index.html','w').write(s)
