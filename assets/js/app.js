/* ===================================================================
   启明芯城 — 公共脚本
   1) 头部 / 页脚组件注入   2) 元器件封装 SVG 插图   3) 购物车(localStorage)
   =================================================================== */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

/* ---------- 金额格式化 ---------- */
function money(n) {
  if (n == null || isNaN(n)) return '0.00';
  if (n >= 1) return n.toFixed(2);
  if (n >= 0.1) return n.toFixed(3);
  return n.toFixed(4);
}
function intcomma(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

/* ---------- 合并后台新增的分类 ----------
   后台新增的分类写入 localStorage.qs_custom_cats，
   这里原地 push 进 CATS，导航、筛选、表单全部自动跟上。 */
(function mergeCustomCats() {
  if (typeof CATS === 'undefined') return;
  try {
    const extra = JSON.parse(localStorage.getItem('qs_custom_cats') || '[]');
    extra.forEach((c) => {
      if (!c || !c.key) return;
      if (!CATS.some((x) => x.key === c.key)) CATS.push(c);
    });
  } catch (e) { /* ignore */ }
})();

/* ---------- 与后台联动 ----------
   后台改过的商品会写入 localStorage(qs_front_products)，云端同步也写这里。
   这份列表是权威的：列表里没有的商品 = 已被后台删除，要从前台拿掉；
   没同步过（localStorage 里没有这个键）才用 data.js 的静态数据。 */
(function syncFromAdmin() {
  if (typeof PRODUCTS === 'undefined') return;
  try {
    const raw = localStorage.getItem('qs_front_products');
    if (raw == null) return;
    const saved = JSON.parse(raw);
    if (!Array.isArray(saved)) return;
    const byId = {};
    saved.forEach((sp) => { if (sp && sp.id) byId[sp.id] = sp; });
    /* data.js 里有的商品：在列表里就合并字段（保留 weight 等云端表没存的字段），不在就删掉 */
    for (let i = PRODUCTS.length - 1; i >= 0; i--) {
      const hit = byId[PRODUCTS[i].id];
      if (!hit) { PRODUCTS.splice(i, 1); continue; }
      Object.assign(PRODUCTS[i], hit);
      delete byId[PRODUCTS[i].id];
    }
    /* 后台新增、data.js 里没有的商品：追加 */
    Object.keys(byId).forEach((id) => {
      const sp = byId[id];
      if (sp.status !== '下架') PRODUCTS.push(sp);
    });
    for (let i = PRODUCTS.length - 1; i >= 0; i--) {
      if (PRODUCTS[i].status === '下架') PRODUCTS.splice(i, 1);
    }
  } catch (e) { /* 忽略，回退到静态数据 */ }
})();

/* 品牌同步：region（国产/进口）等后台改的字段要能到前台，
   否则「国产品牌 / 国际品牌」筛选只能靠 data.js 里的老数据猜 */
(function syncBrands() {
  if (typeof BRANDS === 'undefined') return;
  try {
    const raw = localStorage.getItem('qs_front_brands');
    if (raw == null) return;
    const saved = JSON.parse(raw);
    if (!Array.isArray(saved)) return;
    /* 同样以云端/后台列表为准：后台删掉的品牌，前台也要拿掉 */
    const smap = {};
    saved.forEach((sb) => { if (sb && sb.name) smap[sb.name] = sb; });
    for (let i = BRANDS.length - 1; i >= 0; i--) {
      if (!smap[BRANDS[i].name]) BRANDS.splice(i, 1);
    }
    const map = {};
    BRANDS.forEach((b) => { map[b.name] = b; });
    saved.forEach((sb) => {
      if (!sb || !sb.name) return;
      const hit = map[sb.name];
      if (hit) {
        /* 只覆盖数据字段，天面展示用不到的字段留着 */
        ['cn', 'en', 'origin', 'region', 'site', 'main', 'desc', 'logo', 'certs', 'status']
          .forEach((k) => { if (sb[k] !== undefined && sb[k] !== null) hit[k] = sb[k]; });
      } else {
        BRANDS.push(sb);
        map[sb.name] = sb;
      }
    });
  } catch (e) { /* 忽略 */ }
})();

/* ---------- 商品字段兜底 + 阶梯价初始化 ---------- */
if (typeof PRODUCTS !== 'undefined') {
  PRODUCTS.forEach((p) => {
    if (!Array.isArray(p.images)) p.images = [];          // 商品图片（后台可上传）
    if (!Array.isArray(p.tags)) p.tags = [];              // 自定义标签（SMT、扩展库…）
    if (!Array.isArray(p.accessories)) p.accessories = []; // 配套产品 id 列表
    if (p.orderStock == null) p.orderStock = 0;           // 订货库存
    if (p.leadTime == null) p.leadTime = '';              // 货期，如 "7 天"
    // 后台自定义过阶梯价就保留，只有没设置时才按单价自动生成
    if (!Array.isArray(p.ladder) || !p.ladder.length) p.ladder = L(p.price);
  });
}
/* 最小起订量 = 阶梯价第一档的起始数量（没有阶梯则 1） */
function moqOf(p) {
  if (!p || !Array.isArray(p.ladder) || !p.ladder.length) return 1;
  const n = Number(p.ladder[0][0]);
  return n > 0 ? n : 1;
}
function unitPrice(p, qty) {
  let u = p.ladder[0][1];
  for (const [q, pr] of p.ladder) if (qty >= q) u = pr;
  return u;
}

/* ---------- Toast ---------- */
function toast(msg, type = '') {
  let box = $('#toast-box');
  if (!box) { box = document.createElement('div'); box.id = 'toast-box'; document.body.appendChild(box); }
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  const icon = type === 'ok'
    ? '<svg width="16" height="16" viewBox="0 0 16 16"><path d="M3 8.5l3.2 3.2L13 5" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    : type === 'err'
      ? '<svg width="16" height="16" viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>'
      : '<svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.4" stroke="#fff" stroke-width="1.4" fill="none"/><path d="M8 5v4M8 11v.6" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>';
  el.innerHTML = icon + '<span>' + msg + '</span>';
  box.appendChild(el);
  setTimeout(() => { el.style.transition = 'opacity .3s, transform .3s'; el.style.opacity = '0'; el.style.transform = 'translateY(-8px)'; setTimeout(() => el.remove(), 320); }, 2000);
}

/* ===================================================================
   元器件封装插图（纯 SVG，无外部图片依赖）
   =================================================================== */
let _uid = 0;
const uid = () => 'g' + (++_uid);

const ART = {
  /* QFP / QFN 方型芯片 */
  ic(c) {
    const id = uid();
    let pins = '';
    for (let i = 0; i < 6; i++) {
      const y = 26 + i * 8;
      pins += `<rect x="30" y="${y - 1.5}" width="8" height="3" rx="1" fill="${c.pin}"/><rect x="82" y="${y - 1.5}" width="8" height="3" rx="1" fill="${c.pin}"/>`;
    }
    for (let i = 0; i < 5; i++) {
      const x = 42 + i * 9;
      pins += `<rect x="${x - 1.5}" y="16" width="3" height="8" rx="1" fill="${c.pin}"/><rect x="${x - 1.5}" y="68" width="3" height="8" rx="1" fill="${c.pin}"/>`;
    }
    return `<svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#3A4657"/><stop offset="1" stop-color="#1B2330"/></linearGradient></defs>
      <ellipse cx="60" cy="79" rx="32" ry="4" fill="#18375A" opacity=".08"/>
      ${pins}
      <rect x="37" y="23" width="46" height="46" rx="3.5" fill="url(#${id})"/>
      <rect x="40" y="26" width="40" height="40" rx="2" fill="none" stroke="#55637A" stroke-width=".7" opacity=".55"/>
      <circle cx="44.5" cy="30.5" r="1.9" fill="#71809A"/>
      <path d="M54 42h13M54 47h8M54 52h13" stroke="#7A889F" stroke-width="1.3" stroke-linecap="round" opacity=".85"/>
    </svg>`;
  },
  /* SOIC / SOP 双列贴片 */
  soic(c) {
    const id = uid();
    let pins = '';
    for (let i = 0; i < 4; i++) {
      const y = 33 + i * 7;
      pins += `<rect x="31" y="${y}" width="9" height="4" rx="1" fill="${c.pin}"/><rect x="80" y="${y}" width="9" height="4" rx="1" fill="${c.pin}"/>`;
    }
    return `<svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2=".8" y2="1">
        <stop offset="0" stop-color="#3A4657"/><stop offset="1" stop-color="#1B2330"/></linearGradient></defs>
      <ellipse cx="60" cy="72" rx="30" ry="3.5" fill="#18375A" opacity=".08"/>
      ${pins}
      <rect x="39" y="30" width="42" height="30" rx="2.5" fill="url(#${id})"/>
      <path d="M45 45h18M45 50h11" stroke="#7A889F" stroke-width="1.3" stroke-linecap="round" opacity=".8"/>
      <circle cx="43.5" cy="34" r="1.7" fill="#71809A"/>
    </svg>`;
  },
  /* SOT-23 三脚 */
  sot(c) {
    const id = uid();
    return `<svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#3A4657"/><stop offset="1" stop-color="#1B2330"/></linearGradient></defs>
      <ellipse cx="60" cy="74" rx="27" ry="3.4" fill="#18375A" opacity=".08"/>
      <rect x="27" y="33" width="15" height="8" rx="1.2" fill="${c.pin}"/>
      <rect x="78" y="33" width="15" height="8" rx="1.2" fill="${c.pin}"/>
      <rect x="52" y="57" width="16" height="13" rx="1.2" fill="${c.pin}"/>
      <rect x="42" y="26" width="36" height="31" rx="2.6" fill="url(#${id})"/>
      <circle cx="48.5" cy="32.5" r="1.9" fill="#71809A"/>
      <path d="M52 43h16" stroke="#7A889F" stroke-width="1.3" stroke-linecap="round" opacity=".8"/>
    </svg>`;
  },
  /* TO-220 直插功率管（带散热片） */
  to220(c) {
    const id = uid(), id2 = uid();
    let legs = '';
    for (let i = 0; i < 3; i++) {
      const x = 49 + i * 11;
      legs += `<rect x="${x}" y="45" width="4.5" height="22" rx="1" fill="${c.pin}"/>`;
    }
    return `<svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2C3646"/><stop offset="1" stop-color="#161D27"/></linearGradient>
        <linearGradient id="${id2}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C6CEDA"/><stop offset=".5" stop-color="#EDF1F6"/><stop offset="1" stop-color="#AEB8C6"/></linearGradient>
      </defs>
      <ellipse cx="60" cy="70" rx="24" ry="3.5" fill="#18375A" opacity=".08"/>
      <rect x="40" y="12" width="40" height="9" rx="1.5" fill="url(#${id2})"/>
      <rect x="58" y="6" width="4" height="8" rx="1" fill="#B7C0CD"/>
      ${legs}
      <rect x="43" y="20" width="34" height="26" rx="2" fill="url(#${id})"/>
      <path d="M50 27h20M50 32h12" stroke="#7A889F" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>
    </svg>`;
  },
  /* 贴片两脚：电阻 / 电容 / 二极管 */
  smd(c) {
    return `<svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="60" cy="68" rx="34" ry="3.4" fill="#18375A" opacity=".08"/>
      <rect x="22" y="30" width="76" height="30" rx="2" fill="#E2E8EF"/>
      <rect x="22" y="30" width="19" height="30" rx="2" fill="${c.pin}"/>
      <rect x="79" y="30" width="19" height="30" rx="2" fill="${c.pin}"/>
      <rect x="45" y="34" width="30" height="22" rx="1.5" fill="#3A4657" opacity=".92"/>
      <path d="M52 45h16" stroke="#A8B8CC" stroke-width="1.4" stroke-linecap="round" opacity=".95"/>
    </svg>`;
  },
  /* 铝电解电容 */
  cap(c) {
    const id = uid();
    return `<svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#1E3A5E"/><stop offset=".35" stop-color="#3E6E9E"/><stop offset=".7" stop-color="#1B3252"/><stop offset="1" stop-color="#122540"/></linearGradient></defs>
      <ellipse cx="60" cy="80" rx="24" ry="3.2" fill="#18375A" opacity=".08"/>
      <rect x="48" y="52" width="5" height="24" rx="1.2" fill="${c.pin}"/>
      <rect x="67" y="52" width="5" height="24" rx="1.2" fill="${c.pin}"/>
      <rect x="38" y="13" width="44" height="42" rx="5" fill="url(#${id})"/>
      <ellipse cx="60" cy="13" rx="22" ry="6" fill="#C7D2DF"/>
      <ellipse cx="60" cy="13" rx="16" ry="4.2" fill="#9FB0C4"/>
      <path d="M55 13h10M60 9v8" stroke="#5E6E82" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`;
  },
  /* 绕线功率电感 */
  ind(c) {
    const id = uid();
    return `<svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#3A4657"/><stop offset="1" stop-color="#1B2330"/></linearGradient></defs>
      <ellipse cx="60" cy="75" rx="26" ry="3.2" fill="#18375A" opacity=".08"/>
      <rect x="30" y="42" width="15" height="7" rx="1.2" fill="${c.pin}"/>
      <rect x="75" y="42" width="15" height="7" rx="1.2" fill="${c.pin}"/>
      <circle cx="60" cy="45" r="25" fill="url(#${id})"/>
      <circle cx="60" cy="45" r="17" fill="none" stroke="#B67C3A" stroke-width="2.6" opacity=".9"/>
      <circle cx="60" cy="45" r="10.5" fill="none" stroke="#C98B45" stroke-width="2.4" opacity=".8"/>
      <circle cx="60" cy="45" r="3.6" fill="#2B3544"/>
    </svg>`;
  },
  /* 无线 / 功能模块 */
  module(c) {
    const id = uid(), id2 = uid();
    return `<svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2A4E77"/><stop offset="1" stop-color="#17314F"/></linearGradient>
      <linearGradient id="${id2}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#DCE3EC"/><stop offset=".5" stop-color="#F2F5F9"/><stop offset="1" stop-color="#B9C4D2"/></linearGradient></defs>
      <ellipse cx="60" cy="73" rx="34" ry="3.5" fill="#18375A" opacity=".08"/>
      <rect x="26" y="20" width="68" height="50" rx="2.5" fill="url(#${id})"/>
      <path d="M32 70v-6M92 70v-6" stroke="${c.pin}" stroke-width="2"/>
      <g fill="#D4A24A">
        <rect x="30" y="66" width="4" height="3"/><rect x="37" y="66" width="4" height="3"/>
        <rect x="80" y="66" width="4" height="3"/><rect x="87" y="66" width="4" height="3"/>
        <rect x="31" y="24" width="4" height="3"/><rect x="87" y="24" width="4" height="3"/>
      </g>
      <path d="M74 26c5 3 5 9 0 12s-5 9 0 12" stroke="#8FA3BC" stroke-width="2" fill="none" stroke-linecap="round" opacity=".85"/>
      <rect x="34" y="30" width="30" height="28" rx="1.5" fill="url(#${id2})"/>
      <rect x="38" y="34" width="22" height="20" rx="1" fill="#C3CDDA" opacity=".7"/>
    </svg>`;
  },
  /* 排针 / 端子 */
  header(c) {
    let pins = '';
    for (let i = 0; i < 9; i++) {
      const x = 25 + i * 8.2;
      pins += `<rect x="${x}" y="22" width="4" height="26" rx=".8" fill="#D4A24A"/><rect x="${x}" y="22" width="4" height="5" rx=".8" fill="#E7BC61"/>`;
    }
    return `<svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="60" cy="70" rx="36" ry="3" fill="#18375A" opacity=".08"/>
      ${pins}
      <rect x="21" y="42" width="78" height="15" rx="1.5" fill="#20293A"/>
      <rect x="21" y="42" width="78" height="3" rx="1.5" fill="#333F52" opacity=".9"/>
      <path d="M25 52h70" stroke="#0F1622" stroke-width="1" opacity=".5"/>
    </svg>`;
  },
  /* USB Type-C 母座 */
  usb(c) {
    const id = uid();
    return `<svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#E4EAF2"/><stop offset=".5" stop-color="#B9C4D2"/><stop offset="1" stop-color="#8E9AA9"/></linearGradient></defs>
      <ellipse cx="60" cy="70" rx="28" ry="3" fill="#18375A" opacity=".08"/>
      <rect x="28" y="33" width="64" height="26" rx="13" fill="url(#${id})"/>
      <rect x="33.5" y="38" width="53" height="16" rx="8" fill="#2A3342"/>
      <rect x="37" y="42" width="31" height="8" rx="4" fill="#4A5668"/>
      <g fill="#C8D2DF"><rect x="24" y="40" width="5" height="4" rx="1"/><rect x="24" y="48" width="5" height="4" rx="1"/>
      <rect x="91" y="40" width="5" height="4" rx="1"/><rect x="91" y="48" width="5" height="4" rx="1"/></g>
    </svg>`;
  },
  /* 继电器 */
  relay(c) {
    return `<svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="60" cy="71" rx="30" ry="3" fill="#18375A" opacity=".08"/>
      <rect x="42" y="55" width="4" height="14" rx="1" fill="${c.pin}"/>
      <rect x="57" y="55" width="4" height="14" rx="1" fill="${c.pin}"/>
      <rect x="73" y="55" width="4" height="14" rx="1" fill="${c.pin}"/>
      <rect x="30" y="21" width="60" height="36" rx="2.5" fill="#1B4C8A"/>
      <rect x="30" y="21" width="60" height="10" rx="2.5" fill="#2A63A8"/>
      <rect x="37" y="35" width="46" height="16" rx="1.5" fill="#E8EDF4"/>
      <path d="M41 43h13M58 39h0M62 43h14" stroke="#2A63A8" stroke-width="1.4" stroke-linecap="round"/>
      <circle cx="58" cy="43" r="1.6" fill="#1B4C8A"/>
    </svg>`;
  },
  /* DIP 直插 */
  dip(c) {
    let pins = '';
    for (let i = 0; i < 4; i++) {
      const y = 31 + i * 9.5;
      pins += `<rect x="24" y="${y}" width="13" height="5" rx="1" fill="${c.pin}"/><rect x="83" y="${y}" width="13" height="5" rx="1" fill="${c.pin}"/>`;
    }
    return `<svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="60" cy="74" rx="30" ry="3.2" fill="#18375A" opacity=".08"/>
      ${pins}
      <rect x="36" y="26" width="48" height="40" rx="2.6" fill="#242D3B"/>
      <path d="M44 44h18M44 50h11" stroke="#7A889F" stroke-width="1.3" stroke-linecap="round" opacity=".8"/>
      <path d="M36 39a7 7 0 0 1 7-7" stroke="#5B6779" stroke-width="1.3" fill="none"/>
    </svg>`;
  },
  /* OLED 显示模块 */
  oled(c) {
    const id = uid();
    return `<svg viewBox="0 0 120 90" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2A4E77"/><stop offset="1" stop-color="#17314F"/></linearGradient></defs>
      <ellipse cx="60" cy="72" rx="30" ry="3" fill="#18375A" opacity=".08"/>
      <rect x="24" y="18" width="72" height="50" rx="2" fill="url(#${id})"/>
      <rect x="30" y="24" width="60" height="34" rx="1.5" fill="#0A0F16"/>
      <g fill="#64C8FF">
        <rect x="34" y="29" width="22" height="2.5" rx="1" opacity=".9"/>
        <rect x="34" y="34" width="34" height="2.5" rx="1" opacity=".65"/>
        <rect x="34" y="39" width="46" height="2.5" rx="1" opacity=".8"/>
        <rect x="34" y="44" width="18" height="2.5" rx="1" opacity=".5"/>
        <rect x="34" y="49" width="38" height="2.5" rx="1" opacity=".75"/>
      </g>
      <g fill="#D4A24A"><rect x="27" y="63" width="4" height="3"/><rect x="34" y="63" width="4" height="3"/><rect x="41" y="63" width="4" height="3"/><rect x="48" y="63" width="4" height="3"/></g>
    </svg>`;
  }
};

const ART_PALETTE = { pin: '#B7C1CE' };
function artSVG(kind) { return (ART[kind] || ART.ic)(ART_PALETTE); }

/* ===================================================================
   购物车
   =================================================================== */
const CART_KEY = 'qs_cart_v1';
const Cart = {
  read() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; }
  },
  write(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    Cart.badge();
  },
  add(id, qty = 1) {
    const items = Cart.read();
    const it = items.find((x) => x.id === id);
    if (it) it.qty += qty; else items.push({ id, qty });
    Cart.write(items);
    const p = findProduct(id);
    toast(`已加入购物车：${p ? p.name : id} × ${qty}`, 'ok');
  },
  setQty(id, qty) {
    const items = Cart.read();
    const it = items.find((x) => x.id === id);
    if (!it) return;
    it.qty = Math.max(1, qty);
    Cart.write(items);
  },
  remove(id) { Cart.write(Cart.read().filter((x) => x.id !== id)); },
  clear() { Cart.write([]); },
  count() { return Cart.read().reduce((s, x) => s + x.qty, 0); },
  detail() {
    return Cart.read().map((it) => {
      const p = findProduct(it.id);
      if (!p) return null;
      const u = unitPrice(p, it.qty);
      return { ...it, p, unit: u, sum: u * it.qty };
    }).filter(Boolean);
  },
  total() { return Cart.detail().reduce((s, x) => s + x.sum, 0); },
  badge() {
    const n = Cart.count();
    $$('.cart-badge').forEach((el) => {
      el.textContent = n > 99 ? '99+' : n;
      el.style.display = n ? 'flex' : 'none';
    });
  }
};

