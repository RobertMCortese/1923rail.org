"""The Claude page holds at most 512 files: joins the small scripts that only list lines and streets into one. python3 bundle.py PUBC"""
import sys,os
D=sys.argv[1].rstrip('/')+'/';F=['msrlines.js','msrnet.js','eblines.js','ebnet.js','rinet.js','alnet.js','stnet.js'];s=open(D+'index.html').read();T=[f'<script src="{f}"></script>' for f in F];i=s.index(T[0]);j=s.index(T[-1])+len(T[-1])
assert [t for t in s[i:j].replace('\n','').split('</script>') if t]==[t[:-9] for t in T],s[i:j]
open(D+'lines.js','w').write('\n;\n'.join(open(D+f).read() for f in F));open(D+'index.html','w').write(s[:i]+'<script src="lines.js"></script>'+s[j:])
for f in F:os.remove(D+f)
