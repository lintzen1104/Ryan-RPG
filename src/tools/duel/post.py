import sys,numpy as np
from PIL import Image,ImageFilter,ImageEnhance
im=Image.open(sys.argv[1]).convert('RGB');im=ImageEnhance.Color(im).enhance(1.18)
a=np.asarray(im).astype(np.float32)/255;lum=a.max(2,keepdims=True);br=np.clip((lum-.75)/.25,0,1)*a
g=np.asarray(Image.fromarray((br*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(14))).astype(np.float32)/255
o=1-(1-a)*(1-np.clip(g*1.0,0,1));H,W=o.shape[:2];y,x=np.mgrid[0:H,0:W];v=1-.3*(((x-W/2)/(W/2))**2+((y-H/2)/(H/2))**2)
Image.fromarray((np.clip(o*v[...,None],0,1)*255).astype(np.uint8)).save(sys.argv[2],quality=82)
