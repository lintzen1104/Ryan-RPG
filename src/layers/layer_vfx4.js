// ===== v186 第二批彩色素材（vfx/fx3.webp）＋ 18 屬性專屬招式層次 =====
// 素材：VFX Free Pack 的 Worm／Tentacles／PowerChords／Kabooms／FastPixelFire／DitheredFire／Constellation，
//       Ashen Wilds 的 arcane／arrow-impact／burning-aura／dust-kick／arrow-trail／frost-lance／grave／beacon／poison-orb／restoration／shield／steel-arc／stun-stars／teleport。
// 每個屬性有「命中層」h、「大招追加」big、「起手層」c：[零件, 大小倍率, {gnd 貼地, z 高度偏移, d 延遲秒, raw 保留原色, spin 旋轉, a 透明度}]
const VXB3S={ok:0,img:null};
(function(){try{for(const k in VXB3)VXA[k]=Object.assign({rgba:1,im:2,atl:3},VXB3[k]);const i=new Image();i.onload=()=>{VXB3S.ok=1};VXB3S.src="vfx/fx3.webp";VXB3S.img=i}catch(e){}})();
{const _t=vxTint;vxTint=function(p){const a=VXA[p];if(a&&a.atl==3){if(!VXB3S.ok)return null;const s=VXB2.img,ok=VXB2.ok;VXB2.img=VXB3S.img;VXB2.ok=1;try{return _t.apply(this,arguments)}finally{VXB2.img=s;VXB2.ok=ok}}return _t.apply(this,arguments)}}
Object.assign(VXADD,{vf_const:1,vf_chords:1,aw_tele:1,aw_beacon:1,aw_arcane:1});
const VX4={
 0:{h:[["aw_stun",1.1,{z:.9,d:.12}]],big:[["vf_kabooms",2.4,{raw:1,d:.05}]],c:[["aw_dust",1.6,{gnd:1}]]},
 1:{h:[["vf_dfire",2.2,{gnd:1,z:.4}],["vf_pxfire",1.4,{d:.1}]],big:[["aw_burn",3,{gnd:1}],["vf_kabooms",2.2,{raw:1,d:.15}]],c:[["aw_burn",2,{gnd:1}]]},
 2:{h:[["aw_tele",1.8,{d:.05}]],big:[["aw_resto",3.2,{gnd:1}]],c:[["aw_resto",2,{gnd:1}]]},
 3:{h:[["aw_resto",2,{gnd:1}],["aw_beacon",1.6,{d:.1}]],big:[["vf_const",3,{}]],c:[["aw_resto",2.2,{gnd:1}]]},
 4:{h:[["vf_chords",2.6,{}],["aw_arcane",1.3,{d:.08}]],big:[["vf_chords",3.6,{d:.12}]],c:[["vf_chords",1.8,{z:.6}]]},
 5:{h:[["aw_frost",2.2,{}]],big:[["aw_frost",3,{d:.1}],["aw_tele",2.4,{d:.2}]],c:[["aw_frost",1.6,{z:.5}]]},
 6:{h:[["aw_dust",1.6,{gnd:1,z:.3}]],big:[["vf_kabooms",2.8,{raw:1}]],c:[["aw_dust",1.8,{gnd:1}]]},
 7:{h:[["aw_poison",2,{}],["vf_tentacles",2.2,{gnd:1,z:.5,d:.08}]],big:[["vf_tentacles",3.2,{gnd:1,z:.8}]],c:[["aw_poison",1.4,{z:.6}]]},
 8:{h:[["aw_dust",2.2,{gnd:1,z:.3}],["vf_kabooms",1.8,{raw:1,d:.1}]],big:[["vf_worm",3,{gnd:1,z:.8}]],c:[["aw_dust",2,{gnd:1}]]},
 9:{h:[["aw_trail",2.4,{}],["aw_steel",2,{d:.06}]],big:[["aw_tele",3,{}]],c:[["aw_trail",1.8,{z:.6}]]},
 10:{h:[["vf_const",2.4,{}],["aw_tele",1.8,{d:.1}]],big:[["vf_const",3.6,{d:.1}]],c:[["aw_tele",1.8,{}]]},
 11:{h:[["aw_arrowimp",1.8,{}],["aw_poison",1.4,{d:.08}]],big:[["vf_const",2.6,{}]],c:[["aw_beacon",1.4,{}]]},
 12:{h:[["aw_dust",2,{gnd:1,z:.3}],["aw_arrowimp",1.6,{d:.05}]],big:[["vf_kabooms",2.8,{raw:1}]],c:[["aw_dust",1.8,{gnd:1}]]},
 13:{h:[["vf_tentacles",2.6,{gnd:1,z:.6}],["aw_grave",2,{gnd:1,d:.1}]],big:[["aw_grave",3.2,{gnd:1}]],c:[["aw_grave",2,{gnd:1}]]},
 14:{h:[["vf_worm",2.6,{}],["vf_dfire",2,{gnd:1,z:.4,d:.1}]],big:[["vf_worm",3.6,{d:.1}]],c:[["vf_worm",1.8,{z:.6}]]},
 15:{h:[["vf_tentacles",2.4,{gnd:1,z:.5}],["aw_grave",1.8,{gnd:1,d:.08}]],big:[["vf_tentacles",3.4,{gnd:1,z:.8}]],c:[["aw_grave",1.8,{gnd:1}]]},
 16:{h:[["aw_steel",2.4,{}],["aw_shield",1.6,{d:.1}]],big:[["aw_steel",3.4,{d:.08}]],c:[["aw_shield",1.8,{}]]},
 17:{h:[["aw_tele",2,{}],["aw_resto",2,{gnd:1,d:.06}]],big:[["vf_const",3.2,{}]],c:[["aw_resto",2.2,{gnd:1}]]}};
function vx4(E,t,L,G,R,h){if(!L||!E)return;for(const[p,s,o]of L){const f=()=>{const q={a:o.a==null?.95:o.a,L:(VXA[p]?VXA[p].n:8)/(o.gnd?22:26)};if(o.gnd)q.gnd=1;if(o.raw)q.c="raw";if(o.spin)q.spin=o.spin;
  vxB(E,p,t,[G[0],G[1],o.gnd?.02:(h+(o.z||0))],R*s,q)};o.d&&typeof vxAt=="function"?vxAt(E,o.d,f):f()}}
{const _i=vxImpact;vxImpact=function(E,t,G,R,big,o){const r=_i.apply(this,arguments);try{const S=VX4[t];if(S&&VXB3S.ok){const Rr=(R||1.2)*((o&&o.pw)||1),h=G[2]!=null?G[2]:1;vx4(E,t,S.h,G,Rr,h);if(big)vx4(E,t,S.big,G,Rr,h)}}catch(e){}return r}}
{const _c=vxCast;vxCast=function(E,t,G,R){const r=_c.apply(this,arguments);try{const S=VX4[t];if(S&&VXB3S.ok)vx4(E,t,S.c,G,R||1.2,.8)}catch(e){}return r}}
{const _u=vxUlt;vxUlt=function(E,t,G,R){const r=_u.apply(this,arguments);try{const S=VX4[t];if(S&&VXB3S.ok){vx4(E,t,S.c,G,(R||3)*.9,.6);vxAt(E,.55,()=>{vx4(E,t,S.h,G,(R||3)*.8,1.4);vx4(E,t,S.big,G,(R||3)*.8,1.4)})}}catch(e){}return r}}
