#!/bin/bash
# usage: checkj.sh id  -> b/id.j.json, b/id_joints.jpg
cd /home/claude/rig; id=$1
[ -f b/$id.j.json ] || timeout 600 python3 autojoint.py b/$id.blend b/$id.j.json 2>&1 | grep AJ
read CZ OSC < <(python3 -c "
import json;J=json.load(open('b/$id.j.json'));H=J['info']['H'];zmin=-J['dz'];
xs=max(abs(v[0]) for v in J['j'].values());print(zmin+H/2, max(H,2*xs+.1)*1.05)")
timeout 600 python3 grid.py b/$id.blend b/g_$id $(python3 -c "print(0)") $CZ $OSC 700 >/dev/null 2>&1
python3 showj.py b/$id.j.json b/g_${id}_front.png b/g_${id}_side.png $CZ $OSC b/${id}_joints.jpg