/* ===================================================================
   头部 / 导航 / 页脚 组件
   =================================================================== */
const NAV_ITEMS = [
  { href: 'index.html', text: '首页', key: 'home' },
  { href: 'products.html', text: '全部商品', key: 'products' },
  { href: 'new.html', text: '新品上市', key: 'new', tag: 'NEW' },
  { href: 'brands.html', text: '品牌专区', key: 'brand' },
  { href: 'solution.html', text: '应用方案', key: 'solution' },
  { href: 'bom.html', text: 'BOM 配单', key: 'bom' },
  { href: 'member.html', text: '会员中心', key: 'member' }
];

const ICONS = {
  cart: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M3 4h2.2l2.4 11.2a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 2-1.55L21 8H6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="10" cy="20" r="1.4" fill="currentColor"/><circle cx="18" cy="20" r="1.4" fill="currentColor"/></svg>',
  user: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="3.6" stroke="currentColor" stroke-width="1.7"/><path d="M4.5 20c.6-4 3.6-6 7.5-6s6.9 2 7.5 6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
  search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="6.4" stroke="currentColor" stroke-width="1.9"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
  dash: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><rect x="3.5" y="3.5" width="7" height="7" rx="1.4" stroke="currentColor" stroke-width="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.4" stroke="currentColor" stroke-width="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.4" stroke="currentColor" stroke-width="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.4" stroke="currentColor" stroke-width="1.6"/></svg>',
  file: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M14 3v5h5M9 13h6M9 17h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  truck: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M2 6.5h11v10H2zM13 9.5h4.6L21 13v3.5h-8z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="6.5" cy="18" r="1.8" stroke="currentColor" stroke-width="1.6"/><circle cx="17" cy="18" r="1.8" stroke="currentColor" stroke-width="1.6"/></svg>',
  shield: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M12 2.8l7.2 2.6v6c0 4.4-3 7.8-7.2 9.8-4.2-2-7.2-5.4-7.2-9.8v-6z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M8.8 12l2.3 2.3 4.2-4.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  box: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M12 2.6l8.6 4.3v10.2L12 21.4 3.4 17.1V6.9z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M3.4 6.9L12 11.2l8.6-4.3M12 11.2v10.2" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  headset: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M4 14v-2a8 8 0 0 1 16 0v2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><rect x="2.6" y="13" width="4" height="6" rx="1.6" stroke="currentColor" stroke-width="1.6"/><rect x="17.4" y="13" width="4" height="6" rx="1.6" stroke="currentColor" stroke-width="1.6"/><path d="M20 19v1.2a2.8 2.8 0 0 1-2.8 2.8H13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
};

