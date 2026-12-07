/* ===================================================================
   启明芯城 后台 — 数据层
   数据存 localStorage，接口化设计：接真后端时只需替换本文件的读写实现
   =================================================================== */

const K = {
  products: 'qs_admin_products',
  orders: 'qs_admin_orders',
  customers: 'qs_admin_customers',
  articles: 'qs_admin_articles',
  settings: 'qs_admin_settings',
  session: 'qs_admin_session',
  brands: 'qs_admin_brands',
  crossref: 'qs_admin_crossref',
  crossrefDirty: 'qs_crossref_dirty',
  seeded: 'qs_admin_seeded_v6'
};

const read = (k, def) => {
  try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; }
  catch (e) { return def; }
};
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));

/* ---------- 格式化 ---------- */
const money2 = (n) => (n == null || isNaN(n) ? '0.00' : n >= 1 ? n.toFixed(2) : n.toFixed(4));
const comma = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const shortNum = (n) => n >= 10000 ? (n / 10000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, '') + '万' : comma(n);

/* ---------- 种子数据 ---------- */
const SEED_ORDERS = [
  { c: '王工', co: '深圳市恒锐电子有限公司', ph: '138****8866', st: '待发货', pm: '微信支付', items: [['C1001', 250], ['C1023', 2000]], addr: '广东省 深圳市 福田区 华强北路 1002 号赛格广场 25 楼 A 座', d: 0 },
  { c: '李经理', co: '东莞天工智能科技', ph: '135****2210', st: '待发货', pm: '对公转账', items: [['C1011', 500], ['C1024', 4000]], addr: '广东省 东莞市 长安镇 振安中路 68 号天工科技园 3 栋', d: 0 },
  { c: '陈工', co: '广州云芯物联', ph: '137****5521', st: '待收货', pm: '支付宝', items: [['C1004', 650]], addr: '广东省 广州市 天河区 天河北路 233 号中信广场', d: 1 },
  { c: '赵主管', co: '佛山顺德美的电子配套', ph: '139****7788', st: '待收货', pm: '微信支付', items: [['C1034', 100], ['C1033', 500]], addr: '广东省 佛山市 顺德区 北滘镇 工业大道', d: 2 },
  { c: '刘工', co: '深圳前海智控', ph: '186****3344', st: '已完成', pm: '微信支付', items: [['C1002', 740], ['C1016', 3000]], addr: '广东省 深圳市 南山区 前海自贸区', d: 3 },
  { c: '周经理', co: '惠州华阳通用', ph: '158****9900', st: '已完成', pm: '对公转账', items: [['C1015', 200]], addr: '广东省 惠州市 仲恺高新区 和畅五路', d: 3 },
  { c: '吴工', co: '中山古镇灯饰方案', ph: '133****1234', st: '已完成', pm: '支付宝', items: [['C1012', 2500], ['C1027', 1500]], addr: '广东省 中山市 古镇镇 灯饰大道', d: 4 },
  { c: '郑工', co: '珠海格力电器研发', ph: '189****4455', st: '待付款', pm: '待支付', items: [['C1003', 250]], addr: '广东省 珠海市 香洲区 金鸡西路', d: 4 },
  { c: '孙工', co: '深圳创维-RGB', ph: '150****6677', st: '已完成', pm: '微信支付', items: [['C1037', 100], ['C1038', 200]], addr: '广东省 深圳市 宝安区 石岩街道', d: 5 },
  { c: '马工', co: '广州视源股份', ph: '136****8899', st: '已取消', pm: '微信支付', items: [['C1031', 1000]], addr: '广东省 广州市 黄埔区 科学城', d: 5 },
  { c: '胡工', co: '东莞华为机器', ph: '134****2200', st: '已完成', pm: '对公转账', items: [['C1009', 2500], ['C1010', 3000]], addr: '广东省 东莞市 松山湖', d: 6 },
  { c: '林工', co: '深圳大疆创新', ph: '188****3311', st: '待发货', pm: '支付宝', items: [['C1029', 2000], ['C1030', 5000]], addr: '广东省 深圳市 南山区 高新南九道', d: 0 },
  { c: '黄经理', co: '惠州比亚迪电子', ph: '159****4433', st: '已完成', pm: '对公转账', items: [['C1021', 5000], ['C1022', 3000]], addr: '广东省 惠州市 大亚湾', d: 6 },
  { c: '徐工', co: '深圳汇顶科技', ph: '185****7711', st: '待收货', pm: '微信支付', items: [['C1013', 45]], addr: '广东省 深圳市 南山区 科技园', d: 2 },
  { c: '何工', co: '中山明阳电气', ph: '132****5588', st: '退款中', pm: '微信支付', items: [['C1018', 3000]], addr: '广东省 中山市 火炬开发区', d: 1 }
];

