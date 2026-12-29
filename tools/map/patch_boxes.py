"""Lets map.js draw map squares from several boxes, and adds the ones to the southeast. python3 patch_boxes.py old_map.js new_map.js"""
import sys
s=open(sys.argv[1]).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a);s=s.replace(a,b)
r("if(o&&(i<o[0]||j<o[1]||i>o[2]||j>o[3]))continue;","if(!o.some(o=>i>=o[0]&&j>=o[1]&&i<=o[2]&&j<=o[3]))continue;")
r("put(65536,64,[-2,-1,1,1]);","put(65536,64,[[-2,-1,1,1],[0,-2,1,-2]]);")
r("put(16384,16,[-3,-2,2,4]);","put(16384,16,[[-3,-2,2,4],[0,-4,3,-1]]);")
open(sys.argv[2],'w').write(s)