/* ---------- 商品分类二级面板（大分类 + 子分类） ---------- */
function megaPanelHTML(c) {
  return `<div class="megapanel">
    <div class="mega-body">
      ${c.groups.map((g) => `
        <div class="mega-group">
          <h5>${g.h}<em>${g.links.length}</em></h5>
          <div class="mega-links">
            ${g.links.map((l) => `<a href="products.html?cat=${c.key}&sub=${encodeURIComponent(l)}">${l}</a>`).join('')}
          </div>
        </div>`).join('')}
    </div>
    <div class="mega-foot">
      <a href="products.html?cat=${c.key}">查看「${c.name}」全部商品<svg width="11" height="11" viewBox="0 0 10 10" fill="none"><path d="M3.5 1.5L7 5l-3.5 3.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
    </div>
  </div>`;
}

/* 面板用 fixed 定位：分类列表可滚动，absolute 会被 overflow 裁掉 */
function bindMegaPanels() {
  /* 显示由 JS 控制（不再靠 CSS :hover）。
     原因：鼠标从分类行横移到面板要跨一条极窄的缝，或者面板被推到了上方，
     途中会触发 mouseleave，:hover 立刻失效导致面板"一下就被关了"。
     改成延迟 280ms 关闭，期间只要进入面板或回到分类行就取消。 */
  const HIDE_DELAY = 280;
  let hideTimer = null;
  let curPanel = null;

  function place(li, m) {
    const r = li.getBoundingClientRect();
    const mw = m.offsetWidth;
    const vh = window.innerHeight;

    // 顶部下限：不被站点头部盖住（滚动后头部移出视口时按 8 算）
    const head = document.querySelector('.site-header') || document.querySelector('.nav');
    const floor = head ? Math.max(8, head.getBoundingClientRect().bottom) : 8;

    // 面板优先与当前分类行顶部对齐；下方空间不足时向上延伸（但不盖住头部）
    let top = Math.max(r.top, floor);
    let maxH = Math.min(520, vh - top - 10);
    if (maxH < 320) {
      maxH = Math.min(520, vh - floor - 10);
      top = Math.max(floor, Math.min(r.top, vh - maxH - 10));
    }
    let left = r.right;                       // 紧贴，不留缝
    if (left + mw > window.innerWidth - 10) left = Math.max(10, r.left - mw);

    m.style.top = top + 'px';
    m.style.left = left + 'px';
    m.style.maxHeight = Math.max(180, maxH) + 'px';
  }

  function open(li) {
    const m = li.querySelector(':scope > .megapanel');
    if (!m) return;
    clearTimeout(hideTimer);
    if (curPanel && curPanel !== m) curPanel.classList.remove('show');
    curPanel = m;
    m.classList.add('show');
    requestAnimationFrame(() => place(li, m));
  }

  function scheduleHide(m) {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      m.classList.remove('show');
      if (curPanel === m) curPanel = null;
    }, HIDE_DELAY);
  }

  document.querySelectorAll('.home-cats > li, .catpanel > li').forEach((li) => {
    if (li.dataset.megaBound) return;
    li.dataset.megaBound = '1';
    const m = li.querySelector(':scope > .megapanel');
    if (!m) return;

    li.addEventListener('mouseenter', () => open(li));
    // 鼠标移出分类行先不关，给一段缓冲
    li.addEventListener('mouseleave', () => scheduleHide(m));
    // 进入面板（包括面板左侧的透明桥接区）就取消关闭
    m.addEventListener('mouseenter', () => clearTimeout(hideTimer));
    m.addEventListener('mouseleave', () => scheduleHide(m));
    // 面板内的链接被点走时立刻收起
    m.addEventListener('click', () => {
      m.classList.remove('show');
      curPanel = null;
    });
  });

  /* 点击页面其他位置收起 */
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.megapanel') && !e.target.closest('.home-cats > li') && !e.target.closest('.catpanel > li')) {
      document.querySelectorAll('.megapanel.show').forEach((m) => m.classList.remove('show'));
      curPanel = null;
    }
  });

  /* 滚动时先收起面板，避免 fixed 面板跟丢位置 */
  if (!window.__megaScrollBound) {
    window.__megaScrollBound = 1;
    let t = null;
    window.addEventListener('scroll', () => {
      document.documentElement.classList.add('is-scrolling-panel');
      clearTimeout(t);
      t = setTimeout(() => document.documentElement.classList.remove('is-scrolling-panel'), 160);
    }, true);
  }
}