const SEED_CUSTOMERS = [
  { n: '王工', co: '深圳市恒锐电子有限公司', ph: '138****8866', lv: '金牌', orders: 26, amt: 186420, d: '2024-03-12' },
  { n: '李经理', co: '东莞天工智能科技', ph: '135****2210', lv: '金牌', orders: 18, amt: 124800, d: '2025-01-08' },
  { n: '陈工', co: '广州云芯物联', ph: '137****5521', lv: '银牌', orders: 9, amt: 42800, d: '2025-06-20' },
  { n: '赵主管', co: '佛山顺德美的电子配套', ph: '139****7788', lv: '金牌', orders: 34, amt: 312600, d: '2023-11-02' },
  { n: '刘工', co: '深圳前海智控', ph: '186****3344', lv: '银牌', orders: 12, amt: 68400, d: '2025-09-15' },
  { n: '周经理', co: '惠州华阳通用', ph: '158****9900', lv: '金牌', orders: 21, amt: 156200, d: '2024-07-19' },
  { n: '郑工', co: '珠海格力电器研发', ph: '189****4455', lv: '普通', orders: 3, amt: 8600, d: '2026-02-11' },
  { n: '林工', co: '深圳大疆创新', ph: '188****3311', lv: '金牌', orders: 15, amt: 98400, d: '2024-12-03' }
];

const SEED_ARTICLES = [
  { t: '2026 年春节放假及发货安排', cat: '公告', st: '已发布', v: 2860, d: '2026-11-28', a: '运营中心' },
  { t: '新增 GigaDevice 全系现货，GD32 可直接替换 STM32', cat: '上新', st: '已发布', v: 1420, d: '2026-11-26', a: '采购部' },
  { t: 'DC-DC 选型：电感值到底怎么算', cat: '技术', st: '已发布', v: 3980, d: '2026-11-20', a: '技术支持' },
  { t: 'BOM 配单支持替代料推荐，附风险等级说明', cat: '服务', st: '已发布', v: 960, d: '2026-11-15', a: '运营中心' },
  { t: '贴片电容直流偏压下的容值衰减，选型别只看标称值', cat: '技术', st: '草稿', v: 0, d: '2026-12-02', a: '技术支持' },
  { t: '12 月账期客户对账通知', cat: '公告', st: '草稿', v: 0, d: '2026-12-03', a: '财务部' }
];

