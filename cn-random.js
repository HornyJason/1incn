/* 1injp 的种子随机数。MIT，见 LICENSE。 */
(function(G){
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function R(seed) {
    const r = mulberry32(seed);
    r.chance = (p) => r() < p;
    r.pick = (a) => a[Math.floor(r() * a.length)];
    r.int = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.norm = (m = 0, s = 1) => { let u = 0, v = 0; while (!u) u = r(); v = r(); return m + s * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    r.logn = (median, sigma) => median * Math.exp(r.norm(0, sigma));
    r.wpick = (items, wf) => {
      const ws = items.map(wf); const tot = ws.reduce((a, b) => a + b, 0);
      let x = r() * tot;
      for (let i = 0; i < items.length; i++) { x -= ws[i]; if (x <= 0) return items[i]; }
      return items[items.length - 1];
    };
    r.wobj = (o) => r.wpick(Object.keys(o), (k) => o[k]);
    return r;
  }
  G.LifeEngine={R};
})(typeof window!=='undefined'?window:globalThis);