function buildHeader(activeKey) {
  const catLis = CATS.map((c, i) => `
    <li>
      <a href="products.html?cat=${c.key}">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="${c.icon}" stroke="#8D97A5" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <span>${c.name}</span>
        <svg class="arrow" width="9" height="9" viewBox="0 0 10 10" fill="none"><path d="M3.5 1.5L7 5l-3.5 3.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </a>
      ${megaPanelHTML(c)}
    </li>`).join('');

  const navLis = NAV_ITEMS.map((n) =>
    `<a href="${n.href}" class="${n.key === activeKey ? 'on' : ''}">${n.text}${n.tag ? `<span class="tag-new">${n.tag}</span>` : ''}</a>`
  ).join('');

  return `
  <div class="topbar">
    <div class="wrap">
      <div class="topbar-l">
        <span>欢迎来到启明芯城，正品元器件一站配齐</span>
        <span style="margin-left:16px" class="hot">新客首单立减 ¥30</span>
      </div>
      <div class="topbar-r">
        <a href="member.html">我的订单</a>
        <a href="member.html">我的账户</a>
        <a href="index.html#help">帮助中心</a>
        <span>服务热线 <b style="color:#fff;font-family:var(--mono)">400-826-1120</b></span>
      </div>
    </div>
  </div>

  <header class="header">
    <div class="wrap">
      <a class="brand" href="index.html">
        <img src="assets/img/logo.png" alt="CHIPSTAR 启明芯城">
        <div class="brand-cn">
          <b>启明芯城</b>
          <span>CHIPSTAR MALL</span>
        </div>
      </a>

      <div class="searchbar">
        <form class="search-form" onsubmit="return doSearch(event)">
          <select class="search-cat" aria-label="搜索范围">
            <option value="all">全部分类</option>
            ${CATS.map((c) => `<option value="${c.key}">${c.name}</option>`).join('')}
          </select>
          <input class="search-input" id="q-input" type="text" placeholder="请输入型号 / 品牌 / 关键词，如 STM32F103C8T6" autocomplete="off">
          <button class="search-btn" type="submit">${ICONS.search}<span>搜索</span></button>
        </form>
        <div class="search-hot">
          <span>热搜：</span>
          <a href="products.html?q=STM32">STM32</a>
          <a href="products.html?q=AMS1117">AMS1117</a>
          <a href="products.html?q=ESP32">ESP32</a>
          <a href="products.html?q=0805">0805 电容</a>
          <a href="products.html?q=SS34">SS34</a>
        </div>
      </div>

      <div class="header-actions">
        <a class="act" href="bom.html">${ICONS.file}<span>BOM 配单</span></a>
        <a class="act" href="login.html">${ICONS.user}<span>登录 / 注册</span></a>
        <a class="act act-cart" href="cart.html">${ICONS.cart}<span>购物车</span><i class="cart-badge">0</i></a>
      </div>
    </div>
  </header>

  <nav class="nav">
    <div class="wrap">
      <div style="position:relative;flex-shrink:0">
        <a class="nav-all" href="products.html">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M4 6.5h16M4 12h16M4 17.5h16" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/></svg>
          全部商品分类
        </a>
        <ul class="catpanel">${catLis}</ul>
      </div>
      <div class="nav-links">${navLis}</div>
      <div class="nav-right">
        <span>在线客服</span>
        <span><b>09:00 - 18:30</b></span>
      </div>
    </div>
  </nav>`;
}

