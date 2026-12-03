// Seed-head shapes, one per emotion, all made of dots. Uses A (tokens) from seeds.js.
// Shapes.dots(emotion, r) -> [{x, y, r, c, o}] centred on 0,0, fitting a circle of radius r.
const Shapes = (() => {
  const COL = {Confidence:A.p900, Inspiration:A.s500, Amusement:A.s700, Relief:A.p500, Vitality:A.t500, Hope:A.p500, Empathy:A.p700, Joy:A.s500, Pride:A.t700, Relaxation:A.p300};
  const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const P = (x, y, r, c, o = 1, k) => ({x, y, r, c, o, k});   // k tags dots that move on their own

  const make = {
    // steady and sure: a tight, even, solid cluster
    Confidence(r){ const out = [], s = r * .21;
      for (let q = -3; q <= 3; q++) for (let w = -3; w <= 3; w++){ const x = (q + w / 2) * s, y = w * s * .87;
        if (Math.hypot(x, y) <= r * .7) out.push(P(x, y, s * .43, A.p900, Math.hypot(x, y) < r * .4 ? 1 : .8)); }
      return out; },
    // a spark: fine rays of dots shooting out
    Inspiration(r){ const out = [], rays = 9;
      for (let k = 0; k < rays; k++){ const a = k / rays * Math.PI * 2 - Math.PI / 2 + (k % 2 ? .12 : 0), len = k % 2 ? 4 : 5;
        for (let j = 1; j <= len; j++){ const d = r * (.22 + j * .17); out.push(P(Math.cos(a) * d, Math.sin(a) * d, r * (.1 - j * .014), j % 2 ? A.s500 : A.p500, 1 - j * .13)); } }
      out.push(P(0, 0, r * .15, A.s500)); return out; },
    // playful: a loose cluster with dots bouncing off to one side
    Amusement(r){ const out = [], R = rng(205);
      for (let i = 0; i < 16; i++){ const a = R() * 6.283, d = r * .45 * Math.sqrt(R()); out.push(P(Math.cos(a) * d - r * .25, Math.sin(a) * d + r * .15, r * (.08 + R() * .06), A.s700, .7 + R() * .3)); }
      [[.18, -.25, .1], [.42, -.5, .085], [.62, -.38, .07], [.8, -.62, .06], [.92, -.4, .05]].forEach(([x, y, s], i) => out.push(P(x * r, y * r, s * r, i % 2 ? A.s500 : A.s700, .95, 'bounce')));
      return out; },
    // a weight let go: an open ring, with a few dots drifting up and away
    Relief(r){ const out = [], n = 16;
      for (let i = 0; i < n; i++){ const a = i / n * 6.283; if (i === 2 || i === 3) continue; out.push(P(Math.cos(a) * r * .48, Math.sin(a) * r * .48 + r * .12, r * .095, A.p500, .9)); }
      out.push(P(0, r * .12, r * .14, A.p500));
      [[.5, -.42, .08], [.64, -.62, .065], [.76, -.8, .05], [.86, -.95, .038]].forEach(([x, y, s], i) => out.push(P(x * r, y * r, s * r, A.p500, .8 - i * .15, 'drift')));
      return out; },
    // energy: rings pulsing out from a strong centre
    Vitality(r){ const out = [P(0, 0, r * .16, A.t700)];
      [[.34, 8, .085, A.t500, 1], [.62, 14, .07, A.t500, .85], [.88, 20, .05, A.t500, .55]].forEach(([d, n, s, c, o], k) => {
        for (let i = 0; i < n; i++){ const a = i / n * 6.283 + k * .2; out.push(P(Math.cos(a) * d * r, Math.sin(a) * d * r, s * r, c, o)); } });
      return out; },
    // looking forward: a flame of dots rising, narrower, smaller and warmer towards the top
    Hope(r){ const out = [], W = [.36, .54, .58, .5, .38, .24, .1];
      W.forEach((wf, k) => { const t = k / (W.length - 1), y = r * (.62 - t * 1.22), w = r * wf, sz = r * (.105 - t * .045);
        const n = Math.max(1, Math.round(w * 2 / (sz * 2.7)) + 1);
        for (let i = 0; i < n; i++){ const x = n === 1 ? 0 : -w + i * (w * 2 / (n - 1));
          out.push(P(x, y, sz, t > .5 && i % 2 === 0 ? A.s500 : A.p500, 1 - t * .45)); } });
      [[.06, -.76, .04], [-.07, -.88, .032], [.03, -.98, .026]].forEach(([x, y, z]) => out.push(P(x * r, y * r, z * r, A.s500, .75, 'rise')));
      return out; },
    // understood: two clusters leaning into each other
    Empathy(r){ const out = [], R = rng(77);
      [[-.32, .06, A.p700], [.32, -.06, A.p500]].forEach(([cx, cy, c]) => { for (let i = 0; i < 17; i++){ const a = R() * 6.283, d = r * .44 * Math.sqrt(R());
        out.push(P(cx * r + Math.cos(a) * d, cy * r + Math.sin(a) * d, r * (.07 + R() * .05), c, .75 + R() * .25)); } });
      return out; },
    // simple happiness: a round, full sunflower
    Joy(r){ const out = [], n = 34, g = 2.39996;
      for (let i = 1; i <= n; i++){ const d = r * .82 * Math.sqrt(i / n), a = i * g; out.push(P(Math.cos(a) * d, Math.sin(a) * d, r * (.06 + .045 * (i / n)), A.s500, .75 + .25 * (i / n))); }
      out.push(P(0, 0, r * .1, A.s700)); return out; },
    // standing tall: an upright column of dots with a small crown on top
    Pride(r){ const out = [];
      for (let row = 0; row < 7; row++){ const y = r * (.72 - row * .2), cols = row === 6 ? 1 : row > 4 ? 2 : 3;
        for (let c = 0; c < cols; c++) out.push(P((c - (cols - 1) / 2) * r * .2, y, r * .085, A.t700, .8 + row * .03)); }
      [-1, 0, 1].forEach(k => out.push(P(k * r * .2, -r * .62 - (k ? 0 : r * .14), r * .07, A.t500)));
      return out; },
    // at ease: a wide, low, even cloud resting on its centre
    Relaxation(r){ const out = [], n = 44, g = 2.39996;
      for (let i = 1; i <= n; i++){ const d = Math.sqrt(i / n), a = i * g;
        out.push(P(Math.cos(a) * d * r * .98, Math.sin(a) * d * r * .5, r * (.07 + .03 * (1 - d)), i % 4 ? A.p300 : A.t500, .8 + .2 * (1 - d))); }
      out.push(P(0, 0, r * .12, A.t500)); return out; },
  };
  return {COL, dots: (e, r) => make[e](r)};
})();