/* ---------- 初始化 ---------- */
function seedIfEmpty() {
  if (localStorage.getItem(K.seeded)) return;

  /* 商品：从公开商品库复制，补后台字段 */
  /* 故意压低几个型号的库存，让「库存预警」有演示样本 */
  const LOW = { C1011: 3200, C1016: 1800, C1022: 860, C1033: 450, C1014: 2600 };
  const prods = (typeof PRODUCTS !== 'undefined' ? PRODUCTS : []).map((p, i) => ({
    id: p.id, name: p.name, brand: p.brand, brandCn: p.brandCn,
    cat: p.cat, cat2: p.cat2, cat3: p.cat3, art: p.art, pkg: p.pkg, mpq: p.mpq, unit: p.unit,
    price: p.price, stock: LOW[p.id] != null ? LOW[p.id] : p.stock, sold: p.sold, flags: p.flags || [],
    /* 新增：订货库存 / 货期 / 阶梯价 / 自定义标签 / 图片 / 配套产品 */
    orderStock: p.orderStock || 0,
    leadTime: p.leadTime || '',
    ladder: p.ladder || L(p.price),
    tags: p.tags || [],
    images: p.images || [],
    accessories: p.accessories || [],
    params: p.params, desc: p.desc,
    status: i % 13 === 12 ? '下架' : '上架',
    doc: 'assets/docs/' + p.id + '.pdf',
    updated: new Date(Date.now() - i * 36e5 * 7).toISOString().slice(0, 10)
  }));
  write(K.products, prods);

  /* 订单 */
  const orders = SEED_ORDERS.map((o, i) => {
    const items = o.items.map(([id, qty]) => {
      const p = prods.find((x) => x.id === id) || prods[0];
      return { id, name: p.name, brand: p.brand, pkg: p.pkg, qty, price: p.price };
    });
    const goods = items.reduce((s, x) => s + x.price * x.qty, 0);
    const dt = new Date(Date.now() - o.d * 864e5 - i * 36e5);
    return {
      id: 'QS' + dt.toISOString().slice(0, 10).replace(/-/g, '') + String(1000 + i).slice(-4),
      customer: o.c, company: o.co, phone: o.ph,
      items, goods: +goods.toFixed(2),
      freight: goods >= 99 ? 0 : 12,
      total: +(goods + (goods >= 99 ? 0 : 12)).toFixed(2),
      status: o.st, payMethod: o.pm,
      addr: o.addr,
      express: o.st === '待收货' || o.st === '已完成' ? { company: '顺丰速运', no: 'SF' + (7300000000 + i * 137) } : null,
      createdAt: dt.toISOString().slice(0, 16).replace('T', ' ')
    };
  });
  write(K.orders, orders);
  /* 品牌：把前台内置的 16 个品牌转成可管理的品牌记录 */
  const seedBrands = (typeof BRANDS !== 'undefined' ? BRANDS : []).map((b, i) => ({
    id: 'B' + (1001 + i),
    name: b.name,
    cn: b.cn || '',
    en: b.en || b.name,
    origin: b.origin || '',
    site: b.site || '',
    main: b.main || [],
    desc: b.desc || '',
    logo: b.logo ? b.logo : '',                 // 清单里的真实 LOGO；没有就前台用字标
    certs: [],                                   // 授权代理证书（图片/PDF）
    status: '启用',
    createdAt: new Date(Date.now() - i * 864e5).toISOString().slice(0, 10)
  }));
  /* 商品里出现、但内置品牌库没有的（AMS / Luxshare 等），也自动建档，
     否则上架时品牌下拉选不中，商品会变成「无品牌」 */
  (typeof PRODUCTS !== 'undefined' ? PRODUCTS : []).forEach((p) => {
    if (!p.brand) return;
    if (seedBrands.some((b) => b.name === p.brand)) return;
    seedBrands.push({
      id: 'B' + (2000 + seedBrands.length),
      name: p.brand,
      cn: p.brandCn || '',
      en: p.brand,
      origin: (typeof BRAND_MAP !== 'undefined' && BRAND_MAP[p.brand] && BRAND_MAP[p.brand].origin) || '',
      site: '',
      main: [],
      desc: '',
      logo: (typeof BRAND_MAP !== 'undefined' && BRAND_MAP[p.brand] && BRAND_MAP[p.brand].logo) || '',
      certs: [],
      status: '启用',
      createdAt: new Date().toISOString().slice(0, 10)
    });
  });
  write(K.brands, seedBrands);

  write(K.customers, SEED_CUSTOMERS);
  write(K.articles, SEED_ARTICLES);
  write(K.settings, {
    shopName: '启明芯城 CHIPSTAR',
    domain: 'www.chipstar.cn',
    tel: '400-826-1120',
    email: 'sales@chipstar.cn',
    address: '深圳市福田区华强北路 1002 号赛格广场 25 楼',
    freeShip: 99, shipFee: 12,
    pay: { wx: true, ali: true, bank: true, credit: false },
    ship: { sf: true, sfe: true, pick: true },
    lowStock: 5000
  });
  localStorage.setItem(K.seeded, '1');
  syncBrandsToFront();
}

