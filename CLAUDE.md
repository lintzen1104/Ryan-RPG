# Ryan-RPG（寶可夢風 RPG，單檔網頁遊戲）

線上：https://lintzen1104.github.io/Ryan-RPG/　（GitHub Pages 直接發佈根目錄 `index.html`）

## 結構
- `index.html`、`assets/`：**建置產物，不要手改**。建置時會把所有內嵌 data:image 圖片外移成 `assets/<hash>.webp|jpg`（內容相同只存一份、舊圖自動清掉），所以遊戲必須用 http(s) 開啟（file:// 會讓 canvas 讀圖失敗）。
- `src/base.html`：原始大檔（含舊程式與內嵌圖）。
- `src/layers/*.js`：功能層，依 `src/build.sh` 列出的順序疊加到 base 後面；**後面的同名函式／變數會覆寫前面的**。新功能請新增或修改 layer，不要動 index.html。
- `src/build.py`：對 base.html 做「精確字串取代」(`R` 清單，每筆需符合指定次數，否則建置失敗)，再附加 layers。`window.GAME_VER=N` 在這裡改版號。
- `src/tools/`：產圖／存檔腳本（需要使用者上傳的原圖，平常用不到）。`layer_outfit2.js`、`layer_chars2.js` 是由它們產生的。
- `tests/smoke.py`：冒煙測試。

## 發佈流程（每次改完都要做）
1. 改 `src/layers/*.js`（或 `src/build.py` 的 R）。
2. `src/build.sh` → 必須印出 `SYNTAX_OK`。
3. `python3 tests/smoke.py` → 必須 `PASS`。
4. 在 `src/build.py` 把 `GAME_VER` +1（頁面靠它提示更新），重新建置。
5. commit 並 push 到 main（index.html、assets、src 一起提交）。

## 重點約定
- 存檔 = `G` 物件的 JSON（金錢、team、mons、dex、ow…）。**不得改變既有欄位意義**，只能新增欄位，舊存檔要能讀。
- 服裝：`OWOR`（清單）／`OWOBY`／`OWIMG`；任務獎勵 `OWRW` 每個 `OWMS` 索引必須指向存在的服裝。
- 騎乘：24 種坐騎分陸／水／空，每類一隻出戰 (`o.pk`)，騎乘時不播走路動畫（`layer_ride2.js`）。
- 地圖是 3D（`layer_o3d.js`），舊 2D 繪製仍在 base 內。
- 難度調整集中在 `layer_easy.js`。
- 沒有網路套件安裝；測試用 Playwright + Chromium（雲端環境已預裝）。
- 手機與電腦都可能下指令：開工前先 `git pull`，收工一定 push。

## v126 新增
- `layer_looks_data.js`（由 `src/tools/genlook.py` 產生的 60 套「人物＋服裝」整圖）、`layer_v126.js`（造型頁／抽獎／祈願碎片 `G.ow.wf`／擬王種／選單 ☰ 與底部 dock／`world()` 覆寫、開機直接進地圖）。
- 舊服裝資料（oe/oa/ex/os/xs）已由 `mig()` 清空；`layer_outfit2.js` 不再列入 build.sh。
- 祈願：競技場通關 +0.2 碎片、擬王種 +0.5；一抽 = 1 碎片 + $100000，必中 SSR。

## v127
- `layer_coop.js`：3D 競技場雙人共鬥（`A3.co`，P2=`r.p2`，用 `hero()` 暫時換 `r.p/SL/a/types` 重用原邏輯）。魔物 HP×2／出怪×2／傷害×1.3，守護者 HP×3／傷害×1.5。

## v128
- 初始泳裝改用新圖：`layer_looks_base.js`（`src/tools/fb.py`/`qb.py`/`genbase.py` 產生，LOOKART.base[k]=[全身,站立Q版,走路Q版]）。
- `layer_v128.js`：野外對戰敵我血量 ×1.6（敵 `f.hb`、我方受傷÷1.6）；`layer_fb2.js` 敵方出手計時 ×1.5。

## v129
- `layer_alt.js`：初始角色泳裝版／原版（舊圖 OWB0）自由切換，`G.ow.alt[k]`；造型頁初始角色卡片上有切換鈕。

## v130
- 初始泳裝版的走路改用「站立圖擺動」（不再用 QBw 另一張走路圖：兩張裁切大小不一致會像兩個人）。

## v131
- `layer_fuse.js`：合體頁 `fuseUi`（S=="fuse"，base.html draw 表已登記；☰ 選單可進），酋雷姆合體／分離；擬王種 30% 掉結合晶體。

## v132
- 合體不再需要結合晶體（`G.cr` 每次 draw 歸零），只看酋雷姆等級 ≥150＋1 隻夥伴；擬王種不再掉晶體。

## v133
- 暗黑／焰白酋雷姆合體後多出「交錯閃電」(電120)與「交錯火焰」(火120)（layer_fuse.js 內 mvs 包裝）。

## v134
- `owIm(id,s,fm)` 支援型態圖（地圖夥伴、戰鬥隊伍欄、競技場英雄／夥伴都傳入 m.fm）。

## v135
- `layer_v135.js`：mh 再 ×2（DA 極巨大冒險除外）、競技場守護者倒下後全場經驗點吸附、等級上限 LM=9999。
- 祈願改為「碎片 1.0 → 合成祈願卷 `G.ow.wt` → 卷＋巨額金錢抽一次」，移除金錢單抽／十連。

## v136
- `layer_v136.js`：大世界下方固定式搖桿 #jpad（寫入 O3.joy），橫向模式縮放畫面＋搖桿固定左下。

## v137
- `layer_tutorial.js`：畫面上標示操作的教學引導（步驟表 TU，`G.tu[id]`），開局送化石翼龍（owGiftFly）。注意：v126 的 MN 在 IIFE 內，其他 layer 用 document.querySelector('.mnp') 判斷選單是否打開。

## v138
- `layer_gate.js`：傳送門頁 `gateUi`（S=="gate"）。玩家等級 PL()≥250 解鎖 3 個、可自設地點；重設 $2,000,000；第 4／5 個 $10M／$30M 購買。存於 `G.ow.gt`。

## v139
- `layer_lm.js`：地圖地標。極巨大冒險洞窟只留一處（tile 18，其餘轉草地；Lv25 解鎖，踏入進 DA），3D 競技場一處（Lv8，走近出現按鈕）。座標列在畫面左上；選單已移除這兩個入口。新增遠景光柱 kind 17（layer_o3d.js 調度）。

