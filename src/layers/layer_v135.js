// ===== v135：血量再 ×2（極巨大冒險除外）、守護者倒下後全場經驗點被吸過來、等級上限 9999 =====
{const _m=mh;mh=function(m){const v=_m.apply(this,arguments);try{if(S=="da"||(typeof DA!=="undefined"&&DA&&S=="battle"))return v}catch(e){}return Math.round(v*2)}}
{const _b=a3BossDown;a3BossDown=function(e){_b.apply(this,arguments);const r=A3&&A3.run;if(r)for(const g of r.GM)g.mg=1}}
