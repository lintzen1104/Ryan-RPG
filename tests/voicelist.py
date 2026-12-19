# 匯出全部劇情台詞清單 → docs/voice/lines.tsv（檔名、場景、說話者、中文台詞、風格、日文台詞〔待填〕）
import os,sys
sys.argv=[sys.argv[0],'/tmp/_vl']
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'story.py')).read().split("with sync_playwright")[0])
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();pg.route('**/*',route)
    pg.goto('http://127.0.0.1:%d/index.html'%srv.server_port);pg.wait_for_function('typeof sxVoList=="function"')
    rows=pg.evaluate("()=>sxVoList()");b.close()
out=os.path.join(root,'docs','voice');os.makedirs(out,exist_ok=True)
JA={}
import glob
for fn in sorted(glob.glob(os.path.join(out,'ja','*.tsv'))):
    for ln in open(fn,encoding='utf-8'):
        k,_,v=ln.rstrip('\n').partition('\t')
        if k and v: JA[k]=v
with open(os.path.join(out,'lines.tsv'),'w',encoding='utf-8') as f:
    f.write("檔名\t場景\t說話者\t中文台詞\t風格\t日文台詞\n")
    for r in rows: f.write("\t".join(str(x).replace("\t"," ") for x in r)+"\t"+JA.get(str(r[0]),"")+"\n")
print(len(rows),'lines',sum(1 for r in rows if str(r[0]) in JA),'ja')
