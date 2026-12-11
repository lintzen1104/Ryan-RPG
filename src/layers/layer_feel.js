// ===== 打擊手感：競技場暴擊／擊殺／Boss 的瞬間停頓（hit-stop）與小震動 =====
{const _h=a3Hit;a3Hit=function(e,d,t,o){const r=A3&&A3.run,hp0=e&&e.hp,res=_h.apply(this,arguments);try{if(r&&e){const big=e.boss||e.role=="B"||e.role=="z";if(e.dead&&!e.hsDone){e.hsDone=1;r.hs=Math.max(r.hs||0,big?.14:.035);r.shake=Math.max(r.shake||0,big?.35:.08)}else if(hp0!=null&&hp0-e.hp>e.mx*.12){r.hs=Math.max(r.hs||0,.045);r.shake=Math.max(r.shake||0,.1)}}}catch(x){}return res}}
{const _s=a3Step;a3Step=function(dt){const r=A3&&A3.run;if(r&&r.hs>0){r.hs-=dt;r.shake=Math.max(r.shake||0,.04);dt*=.06}return _s.call(this,dt)}}
