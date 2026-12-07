import numpy as np,os,json,sys
from PIL import Image
from scipy import ndimage as ndi
U='/mnt/user-data/uploads/'
def load(f):
    im=Image.open(U+f).convert('RGB');a=np.array(im).astype(int)
    bg=(a.min(2)>=236);lab,n=ndi.label(bg);b=set(lab[0])|set(lab[-1])|set(lab[:,0])|set(lab[:,-1]);b.discard(0)
    fg=~np.isin(lab,list(b));fg=ndi.binary_opening(fg,iterations=1);fg=ndi.binary_fill_holes(fg)
    return im,fg
def valleys(prof,n,lo,hi,win):
    W=hi-lo;cuts=[lo]
    p=ndi.uniform_filter1d(prof.astype(float),9)
    for k in range(1,n):
        c=int(lo+k*W/n);a=max(lo+1,c-win);b=min(hi-1,c+win);cuts.append(a+int(np.argmin(p[a:b])))
    cuts.append(hi);return cuts
def cells(f,nrow,ncol):
    im,fg=load(f);H,W=fg.shape
    ys=np.where(fg.any(1))[0];xs=np.where(fg.any(0))[0];y0,y1=ys[0],ys[-1]+1;x0,x1=xs[0],xs[-1]+1
    rc=valleys(fg[:, :].sum(1),nrow,y0,y1,int((y1-y0)/nrow*.18))
    out=[]
    for r in range(nrow):
        band=fg[rc[r]:rc[r+1]]
        cc=valleys(band.sum(0),ncol,x0,x1,int((x1-x0)/ncol*.2))
        row=[]
        for c in range(ncol):
            m=np.zeros_like(fg);m[rc[r]:rc[r+1],cc[c]:cc[c+1]]=fg[rc[r]:rc[r+1],cc[c]:cc[c+1]]
            lab,n=ndi.label(ndi.binary_dilation(m,iterations=3));
            if n==0:row.append(None);continue
            sz=ndi.sum(m,lab,range(1,n+1));keep=[i+1 for i in range(n) if sz[i]>=sz.max()*.02]
            mm=m&np.isin(lab,keep);ys_,xs_=np.where(mm);a=np.dstack([np.array(im),(mm*255).astype(np.uint8)])
            row.append(Image.fromarray(a[ys_.min():ys_.max()+1,xs_.min():xs_.max()+1].astype(np.uint8),'RGBA'))
        out.append(row)
    return out
if __name__=='__main__':
    os.makedirs('art',exist_ok=True)
    K=['f1','f2','f3','f4','f5','m1','m2','m3','m4','m5']
    FULL={'angel':('8034ed6c-image.png',2,5),'demon':('e045a14a-image.png',2,6),'beach':('b2fecd9c-image.png',2,5),'kimono':('800636e4-image.png',2,5),'gown':('7d172a62-image.png',2,5)}
    for st,(f,nr,nc) in FULL.items():
        g=cells(f,nr,nc)
        for r in range(2):
            for c in range(5):
                if g[r][c]:g[r][c].save(f'art/F_{st}_{K[r*5+c]}.png')
    QS={'angel':('feed9575-image.png',0),'demon':('feed9575-image.png',2),'beach':('b6967c25-image.png',0),'kimono':('b6967c25-image.png',2)}
    q6=cells('feed9575-image.png',4,5);q7=cells('b6967c25-image.png',4,5);q8=cells('ee2bbce9-image.png',2,5)
    for st,g,r0 in (('angel',q6,0),('demon',q6,2),('beach',q7,0),('kimono',q7,2),('gown',q8,0)):
        for r in range(2):
            for c in range(5):
                if g[r0+r][c]:g[r0+r][c].save(f'art/Q_{st}_{K[r*5+c]}.png')
    q9=cells('6aa4612c-image.png',2,10)
    for r in range(2):
        for c in range(5):
            for j,nm in enumerate(('s','w')):
                if q9[r][c*2+j]:q9[r][c*2+j].save(f'art/QB{nm}_{K[r*5+c]}.png')
    bf=cells('e3505f01-image.jpg',1,5);bm=cells('d6b35771-image.jpg',1,5)
    for c in range(5):
        bf[0][c].save(f'art/F_base_{K[c]}.png');bm[0][c].save(f'art/F_base_{K[5+c]}.png')
