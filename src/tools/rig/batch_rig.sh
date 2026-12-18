#!/bin/bash
cd /home/claude/rig; mkdir -p b/out
for id in num1 num6 num7 num8 num9 num10 num11 num13 num14 num15 num16 num17 num18 num19 num20 num21; do
  while [ ! -f b/$id.blend ] || ! grep -q "^$id " b/prep.done; do sleep 15; done
  [ -f b/out/$id.glb ] && continue
  L=b/$id.rig.log; : > $L
  [ -f b/$id.j.json ] || timeout 600 python3 autojoint.py b/$id.blend b/$id.j.json >> $L 2>&1
  timeout 1500 python3 rig12.py b/$id.blend /mnt/user-data/uploads/pokeatomic/mixamo/Running.fbx b/$id.j.json b/$id.r.blend >> $L 2>&1
  if ! grep -q "UNWEIGHTED 0 " $L; then echo "$id RIGFAIL $(grep -E 'UNWEIGHTED|Heat' $L|tr '\n' ' ')" >> b/rig.done; continue; fi
  timeout 2400 python3 retarget.py b/$id.r.blend b/$id.a.blend anims.json >> $L 2>&1
  timeout 900 python3 ground.py b/$id.a.blend >> $L 2>&1
  timeout 900 python3 author.py b/$id.a.blend >> $L 2>&1
  timeout 900 python3 ground.py b/$id.a.blend >> $L 2>&1
  T=2048; case $id in npc*) T=1024;; esac
  CID=$id TEX=$T timeout 1200 python3 export.py b/$id.a.blend /home/claude/rig/b/out/$id.glb >> $L 2>&1
  timeout 900 python3 animshot.py b/$id.a.blend b/v_${id}_w Walk 3 50 >/dev/null 2>&1
  timeout 900 python3 animshot.py b/$id.a.blend b/v_${id}_c ClimbUp 1 90 >/dev/null 2>&1
  timeout 900 python3 animshot.py b/$id.a.blend b/v_${id}_j JumpAir 1 40 >/dev/null 2>&1
  P='[["LeftArm","Z",-70],["LeftForeArm","Z",-100],["RightArm","Y",-60],["LeftUpLeg","X",-95],["LeftLeg","X",105],["Neck","X",25]]'
  timeout 900 python3 pose.py b/$id.r.blend b/p_$id "$P" >/dev/null 2>&1
  python3 cat3.py b/sheet_$id.jpg b/v_${id}_w_0.png b/v_${id}_w_1.png b/v_${id}_w_2.png b/v_${id}_c_0.png b/v_${id}_j_0.png b/p_${id}_f.png b/p_${id}_s.png 2>>$L
  echo "$id OK $(ls -la b/out/$id.glb | awk '{print $5}')" >> b/rig.done
done
echo ALLDONE >> b/rig.done