function buildFooter() {
  return `
  <footer class="footer">
    <div class="f-service">
      <div class="wrap">
        <div class="item"><div class="ico">${ICONS.shield}</div><div><h4>原厂正品 假一赔十</h4><p>授权渠道直供，可提供 COC 与追溯</p></div></div>
        <div class="item"><div class="ico">${ICONS.box}</div><div><h4>一件起订 拆零供应</h4><p>研发打样与小批量生产同样支持</p></div></div>
        <div class="item"><div class="ico">${ICONS.truck}</div><div><h4>16:00 前下单 当天发货</h4><p>顺丰 / 京东 / 德邦，全国次日达</p></div></div>
        <div class="item"><div class="ico">${ICONS.headset}</div><div><h4>工程师技术支持</h4><p>选型替代、封装确认、失效分析</p></div></div>
      </div>
    </div>
    <div class="f-main">
      <div class="wrap">
        <div class="f-col f-about f-brand">
          <img src="assets/img/logo.png" alt="CHIPSTAR">
          <p>启明芯城（CHIPSTAR）是面向研发与中小批量生产的电子元器件现货商城，覆盖集成电路、分立器件、被动元件、连接器与传感器，支持 BOM 一键配单与拆零供应。</p>
        </div>
        <div class="f-col">
          <h5>购物指南</h5>
          <a href="help-flow.html" target="_blank" rel="noopener">购物流程</a><a href="help-member.html" target="_blank" rel="noopener">会员权益</a><a href="help-faq.html" target="_blank" rel="noopener">常见问题</a><a href="help-pay.html" target="_blank" rel="noopener">支付方式</a>
        </div>
        <div class="f-col">
          <h5>配送与售后</h5>
          <a href="help-freight.html" target="_blank" rel="noopener">配送与运费</a><a href="help-invoice.html" target="_blank" rel="noopener">发票说明</a><a href="help-return.html" target="_blank" rel="noopener">退换货政策</a><a href="help-quality.html" target="_blank" rel="noopener">质量承诺</a>
        </div>
        <div class="f-col">
          <h5>商家服务</h5>
          <a href="bom.html" target="_blank" rel="noopener">BOM 配单</a><a href="help-sample.html" target="_blank" rel="noopener">样品申请</a><a href="help-inquiry.html" target="_blank" rel="noopener">批量询价</a><a href="help-supplier.html" target="_blank" rel="noopener">成为供应商</a>
        </div>
        <div class="f-col f-contact">
          <h5>联系我们</h5>
          <div class="tel">400-826-1120</div>
          <div class="tel-sub">周一至周六 09:00 - 18:30</div>
          <p style="font-size:13.5px;color:var(--text-2);margin-top:8px;line-height:1.9">
            邮箱：sales@chipstar.cn<br>
            地址：深圳市福田区华强北路
          </p>
        </div>
      </div>
    </div>
    <div class="f-bottom">
      <div class="wrap">
        <span>© 2026 启明芯城 CHIPSTAR MALL 版权所有</span>
        <span>粤ICP备 2026000000 号-1</span>
        <span>增值电信业务经营许可证：粤B2-20260000</span>
        <a href="#">用户协议</a>
        <a href="#">隐私政策</a>
      </div>
    </div>
  </footer>`;
}