/* 品牌改动同步给前台（前台 app.js 读 qs_front_brands） */
function syncBrandsToFront() {
  try {
    const list = read(K.brands, []).filter((b) => b.status !== '停用');
    localStorage.setItem('qs_front_brands', JSON.stringify(list));
  } catch (e) { /* ignore */ }
}

/* ---------- API ---------- */
const DB = {
  /* 商品 */
  products() { return read(K.products, []); },
  saveProducts(list) { write(K.products, list); },
  product(id) { return DB.products().find((p) => p.id === id); },
  upsertProduct(p) {
    const list = DB.products();
    const i = list.findIndex((x) => x.id === p.id);
    p.updated = new Date().toISOString().slice(0, 10);
    if (i >= 0) list[i] = { ...list[i], ...p };
    else list.unshift(p);
    DB.saveProducts(list);
    syncToFront();
    pushProduct(p);
    return p;
  },
  deleteProduct(id) {
    DB.saveProducts(DB.products().filter((p) => p.id !== id));
    syncToFront();
    pushDelete('products', id);
  },
  toggleProduct(id) {
    const list = DB.products();
    const p = list.find((x) => x.id === id);
    if (p) { p.status = p.status === '上架' ? '下架' : '上架'; DB.saveProducts(list); syncToFront(); pushProduct(p); }
    return p;
  },
  nextProductId() {
    const nums = DB.products().map((p) => +String(p.id).replace(/\D/g, '')).filter((n) => !isNaN(n));
    return 'C' + (Math.max(1000, ...nums) + 1);
  },

  /* 品牌 */
  brands() { return read(K.brands, []); },
  saveBrands(list) { write(K.brands, list); syncBrandsToFront(); },
  brand(id) { return DB.brands().find((b) => b.id === id); },
  brandByName(name) { return DB.brands().find((b) => b.name === name); },
  upsertBrand(b) {
    const list = DB.brands();
    const i = list.findIndex((x) => x.id === b.id);
    if (i >= 0) list[i] = { ...list[i], ...b };
    else list.unshift(b);
    DB.saveBrands(list);
    pushBrand(b);
    return b;
  },
  deleteBrand(id) {
    DB.saveBrands(DB.brands().filter((b) => b.id !== id));
    pushDelete('brands', id);
  },
  nextBrandId() {
    const nums = DB.brands().map((b) => +String(b.id).replace(/\D/g, '')).filter((n) => !isNaN(n));
    return 'B' + (Math.max(1000, ...nums) + 1);
  },
  brandProductCount(name) {
    return DB.products().filter((p) => p.brand === name).length;
  },

  /* 替代对照表：queryPn 是客户会搜的型号（可以不在商品库），altId 指向已上架商品 */
  crossref() { return read(K.crossref, []); },
  saveCrossref(list) { write(K.crossref, list); },
  crossrefRow(id) { return DB.crossref().find((r) => r.id === id); },
  upsertCrossref(r) {
    const list = DB.crossref();
    const i = list.findIndex((x) => x.id === r.id);
    if (i >= 0) list[i] = { ...list[i], ...r };
    else list.unshift(r);
    DB.saveCrossref(list);
    pushCrossref(r);
    return r;
  },
  deleteCrossref(id) {
    DB.saveCrossref(DB.crossref().filter((r) => r.id !== id));
    pushCrossrefDelete(id);
  },
  nextCrossrefId() {
    return 'cr' + Math.random().toString(16).slice(2, 8);
  },

  /* 订单 */
  orders() { return read(K.orders, []); },
  saveOrders(list) { write(K.orders, list); },
  order(id) { return DB.orders().find((o) => o.id === id); },
  updateOrder(id, patch) {
    const list = DB.orders();
    const o = list.find((x) => x.id === id);
    if (o) Object.assign(o, patch);
    DB.saveOrders(list);
    return o;
  },
  shipOrder(id, company, no) {
    return DB.updateOrder(id, { status: '待收货', express: { company, no } });
  },

  /* 客户 / 内容 / 设置 */
  customers() { return read(K.customers, []); },
  articles() { return read(K.articles, []); },
  saveArticles(list) { write(K.articles, list); },
  settings() { return read(K.settings, {}); },
  saveSettings(s) { write(K.settings, { ...DB.settings(), ...s }); },

  /* 统计 */
  stats() {
    const orders = DB.orders();
    const prods = DB.products();
    const today = new Date().toISOString().slice(0, 10);
    const todayOrders = orders.filter((o) => o.createdAt.slice(0, 10) === today && o.status !== '已取消');
    const todayAmt = todayOrders.reduce((s, o) => s + o.total, 0);
    const waitShip = orders.filter((o) => o.status === '待发货').length;
    const waitPay = orders.filter((o) => o.status === '待付款').length;
    const lowStock = prods.filter((p) => p.stock > 0 && p.stock < 5000).length;
    const totalAmt = orders.filter((o) => o.status !== '已取消').reduce((s, o) => s + o.total, 0);
    return { todayOrders: todayOrders.length, todayAmt, waitShip, waitPay, lowStock, totalAmt, orderCount: orders.length, prodCount: prods.length };
  },

  /* 近 7 天销售 */
  sales7() {
    const orders = DB.orders().filter((o) => o.status !== '已取消' && o.status !== '待付款');
    const out = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 864e5);
      const key = d.toISOString().slice(0, 10);
      const list = orders.filter((o) => o.createdAt.slice(0, 10) === key);
      out.push({
        date: key.slice(5),
        amt: list.reduce((s, o) => s + o.total, 0),
        cnt: list.length
      });
    }
    return out;
  }
};

