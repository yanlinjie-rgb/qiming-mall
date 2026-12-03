/* 生成演示用 datasheet PDF（纯英文，标准 PDF 1.4，无第三方依赖） */
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, 'assets/js/data.js'), 'utf8');
const PRODUCTS = eval(src + '; PRODUCTS'); // 取得产品数组

const OUT = path.join(__dirname, 'assets/docs');
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

const NAVY = '0.094 0.216 0.353';
const ORANGE = '0.980 0.439 0.102';
const GRAY = '0.545 0.580 0.627';
const LINE = '0.898 0.914 0.933';
const BLACK = '0.122 0.153 0.200';

const CAT_EN = {
  ic: 'Integrated Circuits (IC)', dis: 'Discrete Semiconductors',
  pas: 'Passive Components', con: 'Connectors',
  sen: 'Sensors', mod: 'Power Modules & Wireless', too: 'Tools & Consumables'
};

const esc = (s) => String(s).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
const ascii = (s) => /^[\x20-\x7E]+$/.test(s);

function wrap(text, maxChars) {
  const words = text.split(' ');
  const out = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > maxChars) { out.push(line.trim()); line = w; }
    else line += ' ' + w;
  }
  if (line.trim()) out.push(line.trim());
  return out;
}

function buildPDF(p) {
  const W = 595, H = 842, M = 48;
  const ops = [];
  const box = (x, y, w, h, c) => ops.push(`${c} ${x} ${y} ${w} ${h} re f`);
  const tx = (x, y, s, size, bold, color) => {
    if (color) ops.push(color + ' rg');
    ops.push(`BT /${bold ? 'F1' : 'F2'} ${size} Tf ${x} ${y} Td (${esc(s)}) Tj ET`);
    if (color) ops.push('0 0 0 rg');
  };
  const hr = (y) => box(M, y, W - M * 2, 0.8, LINE);

  /* 页眉 */
  box(0, H - 58, W, 58, NAVY);
  tx(M, H - 36, 'CHIPSTAR MALL', 16, true, '1 1 1');
  tx(W - M - 78, H - 35, 'DATASHEET', 11, false, '0.72 0.80 0.88');
  box(M, H - 74, 46, 4, ORANGE);

  /* 型号 */
  tx(M, H - 112, p.name, 24, true, NAVY);
  tx(M, H - 132, `${p.brand}  |  ${p.pkg}  |  Rev. A`, 10.5, false, GRAY);
  hr(H - 148);

  /* 基本信息 */
  let y = H - 176;
  const rows = [
    ['Product', p.name],
    ['Brand', p.brand],
    ['Category', CAT_EN[p.cat] || p.cat],
    ['Package', p.pkg],
    ['Standard Pack', `${p.mpq} pcs / reel`],
    ['Compliance', 'RoHS compliant'],
    ['Status', 'In stock (active)']
  ];
  for (const [k, v] of rows) {
    tx(M, y, k, 9.5, false, GRAY);
    tx(M + 96, y, v, 9.5, false, BLACK);
    hr(y - 6);
    y -= 22;
  }

  /* 主要参数 */
  y -= 14;
  tx(M, y, 'KEY PARAMETERS', 11, true, NAVY);
  y -= 6;
  box(M, y, 34, 2.5, ORANGE);
  y -= 20;

  const params = (p.params || []).filter(([k, v]) => ascii(k) && ascii(v));
  if (!params.length) {
    tx(M, y, 'Please refer to the official manufacturer datasheet.', 9.5, false, GRAY);
    y -= 18;
  } else {
    for (const [k, v] of params) {
      tx(M, y, k, 9.5, false, GRAY);
      tx(M + 150, y, v, 9.5, false, BLACK);
      y -= 17;
    }
  }

  /* 订购信息 */
  y -= 16;
  tx(M, y, 'ORDERING INFORMATION', 11, true, NAVY);
  y -= 6;
  box(M, y, 34, 2.5, ORANGE);
  y -= 22;
  tx(M, y, 'Part Number', 9.5, false, GRAY);
  tx(M + 96, y, p.name, 9.5, false, BLACK);
  y -= 17;
  tx(M, y, 'Unit Price', 9.5, false, GRAY);
  tx(M + 96, y, `CNY ${p.price.toFixed(4)} (1+), ladder pricing available`, 9.5, false, BLACK);

  /* 声明 */
  y -= 34;
  hr(y + 12);
  const notice = [
    'DISCLAIMER: This document is a demo datasheet generated for the CHIPSTAR MALL website template.',
    'It is NOT the official manufacturer datasheet and must NOT be used as a basis for design,',
    'production, testing or procurement decisions. Always obtain the latest datasheet from the',
    'original component manufacturer before design-in.'
  ];
  for (const line of notice) {
    tx(M, y, line, 8, false, GRAY);
    y -= 12;
  }

  box(0, 0, W, 40, '0.973 0.976 0.980');
  tx(M, 16, 'CHIPSTAR MALL  |  Electronic Components  |  www.chipstar.cn', 8, false, GRAY);
  tx(W - M - 92, 16, `Doc ID: ${p.id}-DS-A`, 8, false, GRAY);

  /* 组装 PDF */
  const content = ops.join('\n');
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    `<< /Length ${Buffer.byteLength(content, 'latin1')} >>\nstream\n${content}\nendstream`
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [];
  objs.forEach((o, i) => {
    offsets.push(Buffer.byteLength(pdf, 'latin1'));
    pdf += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xrefPos = Buffer.byteLength(pdf, 'latin1');
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (const off of offsets) {
    pdf += String(off).padStart(10, '0') + ' 00000 n \n';
  }
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;
  return Buffer.from(pdf, 'latin1');
}

let n = 0;
for (const p of PRODUCTS) {
  fs.writeFileSync(path.join(OUT, p.id + '.pdf'), buildPDF(p));
  n++;
}
console.log('generated', n, 'datasheets ->', OUT);
