import base64,io,json,sys
sys.path.insert(0,'/home/claude/ryan.github.io/src/tools')
from PIL import Image
def enc(p,h,q):
    im=Image.open(p).convert('RGBA');w=max(1,round(im.width*h/im.height));im=im.resize((w,h),Image.LANCZOS)
    b=io.BytesIO();im.save(b,'WEBP',quality=q,method=4);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
K=['f1','f2','f3','f4','f5','m1','m2','m3','m4','m5']
D={k:[enc(f'art/F_base_{k}.png',520,76),enc(f'art/QBs_{k}.png',280,80),enc(f'art/QBw_{k}.png',280,80)] for k in K}
open('/home/claude/ryan.github.io/src/layers/layer_looks_base.js','w').write('window.LOOKART=window.LOOKART||{};LOOKART.base='+json.dumps(D)+';\n')