/* ---------- 品牌字标（代替图片 logo，按官方主色生成） ---------- */
function brandLogo(name, size = 48, radius = 8) {
  const c = (typeof BRAND_COLOR !== 'undefined' && BRAND_COLOR[name]) || '#18375A';
  const len = String(name).length;
  const fs = len <= 2 ? size * 0.35 : len <= 5 ? size * 0.25 : len <= 8 ? size * 0.195 : size * 0.16;
  const pad = len > 5 ? 9 : 5;
  const ls = len > 6 ? '-0.4px' : '-0.7px';
  return `<span class="bl-mini" style="height:${size}px;min-width:${size}px;padding:0 ${pad}px;border-radius:${radius}px;background:linear-gradient(140deg,${c} 0%,${c}d9 62%,${c}b3 100%);font-size:${fs}px;letter-spacing:${ls}">${name}</span>`;
}

/* ---------- 品牌字标（无 logo 图片时的兜底：白底 + 品牌色粗字） ---------- */
function brandWordmark(name) {
  const c = (typeof BRAND_COLOR !== 'undefined' && BRAND_COLOR[name]) || '#18375A';
  const len = String(name).length;
  const fs = len <= 2 ? 21 : len <= 4 ? 18 : len <= 6 ? 15.5 : 13.5;
  return `<span class="bc-word" style="color:${c};font-size:${fs}px">${name}</span>`;
}

