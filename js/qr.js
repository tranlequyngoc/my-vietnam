/* ==========================================================================
   My VIETNAM — qr.js
   Bộ mã hoá QR tối giản, tự chứa (không CDN, không thư viện ngoài).
   Chỉ dùng chế độ byte (UTF-8), mức sửa lỗi M, phiên bản 1–15.
   Đủ cho URL chia sẻ hộ chiếu (~150–200 ký tự ASCII).

   API:
     QRCode.encode(text) → { size, version, mask, modules: number[][] }
     QRCode.svg(text, opts) → chuỗi SVG (dùng trực tiếp bằng innerHTML)
   ========================================================================== */
(function () {
  'use strict';

  /* --- bảng version (mức M): tổng codeword, EC/block, block nhóm 1/2 --- */
  const VERSIONS = {
    1:  { total: 26,  ec: 10, b1: 1, d1: 16, b2: 0, d2: 0 },
    2:  { total: 44,  ec: 16, b1: 1, d1: 28, b2: 0, d2: 0 },
    3:  { total: 70,  ec: 26, b1: 1, d1: 44, b2: 0, d2: 0 },
    4:  { total: 100, ec: 18, b1: 2, d1: 32, b2: 0, d2: 0 },
    5:  { total: 134, ec: 24, b1: 2, d1: 43, b2: 0, d2: 0 },
    6:  { total: 172, ec: 16, b1: 4, d1: 27, b2: 0, d2: 0 },
    7:  { total: 196, ec: 18, b1: 4, d1: 31, b2: 0, d2: 0 },
    8:  { total: 242, ec: 22, b1: 2, d1: 38, b2: 2, d2: 39 },
    9:  { total: 292, ec: 22, b1: 3, d1: 36, b2: 2, d2: 37 },
    10: { total: 346, ec: 26, b1: 4, d1: 43, b2: 1, d2: 44 },
    11: { total: 404, ec: 30, b1: 1, d1: 50, b2: 4, d2: 51 },
    12: { total: 466, ec: 22, b1: 6, d1: 36, b2: 2, d2: 37 },
    13: { total: 532, ec: 22, b1: 8, d1: 37, b2: 1, d2: 38 },
    14: { total: 581, ec: 24, b1: 4, d1: 40, b2: 5, d2: 41 },
    15: { total: 655, ec: 24, b1: 5, d1: 41, b2: 5, d2: 42 }
  };

  const ALIGN = {
    1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30], 6: [6, 34],
    7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50],
    11: [6, 30, 54], 12: [6, 32, 58], 13: [6, 34, 62], 14: [6, 26, 46, 66],
    15: [6, 26, 48, 70]
  };

  /* --- trường hữu hạn GF(256) và mã Reed–Solomon --- */
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  (function () {
    let x = 1;
    for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();
  const gmul = (a, b) => (a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]]);

  const genCache = {};
  function rsGenPoly(deg) {
    if (genCache[deg]) return genCache[deg];
    let g = [1];                                  // g[0] = hệ số bậc 0
    for (let i = 0; i < deg; i++) {
      const next = new Array(g.length + 1).fill(0);
      for (let j = 0; j < g.length; j++) {
        next[j + 1] ^= g[j];                      // x · g[j]
        next[j] ^= gmul(g[j], EXP[i]);            // α^i · g[j]
      }
      g = next;
    }
    genCache[deg] = g.slice().reverse();           // hạ bậc → cao bậc
    return genCache[deg];
  }

  function rsRemainder(data, deg) {
    const gen = rsGenPoly(deg);                    // gen[0] = 1 (bậc cao nhất)
    const res = data.concat(new Array(deg).fill(0));
    for (let i = 0; i < data.length; i++) {
      const coef = res[i];
      if (!coef) continue;
      for (let j = 0; j < gen.length; j++) res[i + j] ^= gmul(gen[j], coef);
    }
    return res.slice(data.length);
  }

  /* --- luồng bit --- */
  function BitBuf() { this.bits = []; }
  BitBuf.prototype.push = function (val, len) {
    for (let i = len - 1; i >= 0; i--) this.bits.push((val >>> i) & 1);
  };
  BitBuf.prototype.toBytes = function () {
    const out = [];
    for (let i = 0; i < this.bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | (this.bits[i + j] || 0);
      out.push(b);
    }
    return out;
  };
  BitBuf.prototype.len = function () { return this.bits.length; };

  const utf8 = (str) => {
    if (typeof TextEncoder !== 'undefined') return Array.from(new TextEncoder().encode(str));
    const out = [];
    for (let i = 0; i < str.length; i++) {
      let c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    return out;
  };

  const dataCodewords = (v) => VERSIONS[v].b1 * VERSIONS[v].d1 + VERSIONS[v].b2 * VERSIONS[v].d2;

  function chooseVersion(byteLen) {
    for (let v = 1; v <= 15; v++) {
      const ccBits = v <= 9 ? 8 : 16;
      const needBits = 4 + ccBits + byteLen * 8;
      if (needBits <= dataCodewords(v) * 8) return v;
    }
    return null;
  }

  function buildCodewords(bytes, version) {
    const info = VERSIONS[version];
    const ccBits = version <= 9 ? 8 : 16;
    const cap = dataCodewords(version);
    const bb = new BitBuf();
    bb.push(0b0100, 4);            // byte mode
    bb.push(bytes.length, ccBits);
    bytes.forEach((b) => bb.push(b, 8));
    // terminator + pad
    const maxBits = cap * 8;
    const term = Math.min(4, maxBits - bb.len());
    if (term > 0) bb.push(0, term);
    while (bb.len() % 8 !== 0) bb.bits.push(0);
    const data = bb.toBytes();
    const padBytes = [0xec, 0x11];
    let k = 0;
    while (data.length < cap) data.push(padBytes[k++ % 2]);

    // chia block
    const blocks = [];
    let p = 0;
    for (let i = 0; i < info.b1; i++) { blocks.push(data.slice(p, p + info.d1)); p += info.d1; }
    for (let i = 0; i < info.b2; i++) { blocks.push(data.slice(p, p + info.d2)); p += info.d2; }

    const ecBlocks = blocks.map((b) => rsRemainder(b, info.ec));

    // xen kẽ data rồi xen kẽ EC
    const out = [];
    const maxData = Math.max.apply(null, blocks.map((b) => b.length));
    for (let i = 0; i < maxData; i++) blocks.forEach((b) => { if (i < b.length) out.push(b[i]); });
    for (let i = 0; i < info.ec; i++) ecBlocks.forEach((b) => out.push(b[i]));
    return out;
  }

  /* --- hình học --- */
  function emptyGrid(size) {
    const m = [], fn = [];
    for (let y = 0; y < size; y++) {
      m.push(new Array(size).fill(0));
      fn.push(new Array(size).fill(false));
    }
    return { m, fn, size };
  }

  function placeFinder(g, cx, cy) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx, y = cy + dy;
        if (x < 0 || y < 0 || x >= g.size || y >= g.size) continue;
        const d = Math.max(Math.abs(dx), Math.abs(dy));
        g.m[y][x] = (d === 4 || d === 2) ? 0 : 1;
        g.fn[y][x] = true;
      }
    }
  }

  function placeAlignment(g, cx, cy) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.max(Math.abs(dx), Math.abs(dy));
        g.m[cy + dy][cx + dx] = (d === 1) ? 0 : 1;
        g.fn[cy + dy][cx + dx] = true;
      }
    }
  }

  function placeFunctionPatterns(g, version) {
    const size = g.size;
    // finder + separator (separator để trống = 0)
    placeFinder(g, 3, 3);
    placeFinder(g, size - 4, 3);
    placeFinder(g, 3, size - 4);
    for (let i = 0; i < 8; i++) {
      g.fn[7][i] = g.fn[i][7] = true;
      g.fn[7][size - 1 - i] = g.fn[i][size - 8] = true;
      g.fn[size - 8][i] = g.fn[size - 1 - i][7] = true;
    }
    // timing
    for (let i = 8; i < size - 8; i++) {
      g.m[6][i] = g.m[i][6] = i % 2 === 0 ? 1 : 0;
      g.fn[6][i] = g.fn[i][6] = true;
    }
    // alignment
    const pos = ALIGN[version] || [];
    pos.forEach((cy) => pos.forEach((cx) => {
      if ((cx === 6 && cy === 6) ||
        (cx === 6 && cy === size - 7) ||
        (cx === size - 7 && cy === 6)) return;
      placeAlignment(g, cx, cy);
    }));
    // vùng format + version (đánh dấu là function)
    for (let i = 0; i < 9; i++) {
      if (i !== 6) { g.fn[8][i] = true; g.fn[i][8] = true; }
    }
    for (let i = 0; i < 8; i++) { g.fn[8][size - 1 - i] = true; g.fn[size - 1 - i][8] = true; }
    if (version >= 7) {
      for (let i = 0; i < 6; i++) {
        for (let j = 0; j < 3; j++) {
          g.fn[size - 11 + j][i] = true;
          g.fn[i][size - 11 + j] = true;
        }
      }
    }
  }

  function placeData(g, codewords) {
    const size = g.size;
    let idx = 0;
    const totalBits = codewords.length * 8;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      const upward = ((right + 1) & 2) === 0;
      for (let vert = 0; vert < size; vert++) {
        const y = upward ? size - 1 - vert : vert;
        for (let j = 0; j < 2; j++) {
          const x = right - j;
          if (g.fn[y][x]) continue;
          const bit = idx < totalBits ? (codewords[idx >> 3] >> (7 - (idx & 7))) & 1 : 0;
          g.m[y][x] = bit;
          idx++;
        }
      }
    }
  }

  const MASKS = [
    (x, y) => (x + y) % 2 === 0,
    (x, y) => y % 2 === 0,
    (x, y) => x % 3 === 0,
    (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
    (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
    (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
    (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0
  ];

  function applyMask(g, maskId) {
    const fn = MASKS[maskId];
    const out = g.m.map((row) => row.slice());
    for (let y = 0; y < g.size; y++) {
      for (let x = 0; x < g.size; x++) {
        if (!g.fn[y][x] && fn(x, y)) out[y][x] ^= 1;
      }
    }
    return out;
  }

  function bchFormat(maskId) {
    const data = maskId;                 // mức M → ec bits = 00
    let rem = data;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    return ((data << 10) | rem) ^ 0x5412;
  }

  function bchVersionInfo(version) {
    let rem = version;
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    return (version << 12) | rem;
  }

  const bitOf = (v, i) => ((v >>> i) & 1) !== 0;

  function drawFormat(m, size, version, maskId) {
    const bits = bchFormat(maskId);
    // bản 1 (quanh finder trên-trái)
    for (let i = 0; i < 6; i++) m[i][8] = bitOf(bits, i) ? 1 : 0;
    m[7][8] = bitOf(bits, 6) ? 1 : 0;
    m[8][8] = bitOf(bits, 7) ? 1 : 0;
    m[8][7] = bitOf(bits, 8) ? 1 : 0;
    for (let i = 9; i < 15; i++) m[8][14 - i] = bitOf(bits, i) ? 1 : 0;
    // bản 2
    for (let i = 0; i < 8; i++) m[8][size - 1 - i] = bitOf(bits, i) ? 1 : 0;
    for (let i = 8; i < 15; i++) m[size - 15 + i][8] = bitOf(bits, i) ? 1 : 0;
    m[size - 8][8] = 1;                 // dark module
    if (version >= 7) {
      const vb = bchVersionInfo(version);
      for (let i = 0; i < 18; i++) {
        const bit = bitOf(vb, i) ? 1 : 0;
        const a = size - 11 + (i % 3);
        const b = Math.floor(i / 3);
        m[b][a] = bit;
        m[a][b] = bit;
      }
    }
  }

  /* --- điểm phạt (N1–N4) --- */
  function penalty(m, size) {
    let p = 0;
    // N1: chuỗi ≥ 5 cùng màu
    for (let y = 0; y < size; y++) {
      let run = 1;
      for (let x = 1; x < size; x++) {
        if (m[y][x] === m[y][x - 1]) { run++; if (run === 5) p += 3; else if (run > 5) p += 1; }
        else run = 1;
      }
    }
    for (let x = 0; x < size; x++) {
      let run = 1;
      for (let y = 1; y < size; y++) {
        if (m[y][x] === m[y - 1][x]) { run++; if (run === 5) p += 3; else if (run > 5) p += 1; }
        else run = 1;
      }
    }
    // N2: khối 2x2
    for (let y = 0; y < size - 1; y++) {
      for (let x = 0; x < size - 1; x++) {
        const c = m[y][x];
        if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) p += 3;
      }
    }
    // N3: mẫu giống finder 1:1:3:1:1 với 4 ô sáng hai bên
    const pat = [1, 0, 1, 1, 1, 0, 1];
    const check = (arr) => {
      let n = 0;
      for (let i = 0; i + 7 <= arr.length; i++) {
        let ok = true;
        for (let j = 0; j < 7; j++) if (arr[i + j] !== pat[j]) { ok = false; break; }
        if (!ok) continue;
        let before = true, after = true;
        for (let j = 1; j <= 4; j++) {
          if (i - j >= 0 && arr[i - j] !== 0) { before = false; break; }
          if (i - j < 0) break;
        }
        for (let j = 0; j < 4; j++) {
          if (i + 7 + j < arr.length && arr[i + 7 + j] !== 0) { after = false; break; }
          if (i + 7 + j >= arr.length) break;
        }
        if (before || after) n += 40;
      }
      return n;
    };
    for (let y = 0; y < size; y++) p += check(m[y]);
    for (let x = 0; x < size; x++) p += check(m.map((row) => row[x]));
    // N4: tỉ lệ ô tối
    let dark = 0;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) dark += m[y][x];
    const ratio = (dark * 100) / (size * size);
    p += Math.floor(Math.abs(ratio - 50) / 5) * 10;
    return p;
  }

  /* --- API --- */
  function encode(text) {
    const bytes = utf8(String(text));
    const version = chooseVersion(bytes.length);
    if (!version) throw new Error('QR: nội dung quá dài cho phiên bản 1–15');
    const size = version * 4 + 17;

    const base = emptyGrid(size);
    placeFunctionPatterns(base, version);
    const codewords = buildCodewords(bytes, version);
    placeData(base, codewords);

    let best = null, bestP = Infinity, bestMask = 0;
    for (let maskId = 0; maskId < 8; maskId++) {
      const m = applyMask(base, maskId);
      drawFormat(m, size, version, maskId);
      const p = penalty(m, size);
      if (p < bestP) { bestP = p; best = m; bestMask = maskId; }
    }
    return { size, version, mask: bestMask, modules: best };
  }

  /* Render SVG: một path duy nhất cho các ô tối + vùng lặng. */
  function svg(text, opts) {
    const o = opts || {};
    const scale = o.scale || 4;
    const margin = o.margin == null ? 4 : o.margin;
    const qr = typeof text === 'string' ? encode(text) : text;
    const n = qr.size + margin * 2;
    let d = '';
    for (let y = 0; y < qr.size; y++) {
      for (let x = 0; x < qr.size; x++) {
        if (qr.modules[y][x]) d += 'M' + (x + margin) + ' ' + (y + margin) + 'h1v1h-1z';
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" width="${n * scale}" height="${n * scale}" shape-rendering="crispEdges" role="img" aria-label="Mã QR chia sẻ hành trình"><rect width="${n}" height="${n}" fill="#fff"/><path d="${d}" fill="#12343B"/></svg>`;
  }

  window.QRCode = { encode, svg };
})();