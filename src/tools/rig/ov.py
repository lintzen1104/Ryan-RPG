import sys
from PIL import Image, ImageDraw
f,cx,cz,osc,step=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),float(sys.argv[4]),float(sys.argv[5])
im=Image.open(f).convert('RGB'); W=im.width; s=W/osc; d=ImageDraw.Draw(im)
import math
def px(x):return W/2+(x-cx)*s
def pz(z):return W/2-(z-cz)*s
v=math.floor((cx-osc/2)/step)*step
while v<cx+osc/2:
    c=(255,0,0) if abs(v)<1e-6 else (120,180,255); d.line([(px(v),0),(px(v),W)],fill=c,width=1); d.text((px(v)+2,2),f"{v:.2f}",fill=(0,0,200)); v+=step
v=math.floor((cz-osc/2)/step)*step
while v<cz+osc/2:
    d.line([(0,pz(v)),(W,pz(v))],fill=(255,170,120),width=1); d.text((2,pz(v)-11),f"{v:.2f}",fill=(200,0,0)); v+=step
im.save(sys.argv[6],quality=88)