/* ---------- 搜索 ---------- */
function doSearch(e) {
  e.preventDefault();
  const q = $('#q-input').value.trim();
  const cat = $('.search-cat').value;
  const url = 'products.html?q=' + encodeURIComponent(q) + (cat !== 'all' ? '&cat=' + cat : '');
  location.href = url;
  return false;
}

/* ---------- 商品卡片 ---------- */
function cardHTML(p) {
  const flagMap = { hot: ['HOT', 'flag-hot'], new: ['NEW', 'flag-new'] };
  const flags = (p.flags || []).map((f) => flagMap[f] ? `<span class="flag ${flagMap[f][1]}">${flagMap[f][0]}</span>` : '').join('');
  const stockCls = p.stock === 0 ? 'out' : p.stock < 5000 ? 'low' : '';
  const shortNum = (n) => n >= 10000 ? (n / 10000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, '') + ' 万' : intcomma(n);
  const stockTxt = p.stock === 0 ? '暂时缺货' : `${shortNum(p.stock)}${p.unit}`;
  return `
  <div class="card p-card">
    <a class="p-thumb" href="product.html?id=${p.id}">
      <div class="p-flags">${flags}<span class="flag flag-rohs">RoHS</span></div>
      ${artSVG(p.art)}
    </a>
    <div class="p-body">
      <div class="p-brand">${p.brand}</div>
      <a href="product.html?id=${p.id}"><h3 class="p-name">${p.name}</h3></a>
      <div class="p-meta">${p.pkg} · ${p.params.slice(0, 2).map((x) => x[0] + ' ' + x[1]).join(' / ')}</div>
      <div class="p-price">
        <span class="cur">¥</span><span class="amount">${money(p.price)}</span><span class="unit">/${p.unit} 起</span>
      </div>
      <div class="p-ladder">1000+ <b>¥${money(p.price * 0.82)}</b> · 整盘 ${p.mpq} ${p.unit}</div>
      <div class="p-foot">
        <span class="stock ${stockCls}"><i class="dot"></i>现货 <b>${stockTxt}</b></span>
        <button class="add-cart" title="加入购物车" onclick="Cart.add('${p.id}',1)">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M3 4h2.2l2.4 11.2a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 2-1.55L21 8H6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.5 10.5v4M10.5 12.5h4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>
        </button>
      </div>
    </div>
  </div>`;
}

