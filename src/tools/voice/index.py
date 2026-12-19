# 掃描 voice/ 與 bgm/，產生 voice/index.json、bgm/index.json（遊戲只播清單裡有的檔案）
import os,json
root=os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
for d in ["voice","bgm"]:
    base=os.path.join(root,d);L=[]
    if not os.path.isdir(base): continue
    for dp,_,fs in os.walk(base):
        for f in fs:
            if f.endswith(".mp3") or f.endswith(".ogg"):
                L.append(os.path.relpath(os.path.join(dp,f),root).replace(os.sep,"/"))
    json.dump(sorted(L),open(os.path.join(base,"index.json"),"w"),ensure_ascii=False)
    print(d,len(L))
