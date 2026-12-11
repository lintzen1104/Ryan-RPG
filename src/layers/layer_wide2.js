// （最後載入）把直拿時畫在 HUD 暫存畫布上的東西切成上下兩半貼回主畫面
{const _d=owDraw;owDraw=function(tm){try{return _d.apply(this,arguments)}finally{try{if(o3Main&&o3HudC){const m=o3Main,cv=OW.cv;OW.cx=m;o3Main=null;m.save();m.setTransform(1,0,0,1,0,0);const sp=O3S*2;m.drawImage(o3HudC,0,0,704,sp,0,0,704,sp);m.drawImage(o3HudC,0,sp,704,704-sp,0,cv.height-(704-sp),704,704-sp);m.restore()}}catch(e){}}}}
