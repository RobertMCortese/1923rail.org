import sys
from PIL import Image
o,c=sys.argv[1],int(sys.argv[2]);I=[Image.open(f).convert('RGB') for f in sys.argv[3:]];w,h=I[0].size;r=-(-len(I)//c);S=Image.new('RGB',(w*c,h*r))
for i,a in enumerate(I):S.paste(a,((i%c)*w,(i//c)*h))
S.save(o)
