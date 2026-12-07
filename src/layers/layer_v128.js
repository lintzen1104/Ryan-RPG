// ===== v128：野外對戰（野怪／訓練家）出手更頻繁；敵我血量皆 ×1.6（我方以「受傷 ÷1.6」實現）=====
{const HB=1.6;
const _fs=fbStep;fbStep=function(dt){const b=O3.fb;if(b&&b.w&&b.w.f&&b.w.f.hb==null){const f=b.w.f;f.hb=HB;if(f.hp>0)f.hp=Math.round(f.hp*HB)}return _fs.call(this,dt)};
const _fh=fbHurt;fbHurt=function(b,dmg,x,y){return _fh.call(this,b,Math.max(1,Math.round(dmg/HB)),x,y)};
}
