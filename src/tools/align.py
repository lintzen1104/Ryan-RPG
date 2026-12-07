import numpy as np
from PIL import Image
K=['m1','m2','m3','m4','m5','f1','f2','f3','f4','f5']
def info(im):
    a=np.array(im)[:,:,3]>40;ys=np.where(a.any(1))[0];h=ys[-1]-ys[0]+1;top=ys[0]
    r=a[top:top+int(h*.2)];xs=np.where(r.any(0))[0];hw=xs[-1]-xs[0]+1;hc=(np.where(r)[1]).mean()
    return h,hw,hc
out=[]
for k in K:
    s=Image.open(f'art/QBs_{k}.png');w=Image.open(f'art/QBw_{k}.png')
    hs,ws_,cs=info(s);hw_,ww,cw=info(w)
    # scale walk so head-region width matches, clamped
    r=max(.88,min(1.12,ws_/ww));w2=w.resize((round(w.width*r),round(w.height*r)),Image.LANCZOS);hw2,_,cw2=info(w2)
    # common canvas: head center aligned, bottoms aligned
    L=max(cs,cw2);R=max(s.width-cs,w2.width-cw2);Hh=max(s.height,w2.height);Wd=int(L+R+2)
    res=[]
    for im,c in ((s,cs),(w2,cw2)):
        cv=Image.new('RGBA',(Wd,Hh),(0,0,0,0));cv.paste(im,(int(round(L-c)),Hh-im.height),im);res.append(cv)
    res[0].save(f'art/QBs2_{k}.png');res[1].save(f'art/QBw2_{k}.png');out.append((k,r,res[0].size))
    print(k,round(r,2),res[0].size,s.size,w.size)
sh=Image.new('RGB',(190*10,420),(70,70,90))
for i,k in enumerate(K):
    a=Image.open(f'art/QBs2_{k}.png');b=Image.open(f'art/QBw2_{k}.png')
    a.thumbnail((186,200));b.thumbnail((186,200));sh.paste(a,(i*190,0),a);sh.paste(b,(i*190,210),b)
sh.save('/tmp/al.png')
