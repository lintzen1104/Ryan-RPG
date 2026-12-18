#!/bin/bash
cd /home/claude/rig
for id in npcboy npcgirl num1 num2 num3 num4 num5 num6 num7 num8 num9 num10 num11 num13 num14 num15 num16 num17 num18 num19 num20 num21; do
  [ -f b/$id.blend ] && continue
  T=50000; case $id in npc*) T=30000;; esac
  timeout 1500 python3 prep.py /mnt/user-data/uploads/pokeatomic/output/$id.fbx /home/claude/rig/b/$id.blend $T > b/$id.prep.log 2>&1
  echo "$id $(grep -E 'WELD|DONE' b/$id.prep.log | tr '\n' ' ')" >> b/prep.done
done
echo ALLDONE >> b/prep.done
