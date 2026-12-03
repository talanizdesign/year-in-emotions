// Draws the 1080 x 1350 share card on a canvas, in the meadow style of the page.
// Uses A (tokens) from seeds.js and Shapes from shapes.js. Card.draw(canvas, [[emotion, app], ...])
const Card = (() => {
  const CW = 1080, CH = 1350, M = 72;
  const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  function blob(ctx, x, y, r, c, a){
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, c + Math.round(a * 255).toString(16).padStart(2, '0')); g.addColorStop(1, c + '00');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // the seed head: each emotion has its own dot shape (shapes.js)
  function head(ctx, x, y, r, e){
    for (const d of Shapes.dots(e, r)){ ctx.globalAlpha = d.o; ctx.fillStyle = d.c; ctx.beginPath(); ctx.arc(x + d.x, y + d.y, d.r, 0, 6.283); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  function meadow(ctx, ground, top){
    const R = rng(5);
    for (const [step, lo, hi, r, op] of [[15, .35, .9, 4, .45], [22, .1, .55, 5.5, 1]]){
      ctx.globalAlpha = op;
      for (let x = 6; x < CW; x += step * (.7 + R() * .6)){
        const L = (lo + R() * (hi - lo)) * (ground - top), a = (R() - .5) * .12, tx = x + Math.sin(a) * L, ty = ground - Math.cos(a) * L, n = 1 + Math.floor(R() * 3);
        ctx.strokeStyle = A.t300; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(x, ground); ctx.quadraticCurveTo(x, ground - L / 2, tx, ty); ctx.stroke();
        for (let j = 0; j < n; j++){ ctx.fillStyle = R() < .5 ? A.t500 : A.t700;
          ctx.beginPath(); ctx.arc(tx + Math.sin(a) * (r + j * (r * 2 + 3)), ty - Math.cos(a) * (r + j * (r * 2 + 3)), r, 0, 6.283); ctx.fill(); }
      }
    }
    ctx.globalAlpha = 1;
  }
  async function draw(canvas, items){
    canvas.width = CW; canvas.height = CH;
    const ctx = canvas.getContext('2d');
    await Promise.all(['700 40px B', '600 28px B', '400 24px B', '600 36px B'].map(f => document.fonts.load(f)));
    const fit = (t, max) => { if (ctx.measureText(t).width <= max) return t; while (t.length > 1 && ctx.measureText(t + '…').width > max) t = t.slice(0, -1); return t.trimEnd() + '…'; };
    const n = items.length;

    // sky
    const sky = ctx.createLinearGradient(0, 0, 0, CH);
    sky.addColorStop(0, A.p100); sky.addColorStop(.62, A.white); sky.addColorStop(1, A.white);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, CW, CH);
    blob(ctx, 120, 120, 520, A.t300, .55); blob(ctx, 1000, 380, 480, A.p300, .5); blob(ctx, 560, 760, 420, A.s300, .5);

    // header and title
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = A.p900; ctx.font = '700 118px B';
    ctx.fillText('My 2026', M - 4, 210); ctx.fillText('in emotions', M - 4, 324);

    // the meadow, with each emotion growing in it
    const ground = 900, artTop = 430;
    // the background meadow sits behind frosted glass, so the emotions stay the sharp, clear thing in front
    { const off = document.createElement('canvas'); off.width = CW; off.height = CH; meadow(off.getContext('2d'), ground, artTop);
      ctx.save();
      if ('filter' in ctx){ ctx.filter = 'blur(3px)'; ctx.drawImage(off, 0, 0); }
      else { const sm = document.createElement('canvas'); sm.width = CW / 3; sm.height = CH / 3; sm.getContext('2d').drawImage(off, 0, 0, sm.width, sm.height); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(sm, 0, 0, CW, CH); }
      ctx.restore();
      const veil = ctx.createLinearGradient(0, artTop - 40, 0, ground);
      veil.addColorStop(0, 'rgba(255,255,255,0)'); veil.addColorStop(.35, 'rgba(255,255,255,.28)'); veil.addColorStop(1, 'rgba(255,255,255,.28)');
      ctx.fillStyle = veil; ctx.fillRect(0, artTop - 40, CW, ground - artTop + 40); }
    const xs = n === 1 ? [CW * .62] : items.map((_, i) => 150 + i * (CW - 300) / (n - 1));
    const r = 74;
    items.forEach(([e], i) => {
      const x = xs[i], y = (n === 1 ? 560 : [560, 640, 540, 620, 570][i]), side = i % 2 ? 1 : -1;
      ctx.strokeStyle = A.p900; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + side * 12, ground + 40); ctx.quadraticCurveTo(x - side * 16, (y + ground) / 2, x, y + r * .3); ctx.stroke();
      const ly = y + (ground - y) * .55;
      ctx.fillStyle = A.t500; ctx.beginPath(); ctx.moveTo(x, ly); ctx.quadraticCurveTo(x - side * 30, ly - 30, x - side * 60, ly - 14); ctx.quadraticCurveTo(x - side * 30, ly + 10, x, ly); ctx.fill();
      head(ctx, x, y, r, e);
    });
    // the meadow fades into the paper below
    const fade = ctx.createLinearGradient(0, ground - 90, 0, ground + 30);
    fade.addColorStop(0, 'rgba(255,255,255,0)'); fade.addColorStop(1, A.white);
    ctx.fillStyle = fade; ctx.fillRect(0, ground - 90, CW, CH - ground + 90);

    // the list: emotion, then the app that created it
    const top = 940, cols = n === 1 ? 1 : 2, colW = (CW - M * 2 - 40) / 2, rowH = n > 4 ? 84 : 100;
    items.forEach(([e, app], i) => {
      const cx = M + (i % cols) * (colW + 40), cy = top + Math.floor(i / cols) * rowH;
      head(ctx, cx + 36, cy + 38, 38, e);
      const tx = cx + 96, max = colW - 96;
      ctx.fillStyle = A.p900; ctx.font = `600 ${n > 4 ? 32 : 36}px B`; ctx.fillText(fit(e, max), tx, cy + 34);
      ctx.fillStyle = A.n700; ctx.font = '400 24px B'; ctx.fillText(fit(app, max), tx, cy + 68);
    });

    // footer: the publication credit (the game itself is linked from a tab on the Substack)
    const fy = 1236;
    ctx.fillStyle = A.p100; ctx.fillRect(M, 1172, CW - M * 2, 2);
    ctx.fillStyle = A.p900; ctx.font = '700 30px B'; ctx.fillText('The Emotion Brief', M, fy - 4);
    ctx.fillStyle = A.n700; ctx.font = '400 24px B'; ctx.fillText('theemotionbrief.substack.com', M, fy + 32);
  }
  return {draw};
})();
