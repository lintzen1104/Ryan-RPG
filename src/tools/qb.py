import numpy as np
from PIL import Image
from scipy import ndimage as ndi
im=Image.open('/mnt/user-data/uploads/6aa4612c-image.png').convert('RGB');a=np.array(im).astype(int)
cuts=[0,199,375,525,670,839,986,1155,1293,1430,1536]
K=[['f1','f2','f3','f4','f5'],['m1','m2','m3','m4','m5']]
rows=[(0,505),(505,1024)]
for r,(y0,y1) in enumerate(rows):
    for c in range(10):
        x0,x1=cuts[c],cuts[c+1];sub=a[y0:y1,x0:x1]
        bgm=sub.min(2)>=236;l,n=ndi.label(bgm);bd=set(l[0])|set(l[-1])|set(l[:,0])|set(l[:,-1]);bd.discard(0)
        fg=~np.isin(l,list(bd));fg=ndi.binary_opening(fg,iterations=1)
        l2,n2=ndi.label(ndi.binary_dilation(fg,iterations=2));sz=ndi.sum(fg,l2,range(1,n2+1));big=int(np.argmax(sz))+1
        keep=[i+1 for i in range(n2) if sz[i]>=sz.max()*.03]
        mm=fg&np.isin(l2,keep);mm=ndi.binary_fill_holes(mm)
        ys,xs=np.where(mm);arr=np.dstack([sub.astype(np.uint8),(mm*255).astype(np.uint8)])[ys.min():ys.max()+1,xs.min():xs.max()+1]
        Image.fromarray(arr,'RGBA').save(f'art/QB{"sw"[c%2]}_{K[r][c//2]}.png')
sh=Image.new('RGB',(200*10,420),(60,60,80))
ks=K[1]+K[0]
for i,k in enumerate(ks):
    for j,n in enumerate(('QBs','QBw')):
        x=Image.open(f'art/{n}_{k}.png');x.thumbnail((196,200));sh.paste(x,(i*200,j*210),x)
sh.save('/tmp/qb.png')
