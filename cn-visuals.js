/* 像素人物沿用 satorunet/1injp app.js（MIT），增加中国校服配色。 */
(function(){
  const PX = { h: '#2b2017', H: '#6b4a2e', g: '#b9b4ab', s: '#f2c9a5', e: '#2b2017', m: '#b5443a', r: '#f19a8e', t: '#7fb3e0', w: '#ffffff', y: '#e8b94a', k: '#8a6a45', f: '#3a332b', z: '#c0392b' };
  // 小院、土路和树荫使用同一套像素色板；城里的街景由动画模块绘制。
  function villageLane({W,gr,r},seed=0){
    const roof=seed%2?'#8b827c':'#87746b';
    r(0,0,W,gr,'#e6eff1');
    r(0,gr-22,W,22,'#bfcb9e');
    for(let x=-16;x<W;x+=116){
      r(x+6,gr-34,28,20,'#d7c8ac');
      r(x+4,gr-36,32,4,roof);r(x+8,gr-39,24,3,roof);
      r(x+10,gr-29,7,6,'#90aaac');r(x+23,gr-24,6,10,'#897d68');
      r(x+44,gr-24,3,14,'#988369');
      r(x+38,gr-31,15,10,'#9baa79');r(x+41,gr-35,10,5,'#a9b88a');
      r(x+62,gr-40,29,26,'#ded9c7');r(x+60,gr-42,33,3,roof);
      for(const dx of [65,78])r(x+dx,gr-36,7,6,'#9cb2b3');
      r(x+65,gr-23,6,9,'#8f8679');r(x+78,gr-23,7,6,'#9cb2b3');
      r(x+88,gr-20,21,9,'#c8b79d');
    }
    r(0,gr-10,W,10,'#daceb7');
    for(let x=4;x<W;x+=17)r(x,gr-6+(x%3),3,1,'#bbaf9d');
  }
  function jobSetting(title=''){
    if(/农机|维修|工厂|质检|数控|机修|设备|电子样机|电子物料/.test(title))return 'factory';
    if(/种植|养殖|农业从业|果品分选/.test(title))return 'farm';
    if(/配送|寄递|快递|货运/.test(title))return 'truck';
    if(/餐饮|烘焙|厨师/.test(title))return 'kitchen';
    if(/商店|店员|门店/.test(title))return 'shop';
    return '';
  }
  function officeJob(job){
    if(!job||jobSetting(job.title))return false;
    return job.sector==='civil'||/工程师|职员|运营|专员|公务员|行政|财务|会计|文员|银行|软件|策划|项目经理|设计师/i.test(job.title||'');
  }
  function pixelChar(l, asGrid) {
    let hand = 5;
    const a = l.alive ? l.age : l.deathAge, F = l.sex === 'F', hap = l.stats.happy, ill = l.stats.health < 35;
    const G = 14, rows = []; let R = 0;
    const put = (y, x, c) => { if (x < 0 || x >= G) return; (rows[y] = rows[y] || Array(G).fill(null))[x] = c; };
    const hline = (y, x0, x1, c) => { for (let x = x0; x <= x1; x++) put(y, x, c); };
    // 体の寸法：[頭の高さ, 胴, 脚]
    const dims = a <= 1 ? null : a <= 5 ? [5, 3, 2] : a <= 11 ? [5, 4, 3] : a <= 17 ? [6, 5, 4] : a <= 74 ? [6, 6, 5] : a <= 84 ? [6, 5, 4] : [6, 5, 3];
    const st = l.edu.stage, working = !!l.job && !l.retired, suit = working && officeJob(l.job);
    const hair = a >= 70 ? 'g' : a >= 55 ? 'G' : (F && a >= 18 && a < 40) ? 'H' : 'h';
    const cx = 6; // 頭の左端（幅6）は x=4..9
    const bend = a >= 80 ? 1 : 0;
    if (!dims) {
      // 赤ちゃん：おくるみ
      hline(0, 5, 8, 'h'); hline(1, 4, 9, 's'); put(1, 5, 'h');
      hline(2, 4, 9, 's'); put(2, 5, 'e'); put(2, 8, 'e'); hline(3, 4, 9, 's'); hline(3, 6, 7, hap >= 50 ? 'm' : 's'); if (hap >= 50) { put(3, 4, 'r'); put(3, 9, 'r'); }
      hline(4, 3, 10, 'w'); hline(5, 3, 10, 'Y'); hline(6, 3, 10, 'Y'); hline(7, 4, 9, 'w'); R = 8;
    } else {
      const [hh, th, lh] = dims, x0 = 4 + bend, x1 = 9 + bend;
      // 髪
      const hc = (y, x) => hair === 'G' ? ((x + y) % 2 ? 'h' : 'g') : hair;
      for (let x = x0 + 1; x <= x1 - 1; x++) put(0, x, hc(0, x));
      for (let x = x0; x <= x1; x++) put(1, x, hc(1, x));
      // 顔
      for (let y = 2; y < 1 + hh; y++) for (let x = x0; x <= x1; x++) put(y, x, 's');
      if (F && a >= 3) for (let y = 1; y < hh + (a >= 12 ? 2 : 1); y++) { put(y, x0 - 1, hc(y, x0 - 1)); put(y, x1 + 1, hc(y, x1 + 1)); }
      else { put(2, x0, hc(2, x0)); put(2, x1, hc(2, x1)); }
      const ey = 3 + (hh >= 6 ? 0 : 0);
      put(ey, x0 + 1, 'e'); put(ey, x1 - 1, 'e');
      if (a >= 45 && l.stats.know >= 60) { put(ey, x0, 'f'); put(ey, x1, 'f'); hline(ey, x0 + 2, x1 - 2, 'f'); }
      const my = ey + 2;
      if (hap >= 60) { hline(my, x0 + 2, x1 - 2, 'm'); put(my - 1, x0 + 1, 'm'); put(my - 1, x1 - 1, 'm'); put(ey + 1, x0, 'r'); put(ey + 1, x1, 'r'); }
      else if (hap >= 35) hline(my, x0 + 2, x1 - 2, 'm');
      else { put(my, x0 + 2, 'm'); put(my, x1 - 2, 'm'); put(my - 1, x0 + 3, 'm'); put(my - 1, x1 - 3, 'm'); put(ey + 1, x0 + 1, 't'); }
      if (a >= 60) { put(ey + 1, x0 + 2, 'G2'); }
      let y = 1 + hh;
      // 服の色：段階ごと
      let top = F ? '#d9667a' : '#4f86c6', bot = '#3d4b6a', collar = null, extra = null;
      if (a <= 5) { top = F ? '#f3a6b8' : '#8ec3e6'; bot = top; if(a>=3)extra='smock'; }
      else if (a <= 11) { top = F ? '#e7889b' : '#e2b552'; bot = '#3d4b6a'; extra = 'backpack'; }
      else if (a <= 17 && st !== 'work') { top = '#f0f4fa'; bot = '#3c67a2'; collar = null; }
      else if (a <= 27 && !['work', 'baby', 'elem', 'jhs', 'hs'].includes(st)) { top = F ? '#c9a27a' : '#7a9a6a'; bot = '#3b4f7a'; }
      else if (suit) { top = F ? '#3d4250' : '#2f3542'; bot = top; collar = 'tie'; }
      else if (working) { top = F ? '#c5705b' : '#5d7d9a'; bot = '#4a4a4a'; }
      else if (a >= 65) { top = F ? '#b98fb0' : '#8b7a5a'; bot = '#5a5248'; extra = 'cardigan'; }
      if (l.tint && !collar) top = l.tint;
      const O = l.outfit; // 場面ごとの服装（喪服・エプロン・振袖など）
      if (O) { if (O.top) top = O.top; if (O.bot) bot = O.bot; if ('collar' in O) collar = O.collar; if ('extra' in O) extra = O.extra; if (O.bare) top = PX.s; }
      if (ill) top = '#cfd8dc';
      const tx0 = x0 - (a >= 18 ? 1 : 0), tx1 = x1 + (a >= 18 ? 1 : 0);
      for (let i = 0; i < th; i++, y++) {
        hline(y, tx0, tx1, top);
        put(y, tx0 - 1, i < th - 1 ? top : 's'); put(y, tx1 + 1, i < th - 1 ? top : 's'); // 腕と手
      }
      const ty = 1 + hh;
      if (collar === 'blacktie') { put(ty, cx, 'w'); put(ty, cx + 1 + bend, 'w'); for (let i = 1; i < th - 1; i++) put(ty + i, cx + (i % 2) + bend, 'f'); }
      if (collar === 'apron') { const ac = (O && O.apron) || (O ? '#4f9a6a' : '#f4f1ea'); for (let i = 1; i < th; i++) hline(ty + i, tx0 + 1, tx1 - 1, ac); put(ty, tx0 + 1, ac); put(ty, tx1 - 1, ac); }
      if (collar === 'kimono') { put(ty, cx, 'w'); put(ty, cx + 1, 'w'); put(ty + 1, cx + 1, 'w'); hline(ty + th - 2, tx0, tx1, F ? 'y' : 'f'); }
      if (collar === 'coat') { for (let i = 0; i < th; i++) put(ty + i, cx + (i ? 0 : 1), i ? '#c8ccd2' : 't'); }
      if (collar === 'tie') { put(ty, cx, 'w'); put(ty, cx + 1 + bend, 'w'); for (let i = 1; i < th - 1; i++) put(ty + i, cx + (i % 2) + bend, 'z'); }
      if (extra === 'backpack') { put(ty, tx0 - 1, 'z'); put(ty + 1, tx0 - 1, 'z'); put(ty, tx1 + 1, 'z'); put(ty + 1, tx1 + 1, 'z'); }
      if (extra === 'smock') { hline(ty, tx0, tx1, 'y'); }
      if (extra === 'cardigan') for (let i = 0; i < th; i++) put(ty + i, cx + bend, 'w');
      // 下半身：女子はスカート（学生・子ども）
      let skirt = F && a >= 3 && (a <= 17 || (suit && a < 40));
      if (O && 'skirt' in O) skirt = !!O.skirt && F;
      const dress = O?.dress;
      for (let i = 0; i < lh; i++, y++) {
        if (dress) { hline(y, tx0 - (i >= 1 ? 1 : 0), tx1 + (i >= 1 ? 1 : 0), bot); continue; }
        if (skirt && i < 2) { hline(y, tx0 - (i ? 1 : 0), tx1 + (i ? 1 : 0), bot); continue; }
        const lc = skirt ? 's' : bot;
        hline(y, cx - 1 + bend, cx + bend, lc); hline(y, cx + 2 + bend, cx + 3 + bend, lc);
      }
      hline(y, cx - 1 + bend, cx + bend, 'f'); hline(y, cx + 2 + bend, cx + 3 + bend, 'f'); y++;
      // 杖
      if (a >= 75) for (let i = ty + th - 1; i < y; i++) put(i, Math.min(G - 1, tx1 + 2), 'k');
      R = y; hand = ty + th - 1;
    }
    if (asGrid) return { rows, R, G, hand };
    const P = 2.5, col = (c) => c === 'G' ? PX.g : c === 'G2' ? '#e0b896' : c === 'Y' ? '#f6e3a8' : PX[c] || c;
    let out = '';
    for (let y = 0; y < R; y++) if (rows[y]) rows[y].forEach((c, x) => { if (c) out += `<rect x="${x * P}" y="${y * P}" width="${P + 0.05}" height="${P + 0.05}" fill="${col(c)}"/>`; });
    return `<svg class="pxchar" viewBox="0 0 ${G * P} ${R * P}" width="${G * P}" height="${R * P}" shape-rendering="crispEdges" aria-hidden="true">${out}</svg>`;
  }


window.CN_PIXEL={pixelChar,PX,villageLane,jobSetting,officeJob};
})();
