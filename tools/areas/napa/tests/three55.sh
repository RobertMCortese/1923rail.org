# three.sh: file with lines "part|a|b|c" -> /tmp/w/o.jpg
i=0;while IFS='|' read -r K A B C;do i=$((i+1));bash /tmp/w/xp55.sh $((8610+i)) $K /tmp/w/o$i.jpg "a:$A" "b:$B" "c:$C" </dev/null 2>&1|grep -v "ready\|meshes"& done;wait
python3 -c "
from PIL import Image
I=[Image.open(f'/tmp/w/o{i}.jpg') for i in(1,2,3) if __import__(chr(111)+chr(115)).path.exists(f"/tmp/w/o{i}.jpg")];c=Image.new('RGB',(3600,2250));[c.paste(im,(0,750*i)) for i,im in enumerate(I)];c.resize((2000,1250)).save('/tmp/w/o.jpg')"
