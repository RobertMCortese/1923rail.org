cd /work/net; export LINE=hay; python3 fre_prep.py I1 | tail -1 | tail -c 60 && python3 fre_steam.py I1 | tail -2; python3 fre_fix.py I1 --new; python3 -c "
from PIL import Image;i=Image.open('/tmp/w/planI1.png');i.resize((i.width*3//4,i.height*3//4)).save('/tmp/w/planO.png')"