/* 把后台改动同步给前台（前台会读这个键覆盖静态数据） */
function syncToFront() {
  /* 全量同步：以前只传了十几个字段，导致 cat3 / 标签 / 图片 / 配套产品 /
     订货库存 / 自定义阶梯价 全都同步不到前台（后台改了前台没反应）。
     现在整个对象一起传，只剔掉后台内部字段。 */
  const list = DB.products().map((p) => {
    const o = { ...p };
    delete o.updated;
    return o;
  });

  try {
    localStorage.setItem('qs_front_products', JSON.stringify(list));
  } catch (e) {
    /* 图片是 dataURL，多了会超出 localStorage 容量（约 5MB）。
       一旦抛 QuotaExceeded 就整个 setItem 失败，前台永远看不到改动。
       这里降级：先剔除图片再存，保证价格/品牌/分类这些关键信息能同步过去。 */
    try {
      const slim = list.map((p) => ({ ...p, images: [] }));
      localStorage.setItem('qs_front_products', JSON.stringify(slim));
      toast2('图片过多，已暂存其余信息（图片需等服务器上线后才能同步）', 'err');
    } catch (e2) {
      console.warn('前台同步失败，localStorage 空间不足', e2);
    }
  }
}

/* ---------- 云端（Cloudflare Workers + D1 + R2） ----------
   后台仍以本地存储为即时读写层（不阻塞操作），
   每次保存后再异步推一份到云端，前台刷新就能读到。
   写操作一律带 Bearer token；token 由 /api/login 换取，存 localStorage。 */
const CHIPSTAR_API = 'https://qiming-api.603779789.workers.dev';

function apiToken() {
  try { return localStorage.getItem('qs_admin_token') || ''; } catch (e) { return ''; }
}

