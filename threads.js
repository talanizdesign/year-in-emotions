// Threads: the year as a band of lines that bends through each app into the emotion it created.
// Shared by the page (threads.html) and the share card. Threads.flow draws in "flow space":
// x runs along the year, y across it, with 0 at the centre line.
const Threads = (() => {
  const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const sg = x => x < 0 ? -1 : 1;

  // how each emotion bends the lines. s: line position -0.5..0.5, u: 0..1 after the app, t: time, b: band height, i: line index
  const BEND = {
    // strong waves that pulse forward like a heartbeat
    Vitality: (s, u, t, b) => Math.sin(u * Math.PI * 5 - t * 4 + s * .8) * b * .3 * sm(u * 4) * (.7 + .3 * Math.abs(Math.sin(t * 2.2))),
    // the lines burst open like a spark, and the edges break into flying sparks
    Inspiration: (s, u, t, b, i) => (Math.abs(s) > .12 && u > .45 && Math.sin(u * 70 + i * 1.7 - t * 7) > .1) ? NaN : s * b * 1.3 * sm(u * 1.8),
    // a strong band that bends with the wind and always comes back to its line
    Confidence: (s, u, t, b) => { const env = Math.sin(Math.PI * Math.min(1, u * 1.05)) * sm(u * 3), gust = .24 + .1 * Math.sin(t * .37) * Math.sin(t * .23 + 1) + .04 * Math.sin(t * 1.1), lag = s * .9;
      return -s * b * .3 * sm(u * 2.5) * (1 + .06 * Math.sin(t * .8 + u * 3)) + env * b * (gust * Math.sin(u * Math.PI * 1.6 - t * 1.05 + lag) + .05 * Math.sin(u * Math.PI * 4.2 - t * 1.9 + lag * 1.5)); },
    // the band stands up tall: the top lifts high while the base stays grounded
    Pride: (s, u, t, b) => { const k = Math.min(1, u / .75); if (u >= .75) return 0; const bump = Math.pow(Math.sin(Math.PI * k), 1.3), lift = .5 - s;
      return -lift * b * 1.6 * bump * (1 + .05 * Math.sin(t * .9 - s * 1.5)) + Math.sin(t * 1.2 + s * 2 + k * 3) * b * .025 * bump; },
    // a tight knot that loosens, like a long exhale
    Relief: (s, u, t, b) => { const knot = Math.exp(-Math.pow((u - .1) / .07, 2)) * (1 + .15 * Math.sin(t * 1.4)) * sm(u / .07), wave = .26 * Math.sin(t * 1.4 - u * 6.5) * sm((u - .1) / .3),
      open = sm((u - .12) / .6); return s * b * (-.85 * knot + open * (1 + wave)) + Math.sin(u * Math.PI * 2 - t * 1.1) * b * .07 * open; },
    // a round bubble that floats and wobbles, like a soap bubble
    Joy: (s, u, t, b) => { const w = .7 + .05 * Math.sin(t * 1.1), k = u / w; if (k >= 1) return 0; const bub = Math.sin(Math.PI * k), a = 1 + .07 * Math.sin(t * 1.9) + .04 * Math.sin(t * 3.1 + 1), rip = Math.sin(k * Math.PI * 5 - t * 2.2 + s * 4) * b * .035;
      return (s * b * 1.1 * a + rip - Math.sin(t * 1.4) * b * .06 - Math.sin(t * .9 + k * 2) * b * .03) * bub; },
    // the lines gather into a thin thread of light and lift gently
    Hope: (s, u, t, b) => { const g = sm(u * 2.2), lift = sm((u - .25) / .75); return -s * b * .62 * g - lift * b * .7 + Math.sin(u * Math.PI * 3 - t * .9) * b * .05 * lift; },
    // the lines spread wide and low, breathing slowly
    Relaxation: (s, u, t, b) => s * b * .85 * sm(u * 1.5) * (1 + .06 * Math.sin(t * .7)) + b * .35 * sm(u * 1.5) + Math.sin(u * Math.PI * 1.3 - t * .6) * b * .14 * sm(u * 3),
    // two groups of lines weave through each other
    Empathy: (s, u, t, b) => { const r = sm(u * 3), c = sg(s) * b * .25 * ((1 - r) + r * Math.cos(u * Math.PI * 3 - t * .9)), loc = (s - sg(s) * .25) * b * (1 - .4 * r); return c + loc - s * b; },
    // the lines hop in playful, uneven bounces
    Amusement: (s, u, t, b) => -Math.abs(Math.sin(u * Math.PI * (3 + u * 2.5) - t * 3.2)) * b * .4 * sm(u * 4) * (1 + s * .7),
  };
  // emotion colours (Awa tokens); on the night card a few dark ones are lifted so they show on the blue
  const COL = {Confidence: '#1F4080', Inspiration: '#FF9E7D', Amusement: '#E57E73', Relief: '#65A0FE', Vitality: '#72B172', Hope: '#65A0FE', Empathy: '#4073CC', Joy: '#FF9E7D', Pride: '#5B7D60', Relaxation: '#B2D4FF'};
  const NCOL = {...COL, Confidence: '#B2D4FF', Empathy: '#B2D4FF', Pride: '#72B172', Relief: '#B2D4FF', Hope: '#EDF5FF'};
  const THEME = {
    sky:   {line: '61,111,214', a: .85, glass: '#5E92EE', glow: '70,130,240', ink: '#1F4080', top: '#8DB4F0', mid: '#D6E5FB', bot: '#EEF4FE', rule: 'rgba(31,64,128,.15)', col: COL},
    night: {line: '235,243,255', a: .82, glass: '#7FAEF5', glow: '150,195,255', ink: '#FFFFFF', top: '#19336C', mid: '#2B56A6', bot: '#3667BA', rule: 'rgba(255,255,255,.25)', col: NCOL},
  };

  // L: {start, end, band, bw, bh, xs, r, n}. o: {t, line, a, glass, glow, grow[], shape[], amb, ptr}
  function flow(ctx, L, emos, o){
    const N = L.n || 30, t = o.t || 0, grow = o.grow || [], shape = o.shape || [], amb = o.amb || 0, ptr = o.ptr;
    const yAt = (i, x) => {
      const s = i / (N - 1) - .5; let y = s * L.band;
      if (amb) y += Math.sin(x * .006 - t * .7 + s * 2) * amb;
      for (let k = 0; k < L.xs.length; k++){
        const a = L.xs[k] + L.bw / 2, b = k < L.xs.length - 1 ? L.xs[k + 1] - L.bw / 2 : L.end, last = k === L.xs.length - 1;
        if (x >= a && x <= b){ const u = (x - a) / (b - a), f = BEND[emos[k]], g = shape[k] === undefined ? 1 : shape[k];
          if (!f || !g) break;
          // between two apps the shape has to come back into the next block
          const d = last ? f(s, u * .85, t + k, L.band, i) : f(s, u * .8, t + k, L.band, i) * sm((1 - u) * 2.6);
          if (isNaN(d)){ if (g > .7) return NaN; break; }
          y += d * g; break; }
      }
      // the lines lean gently towards the cursor
      if (ptr){ const q = Math.exp(-((x - ptr.x) ** 2) / 12800); y += q * Math.max(-40, Math.min(40, (ptr.y - y) * .22)); }
      return y;
    };
    if (o.glowOn !== false) L.xs.forEach((x, k) => { const g = grow[k] === undefined ? 1 : grow[k]; if (!g) return; const r = L.bh * 1.05, gr = ctx.createRadialGradient(x, 0, 0, x, 0, r);
      gr.addColorStop(0, `rgba(${o.glow},${.42 * g})`); gr.addColorStop(1, `rgba(${o.glow},0)`); ctx.fillStyle = gr; ctx.fillRect(x - r, -r, r * 2, r * 2); });
    ctx.lineWidth = L.lw || 1.6;
    for (let i = 0; i < N; i++){
      ctx.beginPath(); let pen = 0;
      for (let x = L.start; x <= L.end; x += 3){ const y = yAt(i, x); if (isNaN(y)){ pen = 0; continue; } pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y); pen = 1; }
      const gr = ctx.createLinearGradient(L.start, 0, L.start + (L.fade || 120), 0);
      gr.addColorStop(0, `rgba(${o.line},0)`); gr.addColorStop(1, `rgba(${o.line},${o.a})`); ctx.strokeStyle = gr; ctx.stroke();
    }
    // each app is a glass block the lines pass through
    if (o.blocks !== false) L.xs.forEach((x, k) => {
      const g = grow[k] === undefined ? 1 : grow[k]; if (g <= .01) return;
      const h = L.bh * (.4 + .6 * g), bx = x - L.bw / 2, by = -h / 2;
      ctx.save(); ctx.globalAlpha = Math.min(1, g * 1.4); ctx.beginPath(); ctx.roundRect(bx, by, L.bw, h, L.r || 16); ctx.clip();
      ctx.fillStyle = o.glass; ctx.fillRect(bx, by, L.bw, h);
      const step = L.bw > 30 ? 4.4 : 3;
      for (let lx = bx + 1; lx < bx + L.bw; lx += step){
        const gr = ctx.createLinearGradient(0, by, 0, by + h); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.5, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,.9)');
        ctx.strokeStyle = gr; ctx.lineWidth = step > 4 ? 2 : 1.4; ctx.beginPath();
        for (let yy = by; yy <= by + h; yy += 6){ const w = Math.sin((yy - by) / h * 4 + (lx - bx) * .04 + t * .6 + k) * .8; yy === by ? ctx.moveTo(lx + w, yy) : ctx.lineTo(lx + w, yy); }
        ctx.stroke(); }
      ctx.restore();
    });
  }

  // a small drawing of one emotion's lines, centred on its left edge x and middle y
  function glyph(ctx, emo, x, y, w, b, t, color){
    const f = BEND[emo]; ctx.save(); ctx.beginPath(); ctx.rect(x - 4, y - b * 2.2, w + 8, b * 4.4); ctx.clip();
    ctx.strokeStyle = color; ctx.lineWidth = Math.max(1.2, b / 18);
    for (let j = 0; j < 9; j++){ const s = j / 8 - .5; ctx.beginPath(); let pen = 0;
      for (let q = 0; q <= w; q += 2){ const d = f(s, q / w, t, b, j); if (isNaN(d)){ pen = 0; continue; } const yy = y + s * b + d; pen ? ctx.lineTo(x + q, yy) : ctx.moveTo(x + q, yy); pen = 1; }
      ctx.stroke(); }
    ctx.restore();
  }

  // the 1080 x 1350 share card. items: [[emotion, app], ...], theme 'sky' or 'night'
  const CW = 1080, CH = 1350, M = 72;
  async function card(canvas, items, theme = 'sky', t = 3.3){
    canvas.width = CW; canvas.height = CH;
    await Promise.all(['700 92px B', '600 36px B', '400 27px B', '700 30px B', '400 24px B'].map(f => document.fonts.load(f)));
    drawCard(canvas.getContext('2d'), items, theme, t);
  }
  // draws one frame of the card; the moving card calls this every frame with a new t (fonts must be loaded)
  function drawCard(ctx, items, theme = 'sky', t = 3.3, look = {}){
    const T = THEME[theme] || THEME.sky, n = items.length;
    const fit = (s, max) => { if (ctx.measureText(s).width <= max) return s; while (s.length > 1 && ctx.measureText(s + '…').width > max) s = s.slice(0, -1); return s.trimEnd() + '…'; };
    const g = ctx.createLinearGradient(0, 0, 0, CH); g.addColorStop(0, T.top); g.addColorStop(.62, T.mid); g.addColorStop(1, T.bot);
    ctx.fillStyle = g; ctx.fillRect(0, 0, CW, CH);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = T.ink; ctx.font = '700 104px B';
    // the title says it is about apps, so the card makes sense to someone who has never seen the game
    ctx.font = '700 92px B'; ['How my apps', 'made me feel', 'in 2026'].forEach((l, i) => ctx.fillText(l, M, 160 + i * 92));
    // the flow, with one column per app, centred on the card
    const colW = (CW - M * 2) / Math.max(1, n), xs = items.map((_, k) => M + (k + .5) * colW);
    ctx.save(); ctx.translate(0, 610);
    flow(ctx, {start: 0, end: CW + 20, band: 190, bw: 46, bh: 250, xs, n: 32, lw: 1.7}, items.map(i => i[0]), {t, line: T.line, a: T.a, glass: T.glass, glow: T.glow, blocks: false, ...look});   // the card shows the line without the glass blocks, only their soft glow
    ctx.restore();
    // under each block: a small drawing of its emotion, the emotion's name, and the app below it
    items.forEach(([emo, app], k) => { const x = xs[k];
      glyph(ctx, emo, x - 60, emo === 'Pride' ? 962 : 948, 120, 32, 3.3, T.col[emo]);   // the small drawings stay still, only the 2026 line moves
      ctx.textAlign = 'center'; ctx.fillStyle = T.ink; ctx.font = '600 36px B'; ctx.fillText(fit(emo, colW - 20), x, 1056);
      ctx.font = '400 27px B'; ctx.globalAlpha = .85; ctx.fillText(fit(app, colW - 20), x, 1096); ctx.globalAlpha = 1; });
    ctx.textAlign = 'left';
    ctx.fillStyle = T.rule; ctx.fillRect(M, 1190, CW - M * 2, 2);
    ctx.fillStyle = T.ink; ctx.font = '700 30px B'; ctx.fillText('The Emotion Brief', M, 1250);
    ctx.globalAlpha = .8; ctx.font = '400 24px B'; ctx.fillText('theemotionbrief.substack.com', M, 1288); ctx.globalAlpha = 1;
  }

  return {BEND, COL, THEME, flow, glyph, card, drawCard, sm};
})();
