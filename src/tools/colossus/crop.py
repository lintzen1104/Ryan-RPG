import sys;sys.path.insert(0,'/tmp/col')
from spec import S,U
from PIL import Image,ImageDraw
import os
os.makedirs('/tmp/col/out',exist_ok=True)
prev=[]
for key,f,main,moves in S:
    im=Image.open(U+f+'-image.png').convert('RGB');W,H=im.size
    def cp(b):return im.crop((int(b[0]*W),int(b[1]*H),int(b[2]*W),int(b[3]*H)))
    m=cp(main);m.thumbnail((720,720));m.save(f'/tmp/col/out/{key}.webp',quality=82)
    row=[m.copy()]
    for i,(n,b) in enumerate(moves):
        c=cp(b);c.thumbnail((560,400));c.save(f'/tmp/col/out/{key}_m{i}.webp',quality=80);row.append(c)
    # preview row
    h=160;R=Image.new('RGB',(1600,h),(30,30,30));x=0
    for r in row:
        t=r.copy();t.thumbnail((400,h));R.paste(t,(x,0));x+=t.size[0]+4
        if x>1600:break
    prev.append(R)
P=Image.new('RGB',(1600,160*len(prev)));[P.paste(r,(0,i*160)) for i,r in enumerate(prev)];P.save('/tmp/col/prev.jpg',quality=70)
print(sum(os.path.getsize('/tmp/col/out/'+x) for x in os.listdir('/tmp/col/out'))//1024,'KB')
