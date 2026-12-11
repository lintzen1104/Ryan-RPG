// ===== v159：開局贈送海陸空最低階坐騎各一隻（小火馬／暴鯉龍／化石翼龍），舊存檔與遷移後存檔也補送 =====
setInterval(()=>{try{if(!G||!G.ow||G.ow.g3m||!G.team||!G.team.length)return;const o=typeof owMo=="function"?owMo():G.ow;o.mt=o.mt||[];o.pk=o.pk||{};const add=[];
  for(const [id,k] of[[77,0],[130,1],[142,2]]){if(!o.mt.includes(id)){o.mt.push(id);add.push(N[id-1])}if(o.pk[k]==null)o.pk[k]=id}o.rf=1;o.gf=1;o.g3m=1;save();
  if(add.length)try{owMsg("🎁 獲得坐騎："+add.join("、")+"（陸／水／空各一隻，底部「騎乘切換」）")}catch(e){}}catch(e){}},1500);
