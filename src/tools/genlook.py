import base64,io,json
from PIL import Image
K=['f1','f2','f3','f4','f5','m1','m2','m3','m4','m5']
def enc(p,h,q):
    im=Image.open(p).convert('RGBA');w=max(1,round(im.width*h/im.height));im=im.resize((w,h),Image.LANCZOS)
    b=io.BytesIO();im.save(b,'WEBP',quality=q,method=4);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
D={}
for st in ('beach','kimono','gown','angel','demon'):
    D[st]={k:[enc(f'art/F_{st}_{k}.png',520,76),enc(f'art/Q_{st}_{k}.png',280,80)] for k in K}
js='window.LOOKART='+json.dumps(D)+';\n'
open('/home/claude/ryan.github.io/src/layers/layer_looks_data.js','w').write(js);print(len(js)//1024,'KB')