function apiHeaders(extra) {
  const h = Object.assign({}, extra || {});
  const t = apiToken();
  if (t) h.Authorization = 'Bearer ' + t;
  return h;
}

function apiExpired() {
  try { localStorage.removeItem('qs_admin_token'); } catch (e) {}
  if (typeof toast2 === 'function') toast2('登录已过期，请重新登录', 'err');
  setTimeout(() => { location.href = 'index.html'; }, 1000);
}

/* 统一请求：返回解析后的 JSON；401 直接回登录页 */
async function apiFetch(path, opts) {
  const o = Object.assign({}, opts || {});
  o.headers = apiHeaders(o.headers);
  let r;
  try {
    r = await fetch(CHIPSTAR_API + path, o);
  } catch (e) {
    return { ok: false, error: '网络不可达' };
  }
  if (r.status === 401) { apiExpired(); return null; }
  try { return await r.json(); } catch (e) { return { ok: false, error: '返回不是 JSON' }; }
}

/* 上传前压缩：长边 1200px、JPEG 质量 0.82。
   手机原图常常 3MB，压完 150KB 左右，网页显示看不出差别，上传也快。 */
function compressImage(file, maxSide, quality) {
  if (!/^image\//.test(file.type || '') || /svg/i.test(file.type || '')) return Promise.resolve(file);
  return new Promise((resolve) => {
    const objURL = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, (maxSide || 1200) / Math.max(img.width, img.height));
      /* 本来就小又不大，直接用原图 */
      if (scale > 0.98 && file.size < 300 * 1024) { URL.revokeObjectURL(objURL); resolve(file); return; }
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.width * scale));
      c.height = Math.max(1, Math.round(img.height * scale));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      c.toBlob((blob) => {
        URL.revokeObjectURL(objURL);
        if (!blob) return resolve(file);
        blob.name = (file.name || 'image').replace(/\.\w+$/, '') + '.jpg';
        resolve(blob.size < file.size ? blob : file);
      }, 'image/jpeg', quality || 0.82);
    };
    img.onerror = () => { URL.revokeObjectURL(objURL); resolve(file); };
    img.src = objURL;
  });
}

/* 上传文件，返回可访问 URL。失败抛异常，由调用方决定是否本地兜底。
   优先走 R2；R2 未开通时服务端自动落到 D1 兜底，前端不用区分。 */
async function uploadFile(file, dir) {
  const body = await compressImage(file);
  const fd = new FormData();
  fd.append('file', body, body.name || file.name || 'file');
  fd.append('dir', dir || 'misc');
  const r = await fetch(CHIPSTAR_API + '/api/upload', {
    method: 'POST',
    headers: apiHeaders(),
    body: fd
  });
  if (r.status === 401) { apiExpired(); throw new Error('登录已过期'); }
  let d = null;
  try { d = await r.json(); } catch (e) {}
  if (!d || !d.ok) throw new Error((d && d.error) || ('上传失败 HTTP ' + r.status));
  return d.url;
}

function pushProduct(p) {
  if (!p || !p.id) return;
  apiFetch('/api/products', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(p)
  }).then((d) => {
    if (d && !d.ok && typeof toast2 === 'function') toast2('云端同步失败：' + (d.error || '未知错误'), 'err');
  });
}

function pushBrand(b) {
  if (!b || !b.id) return;
  apiFetch('/api/brands', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(b)
  }).then((d) => {
    if (d && !d.ok && typeof toast2 === 'function') toast2('品牌云端同步失败：' + (d.error || '未知错误'), 'err');
  });
}

function pushDelete(table, id) {
  apiFetch('/api/' + table + '/' + encodeURIComponent(id), { method: 'DELETE' }).catch(() => {});
}

/* 推送失败就排队，下次进页面时补推。
   不然会出现「后台建好了、云端没有、客户在前台搜不到」——之前商品也踩过这个坑。 */
function crossrefDirty() { return read(K.crossrefDirty, []); }

