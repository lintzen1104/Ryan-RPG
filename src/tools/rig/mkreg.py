import json,os,glob
R="/home/claude/Ryan-RPG/chars"; out=[]
rep={}
if os.path.exists("b/rig.report.json"): rep=json.load(open("b/rig.report.json"))
out.append({"id":"num12","name":"主角","model":"chars/num12.glb","meta":"chars/num12.json","sheet":"picture3d/num12.png","skeleton":"Humanoid","anim":"humanoid35","src":"output","rig":"pass","protagonist":True,"npc":False,"interact":False,"scenes":["world"]})
for f in sorted(glob.glob(R+"/*.glb")):
    i=os.path.basename(f)[:-4]
    if i=="num12": continue
    r=rep.get(i,{})
    out.append({"id":i,"name":{"npcboy":"村民（男）","npcgirl":"村民（女）"}.get(i,"角色 "+i),"model":f"chars/{i}.glb","meta":f"chars/{i}.json","sheet":f"picture3d/{i}.png","skeleton":"Humanoid","anim":"humanoid35","src":"output","rig":r.get("rig","pass"),"note":r.get("note",""),"protagonist":False,"npc":i.startswith("npc"),"interact":i.startswith("npc"),"scenes":["world"] if i.startswith("npc") else []})
json.dump({"version":1,"chars":out},open(R+"/registry.json","w"),ensure_ascii=False,indent=1)
print(len(out))
