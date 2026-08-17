/**
 * 生成两张测试图片（assets/）以及两个 Netlify Function（netlify/functions/）。
 * 运行方式：node scripts/gen-images.js
 * 图片以 base64 内嵌在 Function 中，部署时无需额外打包静态资源。
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = path.resolve(__dirname, '..');
const ASSETS = path.join(ROOT, 'assets');
const FUNCTIONS = path.join(ROOT, 'netlify', 'functions');

// ---------- 极简 PNG 编码器 ----------
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function encodePng(width, height, pixel) {
  const raw = Buffer.alloc(height * (width * 3 + 1));
  let off = 0;
  for (let y = 0; y < height; y++) {
    raw[off++] = 0; // filter: none
    for (let x = 0; x < width; x++) {
      const [r, g, b] = pixel(x, y);
      raw[off++] = r & 0xff;
      raw[off++] = g & 0xff;
      raw[off++] = b & 0xff;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type: RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---------- 图片内容：白色边框 + 对角渐变 ----------
const lerp = (a, b, t) => Math.round(a + (b - a) * t);

function makeImage(c1, c2) {
  const W = 240, H = 160, B = 6;
  return encodePng(W, H, (x, y) => {
    if (x < B || y < B || x >= W - B || y >= H - B) return [255, 255, 255];
    const t = (x + y) / (W + H);
    return [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];
  });
}

// ---------- 生成 Function 源码 ----------
function functionSource(imageB64, withCors) {
  const lines = [];
  lines.push(withCors
    ? '// 带 CORS 的图片接口：响应头包含 Access-Control-Allow-Origin: *'
    : '// 不带 CORS 的图片接口：响应头中没有任何跨域头');
  lines.push('// 图片由 scripts/gen-images.js 生成并内嵌为 base64');
  lines.push(`const IMAGE_BASE64 = '${imageB64}';`);
  lines.push('');
  if (withCors) {
    lines.push('const CORS_HEADERS = {');
    lines.push("  'Access-Control-Allow-Origin': '*',");
    lines.push("  'Access-Control-Allow-Methods': 'GET, OPTIONS',");
    lines.push("  'Access-Control-Allow-Headers': 'Content-Type',");
    lines.push('};');
    lines.push('');
  }
  lines.push('exports.handler = async (event) => {');
  if (withCors) {
    lines.push("  if (event.httpMethod === 'OPTIONS') {");
    lines.push("    return { statusCode: 204, headers: CORS_HEADERS, body: '' };");
    lines.push('  }');
    lines.push('  return {');
    lines.push('    statusCode: 200,');
    lines.push('    headers: {');
    lines.push("      'Content-Type': 'image/png',");
    lines.push("      'Cache-Control': 'public, max-age=3600',");
    lines.push("      'Access-Control-Allow-Origin': '*',");
    lines.push('    },');
  } else {
    lines.push('  return {');
    lines.push('    statusCode: 200,');
    lines.push('    headers: {');
    lines.push("      'Content-Type': 'image/png',");
    lines.push("      'Cache-Control': 'public, max-age=3600',");
    lines.push('    },');
  }
  lines.push('    body: IMAGE_BASE64,');
  lines.push('    isBase64Encoded: true,');
  lines.push('  };');
  lines.push('};');
  lines.push('');
  return lines.join('\n');
}

// ---------- 主流程 ----------
fs.mkdirSync(ASSETS, { recursive: true });
fs.mkdirSync(FUNCTIONS, { recursive: true });

// 图 1：暖色渐变（用于带 CORS 的接口）
const corsPng = makeImage([255, 94, 58], [255, 179, 71]);
// 图 2：冷色渐变（用于不带 CORS 的接口）
const noCorsPng = makeImage([36, 123, 255], [120, 220, 195]);

fs.writeFileSync(path.join(ASSETS, 'image-cors.png'), corsPng);
fs.writeFileSync(path.join(ASSETS, 'image-no-cors.png'), noCorsPng);

fs.writeFileSync(
  path.join(FUNCTIONS, 'image-cors.js'),
  functionSource(corsPng.toString('base64'), true)
);
fs.writeFileSync(
  path.join(FUNCTIONS, 'image-no-cors.js'),
  functionSource(noCorsPng.toString('base64'), false)
);

console.log('已生成:');
console.log('  assets/image-cors.png     (' + corsPng.length + ' bytes)');
console.log('  assets/image-no-cors.png  (' + noCorsPng.length + ' bytes)');
console.log('  netlify/functions/image-cors.js');
console.log('  netlify/functions/image-no-cors.js');
