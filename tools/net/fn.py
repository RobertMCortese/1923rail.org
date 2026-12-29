import sys,re,glob
n=int(sys.argv[1]);d='/work/ride/'
for k in sys.argv[2:]:
  for f in sorted(glob.glob(d+'*.js')):
    s=open(f).read()
    for m in re.finditer(r'(?<![\w.])(?:W0\.|World\.prototype\.)?'+re.escape(k)+r'(?:=function)?\([\w,={}\[\] .:\'-]*\)\{',s): print('##',f[len(d):],s[m.start():m.start()+n],'\n')