function markDirtyJob(job) {
  const list = crossrefDirty();
  if (job.op === 'upsert') {
    const i = list.findIndex((x) => x.op === 'upsert' && x.row && x.row.id === job.row.id);
    if (i >= 0) list.splice(i, 1);
  }
  list.push(job);
  write(K.crossrefDirty, list);
}

async function flushCrossrefDirty() {
  const jobs = crossrefDirty();
  if (!jobs.length) return 0;
  const rest = [];
  for (const j of jobs) {
    const d = j.op === 'del'
      ? await apiFetch('/api/crossref/' + encodeURIComponent(j.id), { method: 'DELETE' })
      : await apiFetch('/api/crossref', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(j.row)
      });
    if (!d || !d.ok) rest.push(j);
  }
  write(K.crossrefDirty, rest);
  return jobs.length - rest.length;
}

function pushCrossref(r) {
  if (!r || !r.queryPn || !r.altId) return;
  apiFetch('/api/crossref', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(r)
  }).then((d) => {
    if (!d || !d.ok) {
      markDirtyJob({ op: 'upsert', row: r });
      if (typeof toast2 === 'function') toast2('替代关系暂未同步到云端，已排队稍后重试', 'err');
    }
  });
}

function pushCrossrefDelete(id) {
  apiFetch('/api/crossref/' + encodeURIComponent(id), { method: 'DELETE' }).then((d) => {
    /* 404 说明云端本来就没有，不用重试 */
    if (d && !d.ok) markDirtyJob({ op: 'del', id });
    else if (!d) markDirtyJob({ op: 'del', id });
  }).catch(() => markDirtyJob({ op: 'del', id }));
}

/* 订单：云端读 / 云端改状态 */
const Cloud = {
  async login(username, password) {
    return apiFetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
  },
  async loadCrossref() {
    const d = await apiFetch('/api/crossref');
    if (d && d.ok && Array.isArray(d.crossref)) {
      /* 合并本地未推送成功的改动：直接覆盖会把刚建的关系吃掉 */
      const dirty = crossrefDirty();
      const ups = dirty.filter((j) => j.op === 'upsert' && j.row).map((j) => j.row);
      const dels = new Set(dirty.filter((j) => j.op === 'del').map((j) => j.id));
      const merged = d.crossref.filter((r) => !dels.has(r.id));
      ups.forEach((r) => {
        const i = merged.findIndex((x) => x.id === r.id);
        if (i >= 0) merged[i] = r;
        else merged.push(r);
      });
      DB.saveCrossref(merged);
      return merged;
    }
    return null;
  },
  async importCrossref(rows) {
    return apiFetch('/api/crossref/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rows })
    });
  },
  async searchLog() {
    const d = await apiFetch('/api/search-log');
    return (d && d.ok) ? (d.words || []) : [];
  },
  async logout() {
    try { await apiFetch('/api/logout', { method: 'POST' }); } catch (e) {}
    try { localStorage.removeItem('qs_admin_token'); } catch (e) {}
  },
  async loadOrders() {
    const d = await apiFetch('/api/orders');
    if (d && d.ok && Array.isArray(d.orders)) {
      DB.saveOrders(d.orders);
      return d.orders;
    }
    return null;
  },
  async updateOrder(id, patch) {
    const d = await apiFetch('/api/orders/' + encodeURIComponent(id), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch)
    });
    if (d && !d.ok && typeof toast2 === 'function') toast2('订单同步失败：' + (d.error || '未知'), 'err');
    return d;
  }
};

/* ---------- Toast ---------- */
function toast2(msg, type = '') {
  let box = document.getElementById('toast-box');
  if (!box) { box = document.createElement('div'); box.id = 'toast-box'; document.body.appendChild(box); }
  const el = document.createElement('div');
  el.className = 'toast2 ' + type;
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => {
    el.style.transition = 'opacity .3s, transform .3s';
    el.style.opacity = '0'; el.style.transform = 'translateY(-8px)';
    setTimeout(() => el.remove(), 320);
  }, 2200);
}

seedIfEmpty();
