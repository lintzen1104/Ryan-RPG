import sys,numpy as np
from PIL import Image,ImageFilter
im=Image.open(sys.argv[1]).convert('RGB');a=np.asarray(im).astype(np.float32)/255
lum=a.max(2,keepdims=True);br=np.clip((lum-0.55)/0.45,0,1)*a
b=Image.fromarray((br*255).astype(np.uint8))
g1=np.asarray(b.filter(ImageFilter.GaussianBlur(8))).astype(np.float32)/255;g2=np.asarray(b.filter(ImageFilter.GaussianBlur(28))).astype(np.float32)/255
o=1-(1-a)*(1-np.clip(g1*1.2+g2*1.4,0,1))
# vignette
H,W=o.shape[:2];y,x=np.mgrid[0:H,0:W];v=1-0.45*(((x-W/2)/(W/2))**2+((y-H/2)/(H/2))**2)
o=np.clip(o*v[...,None],0,1)
Image.fromarray((o*255).astype(np.uint8)).save(sys.argv[2],quality=84)
