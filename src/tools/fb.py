import numpy as np
from PIL import Image
from scipy import ndimage as ndi
def ext(fn,keys,ymax=None):
    im=Image.open('/mnt/user-data/uploads/'+fn).convert('RGB');a=np.array(im).astype(int)
    if ymax:a=a[:ymax];im=im.crop((0,0,im.width,ymax))
    H,W=a.shape[:2]
    bgm=a.min(2)>=247;l,n=ndi.label(bgm);bd=set(l[0])|set(l[-1])|set(l[:,0])|set(l[:,-1]);bd.discard(0)
    fg=~np.isin(l,list(bd))
    p=ndi.uniform_filter1d(fg.sum(0).astype(float),9);cuts=[0]
    for k in range(1,5):
        c=int(W*k/5);w=int(W/5*.3);lo,hi=c-w,c+w;cuts.append(lo+int(np.argmin(p[lo:hi])))
    cuts.append(W);print(fn,cuts)
    for c,k in enumerate(keys):
        m=np.zeros_like(fg);m[:,cuts[c]:cuts[c+1]]=fg[:,cuts[c]:cuts[c+1]]
        l2,n2=ndi.label(ndi.binary_dilation(m,iterations=2));sz=ndi.sum(m,l2,range(1,n2+1))
        keep=[i+1 for i in range(n2) if sz[i]>=sz.max()*.2];mm=m&np.isin(l2,keep)
        l3,n3=ndi.label(mm);sl=ndi.find_objects(l3);ar=ndi.sum(mm,l3,range(1,n3+1));bi=int(np.argmax(ar));top=sl[bi][0].start
        for j in range(n3):
            if j!=bi and sl[j][0].stop<top+80 and ar[j]<ar[bi]*.05:mm[l3==j+1]=False
        ys,xs=np.where(mm);arr=np.dstack([np.array(im),(mm*255).astype(np.uint8)])[ys.min():ys.max()+1,xs.min():xs.max()+1]
        Image.fromarray(arr.astype(np.uint8),'RGBA').save(f'art/F_base_{k}.png')
ext('e3505f01-image.jpg',['f1','f2','f3','f4','f5'],ymax=625)
ext('d6b35771-image.jpg',['m1','m2','m3','m4','m5'])
sh=Image.new('RGB',(200*10,400),(60,60,80))
for i,k in enumerate(['m1','m2','m3','m4','m5','f1','f2','f3','f4','f5']):
    x=Image.open(f'art/F_base_{k}.png');x.thumbnail((196,396));sh.paste(x,(i*200,0),x)
sh.save('/tmp/fb.png')
