// A small animated GIF maker for the moving card. Everything happens in the browser; nothing is uploaded.
// makeGif(draw, {w, h, frames, delay, onProgress}) -> Promise<Blob>
// draw(ctx, i) paints frame i on a w x h canvas.
const Gif = (() => {
  const TRANSPARENT = 255;   // palette index kept for "same as the frame before"

  // one palette for the whole GIF (median cut over a few sample frames, 6 bits per channel)
  function palette(samples){
    const hist = new Uint32Array(1 << 18);
    samples.forEach(d => { for (let i = 0; i < d.length; i += 4) hist[((d[i] >> 2) << 12) | ((d[i + 1] >> 2) << 6) | (d[i + 2] >> 2)]++; });
    const keys = []; for (let k = 0; k < hist.length; k++) if (hist[k]) keys.push(k);
    const ch = (k, c) => c === 0 ? k >> 12 : c === 1 ? (k >> 6) & 63 : k & 63;
    const box = ks => { let lo = [63, 63, 63], hi = [0, 0, 0], n = 0;
      ks.forEach(k => { for (let c = 0; c < 3; c++){ const v = ch(k, c); if (v < lo[c]) lo[c] = v; if (v > hi[c]) hi[c] = v; } n += hist[k]; });
      const r = [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]], c = r.indexOf(Math.max(...r)); return {ks, c, score: r[c] * Math.sqrt(n)}; };
    let boxes = [box(keys)];
    while (boxes.length < 255){
      boxes.sort((a, b) => b.score - a.score); const b = boxes[0];
      if (b.ks.length < 2 || b.score === 0) break;
      b.ks.sort((x, y) => ch(x, b.c) - ch(y, b.c));
      let total = 0; b.ks.forEach(k => total += hist[k]);
      let acc = 0, cut = 1; for (let i = 0; i < b.ks.length - 1; i++){ acc += hist[b.ks[i]]; if (acc >= total / 2){ cut = i + 1; break; } }
      boxes.splice(0, 1, box(b.ks.slice(0, cut)), box(b.ks.slice(cut)));
    }
    const pal = new Uint8Array(256 * 3);
    boxes.forEach((b, i) => { let r = 0, g = 0, bl = 0, n = 0;
      b.ks.forEach(k => { const w = hist[k]; r += ch(k, 0) * w; g += ch(k, 1) * w; bl += ch(k, 2) * w; n += w; });
      pal[i * 3] = Math.round(r / n * 4.05); pal[i * 3 + 1] = Math.round(g / n * 4.05); pal[i * 3 + 2] = Math.round(bl / n * 4.05); });
    return {pal, count: boxes.length};
  }

  function mapper({pal, count}){
    const cache = new Int16Array(1 << 18).fill(-1);
    return (r, g, b) => { const k = ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2); let v = cache[k];
      if (v < 0){ let best = 1e9; for (let i = 0; i < count; i++){ const dr = pal[i * 3] - r, dg = pal[i * 3 + 1] - g, db = pal[i * 3 + 2] - b, d = dr * dr * 2 + dg * dg * 4 + db * db * 3; if (d < best){ best = d; v = i; } } cache[k] = v; }
      return v; };
  }

  // GIF LZW with 8-bit minimum code size, written in 255-byte sub-blocks
  function lzw(px, out){
    const min = 8, clear = 256, eoi = 257; let size = 9, next = 258, dict = new Map(), buf = 0, bits = 0, block = [];
    const flush = () => { if (block.length){ out.push(block.length); for (const v of block) out.push(v); block = []; } };
    const emit = c => { buf |= c << bits; bits += size; while (bits >= 8){ block.push(buf & 255); buf >>>= 8; bits -= 8; if (block.length === 255) flush(); } };
    out.push(min); emit(clear);
    let prefix = px[0];
    for (let i = 1; i < px.length; i++){
      const k = px[i], key = (prefix << 8) | k, v = dict.get(key);
      if (v !== undefined){ prefix = v; continue; }
      emit(prefix);
      if (next === 4096){ emit(clear); dict = new Map(); next = 258; size = 9; }
      else { if (next >= (1 << size)) size++; dict.set(key, next++); }
      prefix = k;
    }
    emit(prefix); emit(eoi);
    if (bits > 0) block.push(buf & 255);
    flush(); out.push(0);
  }

  const u16 = (out, v) => out.push(v & 255, (v >> 8) & 255);
  const pause = () => new Promise(r => setTimeout(r, 0));

  async function makeGif(draw, {w, h, frames, delay, samples = [0], dither = 6, onProgress}){
    const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 15 - .5) * dither), clamp = v => v < 0 ? 0 : v > 255 ? 255 : v | 0;
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d', {willReadFrequently: true});
    const grab = i => { draw(ctx, i); return ctx.getImageData(0, 0, w, h).data; };
    const P = palette(samples.map(grab)), map = mapper(P);
    const out = [];
    for (const c of 'GIF89a') out.push(c.charCodeAt(0));
    u16(out, w); u16(out, h); out.push(0xF7, 0, 0);
    for (let i = 0; i < 768; i++) out.push(P.pal[i]);
    out.push(0x21, 0xFF, 0x0B); for (const c of 'NETSCAPE2.0') out.push(c.charCodeAt(0)); out.push(3, 1, 0, 0, 0);   // loop forever
    let prev = null;
    for (let f = 0; f < frames; f++){
      const d = grab(f), idx = new Uint8Array(w * h);
      // a fixed 4 x 4 dither pattern hides the stripes a 256-colour palette makes in soft gradients;
      // it is the same in every frame, so still areas stay still and the file stays small
      for (let y = 0, p = 0, q = 0; y < h; y++) for (let x = 0; x < w; x++, p++, q += 4){
        const o = dither ? BAYER[(y & 3) * 4 + (x & 3)] : 0;
        idx[p] = map(clamp(d[q] + o), clamp(d[q + 1] + o), clamp(d[q + 2] + o)); }
      // only the part that changed since the last frame goes in; the rest stays see-through
      let x0 = 0, y0 = 0, x1 = w - 1, y1 = h - 1;
      if (prev){
        x0 = w; y0 = h; x1 = -1; y1 = -1;
        for (let y = 0; y < h; y++) for (let x = 0, p = y * w; x < w; x++, p++) if (idx[p] !== prev[p]){ if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        if (x1 < 0){ x0 = y0 = 0; x1 = y1 = 0; }
      }
      const cw = x1 - x0 + 1, chh = y1 - y0 + 1, px = new Uint8Array(cw * chh);
      for (let y = 0; y < chh; y++) for (let x = 0; x < cw; x++){ const p = (y + y0) * w + x + x0; px[y * cw + x] = prev && idx[p] === prev[p] ? TRANSPARENT : idx[p]; }
      out.push(0x21, 0xF9, 4, prev ? 0x05 : 0x04); u16(out, delay); out.push(TRANSPARENT, 0);
      out.push(0x2C); u16(out, x0); u16(out, y0); u16(out, cw); u16(out, chh); out.push(0);
      lzw(px, out);
      prev = idx;
      if (onProgress) onProgress((f + 1) / frames);
      await pause();
    }
    out.push(0x3B);
    return new Blob([new Uint8Array(out)], {type: 'image/gif'});
  }
  return {makeGif};
})();
