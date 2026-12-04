/* 从「启明芯城品牌清单.xlsx」生成品牌专区数据
   1) data/brands.js    索引（id / 名称 / 首字母 / 是否有 logo）
   2) data/desc/X.js    按首字母分片的品牌介绍，点开品牌时按需加载
   3) brandimg/ID.jpg   品牌 logo（从参考项目 images 目录复制）
*/
const fs = require('fs');
const path = require('path');

const XLSX = process.env.BRAND_XLSX;
const IMG_SRC = process.env.BRAND_IMG;
const OUT = process.env.BRAND_OUT;

if (!XLSX || !IMG_SRC || !OUT) {
  console.error('缺少环境变量 BRAND_XLSX / BRAND_IMG / BRAND_OUT');
  process.exit(1);
}

const { execFileSync } = require('child_process');
const py = process.env.PYTHON_BIN;

/* 用 Python 读 xlsx，输出 JSON 到 stdout */
const reader = `
import openpyxl, json, sys
wb = openpyxl.load_workbook(r'''${XLSX}''', read_only=True, data_only=True)
ws = wb['品牌清单']
out = []
for r in ws.iter_rows(min_row=2, values_only=True):
    if not r or not r[1]:
        continue
    out.append({
        'id': str(r[3] or '').strip(),
        'name': str(r[1]).strip(),
        'letter': str(r[2] or '#').strip().upper(),
        'desc': str(r[4] or '').strip(),
        'img': str(r[6] or '').replace('\\\\', '/').strip(),
    })
wb.close()
json.dump(out, sys.stdout, ensure_ascii=False)
`;

const raw = execFileSync(py, ['-c', reader], { maxBuffer: 1 << 28 }).toString('utf8');
const list = JSON.parse(raw);
console.log('读入品牌:', list.length);

/* 目录准备 */
const forEM = (d) => { if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true }); };
forEM(path.join(OUT, 'data', 'desc'));
forEM(path.join(OUT, 'brandimg'));

/* 1) 索引 + 图片复制 */
const index = [];
let copied = 0, missing = 0;
const descByLetter = new Map();

for (const b of list) {
  const imgName = b.img ? path.basename(b.img) : '';
  const srcPath = imgName ? path.join(IMG_SRC, imgName) : '';
  const hasImg = srcPath && fs.existsSync(srcPath);
  if (hasImg) {
    fs.copyFileSync(srcPath, path.join(OUT, 'brandimg', imgName));
    copied++;
  } else {
    missing++;
  }
  index.push({ i: b.id, n: b.name, l: b.letter, g: hasImg ? 1 : 0 });

  if (b.desc) {
    if (!descByLetter.has(b.letter)) descByLetter.set(b.letter, {});
    descByLetter.get(b.letter)[b.id] = b.desc;
  }
}
console.log('图片复制:', copied, '缺失:', missing);

/* 2) 写索引 */
const idxPath = path.join(OUT, 'data', 'brands.js');
fs.writeFileSync(idxPath, 'window.BRANDS_DATA=' + JSON.stringify(index) + ';', 'utf8');
console.log('索引:', (fs.statSync(idxPath).size / 1024).toFixed(0), 'KB', '共', index.length, '条');

/* 3) 写介绍分片 */
let descTotal = 0;
for (const [letter, map] of descByLetter) {
  const safe = /[A-Z0-9]/.test(letter) ? letter : '_';
  const p = path.join(OUT, 'data', 'desc', safe + '.js');
  fs.writeFileSync(p,
    'window.BRAND_DESC=window.BRAND_DESC||{};Object.assign(window.BRAND_DESC,' + JSON.stringify(map) + ');',
    'utf8');
  const kb = fs.statSync(p).size / 1024;
  descTotal += kb;
  console.log('  desc/' + safe + '.js', kb.toFixed(0) + 'KB', Object.keys(map).length + '个品牌');
}
console.log('介绍分片合计:', descTotal.toFixed(0), 'KB');

/* 4) 统计文件，供页面显示 */
let descCount = 0;
for (const [, map] of descByLetter) descCount += Object.keys(map).length;
const stat = {
  total: index.length,
  withLogo: index.filter((x) => x.g).length,
  withDesc: descCount,
  letters: [...new Set(index.map((x) => x.l))].sort(),
  generatedAt: new Date().toISOString().slice(0, 19).replace('T', ' ')
};
fs.writeFileSync(path.join(OUT, 'data', 'brands-stat.js'),
  'window.BRANDS_STAT=' + JSON.stringify(stat) + ';', 'utf8');
console.log('统计:', JSON.stringify(stat).slice(0, 200));