/* ---------- 注入 ---------- */
function mount(pageKey) {
  const h = $('#site-header');
  if (h) { h.innerHTML = buildHeader(pageKey); h.style.position = 'relative'; h.style.zIndex = '50'; }
  const f = $('#site-footer');
  if (f) f.innerHTML = buildFooter();
  Cart.badge();

  // 分类面板：点「全部商品分类」时展开/收起（桌面 hover 也可）
  const panel = $('.catpanel');
  if (panel) {
    const wrap = panel.parentElement;
    let pinned = false;
    $('.nav-all').addEventListener('click', () => { /* 走链接 */ });
    /* 收起也加延迟：鼠标从下拉列表横向移到二级面板时会经过边界，
       立即隐藏会让二级面板一起消失 */
    let hideT = null;
    const navShow = () => { clearTimeout(hideT); panel.style.display = 'block'; };
    const navHide = () => {
      clearTimeout(hideT);
      hideT = setTimeout(() => {
        panel.style.display = 'none';
        document.querySelectorAll('.catpanel .megapanel.show').forEach((m) => m.classList.remove('show'));
      }, 300);
    };
    wrap.addEventListener('mouseenter', navShow);
    wrap.addEventListener('mouseleave', navHide);
    panel.addEventListener('mouseenter', () => clearTimeout(hideT));
    panel.addEventListener('mouseleave', navHide);
    panel.style.display = 'none';
  }

  bindMegaPanels();
}

/* ---------- 站内链接统一在新标签页打开 ----------
   商城类站点逐页浏览时，用户希望保留搜索/筛选结果页，
   所以站内跳转（详情、品牌、分类、会员中心）一律新开标签。 */
(function openLinksInNewTab() {
  if (location.pathname.indexOf('/admin') >= 0) return;   // 后台保持当前页跳转
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;  // 用户自己要开新窗
    if (a.target === '_blank' || a.hasAttribute('download') || a.dataset.noblank) return;
    const href = a.getAttribute('href');
    if (!href) return;
    if (/^(javascript:|#|mailto:|tel:)/i.test(href)) return;
    // 外链交给浏览器默认行为（仍在当前页打开会让用户离开站点，这里也新开）
    const isInternal = !/^([a-z]+:)?\/\//i.test(href) || href.indexOf(location.origin) === 0;
    e.preventDefault();
    window.open(href, '_blank', 'noopener');
  }, true);
})();

document.addEventListener('DOMContentLoaded', () => {
  mount(document.body.dataset.page || '');
});
