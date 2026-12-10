/* Match Result image (winter scoreboard, 1376 wide, built on assets/ws artwork) drawn on a canvas, used for the Discord post.
   renderMatchResult(snapshot) -> Promise<HTMLCanvasElement>
   Uses the bundled fonts (Anton, Barlow Condensed). Remote logos are loaded with
   crossOrigin; if a host blocks that, a letter badge is drawn instead. */
(function () {
  const W = 1600, H = 900;
  const GOLD1 = "#ffe58a", GOLD2 = "#f0b92e", GOLD3 = "#b9801a", GOLD = "#f0b92e";
  const okUrl = (u) => typeof u === "string" && /^https?:\/\/\S+$/i.test(u);
  const okHex = (h) => /^#[0-9a-f]{6}$/i.test(h || "");
  const f2 = (x) => (+Number(x).toFixed(2)).toString();
  const pct2 = (x) => Number(x).toFixed(2) + "%";

  const loadImg = (u) => new Promise((res) => {
    const i = new Image();
    i.crossOrigin = "anonymous";
    i.onload = () => res(i);
    i.onerror = () => res(null);
    i.src = u;
  });

  function goldGrad(x, y0, y1) {
    const g = x.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, GOLD1); g.addColorStop(0.55, GOLD2); g.addColorStop(1, GOLD3);
    return g;
  }

  function fitFont(x, text, maxW, size, min, family, letter, weight) {
    let s = size;
    x.letterSpacing = (letter || 0) + "px";
    do { x.font = (weight ? weight + " " : "") + s + "px " + family; s--; } while (x.measureText(text).width > maxW && s > min);
    return s + 1;
  }

  function star(x, cx, cy, r, fill) {
    x.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
      x[i ? "lineTo" : "moveTo"](cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    x.closePath(); x.fillStyle = fill; x.fill();
  }

  function slab(x, x0, y0, w, h, cut, fill) {
    x.beginPath();
    x.moveTo(x0 + cut, y0); x.lineTo(x0 + w, y0); x.lineTo(x0 + w - cut, y0 + h); x.lineTo(x0, y0 + h);
    x.closePath(); x.fillStyle = fill; x.fill();
  }

  function trim(img) {
    try {
      const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      const k = c.getContext("2d"); k.drawImage(img, 0, 0);
      const d = k.getImageData(0, 0, w, h).data; let l = w, t = h, r = -1, b = -1;
      for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) if (d[(y * w + i) * 4 + 3] > 12) { if (i < l) l = i; if (i > r) r = i; if (y < t) t = y; if (y > b) b = y; }
      if (r < 0 || (l === 0 && t === 0 && r === w - 1 && b === h - 1)) return img;
      const o = document.createElement("canvas"); o.width = r - l + 1; o.height = b - t + 1;
      o.getContext("2d").drawImage(c, l, t, o.width, o.height, 0, 0, o.width, o.height);
      return o;
    } catch (e) { return img; }
  }

  async function renderMatchResult(p) {
    const WS = "assets/ws/";
    const COND = "'Barlow Condensed','Arial Narrow',Impact,sans-serif";
    await Promise.all([
      document.fonts.load("80px Anton"),
      document.fonts.load("700 30px 'Barlow Condensed'"),
      document.fonts.load("800 30px 'Barlow Condensed'")
    ]).catch(() => {});
    const n = Math.max(1, p.format || (p.A.rows || []).length || 5);
    const BH = { first: [113, 56], mid: [108, 53], last: [97, 51] };
    const kinds = []; for (let i = 0; i < n; i++) kinds.push(n === 1 ? "first" : i === 0 ? "first" : i === n - 1 ? "last" : "mid");
    const rowsH = kinds.reduce((a, k) => a + BH[k][0], 0), TOP = 276, BOT = 174;
    const W = 1376, H = TOP + rowsH + BOT;
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.textBaseline = "middle";

    const names = ["b_top", "b_first", "b_mid", "b_synth", "b_last", "b_bot", "star_on", "star_off", "clock", "winner"];
    const ext = (m) => m.startsWith("b_") ? ".jpg" : ".png";
    const A = {}; await Promise.all(names.map(async (m) => { A[m] = await loadImg(WS + m + ext(m)); }));
    if (!A.b_top || !A.b_bot) throw new Error("scoreboard artwork missing (assets/ws)");

    // ---- artwork bands
    x.drawImage(A.b_top, 0, 0);
    let y = TOP; const rowY = [];
    kinds.forEach((k, i) => {
      const img = k === "first" ? A.b_first : k === "last" ? A.b_last : (i === 1 ? A.b_mid : A.b_synth);
      if (img) x.drawImage(img, 0, y);
      rowY.push(y + BH[k][1]); y += BH[k][0];
    });
    const FY = y; x.drawImage(A.b_bot, 0, FY);

    // ---- helpers
    const grad = (y0, y1, stops) => { const g = x.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
    const GOLD = [[0, "#f3dda2"], [0.48, "#d3ae66"], [1, "#9a7030"]];
    function T(str, px, py, o) {
      str = String(str); x.save();
      x.font = o.font; x.letterSpacing = (o.ls || 0) + "px"; x.textAlign = "left";
      const w = x.measureText(str).width, mx = o.max && w > o.max ? o.max / w : 1, ww = w * mx;
      const left = o.align === "center" ? px - ww / 2 : o.align === "right" ? px - ww : px;
      x.translate(left, 0); x.scale(mx, 1);
      if (o.shadow) { x.shadowColor = o.shadow[0]; x.shadowOffsetX = o.shadow[1] || 0; x.shadowOffsetY = o.shadow[2] || 0; x.shadowBlur = o.shadow[3] || 0; }
      x.fillStyle = typeof o.fill === "function" ? o.fill() : o.fill; x.fillText(str, 0, py); x.restore();
    }
    const fmtMS = (s) => Math.floor(s / 60) + ":" + String(Math.round(s % 60)).padStart(2, "0");
    const SH = (x0, y0, w, h) => { x.beginPath(); x.moveTo(x0 + w / 2, y0); x.lineTo(x0 + w, y0 + h * .11); x.lineTo(x0 + w, y0 + h * .6); x.lineTo(x0 + w / 2, y0 + h); x.lineTo(x0, y0 + h * .6); x.lineTo(x0, y0 + h * .11); x.closePath(); };

    // ---- title subtitle
    const sub = [p.tournament, p.round].map((s) => (s || "").trim()).filter(Boolean).join("  \u2022  ").toUpperCase();
    if (sub) T(sub, 688, 110, { font: "700 23px " + COND, ls: 4, fill: "#f2e2b6", align: "center", max: 400, shadow: ["rgba(0,0,0,.65)", 0, 2, 2] });

    const X = {
      A: { pl: 84, st: 196, ck: 322, tm: 354, dsR: 545, win: 462, logo: 66, fs: 132, ftm: 272, fdR: 562, fsM: 52, ftM: 78, fdM: 205, pen: 70 },
      B: { pl: 830, st: 942, ck: 1068, tm: 1100, dsR: 1291, win: 802, logo: 1236, fs: 878, ftm: 1018, fdR: 1308, fsM: 50, ftM: 62, fdM: 188, pen: 816 }
    };
    for (const k of ["A", "B"]) {
      const t = p[k], xx = X[k], col = okHex(t.color) ? t.color : "#35d0ff", win = p.winner === k;
      // shield + logo
      SH(xx.logo, 150, 82, 100); x.fillStyle = grad(150, 250, [[0, "#f4e6b0"], [1, "#a98235"]]); x.fill();
      x.save(); SH(xx.logo + 4, 154, 74, 92); x.clip();
      const g = x.createLinearGradient(xx.logo, 154, xx.logo + 82, 246); g.addColorStop(0, col); g.addColorStop(1, "#000"); x.fillStyle = col; x.fillRect(xx.logo, 154, 82, 92);
      x.fillStyle = "rgba(255,255,255,.18)"; x.fillRect(xx.logo, 154, 82, 40); x.fillStyle = "rgba(0,0,0,.28)"; x.fillRect(xx.logo, 210, 82, 40);
      let img = okUrl(t.logo) ? await loadImg(t.logo) : null; if (img) img = trim(img);
      if (img) { const r = Math.min(62 / img.width, 62 / img.height), dw = img.width * r, dh = img.height * r; x.drawImage(img, xx.logo + 41 - dw / 2, 192 - dh / 2, dw, dh); }
      else T(((t.name || t.org || k).trim().charAt(0) || k).toUpperCase(), xx.logo + 41, 197, { font: "46px Anton", fill: "#fff", align: "center" });
      x.restore();
      // name / org
      const nm = (t.name || "Team " + k).toUpperCase();
      const nfill = () => grad(165, 230, GOLD);
      const full = k === "A" ? 410 : 420;
      const fitF = (mx) => { x.save(); x.letterSpacing = "2px"; let f = 60; for (; f > 38; f--) { x.font = f + "px Anton"; if (x.measureText(nm).width <= mx) break; } x.restore(); return f; };
      let nmax = win ? (k === "A" ? 288 : 292) : full, nfs = fitF(nmax), raise = false;
      if (win && nfs < 50) { raise = true; nmax = full; nfs = fitF(nmax); }
      const NF = nfs + "px Anton";
      if (k === "A") { T(nm, 165, 197, { font: NF, ls: 2, fill: nfill, max: nmax, shadow: ["#2d1d06", 0, 3, 0] }); if (t.org) T(String(t.org).toUpperCase(), 168, 150, { font: "700 17px " + COND, ls: 5, fill: "#c9d6e8", max: 280 }); }
      else { T(nm, 1225, 197, { font: NF, ls: 2, fill: nfill, max: nmax, align: "right", shadow: ["#2d1d06", 0, 3, 0] }); if (t.org) T(String(t.org).toUpperCase(), 1225, 150, { font: "700 17px " + COND, ls: 5, fill: "#c9d6e8", align: "right", max: 220 }); }
      if (win && A.winner) x.drawImage(A.winner, xx.win, raise ? 124 : 147, 122, 52);

      // rows
      (t.rows || []).slice(0, n).forEach((r, i) => {
        const cy = rowY[i];
        T((r.n || "").trim().toUpperCase() || "PLAYER " + (i + 1), xx.pl, cy, { font: "28px Anton", ls: .3, fill: "#172036", max: 105 });
        for (let s = 0; s < 3; s++) { const im = s < r.s ? A.star_on : A.star_off; if (im) x.drawImage(im, xx.st + s * 39, cy - 19.5, 39, 39); }
        if (A.clock) x.drawImage(A.clock, xx.ck, cy - 15, 30, 30);
        T(r.t > 0 ? fmtMS(r.t) : "--:--", xx.tm, cy, { font: "800 38px " + COND, ls: .5, fill: "#141c30" });
        T(f2(r.d) + "%", xx.dsR, cy, { font: "46px Anton", ls: .5, align: "right", fill: () => grad(cy - 23, cy + 23, [[0, "#ecd49a"], [0.5, "#c49f58"], [1, "#8e6a2c"]]), shadow: ["#3d2a0a", 0, 3, 0] });
      });

      // footer
      const fy = FY + 61;
      T(String(+Number(t.stars).toFixed(2)), xx.fs, fy, { font: "80px Anton", fill: () => grad(fy - 40, fy + 40, [[0, "#f0cf85"], [0.5, "#d5a343"], [1, "#9b6e1c"]]), max: xx.fsM, shadow: ["#3a2605", 0, 3, 0] });
      T("AVG", xx.ftm, FY + 32, { font: "700 17px " + COND, ls: 3.2, fill: "#cfc6bb", shadow: ["rgba(0,0,0,.7)", 0, 1, 1] });
      T("TIME", xx.ftm, FY + 50, { font: "700 17px " + COND, ls: 3.2, fill: "#cfc6bb", shadow: ["rgba(0,0,0,.7)", 0, 1, 1] });
      const ty = FY + 85;
      T(t.time > 0 ? fmtMS(Math.round(t.time)) : "--:--", xx.ftm, ty, { font: "800 40px " + COND, ls: 1, fill: () => grad(ty - 20, ty + 20, [[0, "#e9e4ee"], [1, "#aaa3b6"]]), max: xx.ftM, shadow: ["rgba(0,0,0,.6)", 0, 2, 0] });
      const dy = FY + 61;
      T(pct2(t.avg), xx.fdR, dy, win
        ? { font: "72px Anton", ls: 1, align: "right", max: xx.fdM, fill: () => grad(dy - 36, dy + 36, [[0, "#fffbd0"], [0.4, "#ffe66a"], [1, "#ffbf24"]]), shadow: ["rgba(255,214,70,.8)", 0, 3, 14] }
        : { font: "72px Anton", ls: 1, align: "right", max: xx.fdM, fill: () => grad(dy - 36, dy + 36, [[0, "#ecd5a0"], [0.55, "#c5a15d"], [1, "#8f6a2c"]]), shadow: ["#3a2605", 0, 3, 0] });
      if (t.pen) {
        x.fillStyle = "rgba(150,20,40,.78)"; x.fillRect(xx.pen, FY + 117, 490, 26); x.strokeStyle = "#ff6b7d"; x.lineWidth = 1; x.strokeRect(xx.pen + .5, FY + 117.5, 489, 25);
        const bits = [t.pen.s ? "\u2212" + f2(t.pen.s) + "\u2605" : "", t.pen.d ? "\u2212" + f2(t.pen.d) + "%" : ""].filter(Boolean).join(" ");
        T(("PENALTY " + bits + (t.pen.r ? " \u2022 " + t.pen.r : "")).toUpperCase(), xx.pen + 245, FY + 130, { font: "700 17px " + COND, ls: 3, fill: "#ffd5da", align: "center", max: 470 });
      }
    }
    // round + presented by
    const rl = (p.round || "").toString().trim();
    T((rl || "MATCH").toUpperCase(), 687, FY + 72, { font: "34px Anton", ls: 2, align: "center", max: 150, fill: () => grad(FY + 55, FY + 90, [[0, "#e2cc9b"], [1, "#a98b54"]]), shadow: ["#1d1305", 0, 2, 0] });
    if (p.organizer) T(("PRESENTED BY " + p.organizer).toUpperCase(), 686, FY + 138, { font: "700 20px " + COND, ls: 6, fill: "#d4e0ee", align: "center", max: 420, shadow: ["rgba(0,0,0,.85)", 0, 2, 3] });
    return c;
  }


  /* War Stats graphic (same layout as war-stats.html "Download PNG", 1920x1080) */
  const fmtT = (x) => Math.floor(x / 60) + ":" + String(Math.round(x % 60)).padStart(2, "0");
  function layoutName(nm,mw,x){x.letterSpacing="2px";const w=(t,f)=>{x.font=f+"px Anton";return x.measureText(t).width};
    const wd=nm.split(/\s+/).filter(Boolean);let f=56;const lo=wd.length>1?40:18;while(f>lo&&w(nm,f)>mw)f--;
    if(w(nm,f)<=mw||wd.length<2)return{lines:[nm],fs:f};
    let best=null,bc=1e9;for(let i=1;i<wd.length;i++){const a=wd.slice(0,i).join(" "),b=wd.slice(i).join(" "),c=Math.max(w(a,42),w(b,42));if(c<bc){bc=c;best=[a,b]}}
    f=42;while(f>18&&Math.max(w(best[0],f),w(best[1],f))>mw)f--;return{lines:best,fs:f}}
  function drawHead(x,p){
    const n=+p.format||0,r=String(p.round||"").trim(),org=p.organizer?String(p.organizer).trim().toUpperCase()+" PRESENTS":"",ttl=String(p.tournament||"").toUpperCase(),
      sub=((n?n+"V"+n:"")+(n&&r?"  /  ":"")+r).toUpperCase();
    const fit=(t,font,ls,mw,f0,mn)=>{let f=f0;x.letterSpacing=ls+"px";do{x.font=font.replace("#",f);f--}while(x.measureText(t).width>mw&&f>=mn)};
    x.textAlign="center";x.textBaseline="middle";
    if(org){fit(org,"700 #px Barlow",7,660,30,16);x.fillStyle="#eef2f7";x.shadowColor="rgba(0,0,0,.7)";x.shadowOffsetY=2;x.shadowBlur=3;x.fillText(org,963,64)}
    if(ttl){fit(ttl,"#px Anton",2,800,100,40);const g=x.createLinearGradient(0,78,0,190);g.addColorStop(0,"#ffe9a3");g.addColorStop(.5,"#f3c24a");g.addColorStop(1,"#b07a1b");
      x.shadowColor="rgba(40,20,0,.7)";x.shadowOffsetY=4;x.shadowBlur=0;x.fillStyle=g;x.fillText(ttl,961,148)}
    if(sub){fit(sub,"600 #px Barlow",5,560,27,14);x.fillStyle="#e4e9ef";x.shadowColor="rgba(0,0,0,.6)";x.shadowOffsetY=2;x.shadowBlur=2;x.fillText(sub,962,229)}
    x.shadowColor="transparent";x.shadowOffsetY=0;x.shadowBlur=0;
  }
  async function renderWarStats(p, opts) {
    opts = opts || {};
    const WW = 1920, HH = 1080, c = document.createElement("canvas"); c.width = WW; c.height = HH;
    const x = c.getContext("2d");
    await Promise.all([document.fonts.load("78px Anton"), document.fonts.load("60px Anton"), document.fonts.load("100px Anton"), document.fonts.load("700 30px Barlow"), document.fonts.load("600 27px Barlow")]).catch(() => {});
    const bg = await loadImg(opts.bg || "assets/war_stats_bg.jpg?v=10"); if (bg) x.drawImage(bg, 0, 0, WW, HH);
    const w = opts.showWinner ? p.winner : null, pc = (v) => (+Number(v).toFixed(2)) + "%";
    x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; x.textBaseline = "middle"; x.letterSpacing = "1px"; x.font = "78px Anton";
    const rows = [[547, "stars", (v) => v], [658, "avg", pc], [771, "time", (v) => fmtT(v || 0)]];
    for (const k of ["A", "B"]) {
      x.textAlign = k === "A" ? "right" : "left"; const px = k === "A" ? 887 : 1031;
      for (const [y, f, fn] of rows) {
        x.shadowColor = "rgba(0,0,0,.45)"; x.shadowOffsetY = 4; x.shadowBlur = 0;
        x.fillStyle = w === k ? "#ffd23a" : "#fff"; x.fillText(String(fn(p[k][f])), px, y + 3);
      }
    }
    x.shadowColor = "transparent"; x.shadowOffsetY = 0;
    for (const k of ["A", "B"]) {
      const t = p[k], cx = k === "A" ? 418 : 1503, by = 495;
      let img = okUrl(t.logo) ? await loadImg(t.logo) : null; if (img) img = trim(img);
      if (img) { const r = Math.min(300 / img.width, 195 / img.height), dw = img.width * r, dh = img.height * r; x.drawImage(img, cx - dw / 2, by + (195 - dh) / 2, dw, dh); }
      else { x.font = "120px Anton"; x.textAlign = "center"; x.letterSpacing = "0px"; x.fillStyle = okHex(t.color) ? t.color : "#ffd23a";
        x.fillText((t.name || t.org || k).trim().charAt(0).toUpperCase() || k, cx, by + 97); }
      const L = layoutName((t.name || "Team " + k).toUpperCase(), 300, x), lh = L.fs * 1.08; x.font = L.fs + "px Anton"; x.letterSpacing = "2px";
      const g = x.createLinearGradient(0, 703, 0, 783); g.addColorStop(0, "#ffe58a"); g.addColorStop(0.55, "#f0b92e"); g.addColorStop(1, "#b9801a");
      x.textAlign = "center"; x.shadowColor = "rgba(0,0,0,.55)"; x.shadowOffsetY = 3; x.fillStyle = g;
      L.lines.forEach((ln, i) => x.fillText(ln, cx, 745 + (i - (L.lines.length - 1) / 2) * lh));
      x.shadowColor = "transparent"; x.shadowOffsetY = 0;
    }
    drawHead(x, p); x.textBaseline = "middle";
    return c;
  }

  window.renderMatchResult = renderMatchResult;
  window.renderWarStats = renderWarStats;
})();
