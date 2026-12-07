// ===== v129：初始角色「泳裝版／原版」兩套圖可自由切換（取得一個角色即擁有兩種外觀）=====
const OWNEW={};
["m1","m2","m3","m4","m5","f1","f2","f3","f4","f5"].forEach(k=>{OWNEW[k]=[OWIMG["bf_"+k],OWQ["bq_"+k],OWQ["bw_"+k]]});
function owAltOn(k){return !!((G.ow||{}).alt||{})[k]}
function owAltApply(){const al=(G.ow&&G.ow.alt)||{};for(const k in OWNEW){const o=al[k]?[OWB0["bf_"+k],OWB0["bq_"+k],OWB0["bw_"+k]]:OWNEW[k];OWIMG["bf_"+k]=o[0];OWQ["bq_"+k]=o[1];if(o[2])OWQ["bw_"+k]=o[2];else delete OWQ["bw_"+k]}try{OW.sc={}}catch(e){}}
function owAlt(k){const o=G.ow;o.alt=o.alt||{};o.alt[k]=o.alt[k]?0:1;owAltApply();save();draw()}
{const _d=draw;let sig="";draw=function(){try{const g=JSON.stringify((G&&G.ow&&G.ow.alt)||{});if(g!=sig){sig=g;owAltApply()}}catch(e){}return _d.apply(this,arguments)}}