## v140
- `layer_gim.js`：地圖機關（約 50 個，`GM`/`O3.gm`，存檔 `G.ow.gm[i]=1`）。六種玩法：符文踏板(plate，依石碑順序踩)、限時光球(orb 25 秒 8 顆)、記憶石柱(simon 疊層 UI #gimOv)、可疑土堆(dig 5 下)、許願泉(well)、傳送石(warp 成對)。完成後小地圖出現青綠菱形、HUD「機關 n/m」。遠景 kind 18。
- 修正 v139：遠景光柱 kind 改為 19（17 被 o3Glint 佔用）。

## v141
- 陸行坐騎（`G.ow.m==3`）可穿越山（tile 7）：base.html owFree 以 build.py R 修改。`layer_town.js`：起始城鎮四方向開路（o3Init 前改 OW.T，tile 10）穿出外圍山脈，步行可走出城（BFS 驗證可達全圖）。

## v142
- `layer_gen9.js`（build.sh 第一個 layer）：圖鑑擴充到 1025（899–1025，含洗翠與第九世代；名稱為暫譯、可能與官方中文不同），寫入 N/TS/EV/LG/ALL。能力值由 id 推算（B0），不需另建種族值。圖鑑頁用 `ALL.length`。

## v143
- `layer_gim2.js`：機關第二批（GT2）：四盞燈籠(lamps 14 秒內全亮)、屬性石碑(quiz 3 題全對)、逃跑的光靈(chase 30 秒追逐)、藏寶圖(treasure，座標存 `G.ow.gmt[i]`，HUD 顯示方向距離)、試煉守護者(guard，擊敗強化野生怪)。沿用 `GM`/`G.ow.gm`，繪製包裝 `o3GimDraw`。
- `sw.js` + `layer_sw.js`：圖片快取 Service Worker（官方圖看過一次後離線也有；找不到才用 spx 程式生成像素圖）。

## v144
- `layer_feel.js`：競技場打擊停頓（暴擊／擊殺／Boss：`r.hs` 讓 a3Step 的 dt×0.06）。`layer_tutorial.js` 新增 lm（座標）與 gim（機關）教學步驟。

## v145
- `layer_sv.js`：橫向對戰。野外接觸野生寶可夢（`STX.ow`）時不再進即時戰，改走原回合制 `start('wild')`（暫時把 S 設成 "svx" 繞過 layer_fb3 的即時戰包裝），`B.sv=1`；`battle()` 包裝成橫向舞台（背景依生態區 `B.svb`、受傷震動＋傷害數字靠 `svPrev` 比對血量）。橫拿手機＝全螢幕（`.svw.full` 在 landscape 媒體查詢），直拿＝框內縮小。關閉用 `svOff()`（sessionStorage，下次開遊戲恢復）。訓練家／劇情對戰仍用原即時戰。

## v146
- `layer_sv.js` 舞台改版：Showdown 風格構圖（我方背面大圖左下、敵方右上、HP/EXP 名牌、隊伍球、底部文字框），生態區背景＋emoji 場景裝飾、雲／太陽動畫；用 `FXQ.get(mon)` 取得被打方特效（須在呼叫原 battle() 前先複製），`mfx(fx)` 放進 `.fxw`（scale 2.2）重用遊戲原有招式特效引擎；攻擊衝刺／受擊閃白／暴擊字卡／倒下動畫。

## v147
- `layer_arena2.js`：競技場閃避判定（DODGED／PERFECT DODGE → 3 次必暴擊 `r.pcr`）、格擋鈕「擋」/F 鍵（`p.parry` 0.22 秒窗口，反擊 3 倍傷害＋暈眩）、技能冷卻圈 HUD、大招字卡 `r.uc`。
- `layer_modes.js`：機關第三批（GT3）：連戰石陣(gaunt 5 連戰)、王者祭壇(altar Lv+30 血×3)、夜行者營地(night 夜晚限定 `OW.dk>.08`)；`B.gmode` 標記，挑戰中禁止丟球。每日活動 `DEV`/`devToday()`（依日期輪替：色違／經驗／黃金／糖果／王者／機關／長夜）。注意：頁面中 `B0` 被 basedata.js 覆蓋成圖片表，不能拿來算種族值。
- 移除下方固定搖桿（使用者覺得礙眼），回到畫面左半邊拖曳。
- `docs/BLENDER_TODO.md`：等使用者裝好 Blender 後要做的項目清單。

## v148
- `spr/front|back|sfront|sback.webp`：PokeAPI 像素精靈圖打包（32 欄 × 96px，id 1–1025；不在 assets/ 以免被 build.py 清掉）。`layer_pix.js`：`pxURL(id,back,shiny)` 裁切後 dataURL；`ie()` 官方圖全失敗時先用像素圖、再退到 spx。sw.js 也快取 /spr/。
- 橫向對戰：所有野生遭遇（`fbStart` 包裝，訓練家除外）都進橫向對戰；擬王種獎勵與試煉守護者完成在 `win` 包裝裡處理（`B.svw`）。舞台用像素圖（我方背面），`layer_svbg.js` 程式繪製 8 種生態區像素背景＋台座。
- `layer_act.js`：互動鈕 ✋（畫面左側），統一觸發附近機關／地標按鈕（原浮動按鈕 #gimGo/#gim2Go/#gim3Go/#lmGo 全部隱藏），走路型機關給提示（符文踏板指出下一塊方向），附近沒東西時指出最近的機關。
- 系統提示 toast 移到畫面最底部（最多兩行）；☰ 縮成 38px，座標列下移到 y=68，不再互相遮擋。☰ 選單「探索」加回「🌐 3D 競技場」（`lmArena()`，Lv8 前提示座標）。

## v149
- `layer_svbg.js`：橫向對戰進場轉場（`svTrans()` 黑條＋閃光）、丟球動畫（`ball()` 包裝：球拋物線→敵方縮進球→搖三下，2.2 秒後才呼叫原 ball 結算；挑戰模式不攔截）。

## v150
- `layer_wide.js`：橫拿手機時大世界畫面變寬。canvas 寬 = 704×比例（≤2.4），全域 `O3X`＝正方形區左右的延伸量；o3Draw 前 `setTransform(2,0,0,2,2*O3X,0)`，3D 場景往兩側延伸、HUD 仍畫在中間 352 正方形。layer_o3d.js 的 `0,0,W,W` 填色與 o.x 裁切已改成含 O3X；`o3Pos` 回傳值扣掉 O3X（用 r.height 換算）。其他用 #wc 位置的地方（教學 cvRect/cvBtn、互動鈕、☰）都要加 O3X。

## v151
- `layer_dacave.js`：極巨大冒險洞窟的地圖洞口（kind 20，o3SitePush 推入，畫在 tile 18 後方 1.2 格）：岩山、發光洞口＋能量漩渦（未解鎖時是封印線＋🔒）、水晶、火把、粒子、名稱。`layer_lm.js` 選洞窟時只選陸地（ok()），避免落在海上。

## v152
- `layer_townfx.js`：起始城鎮裝飾（kind 21，`tdList()` 以 OWN/2 為中心的相對座標）：噴水池（水柱動畫）、7 盞路燈（夜晚 `night>.15` 發光照地）、5 個花圃、3 張長椅、4 個出口拱門（北／南／西／東，有地名牌）。只在離城鎮中心 36 格內推入。

## v153
- `layer_season.js`：賽季系統，存在 `G.ss`（sd 星之砂、rp 團體戰通行證、st 連續研究天數、bt 突破相遇次數、dq 每日研究、s={id,xp,cl} 本季通行證、vet 開拓者紀念禮、ti 稱號）。頁面 `seasonUi`（S=="season"，base.html draw 表已登記；☰「任務劇情」第一項）。
  - 賽季 28 天一季（起點 2026-01-05），主題屬性 `SS_TH`（型別索引同 TCN：0一般 1火 2水 3草 4電 5冰 6格鬥 7毒 8地面 9飛行 10超能 11蟲 12岩石 13幽靈 14龍 15惡 16鋼 17妖精），本季傳說 = LG 輪替。
  - 每日研究 3 題（依日期種子），事件 `ssEv(k)`：catch/ctype/win/walk/gim/arena/raid；全完成 +1 通行證、連續 7 天 → 突破相遇（捕捉率 30%、8 顆）。
  - 通行證 30 級（每級 800 經驗），`ssRw(t)` 決定獎勵。傳說團體戰 `ssRaid()`（B.ssRaid、B.gmode=-1 禁丟球，HP×4）→ 勝利後 `ssCatchUi` 5 顆優質球 18%。
  - 注意 `G.mons` 是物件（用 Object.keys 計數）；`gainMon` 已擁有同進化線時會換成道具。

## v154
- `layer_isle.js`：天空浮島 7 座（`ISL`，位置以 OWN/2 為中心環狀排列，高度 4.2–5.8），kind 22 繪製（倒錐岩體、瀑布、草頂、樹、遺跡、天之印光柱）。騎飛行坐騎（`G.ow.m==2`）到島下方 4 格內，✋ 觸發 #isleGo → `islOpen`。玩法：boss（3 連戰）、chest（三選一寶箱）、gaunt（屬性連戰，古龍巢穴最後是烈空坐）、simon（星座 6 層記憶）、quiz（5 題）、final（集滿 6 印後 4 隻傳說連戰）。存檔 `G.ow.isl[id]=1`；`B.isle`+`B.gmode=-2` 禁丟球。`islSeal()` 發獎勵。
- HUD 調整：「今日活動」移到左上（y=90），右側賽季那行改成「研究 n/3・天之印 n/7」（y=140），藏寶方向從 y=102 開始。

## v155
- `layer_saga.js`：主線「天裂紀元」。序章 `SG_PRO`（第一次進大世界自動播放，`G.ow.sg.p0`）＋七章 `SG`（各有劇情 x、目標 g/ok/p、獎勵 rw/f），依序解鎖，`sgClaim(i)` 領獎、`G.ow.sg.c[i]=1`。頁面 `sagaUi`（S=="saga"，☰「任務劇情」第一項）。HUD 左上 y=101 顯示目前章節目標。`sgStory(lines,title)` 全螢幕逐段劇情（用 #gimOv）。
- 教學（layer_tutorial）在 #gimOv 疊層存在或序章還沒看完時暫停，不再和劇情重疊。

## v156
- `layer_migrate.js`：新紀元遷移。`G.mgv` 未設定且（寶可夢 ≥8 或圖鑑 ≥20）→ 全螢幕 #migOv（z 300）強制流程：說明＋補償預覽 → 選 5 隻寶可夢 → 選 3 個資源包（money 30%／balls／items／wish／mount／star）→ 確認 `mgDo()`。新存檔 = `fresh()`＋選中的寶可夢（保留 uid、等級、色違）＋資源包＋補償（星之砂、團體戰通行證、$500k、傳說相遇、祈願卷、稱號），`G.ow` 保留造型類欄位（去掉 DROP 進度欄位），`G.mgv=1`、`G.era=2`、`G.mgFrom`，然後 reload（會播序章）。舊存檔備份在 localStorage `pkrpg2_era1_backup`。新玩家直接設 `G.mgv=1`。
- `layer_season.js`：每日免費通行證改成「少於 3 張才補 1 張」，不再把超過 3 張的庫存砍掉。

## v157
- `layer_sv2.js`：橫向對戰精緻化。DotGothic16 像素字型（Google Fonts，離線時退回等寬字）、Showdown 風名牌（描邊名字、黃色 Lv、深色斜角 HP 條、EXP 藍條）、方格紋文字框＋紅色上緣、海灘場景 svb=8（`start` 包裝：周圍有水 tile 2/3 時切換）、上緣框景 `svFrame(bio,night)`（棕櫚葉／樹冠／楓葉／櫻花／藤蔓／雪松，獨立透明疊層 z5）、漂浮粒子 `.pt`。

## v158
- `layer_arena3.js`：PokéBorne 系統骨架。開場與每次守護者倒下後「起始寶珠」三選一（`A3ORB` 8 種地區被動，存 `r.orbs`，效果掛在 a3Hit／a3Cool／a3Step／a3Parry／a3Hurt 包裝）；Boss 登場卡（偵測 `r.boss` 變化，`r.cardT` 期間 a3Step 暫停）；每場隨機天氣 `r.wx`（雨／雪／沙暴／妖月，對應屬性 +15%，a3HUD 前畫粒子）。精緻動畫待 Blender（docs/BLENDER_TODO.md 第 5 節）。

## v159
- `layer_v159.js`：開局贈送海陸空最低階坐騎（77 小火馬、130 暴鯉龍、142 化石翼龍），`G.ow.g3m` 標記，舊存檔／遷移後也會補送。
- 橫向對戰：`start` 包裝改成大世界中所有 wild／trainer（不需 STX.ow）都走橫向；`trainer()` 也包裝（原本 layer_fb3 會攔成即時戰）；移除「改即時戰」按鈕並清除舊 sessionStorage svoff。
- 遮擋修正：競技場區域／天氣文字移到 W*.67（不再壓血量條）、拿掉 v158 重複的天氣（競技場原本就有 A3W）、「擋」鍵放在 ⚡ 左邊、冷卻圈上移、橫拿競技場全螢幕；大世界左上資訊收進半透明框並縮短（不伸進小地圖）、底部操作提示縮短、移除「點＝派出／拖曳＝放置」；橫向對戰敵方與台座上移避免被我方名牌壓到。

## v160
- `layer_raidx.js`：戰鬥 AUTO／×2（#btAux，設定存 localStorage `btaux`）。AUTO：橫向對戰從 `.mvgrid` 依文字「威力 N」×相剋（絕佳×2／不佳×0.5／沒有效果 0）挑最高；團體戰 `R.ph` cmd→先極巨化（.swdx）→mv 挑 `.swm`，捕捉階段交給玩家。×2：戰鬥中包裝 `window.setTimeout` 延遲減半。團體戰（.rd/.swp）橫拿全螢幕、指令面板浮在右下。
- 特效素材：patch-gg/pixelfx（MIT，Leira PixelFX 的來源）已下載到雲端暫存檢視，但執行它的算繪工具被安全檢查擋下，尚未接入。

## v161
- `layer_colossus.js`：神域巨像（S=="colossus"，`colUi`；☰「對戰」第一項）。10 隻使用者提供設計圖的融合巨像 `CZ`（主圖 `col/<k>.webp`、招式插圖 `col/<k>_m<i>.webp`，由 /tmp 裁切腳本從設計圖切出）。每隻每週開放 3 天（`z.days`，依 getDay），每天 2 次（`G.ow.cz={d,t,w}`）。敵方 L=topL+30、hb=10、40% 連續行動；出招時全螢幕招式插圖切入 `czCut`。勝利 → 3 顆神域球各 15% 收服（`newMon` + `m.fm`/`m.cz`）。
- 巨像以 FM 形態實作：`FM.push({id:0,k:"z",img})`，build.py 的 R 改 `spr` 讓有 `img` 的形態直接用該圖；`ie` 包裝讓地圖／競技場也用；載入時依 `m.cz` 校正 `m.fm` 索引。玩家收服的巨像招式威力上限 150。
- `col/bg_{purple,gold,blue,crimson}.webp`：Blender（bpy，EEVEE）算繪的神域競技場背景（/tmp/col/bg.py＋bloom.py 後製）。sw.js 也快取 /col/。

## v162
- `layer_v162.js`：
  - 野外橫向對戰改用 Blender 算繪的 3D 生態區場景 `bio/<kind>.webp`（`BIOK` 對應 `B.svb` 0–8：grass autumn desert snow volcano swamp sakura crystal beach；腳本 src/tools/biome/）；夜晚用濾鏡＋藍色 multiply 疊層；隱藏像素背景與 svFrame 框景。巨像戰（B.cz）不套用。
  - 飛行高度 `O3.alt`（0–7，⬆⬇ 鈕 #altW 或 R/F 鍵），layer_o3d.js 的相機／玩家高度加上 O3.alt；高空時 HUD 雲層。浮島降落需要高度 ≥ `s.h-2.6`（覆寫 #isleGo 文字與 onclick）。
  - 神域巨像進度：每場（勝／敗／逃跑）記錄傷害比例 `G.ow.czb[k]`，傷害里程碑 25/50/75%（`G.ow.czm[k]`，每隻各一次），神域之證 `G.ow.czp`（擊敗 +3、50%/75% 里程碑 +1/+2），集滿 10 枚可對「擊敗過」的巨像締結契約必定收服（`czPity`）。永久擊敗紀錄 `G.ow.czw`。
- sw.js 也快取 /bio/。

## v163
- `layer_duel.js`：魔王對決（PokéBorne 風一對一即時動作戰，S=="duel"，全螢幕 #duRoot canvas）。場景 `duel/{dungeon,crimson,cosmic}.webp` 由 Blender 正交相機算繪（src/tools/duel/arena.py：pitch 40°、ortho_scale 26、1024²），`duP()` 把世界座標 (x,y,z) 投影到該圖；相機跟隨玩家與魔王中點。
  - 玩家：攻（三段連擊、近戰斬擊／遠距彈）、技1（扇形彈）、技2（目標點爆炸）、閃（無敵 0.32s，剛閃過攻擊＝PERFECT DODGE→慢動作＋3 次必暴擊）、擋（0.24s 格擋→PARRY＋反擊＋魔王硬直）、極（終極技，傷害累積）。復活心（一般 2、巨像 1）。起始寶珠三選一 `DU_ORB`。
  - 魔王：地面紅色範圍預警（circle／multi／cone／line／ring／charge／nova＝全場只留安全圈），招式名大字、半血狂暴、累積傷害破防 BREAK、受擊閃白、打擊停頓、震動。
  - 一般魔王：每日 3 隻（普通／困難／惡夢，依日期種子，Lv=隊伍第一隻+8/18/30），每天前 5 勝有獎勵，紀錄最快時間 `G.ow.du`。
  - 神域巨像 `czFight` 改走動作戰（今日次數、里程碑、神域之證、勝利後收服 `czCatch` 沿用），巨像出招會疊招式插圖。新增第 11 隻巨像「終焉黑龍」（無極汰那×捷克羅姆，col/kokuryu*.webp）。
  - ☰「對戰」入口改名「⚔️ 魔王對決・神域巨像」（同一頁 colUi，上方是今日魔王）。
- sw.js 也快取 /duel/。

## v164
- 大世界畫面放大（`layer_wide.js` 重寫＋`layer_wide2.js` 最後載入）：直拿時 #wc 高度 = 100dvh−152px，canvas 往上下延伸 `O3Y`（橫拿仍是 O3X）；o3Draw transform 加 2*O3Y，layer_o3d.js 填色／裁切含 O3Y。HUD 在直拿時先畫到暫存畫布 `o3HudC`（o3HudX；之後 owHud 等也透過暫時替換 OW.cx 畫上去），最後在 layer_wide2 的 owDraw 包裝裡切成上下兩段貼回（分界 `O3S=152`，上段貼頂、下段貼底）。`o3Pos` 依分界換算；DOM 疊層一律用 `o3Scr(x,y)` 取得螢幕座標（互動鈕、高度鈕、教學框、☰）。底部 dock 直拿時固定在畫面最下方、單行縮小；訊息列與資訊 chips 壓縮成一行。
- 橫向對戰角色改用 Showdown 動態 GIF（PokeAPI sprites repo 的 other/showdown，經 jsdelivr；我方 back/），失敗或離線時退回打包的靜態像素圖（`svGifFail`）。直拿時舞台比例 3/3.25。

## v165（3D 化大改版）
- **寶可夢圖全面換成 Blender 3D 渲染**：`m3/<id>.webp`（正面，朝左）、`<id>b`（背面）、`s` 前綴＝色違。來源：使用者提供的 assets-main（= GitHub `Pokemon-3D-api/assets`，models/opt/*.glb，draco 壓縮）。流程：`gltf-transform copy` 解 draco → `src/tools/m3/render.py`（Cycles，柔光＋反向外殼描邊）→ `src/tools/m3/post.py`（裁切 256px、產生 `layer_m3data.js` 的 `M3IDS`/`M3SH`/`M3GEN`）。色違：150 隻有色違模型（剪影 IoU 驗證通過才用），其餘用 `src/tools/m3/shiny.py` 從 spr/front vs spr/sfront 學配色（`m3/shp.json`）轉色。壞模型排除清單在 post.py 的 BAD。沒有的約 65 隻沿用舊圖。
- `layer_m3.js`：`m3u(id,s,back)`；build.py R 的 `spr` 先用 m3；`owIm`、`svSprite`（橫向對戰，失敗退回 Showdown GIF → 像素圖）都改用 m3。箱子多了「🧊 3D」→ `m3View(u)` 360° 檢視＋播放動作。
- `layer_duel3d.js`：魔王對決改成 three.js（r147 UMD，jsdelivr）即時 3D。場景＝Blender 烘焙的哥德教堂（`src/tools/duel3d/arena3d.py`：地板光照圖用正交俯視算繪、建築 COMBINED 烘焙成 atlas；`floortex.py` 產生石板貼圖）→ `duel3d/arena_<th>.glb/.json`、`arch_/glass_/lm_/floor_/floorn_<th>.webp`。彩繪玻璃用 shader（`d3Glass`）。寶可夢 3D 模型從 jsdelivr `gh/Pokemon-3D-api/assets@main` 即時載入（失敗退 raw.githubusercontent，再退 2D 立牌）；`d3Fit` 依蒙皮後頂點算包圍盒、`d3Upright` 在檔案姿勢／綁定姿勢中選站著的。鏡頭鎖定魔王第三人稱，`duIn` 轉成鏡頭相對方向。HUD 改 PokéBorne 風（Cinzel、細長血條、破防條、方形圖示按鈕）。第一次進入有 6 頁操作教學（`G.tu.duel`）。巨像仍是 2D 立牌，用去背主圖 `col/<k>_c.webp`（使用者第二批白底／棋盤格設定圖，`src/tools/colossus/cut2.py` 去背；輪迴神鳥沒有新圖，用橢圓羽化版）。layer_m3.js 尾端把 CZ/FM 的 img 換成 _c 並拿掉舊的圓形遮罩。
- `layer_a3three.js`：3D 競技場也改成 three.js：地形用原本高度圖（低多邊形、石磚貼圖），五區對應地城主題 `AT_KIT`（苔蘚遺跡／燭光大廳／雨中石城／紫晶地窖／熔爐），外圍高牆柱子火把，`r.deco` 轉成道具（InstancedMesh：柱、木箱、木桶、燭台、雕像、水晶…），擋住鏡頭的道具用 dither 淡出（`atOcc`）。鏡頭投影矩陣和 `a3P` 完全一致，所以原本 2D 特效／數字／HUD 直接疊在 2D 畫布上。
- `layer_note.js`：原神風提示（`gnLevel` 升級橫幅、`gnItem` 左側獲得物品、`gnWarn` 警告、`gnQuest` 大標題、`gnAuto(t)` 依文字分類）；包裝 addXp／owMsg／draw（大世界頁的 M 改成橫幅）。
- `layer_wprops.js`：大世界樹木／仙人掌／岩石／草叢改用 Blender 算繪立牌 `wp/*.webp`（`src/tools/world/props.py`），霧／夜晚預先染色快取。
- 教學（layer_tutorial.js）新增：三種坐騎、✋、飛行高度、回合制對戰、AUTO/×2、箱子、賽季、主線、魔王對決、傳送門（`bt:1` 的步驟可以在戰鬥中顯示）。
- 測試：`tests/shot3d.py MODE out.png [W H 秒]`（a3／duel／duelTu／czduel／world／sv／box／m3v）；three.js／draco／模型由 /tmp/cdn、/tmp/p3d 本機供應（環境變數 ZI、JS、DBG、ID）。

## v166
- 神域巨像主圖換成使用者第二批設定圖的去背版（`src/tools/colossus/cut2.py`：白底／假棋盤格用「低彩度＋高亮度＋連通邊界」去除，真透明圖直接用 alpha；主圖裁切比例寫在腳本 S 表）。魔王對決 3D 場景裡巨像立牌改 alphaTest＋depthWrite，不再被後方燭光穿透。

## v167
- 輪迴神鳥新設定圖（上傳 4312ae9b）：`cut2.py` 加入 rinne 主圖去背，並從同張圖切出 5 張招式插圖 `col/rinne_m0–4.webp`（MV 表）。
- sw.js 快取名稱改 `rpg-img-v2`，activate 時刪除舊快取（快取是 cache-first，同檔名換圖必須換快取名才會更新）。

## v168
- `layer_polish.js`（接在 layer_wprops 後）：
  - 大世界建築整棟繪製（`pbBlock` 找出相連建築格，只在本幀可見牆格中離鏡頭最近的一格畫 `pbDraw`）：石基座、木框牆＋AO、雙層窗（夜晚暖光）、拱門＋石階、斜屋頂瓦片＋屋脊、山牆圓窗、單一煙囪＋煙；寶可夢中心精靈球徽章、商店條紋遮陽棚、道館金星招牌＋柱子；名稱牌（k==4）移到屋頂上方。樣式表 `PB_ST`。
  - 天空太陽＋光暈（包裝 o3CloudLayer，每幀第一次呼叫時畫）、白天光束、環境粒子（白天花粉／夜晚螢火蟲，`PB_MO`）掛在 o3Fx 之後；下雨時不畫光束。
  - 草原／火山的裝飾石（o3Decor b==0/4）改用 wp 岩石立牌。
  - 全介面 CSS：按鈕光澤＋按壓回饋、卡片層次陰影、血條光澤、橫向對戰舞台暗角與斜光（`.svS::after`）。
- `layer_townfx.js` 路燈改成維多利亞風燈籠（底座、燈柱、玻璃燈箱、尖頂）。

## v169
- `layer_rig.js`：程序化骨架動畫（依骨頭名 LArm/RArm/LForeArm/Spine/Head/Tail1…/LThigh，世界座標旋轉）。沒有動作片段的模型（約 85%）：T 字手臂放下、呼吸、張望、尾巴、走路擺手擺腿、攻擊前撲、受擊後仰。接在 d3Fit（`A.rig=rgSetup`）、d3ActorStep（對決）、atPose（競技場）；3D 檢視器由全域 rAF 迴圈 `RG_L` 更新。`rgMat`：模型材質統一非金屬、反照率 ×0.74（避免強光下洗白）。
- 修正魔王對決：玩家 `DU.p.flash` 從不遞減 → 第一次受擊後整隻永遠泛白（噴火龍變奶油色）。鏡頭拉遠拉高、燭光光暈縮小、光柱與 bloom 減弱。
- 3D 競技場：苔蘚遺跡／雨城霧與環境光調暗；`AT.vg` 暗角層插在 3D 與 HUD 畫布之間。
- `layer_v169.js`：win/lose/run 外層 try/catch（包裝層例外不再卡在戰鬥）、每秒監看（S=="svx" 復原、battle 無 B、7 秒沒有可按按鈕 → #v9Esc「回到地圖」）；o3Setup 保留按住中的搖桿／視角／拖曳（draw() 會重建 canvas 造成走路突然停下）；拖曳派出預覽改畫在 3D 場景（o3Fx）；start 後 `B.act=O3.cu`（派出／選中的那隻上場）；橫向對戰角色呼吸動畫。
- 橫向對戰套用到所有 start()（大世界外的劇情／訓練家也是，raid 除外）；生態區 3D 背景先預載成功才用（`bioOk`），否則保留像素背景。
- 擬王種不再在大世界隨機出現（機率 `G.ow.kingW`，預設 0），改在遺跡當 Boss。

## v170
- `layer_ruins.js`：古代遺跡（原神秘境風）。5 座 `RU`（翠苔古殿 Lv8／熔心神殿 25／沉潮聖堂 45／紫晶冥窟 70／天穹遺構 100），大世界入口位置 `ruSpots()` 依地圖決定（環狀、陸地），kind 23 繪製石門（石階、雕紋柱、橫楣符文、發光傳送門、浮空晶石、斷柱、遠景光柱、名稱牌）；靠近 3 格時 ✋（包裝 actCur）進入。HUD 右側顯示最近未通關遺跡方向。
  - 頁面 `ruinUi`（S=="ruin"，base.html draw 表已登記）：路線 `RU_ROUTE` = 前廳(戰)→光之迴廊(謎)→守衛之間(精英戰)→符文星盤(謎)→寶庫→封印石室(謎)→王座(擬王種)。進度 `G.ow.ru.run={id,i,seed}`，離開可保留。☰「探索」→「🏛️ 古代遺跡」= `ruList()` 總覽。
  - 戰鬥間：`a3Start("c")`＋`A3.run.ruin={goal}`，擊倒數達標 a3End("win")（不給守護者選擇），結算後回路線。
  - 解謎（#pzOv 全螢幕畫布）：`pzBeam` 鏡面反射光束（倒推路徑產生、保證有解）、`pzRings` 三環連動轉盤（從解答狀態隨機轉動產生）、`pzPush` 推石壓法陣（倒拉產生）。
  - Boss：`duelStart({d:{id:king,...,tier:"擬王種"},ruin:id})`；duEnd 包裝：不佔用每日魔王 5 勝獎勵，首次通關（$、碎片 +1、稱號）、每日討伐（碎片 +0.5、星之砂），`G.ow.kq++`，按鈕改回遺跡。

## v171
- `layer_fx2.js`（接在 layer_ruins 後）：招式特效。
  - 魔王對決：包裝 d3Sync，新 burst／slash／beam 加屬性招牌特效 `fx2Sig`：火焰龍捲、水花皇冠＋漣漪、連續落雷、葉片旋風、冰／岩／地／鋼地刺（ConeGeometry 竄出沉下，`fx2Spikes`）、幽靈惡龍毒超能螺旋漩渦（`fx2Vortex`）、妖精星屑、格鬥衝擊波；刀光加白色核心殘影＋火花線；終極技 DOM 速度線閃光 `.fx2Ult`。動畫物件在 `FX2.L` 每幀更新。
  - 3D 競技場：包裝 a3Hit 記錄 `AFX`，a3Render 後在 2D 畫布疊白閃、衝擊波環、放射火花、屬性形狀粒子、電屬性閃電。
  - 橫向對戰：battle 外層比對血量（`SVX`），在 .svS 注入 `.svX` 爆發（白閃、雙環、放射光線、16 顆屬性粒子、電屬性 SVG 閃電、物理招十字刀光），大傷害／暴擊加全畫面 `.svFl`。
- layer_sv.js：舞台不再限定 wild/trainer（raid 除外），劇情等對戰也是橫向。

## v172
- `layer_bond.js`：夥伴之書（S=="bond"，`bondUi`，☰「探索」）。存檔 `G.ow.bd`。
  - 好感度 `bdFl(u)` 10 級（`BD_FL`），戰鬥勝利／走路／甜點／派遣累積，每級生命・攻擊 +2%，羈絆故事 `BD_STORY`。
  - 天賦 `bdTl(u)`=[普攻,戰技,爆發] Lv1–10，消耗 📕天賦書（`mat.bk`）＋金錢；魔王對決 duHitB 依攻擊種類加成，其他模式總攻擊 +2%/級。
  - 聖遺物 `bdRelic(set,star)`：4 部位（花生命／羽攻擊／沙・杯隨機主屬性），副屬性、+20 強化（⛏️ `mat.ore`）、分解；套裝 = 遺跡 id（2 件攻擊 +18%，4 件暴擊率 +12%・暴傷 +20%）。掉落：遺跡寶庫、魔王對決／遺跡王（duEnd 包裝）、委託、派遣。
  - 能力 `bdStats(u)`（`BDV` 版本快取），套用：mh 包裝（生命%）、hit1 包裝（回合制額外傷害）、duHitB、a3Start（r.atk、r.p.mx）。
  - 每日委託 `bdCm()` 4 個（依日期），事件來自 ssEv 包裝＋ruAdv／duelStart／餵甜點；全完成碎片 +0.2。
  - 探索派遣 `G.ow.bd.ex`（最多 4 隻，4/8/12/20 小時真實時間）。

## v173
- `layer_saga2.js`：主線第二部「王座之下」7 章（SG 索引 7–13，接在原七章後；存檔沿用 `G.ow.sg.c[i]`）：翠苔古殿→羈絆（好感 Lv4＋天賦 Lv3）→熔心神殿→黎明教團（魔王對決 3 種）→沉潮＋紫晶→神域巨像任一→天穹遺構。反派「黎明教團」、古王國艾瑟倫、神被分成十一具巨像。第五章文字改成遺跡版。
  - `sgStory` 改成電影式：背景圖（`SG2_BG`，章節 `bg` 索引）慢速推鏡、上下黑邊、說話者名牌（台詞格式 `名字|內容`，旁白／古文特殊樣式）、打字機文字、金色浮塵、略過鈕。主線頁插入第二部標題。
  - layer_saga.js `sgG()` 修正：`G.ow.sg` 存在但沒有 `c` 時會讓主線頁壞掉。
- `layer_sea.js`：海面岸邊兩層白浪（依水陸交界 `SEA.F`，玩家移動 2 格才重掃）、水面閃爍波光（白天金色／夜晚月光藍）；☰ 選單原神風（深色玻璃、金框、襯線字）。

## v174
- `layer_skills.js`：魔王對決技能 1／2 依「招式名稱關鍵字＋屬性」分成 12 種原型（`skArch`、`SK_KW`、`SK_TY`），各有打法與 3D 特效：迴旋月刃（回力鏢、可來回多段）、瞬影十字（瞬移到魔王身後三連斬）、蓄力光球、持續光束（7 段）、雪暴雲團（魔法陣＋雲團＋使魔王硬直）、地脈噴發（往魔王一路噴發）、天降流星（5 顆）、引力漩渦（環繞晶刃 2 秒後爆發）、追蹤花刃（10 片）、突進重擊（衝刺＋硬直＋打擊停頓）、毒泡侵蝕（持續傷害）、浮游晶刃（環繞後齊射）。邏輯在 `SKL`（duStep 包裝推進），特效小工具：`skMagic` 地面魔法陣（canvas 符文貼圖）、`skCrescentMesh`、`skClouds`、`skSpeed` 放射速度線、`skShardMesh`、`skOrbMesh`。終極技加魔法陣＋兩段屬性招牌；格擋成功加速度線＋雲團。技能鈕下方顯示原型名／READY。冷卻仍為 5／9 秒。
- 換頁淡入（只在 S 改變時）、觸控震動回饋。
- Blender 新立牌 `wp/{flower0,flower1,mush0,stump0,log0,pillar0,lantern0}.webp`（props.py 新增 flowers/mushrooms/stump/log/pillar/lantern），layer_polish 的 o3Decor 包裝在草原／秋林／沼澤／櫻花裝飾格隨機放置。
- 「聖遺物」改名「遺珍」（只改顯示文字，存檔欄位不變）。

## v175（第 A 階段＋B1）
- **統一特效系統** `layer_vfx.js`（＋`layer_vfxdata.js` 格子表，由 post.py 產生）：Blender（bpy 5.3，Cycles 純發光＋透明、正交相機）程序化算繪 22 種零件序列圖（`src/tools/vfx/parts.py` → `post.py` 泛光＋打包）→ `vfx/fx.webp`（2048×2560 灰階貼圖集，約 460KB；不放 assets/，sw.js 也快取 /vfx/）。零件：slash claw beam orb burst shock spike tornado bolt circle vortex flame splash smoke shield pillar spark star leaf comet crack bubble。
  - 遊戲端依屬性上色（`vxTint`：亮度→屬性色→白，smoke 用一般混合）。`VXP` 18 屬性配色 [主色,亮色,煙色]。
  - 引擎 `VXE.du`（魔王對決 three.js，亮度係數 al .42 避免和原本 bloom 疊成白）、`VXE.a3`（競技場 three.js，沒有 AT 時退回 2D）、`VXE.sv`（橫向對戰：body 上的固定 2D 疊層 #vxSv，跟著 .svS 位置）。座標一律 (地面x, 地面y, 高度h) 公尺。實例上限 150。
  - 共用原件：`vxImpact`（爆發＋衝擊波＋火花＋屬性招牌 `vxSig`）、`vxCast`（魔法陣＋光柱）、`vxSlash`、`vxFly`、`vxBeam`、`vxUlt`；參數：力道 pw、持續 L、震動 `vxShake`、慢動作 `vxSlow`。
  - 12 種打法：魔王對決保留 layer_skills 的玩法，DU.fx 的 burst/slash/beam/ring 與起手、終極技都加 Blender 特效；**3D 競技場**自動技能 `a3Fire` 依 `skArch(s.n,s.ty)` 換成 12 種打法（`vxA3Fire`，邏輯排程 `A3Q` 在 a3Step 推進；傷害以 a3Dmg 為基準）；**橫向對戰**依招式播放 `VXARCH[打法]` 演出（battle 包裝比對 HP）。
  - 測試：`python3 tests/vfx.py [sv,duel,a3] [截圖資料夾]`：12 打法 × 18 屬性在三種模式各出招，檢查錯誤與特效生成（需要 /tmp/cdn/three：`npm pack three@0.147.0`）。注意：測試若讓怪物大量死亡重生，模型載入失敗會讓 draco WASM 記憶體用完（與特效無關，測試已改用不死怪）。
- **大世界鏡頭 B1** `layer_cam.js`：o3Cam 跟隨點平滑延遲；移動時自動慢慢轉到背後（橫走最多約 0.6 rad/s，手動轉鏡頭後 1.4 秒不介入，往鏡頭方向走不轉）；🎯／L 鎖定最近野生寶可夢（準星、鏡頭朝向目標、O3.tg 同步）；💨（按住）／Shift 衝刺 ×1.7（騎乘 ×1.35），體力 100、用完要回到 30 才能再衝，角色旁原神風體力環；🎥 鏡頭設定（`G.ow.cam.auto/sm`，0＝關）。按鈕 #camUi 在右側 29% 高度。
- 尚未實機看過：特效亮度／大小、鏡頭轉速可能要依手感調整。incoming/vfx/ 素材包還沒放，目前全部是 Blender 程序化零件。

## v176
- `layer_vfxq.js`（接在 layer_vfx 後）：GPU 粒子引擎，設計參考使用者下載的 three.quarks（MIT；**只參考程式設計**：quarks 0.18 需要 three r182+，遊戲是 r147 不能直接用；範例貼圖 `cfxr *` 是 Unity 商店 Cartoon FX、其他無來源，依決策記錄不使用）。
  - 每個 three 引擎兩批 `THREE.Points`（加法／一般混合，各 1400 顆），自訂 shader：灰階貼圖集依顏色上色、旋轉、依速度拉長（火花）。2D（橫向對戰）用 drawImage。
  - 行為：發射形狀 point/sphere/hemi/cone/ring/disc（`inv` 往內吸）、隨壽命變色／變大小、淡入淡出、重力、阻力、亂流、自轉、逐格動畫、子發射器 `sub`（碎片拖煙）。API：`vqBurst(E,o)`、`vqEmit(E,dur,rate,f,o)`。
  - 配方：`vqBoom` 分層爆炸（閃光→火球→拉長火花→上捲煙→擴散煙環→餘燼→大招碎片拖煙，參考 quarks 的 Unity 匯出爆炸 ps.json／subEmitter2.json 的分層）、`vqTypeFx` 18 屬性附加層、`vqCharge` 集氣、`vqTrail` 拖尾。包裝 vxImpact／vxCast／vxFly／vxBeam／vxUlt／vxSig，三種戰鬥自動套用。

## v177
- `layer_vfx2.js`（接在 layer_vfxq 後）＋`layer_vfxdata2.js`（VXB 格子表）＋`vfx/fx2.webp`（4096×3136 RGBA，2.6MB）：使用者提供的彩色特效素材（Painted Spells 試用版：冰花／弧光斬／回春／金鱗護盾；Craftpix 6 種斬擊；VFX Free Pack：爆炸／衝擊／漩渦／魔法輪／電盾／極速線…；SovDigital；Ashen Wilds）。由 `src/tools/vfx2/pack.py UPLOADS ROOT` 裁切＋縮小＋泛光銳化＋打包（記錄平均色相 `hu`）。**原始素材不進 repo**（授權：可改圖隨遊戲發佈、不可單獨轉發；Painted Spells 禁止拿去訓練 AI）。
  - 引擎：`vxTint` 包裝，彩色零件（`VXA[p].rgba`）以 per-pixel 色相旋轉（矩陣，不用 ctx.filter）轉成屬性色，快取於 `VX.C`；`vxB(E,零件,屬性,位置,大小,選項)`。
  - 配方：`vxImpact`（依屬性 `VXIM` 疊爆炸／冰花／金鱗／暗影…，大招再疊 bighit）、`vxSlash`（`VXSL` Craftpix 斬擊弧）、`vxCast`（符文輪）、`vxUlt`（漩渦＋魔法輪＋極速線＋爆炸）。
  - 招式名大字卡 `vxBanner(名,屬性,big)`＋全螢幕放射速度線 `vxLines()`：3D 競技場（vxA3Fire 包裝）與橫向對戰（vxSvPlay 包裝）。魔王對決原本就有 duSplash。
- （v178 已補身體動作庫）

## v178
- `layer_move.js`（接在 layer_vfx2 後）：身體動作庫 `MVK`（dash 衝刺／roll 翻滾／spin 旋轉斬／spin2 二連旋／swipeR・swipeL 揮擊／leap 跳躍重擊／backflip 後空翻／uppercut 上勾／bite 咬擊突進／charge 蓄力抖動／stomp 踐踏／recoil 受擊後仰／cast 施法），關鍵格用三次 Hermite（Catmull-Rom 切線）內插，速度連續。`mvPlay(A,k,o)`（o: d 秒、hit 落點回呼、sh 抖動、sc 幅度、pri 優先、g()/E() 給速度線與揚塵），`mvApply(A,dt)`。
  - 3D：`mvPivot` 在 A.body 與模型之間插入身體中心樞紐 `A.mg`（高度用 d3Fit 的 A.H／競技場 A.h），整隻繞重心翻轉／擠壓伸展；衝刺／翻滾／跳躍沿路留白色速度線（vx beam）、起跳落地揚塵。
  - 魔王對決：普攻三段＝右揮／左揮／旋轉斬，閃避＝往前衝刺或翻滾，技能依打法 `MV_ARCH`，終極技＝跳躍重擊（落地衝擊＋震動），魔王預警＝蓄力抖動、出招依範圍形狀（line/charge 衝刺、cone 咬擊、circle 跳砸、其他踐踏），受擊後仰，PARRY＝玩家上勾＋魔王大後仰。
  - 3D 競技場：技能（vxA3Fire）依打法、閃避、敵人攻擊／受擊。
  - 橫向對戰：`mvSv` 用 Web Animations 播放同名 2D 動作，衝刺類加 3 層殘影（.mvGh）。
- 亮度：彩色素材改一般混合（`VXADD` 列出的光環／速度線才用加法）；魔王對決 bloom 強度 ×0.55、門檻 .96；舊 d3Glow 光暈縮小（流星一次 4 個會整片白）。招式大字卡改深色斜帶＋屬性色邊線。
- 測試：`tests/vfx.py` duel 會逐一檢查 14 種動作；`tests/fxshot.py MODE 招式名 屬性 out.png [ms,...]` 單招時間序列截圖（PRE 環境變數可先執行一段 JS）。

## v179（B2＋B3＋B4）
- 地圖實測：`OWN=720`（720×720＝518,400 格，約 60% 海），高度 −2.0～7.2，頂點 721²；全圖樹 15.5k、草叢 21.7k、岩石 1.8k。舊 2D 繪製半徑只有 O3R=13–16 格。
- `layer_world3d.js`（接在 layer_cam 後、layer_wide 前）：**大世界真 3D**。three.js 畫布 `#w3cv` 放在 2D 畫布 #wc 下面，投影矩陣與 `o3P` 一致（O3F 焦距、中心 W/2 與 0.56W、含 O3X/O3Y），2D 的角色／建築／HUD 直接疊上去。
  - B2：地形 24×24 格分塊、依距離 LOD（1/2/4）＋裙邊、可視 100（手機）／130 格、全深海塊跳過；顏色貼圖 720²（`w3TileCol`，含生態區配色）＋shader 細節噪聲、坡度岩石、高處積雪、岸邊濕沙。樹／岩石／草叢／花用 `wp/*.webp` 做 InstancedMesh 圓柱立牌（每種貼圖一個 draw call，影子用同形深度材質，擋在鏡頭與角色之間的會 dither 透明）。
  - B3：草叢實例（三葉交叉、shader 風吹、玩家走過被推開，半徑 18/24 格）、水面 shader（波紋法線、菲涅耳反射天空、太陽高光、依水深淺灘透明、岸邊白沫與漣漪）、天空球（漸層、太陽、月亮、程序雲層、星星）、太陽陰影（PCF 軟陰影，跟著玩家 ±32）、日夜光線（`w3Light`：依 OW.dk 循環的太陽／月光／半球光／霧）。
  - layer_o3d.js：`W3.on` 時 o3Draw 只清空畫布，不畫天空／地形，也不推 kind 1/2/12（樹、草、岩石改由 3D 畫）；夜晚疊色減半。layer_sea 的 2D 白浪在 3D 時關閉。
  - 開關：🎥 鏡頭設定「真 3D 地形」（`G.ow.cam.w3`，0＝關；注意 `G.ow.w3` 是舊的世界版本旗標，不能用）；WebGL 失敗自動退回 2D。
- `layer_explore.js`（B4，步行時）：
  - 攀爬：走進山（tile 7）就攀爬，速度 ×0.55、耗體力（layer_cam 的 `CAM.st`），體力用完滑回最後站穩處 `EX.safe`。通行判斷由 build.py R 在 owFree 注入 `exFree(t,tx,ty)`。
  - 滑翔：站在比周圍高 1.2 以上或攀爬中按 🪂／X，`EX.A` 高度緩降、速度 ×1.55、可越過水和山；`O3.gl` 讓鏡頭與角色升高（layer_o3d.js 的 o3Cam／o3Player 已加 O3.gl、O3.clb）。落地若卡在擋路格會找最近可走處，深水回岸。
  - 元素互動 ✨／C（依隊伍第一隻屬性 `EX_TY`）：火燒草（45 秒長回、可能撿到錢）、冰凍水面成冰道（30 秒，3D 冰塊實例）、水澆灌（體力回滿、熄火）、草蟲採集、電落雷麻痺野生寶可夢、飛行龍上升氣流（步行直接起飛）、地面岩石格鬥鋼碎石震地、其他感知寶物光柱。冷卻 5 秒。世界特效引擎 `VXE.ow`（3D 時接 W3 場景）。

## v180
- `layer_vfx3.js`（接在 layer_move 後）：對照 PokéBorne 影片補的招式質感。
  - 3D 緞帶 `vxRib(E,path(u),o)`：沿參數路徑前進的寬帶（白芯＋屬性色邊、頭跑尾追），three 引擎用動態 BufferGeometry＋shader（深度測試開、不寫深度，會纏在角色身上被擋住），2D 引擎畫漸層折線。路徑 `vxSpiral`／`vxArc`；動態拖尾 `vxTrail(E,getPos,dur,o)`。
  - 放射速度線 `vxRays`、賽璐璐卡通雲團 `vxPuff`（執行時 canvas 畫的零件 `VXA.puff`，白色＋屬性色陰影，一般混合）。
  - 套用：vxImpact（速度線；大招再加符文輪 vf_elden＋雲團，限一般／水／冰／飛行／妖精／超能／電）、vxSlash（弧形緞帶，爪類三道）、vxUlt（三條螺旋緞帶＋速度線＋雲團）、VXARCH.vortex／storm（螺旋緞帶，storm 加雲團）、crescent／rush（路徑緞帶）、mvPlay 的 dash/roll/leap/backflip/spin2（身後拖尾緞帶）。

## v181（原神感：主角立繪、劍盾視角、觀景點、造景）
- `hero/h<i>_{f,s,b,i}.webp`（10 位）：使用者提供的角色設定圖，由 `src/tools/hero/cut.py OUTDIR 設定圖...` 只切上排「著裝」正面／側面（朝左）／背面三視圖＋頭像（去背：真透明用 alpha，白底／棋盤格用低彩度高亮度＋邊界連通；人物分界用前景直方圖找中心＋空隙，背面圖強制右邊界，不會吃到泳裝／仰角參考圖）。sw.js 也快取 /hero/。
- `layer_hero.js`：`HERO` 名單（緋夜、紫霜、蒼雫、櫻華、墨羽、夜堇、翠銀、霜琥、綠芽、星淵）；`G.ow.hero`（-1＝原本 Q 版，未設定時第一次進大世界會跳出選角 `heroUi()`，`G.ow.heroAsk`）。步行時 o3Player 改畫真人比例立繪（身高 1.75），依「面向 vs 鏡頭」切正／側（鏡像）／背，往前跑看到背面；跑步彈跳、前傾、擠壓，待機呼吸。選角後預設劍盾視角（pit .3、dist 7），移動時額外往背後轉（0.9 rad/s）。👤 按鈕在 🪂／✨ 那一排最上面。
- `layer_world3d.js`：樹立牌放大 1.3 倍（人比樹小）；草地追加樹樁／倒木／蘑菇／廢墟石柱，花變多。
- `layer_vista.js`：觀景點 `vpList()`（自動挑 14 個高 >2.6、間距 ≥70 的高處，名稱 `VP_N`）。3D 有石座＋金柱＋浮空晶石＋未造訪才有的天空光柱（2D 模式畫光柱）。走到 2.5 格內 → 鏡頭環繞 6 秒（電影黑邊、地名大字），首次碎片 +0.1，存 `G.ow.vp[i]`。真 3D 時另加環境粒子（白天花粉、夜晚螢火蟲）與白天鳥群。

## v182
- **角色重設（8 人）**：`src/tools/hero/cut.py UPLOADS hero`（表 T 寫每張設定圖的 x 範圍）只切全身站姿：著裝 `h<i>_{f,s,b}` ＋泳裝 `h<i>_{wf,ws,wb}`（泳裝是第二套服裝；沒有背面的用側面代替），頭像 `h<i>_i`。仰角圖與局部特寫遊戲用不到，不切。
  - `HERO`＝[名,圖示,主色,有泳裝]：銀雪、紫霜、緋夜、夜堇、墨羽、翠銀、蒼雫、櫻華。新存檔欄位：`G.ow.hr` 目前角色、`G.ow.hrs` 已擁有、`G.ow.hro[i]` 服裝（0 著裝／1 泳裝）。舊 v181 的 `G.ow.hero`（10 人版索引）不再使用。
  - 第一次進大世界隨機送一位（抽卡演出 `heroReveal`）；👤 角色頁：未擁有顯示剪影，「角色祈願」消耗祈願卷 1 張或 $300,000、必定抽到未擁有的角色；有泳裝的角色可切換 👗／👙。
- `layer_map.js`：大地圖（M 鍵／🗺️）：地表色＋hillshade＋水深＋海岸白線＋等高線（快取 720² 畫布）、經緯線、暗角；標記觀景點（已造訪 ◈ 可傳送，白光轉場）、遺跡、機關、地標、城鎮；拖曳、滾輪／雙指縮放、⌖ 回到玩家。
- `layer_wild3d.js`：
  - 真 3D 時，40 格內的野生寶可夢改用 GLB 3D 模型（最多 16 隻，與魔王對決／競技場同一套 d3Model＋d3Fit＋程序化骨架；動作交給 `atPose`，所以走路／待機／受擊和競技場一致），2D 只畫名牌。
  - 丟球：主角投擲姿勢（蓄力後仰→前甩）、球的拖尾緞帶、捕捉成功星光雲團＋速度線、失敗煙塵。
  - 一般訓練家 NPC 的像素小人改成造型系統的插畫全身圖（依 id 固定，身高 1.7）。
- `layer_world3d.js`：陸地高度 0.3 以上 ×1.45（o3Init 包裝，全遊戲一致），山更高更壯麗。
- 已知限制：2D 疊在 3D 上，所以 2D 建築會蓋住後面的 3D 寶可夢、主角立繪永遠在 3D 模型前面。室內場景尚未做。

## v183
- `layer_w3obj.js`（接在 layer_wild3d 後）：
  - **傳送錨點（系統內定）** `wpFind()`→`WPT`：起始城鎮、每座遺跡入口、極巨大冒險洞窟、3D 競技場（O3.lm）旁一定有一個（`big`），其餘每 ~35 格網格挑陸地、彼此 ≥62 格補上（目前共 27 個）。走到 3 格內解鎖 `G.ow.wpu[i]`；大地圖只有已解鎖的錨點能傳送（觀景點不再能傳送）。3D：石座＋金柱＋懸浮倒錐晶體＋光環，解鎖後發藍光與光柱。
  - **主角 3D 立牌**：`hero3()` 圓柱立牌放進 W3 場景（alphaTest＋深度材質投影子，會被樹／建築／寶可夢正確遮擋），視圖選擇、跑步彈跳、投擲姿勢與 2D 版一致；`W3O.heroOk` 時 2D o3Player 不畫。
  - **坐騎／夥伴 3D**：選了主角時，騎乘的坐騎（MT[0]＝寶可夢 id）與派出的夥伴（o3CM）用 GLB 模型＋atPose；主角坐在坐騎上（坐騎高度 ×0.62）。
  - **城鎮建築 3D**：`bld3Build()` 用 `pbBlock` 找出城鎮 ±45 格的建築群，產生石基、灰泥／石牆（依 PB_ST 染色）、木框、窗（夜晚發光）、門與徽章、山形屋頂、煙囪；材質是 Blender 程序化貼圖 `wtex/{stone,plaster,roof,wood}.webp`（`src/tools/world/tex.py`）。2D 只留名稱牌（k==4）。sw.js 也快取 /wtex/。
  - 戰鬥介面字型改「Noto Serif TC」（取代 DotGothic16 像素字），圖片改平滑縮放。

## v184（剩下的 2D 全部 3D 化）
- `layer_w3more.js`（接在 layer_w3obj 後）：
  - **城鎮裝飾 3D** `td3Build()`：拱門（石柱＋木梁＋canvas 地名牌，依方位轉向）、路燈（夜晚發光）、噴水池（水面＋水柱動畫）、長椅、花圃（彩色花球）。2D kind 21 在 3D 時不畫。
  - **地標 3D** `lm3Build()`：古代遺跡石門（三層石階、雙柱、橫楣、漩渦傳送門 shader、浮空晶石）、極巨大冒險洞窟口（多面體岩堆＋粉色漩渦＋水晶）、天空浮島（倒錐岩體、草頂、樹、瀑布、光柱，緩慢上下浮動）。2D kind 20/22/23 在 3D 時不畫。
  - **野外村落** `vilPlace()`（o3Init 前）：在離城鎮 ≥60 格的草地／沙地上放 12 個村落 `VIL`（每村 2–5 棟，圖塊 11/13/15/19，檢查每棟佔地＋外圈一格都是可蓋地形），會擋路；`bld3Build` 包裝後也建成 3D（`bld3One`）。大地圖有 🏘️ 標記。玩家若剛好站在新屋內會自動被推出。
  - **Q 版角色也 3D**：沒選新角色時，w3ObjStep 用 owSpr 的 Q 版畫布當立牌貼圖（身高 1.35）；坐騎／夥伴一律 3D。阿卡奈（akOn）維持 2D。
  - **大地圖底圖**逐像素重算 1440²：圖塊顏色先 5×5 高斯模糊再雙線性取樣＋邊界正弦扭曲、高度雙線性 hillshade、水域用平滑遮罩判斷，沒有方塊。
- `layer_sv3d.js`：**橫向對戰 3D 模型**。透明 three.js 畫布 #sv3cv 疊在 .svS 上，我方／敵方各用原本 .spr 的位置（外擴 22%／15%）當剪裁區，模型（d3Model＋d3Fit）待機（動作片段或骨架）、出招 mvPlay（MV_ARCH 打法表）、受擊 recoil（看 .spr 的 hurt／crit class）、倒下下沉淡出。模型載好前顯示原圖（.spr.s3 才隱藏 img）。

## v185
- `layer_heroanim.js`（接在 layer_sv3d 後）：**主角紙偶動作**。立牌貼圖切成上半身＋兩條腿（髖線 `HIPY`=.47），ShaderMaterial 各自變形：走／跑（側面雙腿繞髖交叉擺、正背面左右腿交替抬起、上身擺動）、攀爬（雙腿大幅交替上抬＋身體上下）、滑翔（雙腿慢擺）、騎乘（坐姿：側面腿前伸、正背面腿收短外張）、待機（呼吸＋重心）。原本 w3ObjStep 的立牌只寫深度影子（colorWrite=false），位置／朝向／縮放／貼圖由它複製（`W3O.pup`，相位 `HA`）。腳步揚塵、淺灘水花、雪地雪塵。
- 只保留使用者的 8 位角色：Q 版按鈕移除、`G.ow.hr` 無效時自動選已擁有的第一位；☰「角色／造型抽獎」(`go('owcos')`) 改開角色頁；NPC 立繪改用 8 位角色（避開玩家目前角色）。
- 原神鏡頭：dist 4.6、pit .17（每存檔套用一次 `G.ow.cam185`）。畫質：`W3Q.dpr` 手機 1.75／電腦 2、ACES 色調映射（曝光 1.15）。`hero/*` 重切為原生解析度（最高 1024 高）。
- 雪地降亮：地形 shader 積雪色 (.76,.79,.86)、`w3TileCol` 亮度 >185 壓暗偏冷。
- 橫向對戰我方 3D 模型鏡頭距離 ×2.1（原 1.55），不再壓到名牌。

## v186（主角真 3D 化、360° 視角、寶可夢外觀、第二批特效素材）
- **主角 3D 模型** `hero3d/h<i>_<o>.glb`（14 個，`src/tools/hero3d/build.py ROOT`，bpy）：正面＋側面去背圖做超橢圓截面 visual hull（側面圖是 3/4 視角，深度 ×`DS`=.72）→ marching cubes → Blender 減面到 9k 面＋平滑 → 13 根骨頭（髖／脊椎／胸／頸／頭／大腿／小腿／上臂／前臂）、依區域算權重 → 8 個動作（idle walk run climb glide ride throw jump，以 NLA 軌匯出）。投影參數寫在 `hero3d/meta.json`。
- `layer_hero3d.js`（接在 layer_heroanim 後）：`h3Mat` 用三張設定圖依綁定姿勢座標＋法線投影上色（MeshToonMaterial＋邊緣光），`h3Outline` 反向外殼描邊。`h3Step` 包裝 w3ObjStep：載入目前角色／服裝，隱藏立牌與紙偶，依狀態切換動作（交叉淡入），朝移動方向轉身。訓練家 NPC 也改成其他 7 位角色的 3D 模型（`NP3`，最多 8 個，近距離轉頭看玩家；2D 不再畫 k==5）。
- **360° 鏡頭**：o3Pre 包裝把舊的「自動轉回背後」（layer_cam＋layer_hero 疊加）取消，只在移動且 3 秒沒手動時極慢地跟；右側新增「視角」搖桿 `#h3Stk`（`H3C.jx/jy` 轉 yaw／pitch，pitch .06–1.2）。原神近距：dist 3.7、pit .2（`G.ow.cam186`）。
- `layer_pkvis.js`：寶可夢描邊＋邊緣光（`pkVis`：大世界野生／坐騎／夥伴、橫向對戰）；大小依進化階段 `pkSize`；野生停下時保持原方向（警戒或 7 格內才看玩家）。橫向對戰我方改成背對鏡頭朝右前（`Math.PI-.45`，原本朝左後）。
- **第二批特效素材** `vfx/fx3.webp`＋`layer_vfxdata3.js`（`src/tools/vfx2/pack3.py`：VFX Free Pack 的 Worm／Tentacles／PowerChords／Kabooms／FastPixelFire／DitheredFire／Constellation＋Ashen Wilds 其餘 14 種）。`layer_vfx4.js`：`VX4` 18 屬性專屬層（命中 h／大招 big／起手 c），包裝 vxImpact／vxCast／vxUlt，三種戰鬥都套用；特效實例上限 150→210。
- Higgsfield 連接器目前是唯讀版（不能生成），所以沒用到。

## v187（魔王對決換成魂系／法師角色、黑畫面、騎乘舊圖）
- **魔王對決租借角色**（像極巨大冒險，不用自己的寶可夢）：`duelc/<key>.glb`（`src/tools/duelchar/build.py ROOT [keys]`，Blender 程序化建模：盔甲／長袍／兜帽／披風／武器零件以 bone parent 綁在 21 根骨頭上，關節用 `limb()` 兩點錐柱保證相接；16 個動作 idle run atk1 atk2 atk3 cast skill ult dodge block dmg die wind slam sweep thrust）。玩家：knight 誓約騎士（長劍＋鳶盾）、mage 星詠法師（法杖）、rogue 影刃獵人（雙短刀）；魔王：reaper 血月死神（鐮刀）、lich 虛空巫妖、ashen 灰燼王 艾瑟倫（大劍）。
- `layer_duelcls.js`：`duelStart` 包裝先跳職業選擇 `#dcPick`（記在新欄位 `G.ow.duc`；測試用 `window.DC_AUTO=1` 略過）。`DUC` 職業（屬性、技1／技2 名稱決定 layer_skills 打法、生命／攻擊倍率、騎士格擋窗口 ×1.5、獵人冷卻 ×0.8）；`DUBC` 魔王（名字、屬性、4 招）：每日魔王依難度 rw 1/2/3 → 死神／巫妖／灰燼王，遺跡王依遺跡輪替，**神域巨像維持原設計圖**。`ty`／`nm` 在 base 是 const，不能覆寫 → `DU.me` 換成 Proxy（id→同屬性代表編號、fm→職業名的 FM 形態 k:"dc"，寫入照樣寫回本體），`duEnd` 前換回本體 `DU.meR`（經驗／進化不受影響）。`d3Actor` 包裝載入職業模型（AnimationMixer `A.cm`／`A.ca`），`d3ActorStep` 包裝依狀態切換動作（玩家：攻擊三段／技能／終極／閃避翻滾／格擋／受擊；魔王：蓄力 wind → 依範圍形狀 thrust／sweep／slam／ult，巫妖施法），`mvPlay` 對人形角色停用。
- **打完對戰畫面變黑**：每場魔王對決／競技場／3D 檢視都 new WebGLRenderer，只 dispose 沒釋放 GPU 環境，手機上累積後大世界的環境被系統收回。`layer_v187.js`：`d3Kill`／`atKill`／3D 檢視關閉時 `forceContextLoss()`；每 0.6 秒檢查大世界／橫向對戰的 context，遺失就 `w3Renew()` 換新 renderer（場景沿用）。
- **騎乘變回舊圖**：坐騎 3D 模型載入中／沒有模型時 `W3O.mountOk=0` → 舊 2D o3Player 會畫舊版騎乘圖。現在選了角色就永遠不畫 2D 主角；坐騎沒有 3D 時用 m3 渲染圖立牌 `MFB` 暫代，主角 3D 照樣坐上去（ride 動作）。

## v188（魔王對決改成租借寶可夢）
- 使用者說明「魂系角色也是寶可夢」→ v187 的人形騎士／法師模型移除（`duelc/` 只留寶可夢）。`src/tools/duelchar/build.py` 留著當動作庫（`base_pose`／`anims`），`__main__` 才會建人形。
- **租借寶可夢**（`layer_duelcls.js` 改寫，`G.ow.duc`）：艾路雷朵（魂系劍士）、仆刀將軍（魂系將軍）、沙奈朵（法師）、超夢（法師）。`DU.me` Proxy 只把 id 換成租借的（名字、屬性、頭像、模型都自然跟著），結算前換回本體。
  - 艾路雷朵／沙奈朵原模型沒有動作：`src/tools/duelchar/pkanim.py ROOT 解碼.glb 鍵 體型` 在 Blender 依骨頭名（LArm/LForeArm/LThigh/Spine1/Head…）K 16 個動作 → `duelc/pgallade.glb`、`pgardevoir.glb`。注意這批模型的綁定姿勢是躺著的、靠節點旋轉／縮放（2.54）站起來：一律以匯入後的姿勢為基準疊加，且**每根骨頭都要 K 旋轉／位置／縮放**，否則匯出後會躺下或腿變短。T 字手臂用 `qcorr` 先放下。
  - 超夢、仆刀將軍有原版遊戲動作（attack01/02、rangeattack01/02、roar01…）：`d3Fit` 包裝記下全部片段 `A.an`，`dcClip(A,名稱)` 在攻擊三段／技能／終極時播對應片段。
- **魔王也是寶可夢**：每日魔王依難度 rw 1/2/3 → 堅盾劍怪 681／仆刀將軍 983／騎拉帝納 487，遺跡王輪替；神域巨像不變。魔王預警時播 roar01、出招依範圍形狀播 attack／rangeattack（有片段的模型）。
- 測試：模型改從使用者的 assets-main 供應（`GLBDIR=.../assets-main/assets-main/models/opt/`），draco 解碼器 `/tmp/cdn/draco` → three 套件的 `examples/js/libs/draco/gltf`。

## v189（規範 v3.1 Phase 1-A 起步：主角 num12 正式抓骨＋動作系統）
- 使用者素材在本機 `pokeatomic/`（不是 git repo）：`output/`（num1–21、npcboy、npcgirl 共 23 個未綁骨 FBX，AI 生成、每個 40–300 MB、4K 底色＋法線貼圖）、`picture3d/`（同名三視圖 PNG）、`mixamo/`（28 個 Mixamo 動作檔＋已綁骨的 num6.fbx）、`legendary_pokemon_artwork/`（規範寫 pokelegend/）、特效包。
- 抓骨流程 `src/tools/rig/`（雲端 `pip install bpy` 即可，不需本機 Blender）：
  1. `prep.py SRC.fbx OUT.blend 60000`：匯入 → **焊接頂點**（FBX 依 UV 接縫拆成上千塊，不焊會無法蒙皮且關節裂開）→ 減面。
  2. `grid.py`/`top.py`＋`ov.py`：正／側／俯視格線圖，人工讀關節中心 → `j12.json`（只寫左側，右側鏡像；dz＝腳底歸零位移）。
  3. `rig12.py`：借 Mixamo 動作檔的 41 骨架（名稱／層級／骨軸與 Mixamo 一致），移到關節位置、保留原骨軸 roll → Blender 熱擴散自動權重（焊接後封閉網格才會成功）。手指：模型四指相連，只做拇指 3 節＋合併手指鏈 3 節（規範「模型本身沒有分指」例外）。
  4. `retarget.py RIG OUT anims.json`：世界空間旋轉差重定向（不受骨長／roll 差影響），髖位移依腿長比例縮放，根位移去除（`inplace`；`"zero"`＝完全去掉水平），記錄原地速度。
  5. `ground.py`：每個動作對地（接觸幀腳底＝綁定姿勢腳底高度）；`noground` 的（懸掛、踩水、攀爬、滯空）不動。
  6. `author.py`：自製動作（兩段骨 IK 算蹲伏膝角、腳掌留地）：JumpStart／JumpAir／FallLoop／Land／LandHeavy／Ride／Victory。
  7. `export.py`：貼圖縮 2048、WebP、全部動作匯出 GLB；量出走／跑／衝刺實際步速 `stride_speed`（公尺/秒）寫進 json。
  8. 驗證：`pose.py`（極限彎曲）、`animshot.py`（動畫格）。
- `chars/num12.glb`（6.7 MB，6 萬面，35 個動作）＋`chars/num12.json`。
- `layer_num12.js`（接在 layer_v187 後）：`G.ow.pc`（新欄位；未設定＝主角 num12，0＝舊 8 位角色模型；角色頁頂端有切換鈕）。啟用時完全取代舊主角流程（仍呼叫 mfbStep 坐騎替身、np3Step NPC）。
  - 卡通材質（保留底色＋法線貼圖，**要複製 GLTF 的 normalScale**，否則光照反轉發白）＋邊緣光＋反向外殼描邊、夜晚降亮。
  - 走／跑／衝刺速度混合：權重依實測速度，三個循環共用相位 `N12.ph`、依步速推進（腳不滑）；權重每幀平滑（起步／停步）；轉彎朝內傾斜、跑快前傾；站久隨機待機小動作（LookAround/Shrug/Nod）；站著時頭轉向鏡頭方向（限角）。
  - 跳躍（新）：空白鍵／「跳」鈕（✋ 上方）→ JumpStart（蹲伏）→ 起跳 jv=5.2、重力 15 → JumpAir／FallLoop → 依落下速度 Land／LandHeavy。只影響模型高度。
  - 攀爬：ClimbDown 倒播＝往上爬；騎乘 Ride；滑翔暫用 FallLoop（規範要求之後改為飛行坐騎接應）；丟球 Throw。
- 測試：`tests/shot3d.py` 錯誤列表濾掉 404；three r147 由 `/tmp/cdn/three`（`npm pack three@0.147.0` 解壓）供應。
- 尚未做：其餘 22 個 output/ 模型抓骨、腳部 IK（斜坡）、彈簧骨骼（披風／頭髮）、表情（模型無 blend shape）。

## v190（攀爬、跳躍改成原神風，不用 Mixamo 參考）
- `src/tools/rig/author.py` 重做：JumpStart（預備只 2 幀、輕快起跳）、JumpAir（前膝抬起、後腿收、手自然張開）、FallLoop（雙手往兩側張開、腿微彎下垂）、Land（短促緩衝）、LandHeavy；新增 ClimbUp（手交替高舉抓壁、另一手胸前抓握、膝交替上頂）、ClimbIdle（雙手抓壁、呼吸）。Mixamo 的 ClimbDown 不再使用。
- `layer_num12.js` 攀爬：山地格（tile 7）且地形梯度 >.45 才算攀爬；一律面向上坡（梯度方向），身體依坡度前傾貼坡（最多 .5 rad）；ClimbUp 相位依移動距離推進，往下坡移動時倒放；停住 ClimbIdle。
- 跳躍：JumpStart 150ms 後起跳（jv 5.4），落下速度 >7.5 用重落地。
- num12 開遊戲就預先下載；載入中不再顯示舊主角立牌。

## v191（CharacterRegistry、NPC 正式 3D 模型、批次抓骨工具）
- `chars/registry.json`（`src/tools/rig/mkreg.py` 產生）：每個角色 id、名稱、model／meta、三視圖、骨架類型、動畫組、抓骨來源、驗證狀態 `rig`（pass／fix／fail）、protagonist、npc、interact。新增角色＝放 GLB＋json 再加一筆。
- `layer_chars3d.js`（接在 layer_num12 後）：`crReg()`、`crLoad(id)`（只載 rig=="pass"；快取）、`crInst(R)`（SkeletonUtils.clone）、`crPlay`、`crToon`（共用卡通材質＋描邊）。**覆寫 `np3Step`**：訓練家 NPC 改用 npcboy／npcgirl（依 id 雜湊挑選），待機隨機起始時間與速度（不同步）、6 格內轉身＋頭先轉（限 ±50°）、第一次走近 5 格揮手、2.5 格內說話動作；`o3Obj` 包裝改以 registry 有 NPC 為前提收集 k==5。
- 批次抓骨（`src/tools/rig/`）：`batch_prep.sh`／`prep2.py`（bmesh 焊接、關閉復原、兩段減面，省記憶體）；超大檔（num5 795 萬面，Blender FBX 匯入器會爆 7GB）用 `fbx2blend_bands.py`：自寫 FBX 二進位讀取 `fbxbin.py`（numpy）→ 焊接 → 依高度切 5 段各自減面（切口頂點鎖住）→ 合併焊回。`autojoint.py`：以 num12 關節比例為範本依身高／手臂展幅縮放，肩用身體比例、手腕用實測截面、手肘沿連線、手掌依手臂角度旋轉，膝／踝／脊椎用截面中心修正；`checkj.sh` 產生關節疊圖。`rig12.py` 加孤立碎塊補權重（最近有權重頂點複製）。`fixw.py`：離腿骨軸線 .07–.13（身高比例）以上的頂點（裙擺／披風／長髮）腿權重轉給髖部，保留 25%（`me["fixw"]` 防重複）。`batch_rig.sh`：autojoint→rig→retarget→ground→author→ground→export→驗證圖 `sheet_<id>.jpg`。

## v192（output/ 全部 23 個角色抓骨完成）
- `chars/<id>.glb/.json`：npcboy、npcgirl（3 萬面、1024 貼圖）、num1–21（5 萬面、2048 貼圖；num12 6 萬面）。全部 Mixamo 41 骨、37 個動作，`chars/registry.json` 全部 rig="pass"。報告 `docs/RIG_REPORT.md`、驗證圖 `docs/rig/<id>.jpg`。
- 目前遊戲裡實際用到：num12（主角）、npcboy／npcgirl（訓練家 NPC）。其他角色等劇情設計確認後（規範 9.8）再放進場景。
- 特殊處理：num5（795 萬面）→ `fbx2blend_bands.py`；熱擴散在原網格與 1.2cm 體素替身都失敗 → `rig12.py` 備援改 `VOX=0.03` 體素替身＋資料傳遞；手關節人工 `src/tools/rig/j5.json`；`armfix.py ID .33 .85`（肩外側、腰以上頂點歸手臂鏈，修袖尖卡在胸前）。
- 記憶體：雲端 7GB，前處理與抓骨不要同時跑大檔；>150MB 的 FBX 用 prep2.py 或 fbx2blend_bands.py。

## v193（攀爬只在陡壁、訓練家減量＋名牌、路人）
- `layer_num12.js` 攀爬門檻：地形梯度 >1.0（約 45°，已在攀爬時 >.85 才放開，避免邊界抖動）；攀爬時身體與壁面平行（π/2−atan(坡度)，上限 .72 rad）。緩坡只走路，上坡微前傾 `N12.upT`。山地格約 22% 超過門檻。
- `layer_chars3d.js`：
  - 訓練家減量：`npcKeep(e)` 依 id 雜湊保留 30%（`NPC_KEEP`），每次載入對 `OW.E` 原地過濾（`OW.E._thin`）；`owGone` 是 base 區塊內 const 無法覆寫。注意 `OW` 是 const，**不在 window 上**（要用 `typeof OW`）。
  - 名牌「⚔ 野生訓練家」：canvas Sprite（depthTest 關、16 格內淡入），`NP3.m.delete` 包裝時一併移除。
  - 路人 `PSB`：起始城鎮 4 位＋前 6 個村落各 1 位（npcboy／npcgirl），狀態 idle／walk（在出生點 6.5 格內找可走點，步速依 stride_speed）／greet（玩家 3 格內停下轉身揮手→說話，DOM 對話泡泡 `.psbB`，同時只顯示一個）。40 格外卸載。

## v194（腳部 IK）
- `layer_num12.js` `n12FootIK`：地面行走／待機時（非跳躍、攀爬、騎乘、一次性動作），量兩腳腳踝下方地面 `o3G` 與角色中心地面的差 dg；骨盆往下移到較低那腳（`N12.ikp` 平滑、只往下）；另一腳以兩段骨解析 IK（保留目前膝蓋朝向當極向量）把腳踝抬到地面＋綁定腳踝高度（`R.restF`，載入時量）。擺動中的腳（離地 >.18）不受影響。`n12RotW` 用世界旋轉差換算成骨頭本地四元數。
- 注意：layer 最上層不能 `new THREE.*`（three 是之後才從 CDN 載入），否則整個 layer 之後的程式都不會執行。

## v195（次要動態：布料／頭髮等效彈簧）
- 模型沒有頭髮／披風骨頭 → 規範 3.11-三「等效物理」：`n12SwayAttr(mesh)` 載入時用綁定姿勢骨頭位置（boneInverses 反矩陣）算每個頂點到腿／手臂／脊椎骨段的距離：髖部以下且離腿骨 .06–.15（身高比例）＝裙擺／披風下段；頸以下髖以上且離骨架 .1–.2＝背後長髮／披風上段 → 頂點屬性 `aSway`（0–1）。num12 約 18% 頂點。
- 著色器 `n12SwayVS`：skinning 後 `transformed += uSway*aSway² + 微風正弦*aSway²*uWind`（描邊材質同步）。`n12SwayStep`：世界速度轉模型本地（朝 +z），目標＝往運動反方向拖（x .02、z .06 × 速度）＋轉彎外甩（−轉向率×.02）＋跳躍上下延遲，阻尼彈簧 k55／c7.5（會回彈），上限 .17×身高；風力隨速度增加。
- NPC／路人（`crToon`）也有 aSway 與微風（共用材質，`uSwT` 在 np3Step 推進），不含速度拖曳。
- 注意 three r147 的 BufferAttribute 沒有 `getComponent`，用 `.array[i*itemSize+k]`。

## 劇情設計文件（規範 9.8 第一步，尚待使用者確認）
- `docs/story/STORY_DESIGN_v1.md`（線上 Claude Doc 的匯出副本）：《星脈紀》4 卷＋序章＋24 章、23 個模型的角色分配（num21 司辰＝師父／黎明之主、num10 玄焰＝對手、num16 霜燼、num15 赤縛、num1 緋鴉、num13 魅瞳、num5 瞬詠…）、影子寶可夢起源、角色任務、伏筆表、缺少資源（末代王模型、原初之神外形、BGM）。
- 使用者已授權直接實作（「你覺得可以就繼續…我不想被暴雷」）：**之後回報進度時不得在對話裡透露劇情內容**（只說做了第幾章、系統功能）。文件可自行修訂擴充。

## v196（劇情系統《星脈紀》：序章＋第一卷＋第二卷，共 12 章）
- `layer_story.js`（引擎，接在 layer_chars3d 後）＋`layer_story_data.js`（序章＋第一卷）＋`layer_story_v2.js`（第二卷，`SXC` 中把「v2 製作中」換成 7–12 章＋「v3 製作中」；新卷照這個方式接）。☰「任務劇情」第一項「✦ 主線：星脈紀」開回顧（`mGo2`），舊主線改名「前傳：天裂紀元」。教學在序章完成前／演出中暫停。sxTick 有鎖 `SXR.tk`（避免 400ms 計時器重入造成重複戰鬥）；場景回傳 false（戰鬥輸）不前進、不記 seen。全域物件 `SXR`（**不能叫 SX**：base 已有 const SX 狀態文字表）。存檔 `G.ow.sx={c 章,s 步驟,f 旗標,nm 玩家名,seen 看過的場景,dn 完成章}`。
  - 舊主線（layer_saga／saga2）不再自動播序章（每 1.5 秒設 `G.ow.sg.p0=1`），地圖 HUD 也不畫舊章節目標（owHud 包裝暫時把 G.ow.sg 設 null）；頁面保留。
  - 演出：`SXS[場景]` 步驟陣列：spawn（人物 `who`=registry id；`k`+`m` 自訂鍵與模型；寶可夢 `pk`（"starter"＝選的夥伴）、`shadow` 影化紫黑色＋脈動、`h` 身高）、despawn、place、face、move、cam（shot: close／two／over／sky／預設環繞 at+dist+h+yaw+orb；`cut` 直接切）、say（`to` 看向誰、`anim`、`style` inner／heart／dream／roar、`nm` 名字、`{P}` 玩家名）、narr、title、fade、wait、shake、fx（crack 天空裂縫常駐 `f.crack`／pulse 心聲脈衝／light 光柱／flash／impact）、name、starter、battle（`foes:[[id,等級差,血量倍率]]`，`B.gmode=-3` 禁捕捉、`B.sxq`）、unshadow、pkatk、pkhit、flag、give、run。
  - 鏡頭：包裝 `o3Cam` 直接改 O3.cam；遇建築格（11/13/15/19）往內縮。演出時 body.sxOn 隱藏所有 HUD 按鈕。
  - 任務：`SXC[章].steps`：scene／talk（NPC 頭上「！」、近了出現「💬」鈕）／go（光柱目標，到達播場景）／fight（pre→戰鬥→post，輸了 8 秒冷卻）／ruin（RU[i] 通關後播 done）／wait。左上任務追蹤 `#sxQ`（方向箭頭＋距離），點它開劇情回顧 `sxReview`（看過的場景可重播，戰鬥略過）。
  - 地點 `SXA`：全部執行期由城鎮中心、最近觀景點、RU[0]、最近村落、3D 競技場地標算出（`sxFree` 找可走格，不站山）。
  - 測試：`python3 tests/story.py OUTDIR [W H 截圖數]`（PRE 先執行 JS；EVERY 每 N 句截一張；戰鬥直接判勝）。寶可夢模型：`/tmp/p3d/models/opt/regular/<id>.glb`（從 GitHub Pokemon-3D-api/assets sparse checkout）。

## v197
- 教團幹部頭銜改名（使用者覺得「第 N 使徒」太像原神）：霜燼＝執燈人、赤縛＝守爐人、緋鴉＝掩燈人。劇本、docs/story 副本與線上 Claude Doc 都已改。

## v198（主線完結：第三卷 13–18 章、第四卷 19–24 章＋尾聲）
- `layer_story_v3.js`、`layer_story_v4.js`（接在 layer_story_v2 後），SXC 最後是 `{id:"end"}`（wait 步驟，點任務追蹤可重看）。
- 新地點：`SXA.snow`（離城鎮最近、5×5 都是雪地生態區 `o3BioId==3` 的陸地，快取）、雪原周邊的研究所／王都、RU[3]／RU[4] 入口、浮島（`ISL[i]` 原始座標，需飛行；`isl*g` 是正下方附近的地面）、巨像點、影界入口、天穹頂 `dawn`。
- 引擎新增：battle `any:1`（勝負都繼續，結果存 `f["b_"+key]`）、`tint` 步驟（#sxTint 影界紫色濾鏡，場景結束自動清掉）。尾聲設 `f.crackClosed=1` → 天空裂縫消失。
- 缺少資源（用現有寶可夢模型代替並寫在劇情裡）：末代王之影用影化 477、被拼起來的神用影化 493、巨像用影化 383；專屬造型待使用者提供。

## v199（影子寶可夢：野外出現與淨化，規範 Phase 3）
- `layer_shadow.js`（接在 layer_story_v4 後）：主線第一章完成後（`G.ow.sx.c>=2`），owSpawn 新生成的野生寶可夢約 7% 影化（`w.f.sh=1`、血量 ×1.4、主動衝過來；不含色違／傳說／擬王種）。注意 base 原本就有「暗影化」概念：持有寶可夢的 `m.sh`、`B.sh` 暗影對手、`G.sx`（舊統計，和劇情的 `G.ow.sx` 無關）；敵方名字顯示「（暗影化）」也是 base 依 f.sh 自動加的。
- 外觀：大世界 3D 模型紫黑色＋脈動自發光＋光暈球＋腳下光環＋上飄黑火粒子，名牌「◆ 影化」；橫向對戰 3D 模型同色、2D 圖濾鏡＋光暈、右上「◆ 影化（可淨化）」標籤。劇情 shadow:1 的戰鬥也標記 f.sh。
- 捕捉：沒有淨化之力（`G.ow.sx.f.purify`，主線第十二章）→ 精靈球被彈開、不消耗；有 → 照常捕捉，成功後新寶可夢 `m.pur=1`（新欄位）＋「淨化成功」大標題。`newMon` 是 base 的 const，不能包裝 → 在 ball 包裝裡輪詢 `G.nu` 之後的新寶可夢。打倒影子寶可夢額外 $800+Lv×60。
- 測試腳本範例：/tmp/shd.py（手動 push 野生→owSpawn 擲骰→fbStart→ball）。

## v200（取消滑翔：高處落下由飛行坐騎接住）
- `layer_fall.js`（接在 layer_shadow 後）：`exCanGlide` 永遠 false（🪂／X 不再出現）；`exGlide(up)`（飛行／龍屬性 ✨ 上升氣流）改成 `fallCatch("draft")` 直接騎上飛行坐騎。
- 斷崖：每幀比較腳下地面高度 `FALL.g0-g`，一幀落差 >1.4（且不在攀爬）→ `N12.air=1`、`N12.jy=落差`，模型從原高度依重力落下（FallLoop／重落地）。總落差 >3 且下落 0.38 秒後、或在空中再按「跳」（`n12Jump` 包裝，離地 >1.1）→ `fallCatch`：找飛行坐騎（`o.pk[2]`，沒有就第一隻 MT 類別 2）→ `owMount`、`O3.alt` 保留高度、旋風特效、「🪽 ○○ 接住了你！」。沒有飛行坐騎就照樣落地。冷卻 1.5 秒；騎乘中／演出中不偵測。
- 注意：`N12` 是 const，**不在 window 上**，要用 `typeof N12`。測試：/tmp/fall2.py（設 `FALL.g0=o3G+4` 模擬斷崖）。

## v201（NPC／路人／劇情角色腳部 IK）
- `layer_ik2.js`（接在 layer_fall 後）：`ikFeet(I,cx,cz,S,dt)` 通用版兩段骨 IK（演算法同 v194 `n12FootIK`，用 `n12RotW`）。綁定腳踝高度 `S.rf` 在第一次兩腳高度差 <3cm 時量。包裝 np3Step（在劇情 sxActStep 之後）：訓練家 NP3、路人 PSB.L（玩家 22 格內，最多 14 個）、劇情演員 SXR.act 全部。測試：斜坡 0.87 上兩腳踝都在各自地面上 0.08（＝綁定高度）。

## v202（劇情鏡頭不再被 3D 地標擋住）
- `layer_story.js`：`sxRayK(p,t)` 在每個鏡頭開始時（sxCam，不是每幀）從目標往鏡頭對 W3 場景打 Raycaster（略過蒙皮角色、點／Sprite、加法混合、透明度 <.45、背面材質的天空、半徑 >400 的物件），close／two／over 試 4 種變化挑最通透的，存 `c._v`／`c._k`（被擋就拉近到擋住物前）。
- `sxFree` 避開傳送錨點（`WPT` 2.6 格內），演員不會站在錨點的巨大晶體上。
- 演出中每幀依 `W3.on` 切換 body.sx3（隱藏 2D 畫布 HUD），避免 3D 剛啟用時 HUD 露出。
- 注意：`RK` 是 base 已有的全域，測試別拿來用。

## v203（配音／背景音樂系統：日文配音＋繁體中文字幕）
- 使用者指定：**配音是日文、字幕繁體中文**。`layer_voice.js`（接在 layer_ik2 後）：
  - 配音檔 `voice/ja/<場景>/<第幾句 say 三位數>.mp3`、旁白 `voice/ja/<場景>/n<三位數>.mp3`；say/narr 可寫 `vo:"路徑"` 覆寫。播放時背景音樂壓到 35%，下一句或場景結束就停。
  - 背景音樂：步驟 `{bgm:"名稱"}`→`bgm/<名稱>.mp3` 循環、1.2 秒淡出／1.5 秒淡入；`{bgm:null}` 停；場景結束回到章節 `C.bgm`。
  - **只播 `voice/index.json`／`bgm/index.json` 清單內的檔案**（沒有清單就完全不發請求，避免 GitHub Pages 一堆 404）。放檔案後跑 `python3 src/tools/voice/index.py`。
  - 音量 `G.ow.snd={vo,bgm,se}`（新欄位），對話框右上「🔊」設定面板。
  - 台詞清單：`python3 tests/voicelist.py` → `docs/voice/lines.tsv`（712 句：檔名、場景、說話者、中文、風格、日文〔待填〕）。**內含完整劇情，不要給使用者看**（他不想被暴雷）。

## v204 同伴委託＋歷史碎片
- `layer_sidequest.js`（引擎）＋`layer_sidequest_data.js`（13 條同伴委託劇本，場景 id 以 `q_` 開頭，存在 SXS）。
  - 表 `SQKL`（不要用 SQ/SQL，SQ 與 base 撞名）；狀態 `G.ow.sx.q[id]={s,d}`，追蹤中 `G.ow.sx.aq`。
  - 解鎖條件 `un()`，多半是 `sxG().dn.cN`。步驟 k：talk / go / fight（pre 場景＋foes）/ scene。
  - 委託人演員鍵 `q_<id>_<模型>`；sxSay / sxPos 會把模型 id 自動對到 q_ 演員。
  - 藍色 ◆ 標記、#sqTalk 按鈕、#sqQ 追蹤列；劇情回顧裡有「◆ 委託」日誌。
  - 測試：`SQ=1 AUTO=1 PRE=... python3 tests/story.py OUT ...`（13 條全通過）。
- `layer_lore.js`：歷史碎片 25 則，`G.ow.lore={n,seen}`。每解開一個機關（G.ow.gm）或觀景點（G.ow.vp）取得下一則；舊存檔第一次載入時依已解數量補發。內容依主線章節分級顯示，劇情回顧裡有「📜 歷史碎片」。

## v205 地區委託
- `layer_region.js`（接在 layer_lore 後）：12 個村落（`VIL[i].n`）各一條地區委託，id `r1`–`r12`，推入 `SQKL`，場景 `r<N><a/b/c>`。委託人是 npcboy／npcgirl，用唯一 id `rg_*`（名字在 SXN），任務／步驟的 `m` 欄位指定模型。
  - 地點 `SXA.v<i>`（村內）／`v<i>b`／`v<i>o`（往外 16 格郊外）／`v<i>o2`／`v3vp`（楓林村最近觀景點）；`F` 會找 3 格內沒有建築格的空地（避免鏡頭卡進房子），結果快取。
  - 引擎新增：talk 步驟 `need()`／`ng`（條件未達時只顯示提示，例如要有水屬性寶可夢）；sqGivers 支援 `m`；sxAt 包裝讓地點／朝向可以寫委託人 id。#sqTalk 只在大世界、非演出時可按。
  - 日誌標題改「◆ 委託（同伴・地區）」。測試：12 條全通過。

## v206（日文配音稿、劇情鏡頭修正）
- **日文台詞**：`docs/voice/ja/*.tsv`（檔名＼t日文），`tests/voicelist.py` 會合併進 `docs/voice/lines.tsv` 第 6 欄（目前 972/972 句）。名字／專有名詞對照 `docs/voice/ja_names.tsv`（新增台詞時照這張表）。**內含完整劇情，不要給使用者看。**
- 劇情鏡頭（layer_story.js）：
  - `sxRayK` 之前在場景有巢狀 Sprite（名牌）時直接丟例外、被當成「沒有遮擋」→ 補 `R.camera=W3.cam`；並忽略離目標 0.6 內、離地 0.9 以下的命中（草叢）。
  - `sxObst` 加鏡頭周圍地形檢查（0.5／1.1 格圓周最高地面 +0.45）。
  - 4 個角度都被擋且拉近後 <1.3 m → 試著把鏡頭抬高 1.2／2.4（`c._up`）；拉近後最少 1.1 m（不再鑽進角色頭裡）。
  - 演出時 `w3Props` 包裝把樹木立牌的 dither 目標換成鏡頭目標、範圍 2.6、含鏡頭正後方、整棵隱藏（layer_world3d.js 新 uniform `uDw/uDk/uDf`）。
  - `sxPos("pc")` 的 yaw 原本用 `window.N12`（永遠 undefined）→ 改 `typeof N12`。
  - `sxOpen(p,R)`（layer_region.js）：主線 `SXA.vil`／`SXA.fest` 基準點移到周圍 4 格沒有建築的空地。
- 測試注意：swiftshader 只有個位數 fps，`sxCamStep` 的 dt 上限 0.05，截圖常抓到鏡頭移動中途，判斷遮擋要看 `SXR.ct`／`sxShot` 而不是只看截圖。

## v207（劇情專屬角色設定圖上線）
- 使用者提供 4 張設定圖：末代王・歐瑟洛斯之影、末代王・歐瑟洛斯（生前）、原初之神、被強行拼合的神。`src/tools/story_art/cut.py SRC sart` 切出 `sart/<key>_{f,s,b}.webp`（去背三視圖，側面朝左）＋特寫／動作格（head、mark、think、bloom、over…，保留底色）。被強行拼合的神底色是淡紫漸層＋上方深色筆刷帶，用 `grad`／`top` 規則另外去背；`EX` 表把隔壁格子塗白。sw.js 也快取 /sart/。
- `layer_storyart.js`（接在 layer_region 後）：
  - 劇情看板演員：spawn `{k,bb:"king_sh",alt:"king",at,face,shadow}`。圓柱式面向鏡頭，依鏡頭在角色哪一側切正／側／背（側面依朝向鏡像），光暈 Sprite、上飄粒子、腳下陰影、呼吸／漂浮、受擊閃光、pkatk 前衝；群組 `userData.base=1`（劇情鏡頭的遮擋射線不把它當障礙）。`SXART` 表：身高、光暈色、粒子色、名字。
  - `unshadow` 若有 `alt` → 2.2 秒淡入成 alt（末代王之影→生前的王、被拼合的神→原初之神）；`despawn` 化成光散去，`A.b11=1` 時射出十一道光柱。
  - 新步驟 `{art:"mem:king_head",cap,ms}`：畫面中央插圖（`mem:` 加回憶濾鏡）；battle 的 `cut:{img,n,sub,col}` 開戰前 Boss 登場字卡；battle 的 `art:{477:"king_sh"}` 讓該敵方改用設定圖（動態推入 FM 形態 `k:"sa_<key>"`，名字跟著換；`sv3Act` 包裝對這種形態不載 3D 模型）。
  - 套用：第十七章冰之王座、第二十四章終章（取代影化 477／493 暫代）；第九章「兩張王座」、第十五章末代王、終章神的聲音／化光處加插圖；歷史碎片「兩張王座」「王族的書」附圖（`LORE[i][3]`）。
- 這些角色仍沒有 3D 模型（使用者給的是設定圖）；外觀需求文件已更新狀態。

## v208
- 第二十章的巨像也改成看板：`SXART.colo`（`img:"col/enma_c.webp"`、`one:1` 只有單一視圖不鏡像、影化時用 `img` 的看板改乘紫色），對戰 `art:{383:"colo"}`＋登場字卡。鏡頭 dist 20／15、h 5／4。
- 劇情鏡頭再修：
  - **效能**：`sxRayK` 只對建築／地標打射線——略過 InstancedMesh（樹、草、岩石）、地形群組 `W3.tg`、水面、天空、草叢，以及含 SkinnedMesh 的角色群組（快取 `userData._sk`，子物件數變了重算）。原本主角 12 萬面蒙皮模型一次射線 57 ms；現在 20 次 5 ms。地形遮擋交給 `sxObst` 取樣高度。
  - 環繞鏡頭（`at`＋`dist`）被擋：先抬高 2／4／7，再試著繞目標轉 ±0.8／±1.6／±2.4／π。
  - 雙人／近景被擋得很近：試抬高 4.5 往下拍；仍被擋 <0.8 → 繞目標旋轉（`c._rot`，`sxRot`）× 抬高 0／1.5／3。
  - `sxShot` 每幀的地形檢查改在套用 `_up`／`_rot` 之後算（之前先檢查再抬高，抬高了還是被拉近）。

## v209（角色頭像、人物誌、巨像解放）
- `chars/pt/<id>.webp`（23 張，320×400，約 670 KB）：`src/tools/portrait/render.py ROOT id...`（bpy／Cycles 48 samples、Idle 動作第 12 格、正交鏡頭 ortho_scale .7 對準頭骨 `*Head` 下 .07、三盞面光）。換模型後重跑再轉 webp。
- `layer_codex.js`（接在 layer_storyart 後）：
  - 人物誌 `cxUi()`（劇情回顧「👥 人物誌」）：`CXD`＝[id, 名, 稱號, [[章 id, 介紹]…]]，第一筆的章節看過（`s.dn` 或該章任一場景已看）才算見過；每條介紹依章節解鎖，未解鎖顯示「（主線推進後解鎖）」。
  - 對話框頭像：sxSay 包裝在名字前放圓形頭像（`#sxPt`）；只限 num* 與主角，名字含「？」或 heart／dream 風格時不顯示（避免先看到長相）。`G.ow.snd.pt===0` 可關。
  - 巨像解放：第二十章完成後，`G.ow.czw`（神域巨像永久擊敗紀錄）每多一具，就播一段 `lib_<k>` 小演出（設定圖插圖＋兩句心聲），記在 `G.ow.sx.lib[k]`（新欄位），獎勵 $1.5M＋碎片 +1；焚世終焉神在第二十章自動算解放；11／11 → 稱號「十一巨像的友人」＋祈願卷 ×5。劇情回顧「🗿 巨像解放」看進度。

## v210（星願祈禱：傳說寶可夢祈願橫幅，規範 11.6）
- `lgd/<id>.webp`＋`lgd/index.json`（88 張：legendary 65、mythical 23）：`src/tools/banner/prep.py SRC OUT` 從使用者的 legendary_pokemon_artwork 去白邊、裁切轉檔。sw.js 也快取 /lgd/。
- `layer_banner.js`（接在 layer_codex 後）：☰ 的「抽寶可夢」（`go('gacha')`）改開 `bnUi()`；設 `window.BN_OLD=1` 可回舊頁。
  - 每週一輪替 3 個橫幅（`bnActive`）：限定・傳說、限定・幻之、常駐（沿用原本 `roll()` 規則，只換演出）。
  - 橫幅全部用 canvas 程式繪製（`bnDraw`）：依 UP 主屬性 `BNR_TH`（場景、配色、粒子、主題詞），遠景／中景靜態層快取，旋轉光芒、雙層符文法陣、背光、寶可夢外發光＋輪廓光＋倒影＋陰影＋浮動、屬性粒子、前景霧、雕花金框、漸層描邊標題、★ 徽章、原創簡介 `BNR_D`。
  - 機率與保底資料化 `BNR_RULE`（5★ 0.8%、66 抽起軟保底、80 抽必中、50/50＋大保底；4★ 6%、10 抽保底），兩個限定共用。存檔新欄位 `G.ow.bn={p5,p4,g,n,h}`。花費＝抽獎券 1 張＋`gc()` 金錢（十連 9 倍）。
  - 演出 `bnShow`：依最高稀有度顏色的流星→符文→閃光（UP 加彩虹光芒），單抽大卡／十連 5×2 卡、5★ 在十連時先單獨展示，跳過鈕；沒有 3D 圖的寶可夢退回像素圖。

## v211（可進入的室內：寶可夢中心、商店，規範 Phase 2）
- `layer_interior.js`（接在 layer_banner 後）：真 3D＋主角 num12 時，`owDoor` 包裝讓門 tile 12／14 進入室內（`inrEnter("pc"|"shop")`，S=="inr"，build.py R 在 draw 表加 `inr:inrUi`；全螢幕 #inrRoot，自己的 WebGLRenderer，離開時 `glFree`）。沒有真 3D、沒用 num12 或劇情演出中 → 舊行為。
  - 場景全部程序化（three.js＋canvas 貼圖）：大理石地板、地毯、護牆板＋灰泥牆＋線板、天花梁、窗（日夜換色）＋光束＋浮塵、吊燈（點光＋光暈）、門外景色。寶可夢中心：弧形櫃台、回復機（6 個球槽、心電圖螢幕）、精靈球大徽章＋招牌、畫框（m3 算繪的吉利蛋／幸福蛋）、壁燈、柱子、L 形沙發＋茶几、書櫃（實例化書本）、電腦（→ 箱子）、布告欄、販賣機、盆栽。商店：收銀台、三組貨架＋實例化商品、冷藏櫃、精靈球金字塔、海報。
  - 角色：主角 `N12.R.g` 直接搬進室內場景（離開時搬回 W3.sc），Idle/Walk/Run 相位混合；喬伊小姐 npcgirl、旅行訓練家／店員 npcboy（crLoad／crInst，近了轉頭、第一次揮手）。
  - 操作：左半拖曳搖桿、右半拖曳轉鏡頭、WASD、Shift／「跑」、E 互動、Esc／🚪離開、走回門口自動出去。碰撞 `INR.col`（方形）＋`INR.cir`（圓形）。互動點 `INR.act`。
  - 對話 `inrSay(名,文,選項)`（打字機、選項），說話時鏡頭切成雙人側拍（`INR.tc`）。回復：球依序放上回復機、燈號跑動、和弦音效，然後全隊回復（同 base owDoor 12）。商店店員／電腦 → `go("shop"|"box")`，`INR.ret` 讓回來時（go 包裝）回到室內原位。
- 測試：/tmp/inr.py（inrEnter 後截圖、走路、對話、回復、離開）。

## v212（天氣系統、游泳、水流）
- `layer_weather.js`（接在 layer_interior 後）：
  - 天氣 `WX`：晴／多雲／雨／雷雨／雪／霧／沙塵（`WX_K`、參數表 `WX_P`：cov 雲量、rain、snow、fog、sand、storm）。每 8 分鐘一個時段（`owh` 雜湊）＋玩家所在生態區決定（雪原 bio 3 的雨變雪、沙漠 bio 2 是沙塵；夜晚較常起霧），參數平滑過渡。測試：`window.WX_FORCE=k; WX.slot=-1`，`window.WX_FAST=1` 立即切換。不新增存檔欄位。
  - 表現（只在真 3D）：包裝 `o3Sky`（天空／地平線／霧色變灰、沙黃、霧白，閃電時變亮）、`w3Light`（sky shader 加 `uCov` 雲量與雲色、霧距縮短、日光／半球光減弱、曝光 `toneMappingExposure` 依雲量、地形與植物變濕變暗、雪地偏白）；雨絲＝面向鏡頭的細長四邊形（40×22×40 盒子繞鏡頭循環）、雪／沙＝Points；地面雨滴漣漪＋游泳波紋（實例化圓環池 `o.rip`）；雷雨每 5–16 秒閃電（鋸齒光帶＋場景閃白）＋雷聲（距離延遲）；雨聲（WebAudio 濾波噪音，第一次點擊後啟動，跟 `G.ow.snd.se` 音量）。舊 2D 雨（`O3.rain`）在真 3D 時關閉；layer_fun 的雨後彩虹改用 `wxRainbow()`（5 分鐘內下過雨且雲散）。
  - 玩法：`wildFoe` 包裝，天氣時 45% 機率重抽成對應屬性（`WX_TY`：雨＝水電、雷雨＝電水惡、雪＝冰、霧＝幽靈超能、沙＝地面岩石）；天氣變化時 gnItem 提示。
- 游泳（真 3D＋num12、步行）：`exFree` 包裝讓深水 tile 3 可走；`N12.swim` 時 layer_num12 用 `Swim` 動作、身體沉到水面下（O3WL−身高×.62，輕微浮動）、不能跳。速度 ×0.5，體力消耗（移動 5／快游 14／漂浮 2.5 每秒），體力用完 → 水上坐騎（`wxWaterId`：`o.pk[1]` 或第一隻 MT 類別 1）接住，沒有就沖回最近岸邊。layer_explore 的「冰融化回岸」在可游泳時不觸發；`EX.slide` 距離 >6（傳送）時取消。
- 水流：海流向量場 `wxFlow(x,y)`（多個正弦組合，0.1–0.54 格/秒），游泳時被帶著漂；玩家附近深水有順流移動的白色流紋（實例化 `o.flow`）。
- 測試：/tmp/wx.py（找深海岸邊、各天氣截圖、游泳、體力耗盡救援）。

## v213（ModeManager／AssetManager、無盡深淵遠征）
- `layer_mode.js`（接在 layer_weather 後）：
  - **ModeManager `MM`**（規範 7.2）：`MM_DEF` 登記每個 S（名稱、分類）。S 改變時（draw 包裝＋每 300ms）執行上一個模式登記的清理；新模式請用 `MM.timer/every/listen/raf/onLeave` 綁計時器、事件、動畫，離開自動清掉。draw 在非大世界模式丟例外 → 錯誤卡（回大世界），記在 `MM.err`；`MM.log` 最近 40 次切換。
  - **AssetManager `AM`**：包裝 `fetch` 與 `THREE.GLTFLoader.prototype.load`（只記本站資源），`AM.st[路徑]={s:ok|fail|load,n,ms,code}`；`AM.get(url,kind)`（json/img/glb/text 快取、6 併發、失敗重試 1 次）、`AM.idle(list)` 閒置預載；`AM.opt` 是「沒有也正常」的選用資源（voice/bgm 清單）。
  - ☰「紀錄與設定」→「🧰 資源與模式狀態」`mmPanel()`：成功／失敗數、缺少資源清單＋重試、目前模式、模式分類、最近切換、模式錯誤。
- `layer_abyss.js`（接在 layer_mode 後）：**無盡深淵遠征**（規範 7.3-A），S=="abyss"（`abyssUi`，build.py R 已登記），☰「探索」→「🕳️ 無盡深淵遠征」。
  - 每層三扇門（`abDoors`，依 run.seed＋層數決定）：戰鬥／精英（3D 競技場，`A3.run.ab={goal,elite}`，a3Kill／a3End 包裝）、謎題（沿用 `ruPuz`，`ruPzEnd` 包裝，r.ab=1）、寶箱（可能掉遺珍 bdRelic）、祝福（三選一 `AB_BL`，疊加）、事件（商人／賭徒祭壇／迷途寶可夢／碎裂鏡子）、泉水（全隊回復）。每 5 層守門魔王（`duelStart({...,ab:層數})`，`AB_BOSS` 輪替，duEnd 包裝不佔每日 5 勝）。
  - 祝福套用：a3Start（`AB_F` 旗標時攻擊／生命）、duHitB（攻擊）、魔王戰開場（生命、復活、必暴擊次數）。湧泉每層回復 25%。
  - 戰利品 `run.loot` 逐層累積（金錢受黃金、碎片受星屑加成），撤退全拿、被擊敗拿一半（`abEnd`）。最深紀錄與里程碑 `AB_MS`（10／20／30／50 層：祈願卷＋稱號）。主題每 10 層換（`AB_TH`）。
  - 存檔新欄位 `G.ow.ab={best,runs,ms,last,run}`。測試：/tmp/ab.py（祝福、事件、戰鬥、謎題、魔王、撤退、狀態頁）。

## v214（劇情建築與室內，規範第 10 章）
- `layer_interior.js` 引擎擴充：`inrEnter(k,keep,opt)`（opt 存 `INR.opt` 傳給建造函式）、建造表 `INR_B[k]`、`INR.anim`（每幀動畫回呼，火焰／燭光／氣泡…）、木地板 `st.wf`、地板顏色 `st.fc`、磁磚尺寸 `st.ft`。鏡頭改成沿視線縮短距離（不再被牆夾成俯視）。門 tile 16（道館）也進室內。
- `layer_interior2.js`（接在 layer_abyss 後）：
  - 民家 `house`（依 opt.seed 變化房間大小／配色）：床、餐桌椅＋水果、蠟燭（夜晚亮）、壁爐（夜晚或下雪時點火、閃爍點光）、廚房（鍋、調味罐）、書櫃、地毯、盆栽、畫框（m3 寶可夢）。住民台詞依主線進度分 4 級（`INR_HL`）＋天氣（`INR_HW`）；夜晚一半機率在睡覺。可調查：廚房、抽屜（每天一次小獎勵 `inrOnce`）。
  - 圖書館 `lib`：書架（實例化書本 `inrShelf`）、閱讀桌＋檯燈、吊燈、地球儀；館員 → 歷史碎片 `loUi`（z 拉到 480）；**禁書區**封印門主線第 10 章後開放（首次 🌟 碎片 +1，`G.ow.inr.sec`）。
  - 研究所 `lab`：三座發光培養槽（氣泡）、工作台＋螢幕＋顯微鏡、伺服器機櫃閃燈；主線第 2 章後出現影化樣本艙；生態研究電腦：圖鑑登錄數里程碑 `INR_DEXMS`（30/80/150/300/600 種，金錢＋祈願卷，`G.ow.inr.ms`）。
  - 神殿 `temple`：石柱、火盆、紅毯、三層祭壇、浮動星脈石；**十一盞燭火＝已解放的巨像數**（第 20 章後依 `G.ow.sx.lib`）；每日參拜（星之砂、30% 碎片 +0.2，`G.ow.inr.tp`）；神官台詞依進度。
  - 道館 `gym`：球場畫線、看台、旗幟、獎盃、聚光燈；館主 → 原本道館頁 `go("gym")`，回來回到室內。
  - 入口：`inrVilDoors()` 依 `VIL[i].h` 算每棟門口（門在 +z 面中央，前方 .55 格），每村第一棟依村序是 圖書館／研究所／神殿，其餘民家；靠近 1.6 格 ✋（actCur 包裝）。
  - 存檔新欄位 `G.ow.inr={d,ms,sec,tp}`。測試：/tmp/inr3.py（五種室內各兩個角度＋全部互動）。

## v215（活生生的世界：野生寶可夢生態＋NPC 作息，規範 13.1／13.2）
- `layer_eco.js`（接在 layer_interior2 後）：
  - 野生寶可夢 `w.eco={tp,noc,st,tm,hx,hy,ty,cd,ldr,ox,oy}`；`ecoStep` 在 o3Pre 包裝裡每幀控制 `w.vx/vy`（`w.t=1e9` 讓 base 的隨機閒晃不介入；影化／擬王種／深水中的不接管）。
  - 性格依主屬性：膽小 shy（蟲／妖精／飛行、一半一般）＝玩家跑近或 2.3 格內逃跑；好奇 cur（電／水／超能、一般）＝走到 2.4 格外停下看；好鬥 agg（龍／惡／格鬥／火 60%）＝5 格內衝撞；沉穩 calm＝離家 4 格以上走回去、被跑近才退開。夜行 `ECO_NOC`（幽靈／惡／超能）。
  - 活動 `ecoPick`：睡覺（夜晚非夜行＋雨雪沙天氣加成，`ecoRest`）、進食（草地）、發呆、閒晃；天氣對應屬性速度 ×1.3（`ecoWxMul`）。睡著時慢慢走近不會醒、用跑的或貼到 1.3 格會醒（❗跳一下 → 依性格反應）。偷偷碰到睡著的寶可夢開戰：對手開場生命 −25%（`start` 包裝，`B.ecoSleep`）。
  - 群體：`owSpawn` 包裝 28% 機率帶 1–2 隻同種（等級 ±2）跟隨首領（`ldr`＋偏移），首領睡／逃跟著一起。
  - 3D 姿態（wdStep 包裝，改 `A.body`）：進食低頭點頭、睡覺壓扁側躺呼吸、受驚跳起；名牌旁圖示 `ECO_IC`（💤🍃💦❓💢❗，o3Obj k==6 包裝）。
  - NPC 路人（PSB）：夜晚（OW.dk>.42）走回出生點後隱藏、早上回來；雨天一半的人待在屋裡；`psbSay` 包裝依時段（早／傍晚／夜）與天氣換台詞（`PSB_TL`）。
  - 不新增存檔欄位。測試：/tmp/eco.py（生成、群體、日夜狀態、膽小逃跑、睡著偷襲開戰）。

## v216 動態世界事件（layer_events.js）
- 每 6 分鐘一個時段（`evSlot()`），在玩家 30–55 格外的可走陸地生成一個事件：稀有寶可夢（1/8 色違）、大量出現（範圍 14 格內 65% 換成同一種）、流星雨（只在夜晚，6 片星之碎片）、時空裂隙（✋ 進入 → 3D 競技場限時擊倒 18 隻，首通大獎）。
- 全域物件名稱是 `WEV`（`EV` 已被 base.html 的經驗表佔用，勿再用）。存檔欄位 `G.ow.wev={s,d,c}`（只新增）。
- 3D：外層加色光柱＋內芯＋地面光圈（白雪地上也看得見）、浮空圖示、裂隙光環、碎片光暈（用 radial 貼圖，不要用無貼圖的 Sprite，會變白方塊）、天空流星。
- HUD `#evQ` 接在 `#sxQ` 下方；劇情演出（`SXR.on`）時自動隱藏。大地圖 `mapPOI` 有標記。
- 測試注意：swiftshader 下 setInterval 會被長影格拖慢，測試時手動呼叫 `evLogic();evHud()`；要先 `SXR.on=0`；面向事件用 `O3.yaw=atan2(-dx,-dy)`（相機前方是 `(-sin yaw,-cos yaw)`）。

## 日文配音硬性規則（使用者要求）
- **絕不允許 AI 感**。參考一線動畫、《原神》《崩壞：星穹鐵道》《鳴潮》等商業級演出的聲線與表演方式（只參考表演風格，不模仿或克隆任何真實聲優）。
- Claude 不自行用 TTS／合成語音產生配音放進遊戲；只收真人錄音或使用者確認過的成品。
- 選角與表演指引、AI 感檢查清單、檔案規格：`docs/voice/CASTING.md`（內容不得在聊天裡透露劇情）。

## v217 動態世界事件第二批（layer_events2.js，接在 layer_events 後）
- layer_events.js 加了擴充點：`EV_INIT[k](e,s,p)`（生成時補欄位）、`EV_SUB[k](e,d)`（HUD 副標）、`EV_ACT[k](e)`（✋ 按鈕，回傳 actCur 物件或 null）；`e.mx/e.my` 存在時光柱、HUD 距離、地圖標記都指向這個「大致範圍」而不是真正位置。事件機率：稀有 22%／大量 20%／裂隙 14%／寶藏 14%／雷暴 12%／天空 18%（夜晚流星雨或極光各半，白天改寶藏）。
- 🧭 隱藏寶藏：寶箱在範圍中心 4–8 格內，HUD 冷／溫／熱；10 格內地面金光點；✋「⛏️ 挖出寶藏」→ 程序化 3D 寶箱（canvas 木紋＋金屬條）升起、開蓋、點光、金幣粒子 → `evDigDone` 獎勵。
- ⛈️ 雷暴異常：中心 26 格內每 tick 把 `WX.tg` 設成雷雨（離開時 `WX.slot=-1` 恢復），電屬性 55% 出沒；9 格內生成雷暴核心（topL+6、bst 強化、`f.evb`）。`start` 包裝記下 `WEV.bB=B`，回大世界時判定擊倒（hp<=0）或捕捉（B.log「捕捉成功」）→ 完成；逃跑可再挑戰。天空暗雲漩渦（torus）。
- 🌌 極光（夜晚）：三片 ShaderMaterial 帷幕（頂點正弦起伏、綠→紫漸層流動條紋，加法混合、fog:false），中心極光結晶；30 格內冰／妖精／超能力 50%、色違 +1/48；結晶 4 格內靜止 10 秒（`G.ow.wev.au`）→ 極光的祝福。
- 存檔：`G.ow.wev.d` 新 key（treasure／storm／aurora）、`G.ow.wev.au`。測試：/tmp/ev5.py、/tmp/ev6.py。

## v218（流暢度與防卡死：layer_perf.js，接在 layer_events2 後）
- **主迴圈防卡死**：base 的 `owLoop`／`duLoop` 沒有 try/catch，任何一層丟例外就不會再排 rAF → 畫面完全停住。layer_perf 以同樣邏輯改寫成 try/catch 版本，錯誤只記一次到 `MM.err`（`pfErr`）。測試：故意讓 owUpd 丟 3 次例外，迴圈照跑。
- **角色 LOD**：`chars/npcboy_lo.glb`／`npcgirl_lo.glb`（/tmp/gt/lo.mjs：gltf-transform weld＋meshopt simplify 22%、刪動畫與貼圖、保留同一副 skin；約 7–8k 面、0.6 MB）。crInst 包裝把減面網格綁到同一副骨架（`bind(hi.skeleton,hi.bindMatrix)`，動作同步），鏡頭 14 m 外切成減面、描邊外殼 16 m（低畫質 ×.55）外關閉；劇情演出中一律原模型。切換用 **圖層**（`layers.set(1)`，鏡頭只看 0）不用 visible，避免和其他程式的顯示／隱藏打架。
- **視錐剔除**：所有 W3 場景蒙皮網格（crInst 角色＋每秒掃描的寶可夢／坐騎／演員，`pfScan`）改 `frustumCulled=true`，幾何包圍球半徑 ×2.2（涵蓋站立／動作姿勢；r147 的 SkinnedMesh 用 geometry.boundingSphere 判斷）。主角 N12 不動。
- **建築合併** `pfMerge(root,cell)`：bld3Build 之後把 W3.bld 底下的小網格依「材質外觀簽名＋24 格區塊」合併（toNonIndexed＋套矩陣，position/normal/uv），336 個→72 個。窗戶夜光仍可用（同一個 winM 材質）。
- **事件預熱／釋放**：進大世界 4 秒後 `pfWarm` 把所有 EV_T 事件的 3D 物件建一次並 `R.compile`（約 250 ms，一次性），之後事件出現不再卡；`evClear3` 改成會 dispose 幾何／材質（Sprite 共用幾何不 dispose、EV_GLOW 不 dispose）。
- **自動畫質** `pfGov`：每 2.5 秒算 fps，<38（第 2 級以上 <30）降一級、>52 連續 4 次升一級（升級後冷卻 15 秒）。等級 `PF.q.lv` 0–3：解析度倍率 原始／×0.8（最低 1）／1／0.8，第 2 級起陰影 512、描邊距離 ×.55。存 localStorage `pfq`；`navigator.webdriver`（Playwright）時關閉，測試要開就設 `PF.q.on=true`。
- 實測（town，swiftshader）：draw call 405→271、三角形 71 萬→28 萬。注意 swiftshader 的 fps 主要卡在 GPU 模擬，JS 每幀約 9 ms。

## v219（道路與橋，規範 2.6：layer_roads.js，接在 layer_events2 後、layer_perf 前）
- 道路網：Web Worker（Blob）內 Dijkstra，從城鎮出發依距離把 12 村落＋WPT 錨點逐一接到「最近的既有道路」（坡度×9、貼障礙 +.6、水 tile 3／4 +9、既有道路 ×.3；OWB 擋住的格與山／森林不可走；連續水 >16 格放棄）。約 1.3 秒，結果快取 localStorage `rdCache`（key 含 OW.T 取樣雜湊＋`RD.ver`，改演算法要改 ver）。`RD.paths=[{k:"m"幹道|"t"支線,raw,s(Chaikin 平滑)}]`。
- 外觀：道路遮罩 1536² canvas（R＝石板、G＝土路，三層筆刷柔邊）→ **CanvasTexture（RGBA）**；注意 `LuminanceAlphaFormat` 的 DataTexture 在 WebGL2（texStorage2D）會變成空貼圖，不要用。`rdPatch` 包裝 `W3.tm.onBeforeCompile`，在 `color_fragment` 前混入程序化圓石（voronoi）／土路（車轍、碎石），`customProgramCacheKey="w3terrRoad"`。草叢材質（InstancedMesh、onBeforeCompile 含 uPl）頂點著色器讀同一張遮罩，路上的草縮成 0（`rdGrass`）。大地圖 `mapBase` 包裝畫道路與橋。
- 橋：路徑上連續水格（3／4）＝一座橋 `RD.br[{a,b,ha,hb,L,arch}]`，直線，`RD.brT`（沿 a→b 線取樣 ±1 格的 tile→橋索引）。3D：InstancedMesh 木板（拱形、微隨機）、欄杆柱、扶手、側樑、石墩（`RD.grp`）。可走：`o3G` 包裝回傳橋面高度 `rdDeck`、`exFree`（tile 3）、`wxDeep`（橋上不游泳）。
- 走在路上（遮罩 >.5、步行）移動多 8%（owUpd 包裝）。不新增存檔欄位。測試：/tmp/rd.py（重算、俯視截圖、橋上站立、地圖）。

## v220（寶可夢跟隨，規範 3.8：layer_follow.js，接在 layer_roads 後）
- 包裝 `o3Fx`：先記下夥伴 `O3.cp` 位置、跑原本邏輯（衝刺攻擊 O3.dash 等）、再還原位置改由 `flStep` 控制（條件：已派出、非 dash、非 `p.stay`、步行、非游泳）。
- 沿玩家足跡 `FL.tr`（每 .25 格一點，最多 80）走到身後 1.7 格；足跡不夠長時停在原地或往玩家靠到 1.7；目標不會在玩家 1.1 格內；最少間距 .95（被擋就試左右讓開，卡在擋路格直接瞬移）。速度＝玩家速度 ×(1+落後×.35，最多 1.8)。
- 停下 1.2 秒後在玩家 1.4–2.6 格內閒逛（`FL.wt`，直線可達 `flLine`），停住時看玩家，30% 看附近野生寶可夢。朝向寫入 `p.vx/p.vy`（w3obj 的 atPose 用）。
- `flWarp`：玩家一幀移動 >3（傳送）、距離 >11、卡在不可走格、移動中 2 秒沒拉近且 >3.5 格、騎乘／游泳結束 → 光點特效瞬移到玩家身後空地（`flBehind`）。`flFree` 判斷：OWB 擋住或深水（不在橋上）不可走。
- 測試：/tmp/fl.py（要先移到空曠草地並清掉野生寶可夢，不然按 W 會撞進寶可夢中心或遇敵）。

## v221（瀑布，規範 4.7：layer_falls.js，接在 layer_follow 後）
- `wfFind()`：每 2 格掃描，崖頂高 ≥2.6、四方向 1–3 格內有水（3／4）、彼此 ≥55 格，取最高的 8 處 `WF.L`（目前地圖約 4.1–4.9 高）。
- 3D（`WF.grp`）：沿實際地形剖面（單調往下）取樣的帶狀網格＋ShaderMaterial（往下流的雙層噪聲條紋、兩側漸透明、夜晚變暗 `uN`）、底部泡沫圓盤（canvas 環紋，旋轉脈動）、水霧 Points（上飄）、水花 Points（拋物線）、崖頂泉口。70 格外不更新粒子。
- 水聲：12 格內 WebAudio 低通白噪音（`G.ow.snd.se` 音量），AudioContext 未被使用者互動解鎖時不建立。大地圖 💧 標記。不新增存檔欄位。
- 測試：/tmp/wf2.py（自訂相機位置直接 `W3.R.render` 後 `toDataURL` 截圖，避開 HUD 與遮擋）。

## v222（坐騎競速，規範 7.3-E：layer_race.js，接在 layer_falls 後）
- 賽道 `RC.T`（`rcTracks()`，要等 `RD.st==2`）：r1 疾風街道（陸，沿城鎮出發最長幹道的前 110 格、間隔 9）、r2 長途驛道（陸，同一條或另一條幹道 217–230 格、間隔 11.5；同一條時起點往外挪 16 格避免和 r1 重疊）、r3 雲海穿梭（飛，繞城鎮半徑 46 的花瓣環線 16 環，環高 = 地面＋1.4＋[1.5,3,5,6.5,4,2]）。第一個環在起點後一個間隔（`next=gap`）。
- 標準時間 `t.par`：base 坐騎速度陸行 5.5、飛行 5.6 格/秒（owUpd 裡的 k），金／銀／銅＝距離÷[6.2,5.2,4]（飛 [6.3,5.3,4]），金牌需要衝刺。
- 起跑門 3D（`rcGate`：雙柱、方格旗布條＋賽道名 canvas、旋轉彩旗、白色起跑線），2.8 格內 ✋ 開始 → `rcMountFor(ty)`（`o.pk[ty]` 或第一隻該類坐騎；沒有就 gnWarn）→ 3 秒倒數嗶聲 → 計時。關卡環：金色旋轉 torus＋光圈＋8 顆繞行光點、下一環藍色半透明；`R.pil` 金色光柱指當前環。通過判定：水平 2.2（飛 2.6）＋飛行時高度差 <2.4（`rcPlayerY` 用 N12 模型 y）。通過時環放大淡出＋音效。
- 失敗：下坐騎、離開大世界、25 秒沒過環、按「✖ 放棄」。HUD `#rcQ`（畫面上方中央，時間顏色依目前獎牌、方向箭頭、飛行時 ⬆拉高／⬇降低 提示）。
- 獎勵（每條賽道每升一級獎牌一次）：銅 $20k、銀 $50k＋✨40、金 $120k＋✨100＋碎片 0.3；三條全金 → 稱號「疾風騎士」。存檔 `G.ow.race={b,m}`。大地圖 🏁。測試：/tmp/rc.py（瞬移過環）、/tmp/rcs.py（速度量測；swiftshader 下 dt 被截在 50ms，量到的速度不可靠，要看 owUpd 常數）。

## v223（地圖系統完整化，規範 Phase 5-2：layer_mapx.js，接在 layer_race 後、layer_perf 前）
- 注意：`layer_map2.js` 是很早期的舊 layer（在 layer_fb3 後），不要覆寫；新的地圖功能在 `layer_mapx.js`。`FOG` 名稱已被佔用，迷霧物件叫 `FOGM`。
- layer_map.js 新增掛勾：`mapUnder(c,ox,oy,z,dpr,cv)`（POI 前）、`mapOver(...,sel)`（玩家箭頭後）、`mapTap(mx,my,b,tip,draw)`（點擊；回傳 true 表示已處理）。
- 探索迷霧：8×8 格一區（90×90），玩家 32 格內每 0.5 秒揭開，存 `G.ow.fog`（base64 位元）；舊存檔第一次載入先揭開城鎮、已解鎖錨點、已造訪觀景點。大地圖雲霧（柔邊＋雲紋），未探索區的遺跡／機關／地標／錨點不顯示；標題列「探索度 n%」（只算陸地區塊）。傳送後立即揭開。
- 區域名稱 `mapRegions()`（生態區＋方位，縮放 <3.2 時顯示，只標已探索）。
- 任務標記：主線（金 ✦ 脈動）、委託（藍 ◆），可點看名稱。
- 自訂標記：點空白處「📍 在此標記」，最多 12 個、4 色，點標記可移除；大世界 160 格內有光柱。存 `G.ow.mpin=[[x,y,色]]`。
- ☰ 篩選（遺跡／機關／地標／傳送觀景／標記，`MAPV.f`，不存檔）。測試：/tmp/mp.py。

## v224（地城系統 DungeonManager，規範 Phase 5-3：layer_dungeon.js，接在 layer_mapx 後、layer_perf 前）
- 三座可走進去的真 3D 地城 `DGD`：沉星水道 d1（Lv12，主題 sewer，守護者 260）、熔岩迴廊 d2（Lv35，lava，467）、霜冠古墓 d3（Lv60，ice，473）。大世界入口 `dgSpots()`（環狀、5×5 可走、離遺跡／村落 22 格、彼此 60 格），3D 岩丘＋墓門＋火把＋名稱牌（`dgWorld3`，w3Frame 包裝），✋ 進入（actCur 包裝），大地圖 ⛓️／🏆（k:"dg"，受迷霧影響）。需要真 3D＋主角 num12（`inrOk()`）且隊伍有寶可夢。
- 配置 `dgGen(seed)`：4×4 區塊、每區 8 格（1 格＝2 m），主線 6–7 房（start→fight→puzzle→fight→treasure→puzzle2→boss），分支 key／rest 或 treasure／hidden（＋60% 再一間 treasure）。圖塊 1 房間、2 走廊、3 門（封印 seal：前一房擊倒／解謎；鑰匙 lock：守護者前，需鑰匙房的鑰匙）、4 裂牆（隱藏房入口，只有隊伍裡有格鬥／岩石／地面／鋼屬性才能擊碎 `DG_BRK`）。
- 場景：自己的 WebGLRenderer（#dgRoot，S 設成 "inr" 共用空白頁），地板／天花板／牆／柱／牆腳都是 InstancedMesh；火把每 3 段牆一支，最近 8 支分到點光（每 0.25 秒重分配）＋閃爍；主題裝飾（水渠水窪／熔岩裂縫／冰晶）；浮塵。鏡頭沿網格往後探，遇牆縮短。
- 謎題：符文石板 `dgPlates`（5 塊環狀，踩上翻轉自己＋相鄰兩塊；5 環的這個翻轉矩陣在 GF(2) 可逆，任何狀態都有解），燭台順序 `dgBraziers`（壁畫顯示 4 個符號順序，錯了全熄）。
- 敵人 `dgFoe`：影化寶可夢 3D（d3Model＋d3Fit＋atPose；`dgShade` 在 d3Fit 之後複製材質再上影化色、`dgCap` 限制大小並貼地；沒有模型時是紫色光球），同房 6 格內追玩家，碰到 → `dgBattle` 回合制（`B.dgq`、`B.gmode=-3` 禁捕捉，win／lose 包裝；輸了 `dgDefeat` 全隊回復、送回入口房、進度保留；隊伍無法戰鬥時 "none"）。戰鬥期間 #dgRoot 隱藏、迴圈暫停，戰後回到原位。
- 守護者：王座間 6.5 m 內觸發登場字卡 `dgBanner` → 戰鬥（Lv＋8、hb 3）→ 擊敗後化光、出現光之門（離開＝通關，run 清空）。獎勵：首次 $150k×地城序、✨300×序、碎片 +0.5、五星遺珍、稱號「○○踏破者」（三座全破再加「深層探索家」）；之後 $30k×序、✨60×序、碎片 +0.1、遺珍。寶箱 $9000×序＋糖果、隱藏房 $25000×序＋✨150＋碎片 0.3＋五星遺珍、泉水全隊回復（每次一回）。
- 介面：左上小地圖（只畫去過的房間、門、圖示）、目標列（鑰匙、寶箱數、目前房間提示）、互動鈕、跑、搖桿、離開（進度保留）、Esc。
- 存檔新欄位 `G.ow.dgn[id]={c,best(分鐘),hid,run:{seed,cl,pz,ch,cr,key,heal,boss,vis,t0}}`。測試：/tmp/dg.py（全部房間截圖、石板暴力解、燭台錯一次再對、戰鬥勝利、鑰匙、裂牆、守護者、離開）、/tmp/dgw.py（三個入口）。

## v225（大世界地形重建，規範 2.2／3.2：layer_terrain.js，接在 layer_weather 後、layer_mode 前）
- 比例：1 格＝1 m。舊地形最高約 10 m；新高度場 `trGen()` 在 o3Init 最外層包裝裡整張重算 O3.hv（`TRN.ver`，約 0.6 秒）：
  - 低地 `trLow`（海岸→平原→丘陵，城鎮／村落／道路整平的目標高度）；草原／紅葉／櫻花台地斷崖（22／18 m）、沙漠沙丘＋平頂山、雪原整體抬高、沼澤壓平、水晶谷「絕雲間」式石柱林；只有面向深海（`DPB` 深水模糊遮罩）的海岸才有海蝕崖。
  - 山塊：山格（tile 7）三次模糊→門檻擴成寬厚山體 `TRN.mm`，高度＝離山體邊緣距離 ×1.05（沿中軸＝自然山脊）×脊狀噪聲＋每座山塊一座地標主峰 `TRN.peaks`；12 m 一層岩棚（攀爬可休息）；上限 170 m（雪原 205）；靠近水邊壓低（河岸可上岸）。火山區錐形火山＋火山口 `TRN.vol`。
  - 海：淺灘 −0.8、深海依離岸距離到約 −28 m，夾暗礁。
- **道路先行**（原神式：路沿山腰開鑿、山口切隘口、跨河架橋）：`trRoadPlan` 在粗網格（3 格）上由城鎮依距離把村落／遺跡／地標／錨點／地城接成路網（坡度二次懲罰），`trCarve` 沿路平滑＋限坡 0.32、兩側 1.7 格貼路面、7 格漸變，已鋪路面固定（`tb._w`≥.99 釘住，交叉口不會出現落差），路上的森林／山格改成可走（OW.T 2→0、7→10）。`trTrails`：從路網到觀景點（山頂）的登山步道（2 格網格、坡度二次懲罰 → 自然之字形，限坡 0.6，不能動主路）。結果 `TRN.roads=[{k:"m"|"t"|"p",p}]`，layer_roads 的 `rdStart` 直接用（不再跑 Worker）；道路 Worker 也修了（過期堆積項目、搜尋上限、坡度二次成本、水成本）以備沒有 TRN 時使用。遺跡／錨點／地城入口在鋪路前先整平周圍。
- 配合修改：攀爬改依坡度（任何陸地坡度 >1，攀爬中 >.85 才放開；速度沿坡面 `.55/√(1+s²)×1.35`、體力 9/秒；layer_num12／layer_explore）；陸行坐騎不能衝上坡度 >1.35；飛行改絕對高度（`O3.fA`，上限 260 m，HUD 顯示海拔）；浮島抬到離地 36–60 m（islFind 包裝）；鏡頭被地形擋住時拉近（o3Cam 包裝）；遠景整島低模 `TRN.far`（4 格一點、近處 discard）＋霧距隨鏡頭高度拉遠（w3Light 包裝）＋大海面放大；地形 shader：岩壁三向投影岩層紋理＋假浮雕陰影（線性色值）、雪線 105–135 m、山格高山草甸色；陡坡（>1.3／1.5）不長樹／草；山體上的草地／山格也長樹（`TRN.mm`>.25）；山體散石 `trRocks`（三種變形二十面體 InstancedMesh，玩家移動 14 格重算）。
- 實測：最高約 170 m、陸地 >50 m 的頂點數萬個；瀑布自動選到 18–67 m 的斷崖；道路 40 條＋步道 13 條；不攀爬、可過橋時從城鎮可走到村落 5/12、錨點 11/27、遺跡 4/5（其餘要過水路、爬山或飛行）。測試：/tmp/gp2b.py（連通性）、/tmp/gp10.py（逐條道路最大落差）、/tmp/tr.py（各區空拍）、/tmp/gs.py（地面視角）。
- 已知待做：樹木立牌比例過大會擋鏡頭、城鎮盆地與賽道起跑門重疊、岩壁仍是高度場（沒有凹進去的岩洞／懸崖下方空間）、海底探索、山中步道的石階模型。
- 注意：tests/story.py 在新地形下載入較久，AUTO 模式 60 次閒置（約 42 秒）可能在序章開始前就結束；遊戲本身序章正常。

## v226（原神風畫面第一批：layer_flora.js，接在 layer_terrain 後）
- 地形材質改 `MeshToonMaterial`（色階 `flGrad()`：陰影 .52、柔和交界），`FL_NRM` 逐像素法線：平地細微起伏；岩壁用 Voronoi 切面（`w3v`、`w3ruv` 在 W3N 末尾）每塊石板傾斜不同 → 卡通切面光影，8.5 m 一層岩棚（暗縫＋亮唇＋少量苔）。岩壁著色只在 `rk>.005` 時計算（效能）。遠景 trFar 也是 toon。
- 樹：tree/pine/snow/autumn/sakura/swamp 立牌換成程序化 3D 樹（`flTreeGeo`：樹幹＋分枝＋樹冠團／分層圓錐，柔光法線、頂亮底暗頂點色、雪松只在朝上的面積雪；第二個材質群組是葉片卡（canvas 葉叢貼圖、alphaTest）讓輪廓蓬鬆；風吹擺動、邊緣光、陰影用 customDepthMaterial）。`flSync` 包裝 w3Props：讀回立牌實例矩陣後清空立牌，所以擺放規則不變。遮擋：鏡頭到玩家連線附近（7 m 內整棵、外圍網點）與鏡頭 2.6 m 內的樹透明。全域名 `FLR`（`FL` 被 layer_follow 佔用）。
- 山體散石（trRocks）改切面卡通材質。坐騎競速起跑門離城鎮中心 ≥40 格（不再擋在城鎮裡）。
- 測試：/tmp/tree.py（各樹種近拍）、/tmp/tr.py、/tmp/gs.py。

## v227（世界擴充規範 Phase W1：大陸藍圖＋地形生成核心重建，layer_worldplan.js，接在 layer_dungeon 後、layer_perf 前）
- 審查與方案：線上 Claude Doc「世界地形革命改善方案（Phase W0 審查）」。舊世界的問題：陸地 31%、碎島，平地 47%，山＝12 m 台階牆，最高 124 m，地面霧 174 m 全白。
- `WP`（`WP.on`、`WP.ver`）：`owGen` 包裝（保留 base 城鎮本體 ±13 格的 10–16 格，其餘換成藍圖；再跑 `owExtra`）。藍圖資料：海岸 `WPCOAST`、地區 `WPR`（10 區，bio＋種類 plain/snow/autumn/forest/swamp/sakura/volc/desert/crystal）、山脊 `WPRIDGE`（[x,y,高,半寬]）、主峰 `WPPEAK`、台地 `WPPLAT`、平頂山 `WPMESA`、火山 `WPVOL`、峽谷 `WPCANYON`、河流 `WPRIVER`（海平面河道，上游窄＝崖口瀑布）、冰湖 `WPLAKE`、村落 `WPVIL`（順序＝VN 名稱）、遺跡 `WPRU`（RU 順序）、地城 `WPDG`。
- `wpBuild()`：陸地（多邊形＋域扭曲）→ 地區（加權 Voronoi）→ 高度（低地＋緩丘、山脊距離場：寬緩山腳 .38 ＋陡峭山核 .62、台地斷崖、平頂山、火山錐＋火山口、海蝕崖）→ 侵蝕（D8 匯流刻谷、熱力崩落；`cliff` 遮罩保護設計好的斷崖）→ 峽谷、冰蝕谷（U 型）、河谷 → 冰湖、沼澤水塘、海床 → 地塊（坡度 >1.12＝7、雪地 17、沙 5、岩地 6、紫晶 9、森林 2…）。噪聲用查表版 `wF`/`wR`、距離用 `wHy`（Math.hypot 很慢）。實測約 1.6 秒（雲端無頭瀏覽器），分段時間在 `WP.tm`。
- layer_terrain：`trGen` 開頭若 `WP.H` 存在就走 `wpTrGen()`（直接用藍圖高度；城鎮／村落／建築／地標整平目標＝周圍平均高度；水晶區石柱林），`TRN.ver=3`。`vilPlace`／`ruSpots`／`dgSpots` 重新宣告成依藍圖位置找最近空地（函式宣告後者覆蓋）；`townRoads` 停用；浮島至少高出下方最高地形 35 m；飛行上限 `ALT_MAX` 440。
- 舊存檔：`G.ow.wpv`（新欄位）不同時角色移回城鎮並提示；任何時候卡在擋路格自動移到最近可走處（`wpUnstick`）。機關／錨點等以索引記錄的進度保留，但位置會跟著新地形改變。
- 畫面：地面霧開始 150 m、全白 920 m（手機 110／620），晴天遠景偏藍（`w3Light` 包裝）；預設鏡頭距離 ≥5、仰角 ≥.22（`G.ow.cam227`）。地形 shader：雪只留在較平的面、岩壁在雪地變暗（雪山是灰岩＋雪頂）、火山區玄武岩色＋細熔岩脈與火山口熔岩池（自發光 `wLava`），火山不積雪。
- 實測（/tmp/audit.py＋/tmp/an.py）：陸地 71%；最高 296 m；220 m 以上主峰 5 座（霜冠 299、東冠 251、西牙 220、翠脊 230、火山 225）；0–3 m 平地 6.7%；45 m 以上 44%；陡坡（>45°）47%（集中在山核與台地斷崖，城鎮 120 m 內 13%）；不攀爬可達：村落 12/12、錨點 40/41、遺跡 5/5；瀑布 8 處 35–54 m。
- 待 W2：陡坡比例仍高（山核太陡，要加岩棚／平台與盤山道）、步道有 1.2–2.5 m 台階、霞谷村接主路處 4.4 m 落差、3 個村落沒有直接連到道路。
- 測試：/tmp/w1.py（指定鏡頭直接算繪，`W3.sky.position` 要跟著鏡頭；不要呼叫 `w3Light()` 無參數版，會把天空算成黑色）。

## v228（Phase W2：山路工程，layer_worldplan.js 後半）
- 山腰岩棚：wpBuild 在侵蝕前把山核（`M`>.25、>26 m）分層，每 19–25 m 一層可走平台（陡段集中在層與層之間），雪山／翠脊／火山都適用。
- `wpRoadFix()`（o3Init 外層，trTrails 之後）：幹道→支線→山徑依序重算路面高度：Lipschitz 上下包絡取平均（坡度上限 .28／.34／.85）＋已鋪路面釘住（`pin`）＋固定點夾限，路面頂點只由最近的路點寫入（避免之字形相鄰兩段互相覆蓋）。山徑規劃（trTrails）在藍圖世界改 3 格網格、坡度 >1 幾乎禁止。實測 73 條路只剩 13 條有 1.2 m 以上落差（多在橋頭與霞谷村，最大 4.7 m）。
- `wpRoad3D()`：山徑陡段石階（InstancedMesh）、外側落差 >3 m 的木護欄（柱＋扶手）、紫晶峽谷天然石橋 `WPBR`（拱形岩塊＋橋面；`wpDeck` 只在角色原本就在橋面高度附近時生效，`WP.pg` 記上一幀地面高度，谷底的人從橋下穿過）。
- 天穹遺構入口要求藍圖高度 >120 m（找不到就用預設點）。

## v229（Phase W3：地區特色）＋v230（Phase W4：隱藏洞穴）
- W3（layer_worldplan.js）：火山改寬大圓錐（R 150）＋火山煙柱（40 個 Sprite，fog:false，遠處可見）、紫晶谷半透明自發光六角晶簇（`WP.cmesh` InstancedMesh，跟著玩家每 16 格重算，台地斷崖上大晶、地面小晶）、冰湖冰面（voronoi 冰裂＋菲涅耳；湖面地塊改 10，不長樹草）、霧沼低霧（16 片漂動霧面）、海蝕柱 7 根（`cliff`、地區 3）、紫晶峽谷天然石橋改成沿跨距放樣的拱形岩體。地形 shader：岩壁依地表色相染色（沙漠紅褐、火山黑、水晶紫），沙漠岩壁有橫向沉積紋。
- W4：`WPCAVE` 9 處隱藏洞穴（每區一處，`wpCaveSpots()` 在指定點附近找「旁邊 3 格內高 6 m 以上」的山壁腳；洞口＝岩拱＋黑洞＋主題微光，不畫地圖標記）。✋「🕳 進入…」→ `inrEnter("cave",0,{id,th,n})`，`INR_B.cave=inrBuildCave`：岩石穹頂（頂點擾動、BackSide）、牆邊岩塊、鐘乳石／石筍、主題發光物、水池（海／冰／沼）、寶箱（一次，$60k＋星之砂 150＋碎片 .3＋四星遺珍；存檔新欄位 `G.ow.cav[id]`；全找到給稱號）、石壁記述 `WPCT[th].lore`（只寫環境敘事，不碰主線）。洞內把半球光／太陽光調暗。

## v231（Phase W5：地區故事示範，layer_regionstory.js，接在 layer_worldplan 後）
- 霜冠山脈地區故事 `REG_SNOW_001`（四幕：晨霧村嚮導 → 山肩小屋 → 冰湖戰鬥 → 冰洞頭目＋抉擇 → 回村），解鎖條件主線第 3 章完成（`sqDn("c3")`）。場景 `rs1a`–`rs1e`，演員 `rg_guide`／`rg_climb`；地點 `SXA.sn_vil/sn_hut/sn_lake/sn_lakeB/sn_cave`（藍圖高度與冰洞 `wpCaveSpots` 決定）。
- 劇情引擎新增步驟（包裝 sxStep）：`{ask,opts:[[文字,值]],set}` 選項卡（寫入 `sxG().f[set]`，重播時略過）、`{if,is,then,else}` 依旗標分支。選擇結果 `f.sn_choice`（calm／force）改變頭目戰後與結局台詞。
- 世界變化：完成前山肩小屋是破屋＋裂鐘；完成後（`f.sn_done`）修好屋頂、積雪、暖爐火光＋煙、鐘擺動，小屋 4.5 格內 ✋「🔥 在山肩小屋休息」全隊回復＋體力回滿。
- 測試：SQ=1 AUTO=1 story.py 以第 26 章存檔跑完 REG_SNOW_001，無錯誤（AUTO 選第一個選項）。

## v232（W5 第二批：三條地區故事＋村落平台，layer_regionstory2.js，接在 layer_regionstory 後）
- 地區故事：赤焰火山 `REG_VOLC_001`（燈籠村，主線 c5 後）、紫晶峽谷 `REG_CRYS_001`（霞谷村，c6 後）、霧沼低地 `REG_SWMP_001`（湖畔村，c4 後）。各四幕：委託→地點調查→小怪戰→洞穴頭目（`ask` 抉擇，旗標 `vo_choice`／`cr_choice`／`sw_choice`）→回村結局（依選擇分支）。場景 `rv1*`／`rc1*`／`rw1*`，委託人 `rg_lamp`／`rg_echo`／`rg_ferry`。頭目：噴火駝 323、晶光花 970、龍王蠍 452。
- 地點工具 `rsFind(key,x,y,最低,最高,半徑,坡度)`（快取 `RSC`）、`rsCave(洞id,備援)`（用 `wpCaveSpots`）。
- 世界變化 `RSW`：完成後在對應地點建休息點（古爐火盆／共鳴晶柱／碼頭引路燈，`RSWS.g`），4.5 格內 ✋ 休息全隊回復＋體力回滿。旗標 `vo_done`／`cr_done`／`sw_done`。
- `wpVilFlat()`（layer_worldplan，o3Init 外層、wpRoadFix 之前）：每個村落以中心 5 格中位數高度整平半徑 10（19 漸變）成一塊平台；霞谷村接路落差 4.7 → 1.6 m。實測 12 村落都在道路 1–2 格內（之前「3 村沒接路」是量測方式錯誤）。

## v233（W5 完成：其餘六區地區故事，layer_regionstory3.js，接在 layer_regionstory2 後）
- 紅葉台地 `REG_AUTM_001`（楓林村，c2 後，頭目朽木妖 709）、翠苔山地 `REG_FRST_001`（鈴蘭村，c3，蘭螳花 754）、櫻花高原 `REG_SAKR_001`（星落村，c4，花潔夫人 671）、黃沙台地 `REG_DSRT_001`（古井村，c5，河馬獸 450）、晨鐘平原 `REG_PLIN_001`（風車村，c1，電龍 181）、東丘 `REG_EAST_001`（蒼松村，c6，月月熊 901）。十個地區每區都有一條地區故事。
- 產生器 `_rsQ(...)`（五步：talk→go→fight(post)→go(頭目場景含 ask＋battle＋if)→talk 回村）、結局場景 `_rsEnd(...)`（依 `<區>_choice` 分支）。場景 `ra1*`／`rf1*`／`rk1*`／`rd1*`／`rp1*`／`re1*`。晨鐘、東丘沒有洞穴，頭目在野外地點（`pl_tower`、`ea_den`）。
- 休息點新樣式（`rswBuild` 包裝）：post 楓葉郵亭、shroom 螢光菇圈、pavilion 賞花亭（飄落花瓣）、well 古井＋遮陽棚、mill 轉動的老風車、cabin 守林人小屋＋營火。旗標 `<區>_done`。

## v234（G1 地形立體化第一批：layer_terrain3d.js，接在 layer_regionstory3 後）
- 問題總表與行動計畫：線上 Claude Doc「原神級精緻化：問題總表與行動計畫」（G1–G9 批次）。
- `rk3Gen()`（世界與道路完成後跑一次，約 150 ms）沿地形散佈切面低模岩塊 `RK3.L`（約 2700 個）：陡坡貼坡岩板／岩塊（對齊坡面法線、一半埋入）、崖頂外懸岩板、坡腳碎石帶、主峰尖岩（局部最高點）、淺海礁岩。避開道路 3 格、城鎮 36、村落 17、地標、錨點、洞口、遺跡、地城、建築格。
- 外形 `rk3Geo`：二十面體／五角錐柱／十二面體／方塊（共用頂點隨機縮放＋偏移→大平面銳利邊）。材質 `rk3Mat`（MeshToonMaterial＋onBeforeCompile）：instanceColor＝地區岩色 `RK3_ROCK`、屬性 `aTop`＝頂面覆蓋（苔／落葉／沙／雪 `RK3_TOP`，雪區或 185 m 以上積雪），世界座標塊狀明暗＋底部 AO。5 個 InstancedMesh（各上限 4000），玩家移動 22 m 重建可見 150 m（低畫質 100 m）。
- **可站立**：0.5 m 柵格 `RK3.r`（Uint8，0.1 m 單位，相對地面，依岩塊中心坡面平面＋拋物頂計算，最高到岩塊厚度）；`o3G` 包裝雙線性加上去 → 可站上大石，攀爬依 o3G 坡度自動觸發（可爬過凸岩）。

## v235（G1 第二批：十大地區地標＋水岸細節，layer_landmark.js，接在 layer_terrain3d 後）
- `LMK_DEF` 十座程序化地標（每區一座，`lmkFind` 在指定點附近找平坦、離道路 7／村落 20／城鎮 45／洞口／遺跡夠遠的位置）：晨鐘古塔（三層石塔＋鐘樓搖鐘＋旗）、冰封巨劍（傾斜巨劍＋冰錐＋發光柄石）、千年楓神木（樹冠 48 團＋飄落楓葉 Points）、翠苔根拱（三道樹根拱＋立石環）、沉沒的觀星塔（傾斜＋破穹頂）、浮空鳥居（上下浮動）、熔岩巨像之手（熔岩池＋熔岩脈）、沙中巨像（半埋巨頭）、紫晶天柱（自發光脈動）、東丘風之塔（巨帆緩轉）。材質 `lmkMat`（toon，顏色 ×0.72 配合場景亮度）；動畫在 `LMK.an`。
- 底座寫進岩塊站立柵格（`lmkStamp`，可站上去／爬上去）。大地圖 `mapOver` 包裝：已探索（`fogHas`）才顯示地標名。
- 水岸細節 `lmkShore`：河岸／海岸 2 格內卵石（InstancedMesh）、草原／沼澤／雪原水邊蘆葦（頂點色＋shader 風擺，`LMK.uT`）、沙岸浮木。

## v236（G3 大氣第一批：layer_atmo.js，接在 layer_landmark 後）
- `atmPatch(material,key)` 包裝 onBeforeCompile（保留原本的包裝鏈，cache key 加 `|atm`）：地形 `W3.tm`、岩塊 `RK3.mat`（等 rdPatch 先接上才套）。注入：移動雲影（兩層值噪聲，`uCS` 隨時間平移，`uCSa` 依雲量／夜晚）、低處高度霧（`uHF0` 以上指數衰減、清晨日出前後最濃、霧天加倍）、大氣透視（60–700 m 漸入，逆光偏暖、順光偏藍，依 `uSunD`）。InstancedMesh 的世界座標要乘 instanceMatrix（`#ifdef USE_INSTANCING`），否則會整片發白。

## v237（G4 劇情導演第一批：layer_director.js，接在 layer_atmo 後）
- 鏡頭：`sxCamStep` 覆寫成臨界阻尼彈簧（`DIR.v/vt`，ω＝`c.sp*1.7` 或 4.4）、手持微晃（環繞鏡頭不晃）、對話鏡頭 7 秒緩推（close 12%／over 8%／two 6%）。劇本可寫 `cam:{…,move:{dolly,crane,pan,tilt,dur}}`（緩入緩出）。
- 自動分鏡：同一對演員（距離 0.6–7 m、沒有指定 cam、目前是 two 鏡頭）連續對話第 2 句起改過肩正反打（`shot:"over"`，`_auto`），每 5 句回雙人鏡頭。
- 景深＋調色：演出中包裝 `W3.R.render`（`dofPatch`）先畫到含深度的 HalfFloat 離屏緩衝，再以 16 點黃金角取樣依離焦距離模糊（焦點＝鏡頭到 SXR.cc.t），同一道後製手動做 ACES（r147 不對 render target 做色調映射）、微暖、暗角、細顆粒、轉 sRGB。畫質第 2 級以上（`PF.q.lv>=2`）關閉；失敗自動 `DIR.dof=0`。
- 表演：說話者在打字期間頭部微點／微側（`DIR.typ`），其他演員緩慢微動；主角在演出中頭轉向說話者（限 ±0.7 rad）。
- 對話文字逐字淡入（MutationObserver 把最後 7 個字包成 `.ch` span，負延遲保持連續）。

## v238（G4 第二批：layer_director.js 後半）
- 轉場：場景開場從黑幕「光圈展開」（`dirIris`，CSS mask 由中心往外，白色閃光不套用）；`sxFade` 改緩入緩出曲線。同場景內鏡頭目標移到 30 m 外 → 強制硬切＋黑場淡出（`dirDip`）。
- 定場鏡頭：`sxScene` 包裝設 `DIR.est`，該場景第一個非近景鏡頭從 1.4 倍距離、高 3.5 m 處 3.8 秒緩降推近（`C._est`，sxCamStep 包裝暫時替換 `sxShot`）。劇本寫了 `move` 的不套用。
- 自動手勢：說話沒寫 anim 時依台詞挑（開頭「嗯／好／是／對／沒錯…」70% Nod、含「！」50% Talk2、問句結尾 18% Shrug），Talk2 在句子結束後回 Idle。

## v239（G5 地圖第一批：layer_mapart.js，接在 layer_director 後）
- 大地圖水彩化 `mpaPaint`（mapBase 包裝，1440² 底圖只算一次，約 0.5 秒，`MPA.ms`）：水域遮罩改用圖塊水格兩次 3×3 模糊＋雙線性（河岸／海岸不再有階梯，修補像素：新水域依高度重算水色、新陸地沿遮罩梯度找最近陸地取色）；柔化、DoG 邊緣顏料堆積、洗色起伏＋紙紋＋暗部顆粒、往羊皮紙調和、遠洋加深／近岸青綠、岸邊淡白＋手繪波紋線、海岸墨線、高處墨筆山形（雪峰白頂）、森林小圓點樹冠。`ctx.filter` 不支援的瀏覽器只是少了邊緣加深。
- 未探索迷霧改成羊皮紙＋淡淡地形剪影（`mpaFogTex`，fogCanvas 包裝 source-atop），已探索邊界有烙焦般的深棕邊。
- 區域進入標題 `#rgT`：依 `WP.reg` 進入新地區（停留 1.8 秒確認）→「發現新區域」＋地名＋金線＋副標 `RGT_SUB`；再次進入間隔 4 分鐘才顯示；村落 13 格內顯示村名。存檔新欄位 `G.ow.rgs`（已發現地區）。演出中不顯示。

## v240（動作／地形精緻化第一批：layer_anim2.js，接在 layer_mapart 後）
- 主角 num12（n12Step 包裝）：加減速重心（依加速度前傾／後仰，彈簧 k90 c11 疊在 `R.lean.rotation.x`）；急停（跑速 >3.4 在 0.5 秒內降到 <1.4）播 StopWalk 前 0.75 秒＋揚塵；攀爬往上爬到頂（不再攀爬）→ 小跳撐上去（jv 3.4）；腳步聲 `an2Step`：WebAudio 合成（濾波噪音＋硬地低頻、雪的擠壓碎響、水的潑濺），依地面 `an2Surf`（草／石路／沙／雪／淺水／木橋／游泳）與速度；著地相位 `AN2.fc=[.3,.8]`（由 Walk／Run 腳掌最低點量出）；落地重音＋揚塵、攀爬手抓岩壁輕響。揚塵用 `exE()` 世界特效引擎 vqBurst。
- 岩塊（layer_terrain3d）：顏色改線性值 `RK3_LIN`（之前 sRGB 十六進位被當線性 → 比山壁亮一截，像貼上去的磚），頂面覆蓋範圍放寬（法線 y .42–.72、塊狀雜訊），陡坡凸岩密度 .055→.03 且更扁平；雪頂色降亮。
- layer_atmo 追加：天空光柱（觀景點／傳送錨點，高 ≥30 的加法圓柱）改下亮上淡＋25 m 內淡出＋遠處減亮（`atmBeam`，每 3 秒掃描套用）；流星雨事件延續到白天時天空流星隱藏、高度改依鏡頭。

## v241（地形精緻化第二批：layer_terrain4.js，接在 layer_anim2 後）
- 生態區貼圖 `TG4.U.uBio`（WP.bio×28 寫入 RGBA DataTexture 720²），`tg4Patch(W3.tm)` 包裝 onBeforeCompile（等 rdPatch 接上後；cache key `|tg4`），錨點是 layer_world3d 地形著色的 `float rk=smoothstep(.38,.62,` 與 `float wt=1.-smoothstep(`。
- 綠色地區（bio 0 平原／森林、1 紅葉、5 沼澤、6 櫻花，`tgB`）：岩壁門檻提高（約 60° 以上才露岩，`rkm` 法線也同步），45–60° 山坡＝長草陡坡；低彩度灰底的近水平面／陡坡換成地區草色（紅葉帶橘、櫻花帶粉、沼澤深綠、紫晶苔紫），草與岩交界暗色草緣；雪原／沙漠／火山不長。
- 岩壁：整體壓暗＋垂直風化水痕；綠色地區岩壁苔蘚斑塊＋沿岩層垂掛的綠帶；voronoi 石塊明暗差、裂縫深度與切面法線傾斜減半（不再像一塊塊磁磚）。
- layer_terrain3d：綠色地區陡坡凸岩密度再降（.03→.013）。

## v242（動作精緻化第二批：layer_anim3.js，接在 layer_terrain4 後）
- 野生寶可夢個性小動作（wdStep 包裝，在 atPose＋layer_eco 姿態之後；只改 `A.root.rotation.y` 與 `A.body`）：閒置每 5–11 秒依性格 `w.eco.tp` 挑一個（look 張望、hop／hop2 小跳（體型 h<1.1）、stretch 伸懶腰、shake 甩身、stomp 踏地、tilt 歪頭）；第一次察覺玩家（8 m 內且玩家朝牠移動，或 4.5 m 內）先縮再彈起，10 m 外重置；移動中轉彎內傾、加減速前後傾。`A._p` 狀態；`B.rotation.y`／非生態個體的 `rotation.z` 每幀扣回上一幀的增量（`P.ly`／`P.lz`），不會累積漂移（atPose 不會重設這兩個角度）。
- layer_landmark：`lmkMat` 顏色改 `convertSRGBToLinear()`（原本 sRGB 當線性 → 粉彩發白）；千年楓神木樹冠改 96 團較小、壓扁、頂層換亮色。

## v243（G4 第三批：演出打光、強調推鏡、浮塵、旁人看說話者）
- 共用均勻變數 `CRIM={uRimK,uKeyK,uRimC}`（layer_num12 頂端宣告；num12 與 crToon 角色材質的邊緣光／補光改讀它）。layer_director `dirLightStep`：演出中邊緣光 .12→.32、補光 +.06，顏色依時段（白天暖白、黃昏金橘、夜晚冷藍），離開演出漸回。
- 強調推鏡：台詞含「！」或 roar → 0.35 秒前推 7% 後 1.25 秒緩回（`DIR.kick`；roar 加 0.5 秒輕震）。
- 浮塵 `dirDust`：演出中鏡頭焦點附近 140 顆光塵（加法混合、點大小上限 5px），白天暖色、夜晚綠螢光。
- layer_story `sxActStep`：說話者看聽者，**其餘所有演員看說話者**（原本旁人看聽者）；沒在走動、沒指定 face 的旁人角度差 >60° 時身體慢慢轉向說話者。
- layer_worldplan：`WPDBG=1`（要在頁面載入前設，用 add_init_script）時 `WP.tm.<階段>_st` 記錄各階段陸地陡坡（>45°）比例。實測：陡坡主要來自山脊本體高寬比（約 2），改山腳形狀、丘陵柔化、熱力崩落門檻都只差 1–2%，所以沒有改世界（避免存檔被移回城鎮）。

## v244（全時泛光 Bloom＋統一色調：layer_director.js 末段）
- `dofPatch` 改版（同名函式後宣告者覆蓋）：大世界平時也走後製（`dirBloomOk`：`PF.q.lv==0` 且 `G.ow.cam.bl!==0`；自動畫質降一級就關掉）。流程：場景→HalfFloat 離屏（MSAA 4）→ 1/4 解析度亮部擷取（柔膝門檻：白天 1.6、夜晚 .85，取樣先夾在 0–32，避免半浮點溢位出現黑方塊）→ 水平／垂直 9 點高斯 → 合成（`DOF_FS2`：景深只在演出中、泛光強度白天 .16／夜晚最高 .38、ACES、微暖、暗角平時 .16／演出 .32、顆粒只在演出中）。
- 浮塵只在近／雙人／過肩鏡頭（鏡頭到焦點 <22 m、非 sky 鏡頭）出現。

## v245
- layer_director：旁白（sxNarr）與章節標題（sxTitle）時，若目前鏡頭沒寫 move 也不是環繞鏡頭，自動補上緩慢漂移（旁白：橫搖 ±.16＋微後拉＋微升 8 秒；標題：升 1.6 m＋仰 .8＋微推 6 秒），`dirDrift`。

## v246 — 三層雲海＋泛光色彩管線修正
- **layer_sky2.js（新）**：SK2 立體積雲／卷雲。sk2Tex 用 canvas 畫 3 種積雲（底部偏灰藍、頂部受光）＋1 種卷雲；sk2Build 生 44 個 Sprite（34 積雲 y210–380、距 380–860；10 卷雲 y520–620、距 380–700，都在 1000 m 天空球內）。sk2Step 自己的 rAF：鏡頭移動 >300 m 重新置中、隨風漂移、依時間染色（白天白、黃昏橘粉、夜晚暗藍）、天氣變灰變多。fog:false、renderOrder −5。
- **泛光色彩管線修正（layer_director.js 末段）**：three r147 畫到離屏緩衝時「仍會套 ACES」（r153 才改），v244 的合成又套一次 ACES → 天空發白偏青、整體變平。現在合成不再套 ACES（緩衝內已是色調映射後的線性值），只做疊泛光＋柔性壓頂＋調色＋sRGB。泛光門檻改用映射後的值：白天 .78、夜晚 .55，強度 .45–.9。
- **rawPatch**：沒有 encodings_fragment 的自訂 ShaderMaterial（水面、光柱等）直接輸出「顯示值」；在離屏階段（RAWU.uRawRT=1，由包裝 setRenderTarget 切換）把輸出做 sRGB→線性解碼，合成後跟直接上螢幕一致。每 2 s 掃描場景補上。
- 驗證：同一幀泛光開／關對照，顏色一致（泛光版只多一點對比與光暈）。`DIR.blMul` 可調泛光強度倍率（除錯用）。
- 注意：**不要在每幀切換 renderer.toneMapping**——r147 會為每個材質建第二個程式，並把 materialProperties.uniforms 換成後建的那份，onBeforeCompile 裡存下來的 uniforms 參照會失效。

## v247（劇情特效驅動鏡頭：layer_director2.js，接在 layer_sky2 後）
- 包裝 `sxStep`：`{fx}` 步驟觸發鏡頭反應（`DR2`）。flash／crack／impact → 鏡頭衝擊（往後退 10%×力道、FOV 先拉開 7°×力道再阻尼回彈 `dr2Fov` 自己的 rAF、並觸發 DIR.kick 手震）；light → 目標點往光柱偏 42%、抬高 6 m、鏡頭後退升高，1.2 秒進、停 2.2 秒、1.2 秒回（光柱 90 m 外不作用）；pulse → 依心跳次數兩下微推＋整體緩推 10%。
- 只在 sxCamStep 期間暫時替換 `sxShot` 修改取景，不動劇本資料與存檔；`SXR.skip` 時不作用。
- 測試：/tmp/dr2r.py（自建測試場景 SXS.t247：flash→light→pulse→impact，記錄 FOV／鏡頭位置／狀態）。注意劇本 `{wait:N}` 單位是秒。

## v248（光束 God rays：layer_director2.js 末段）
- 泛光後製開著時（最高畫質），`grPatch` 在合成材質 `DIR.q.m` 插入放射取樣：從每個像素往太陽螢幕位置走 24 步，取樣「深度 >600–900 m 的天空亮度」（山、樹、雲擋住自然切出光束），指數衰減，扣門檻 .45 後以暖白疊加，離太陽越遠越弱。
- `grStep`（rAF）：太陽方向取 sky shader 的 `uSun`，投影到畫面；鏡頭朝向與太陽夾角、太陽高度、夜晚、雲量 >.7（`WX.c.cov`）決定強度，平滑過渡；劇情演出中 ×1.25。`DIR.grMul` 除錯倍率。全域名 `GRY`（`GR` 已被佔用）。

## v249（崖壁垂藤＋崖頂草緣：layer_vines.js，接在 layer_director2 後）
- 只在綠色地區（bio 0／1／5／6）、高度 1.5–110 m。`vnGen()` 一次掃描（約 70 ms）：本身坡度小、往外 3 m 落差 >3.5 m 的格子＝崖頂邊緣，沿外推方向找精確崖邊。每個邊緣一片草緣（k0，寬 1.6–2.4、長 .45–1 m）；崖面高度（往外 7 m 落差）>4 m 時 30%（沼澤 42%）加一條垂藤（k1，寬 1.7–3.5、長 2–11 m，依崖面傾角往外傾）。全圖約 1700 草緣／460 垂藤。
- 兩個 InstancedMesh（上限 6000／2500，`PlaneGeometry` 頂端在原點往下垂），canvas 程式貼圖（草葉／莖＋葉叢），alphaTest、雙面；頂點著色器依世界位置相位隨風擺動，越下面擺幅越大。instanceColor 依生態區染色（紅葉帶橘、沼澤深綠、櫻花帶粉）。玩家移動 24 m 重建可見 130 m（低畫質 90 m），夜晚降亮。
- 避開道路 2 格、城鎮 30、村落 12、錨點、洞口、遺跡、建築格。全域名 `VNE`（`VN` 是村落名稱表）。不改地形、不碰存檔。測試：/tmp/w1v.py（挑三條長垂藤對拍）。

## v250（對戰前對峙鏡頭＋淨化環繞：layer_director2.js 末段）
- 包裝 `sxStep`：`{battle}` 步驟前（非重播、非略過）用 `dr2Foe()` 找對手演員（優先影化 `sh`，其次 28 m 內最近的寶可夢／看板演員，排除 partner）→ 主角過肩看對手（硬切＋DIR.kick 輕震）0.95 秒 → 對手低角度仰拍環繞（dist 身高×1.7+2.4、orb −.3）1.15 秒 → 進入戰鬥。找不到對手就照舊。`DR2.noShow=1` 可關。
- `{unshadow}` 之後：繞被淨化的對象慢速環繞（orb .2），直到劇本下一個 cam 接手。
- 全章節自動套用，不改劇本、不碰存檔。測試：/tmp/b250.py（假 sxBattle 直接判勝，記錄鏡頭序列 two→over→orb(foe)）。截圖注意：W3 畫布沒有 preserveDrawingBuffer，要在同一個 evaluate 裡 render 後再 toDataURL，否則是黑圖。

## v251（草地重做：layer_grass2.js，接在 layer_vines 後）
- `gr2Geo()` 換掉 `W3.gi` 的幾何（原本每叢 3 片寬 .18 的紙片葉）：每叢 9 片細長彎曲草葉（寬 .024–.044、高 .55–1、往外彎、3 層 5 頂點），頂點色根部 .66→葉尖 1.08 且葉尖偏黃；法線全部朝上（受光和地面一致）。材質（風吹、玩家推開、道路剔除 rdGrass）沿用原本的。
- `w3Grass` 重新宣告（後宣告覆蓋）：每格叢數 3→5（高草 6→7、沙漠 1）、隨機旋轉、高度一般 .3×(.65–1.35)／高草 .62×、草地半徑最後 5 格逐漸變矮淡出、12% 偏黃乾草叢。三角形約每叢 27 個。

## v252（攀爬門檻提高）
- 攀爬改成坡度 >1.35（約 53°；攀爬中 >1.15 才放開），layer_explore（體力／速度）與 layer_num12（動作）同步。1.0–1.35 的陡坡改用走路（上坡前傾），不再出現在 45° 斜坡上「趴著爬」的樣子。可走範圍只會變大，不影響道路／可達性。

## v253（草地地表色彩層次：layer_terrain5.js，接在 layer_grass2 後）
- `tg5Patch(W3.tm)`（等 tg4 接上後再包裝 onBeforeCompile，cache key `|tg5`，錨點同 tg4 的 `float wt=1.-smoothstep(`）：綠色地區（`tgB`）、非岩壁、海平面以上的地表：約 35 m 尺度暖黃綠／冷藍綠斑塊交錯、9 m 明暗、2 m 細碎變化，整體降 16% 彩度（粉彩感）。
- 草葉頂點色根部提亮（.66→.8），草地與地面亮度較接近，草地半徑邊緣不再像一圈深色地毯。

## v254（野花花海、海岸潮池、紅葉草色）
- `layer_flowers2.js`（接在 layer_terrain5 後）：`FW2` 野花 InstancedMesh（上限 7000，玩家半徑 30 m／低畫質 22 m，移動 6 m 重建）。每朵＝兩片交叉細莖（高 .42）＋6 片寬圓杯狀花瓣＋黃蕊（`fw2Geo`，頂點屬性 `aStem` 讓莖不乘花色）。`fw2N` 12 m 值噪聲 >.56 的區塊是花海（每格 2–8 朵，區塊主色一致、22% 混色），區塊外 10% 機率零星一朵。配色 `FW2_PAL`：平原（白／黃／藍／粉紫／珊瑚）、櫻花（粉／白）、紅葉（橘／黃／紅）、沼澤（淡紫）。風吹、玩家走過推開（`FW2.uPP`）、道路遮罩上縮成 0（直接讀 `RD.U.uRoad`；不要靠 rdGrass，它只跑一次且 cache key 共用會衝突）。
- `layer_coast.js`（接在 layer_flowers2 後）：`CP` 潮池。全圖掃描沙地／岩地（tile 5／6）、2–4 m 內有海、高 .15–2.2 m、平坦、16% 機率（目前約 20 處）；每處：圓形淺水面（`cpWaterMat`：Lambert＋漣漪、閃光、邊緣淡色、邊緣淡出）、8–14 顆圓石圍圈、1–3 隻海星（五角扁平）、2–4 個貝殼。玩家 90 m 內、移動 20 m 重建。
- `layer_grass2.js`：紅葉台地（bio 1）草色往金黃橄欖混 62%、高度 ×.8（原本一片橘紅紙片）。

## v255（場景定場空拍＋地名字幕、主角轉身預備）
- layer_director2.js 末段 `DR3`：`sxScene` 包裝記下場景 id 與台詞數；對話 ≥7 句的場景，在第一個 `{cam}`（非 sky、沒寫 move）之前插 3.4 秒高空定場（距主角色 32–40 m、高 15–20 m、緩慢環繞，角度依場景 id 變化），左上淡入地名字幕 `#dr3Loc`（`dr3Loc(x,y)`：`WPR` 地區名＋26 格內最近村落名／起始之鎮），再 `dirDip(.6)` 黑場並以 `cut:1` 硬切進劇本原本的第一個鏡頭。`DR2.noEst=1` 可關。全章節與委託自動套用，不改劇本。測試：/tmp/b255.py（自建 8 句測試場景）。
- `layer_anim4.js`（接在 layer_coast 後）：主角站著或慢走（速度 <2.2）要轉 >0.9 rad 時，頭先轉（上限 .7）、脊椎三節分攤上半身（上限 .45）、往轉向側微傾（Hips rotateZ .06）、整體微沉 3.5 cm；轉到位後平滑放鬆。疊加在骨頭目前姿勢上（n12Step 包裝，演出中不作用）。`AN4`。

## v256（林下植被：layer_ferns.js，接在 layer_anim4 後）
- `FN`：森林格（tile 2）40%、草地 5% 長蕨類叢（7 片彎垂羽狀葉、canvas 羽葉貼圖、alphaTest、隨風；上限 2600）；紅葉台地每格 3–6 片楓葉、櫻花高原 2–4 片花瓣、森林格偶有枯葉貼地（上限 9000，instanceColor 線性色）。玩家半徑 32 m（低畫質 24），移動 6 m 重建；道路遮罩上縮成 0；雪原／沙漠／火山／水晶不長。

## v257（起始城鎮重建「星脈鎮」：layer_town2.js，接在 layer_ferns 後）
- 舊城鎮 20×18 格、建築 3×2／1×1 格（比人矮）→ 重新規劃 54×54 m（`TW.R`=27）：中央圓形廣場（八角兩層噴水池＋水柱粒子）、四條 5 m 石板大街通四座城門（石柱＋木樑＋小屋頂＋地名牌＋燈）、寶可夢中心 9×7／商店 8×6／道館 11×9（門朝北、柱廊、旗幟）／鎮公所 8×7＋10 棟民家（1–2 層半木構）。配置表 `TW_B`＝[種類,x0,y0,寬,深,門方向,樓層,牆色,屋頂色,山牆朝前]（相對 OWN/2）。
- 地塊：`owGen` 最外層包裝 `twStamp`（城鎮範圍清成草地、鋪路格 10、建築 11/13/15/19、門 12/14/16、行道樹＝單格森林 2）。地形：`wpTrGen` 包裝整平（R+2 全平、R+16 漸變）。`rdMask` 重新宣告：廣場／大街／門前石板（R）、民家門口土徑與城門外接最近道路的土路（G）。`twPave` 在地形 shader 的 `#include <color_fragment>` 前（道路 RD_FS 之後）畫廣場同心圓石板＋街道錯縫石板（`uTWC`）。
- 3D：`twBuild`（bld3Build 包裝；舊城鎮建築以 `TW.skip` 讓 pbBlock 回 null 跳過、`td3Build` 不建舊擺設）。幾何累積器 `twAdd/twBox`（先縮放再算世界尺度 UV、頂點色＝染色×AO），全城依材質合併（灰泥／石／木／屋瓦／玻璃／金屬／布×3／花果／旗）。程序化 canvas 貼圖 `twTex`。房屋 `twHouse`：石基、轉角石、腰梁、二樓外挑半木構（斜撐）、窗（窗框、十字櫺、窗台、窗簾、百葉、花箱）、門（石門框、台階、雨遮、門燈）、山形屋頂（出簷、屋脊、山牆木構、博風板）、煙囪＋煙。擺設：長椅、花台（重用野花幾何）、路燈（夜晚光暈＋地面暖光）、攤販三座、布告欄、木桶木箱、彩旗串。
- 碰撞：擺設圓形推出 `TW.col`（owUpd 包裝）；鏡頭被房子／噴水池擋住拉近（`TW.box`，最近 1.3 m）。門朝北的道館：`owDoor` 包裝修正 base 一律往南推 1.1 格的進門邏輯。民家／鎮公所 ✋ 進入（`inrEnter("house")`）。城鎮內不生成野生寶可夢；訓練家若落在房子裡自動移出；路人多 6 位。
- 2D 模式的 `tdList` 也換成新位置。
- 測試：/tmp/zone.py（指定玩家位置與鏡頭的遊戲畫面）、/tmp/aer2.py（自訂鏡頭）、/tmp/door.py（三個門＋民家入口）。

## v258（岩壁層狀岩、綠色陡坡細節、陡坡也長草、雪區岩塊縮小：layer_rock2.js，接在 layer_town2 後）
- `rk2Patch(W3.tm)`：地形 shader 裡岩壁原本的 voronoi 石塊（`w3v(w3ruv(...))`，遠看像整面石板路）全部換成 `w3st(P,N)` 沉積岩層：約 2.9 m 一層（高度有起伏、28% 層界不顯示）、每層 5–14 m 分段、32% 段落有垂直節理（只在層中段）；回傳格式同 w3v（裂縫距離、岩塊亂數 ×2），所以顏色與法線擾動（FL_NRM）沿用。岩塊明暗差縮小、8.5 m 岩棚的亮唇由 ×1.25 降到 ×1.07。遠景整島 `TRN.far` 的材質是在編譯時呼叫 W3.tm 的 onBeforeCompile，換 cache key（`w3far|rk2|slp`）讓它重新編譯。
- `slPatch`：綠色地區非岩壁的坡面（坡度 >.06）加順坡條紋、草叢暗塊＋亮邊、零星裸土（陡處）。
- layer_grass2：綠色地區的山格（tile 7，<100 m）也長草（每格 3 叢、坡度門檻放寬）。
- layer_terrain3d：陡坡凸岩變小（1.7–6 m，雪區再 ×.8）、雪區機率 .016、非綠色地區 .022；雪區岩色降暗。

## v259（城門外跨河石拱橋）
- layer_town2.js `twBridges()`：從四座城門往外 48 格內掃描，遇到河（tile 3/4，含左右一格）且對岸 30 格內有連續兩格陸地 → 一座石拱橋 `TW.brs[{a,b,ha,hb,arch,w:1.75,g}]`（橋面高度至少水面 +1.6，中間拱起）。`twDeck(x,y)` 橋面高度；包裝 `o3G`（取 max）、`exFree`（橋上水格可走）、`wxDeep`（橋上不游泳）。3D `twBridge3D`（併入城鎮網格）：分段石橋面、拱腹橋身（兩端厚中間薄）、雙側矮牆＋壓頂、兩端石柱＋燈（夜晚光暈）。目前只有東門有河。城門外土路改從橋的另一端接到最近道路。
- layer_race.js：起跑門離城鎮中心 ≥54 格（原 40，會擋在新橋頭）。

## v260（地標精緻化：晨鐘古塔重建，layer_lmk2.js，接在 layer_rock2 後）
- `twKit(fn,B)`：借用城鎮的幾何累積器（twAdd／twBox／twWindow／twDoor，世界尺度 UV＋頂點色），在 fn 裡加幾何後依材質合併成 Group；之後的地標精緻化都用它。
- `lmkBuild1` 包裝：`tower` 改用 `lmkTower`：八角台基＋四向石階、第一層（轉角扶壁、兩排石框窗、木門）、第二層（窗＋托架）、石欄陽台、八柱鐘樓＋拱楣、八角錐瓦頂、金球尖頂、旗、塔身藤蔓；鐘與旗仍有動畫。八角柱注意：`CylinderGeometry(…,8)` 轉 π/8 後，面朝 a=i/8·2π、角在 (i+.5)/8。
- 地標周圍 13 m 內的山體散石（RK3）移除，站立柵格清掉後重新蓋上地標。

## v261（12 個村落重建：layer_village2.js，接在 layer_lmk2 後）
- 舊村落每棟 1–3 格的小盒子 → `vilPlace` 重新宣告：在 `WPVIL` 附近找 4 格內可蓋的空地，半徑 15 清成草地，房子 5×4～7×6 m（第一棟 7×6 是圖書館／研究所／神殿）圍著中心 9–10 m 排一圈、門朝中心（`v.hs[i]` 門方向 0 北 1 東 2 南 3 西），外圈 13–15 m 種樹。`wpVilFlat` 重新宣告（整平半徑 15、漸變到 26，`v.gh` 平台高度）。`inrVilDoors` 重新宣告用 `vgDoor(v,i)` 算門口。
- 3D：`bld3Build` 包裝（`VG.skip` 讓舊村落 pbBlock 回 null），每村一個 `twKit` 群組（190 m 外隱藏）。風格 `VG_STY` 依地區（`vgSty`：WPR 地區＋WP.bio）：平原／紅葉／東丘半木構、雪地白屋頂陡坡＋煙囪＋石牆、森林深綠屋頂、沼澤深色木牆、櫻花白牆黑瓦紅木、火山黑石、沙漠平頂土屋（`vgFlat`：女兒牆、樑頭、小窗、布遮陽）、紫晶紫屋頂。中央水井（雪地／火山改火盆）、4 盞路燈（夜晚光暈）、2 張長椅、木桶木箱；碰撞 `VG.col`、鏡頭被房子擋住拉近（共用 `TW.box`）。
- 道路遮罩（layer_town2 的 rdMask）加畫村落中央石板小廣場（半徑 4.5）＋每戶門口到廣場的土徑。
- 地區故事／村落委託的地點都是執行期依 VIL 找空地，不受影響；路人 PSB 仍放在第一棟附近。

## v262（其餘地標精緻化：layer_lmk3.js，接在 layer_village2 後；劇情演員避開擺設）
- `lmkBuild1` 包裝（twKit）：東丘風之塔＝石砌風車塔（螺旋窗、門、木陽台、錐頂）＋四片格子帆（`lm3Blades`，慢轉）；沙中巨像＝變形球頭（正面壓平、下巴收窄）＋眉骨／鼻／深眼窩／耳＋殘缺王冠＋沙丘＋斷柱倒柱；熔岩巨像之手＝分節岩石手指＋發光熔岩縫（沿用原熔岩池）；沉沒的觀星塔＝傾斜石塔＋窗＋肋拱破穹頂＋望遠鏡＋藤；翠苔根拱＝樹根管（`lm3Tube` 可變粗細 TubeGeometry）＋苔叢＋石碑狀立石＋符文光條；冰封巨劍＝擠出劍身（倒角）＋血槽＋護手＋纏柄＋柄頭＋冰晶六角柱＋雪丘；千年楓神木＝森林同款程序化紅葉樹放大 30×34（專用材質：風擺幅度縮小、不做視線遮擋淡出）＋地表樹根。原本的發光／粒子／動畫（光暈、熔岩池、飄葉）保留，其他原本網格移除（遞迴）。
- 新材質 `rock`（`lm3RockMat`：自然岩紋 canvas 貼圖，不是磚塊），UV 尺度 `TW_US.rock`=3.2。
- layer_town2.js `twPushAct`：劇情中每幀把演員推出噴水池／擺設／村落擺設的碰撞圈（演員座標由劇本決定、不經圖塊碰撞）。

## v263（劇情鏡頭透視＋寶可夢奔跑步態）
- layer_town2.js `twXray`／`TWX`：城鎮、村落、地標共用的建材（TW.mats 全部）加上「鏡頭→焦點」膠囊鏤空：劇情中（SXR.on）鏡頭與焦點連線半徑約 1.5 m 內、離焦點 1.4 m 以外的建材以 4×4 抖動淡出，不會再被攤位遮雨棚／牆角擋住。平常遊玩仍用原本的鏡頭拉近。注意：TWX 的 Vector3 是第一次 o3Cam 時才建立（載入時 THREE 還不存在，頂層 new THREE 會讓整個遊戲停在首頁）。
- layer_rig.js 程序化骨架步態依速度變化：`st.sp`（atPose 傳入 A.sp）→ 步頻隨速度提高、擺幅 ×1.5、奔跑前傾＋脊椎起伏、頭部反向穩定、身體彈跳與步伐同步（|sin(ph)|）。四足（頭在臀部前方而非上方，`R.q4`）奔跑時改成跳躍式步態（左右同相、前後錯開）。有動作片段的模型：run 片段播放速度隨移動速度 0.8–1.7 倍。

## v264（村落：村內不長樹、櫻花／火山屋瓦色）
- layer_village2.js `vgFilt`：裝飾樹（山林遮罩樹、樹格）、灌木、樹樁、倒木、石塊實例落在村落半徑內（樹 13.5、其他 11）就從 W3.PM 實例中剔除。只動實例，不改 TRN.mm／地形資料（TRN.mm 會影響尚未生成的地形高度）。必須在 layer_flora 讀回立牌之前做 → 包 `flSync`（呼叫前先過濾），另包 w3Props 處理非樹木道具。
- VG_STY：櫻花村屋瓦從近黑改成石板藍灰（貼圖看得見），火山村屋瓦稍亮。

## v265（地城入口重建：layer_dgate.js，接在 layer_lmk3 後）
- 三座地城入口（`DG.wg` 的子群組，原本白色多面體＋方盒門框）改用 twKit：雜訊變形岩丘（`dgwBlob`，rock 材質、依主題染色 `DGW_T`）、石塊錯位疊砌門柱、9 塊楔石半圓拱＋拱心石（上方旋轉寶石，主題色）、檐口、往內遞暗的三段 U 形拱隧道（ExtrudeGeometry）＋最深處黑色拱形面（雙面）、門前三級石階＋散落石板、兩側火盆（原本火焰精靈移到盆上）、垂鏈。主題：水道＝苔蘚、垂藤、水窪；熔岩＝暗玄武岩＋發光岩縫（InstancedMesh）；古墓＝冰柱、積雪、冰晶柱。原本的光暈／火焰／名牌精靈保留，其他網格遞迴移除。
- 碰撞 `DGW.col`（岩丘、門柱、火盆；owUpd 包裝）。入口 9.5 m 內的樹／灌木／石頭／花實例剔除（`dgwFilt`，同村落做法包 flSync＋w3Props）。layer_town2 的 rdMask 在入口前方畫土路遮罩（草與野花縮掉）。

## v266（隱藏洞穴洞口重建：layer_dgate.js 後半）
- `cvwKit(th,R,hf)`：原本白色十二面體（TRN.rm 是給 instanceColor 用的材質，單一網格會變白）＋半圓黑板 → 半橢圓開口（半寬 1.75、高 2.5）外側排 13 塊雜訊岩塊＋上方懸垂巨岩＋兩側與背後岩丘、開口內深色不規則拱環擠出、最深處黑色洞穴面、門檻岩＋踏石＋碎石（`hf` 取實際地面高度）。岩色依主題 `CVW_T`；主題細節：冰柱積雪、垂根苔蘚（樹根）、垂苔（沼）、紫晶柱、藤壺海藻、落葉／花瓣、熔岩發光縫。包裝 `wpCave3D`（找出所有子群組都有 PointLight 的那個群組），點光與光暈移進洞口內。
- 擺放：洞口往外移（`kz` 從 −2.5 試到 −1.1，前方 1.6 m 不陡降才用），高度取開口中線地面最高（上限＝前方地面 +0.9）。
- `wpCaveSpots` 重新宣告：挑點多加「洞口外側 1.5／3 m 不陡降、往壁 1.2 m 內起伏 <1.2 m」條件（找不到才退回舊條件），翠苔樹根洞、紫晶晶洞不再落在懸崖窄簷上。地區故事的洞穴地點（rsCave）跟著移動，存檔不受影響。
- 入口 9.5 m 內的樹木／散石剔除也套用到洞口（`dgwFilt` 加上 `WP.cs`）。

## v267（古代遺跡入口重建：layer_dgate.js `ruwKit`）
- `lm3Build`（layer_w3more）包裝：五座遺跡石門（`W3.lm3` 前幾個子群組，順序＝`RU.filter(q=>q.x)`）的方盒網格移除，保留傳送門平面（PlaneGeometry，抬到 y 2.95）與浮空晶石（Octahedron，+1 m）。新造型（twKit）：三層石台＋邊緣崩缺＋前方四級石階、兩根 16 稜槽紋古典柱（灰泥材質，柱基／柱頭／方托）、楣樑＋主題色符文光帶（InstancedMesh MeshBasic）＋檐口＋三角山牆（圓形徽飾）、斷柱與倒下的柱鼓、散落石塊、兩座燈座＋旋轉光晶（`RUW.g`，w3Frame 動畫）、地面 12 塊符文石環。主題 `RUW_T`：翠苔＝藤蔓苔蘚；熔心＝熔岩縫＋柱身裂光；沉潮＝水窪＋藤壺；紫晶＝晶簇；天穹＝金飾線。
- 遺跡周圍 9.5 m 的樹木／散石也剔除（`dgwFilt` 加 RU）。

## v268（天空浮島、極巨大冒險洞窟口重建：layer_dgate.js 末段）
- `lm3Build` 再包一層（`W3.lm3` 子群組順序：遺跡 → 洞窟口（LMS[0] 有座標時）→ 浮島 ISL）。
- 浮島 `islKit`：原本倒圓錐＋綠圓柱＋三角錐樹 → 草頂（雜訊扁圓＋草叢）＋土層邊緣＋五層往下收窄的懸浮岩體（各帶側塊）＋垂石、小石、六根石柱環（部分有頂石）＋兩層祭壇＋主題色旋轉光晶（`userData.isOrb`）；樹用森林同款 `flTreeGeo("broad")`＋`flMat()`（InstancedMesh，`islTrees`）。原本的光柱保留；瀑布面換成捲動條紋貼圖（`islWfMat`，頂點 alpha 上下淡出，`RUW.wft` 每幀捲動）。
- 洞窟口 `dacKit`：岩拱＋背後岩丘＋粉紫晶簇＋碎石，保留原本粉色漩渦（CircleGeometry）。
- 遺跡浮空晶石改成 `cryR`（自己的高度 7.7 m 起，不會插進新山牆）。

## v269（傳送錨點、觀景點台座重建：layer_dgate.js 末段）
- `wp3Build`（layer_w3obj）包裝：移除每個錨點的 Lambert 網格（圓石座、金色錐柱），加 `wptKit`（八角兩層石台＋四向踏石＋地面放射刻線、四面收分方柱、柱頭、三支金色托爪＋托環）；柱身四面符文光條＋台階光條是 InstancedMesh，**材質直接用原本晶體的 `cm`**，所以解鎖時跟晶體一起變色。晶體、光環、光柱保留。
- `vpBuild3`（layer_vista）包裝：移除圓座與四根金條，加 `vptKit`（16 邊兩層圓台＋羅盤刻線（北方金線＋金箭頭）、四座石方尖碑＋金尖頂、中央石墩＋金環＋三支托爪）。晶體與光柱保留。

## v270（地城內部：肋拱、壁柱、暖色火把：layer_dgin.js，接在 layer_dgate 後）
- `dgBuild` 包裝：`dgiArch(L,th,R)` 依房間短邊每 4 m 一道橢圓肋拱（牆面起拱 3.0 m、頂 4.35 m，分段方塊沿弧線排列），拱腳下壁柱＋托石＋柱礎（牆後那格是牆才放，門洞不放）；走廊（tile 2）每 4 m 一道小拱＋兩側壁柱。全部一個 InstancedMesh（`dgiStoneTex` 程序化石紋、instanceColor 明暗）。主題：水道＝拱下垂苔、古墓＝冰柱、熔岩＝拱縫餘燼光。
- 光：水道火把改暖色（`DG_TH.sewer.tl`），火把點光 distance 9／decay 2（火把之間較暗），半球光 .15；古墓曝光 .8（原本整片發白）。水道水渠不再脈動發亮。

## v271（隱藏洞穴內部精緻化：layer_dgin.js 後半）
- `inrBuildCave` 包裝（**注意 `INR_B.cave` 存的是函式參照，包裝後要重新指定 `INR_B.cave=inrBuildCave`**）：牆邊十二面體岩塊換成 `dgwBlob` 雜訊圓潤岩（縮放 ×半徑），岩塊／鐘乳石／石筍／穹頂改用自然岩紋貼圖（`TW.mats.rock.map` 複製、各自 repeat）＋主題岩色，地板改岩紋（主題地色混岩色）；地面碎石 InstancedMesh（牆邊較多較大，避開入口與中央）；樹根／紅葉／櫻花／沼澤／海洞穴加地面苔蘚斑與洞頂垂苔。

## v272（地城牆面／地面貼花：layer_dgin.js 末段）
- `dgBuild` 再包一層：每段牆內側地面一條接觸陰影（`ao` 漸層貼花），牆面主題貼花（水道 `stain` 往下流水痕＋牆頂青苔、熔岩 `soot` 焦痕＋加法發光裂縫 `crack`（脈動）、古墓 `frost` 牆腳／牆頂霜花）。`dgiDecalTex` canvas 透明貼圖快取在 `window.DGI_T`；InstancedMesh＋`depthWrite:false`＋polygonOffset。水道水窪／水渠改深色反光（依原本顏色 0x2a5a66／0x1f4a55 找出來改）。走廊壁柱變薄（.16），不再在鏡頭前形成大黑塊。

## v273
- 傳送錨點柱身／柱頭、觀景點方尖碑／中央石墩改用灰泥材質（原本石磚紋太重，看起來像砌磚）。

## v274（剩下的立牌道具改 3D：layer_props3.js，接在 layer_dgin 後；火山熔岩脈）
- `p3Sync`（w3Props 最外層包裝，W3.lastP 變了才跑）：讀回 `W3.PM` 裡 rock0/1、bush0/1、cactus0/1、volc0、crystal0、stump0、log0 立牌的實例矩陣（寬＝矩陣第 1 欄長、高＝第 2 欄長），清空立牌，改成自己的 InstancedMesh（`P3.m[k]`，不夠大才重建）：岩石＝兩顆雜訊岩（岩紋貼圖）、灌木＝三團葉叢（深綠）、仙人掌＝6 稜柱＋兩支側臂＋圓頂、火山枯木＝焦黑主幹＋斷枝、紫晶＝五支六角晶柱（微自發光）、樹樁＝錐柱＋年輪面＋根、倒木＝橫圓木＋兩端年輪＋殘枝。幾何以 `p3Merge`（非索引合併＋頂點色）建，材質 MeshToon（flGrad 色階）。原本從上方／斜角看會變成白色紙片。花、蘑菇、石柱、燈籠仍是立牌。
- layer_world3d.js 火山熔岩脈：只在較平的面（法線 y .4–.72 以上）出現，並沿流向斷成一段段（原本在陡崖上變成一條條垂直橘色長條）。

## v275（最後一批立牌改 3D：layer_props3.js）
- `P3K` 加 mush0（三朵蘑菇：柄＋半球傘）、pillar0（斷柱：方基＋12 邊柱身＋錯位殘段＋碎塊）、lantern0（石燈籠：六角座、柱、台、發光燈室、四角錐頂、寶珠）。花立牌 flower0/1 在 3D 野花（FW2）存在時直接清空（重複）。大世界已經沒有會變成紙片的道具立牌。

## v276（3D 道具巡檢修正：layer_props3.js）
- 岩石：顏色提亮、尺寸 ×.82，依地區稀疏化（沙漠留 30%、火山 60%、其他 70%）並染色（沙漠偏黃褐、火山壓暗、雪地偏冷）。原本沙漠滿地黑褐色石塊。
- 斷柱：槽紋柱身＋不規則斷口、頂部苔蘚、岩紋貼圖（和岩石共用材質）、碎塊；原本是白色圓筒。
- 灌木：提亮、加高，紅葉台地染成橄欖橘、沼澤壓暗、雪地偏冷。

## v277（夜景：地形與植被夜間降亮、名牌大小）
- layer_props3.js `ntPatch(W3.tm)`（等 slPatch 接上後，在 `#include <color_fragment>` 之後＝所有地形著色、道路、城鎮鋪面之後）：依夜晚程度 `NTU.uNtM`（OW.dk/.55）降彩度 35% 並乘月光冷色 (.6,.66,.92)。遠景 TRN.far 的 cache key 也加 `|nt` 重編。原本夜晚草地、道路、廣場仍是白天的鮮綠／亮灰。
- w3Light 包裝：草叢、3D 野花、蕨類／落葉材質顏色依夜晚乘 (1−.52n,1−.46n,1−.22n)；3D 道具（P3）只套 45%（toon 色階下會變成黑塊）。
- layer_chars3d.js 訓練家名牌：依「鏡頭」距離縮放（dc/14，.08–1），鏡頭 2.5 m 內隱藏（原本依玩家距離，鏡頭貼近時佔滿半個畫面）。

## v278（巡檢：野花尺寸、紫晶區灌木色）
- layer_flowers2.js 野花縮小（.62–1.04 倍，原本 .9–1.5 倍；沼澤一帶像一片大傘）。
- layer_props3.js 紫晶地區（bio 7）灌木染成紫色調（原本冰藍晶地上一團團綠色）。
- 巡檢腳本 /tmp/tour.py：`WT` 等待毫秒（遠距離傳送後要 20 秒以上道具才長齊）、`DK` 夜晚程度、`OUT` 輸出；參數是 JS 陣列 [x,y,yaw]，鏡頭在 yaw 方向 9 m、高於沿線地形 1.6 m。

## v279（粒子不再是方塊）
- 噴水池水柱粒子加圓形柔邊貼圖、縮小（原本 PointsMaterial 沒貼圖＝白色方塊，劇情近景很明顯）。
- layer_props3.js：每 2 秒掃描 W3.sc／DG.sc／INR.sc，沒有貼圖的 `PointsMaterial` 自動補共用圓形貼圖 `p3Dot()`（地城浮塵、室內浮塵、楓神木落葉、賞花亭花瓣、影化黑火等）。

## v280（室內：商品包裝、牆腳陰影）
- layer_interior.js 商店貨架商品（盒裝／罐裝 InstancedMesh）加包裝貼圖 `inrProdTex(k)`（上下色帶、白色標籤帶、品名線條、紅色圖示；罐裝有反光條），實例顏色照樣染色。
- layer_dgin.js `inrEnter` 包裝：洞穴以外的室內四面牆腳加接觸陰影（地城同款 `ao` 漸層），曝光 ×.94。

## v281
- layer_terrain4.js：綠色地區旗標 `tgB` 改成四個生態區格子雙線性內插＋雜訊抖動（原本最近點取樣，生態區交界處的岩壁門檻／草色是一格一格的方塊邊）。

## v282
- layer_race.js：陸上賽道起點除了離城鎮中心 ≥54 格，也要避開橋（`twDeck` 前後 6 格）與水邊 5 格（原本起跑門跨在東門石拱橋上）。

## v283
- layer_terrain3d.js 山體散石（RK3）材質：世界座標明暗原本用 `floor()` 雜湊（每 0.4–0.6 m 一格的硬方塊，大型尖岩上像馬賽克），改成平滑 3D 值噪聲 `rkN3`（頂面覆蓋邊界抖動＋兩層明暗）。

## v284
- layer_props3.js `rkTriPatch(RK3.mat)`：山體散石材質加三向投影岩紋（`TW.mats.rock.map` 複製當 `uRkT`，兩種尺度混合，明暗 .5–1.25）。等 TW.mats 建好才接（注意 `TW` 是 const，要用 `typeof TW`，`window.TW` 永遠是 undefined）。

## v285
- layer_rig.js：有 AnimationMixer 但 0.7 秒後仍沒有播放中的片段（GLB 有動畫但沒有 idle／run，`A.cur` 為空）的模型，也套用程序化骨架 `rgSetup`（原本會停在 T 字姿勢）。layer_sv3d.js 橫向對戰只有在 `A.cur` 存在時才走 mixer，否則走骨架。
- 已知：測試環境的橫向對戰顯示的是 m3 2D 算繪圖（路卡利歐的 m3 圖本身就是 T 字姿勢，來自 src/tools/m3/render.py 用綁定姿勢算繪）；遊戲中 3D 模型載入後會蓋過它。

## v286
- layer_lmk2.js 晨鐘古塔：八角台基下加 8 m 深的石砌地基（坡地上原本看得到台基底面懸空）。

## v287（橫向對戰背景＝大世界實景：layer_svlive.js，接在 layer_props3 後）
- 大世界（S=="world"、真 3D）開戰時（wild／trainer），`svlShot()` 從主角身後 1.2 m、高 2.3 m 往前 13 m 拍一張 W3 場景（FOV 46、1024×640 JPEG），存在 `B.svL`，battle 包裝把 v162 的生態區圖 `bio/*.webp` 換成它，並拿掉夜晚藍色疊層（實景本身就有日夜／天氣）。
- 方向 `svlYaw`：從目前鏡頭方向開始試 ±0.5…π，避開前方 2–16 m 的建築格、`TW.box`（城鎮／村落房子）、陡升地形與近處深水。
- 算繪時暫時隱藏蒙皮角色（主角、寶可夢、NPC）與 depthTest 關閉的名牌 Sprite；樹木遮擋 uniform（`W3.U.uPl/uCm/uDw/uDk/uDf`）暫時改成「鏡頭→拍攝點」整棵隱藏，拍完還原。renderer 尺寸／pixelRatio 拍完還原。
- 失敗、非大世界（室內、地城、劇情頁外）或巨像戰時維持原本生態區圖。測試：/tmp/svl.py、/tmp/svl3.py（同一點 8 個方向對照）。

## v288（劇情站位、城鎮錨點、崖壁岩板）
- 星脈鎮的劇情地點（`SXA.plaza/pcA/tlA/stage/crowd1/crowd2/beast/gate/home/plazaE/W/S`）原本是舊 20 格城鎮的座標，在新城鎮全部擠在噴水池邊（鏡頭背景＝噴水池、有的站進池裡被推出）。layer_svlive.js 末段重新指定到廣場南緣＋南大街（噴水池在 8–11 m 後方當背景），影子寶可夢 `beast` 改在東南側（視線不穿過噴水池）。
- 起始城鎮傳送錨點（WPT[0]）從 (C+3,C+9) 移到東大街旁 (C+13,C+4.5)：原本那顆巨大晶體正好在劇情站位中間。解鎖紀錄以索引存，不受影響。
- layer_terrain3d.js：陡坡凸岩生成時檢查 8 個方向的坡面貼合度（彎曲崖面上太大會懸空 → 縮小到 0.7／0.49／0.34 倍，都不行就不放）；崖頂外懸岩板的高度固定在崖頂（原本取下方坡面高度，從下面看像掛在半空）；站立柵格忽略離地太高的部分（外懸岩板下方不會多出看不見的台階）。

## v289（劇情鏡頭：3D 道具與山體散石讓開）
- layer_svlive.js `dwPatch`：P3 道具材質（斷柱、灌木、仙人掌、樹樁…，`P3.mt`）與 RK3 散石材質加上「鏡頭→焦點」線段隱藏（實例中心距線段 < 2.2 m＋實例尺寸×.55，且在鏡頭與焦點之間就 discard）。自己的 uniform `DWS/DWT/DWC/DWW`（不用 W3.U.uPl：那個在平常每幀被改回玩家位置），劇情時每幀由 `SXR.cc.t` 與 W3.cam 更新；對戰背景拍攝 `svlShot` 時也套用。每 2 秒掃描補上（cache key `|dw`）。
- `svlYaw`：前方 2–8 m 地形升高 >1.6 m 加重扣分（避免背景正對陡坡）。

## v290（室內氛圍：layer_inrmood.js，接在 layer_svlive 後）
- `inrmMood()`（inrEnter 包裝，洞穴以外）：依房間 `INRM_T[k]`（pc／shop／house／lib／lab／temple／gym）把大面積低彩度白色網格（牆、天花板，尺寸 >2.6 m、非實例）的材質複製後染成主題色（民家暖木、圖書館舊紙黃、神殿砂岩、研究所冷灰藍、道館灰藍）；牆頂與天花板交界、四個牆角加柔和接觸陰影（`dgiDecalTex("ao")`）；半球光降到主題值（神殿 .18、圖書館 .22…）、點光 ×1.25、曝光依主題；畫布 CSS 調色（contrast 1.07、saturate 1.08）＋暗角疊層 `#inrVg`。

## v291（山體散石：尖岩與雪地岩塊）
- 主峰尖岩矮胖化（高 4–13 m、寬 1.8–3.8 m）、顏色 ×.58（`o.sp`；原本細長白色針狀）。
- 高處積雪區（`o.hi`）岩塊底色往淺灰花崗岩 `RK3_HI` 靠 45%；頂面覆蓋若是雪（vTop 亮度 >.4），覆蓋門檻放低（陡一點的面也積雪）；背光面最暗 .74（原 .62），雪坡上的岩板不再像黑洞。

## v292（熔岩迴廊氛圍：layer_dgin2.js，接在 layer_inrmood 後）
- 只在 `DGD[DG.i].th=="lava"`（dgBuild 包裝）：不透明材質顏色 ×.58 偏冷（玄武岩）；牆與柱（BoxGeometry 高 >4.3 的 InstancedMesh）換成自然岩紋（`TW.mats.rock.map` 複製）；舊的細黃線熔岩縫（Plane 寬 .12、0xff6a1a）隱藏。
- 地面熔岩裂隙 `dgLavaTex()`：程序化 Voronoi 裂紋（F2−F1 邊界距離→白黃芯＋橘紅光暈，圓形淡出），加法混合 InstancedMesh，每房 2–4 片 4–8 m，緩慢脈動；最多 5 盞低矮橘色點光（閃爍）；牆腳加法熱光漸層；500 顆上升火星；霧色改暗紅。

## v293（霜冠古墓／沉星水道氛圍：layer_dgin2.js 後半）
- 古墓（ice）：不透明材質 ×.66 偏冷；地板（Box 2×.2×2）改深冰藍 (.42,.5,.6)、roughness .35 帶反光；牆腳 30% 段落放 4 根發光冰晶（六角錐柱 InstancedMesh，脈動自發光）；最多 4 盞冷藍點光；飄落冰屑 420 顆；半球／環境光 ×.55、方向光 ×.6；霧色深藍。
- 水道（sewer）：×.74 偏綠、水氣浮塵（慢）、光 ×.8、霧色暗綠。

## v294（守護者王座間：layer_dgin2.js 末段）
- 王座間（rooms role=="boss"）加主題色旋轉符文法陣（`skMagicTex(col)` 兩層反向旋轉、加法、半徑＝房間短邊 ×.36）、法陣中心往上的主題色點光（脈動）、四角石火盆＋主題色火焰 Sprite（閃動）。主題色 `DGB_C`：水道青綠、熔岩橘、古墓冰藍。火盆沒有碰撞。

## v295–v296（橫向對戰實景背景修正）
- v295：v287 開戰後為了換背景多呼叫一次 `draw()`，會讓 layer_sv3d 的 3D 模型初始化被打斷 → 大世界開戰時雙方寶可夢都看不見（v287–v294 線上版本受影響）。改成直接改 `.svS .b3d` 的 style，不重畫。
- v296：`svlYaw` 加射線檢查（城鎮 `TW.g`、45 m 內村落 `VG.L[].g`、`W3.bld`、`W3.lm3`；五條 ±.45 rad、16 m；Raycaster 要設 `camera`，否則遇到 Sprite 會丟例外）；實景背景時雙方腳下加接地陰影（CSS `.svS:has(.b3d[style*="data:image"]) .spr::after`）。

## v297（夜晚道具與夜戰）
- layer_svlive.js：w3Light 包裝依夜晚程度給 P3 道具材質（原本沒有自發光的）冷色微自發光 (.05,.065,.1)×nt、RK3 散石 (.035,.045,.07)×nt，夜晚灌木／斷柱不再是純黑剪影。
- 夜晚（OW.dk>.3）用實景背景開戰時 body 加 `svNt`：#sv3cv 與 2D 圖 brightness .72／saturate .82（!important，sv3d 會寫 inline style），寶可夢亮度跟背景一致。
- `svlShot` 鏡頭往下看的角度有下限（目標高度 ≥ 腳下 −1.4 m），下坡處不會整張拍地面。

## v298（劇情：演員與鏡頭不進建物）
- layer_svlive.js：
  - `svActOut()`（w3Frame 包裝，劇情中每幀）：演員落在房子範圍（`TW.box`，城鎮＋村落）內就推到最近的牆外 .45 m；遺跡石門（`RU[i]` 入口）7.8 m 內的演員推到 7.8 m 外（石門周圍的斷柱、倒下柱鼓沒有碰撞）。移動步驟是依時間內插，不會因被推而卡住。
  - `sxShot` 包裝兩層：①鏡頭在房子盒內或擺設圓（TW.col／VG.col／DGW.col）內 → 沿焦點方向往內找第一個不在裡面的位置（離焦點 >1.3 m），不行就抬高 2.5／4.5／7 m；②每 0.6 秒（或鏡頭目標改變時）從焦點往鏡頭打射線（城鎮 `TW.g`、40 m 內村落、`W3.lm3`、`W3.bld`、`DG.wg`；略過 Sprite／Points／加法／半透明），被擋就拉近到擋住處前 .35 m（最少 1.4 m），太近時再抬高 1.2 m。

## v299
- layer_svlive.js：劇情演出中依夜晚程度提高曝光（最多 ×1.38），雨夜劇情不再整片黑；用 `SVE` 記住基準值，不會因重複呼叫 w3Light 而累乘。

## v300（山上樹木成群、地城火盆碰撞）
- layer_svlive.js `mtFilt()`（flSync 包裝，讀回樹木立牌前）：高度 45 m 以上的樹依兩層值雜訊（26 m＋9 m）只留在林塊裡，越高越稀（70 m 以上門檻 .58），另保留 6% 零星樹；原本每層岩棚整排種滿，遠看像階梯蛋糕。只動實例，不改地形資料。
- layer_dgin2.js：`DGX.col` 地城擺設碰撞圓（每次 dgBuild 清空），王座間四座火盆半徑 .62；`dgBlocked` 包裝檢查。

## v301（崖壁上的懸空物修正）
- layer_worldplan.js `wpCrystals`：紫晶簇所在點坡度 >.75 就不放（原本插在垂直崖壁半空中），坡度越大埋越深。
- layer_terrain3d.js：坡度 >2.6 的近垂直崖壁、沙漠平頂山柱壁不放陡坡岩板；崖頂外懸岩板不放在沙漠／火山，並改成較厚（.55）、伸出較少（.7 格）、埋 .42（原本薄薄一片像木板插在平頂山邊緣）。

## v302
- 實景對戰背景：26 秒來回緩慢推近（CSS `svlKB`），並改回平滑縮放（.svS 繼承的 image-rendering:pixelated 會讓照片變鋸齒）。

## v303（小地圖水彩化、海上的訓練家）
- layer_svlive.js：右上小地圖在大地圖畫過一次之後（`MAPV.cv._pa`）改用水彩底圖（縮成 OWN² 快取 `MMW.cv`，owHud 包裝暫時替換 `OW.mm`），不另外花時間產生；舊像素圖塊只在還沒開過大地圖時出現。小地圖上不畫落在海上的物件（暫時把 `OW.E` 換成過濾後的陣列，呼叫完換回）。
- `svDry()`：每次 `OW.E=owEnts()` 產生後一次，把落在海上（tile 3／4）的訓練家／物件移到 14 格內最近可走陸地（1272 個中約 145 個；位置不存檔，存檔不受影響）。

## v304（局部小地圖）
- layer_svlive.js：owHud 最外層包裝，水彩底圖可用時在小地圖框（248,8,96）上重畫以玩家為中心的局部地圖：半徑 75 m、北方朝上、鏡頭方向扇形、`mapPOI()` 附近標記（每 2 秒更新）、追蹤目標（`sxTarget` 若存在）超出範圍時貼邊、金色外框＋N。原本整島縮圖上的其他標記會被蓋掉。還沒開過大地圖時維持舊小地圖（避免另外花 1–2 秒產生底圖造成卡頓）。
- v305：小地圖顯示主線追蹤目標（`sxTarget()`＝`sxAt(sxGoal().at)`，每秒算一次），超出範圍時貼在邊緣。
- v306：水彩地圖底圖（約 1 秒）改在玩家停在靜態畫面時預先產生（☰ 選單打開、箱子／商店／圖鑑等頁面），小地圖不必等打開大地圖才換成局部地圖。
- v307：layer_town2.js 建材透視（TWX）平常遊玩也啟用：鏡頭→主角胸口連線半徑 .85 m 內的路燈、攤位、牆角網點淡出（劇情時仍是 1.5 m、焦點＝劇情鏡頭目標）。

## v308
- layer_world3d.js 地形積雪：125–190 m 以上積雪允許的坡度隨高度放寬（門檻 +.3、雜訊抖動加大），高山上半段整片積雪，不再只有一層層平台是白色橫線。只改 shader，不改世界資料。
- v309：layer_interior.js 室內鏡頭：主角→鏡頭方向打射線（場景中不透明、非蒙皮的網格，進房時收集一次；每 3 幀量一次），被岩塊／書櫃／柱子擋住就拉近到擋住處前 .25 m（最少 .9 m）。洞穴裡鏡頭不再卡進大石頭。
- v310：dwPatch 隱藏也用在平常遊玩：鏡頭→主角線段（半徑 .6 m＋實例尺寸×.55、只到線段 72% 處，主角腳下的岩石不會消失）上的 3D 道具與山體散石整個隱藏。新 uniform `DWK`（線段終點比例：劇情／對戰拍攝 1、平常 .72）。

## v311（對戰 3D 模型被舞台蓋住的根本原因、地城實景背景）
- **重要修正**：橫拿／全螢幕對戰時 `.svW.full`（`.svw.full`）z-index 80，而 layer_sv3d 的 3D 寶可夢畫布 `#sv3cv` 是 z 45 → 畫布整個被舞台背景蓋住，雙方寶可夢都看不見（v295 以為是重畫造成；dgBattle 在 start 後也會呼叫 draw()，地城對戰一直有這個問題）。layer_svlive.js 每 200ms 依 `.svw.full` 是否存在把畫布 z-index 設成舞台 +1（否則 45）。
- 地城內開戰：`svlShotScene(DG.R,DG.sc,DG.cam)` 用地城自己的 renderer／當下鏡頭拍一張（隱藏蒙皮角色、名牌），當作對戰背景（不再出現草原生態區圖）。
- v312：紫晶谷地面（圖塊 9，原 #7a4fb0 飽和塑膠紫）在 w3TileCol 包裝裡往淡紫灰 (132,126,140) 混 80%，晶簇本身的紫色更突出。
- v313：紫晶谷村落屋瓦色降飽和（[.46,.42,.56]／[.4,.38,.5]，原本深紫偏藍）。
- v314：layer_flora.js 雪松積雪色降亮、比例 .9→.72（原本樹頂葉片像一片片白紙三角形）。
- v315：對戰實景拍攝時也隱藏劇情演員（SXR.act 的群組，含影化看板與光暈；原本背景裡會多一隻漂浮的對手）；劇情鏡頭若落在非焦點演員身體範圍內（半徑 .55+身高×.12）就推到外面，雙人鏡頭不再卡在某人肩膀裡。
- v316：svlShot 拍攝時暫時關掉景深／泛光後製（DIR.dof／DIR.bloom；後製緩衝是依螢幕大小建立的，改成 1024×640 拍攝時劇情中偶爾出現一塊灰色方塊）。
- v317：夜晚 3D 道具自發光減半（.026,.034,.052），灌木不再在夜裡發灰藍光。

## v318（載入量減半、主角臉部）
- **角色模型 Draco 壓縮**：`chars/*.glb`（25 個）用 gltf-transform `resample`＋`draco --method edgebreaker` 重新輸出，146 MB → 79 MB（num12 6.7→3.5 MB、npcboy／npcgirl 4.4→2.5 MB）。Draco 解碼後仍是 Float32 綁定姿勢座標，n12SwayAttr／IK 等直接讀 attribute 的程式不受影響。工具：/tmp/gt（npm @gltf-transform/cli）、`sharpen.mjs`／`settex.mjs`（換底色貼圖並保留 Draco）。
- layer_svlive.js `gltfDracoPatch()`：GLTFLoader.js 一載入就換成子類別，`load()` 時自動掛共用 DRACOLoader（gstatic 1.5.6）；若 DRACOLoader.js 還沒載完就等它（num12 預載在 GLTFLoader 出現的第一時間就開始）。用 Node.prototype.appendChild 掛勾 script 的 load 事件。
- 不在開遊戲時載入：彩色特效圖集 fx2／fx3（解碼約 80 MB，改成第一次進戰鬥類畫面或 150 秒後）、像素精靈圖表（layer_pix 的 3 秒預載移除）。實測開遊戲下載量 27.4 MB → 15.8 MB。
- 主角臉部：num12 底色貼圖的皮膚區域（膚色遮罩擴張 25 px）局部銳化＋加深暗線（眼睛、眉毛），不提高亮度；shader 皮膚色調稍微壓暗偏暖（原本被陽光洗成一片白）。描邊依鏡頭距離變細（1 m 內 .4 倍，`N12OL`），劇情時 NPC 描邊 ×.7（`N12OLK`）。
- 注意：num12 的臉部貼圖是 AI 生成的原始 4K 貼圖就很模糊（眼睛是一團、沒有嘴），瀏海也蓋住大半張臉；要真正清楚需要新的模型／臉部貼圖。

## v319（大世界點光源集中）
- 原本大世界場景一直有 9 盞點光（9 個隱藏洞穴洞口，各 distance 7），每個受光材質的每個像素都要算 9 盞 → 手機 GPU 負擔很重。layer_svlive.js `plmStep()`（每 0.5 秒）：W3.sc 裡除了自己的 2 盞共用點光（`userData.plm`）以外的 PointLight 都從場景移除、記在 `PLM.L`（位置、原物件），共用點光移到離玩家最近（45 m 內）的兩個光源並複製顏色／亮度／距離。燈數固定為 2，之後新加入的點光（事件等）也會被收編，不會反覆觸發整批著色器重編。需要留在場景的點光設 `userData.plmKeep=1`。
- 已知：開遊戲時 W3.R.info.programs 約 200–250 個（大量 onBeforeCompile 變體＋光源數變動），首次載入的著色器編譯是開場卡頓的主因之一（swiftshader 量到約 4 秒）。

## v320（主角五官貼花：取自 picture3d 設定圖）
- `chars/num12_face.webp`（664×560 RGBA）：從使用者的 `pokeatomic/picture3d/num12.png` 正面圖切出臉（x 326–409、y 72–142），臉部膚色區塊每列左右範圍＋眼睛帶當遮罩、瀏海（暗色、眼睛橢圓以外）換成平均膚色、眼睛（中心 (346.5,97.5)／(385.5,95.5)）提高對比，放大 8 倍＋銳化。產生腳本寫在 CLAUDE.md 這段的對話紀錄裡（Python／PIL／scipy）；重做時注意設定圖眼睛位置。
- layer_num12.js：材質頂點著色器傳出綁定姿勢座標／法線（`vBP`／`vBN`，在蒙皮之前），片段著色器在臉部矩形 `N12F.uFR`=(x −.1046～.1071, y 1.6098～1.7253)、正面（vBN.z>.12）、深度 .02<z<.139（排除更前面的瀏海幾何）處把貼花混進底色（alpha×法線淡出）。模型臉部可見範圍只有 y 1.62–1.70（瀏海蓋到 1.70），所以垂直方向比設定圖壓縮（眼睛對到 1.684、下巴 1.618）。貼圖載入完才開（`uFOn`）。
- 檢查腳本：/tmp/face3.py（主角面向鏡頭、頭骨正前方 .55 m 近拍）。
- v321：貼花眼睛對齊模型原本眼睛的位置（左眼綁定座標 (−.056,1.696)），uFR=(−.1127,.1172,1.6078,1.782)；貼圖上方多 15 列膚色（遮住額頭上原本模糊的眼睛記號），上半部只覆蓋底色亮度（線性）>.1–.2 的地方（瀏海保留）。主角頭部待機時微抬下巴（Head rotateX `N12CH.v`=−.13，空中／攀爬／游泳不套用），臉比較不會被瀏海蓋住。
- v322：劇情雙人鏡頭離兩人中點至少 2.6 m（原本最近 1.1 m，兩人身體塞滿畫面）；進大世界前 25 秒每幀收編點光（減少先用 9 盞燈編譯再重編）。

## v323（臉部：改回模型原本的五官＋皮膚不再過曝）
- 用正交無光照算繪檢查（/tmp/fg/ortho.py）才發現 num12 模型本身的眼睛、嘴巴其實清楚，「看不清臉」主要是遊戲裡皮膚被陽光／卡通最亮色階洗成一片白。v320–321 的設定圖貼花比例比模型原本的臉差，預設關閉（`N12F.use=0`，程式與 chars/num12_face.webp 保留）。
- layer_num12.js 與 layer_chars3d.js（所有 NPC／劇情角色）：底色判斷為皮膚（`nSk`）的像素，最後輸出光照做柔性壓縮（o×.86/(1+.3o)）、邊緣光 ×.3，皮膚有明暗層次，眼睛眉毛嘴巴的線條對比變清楚。
- 注意：NPC 的皮膚判斷門檻是線性色值（貼圖 sRGB 解碼後）。
- v324：其餘 22 個角色（npcboy／npcgirl／num1–21）的底色貼圖也做皮膚區局部銳化＋加深五官暗線（/tmp/fg/sharp.py＋/tmp/gt/gettex.mjs、settex.mjs，保留 Draco）。

## v325（寶可夢大小＋方向／姿勢）layer_pkdir.js（build.sh 最後）
- 大小：PKH＝圖鑑身高（PokeAPI pokemon.csv，#1–1025 公寸）。pkTH(id,king)＝1.15×√公尺，夾 .5–4.2；傳說 ≥2.1；擬王 ×2.2 上限 8。野生 root.scale＝T/A.h0（A.h 改成 T 給名牌用）、夥伴上限 2.8（極巨化 ×2）、橫向對戰 pkBF＝(T/1.45)^.75 夾 .55–1.22（只縮模型，鏡頭仍以 1.6 取景）。
- 姿勢（最大的問題）：舊 d3Upright「選 高/寬 比較大的姿勢」會選到綁定姿勢 → 妙蛙草／妙蛙花／臭臭泥／魔牆人偶／蛇紋熊／直立猿…躺平或背朝上、超夢以外很多看起來「方向不對」。新規則：預設檔案姿勢，只有檔案姿勢是細長棍（>2.6 且綁定 <1.8）或扁平（<.3 且綁定 >.5）才換。全部 968 個模型（/tmp/p3d/models/opt/regular，從 raw.githubusercontent.com 下載）逐一正面算繪目視（/tmp/fa/frrun.py、frmode.py：MODE 0 檔案／1 綁定／2 新規則）。
- 例外表：PKPOSE（強制 0 檔案／1 綁定）、PKYF（載入先轉 Y）、PKROT（[rx,rz]，蛇蟲類直立棍放倒：13/23/24/336/350/603；皮卡丘 25＝綁定＋rz π＋ry π 才是正立正面）。g.scene.userData.pkId 由 d3Model 包裝寫入，d3Fit 包裝在 fit 前套旋轉。
- 朝向：野生在原野戰鬥（O3.fb）時看著夥伴；夥伴停下時轉向主角（3 m 外）或戰鬥對手，走動時朝移動方向。
- 剩下已知：914 模型本身有一串點狀骨架（壞檔）、973/975 看不到網格。

## v326（卡頓／當機）
- 實測（swiftshader，大世界）：每幀主畫面約 160–190 萬面＋陰影約 130 萬面、350 次繪製＋陰影 150 次；最大宗是樹（950 面×1000–1500 棵）與岩石／灌木（540 面×700–1100），全部 frustumCulled=false。JS 每幀很輕（45 秒走動 JS 只佔約 2 秒），瓶頸在 GPU。
- `layer_ilod.js`：每面 ≥200、實例 ≥32 的 InstancedMesh（不含自訂實例屬性）→ 原網格移到圖層 3（主鏡頭與陰影都不畫），建「近」（原幾何＋陰影，`ILD.near` 42 m／手機 32 m 內且在放寬視錐內，或 22 m 內）與「遠」（`ildSimplify` 頂點聚類減面，約 1/4–1/6，不投影、只畫視錐內）兩個代理；每 0.25 秒／鏡頭移動 4 m 或轉向時重新分配，原網格 instanceMatrix.version 或 count 改變也會重分配。實測每幀三角形約減半（5.0–6.7M/2 幀 → 2.2–3.0M/2 幀）。`ILD.on=0` 可關閉對照。
- `layer_mem.js`：
  - 特效上色畫布快取 `VX.C` 原本永不釋放（18 屬性一輪約 330 MB → iPhone 畫布記憶體上限 → 分頁崩潰）；超過上限（手機 80 MB／電腦 200 MB）時移除 15 秒未用的最舊項目。**不要把畫布寬高設 0**（還在畫面上的特效 clone 會上傳空圖變黑方塊）。
  - layer_vfx.js `tex()`：clone 貼圖後把共用來源的 version 還原（Texture.copy 會 needsUpdate → 每個特效實例都重新上傳整張零件圖到 GPU，出招時卡）。
  - 寶可夢模型快取 `D3MC` 上限（手機 30／電腦 80 種），3 分鐘未被要求的最舊模型 dispose 網格與貼圖後移出（仍在用的會由 three 重新上傳）。
  - 手機（W3LO）第一次開遊戲預設自動畫質第 1 級（無泛光／光束後製，解析度 ×0.8），順暢時自動升回（localStorage `pfq2` 標記只做一次）。
- 未解決：開場著色器編譯（約 250 個程式，r147 無平行編譯）。

## v327（NPC 清晰度、手機解析度）
- `chars/npcboy.glb`／`npcgirl.glb`：底色貼圖原本 1024² 且壓到 72–79 KB webp（主角 2048²／381 KB）→ 從使用者原始 FBX（`pokeatomic/output/npc*.fbx` 內嵌 4096² 底色＋法線，用 PNG／JPEG 簽名掃描取出，`/tmp/npct`）重新縮成 2048²（Lanczos）＋皮膚銳化（/tmp/fg/sharp.py）＋全圖 unsharp（r2.2 90%、r6 25%），webp q90；法線 2048² q85（/tmp/gt/settex2.mjs BASE NRM 換兩張並保留 Draco）。每個 GLB 約 2.5 → 3.2–3.4 MB。
- layer_chars3d.js crToon：底色貼圖 anisotropy 8、法線 4；非皮膚部分也做輕微亮部壓縮（o×.97/(1+.14o)），白衣服不再洗白成一片。
- layer_mem.js：v326 的手機預設「畫質第 1 級」會把解析度降到 ×0.8（人物變糊）→ 改回第 0 級原解析度（`pfq3` 標記，只修正一次），改成泛光／光束後製在手機上要實測連續兩次 ≥50 fps（`MBL.ok`）才開（包裝 `dirBloomOk`）。

## v328（著色器背景平行編譯：layer_shc.js，build.sh 最後）
- three r147 新材質第一次畫時編譯後立刻同步查詢，200 多個程式串行等待（進大世界單一卡頓 3.6–4.8 秒）。W3.R：`debug.checkShaderErrors=false`；w3Frame 包裝每 0.4 秒 `R.compile(W3.sc,W3.cam)` 一次送出所有未編譯材質；有 `KHR_parallel_shader_compile` 時查 `COMPLETION_STATUS_KHR`（已完成的存 WeakSet），有未完成就讓 `W3.R.render` 略過主場景（畫面停在上一幀、邏輯照跑），最多連續 2.5 秒。`SHC.on=0` 關閉。
- 雲端 swiftshader 沒有這個擴充（只能驗證不會壞，看不到改善）；實機 Chrome／新版 Safari 有。注意 checkShaderErrors 關閉後，著色器寫錯不會在 console 印錯誤（除錯時設回 true）。

## v329（劇情鏡頭依演員身高、靜態 T 字寶可夢放下手臂）
- layer_shc.js 後半：`sxShot0` 包裝。寶可夢／看板演員（`A.pk`／`A.bb`，身高 `A.h` 或 `SXART[bb].h`）的近景：鏡頭高度 H×.9、目標 H×.72、距離 max(1.2,(d||1.75)×max(.75,H/1.7))+H×.45；過肩時前景演員是 >1.1 m 的寶可夢→鏡頭抬到 H×1.08+.25、後退 1.05+H×.55、側移 .5+H×.35，目標若是寶可夢則看 H×.75；雙人鏡頭最高者 >1.8 m 時後退＋抬高。導演自動過肩（`_auto`）遇到大型寶可夢聽者改雙人鏡頭（sxCam 包裝）。原本 1.7 m 人類取景 → 序章鎮守風速狗那段鏡頭卡在牠頭／鬃毛裡。
- layer_pkdir.js 末段 `PKARM`：968 個模型有 376 個是沒有骨架的靜態網格（Pokemon-3D-api 原檔，例：木守宮 252 只有 26 KB），其中 T 字姿勢的 26 隻（目視名單）在 d3Model 載入後、快取的原始場景上一次性變形：`pkArmInfo` 用 24 個高度帶的 97 百分位寬度找肩膀帶（最寬處、上下最多 2 帶）與軀幹半寬（往下 30% 內最窄），`pkArmDrop` 把軀幹外側（>.9 半寬）的手臂頂點繞肩點往下轉 1.2 rad（10% 身高內平滑過渡），法線同轉。耳朵／袖子與手臂同高的（511/513/514/515/516 花椰猴一族、237、307/308、391、538…）會被一起彎掉，不在名單內。驗證：/tmp/fa/frarm.py（MODE 0／1 前後對照）。

## v330（劇情鏡頭：避開坐騎／寶可夢身體、自動下坐騎、夜戲亮度）
- layer_shc.js：劇情寶可夢演員（`A.P.root`；v315 的推出只看 `A.g`，寶可夢演員根本沒被檢查）與 W3A（坐騎、夥伴）、25 m 內野生寶可夢，都用實際包圍盒（`shcRad`：`A._rad`／`A._hh`／`A._cy`，縮放改變才重量）把劇情鏡頭推到水平半徑 ×.95+.35 外。
- 劇情場景開始時（sxScene 包裝）若在騎乘 → `owDismount()`＋`O3.alt=0`（測試裡騎飛行坐騎到第九章地點，整段劇情鏡頭被坐騎佔滿）。
- layer_svlive.js：劇情鏡頭射線拉近也對地標（`LMK.g`）打；夜戲曝光加成 1+.55×夜＋.25×夜×雲量（原 .38×夜，雨夜幾乎全黑）。
- layer_story.js：劇情時樹木視線隱藏半徑 uDw 2.6→3.8（雪山大雪松樹冠擋滿畫面）。
- 測試：PRE 設第九章、AUTO=1 EVERY=5 story.py 跑到第十三章，無錯誤。仍待看：第九章開場夜戲背景黑、偶爾抬高後的俯視鏡頭。

## v331（野外即時戰鬥：layer_rtb.js，build.sh 最後）
- 使用者決定「野外怪獸改即時」：`rtbWeak(w)`＝一般野生（非影化 f.sh／色違 f.s／傳說 LG／擬王種／事件頭目 f.evb／機關 gm／訓練家 tr）且等級 ≤ 出戰夥伴（o3CM）−3 → fbStart 包裝暫時讓 `SV.on()` 回 false，走舊有即時野戰 `O3.fb`（layer_o3d／fb2／fb3／fb4 的招式、敵方 AI、預警、投射物、傷害、fbWin 獎勵全部沿用）。其他照舊橫向回合制。設定：🎥 鏡頭設定多一列「野外即時戰鬥」（`G.ow.cam.rtb`，0＝關；`G.ow.rtb===0` 也視為關）。
- 舊 2D 畫布介面在 3D 世界裡又小又和地圖資訊疊在一起 → o3Hud 呼叫時暫時把 `O3.fb`／`O3.tg` 設 null（不畫舊敵方框、招式列、鎖定框），fbDraw 呼叫時暫時清空 `b.tl`（2D 預警圈）與 `b.fl`（2D 數字，先轉成 DOM `.rtbN`）。新 DOM `#rtbUi`：敵方名牌＋屬性徽章＋血條（跟著頭頂投影、平滑）、血量 <35% 顯示可收服提示、左下夥伴卡（m3 頭像、血條）、2×2 招式鈕（屬性色、威力、冷卻扇形；窄螢幕 <560 px 縮小並靠右下）、勝利字卡。數字鍵 1–4 出招。戰鬥中隱藏「跳」✋、淡化任務追蹤。
- 3D：預警圈 `rtbRings`（PlaneGeometry 貼地形高度、ShaderMaterial 紅邊＋由內往外填滿）、命中 `vxImpact`（exE 世界特效；敵方打我方縮小、無招牌）、夥伴出招動作依 fbStyle → mvPlay（beam→charge、strike→leap、spin→spin、slash→swipeR、melee→dash、bomb→stomp、其他 cast）、受擊 recoil。
- **重要**：layer_eco 的 `ecoStep` 會接管所有野生寶可夢的移動，原本會蓋掉 fbPre 的戰鬥 AI、甚至跑出 22 m 讓戰鬥莫名結束 → O3.fb 期間 ecoStep 不執行。
- 測試：/tmp/pks.py（整頁截圖版 zone）、/tmp/pksm.py（390×844 手機直拿）、/tmp/fbt2.js（生成 Lv22 耿鬼後 fbStart、定時出招）、/tmp/fbt4.js（直接打到 1 血測勝利）。

## v332（序章影化鎮守風速狗必勝）
- 使用者：「初始那隻風速狗要設定成皮卡丘一定能打倒」。layer_rtb.js 末尾包 sxBattle：單一敵人 59 且 shadow 的那場（story_data 第 87 行）改成 foes [[59,−3,1.0]]（隊伍平均 −3 級、最低 5；原本 +2、血量 ×2.2），並開 `SXSAFE.on`；包 hit1：這場敵方打我方的傷害 ×0.45，我方血量不低於 25%（不會輸）。只影響這一場。
- 測試 /tmp/arc90.py（Lv5 皮卡丘、固定用第一招）：兩次都打倒，皮卡丘剩 12–18/48 HP、升到 Lv7。

## v333（即時野戰收尾）
- 被打的那隻不再畫舊 2D「LvXX」（o3Obj k==6 跳過 O3.fb.w）；戰鬥中右側選單 #exUi 收起；o3Throw 包裝：戰鬥中預設瞄準點固定在對手（O3.tg=O3.fb.w）。
- 驗證 /tmp/fbt5.js：即時戰鬥中把對手打到 8% 後丟高級球 → 收服成功（隊伍＋1），戰鬥自動結束、介面收起。swiftshader 幀率低，丟球搖晃動畫要 ~40 秒才跑完，實機正常。

## v334（劇情呈現：layer_cine.js，build.sh 最後）
- 全螢幕電影畫面：劇情演出中 body.sxFull → `#wc`（2D 畫布）與 `#w3cv` position:fixed 撐滿視窗（桌機原本被 body max-width 720 限制成中間一條、手機直拿下方被 dock 吃掉 150 px）；dock／訊息列隱藏。`G.ow.cam.sxfull===0` 可關。
- 說話者一定入鏡：sxSay 包裝（劇本沒寫 cam 的台詞）用目標構圖算說話者頭部投影（`cineScore`：在畫面內、身高投影 ≥ 直拿 20%／橫拿 27%、`sxRayK` 沒擋、樹冠圓柱 `cineTreeHit` 沒擋）＜.7 → 依序試聽者過肩（左右）、近景（左右、d 2.6／1.3）挑最好的硬切。小孩不用過肩。
- 過肩鏡頭（人對人）重新構圖：前景退後 1.55 m＋側移 .8、說話者偏另一側三分線。
- 聽者反應：所有人形演員頭部轉向說話者（±.65 rad 平滑），說話者看 `st.to`。
- 角色打光：`CRIM.uCamK` 鏡頭方向柔光（view space 左上、半卡通分階，layer_chars3d／layer_num12 材質），演出中 .17＋夜晚 .2。
- 小孩：spawn k 為 kid／child（或 o.child）→ 0.68 倍，`A.hs`；`sxActH`／近景鏡頭高度跟著縮。
- 樹木：layer_flora 劇情時視線隱藏半徑 + 樹大小×.32（`vIS`）、片段離鏡頭 <2.6 m（平常 1.1）直接隱藏（`vWP`）；sxShot 包裝把在樹冠裡的鏡頭往焦點推出、離地 <1.25 m 抬高（草叢／蕨類）。注意 ILD 遠景代理共用材質，但劇情鏡頭離玩家遠時樹可能是代理，評分改用 FLR.mesh 實例算樹冠遮擋。
- 景深減弱（close/over 10→6.5、two 7→4.5、其他 3.5→2.2）；描邊依鏡頭距離變細（`olD`，3.2 m 內最細 .22，cache key crod）。

## v335（劇情鏡頭長焦）
- layer_cine.js：劇情近景／過肩時投影收窄 ×1.28（雙人 ×1.12，`CZM`，W3.R.render 包裝只改這一幀 projectionMatrix e[0]/e[5]，畫完還原；對戰背景拍攝 SVL.shoot 時不套用），同時鏡頭往後退 ×1.14（雙人 ×1.08）→ 背景壓縮、臉和身體不再廣角變形。直拿手機的近景側移減半、距離 ×.88。

## v336（演員站位、舞台清場、眨眼與說話嘴型、字幕不壓人）
- `layer_stage.js`＋`layer_stage_data.js`（STGG 道具格圖，0.5 m 一格，`python3 tests/stage_bake.py` 重烤 → /tmp/stage_grid.json；廢墟／村莊網格位置有改才需要）：全部 72 場戲 326 個站位掃描，185 個有問題（卡道具、陡坡、樹冠裡、重疊）→ `stgFix` 在 sxSpawn／place／move／場景開頭主角位置自動挑 4.5 m 內最好的點，剩約 20 個（多為輕微斜坡，森林由清場處理）。地點名稱 `sxAt` 不變，只有人移動。`STAGE.on=0` 關閉。
- `stgClear`：演出中把貼著演員、以及近景鏡頭到人之間的 W3.sc 直屬 InstancedMesh 實例（樹／岩石／灌木）矩陣縮 0，演完還原（ILD 代理看 version 自動跟上）。
- `layer_face.js`：模型沒有 blend shape → 著色器在綁定姿勢座標畫眼皮／睫毛線與嘴。`FACE` 每個模型的眼、嘴位置由正面正交圖人工量測，臉面 z 二次擬合（避免畫到瀏海；每眼第 4 個值是 z 容許）。每個 crInst 有自己的材質 clone（同一支程式 key+"fc"）。說話＝字幕正在增加且不是標點，或語音播放中；內心話不動嘴。除錯：`FCL.fx`／`FCL.fy` 強制閉眼／張嘴。
- `layer_cine.js`：黑邊 10.5→6vh、字幕框變矮；對話時投影上移（`CZM.y`，cineLift）讓人不被字幕壓住；直拿雙人鏡頭轉斜側並退到裝得下；評分加「背對鏡頭」「被其他演員擋住」；`cinePick` 多了繞說話者一圈的自由機位，並在台詞開始 0.7 秒後重查一次；高牆包住的場景（火山口）天光補亮。
- 修正：演出進行中路邊訓練家／野生會闖入開戰 → layer_stage 末尾包 start，演出中只放行 sxBattle。

## v337（表情：layer_face.js 後半）
- 12 種表情（f j J s t T w a d k p b，見 `FCE`）。981 句台詞人工逐句標記，存成 `FCT`（雜湊＝fcHash(說話者+台詞)）；**改台詞後該句會變回無表情**，可在步驟直接寫 `emo:"s"` 覆蓋。新章節請順手標 emo。
- 做法：著色器用 vFP 與 vUv 的螢幕導數解雅可比，把「臉面公尺位移」換成貼圖位移（fcMap）→ 眉毛上下／傾斜、眼睛放大、嘴角上揚／下垂都是拉動原貼圖；笑眼、眼皮、淚痕、臉紅是疊畫。
- 講完後表情淡到六成停 3.5 秒；旁人感染（難過→輕微難過、笑→微笑，反派除外）。情緒重的台詞（t T b J a p w）沒寫鏡頭時隔句給近景。頭骨低頭／仰頭 `FCH`。
- 除錯：`FCL.em="J"` 強制表情；單人圖 /tmp/fg/fe.py 的做法（crInst＋自己的 renderer）。
- 修正（layer_cine 末段）：`W3.cam.fov/aspect` 以前永遠是 50/1（w3Frame 直接寫矩陣），構圖評分、直拿判斷、ILD 視錐都用錯值 → 每幀由矩陣反推回寫（橫 16:9 約 61°、直拿約 102°）。
- 臉部特寫 `_tight`（d 1.05、長焦 橫 2.05／直 2.35）：t T b J a p w 的台詞觸發，至少隔一句。直拿近景 1.75、過肩 1.42。
- 頭部轉向：兩套疊加最多 83° → `cineHeadYaw` 合計上限 ±.6，近景主角臉偏向鏡頭（30/70，±.45），主角 num12 同樣處理。

## v338（流暢度＋情緒肢體＋寶可夢說話鏡頭）
- `layer_shc.js`：背景編譯 `R.compile` 原本每 0.4 秒固定跑全場景（1,800 多個物件重算程式鍵，雲端量 3.6 ms、手機更久＝規律小頓挫）→ `shcNew()`（0.2 ms）確認有新物件／換材質／燈光變化才跑。注意：半透明雙面材質 r147 每次畫 version 會 +2，不可拿來判斷。
- `layer_ilod.js`：視錐直接用真投影矩陣，左右 +13°、上下 +8°（原 fov×1.45 在直拿會到 148°）。
- `layer_smooth.js`：平均幀 >21 ms 時陰影兩幀更新一次（<17.5 ms 恢復；鏡頭跳動當幀更新）。`SMO.on=0` 關閉。
- `layer_gest.js`：兩骨 IK 手勢（擦淚、摀嘴、扶胸、托下巴、抱臂、摸後頸、握拳），依台詞情緒＋雜湊挑選，兩次至少隔 4.5 秒，該句有 anim 就不做，手構不到（gsReach）就不做。姿勢表 `GST.P`；單位＝頭骨到髖骨距離 ×2.6。除錯 `GST.fw=1`。
- `cineAlias`：心聲（heart）說話者 → 場上最大的非夥伴寶可夢，鏡頭才會拍牠。
- 本機版：使用者桌面 `Ryan-RPG`（含 `啟動遊戲.bat`＋`launcher.ps1`，不在 repo，列在 .git/info/exclude）。每次發佈後同步。

## v339（自由探索：layer_free.js，build.sh 最後）
- 使用者決定：劇情保留但不擋路，重心改放大世界探索。模式 `G.ow.fr.m`（0 跟著劇情／1 自由探索），第一次進大世界跳 `frAsk` 選擇卡，之後在探索手冊 `frUi()`（左上追蹤框、☰「探索」）切換。
- 自由探索：`sxTick0` 包裝，go／fight／scene／ruin 步驟要按 `#frGo`「✦ 開始這段劇情」或手冊按鈕（`FR.go===frKey()`）才會演，同章緊接的 scene 自動連演；`shdOn` 在沒有淨化之力時回 false；`sxHud` 改顯示地區探索度，`sxTarget` 改指足跡／寶箱。
- 內容（兩種模式都有）：寶箱 126 個（`frGen`，由地形決定，id＝地區×100＋序，四種品質，約半數有守衛）、10 隻地區頭目（`FRB`，20 小時重生）、地標初訪獎勵、稀有足跡（三處線索→`FRR` 每區 4 種）、每區探索度 30／60／100% 獎勵 `FRW`。
- 守衛／頭目是 `w.frx`：生態、owSpawn 清除、舊移動都不碰牠們，由 `frAI` 控制；開戰一律走 `frFight`（不耗體力）。勝負看 `FR.bt.won`（win 包裝）——**戰鬥用的敵人是複本、`B` 戰後不會清空，不可用 f.hp 或 B 判斷**。
- 飛行高度鈕 #altW 會避開左側追蹤框（layer_v162）。
- 測試：tests/story.py 已預設 `G.ow.fr={m:0,ask:1}`；探索流程 /tmp/fr.py。測試傳送會被「坐騎接住」變成飛行，要先 owDismount。
