#!/bin/bash
cd /home/claude/rig
for id in num1 num2 num3 num4 num5 num6 num7 num8 num9 num10 num11 num13 num14 num15 num16 num17 num18 num19 num20 num21; do
  timeout 600 python3 fixw.py b/$id.a.blend > /dev/null 2>&1
  CID=$id TEX=2048 timeout 1200 python3 export.py b/$id.a.blend /home/claude/rig/b/out/$id.glb > /dev/null 2>&1
  echo "$id $(ls -la b/out/$id.glb | awk '{print $5}')" >> b/final.done
done
echo ALLDONE >> b/final.done
