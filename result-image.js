/* Match Result image (1600x900) drawn on a canvas, used for the Discord post.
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
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d");
    await Promise.all([
      document.fonts.load("80px Anton"),
      document.fonts.load("700 30px 'Barlow Condensed'"),
      document.fonts.load("800 30px 'Barlow Condensed'")
    ]).catch(() => {});
    const COND = "'Barlow Condensed','Arial Narrow',Impact,sans-serif";
    const n = p.format || (p.A.rows || []).length || 5;
    x.textBaseline = "middle";

    // ---- background
    let g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#0b0907"); g.addColorStop(0.5, "#17110a"); g.addColorStop(1, "#0a0806");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.save(); x.globalAlpha = 0.05; x.strokeStyle = "#ffd98a"; x.lineWidth = 2;
    for (let i = -H; i < W; i += 34) { x.beginPath(); x.moveTo(i, H); x.lineTo(i + H, 0); x.stroke(); }
    x.restore();
    g = x.createRadialGradient(W / 2, 380, 40, W / 2, 380, 760);
    g.addColorStop(0, "rgba(240,185,46,.16)"); g.addColorStop(1, "rgba(240,185,46,0)");
    x.fillStyle = g; x.fillRect(0, 0, W, H);

    // ---- frame
    x.strokeStyle = GOLD; x.lineWidth = 4; x.strokeRect(24, 24, W - 48, H - 48);
    x.lineWidth = 1.5; x.strokeStyle = "rgba(240,185,46,.45)"; x.strokeRect(36, 36, W - 72, H - 72);
    x.fillStyle = GOLD;
    [[24, 24], [W - 24, 24], [24, H - 24], [W - 24, H - 24]].forEach(([cx, cy]) => { x.beginPath(); x.arc(cx, cy, 9, 0, 7); x.fill(); });

    // ---- title
    x.textAlign = "center"; x.shadowColor = "rgba(0,0,0,.6)"; x.shadowOffsetY = 4;
    x.font = "92px Anton"; x.letterSpacing = "8px"; x.fillStyle = goldGrad(x, 60, 150);
    x.fillText("MATCH RESULT", W / 2, 100);
    x.shadowColor = "transparent"; x.shadowOffsetY = 0;
    const sub = [p.tournament, p.round].filter(Boolean).join("  •  ").toUpperCase();
    if (sub) {
      x.fillStyle = "#e9dfc6"; const fs = fitFont(x, sub, 1100, 34, 20, COND, 6, "700");
      x.font = "700 " + fs + "px " + COND; x.letterSpacing = "6px"; x.fillText(sub, W / 2, 168);
    }

    // ---- panels
    const PY = 214, PH = 500, PW = 640, XL = 64, XR = W - 64 - PW;
    const hdrH = 104;
    const winner = p.winner;
    const sides = [["A", XL, p.A], ["B", XR, p.B]];
    for (const [k, px, t] of sides) {
      const col = okHex(t.color) ? t.color : "#f0b92e";
      const win = winner === k;
      // panel body
      x.fillStyle = "rgba(8,7,5,.82)"; x.fillRect(px, PY, PW, PH);
      x.strokeStyle = win ? GOLD : "rgba(240,185,46,.35)"; x.lineWidth = win ? 3 : 1.5; x.strokeRect(px, PY, PW, PH);
      // header
      g = x.createLinearGradient(px, 0, px + PW, 0);
      g.addColorStop(0, col + "55"); g.addColorStop(1, "rgba(8,7,5,.0)");
      if (k === "B") { g = x.createLinearGradient(px + PW, 0, px, 0); g.addColorStop(0, col + "55"); g.addColorStop(1, "rgba(8,7,5,0)"); }
      x.fillStyle = g; x.fillRect(px, PY, PW, hdrH);
      x.fillStyle = col; x.fillRect(k === "A" ? px : px + PW - 8, PY, 8, hdrH);
      // logo
      const lx = k === "A" ? px + 24 : px + PW - 24 - 84;
      let img = okUrl(t.logo) ? await loadImg(t.logo) : null;
      if (img) img = trim(img);
      if (img) {
        const r = Math.min(84 / img.width, 84 / img.height), dw = img.width * r, dh = img.height * r;
        x.drawImage(img, lx + (84 - dw) / 2, PY + (hdrH - dh) / 2, dw, dh);
      } else {
        x.textAlign = "center"; x.font = "70px Anton"; x.letterSpacing = "0px"; x.fillStyle = col;
        x.fillText(((t.name || t.org || k).trim().charAt(0) || k).toUpperCase(), lx + 42, PY + hdrH / 2 + 4);
      }
      // name + org
      const tx = k === "A" ? lx + 84 + 20 : px + 24, tw = PW - 24 - 84 - 20 - 24 - 8;
      x.textAlign = k === "A" ? "left" : "right";
      const ax = k === "A" ? tx : tx + tw;
      const nm = (t.name || "Team " + k).toUpperCase();
      x.fillStyle = goldGrad(x, PY + 24, PY + 80);
      const nfs = fitFont(x, nm, tw, 54, 24, "Anton", 2); x.font = nfs + "px Anton"; x.letterSpacing = "2px";
      x.fillText(nm, ax, PY + (t.org ? 42 : 54));
      if (t.org) { x.font = "700 24px " + COND; x.letterSpacing = "4px"; x.fillStyle = "#b8ad92"; x.fillText(String(t.org).toUpperCase(), ax, PY + 82); }
      if (win) {
        x.font = "800 italic 20px " + COND; x.letterSpacing = "4px";
        const wt = "WINNER", ww = x.measureText(wt).width + 28, wx = k === "A" ? px + PW - ww : px;
        slab(x, wx, PY - 1, ww, 28, 10, GOLD); x.fillStyle = "#1a1206"; x.textAlign = "center"; x.fillText(wt, wx + ww / 2, PY + 14);
      }

      // rows
      const top = PY + hdrH + 14, avail = PH - hdrH - 28, rh = Math.min(68, avail / n);
      const fsN = Math.min(34, rh * 0.52);
      (t.rows || []).slice(0, n).forEach((r, i) => {
        const y = top + i * rh, cy = y + rh / 2;
        x.fillStyle = i % 2 ? "rgba(255,255,255,.025)" : "rgba(240,185,46,.06)";
        x.fillRect(px + 14, y + 2, PW - 28, rh - 4);
        // name
        x.textAlign = "left"; x.letterSpacing = "1px"; x.font = "700 " + fsN + "px " + COND;
        let nmP = (r.n || "Player " + (i + 1)).toUpperCase();
        const nameW = 250; while (x.measureText(nmP).width > nameW && nmP.length > 3) nmP = nmP.slice(0, -2);
        if (nmP !== (r.n || "Player " + (i + 1)).toUpperCase()) nmP = nmP.trimEnd() + "…";
        x.fillStyle = r.n ? "#f4efe2" : "#6d655a"; x.fillText(nmP, px + 30, cy + 1);
        // stars
        const sr = Math.min(15, rh * 0.28), sx0 = px + 330;
        for (let s = 1; s <= 3; s++) star(x, sx0 + (s - 1) * (sr * 2.5), cy, sr, s <= r.s ? GOLD : "#2e281d");
        // percent
        x.textAlign = "right"; x.font = Math.min(40, rh * 0.62) + "px Anton"; x.letterSpacing = "1px";
        x.fillStyle = r.d >= 100 ? "#ffd23a" : "#ffffff"; x.fillText(f2(r.d) + "%", px + PW - 30, cy + 2);
      });
    }

    // ---- centre VS
    const cx = W / 2, cy = PY + PH / 2;
    g = x.createRadialGradient(cx, cy, 6, cx, cy, 56); g.addColorStop(0, "#1c1408"); g.addColorStop(1, "#0b0805");
    x.beginPath(); x.arc(cx, cy, 52, 0, 7); x.fillStyle = g; x.fill();
    x.lineWidth = 4; x.strokeStyle = GOLD; x.stroke();
    x.textAlign = "center"; x.font = "52px Anton"; x.letterSpacing = "2px"; x.fillStyle = goldGrad(x, cy - 26, cy + 26); x.fillText("VS", cx, cy + 3);

    // ---- bottom score bar
    const BY = 730, BH = 92;
    for (const [k, px, t] of sides) {
      const win = winner === k;
      slab(x, px, BY, PW, BH, 22, win ? "rgba(240,185,46,.22)" : "rgba(255,255,255,.05)");
      x.strokeStyle = win ? GOLD : "rgba(240,185,46,.3)"; x.lineWidth = win ? 3 : 1.5;
      x.beginPath(); x.moveTo(px + 22, BY); x.lineTo(px + PW, BY); x.lineTo(px + PW - 22, BY + BH); x.lineTo(px, BY + BH); x.closePath(); x.stroke();
      const midX = px + PW / 2;
      star(x, midX - 150, BY + BH / 2, 28, GOLD);
      x.textAlign = "left"; x.font = "76px Anton"; x.letterSpacing = "1px"; x.fillStyle = win ? "#ffd23a" : "#ffffff";
      x.fillText(String(+Number(t.stars).toFixed(2)), midX - 105, BY + BH / 2 + 4);
      const starsW = x.measureText(String(+Number(t.stars).toFixed(2))).width;
      x.font = "58px Anton"; x.fillStyle = win ? "#ffd23a" : "#e9dfc6"; x.textAlign = "right";
      x.fillText(pct2(t.avg), px + PW - 40, BY + BH / 2 + 3);
      x.font = "700 20px " + COND; x.letterSpacing = "4px"; x.fillStyle = "#b8ad92"; x.textAlign = "left";
      x.fillText("STARS", midX - 105 + starsW + 12, BY + BH / 2 + 22);
      if (t.pen) {
        x.font = "800 17px " + COND; x.fillStyle = "#ff5468"; x.textAlign = "left"; x.letterSpacing = "2px";
        const bits = [t.pen.s ? "\u2212" + f2(t.pen.s) + "\u2605" : "", t.pen.d ? "\u2212" + f2(t.pen.d) + "%" : ""].filter(Boolean).join(" ");
        x.fillText("PENALTY", px + 36, BY + BH / 2 - 11); x.fillText(bits, px + 36, BY + BH / 2 + 11);
      }
    }
    // round badge in centre
    const rl = (p.round || "").toString().trim();
    const badge = /^\d+$/.test(rl) ? "ROUND " + rl : rl.toUpperCase() || "FINAL";
    x.font = "700 28px " + COND; x.letterSpacing = "4px";
    const bw = Math.min(210, Math.max(150, x.measureText(badge).width + 40));
    slab(x, cx - bw / 2, BY + (BH - 52) / 2, bw, 52, 14, GOLD);
    x.fillStyle = "#1a1206"; x.textAlign = "center";
    const bf = fitFont(x, badge, bw - 40, 28, 16, COND, 3, "700");
    x.font = "700 " + bf + "px " + COND; x.letterSpacing = "3px"; x.fillText(badge, cx, BY + BH / 2 + 1);

    // ---- footer
    if (p.organizer) {
      x.textAlign = "center"; x.font = "700 22px " + COND; x.letterSpacing = "6px"; x.fillStyle = "#b8ad92";
      x.fillText(("PRESENTED BY " + p.organizer).toUpperCase(), W / 2, 846);
    }
    return c;
  }


  /* War Stats graphic (same layout as war-stats.html "Download PNG", 1920x1080) */
  const fmtT = (x) => Math.floor(x / 60) + ":" + String(Math.round(x % 60)).padStart(2, "0");
  async function renderWarStats(p, opts) {
    opts = opts || {};
    const WW = 1920, HH = 1080, c = document.createElement("canvas"); c.width = WW; c.height = HH;
    const x = c.getContext("2d");
    await Promise.all([document.fonts.load("78px Anton"), document.fonts.load("60px Anton")]).catch(() => {});
    const bg = await loadImg(opts.bg || "assets/war_stats_bg.jpg"); if (bg) x.drawImage(bg, 0, 0, WW, HH);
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
      const t = p[k], cx = k === "A" ? 418 : 1500, by = 505;
      let img = okUrl(t.logo) ? await loadImg(t.logo) : null; if (img) img = trim(img);
      if (img) { const r = Math.min(370 / img.width, 180 / img.height), dw = img.width * r, dh = img.height * r; x.drawImage(img, cx - dw / 2, by + (180 - dh) / 2, dw, dh); }
      else { x.font = "120px Anton"; x.textAlign = "center"; x.letterSpacing = "0px"; x.fillStyle = okHex(t.color) ? t.color : "#ffd23a";
        x.fillText((t.name || t.org || k).trim().charAt(0).toUpperCase() || k, cx, by + 90); }
      const nm = (t.name || "Team " + k).toUpperCase(); let fs = 60; x.letterSpacing = "3px";
      do { x.font = fs + "px Anton"; fs--; } while (x.measureText(nm).width > 560 && fs > 24);
      const g = x.createLinearGradient(0, 706, 0, 780); g.addColorStop(0, "#ffe58a"); g.addColorStop(0.55, "#f0b92e"); g.addColorStop(1, "#b9801a");
      x.textAlign = "center"; x.shadowColor = "rgba(0,0,0,.55)"; x.shadowOffsetY = 3; x.fillStyle = g; x.fillText(nm, cx, 745);
      x.shadowColor = "transparent"; x.shadowOffsetY = 0;
    }
    return c;
  }

  window.renderMatchResult = renderMatchResult;
  window.renderWarStats = renderWarStats;
})();
