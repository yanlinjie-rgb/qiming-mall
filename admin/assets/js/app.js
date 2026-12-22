/* ===================================================================
   启明芯城 后台 — 主程序（hash 路由 + 各模块视图）
   =================================================================== */

const el = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const IC = {
  dash: '<path d="M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-4H4zM14 8h6V4h-6z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
  box: '<path d="M12 2.6l8.6 4.3v10.2L12 21.4 3.4 17.1V6.9z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M3.4 6.9L12 11.2l8.6-4.3M12 11.2v10.2" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
  cat: '<path d="M4 6h16M4 12h16M4 18h10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  swap: '<path d="M4 8h13l-3-3M20 16H7l3 3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
  brand: '<path d="M12 2.8l8.4 4.2v6.4c0 4-3.4 6.9-8.4 8.4-5-1.5-8.4-4.4-8.4-8.4V7z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M8.8 12l2.3 2.3 4.2-4.4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>',
  stock: '<path d="M3 8h18v12H3zM3 8l2-4h14l2 4" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 12h6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  order: '<path d="M5 3.5h14v17H5z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  truck: '<path d="M2 6.5h11v10H2zM13 9.5h4.6L21 13v3.5h-8z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="6.5" cy="18" r="1.7" stroke="currentColor" stroke-width="1.6"/><circle cx="17" cy="18" r="1.7" stroke="currentColor" stroke-width="1.6"/>',
  aft: '<path d="M20.5 12a8.5 8.5 0 1 1-3-6.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M21 4v5h-5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
  user: '<circle cx="12" cy="8" r="3.5" stroke="currentColor" stroke-width="1.6"/><path d="M5 20c.6-3.8 3.4-5.7 7-5.7s6.4 1.9 7 5.7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M14 3v5h5M9 13h6M9 17h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  set: '<circle cx="12" cy="12" r="2.8" stroke="currentColor" stroke-width="1.6"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>'
};
const svgIc = (p, s = 16) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none">${p}</svg>`;

/* ---------- 菜单 ---------- */
const MENUS = [
  { g: '概览', items: [{ k: 'dashboard', t: '仪表盘', ic: IC.dash }] },
  {
    g: '商品', items: [
      { k: 'products', t: '商品管理', ic: IC.box },
      { k: 'brands', t: '品牌管理', ic: IC.brand },
      { k: 'categories', t: '分类管理', ic: IC.cat },
      { k: 'crossref', t: '替代关系', ic: IC.swap },
      { k: 'stock', t: '库存管理', ic: IC.stock, badge: () => DB.stats().lowStock }
    ]
  },
  {
    g: '交易', items: [
      { k: 'orders', t: '订单管理', ic: IC.order },
      { k: 'shipments', t: '发货管理', ic: IC.truck, badge: () => DB.stats().waitShip },
      { k: 'freight', t: '运费设置', ic: IC.set },
      { k: 'invoices', t: '开票审核', ic: IC.doc },
      { k: 'aftersales', t: '售后管理', ic: IC.aft }
    ]
  },
  { g: '客户', items: [{ k: 'customers', t: '客户管理', ic: IC.user }] },
  { g: '内容', items: [{ k: 'articles', t: '文章公告', ic: IC.doc }] },
  { g: '系统', items: [{ k: 'settings', t: '系统设置', ic: IC.set }] }
];

const TITLES = {
  dashboard: '仪表盘', products: '商品管理', brands: '品牌管理', categories: '分类管理', stock: '库存管理',
  crossref: '替代关系',
  orders: '订单管理', shipments: '发货管理', aftersales: '售后管理', freight: '运费设置', invoices: '开票审核',
  customers: '客户管理', articles: '文章公告', settings: '系统设置'
};

function renderMenu(cur) {
  el('menu').innerHTML = MENUS.map((g) => `
    <div class="mgroup">${g.g}</div>
    ${g.items.map((m) => {
      const n = m.badge ? m.badge() : 0;
      return `<a class="mitem ${m.k === cur ? 'on' : ''}" href="#/${m.k}">
        ${svgIc(m.ic)}<span>${m.t}</span>
        ${n ? `<span class="cnt">${n > 99 ? '99+' : n}</span>` : ''}
      </a>`;
    }).join('')}
  `).join('');
}

/* ---------- 路由 ---------- */
const state = { page: 1, per: 10, q: '', cat: '', status: '', ostatus: '', xq: '', sel: [], bsel: [] };

/* 订单页/仪表盘：先拉一次云端订单（30 秒内不重复拉） */
let __ordersAt = 0, __ordersLoading = false;
function maybeSyncOrders(cb) {
  if (__ordersLoading || Date.now() - __ordersAt < 30000) return;
  __ordersLoading = true;
  apiFetch('/api/orders').then((d) => {
    __ordersLoading = false;
    __ordersAt = Date.now();
    if (d && d.ok && Array.isArray(d.orders)) {
      DB.saveOrders(d.orders);
      if (typeof cb === 'function') cb();
    }
  }).catch(() => { __ordersLoading = false; });
}

function route() {
  const hash = (location.hash || '#/dashboard').replace(/^#\/?/, '');
  const key = hash.split('/')[0] || 'dashboard';
  if (key === 'orders' || key === 'shipments' || key === 'dashboard') {
    maybeSyncOrders(() => render());
  }
  if (key === 'products' || key === 'dashboard') {
    maybeLoadProducts(() => render());
  }
  if (key === 'crossref') {
    maybeLoadCrossref(() => render());
    maybeLoadMiss(() => render());
  }
  if (key === 'brands') {
    maybeLoadBrands(() => render());
  }
  if (key === 'products') {
    /* 品牌类型（region）也拉一下：替代料默认类型靠它区分国产 / 国际 */
    maybeLoadBrands(() => render());
    maybeLoadProductAlts(() => render());
  }
  const title = TITLES[key] || '仪表盘';
  renderMenu(key);
  el('crumb2').innerHTML = `<span>启明芯城</span><span>/</span><b>${title}</b>`;
  document.title = title + ' · 启明芯城商家后台';
  const V = {
    dashboard: vDashboard, products: vProducts, brands: vBrands,
    categories: vCategories, stock: vStock,
    orders: vOrders, shipments: vShipments, aftersales: vAftersales,
    customers: vCustomers, articles: vArticles, settings: vSettings, freight: vFreight, invoices: vInvoices
  }[key] || vDashboard;
  el('view').innerHTML = V() || '';
  if (typeof V.after === 'function') V.after();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', () => { state.page = 1; state.q = ''; route(); });

/* ---------- 抽屉 / 弹窗 ---------- */
function openDrawer(title, body, foot) {
  el('drawer-title').textContent = title;
  el('drawer-body').innerHTML = body;
  el('drawer-foot').innerHTML = foot || '';
  el('mask').classList.add('on');
  el('drawer').classList.add('on');
}
function closeDrawer() { el('drawer').classList.remove('on'); el('mask').classList.remove('on'); }
function openModal(title, body, foot) {
  el('modal-title').textContent = title;
  el('modal-body').innerHTML = body;
  el('modal-foot').innerHTML = foot || '';
  el('mask').classList.add('on');
  el('modal').classList.add('on');
}
function closeModal() { el('modal').classList.remove('on'); el('mask').classList.remove('on'); }
function closeAll() { closeDrawer(); closeModal(); }
/* 点遮罩：模态可以关，抽屉（商品编辑）必须点取消/保存/X 才关，避免误触丢录入 */
function onMaskClick() {
  if (el('modal').classList.contains('on')) closeModal();
}

/* ===================================================================
   仪表盘
   =================================================================== */
function vDashboard() {
  const s = DB.stats();
  const sales = DB.sales7();
  const max = Math.max(...sales.map((d) => d.amt), 1);
  const W = 660, H = 190, P = { l: 46, r: 14, t: 16, b: 26 };
  const iw = W - P.l - P.r, ih = H - P.t - P.b;
  const pts = sales.map((d, i) => [
    P.l + (sales.length === 1 ? iw / 2 : (iw * i) / (sales.length - 1)),
    P.t + ih - (d.amt / max) * ih
  ]);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  const area = `${line} L${pts[pts.length - 1][0].toFixed(1)} ${P.t + ih} L${P.l} ${P.t + ih} Z`;

  const grid = [0, .25, .5, .75, 1].map((r) => {
    const y = P.t + ih * r;
    return `<line x1="${P.l}" y1="${y}" x2="${W - P.r}" y2="${y}" stroke="#EFF2F6"/>
      <text x="${P.l - 8}" y="${y + 4}" text-anchor="end" font-size="10" fill="#8B95A3">${Math.round(max * (1 - r) / 1000)}k</text>`;
  }).join('');

  const dots = pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="#fff" stroke="#FA701A" stroke-width="2"><title>${sales[i].date}  ¥${money2(sales[i].amt)}</title></circle>`).join('');
  const xlabels = sales.map((d, i) => `<text x="${pts[i][0]}" y="${H - 6}" text-anchor="middle" font-size="10" fill="#8B95A3">${d.date}</text>`).join('');

  const orders = DB.orders();
  const byStatus = ['待付款', '待发货', '待收货', '已完成', '已取消', '退款中'].map((k) => ({
    k, n: orders.filter((o) => o.status === k).length
  }));
  const maxSt = Math.max(...byStatus.map((x) => x.n), 1);
  const stColor = { 待付款: '#FA701A', 待发货: '#2B6CB0', 待收货: '#8A6A2E', 已完成: '#12A05C', 已取消: '#B4BCC7', 退款中: '#E23B2E' };

  const recent = orders.slice(0, 6);
  const hot = [...DB.products()].sort((a, b) => b.sold - a.sold).slice(0, 5);
  const maxSold = Math.max(...hot.map((x) => x.sold), 1);

  return `
  <div class="page-head">
    <div>
      <h1>仪表盘</h1>
      <div class="desc">数据截至 ${new Date().toLocaleString('zh-CN', { hour12: false }).slice(0, 16)} · 演示数据</div>
    </div>
    <div class="acts">
      <a class="btn btn-ghost" href="#/orders">查看订单</a>
      <a class="btn btn-primary" href="#/products">新增商品</a>
    </div>
  </div>

  <div class="stats">
    <div class="stat">
      <div class="ico-bg">${svgIc(IC.order, 17)}</div>
      <div class="lb">今日订单</div>
      <div class="vl">${s.todayOrders}<small>笔</small></div>
      <div class="df up">较昨日 <b>+12.5%</b></div>
    </div>
    <div class="stat">
      <div class="ico-bg">${svgIc('<path d="M12 3v18M17 7.5c0-1.7-2.2-3-5-3s-5 1.3-5 3 2.2 3 5 3 5 1.3 5 3-2.2 3-5 3-5-1.3-5-3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>', 17)}</div>
      <div class="lb">今日销售额</div>
      <div class="vl">¥${money2(s.todayAmt)}</div>
      <div class="df up">较昨日 <b>+8.3%</b></div>
    </div>
    <div class="stat">
      <div class="ico-bg">${svgIc(IC.truck, 17)}</div>
      <div class="lb">待发货</div>
      <div class="vl">${s.waitShip}<small>笔</small></div>
      <div class="df"><a href="#/shipments" style="color:#2B6CB0">去处理 →</a></div>
    </div>
    <div class="stat">
      <div class="ico-bg">${svgIc(IC.stock, 17)}</div>
      <div class="lb">库存预警</div>
      <div class="vl">${s.lowStock}<small>款</small></div>
      <div class="df"><a href="#/stock" style="color:#FA701A">查看详情 →</a></div>
    </div>
  </div>

  <div style="display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:12px;margin-bottom:12px">
    <div class="card">
      <div class="card-head">
        <h3>近 7 天销售额</h3>
        <span class="more">合计 ¥${money2(sales.reduce((a, b) => a + b.amt, 0))}</span>
      </div>
      <div class="card-body" style="padding:10px 8px 4px">
        <div class="chart-box">
          <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto">
            <defs><linearGradient id="areaG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#FA701A" stop-opacity=".22"/>
              <stop offset="1" stop-color="#FA701A" stop-opacity="0"/>
            </linearGradient></defs>
            ${grid}
            <path d="${area}" fill="url(#areaG)"/>
            <path d="${line}" stroke="#FA701A" stroke-width="2" fill="none" stroke-linejoin="round"/>
            ${dots}${xlabels}
          </svg>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-head"><h3>订单状态分布</h3><span class="more">共 ${orders.length} 笔</span></div>
      <div class="card-body">
        ${byStatus.map((x) => `
          <div class="bar-row">
            <span class="nm">${x.k}</span>
            <span class="bar"><i style="width:${(x.n / maxSt) * 100}%;background:${stColor[x.k]}"></i></span>
            <span class="vl">${x.n}</span>
          </div>`).join('')}
      </div>
    </div>
  </div>

  <div style="display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:12px">
    <div class="card">
      <div class="card-head"><h3>最近订单</h3><a class="more" href="#/orders">全部订单 →</a></div>
      <div class="tbl-wrap">
        <table class="tbl">
          <thead><tr><th>订单号</th><th>客户</th><th>金额</th><th>状态</th><th>时间</th></tr></thead>
          <tbody>
            ${recent.map((o) => `<tr style="cursor:pointer" onclick="viewOrder('${o.id}')">
              <td class="num" style="font-size:12px">${o.id}</td>
              <td>${esc(o.customer)}<br><span style="font-size:11px;color:#8B95A3">${esc(o.company)}</span></td>
              <td class="num">¥${money2(o.total)}</td>
              <td>${badgeOf(o.status)}</td>
              <td style="font-size:12px;color:#8B95A3">${o.createdAt.slice(5)}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-head"><h3>热销商品</h3><a class="more" href="#/products">商品管理 →</a></div>
      <div class="card-body">
        ${hot.map((p, i) => `
          <div class="bar-row">
            <span class="nm" style="width:22px;color:#8B95A3;font-family:var(--mono)">${i + 1}</span>
            <span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12.5px">${esc(p.name)}</span>
            <span class="vl">${shortNum(p.sold)}</span>
          </div>`).join('')}
      </div>
    </div>
  </div>`;
}

function badgeOf(st) {
  const mm = Object.assign({ 已退款: 'off', 上架: 'on', 下架: 'off' }, ORD_BADGE);
  const k = normStatus(st);
  return `<span class="badge ${mm[k] || 'off'}">${esc(ordName(k))}</span>`;
}

/* ===================================================================
   商品管理
   =================================================================== */
function filteredProducts() {
  let list = DB.products();
  if (state.q) {
    const q = state.q.toLowerCase();
    list = list.filter((p) => (p.name + ' ' + p.brand + ' ' + p.id + ' ' + p.pkg).toLowerCase().includes(q));
  }
  if (state.cat) list = list.filter((p) => p.cat === state.cat);
  if (state.status) list = list.filter((p) => p.status === state.status);
  return list;
}

function vProducts() {
  const all = filteredProducts();
  const pages = Math.max(1, Math.ceil(all.length / state.per));
  if (state.page > pages) state.page = pages;
  const list = all.slice((state.page - 1) * state.per, state.page * state.per);
  const total = DB.products().length;

  return `
  <div class="page-head">
    <div>
      <h1>商品管理</h1>
      <div class="desc">共 ${total} 款商品，当前筛选 ${all.length} 款</div>
    </div>
    <div class="acts">
      <button class="btn btn-ghost" onclick="toast2('演示环境：批量导入支持 Excel 模板')">批量导入</button>
      <button class="btn btn-primary" onclick="editProduct()">
        ${svgIc('<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>', 15)}
        新增商品
      </button>
    </div>
  </div>

  <div class="card">
    <div class="toolbar2">
      <div class="search2">
        ${svgIc('<circle cx="11" cy="11" r="6.2" stroke="currentColor" stroke-width="1.7"/><path d="M16 16l4 4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>', 14)}
        <input class="input" id="fq" placeholder="型号 / 品牌 / 编号" value="${esc(state.q)}" onkeydown="if(event.key==='Enter')applyProdFilter()">
      </div>
      <select class="select" id="fcat" onchange="applyProdFilter()">
        <option value="">全部分类</option>
        ${CATS.map((c) => `<option value="${c.key}" ${state.cat === c.key ? 'selected' : ''}>${c.name}</option>`).join('')}
      </select>
      <select class="select" id="fst" onchange="applyProdFilter()">
        <option value="">全部状态</option>
        <option ${state.status === '上架' ? 'selected' : ''}>上架</option>
        <option ${state.status === '下架' ? 'selected' : ''}>下架</option>
      </select>
      <button class="btn btn-ghost btn-sm" onclick="state.q='';state.cat='';state.status='';state.page=1;state.sel=[];render()">重置</button>
      <div class="sp"></div>
      <span style="font-size:12.5px;color:#8B95A3">第 ${state.page} / ${pages} 页</span>
    </div>

    <div class="batch-bar" id="batch-bar" style="${state.sel.length ? '' : 'display:none'}">
      <span>已选 <b id="batch-cnt">${state.sel.length}</b> 项</span>
      <button class="btn btn-ghost btn-sm" onclick="clearSelProd()">取消选择</button>
      <div class="sp"></div>
      <button class="btn btn-ghost btn-sm" onclick="batchSetStatus('上架')">批量上架</button>
      <button class="btn btn-ghost btn-sm" onclick="batchSetStatus('下架')">批量下架</button>
      <button class="btn btn-sm" style="background:#E23B2E;color:#fff" onclick="batchDelProd()">批量删除</button>
    </div>

    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr>
          <th style="width:32px"><input type="checkbox" id="ck-all" onchange="toggleSelAllPage(this.checked)"></th>
          <th>商品</th><th>分类</th><th>封装</th><th>价格</th><th>库存</th>
          <th>状态</th><th>更新时间</th><th style="width:170px">操作</th>
        </tr></thead>
        <tbody>
          ${list.length ? list.map((p) => `
            <tr>
              <td><input type="checkbox" class="row-ck" data-id="${p.id}" ${state.sel.includes(p.id) ? 'checked' : ''} onchange="toggleSelProd('${p.id}', this.checked)"></td>
              <td>
                <div class="th-prod">
                  <span class="pic">${artSVG(p.art)}</span>
                  <div><b>${esc(p.name)}</b><span>${esc(p.brand)} · ${p.id}</span></div>
                </div>
              </td>
              <td style="font-size:12px;color:#5A6675">${(CATS.find((c) => c.key === p.cat) || {}).name || p.cat}<br><span style="color:#8B95A3">${esc(p.cat2 || '')}</span></td>
              <td style="font-size:12px">${esc(p.pkg)}</td>
              <td class="num">¥${money2(p.price)}</td>
              <td class="num" style="${p.stock < 5000 ? 'color:#E23B2E;font-weight:600' : ''}">${comma(p.stock)}</td>
              <td>${badgeOf(p.status)}</td>
              <td style="font-size:12px;color:#8B95A3">${p.updated || '-'}</td>
              <td>
                <div class="ops">
                  <button class="btn-text" onclick="editProduct('${p.id}')">编辑</button>
                  <button class="btn-text" onclick="toggleProd('${p.id}')">${p.status === '上架' ? '下架' : '上架'}</button>
                  <button class="btn-text danger" onclick="delProd('${p.id}')">删除</button>
                </div>
              </td>
            </tr>`).join('') : `<tr><td colspan="9"><div class="empty2"><h4>没有匹配的商品</h4><p>换个关键词或清空筛选条件试试</p></div></td></tr>`}
        </tbody>
      </table>
    </div>

    <div class="pager2">
      <span>共 ${all.length} 条，每页 ${state.per} 条</span>
      <div class="pgs">
        <button ${state.page === 1 ? 'disabled' : ''} onclick="state.page--;render()">上一页</button>
        ${Array.from({ length: pages }, (_, i) => i + 1).filter((n) => pages <= 7 || Math.abs(n - state.page) <= 1 || n === 1 || n === pages)
          .map((n, i, arr) => `${i && n - arr[i - 1] > 1 ? '<span style="padding:0 3px;color:#B4BCC7">…</span>' : ''}<button class="${n === state.page ? 'on' : ''}" onclick="state.page=${n};render()">${n}</button>`).join('')}
        <button ${state.page === pages ? 'disabled' : ''} onclick="state.page++;render()">下一页</button>
      </div>
    </div>
  </div>`;
}

function applyProdFilter() {
  state.q = el('fq').value.trim();
  state.cat = el('fcat').value;
  state.status = el('fst').value;
  state.page = 1;
  state.sel = [];
  render();
}
function render() {
  el('view').innerHTML = (currentView())() || '';
  syncBatchUI();
  syncBrandBatchUI();
}
function syncBrandBatchUI() {
  const all = el('bck-all');
  if (all) {
    const ids = [...document.querySelectorAll('.brow-ck')].map((c) => c.dataset.id);
    const n = ids.filter((id) => state.bsel.includes(id)).length;
    all.checked = ids.length > 0 && n === ids.length;
    all.indeterminate = n > 0 && n < ids.length;
  }
  const bar = el('brand-batch-bar');
  if (bar) bar.style.display = state.bsel.length ? '' : 'none';
  const cnt = el('brand-batch-cnt');
  if (cnt) cnt.textContent = state.bsel.length;
}
/* 同步表头复选框的勾选/半选状态与批量操作条 */
function syncBatchUI() {
  const all = el('ck-all');
  if (all) {
    const ids = [...document.querySelectorAll('.row-ck')].map((c) => c.dataset.id);
    const n = ids.filter((id) => state.sel.includes(id)).length;
    all.checked = ids.length > 0 && n === ids.length;
    all.indeterminate = n > 0 && n < ids.length;
  }
  const bar = el('batch-bar');
  if (bar) bar.style.display = state.sel.length ? '' : 'none';
  const cnt = el('batch-cnt');
  if (cnt) cnt.textContent = state.sel.length;
}

function currentView() {
  const key = ((location.hash || '#/dashboard').replace(/^#\/?/, '')).split('/')[0] || 'dashboard';
  /* 注意 brands / crossref 都要在这里，否则保存后 render() 会退回仪表盘 */
  return { dashboard: vDashboard, products: vProducts, brands: vBrands, categories: vCategories, crossref: vCrossref, stock: vStock, orders: vOrders, shipments: vShipments, aftersales: vAftersales, customers: vCustomers, articles: vArticles, settings: vSettings, freight: vFreight, invoices: vInvoices }[key] || vDashboard;
}

function toggleProd(id) {
  const p = DB.toggleProduct(id);
  toast2(`${p.name} 已${p.status}`, 'ok');
  render(); renderMenu(curKey());
}
function delProd(id) {
  const p = DB.product(id);
  openModal('删除商品', `<p style="font-size:13.5px;line-height:1.9">确定要删除 <b>${esc(p.name)}</b>（${id}）吗？<br><span style="color:#E23B2E">删除后前台将不再展示，且不可恢复。</span></p>`,
    `<button class="btn btn-ghost" onclick="closeModal()">取消</button>
     <button class="btn btn-primary" style="background:#E23B2E" onclick="doDelProd('${id}')">确认删除</button>`);
}
function doDelProd(id) { DB.deleteProduct(id); dropProductAlts([id]); closeModal(); toast2('已删除', 'ok'); render(); renderMenu(curKey()); }

/* ---------- 商品批量操作 ---------- */
function toggleSelProd(id, on) {
  if (on) { if (!state.sel.includes(id)) state.sel.push(id); }
  else state.sel = state.sel.filter((x) => x !== id);
  syncBatchUI();
}
function toggleSelAllPage(on) {
  const ids = [...document.querySelectorAll('.row-ck')].map((c) => c.dataset.id);
  if (on) ids.forEach((id) => { if (!state.sel.includes(id)) state.sel.push(id); });
  else state.sel = state.sel.filter((x) => !ids.includes(x));
  render();
}
function clearSelProd() { state.sel = []; render(); }
function batchSetStatus(st) {
  const ids = state.sel.slice();
  if (!ids.length) return;
  ids.forEach((id) => {
    const p = DB.product(id);
    if (p && p.status !== st) DB.toggleProduct(id);
  });
  toast2(`已将 ${ids.length} 个商品设为${st}`, 'ok');
  render(); renderMenu(curKey());
}
function batchDelProd() {
  const ids = state.sel.slice();
  if (!ids.length) return;
  const names = ids.slice(0, 5).map((id) => { const p = DB.product(id); return p ? p.name : id; }).join('、');
  openModal('批量删除商品',
    `<p style="font-size:13.5px;line-height:1.9">确定删除选中的 <b>${ids.length}</b> 个商品吗？<br>
     <span style="color:#5A6675">${esc(names)}${ids.length > 5 ? ' 等' : ''}</span><br>
     <span style="color:#E23B2E">删除后前台将不再展示，且不可恢复。</span></p>`,
    `<button class="btn btn-ghost" onclick="closeModal()">取消</button>
     <button class="btn btn-primary" style="background:#E23B2E" onclick="doBatchDelProd()">确认删除 ${ids.length} 个</button>`);
}
function doBatchDelProd() {
  const ids = state.sel.slice();
  ids.forEach((id) => DB.deleteProduct(id));
  dropProductAlts(ids);
  state.sel = [];
  closeModal();
  toast2(`已删除 ${ids.length} 个商品`, 'ok');
  render(); renderMenu(curKey());
}
/* 删除商品后顺手清掉它的替代料配置，避免云端残留 */
function dropProductAlts(ids) {
  const m = altMapRead();
  let ch = false;
  ids.forEach((id) => { if (m[id]) { delete m[id]; ch = true; } });
  if (!ch) return;
  altMapWrite(m);
  apiFetch('/api/settings/product_alts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ value: m })
  }).catch(() => {});
}

/* ===================================================================
   品牌管理
   =================================================================== */
/* 后台在 /admin/ 子目录，静态 LOGO 路径要补一级 */
function brandLogoURL(b) {
  const l = (b && b.logo) || '';
  if (!l) return '';
  if (/^(data:|https?:)/.test(l)) return l;
  return '../' + l.replace(/^\.\//, '');
}
let editingBrand = null;   // 正在编辑的品牌

function vBrands() {
  const list = DB.brands();
  const kw = (state.q || '').trim().toLowerCase();
  const shown = list.filter((b) => !kw
    || b.name.toLowerCase().includes(kw)
    || String(b.cn || '').includes(kw)
    || String(b.en || '').toLowerCase().includes(kw));
  const totalProducts = DB.products().length;
  const covered = DB.products().filter((p) => DB.brandByName(p.brand)).length;

  return `
  <div class="page-head">
    <div>
      <h1>品牌管理</h1>
      <div class="desc">品牌是独立主体：只有在这里建好的品牌，上架商品时才能选；客户点品牌进入品牌页</div>
    </div>
    <div class="acts">
      <input class="input" placeholder="搜索品牌" value="${esc(state.q || '')}"
             onkeydown="if(event.key==='Enter'){state.q=this.value;state.page=1;state.bsel=[];render()}"
             style="width:180px;height:34px">
      <button class="btn btn-primary" onclick="editBrand()">+ 新增品牌</button>
    </div>
  </div>

  <div class="stats" style="grid-template-columns:repeat(3,1fr)">
    <div class="stat"><div class="lb">品牌总数</div><div class="vl">${list.length}<small>个</small></div><div class="df">启用 ${list.filter((b) => b.status !== '停用').length} 个</div></div>
    <div class="stat"><div class="lb">已上架品牌</div><div class="vl">${new Set(DB.products().map((p) => p.brand)).size}<small>个</small></div><div class="df">有商品在售的品牌</div></div>
    <div class="stat"><div class="lb">商品归属率</div><div class="vl">${totalProducts ? Math.round(covered / totalProducts * 100) : 0}<small>%</small></div><div class="df">${covered} / ${totalProducts} 款商品挂在已建品牌下</div></div>
  </div>

  ${covered < totalProducts ? `
  <div class="banner-tip">
    有 ${totalProducts - covered} 款商品的品牌还没有建档，客户点不进去品牌页。
    <a href="javascript:;" onclick="state.q='';state.page=1;render()">去商品管理补齐</a>
  </div>` : ''}

  <div class="card">
    <div class="card-head"><h3>品牌列表</h3><span class="more">共 ${shown.length} 个</span></div>
    <div class="batch-bar" id="brand-batch-bar" style="margin:0 16px 10px;${state.bsel.length ? '' : 'display:none'}">
      <span>已选 <b id="brand-batch-cnt">${state.bsel.length}</b> 项</span>
      <button class="btn btn-ghost btn-sm" onclick="clearSelBrand()">取消选择</button>
      <div class="sp"></div>
      <button class="btn btn-ghost btn-sm" onclick="batchSetBrandStatus('启用')">批量启用</button>
      <button class="btn btn-ghost btn-sm" onclick="batchSetBrandStatus('停用')">批量停用</button>
      <button class="btn btn-sm" style="background:#E23B2E;color:#fff" onclick="batchDelBrand()">批量删除</button>
    </div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr>
          <th style="width:32px"><input type="checkbox" id="bck-all" onchange="toggleSelAllBrandPage(this.checked)"></th>
          <th style="width:56px">LOGO</th><th>品牌</th><th>归属地</th><th>官网</th>
          <th style="width:96px">在售商品</th><th style="width:80px">证书</th>
          <th style="width:80px">状态</th><th style="width:150px">操作</th>
        </tr></thead>
        <tbody>
          ${shown.map((b) => `
            <tr>
              <td><input type="checkbox" class="brow-ck" data-id="${b.id}" ${state.bsel.includes(b.id) ? 'checked' : ''} onchange="toggleSelBrand('${b.id}', this.checked)"></td>
              <td>
                <div class="brand-cell">
                  ${b.logo ? `<img src="${brandLogoURL(b)}" alt="">` : `<span class="bwm">${esc(b.name)}</span>`}
                </div>
              </td>
              <td>
                <div class="th-prod" style="gap:0">
                  <div><b>${esc(b.name)}</b><span>${esc(b.cn || '')}${b.en ? ' · ' + esc(b.en) : ''}</span></div>
                </div>
              </td>
              <td style="font-size:12px">${esc(b.origin || '—')}
                ${b.region === 'cn' ? '<span class="cr-tag q">国产</span>'
                  : b.region === 'import' ? '<span class="cr-tag">进口</span>'
                  : '<span class="cr-tag i" title="前台国产品牌/国际品牌筛选不包含它">未设</span>'}</td>
              <td style="font-size:12px">${b.site ? `<a href="${esc(b.site)}" target="_blank" rel="noopener" class="lnk2">${esc(b.site.replace(/^https?:\/\//, ''))}</a>` : '—'}</td>
              <td class="num">${DB.brandProductCount(b.name)}</td>
              <td class="num" style="color:${(b.certs || []).length ? '#0B6BCB' : '#B4BCC7'}">${(b.certs || []).length || '—'}</td>
              <td>${b.status === '停用' ? '<span class="badge warn">停用</span>' : '<span class="badge on">启用</span>'}</td>
              <td>
                <button class="btn-text" onclick="editBrand('${b.id}')">编辑</button>
                <button class="btn-text" onclick="viewBrandFront('${b.id}')">预览</button>
                <button class="btn-text danger" onclick="askDelBrand('${b.id}')">删除</button>
              </td>
            </tr>`).join('') || '<tr><td colspan="9"><div class="empty-row">还没有品牌，点右上角「新增品牌」开始</div></td></tr>'}
        </tbody>
      </table>
    </div>
  </div>`;
}

function viewBrandFront(id) {
  const b = DB.brand(id);
  if (!b) return;
  /* 后台在 /admin/ 子目录，brand.html 在上一级；写成 ../../ 会跑到仓库根目录 404 */
  window.open('../brand.html?b=' + encodeURIComponent(b.name), '_blank');
}

/* ---------- 品牌表单 ---------- */
function editBrand(id) {
  const isNew = !id;
  const b = id ? DB.brand(id) : {
    id: DB.nextBrandId(), name: '', cn: '', en: '', origin: '', site: '',
    desc: '', logo: '', certs: [], status: '启用', main: []
  };
  editingBrand = JSON.parse(JSON.stringify(b));

  const body = `
    <div class="sec-title">品牌信息</div>
    <div class="form-grid">
      <div class="field"><label>品牌名称 / 英文缩写<span class="req">*</span></label>
        <input class="input" id="b-name" value="${esc(b.name)}" placeholder="如 TI、STM32 供应商缩写" ${isNew ? '' : 'readonly style="background:#F7F9FC;color:#8B95A3"'}>
        <div class="hint">${isNew ? '会显示在商品卡片与筛选面板，建议用业内通用简称' : '名称是商品归属的依据，创建后不建议改'}</div></div>
      <div class="field"><label>品牌中文名</label>
        <input class="input" id="b-cn" value="${esc(b.cn || '')}" placeholder="如 德州仪器"></div>
      <div class="field"><label>英文全称</label>
        <input class="input" id="b-en" value="${esc(b.en || '')}" placeholder="如 Texas Instruments"></div>
      <div class="field"><label>归属地</label>
        <input class="input" id="b-origin" value="${esc(b.origin || '')}" placeholder="如 美国 / 中国 / 中国台湾"></div>
      <div class="field"><label>品牌类型<span class="req">*</span></label>
        <select class="select" id="b-region">
          <option value="" ${!b.region ? 'selected' : ''}>未设置</option>
          <option value="cn" ${b.region === 'cn' ? 'selected' : ''}>国产品牌</option>
          <option value="import" ${b.region === 'import' ? 'selected' : ''}>进口品牌</option>
        </select>
        <div class="hint">前台「国产品牌 / 国际品牌」筛选就按这个走，比归属地可靠</div></div>
      <div class="field full"><label>官网网址</label>
        <input class="input" id="b-site" value="${esc(b.site || '')}" placeholder="https://www.ti.com.cn"></div>
      <div class="field full"><label>主营产品（标签，逗号分隔）</label>
        <input class="input" id="b-main" value="${esc((b.main || []).join('、'))}" placeholder="模拟 IC、电源管理、运放"></div>
      <div class="field full"><label>品牌介绍</label>
        <textarea class="textarea" id="b-desc" rows="5" placeholder="公司背景、产品强项、交期与供货说明。这段会显示在品牌页顶部">${esc(b.desc || '')}</textarea></div>
    </div>

    <div class="sec-title">品牌 LOGO</div>
    <div class="img-uploader">
      <div class="img-thumb" id="b-logo-box" style="width:110px;height:110px">
        ${b.logo ? `<img src="${brandLogoURL(b)}" alt=""><i onclick="editingBrand.logo='';paintBrandLogo()">&#10005;</i>` : '<span class="no-logo">未上传</span>'}
      </div>
      <label class="img-add" style="width:110px;height:110px">
        <input type="file" accept="image/*" hidden onchange="pickBrandLogo(this.files[0]);this.value=''">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
        <span>上传 LOGO</span>
      </label>
    </div>
    <div class="hint" style="margin-bottom:16px">建议 PNG 透明底，正方形或横版均可，宽高不超过 600px</div>

    <div class="sec-title">授权代理证书</div>
    <div class="img-uploader" id="b-cert-list"></div>
    <label class="img-add" style="width:110px;height:96px;display:inline-flex">
      <input type="file" accept="image/*,application/pdf" multiple hidden onchange="pickBrandCert(this.files);this.value=''">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
      <span>上传证书</span>
    </label>
    <div class="hint" style="margin-bottom:16px">支持图片与 PDF。上传后会在品牌页「技术支持」里展示，客户可查看/下载</div>

    <div class="sec-title">发布状态</div>
    <div class="check-row">
      <label><input type="radio" name="b-status" value="启用" ${b.status !== '停用' ? 'checked' : ''}> 启用（前台可见）</label>
      <label><input type="radio" name="b-status" value="停用" ${b.status === '停用' ? 'checked' : ''}> 停用（前台隐藏）</label>
    </div>
  `;

  openDrawer(isNew ? '新增品牌' : '编辑品牌 · ' + b.name, body,
    `<button class="btn btn-ghost" onclick="closeDrawer()">取消</button>
     <button class="btn btn-primary" onclick="saveBrand(${isNew})">保存</button>`);

  paintBrandCert();
}

function paintBrandLogo() {
  const box = el('b-logo-box');
  if (!box) return;
  box.innerHTML = editingBrand.logo
    ? `<img src="${brandLogoURL(editingBrand)}" alt=""><i onclick="editingBrand.logo='';paintBrandLogo()">&#10005;</i>`
    : '<span class="no-logo">未上传</span>';
}
/* 上传 LOGO 前自动裁掉四周白边/透明留白，再缩到最长边 ≤800。
   原因：方形大图里 logo 只占中间一小条（如 1200×1200 里 750×140），
   不裁的话前台会缩成一个小点；裁完各品牌显示大小才一致 */
function trimLogoFile(file) {
  return new Promise((resolve) => {
    if (!/^image\//.test(file.type || '') || /svg|gif/i.test(file.type)) return resolve(file);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth; c.height = img.naturalHeight;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0);
        const d = ctx.getImageData(0, 0, c.width, c.height).data;
        let minX = c.width, minY = c.height, maxX = -1, maxY = -1;
        for (let y = 0; y < c.height; y++) {
          for (let x = 0; x < c.width; x++) {
            const i = (y * c.width + x) * 4;
            if (!(d[i] > 242 && d[i + 1] > 242 && d[i + 2] > 242)) {
              if (x < minX) minX = x; if (x > maxX) maxX = x;
              if (y < minY) minY = y; if (y > maxY) maxY = y;
            }
          }
        }
        if (maxX < 0) { URL.revokeObjectURL(url); return resolve(file); }
        const pad = Math.max(8, Math.round(Math.max(maxX - minX, maxY - minY) * 0.04));
        const sx = Math.max(0, minX - pad), sy = Math.max(0, minY - pad);
        const sw = Math.min(c.width, maxX + 1 + pad) - sx;
        const sh = Math.min(c.height, maxY + 1 + pad) - sy;
        const k = Math.min(1, 800 / Math.max(sw, sh));
        const c2 = document.createElement('canvas');
        c2.width = Math.round(sw * k); c2.height = Math.round(sh * k);
        c2.getContext('2d').drawImage(c, sx, sy, sw, sh, 0, 0, c2.width, c2.height);
        c2.toBlob((blob) => {
          URL.revokeObjectURL(url);
          if (!blob) return resolve(file);
          resolve(new File([blob], 'logo.png', { type: 'image/png' }));
        }, 'image/png');
      } catch (e) { URL.revokeObjectURL(url); resolve(file); }
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
    img.src = url;
  });
}
async function pickBrandLogo(file) {
  if (!file || !/^image\//.test(file.type)) return;
  try {
    const trimmed = await trimLogoFile(file);
    const url = await uploadFile(trimmed, 'brands');
    if (url) { editingBrand.logo = url; paintBrandLogo(); toast2('LOGO 已上传', 'ok'); }
  } catch (e) {
    const r = new FileReader();
    r.onload = () => { editingBrand.logo = r.result; paintBrandLogo(); };
    r.readAsDataURL(file);
    toast2('上传失败，已用本地预览：' + e.message, 'err');
  }
}
function isPdfFile(c) {
  return /^data:application\/pdf/.test(c.data || '') || /\.pdf(\?|$)/i.test(c.data || '') || /\.pdf$/i.test(c.name || '');
}

function paintBrandCert() {
  const box = el('b-cert-list');
  if (!box) return;
  box.innerHTML = (editingBrand.certs || []).map((c, i) => `
    <div class="img-thumb" style="width:110px;height:96px">
      ${isPdfFile(c) ? '<span class="pdf-ic">PDF</span>' : `<img src="${c.data}" alt="">`}
      <b class="cover">${esc(c.name)}</b>
      <i onclick="editingBrand.certs.splice(${i},1);paintBrandCert()">&#10005;</i>
    </div>`).join('');
}
async function pickBrandCert(files) {
  if (!files || !files.length) return;
  const arr = [...files].filter((f) => /^(image|application\/pdf)/.test(f.type));
  if (!arr.length) return;
  toast2('正在上传 ' + arr.length + ' 个证书…', 'ok');
  editingBrand.certs = editingBrand.certs || [];
  for (const file of arr) {
    try {
      const url = await uploadFile(file, 'brands-certs');
      if (url) { editingBrand.certs.push({ name: file.name, data: url }); paintBrandCert(); }
    } catch (e) {
      const data = await new Promise((res) => {
        const r = new FileReader();
        r.onload = () => res(r.result);
        r.readAsDataURL(file);
      });
      editingBrand.certs.push({ name: file.name, data });
      paintBrandCert();
      toast2('上传失败，已用本地预览：' + e.message, 'err');
    }
  }
}

function saveBrand(isNew) {
  const name = el('b-name').value.trim();
  if (!name) return toast2('请填写品牌名称', 'err');

  const dup = DB.brands().find((b) => b.name.toLowerCase() === name.toLowerCase() && b.id !== editingBrand.id);
  if (dup) return toast2('品牌名重复：' + dup.name, 'err');

  const mainRaw = el('b-main').value.trim();
  const data = {
    id: editingBrand.id,
    name,
    cn: el('b-cn').value.trim(),
    en: el('b-en').value.trim(),
    origin: el('b-origin').value.trim(),
    region: el('b-region').value,
    site: el('b-site').value.trim(),
    main: mainRaw ? mainRaw.split(/[、,，\/]/).map((x) => x.trim()).filter(Boolean) : [],
    desc: el('b-desc').value.trim(),
    logo: editingBrand.logo || '',
    certs: editingBrand.certs || [],
    status: (document.querySelector('input[name="b-status"]:checked') || {}).value || '启用',
    createdAt: editingBrand.createdAt || new Date().toISOString().slice(0, 10)
  };
  DB.upsertBrand(data);
  closeDrawer();
  toast2(isNew ? '品牌已创建，现在可以在商品里选择它了' : '品牌已更新', 'ok');
  render();
}

function askDelBrand(id) {
  const b = DB.brand(id);
  const n = DB.brandProductCount(b.name);

  /* 有商品在用就直接拦住：删掉品牌不会动商品，但商品里的品牌会变成"孤儿值"——
     前台照常显示，品牌页却打不开，最坑的是下次编辑这件商品时，
     品牌下拉里没有这个选项，一保存就被清成空。 */
  if (n) {
    openModal('这个品牌不能直接删',
      `<p style="font-size:13.5px;line-height:1.9">
        <b>${esc(b.name)}</b> 下面还有 <b style="color:#E23B2E">${n}</b> 款在售商品。</p>
       <p style="font-size:13px;line-height:1.9;color:#5A6675">
        商品不会跟着被删，但会出这些问题：</p>
       <ul style="font-size:12.5px;line-height:2;color:#5A6675;padding-left:18px;margin:6px 0 12px">
         <li>商品上的品牌名还在，但<b>品牌页打不开</b>（没有介绍、没有该品牌的其他料）</li>
         <li>品牌筛选里会出现一个"对不上档案"的选项</li>
         <li>下次编辑这些商品时，品牌下拉里没有它，<b>一保存就会被清空</b></li>
       </ul>
       <p style="font-size:13px;line-height:1.9;color:#5A6675">
        正确做法：先把这 ${n} 款商品的品牌改到别的品牌（或新建一个承接品牌），再回来删除。</p>`,
      `<button class="btn btn-ghost" onclick="closeModal()">知道了</button>
       <button class="btn btn-primary" onclick="gotoBrandProducts('${esc(b.name)}')">去看这 ${n} 款商品</button>`);
    return;
  }

  openModal('删除品牌',
    `<p style="font-size:13.5px;line-height:1.9">确定删除品牌 <b>${esc(b.name)}</b> 吗？该品牌下暂无商品。</p>`,
    `<button class="btn btn-ghost" onclick="closeModal()">取消</button>
     <button class="btn btn-primary" style="background:#E23B2E" onclick="doDelBrand('${id}')">确认删除</button>`);
}

/* 从品牌弹窗跳到商品管理，并把这个品牌名填进搜索框 */
function gotoBrandProducts(name) {
  closeModal();
  state.q = name;
  state.page = 1;
  location.hash = '#/products';
  render();
}

function doDelBrand(id) {
  DB.deleteBrand(id);
  closeModal();
  toast2('品牌已删除', 'ok');
  render();
}

/* ---------- 品牌批量操作 ---------- */
function toggleSelBrand(id, on) {
  if (on) { if (!state.bsel.includes(id)) state.bsel.push(id); }
  else state.bsel = state.bsel.filter((x) => x !== id);
  syncBrandBatchUI();
}
function toggleSelAllBrandPage(on) {
  const ids = [...document.querySelectorAll('.brow-ck')].map((c) => c.dataset.id);
  if (on) ids.forEach((id) => { if (!state.bsel.includes(id)) state.bsel.push(id); });
  else state.bsel = state.bsel.filter((x) => !ids.includes(x));
  render();
}
function clearSelBrand() { state.bsel = []; render(); }
function batchSetBrandStatus(st) {
  const ids = state.bsel.slice();
  if (!ids.length) return;
  ids.forEach((id) => {
    const b = DB.brand(id);
    if (b && (b.status || '启用') !== st) DB.upsertBrand(Object.assign({}, b, { status: st }));
  });
  toast2(`已将 ${ids.length} 个品牌设为${st}`, 'ok');
  render();
}
function batchDelBrand() {
  const ids = state.bsel.slice();
  if (!ids.length) return;
  const ok = [], blocked = [];
  ids.forEach((id) => {
    const b = DB.brand(id);
    if (!b) return;
    const n = DB.brandProductCount(b.name);
    if (n > 0) blocked.push({ b, n }); else ok.push(b);
  });
  if (!ok.length) {
    openModal('无法批量删除',
      `<p style="font-size:13.5px;line-height:1.9">选中的 ${ids.length} 个品牌都还有商品在用，不能直接删除：</p>
       <div style="font-size:12.5px;line-height:1.9;color:#5A6675;max-height:200px;overflow:auto">
         ${blocked.map((x) => `<div>${esc(x.b.name)} —— 有 ${x.n} 款商品在用</div>`).join('')}
       </div>
       <p style="font-size:12.5px;color:#8B95A3;margin-top:8px">请先到商品管理把这些商品的品牌改掉，或单个点「删除」查看处理办法。</p>`,
      `<button class="btn btn-primary" onclick="closeModal()">知道了</button>`);
    return;
  }
  openModal('批量删除品牌',
    `<p style="font-size:13.5px;line-height:1.9">确定删除选中的 <b>${ok.length}</b> 个品牌吗？<br>
     <span style="color:#5A6675">${esc(ok.slice(0, 6).map((b) => b.name).join('、'))}${ok.length > 6 ? ' 等' : ''}</span></p>
     ${blocked.length ? `<p style="font-size:12.5px;line-height:1.9;color:#E23B2E;margin-top:8px">
        另有 ${blocked.length} 个品牌有商品在用，将跳过不删：<br>
        <span style="color:#5A6675">${esc(blocked.slice(0, 6).map((x) => x.b.name + '（' + x.n + ' 款）').join('、'))}${blocked.length > 6 ? ' 等' : ''}</span></p>` : ''}
     <p style="font-size:12.5px;color:#8B95A3;margin-top:6px">删除后前台不再展示该品牌，且不可恢复。</p>`,
    `<button class="btn btn-ghost" onclick="closeModal()">取消</button>
     <button class="btn btn-primary" style="background:#E23B2E" onclick="doBatchDelBrand()">确认删除 ${ok.length} 个</button>`);
}
function doBatchDelBrand() {
  const ids = state.bsel.slice();
  let done = 0, skip = 0;
  ids.forEach((id) => {
    const b = DB.brand(id);
    if (!b) return;
    if (DB.brandProductCount(b.name) > 0) { skip++; return; }
    DB.deleteBrand(id);
    done++;
  });
  state.bsel = [];
  closeModal();
  toast2(`已删除 ${done} 个品牌${skip ? `，跳过 ${skip} 个有商品在用的` : ''}`, 'ok');
  render();
}

/* ---------- 商品编辑抽屉 ---------- */
let editingParams = [];
let editingLadder = [];   // 阶梯价 [[数量, 单价], ...]
let editingTags = [];     // 自定义标签
let editingImages = [];   // 商品图片（dataURL）
let editingAcc = [];      // 配套产品 id
let editingAltOn = false; // 是否启用替代料（前台详情页显示「替代料」标签页）
let editingAlts = [];     // 替代料 [{ id, type: 'cn' | 'same' }]
let editingId = '';       // 当前编辑的商品 id（配套产品要排除自己）

function editProduct(id) {
  const p = id ? DB.product(id) : {
    id: DB.nextProductId(), name: '', brand: '', brandCn: '', cat: CATS[0].key, cat2: '', cat3: '',
    art: 'ic', pkg: '', mpq: 100, unit: '个', price: 0, stock: 0, sold: 0,
    flags: [], params: [], desc: '', status: '上架', doc: ''
  };
  editingParams = JSON.parse(JSON.stringify(p.params || []));
  editingLadder = JSON.parse(JSON.stringify(p.ladder && p.ladder.length ? p.ladder : L(DB.product(id) ? DB.product(id).price : 1)));
  editingTags = JSON.parse(JSON.stringify(p.tags || []));
  editingImages = JSON.parse(JSON.stringify(p.images || []));
  editingAcc = JSON.parse(JSON.stringify(p.accessories || []));
  const altCfg = getProductAlt(p.id);
  editingAltOn = altCfg.on;
  editingAlts = JSON.parse(JSON.stringify(altCfg.items || []));
  editingId = p.id;
  const isNew = !id;

  const body = `
    <div class="sec-title">基本信息</div>
    <div class="form-grid">
      <div class="field full"><label>商品型号<span class="req">*</span></label>
        <input class="input" id="p-name" value="${esc(p.name)}" placeholder="如 STM32F103C8T6"></div>
      <div class="field"><label>商品编号</label><input class="input" id="p-id" value="${p.id}" ${isNew ? '' : 'readonly style="background:#F7F9FC;color:#8B95A3"'}></div>
      <div class="field"><label>品牌<span class="req">*</span></label>
        <select class="select" id="p-brand" onchange="onBrandChange()">
          <option value="">— 请选择品牌 —</option>
          ${(() => {
            /* 商品上的品牌如果已经不在品牌档案里（品牌被删了），
               补一个占位选项并标红。不补的话下拉显示空，一保存品牌就被清掉 */
            const missing = p.brand && !DB.brands().some((b) => b.name === p.brand);
            return missing
              ? `<option value="${esc(p.brand)}" selected>${esc(p.brand)}（品牌档案已删除）</option>`
              : '';
          })()}
          ${DB.brands().map((b) => `<option value="${esc(b.name)}" ${p.brand === b.name ? 'selected' : ''}>${esc(b.name)}${b.cn ? '（' + esc(b.cn) + '）' : ''}</option>`).join('')}
        </select>
        <div class="hint">${(p.brand && !DB.brands().some((b) => b.name === p.brand))
          ? `<span style="color:#E23B2E">这个品牌已从品牌管理里删除：前台还显示「${esc(p.brand)}」，但品牌页点不开。建议改选别的品牌，或去品牌管理把它重新建回来。</span>`
          : DB.brands().length
            ? '只列出「品牌管理」里已建档的品牌；找不到就去品牌管理新增'
            : '<span style="color:#E23B2E">还没有品牌档案，请先到「品牌管理」新增品牌</span>'}</div></div>
      <div class="field"><label>品牌中文名</label>
        <input class="input" id="p-brandcn" value="${esc(p.brandCn || '')}" readonly style="background:#F7F9FC;color:#8B95A3">
        <div class="hint" id="brand-count-tip">选择品牌后自动带出，并显示该品牌在售商品数</div></div>
      <div class="field"><label>所属分类</label>
        <select class="select" id="p-cat" onchange="onCatChange()">
          ${CATS.map((c) => `<option value="${c.key}" ${p.cat === c.key ? 'selected' : ''}>${c.name}</option>`).join('')}
        </select></div>
      <div class="field"><label>大分类</label>
        <select class="select" id="p-cat2" onchange="onCat2Change()">
          ${((CATS.find((c) => c.key === p.cat) || CATS[0]).groups || []).map((g) => `<option value="${esc(g.h)}" ${p.cat2 === g.h ? 'selected' : ''}>${g.h}</option>`).join('')}
        </select></div>
      <div class="field"><label>三级分类</label>
        <select class="select" id="p-cat3">
          ${cat3Options(p.cat, p.cat2, p.cat3)}
        </select>
        <div class="hint">三级分类决定商品在筛选面板「目录」里的归属</div></div>
      <div class="field"><label>封装</label><input class="input" id="p-pkg" value="${esc(p.pkg)}" placeholder="如 LQFP-48"></div>
      <div class="field"><label>最小包装（MPQ）</label><input class="input" id="p-mpq" type="number" value="${p.mpq}"></div>
      <div class="field"><label>计价单位</label><input class="input" id="p-unit" value="${esc(p.unit || '个')}"></div>
      <div class="field"><label>图形模板</label>
        <select class="select" id="p-art">
          ${['ic', 'soic', 'sot', 'to220', 'smd', 'cap', 'ind', 'module', 'header', 'usb', 'relay', 'dip', 'oled']
      .map((a) => `<option value="${a}" ${p.art === a ? 'selected' : ''}>${a}</option>`).join('')}
        </select>
        <div class="hint">前台商品图由封装模板自动生成，不用上传图片</div>
      </div>
    </div>

    <div class="sec-title">商品图片</div>
    <div class="img-uploader">
      <div class="img-list" id="img-list"></div>
      <label class="img-add">
        <input type="file" accept="image/*" multiple hidden onchange="addImages(this.files);this.value=''">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
        <span>上传图片</span>
      </label>
    </div>
    <div class="hint" style="margin-bottom:16px">
      支持 JPG / PNG / WebP，建议单张 &lt; 500KB，第一张为封面图。当前存浏览器本地用于演示，服务器上线后改为上传到对象存储。
    </div>

    <div class="sec-title">价格与库存</div>
    <div class="form-grid">
      <div class="field"><label>标准单价（元，含税）<span class="req">*</span></label>
        <input class="input" id="p-price" type="number" step="0.0001" value="${p.price}">
        <div class="hint">1 件起的默认价，阶梯价在下方单独设置</div></div>
      <div class="field"><label>现货库存<span class="req">*</span></label>
        <input class="input" id="p-stock" type="number" value="${p.stock}"></div>
      <div class="field"><label>订货库存</label>
        <input class="input" id="p-orderstock" type="number" value="${p.orderStock || 0}">
        <div class="hint">需要向原厂/代理订货的量，客户可下单但按货期发货</div></div>
      <div class="field"><label>订货货期</label>
        <input class="input" id="p-leadtime" value="${esc(p.leadTime || '')}" placeholder="如 7 天 / 15 天">
        <div class="hint">前台显示「订货 X 个 · Y 发货」</div></div>
      <div class="field"><label>已售数量</label><input class="input" id="p-sold" type="number" value="${p.sold || 0}"></div>
      <div class="field"><label>销售状态</label>
        <select class="select" id="p-status">
          <option ${p.status === '上架' ? 'selected' : ''}>上架</option>
          <option ${p.status === '下架' ? 'selected' : ''}>下架</option>
        </select></div>
    </div>

    <div class="sec-title">阶梯价格</div>
    <div class="ladder-editor">
      <div class="ladder-head"><span>起始数量</span><span>单价（元）</span><span>折扣</span><span></span></div>
      <div id="ladder-body"></div>
      <div class="ladder-foot">
        <button class="btn btn-ghost btn-sm" onclick="addLadder()">+ 增加档位</button>
        <button class="btn btn-ghost btn-sm" onclick="resetLadder()">按单价自动生成</button>
      </div>
      <div class="hint">档位数量必须递增。客户下单时按「达到的最高档」计价，留空或填 0 视为不启用该档。</div>
    </div>

    <div class="sec-title">标签</div>
    <div class="check-row" style="margin-bottom:10px">
      <label><input type="checkbox" id="p-hot" ${(p.flags || []).includes('hot') ? 'checked' : ''}>热销</label>
      <label><input type="checkbox" id="p-new" ${(p.flags || []).includes('new') ? 'checked' : ''}>新品</label>
      <label><input type="checkbox" checked disabled>RoHS</label>
    </div>
    <div class="tag-list" id="tag-list"></div>
    <div class="tag-add">
      <input class="input" id="tag-input" placeholder="输入自定义标签，如 SMT 扩展库、商城现货、满 16-15"
             onkeydown="if(event.key==='Enter'){event.preventDefault();addTag();}">
      <button class="btn btn-ghost btn-sm" onclick="addTag()">添加标签</button>
    </div>
    <div class="hint">自定义标签会显示在搜索结果的标签列，可随时增删</div>

    <div class="sec-title">技术参数</div>
    <div id="param-list"></div>
    <button class="btn btn-ghost btn-sm" onclick="addParam()" style="margin-top:4px">
      ${svgIc('<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>', 13)} 添加参数
    </button>

    <div class="sec-title">配套产品</div>
    <div class="hint" style="margin-bottom:10px">
      勾选的产品会出现在前台详情页「配套产品」区块，方便客户把常用组合一起下单（如 MCU 配去耦电容、晶振）。
    </div>
    <div class="acc-picked" id="acc-picked"></div>
    <input class="input" id="acc-search" placeholder="搜索型号或品牌，快速找到要配套的产品"
           oninput="paintAccPicker(this.value)" style="margin-bottom:8px">
    <div class="acc-list" id="acc-list"></div>

    <div class="sec-title">替代料</div>
    <div class="check-row" style="margin-bottom:10px">
      <label><input type="checkbox" id="p-alt-on" ${editingAltOn ? 'checked' : ''} onchange="editingAltOn=this.checked;paintAltPicker('')"> 启用替代料（勾选后前台详情页才会出现「替代料」标签页）</label>
    </div>
    <div id="alt-editor" style="${editingAltOn ? '' : 'display:none'}">
      <div class="hint" style="margin-bottom:10px">
        从商城已有商品中勾选替代料，并为每个替代料选择类型：<b>国产替代</b>（其他国产品牌的替代型号）、<b>国际替代</b>（其他进口品牌的替代型号）或<b>同品牌替代</b>（同品牌的其他型号）。
        前台详情页的「替代料」标签页按这三类筛选展示。
      </div>
      <div class="acc-picked" id="alt-picked"></div>
      <input class="input" id="alt-search" placeholder="搜索型号或品牌，快速找到替代产品"
             oninput="paintAltPicker(this.value)" style="margin-bottom:8px">
      <div class="acc-list" id="alt-list"></div>
    </div>

    <div class="sec-title">规格书</div>
    <div class="file-drop" onclick="toast2('演示环境：上传后文件将存入对象存储（如 COS / OSS）')">
      <b>点击或拖拽上传 PDF 规格书</b>
      ${p.doc ? `当前：${p.doc.split('/').pop()}` : '支持 PDF，单个 ≤ 20MB。上传后前台详情页「技术文档」自动展示'}
    </div>

    <div class="sec-title">商品描述</div>
    <div class="field"><textarea class="textarea" id="p-desc" rows="5" placeholder="写清楚器件用途、典型应用与设计注意事项，前台详情页会展示这段内容">${esc(p.desc || '')}</textarea></div>
  `;

  openDrawer(isNew ? '新增商品' : '编辑商品 · ' + p.name, body,
    `<button class="btn btn-ghost" onclick="closeDrawer()">取消</button>
     <button class="btn btn-primary" onclick="saveProduct('${p.id}',${isNew})">保存</button>`);

  paintParams();
  paintLadder();
  paintTags();
  paintImages();
  paintAccPicker('');
  paintAltPicker('');
}

/* ---------- 阶梯价编辑器 ---------- */
function paintLadder() {
  const base = parseFloat(el('p-price').value) || 0;
  el('ladder-body').innerHTML = editingLadder.map((row, i) => {
    const q = +row[0] || 0;
    const pr = +row[1] || 0;
    const off = base > 0 && pr > 0 && i > 0 ? Math.round((1 - pr / base) * 100) : 0;
    return `<div class="ladder-row">
      <input class="input" type="number" value="${q || ''}" placeholder="如 10" oninput="editingLadder[${i}][0]=+this.value;paintLadderOff()">
      <input class="input" type="number" step="0.0001" value="${pr || ''}" placeholder="如 5.49" oninput="editingLadder[${i}][1]=+this.value;paintLadderOff()">
      <span class="ladder-off">${off > 0 ? '省 ' + off + '%' : '—'}</span>
      <button class="x" onclick="editingLadder.splice(${i},1);paintLadder()">&#10005;</button>
    </div>`;
  }).join('');
}
/* 只刷新折扣文本，避免输入时整块重绘导致失焦 */
function paintLadderOff() {
  const base = parseFloat(el('p-price').value) || 0;
  el('ladder-body').querySelectorAll('.ladder-row').forEach((row, i) => {
    const pr = +editingLadder[i][1] || 0;
    const off = base > 0 && pr > 0 && i > 0 ? Math.round((1 - pr / base) * 100) : 0;
    row.querySelector('.ladder-off').textContent = off > 0 ? '省 ' + off + '%' : '—';
  });
}
function addLadder() {
  const last = editingLadder[editingLadder.length - 1] || [1, 0];
  editingLadder.push([(last[0] || 1) * 10, +((last[1] || 1) * 0.95).toFixed(4)]);
  paintLadder();
}
function resetLadder() {
  const base = parseFloat(el('p-price').value) || 1;
  editingLadder = [
    [1, base], [10, +(base * 0.94).toFixed(4)],
    [100, +(base * 0.88).toFixed(4)], [1000, +(base * 0.82).toFixed(4)]
  ];
  paintLadder();
  toast2('已按当前单价重新生成 4 档', 'ok');
}

/* ---------- 自定义标签 ---------- */
function paintTags() {
  el('tag-list').innerHTML = editingTags.map((t, i) => `
    <span class="tag-chip">${esc(t)}<i onclick="editingTags.splice(${i},1);paintTags()">&#10005;</i></span>`).join('')
    || '<span class="hint" style="margin:0 0 8px">暂无自定义标签</span>';
}
function addTag() {
  const inp = el('tag-input');
  const v = inp.value.trim();
  if (!v) return;
  if (editingTags.includes(v)) return toast2('标签已存在', 'err');
  editingTags.push(v);
  inp.value = '';
  paintTags();
  inp.focus();
}

/* ---------- 商品图片 ---------- */
function paintImages() {
  el('img-list').innerHTML = editingImages.map((src, i) => `
    <div class="img-thumb">
      <img src="${src}" alt="">
      ${i === 0 ? '<b class="cover">封面</b>' : ''}
      <i onclick="editingImages.splice(${i},1);paintImages()">&#10005;</i>
    </div>`).join('');
}
async function addImages(files) {
  if (!files || !files.length) return;
  const arr = [...files].slice(0, 8).filter((f) => /^image\//.test(f.type));
  if (!arr.length) return;
  toast2('正在上传 ' + arr.length + ' 张图片…', 'ok');
  for (const file of arr) {
    try {
      const url = await uploadFile(file, 'products');
      if (url) { editingImages.push(url); paintImages(); }
    } catch (e) {
      /* 上传通道没通时退回本地预览，至少能把商品信息录完 */
      const data = await new Promise((res) => {
        const r = new FileReader();
        r.onload = () => res(r.result);
        r.readAsDataURL(file);
      });
      editingImages.push(data);
      paintImages();
      toast2('上传失败，已用本地预览：' + e.message, 'err');
    }
  }
  toast2('图片处理完成', 'ok');
}

/* ---------- 配套产品选择 ---------- */
function paintAccPicker(kw) {
  kw = (kw || '').trim().toLowerCase();
  const list = DB.products()
    .filter((x) => x.id !== editingId)
    .filter((x) => !kw || x.name.toLowerCase().includes(kw)
      || String(x.brand || '').toLowerCase().includes(kw)
      || String(x.brandCn || '').includes(kw))
    .slice(0, 40);

  el('acc-picked').innerHTML = editingAcc.length
    ? editingAcc.map((id) => {
        const p = DB.product(id);
        return `<span class="tag-chip navy">${esc(p ? p.name : id)}<i onclick="toggleAcc('${id}',false)">&#10005;</i></span>`;
      }).join('')
    : '<span class="hint" style="margin:0 0 8px">未选择配套产品</span>';

  el('acc-list').innerHTML = list.map((x) => {
    const on = editingAcc.includes(x.id);
    return `<label class="acc-item ${on ? 'on' : ''}">
      <input type="checkbox" ${on ? 'checked' : ''} onchange="toggleAcc('${x.id}', this.checked)">
      <span class="nm">${esc(x.name)}</span>
      <span class="br">${esc(x.brand || '')}</span>
      <span class="pr">&#165;${money(x.price)}</span>
    </label>`;
  }).join('') || '<div class="hint">没有匹配的产品</div>';
}
function toggleAcc(id, on) {
  if (on) { if (!editingAcc.includes(id)) editingAcc.push(id); }
  else editingAcc = editingAcc.filter((x) => x !== id);
  paintAccPicker(el('acc-search') ? el('acc-search').value : '');
}

/* ---------- 替代料选择 ----------
   配置按商品存成 { 商品id: { on, items:[{id,type}] } }，
   本地存 qs_product_alts，同时推到云端 settings.product_alts（前台读这份）。
   不改商品表结构，旧数据不受影响。 */
function altMapRead() {
  try { return JSON.parse(localStorage.getItem('qs_product_alts') || '{}') || {}; } catch (e) { return {}; }
}
function altMapWrite(m) {
  try { localStorage.setItem('qs_product_alts', JSON.stringify(m)); } catch (e) {}
}
function getProductAlt(id) {
  const c = altMapRead()[id];
  return { on: !!(c && c.on), items: (c && Array.isArray(c.items)) ? c.items : [] };
}
function saveProductAlts(id, cfg) {
  const m = altMapRead();
  /* 关闭时保留已选列表（只是 on=false），下次重新勾选不用重挑；两者都空才删 */
  if ((cfg.items && cfg.items.length) || cfg.on) m[id] = { on: !!cfg.on, items: cfg.items || [] };
  else delete m[id];
  altMapWrite(m);
  apiFetch('/api/settings/product_alts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ value: m })
  }).then((d) => {
    if (d && d.ok === false && typeof toast2 === 'function') toast2('替代料云端同步失败：' + (d.error || '未知错误'), 'err');
  }).catch(() => {});
}

let __altAt = 0, __altLoading = false;
function maybeLoadProductAlts(cb) {
  if (__altLoading || Date.now() - __altAt < 60000) return;
  __altLoading = true;
  const t = setTimeout(() => { __altLoading = false; }, 12000);
  apiFetch('/api/settings/product_alts').then((d) => {
    clearTimeout(t);
    __altLoading = false;
    __altAt = Date.now();
    if (d && d.ok && d.value && typeof d.value === 'object') {
      altMapWrite(d.value);
      if (typeof cb === 'function') cb();
    }
  }).catch(() => { clearTimeout(t); __altLoading = false; });
}

const ALT_TYPE_NAME = { cn: '国产替代', intl: '国际替代', same: '同品牌替代' };
function defaultAltType(x, cur) {
  if (x && cur && x.brand === cur.brand) return 'same';
  const b = (DB.brands() || []).find((b) => b.name === (x && x.brand));
  if (b && b.region === 'import') return 'intl';
  return 'cn';
}

function paintAltPicker(kw) {
  const ed = el('alt-editor');
  if (ed) ed.style.display = editingAltOn ? '' : 'none';
  if (!editingAltOn) return;
  const cur = DB.product(editingId) || {};
  const curBrand = cur.brand || '';
  kw = (kw || '').trim().toLowerCase();
  const list = DB.products()
    .filter((x) => x.id !== editingId)
    .filter((x) => !kw || x.name.toLowerCase().includes(kw)
      || String(x.brand || '').toLowerCase().includes(kw)
      || String(x.brandCn || '').includes(kw))
    .slice(0, 40);

  el('alt-picked').innerHTML = editingAlts.length
    ? editingAlts.map((a) => {
        const p = DB.product(a.id);
        const tn = ALT_TYPE_NAME[a.type] || ALT_TYPE_NAME.cn;
        return `<span class="tag-chip navy">${esc(p ? p.name : a.id)} · ${tn}<i onclick="removeAlt('${a.id}')">&#10005;</i></span>`;
      }).join('')
    : '<span class="hint" style="margin:0 0 8px">还没有选择替代料</span>';

  el('alt-list').innerHTML = list.map((x) => {
    const hit = editingAlts.find((a) => a.id === x.id);
    const on = !!hit;
    const defType = defaultAltType(x, cur);
    const type = on ? hit.type : defType;
    return `<div class="acc-item ${on ? 'on' : ''}">
      <input type="checkbox" ${on ? 'checked' : ''} onchange="toggleAlt('${x.id}', this.checked)">
      <span class="nm">${esc(x.name)}</span>
      <span class="br">${esc(x.brand || '')} · ${esc(x.pkg || '')}</span>
      <select class="select alt-type-sel" onchange="setAltType('${x.id}', this.value)" ${on ? '' : 'disabled'}>
        <option value="cn" ${type === 'cn' ? 'selected' : ''}>国产替代</option>
        <option value="intl" ${type === 'intl' ? 'selected' : ''}>国际替代</option>
        <option value="same" ${type === 'same' ? 'selected' : ''}>同品牌替代</option>
      </select>
    </div>`;
  }).join('') || '<div class="hint">没有匹配的产品</div>';
}
function toggleAlt(id, on) {
  if (on) {
    if (!editingAlts.some((a) => a.id === id)) {
      const cur = DB.product(editingId) || {};
      const x = DB.product(id);
      editingAlts.push({ id, type: defaultAltType(x, cur) });
    }
  } else {
    editingAlts = editingAlts.filter((a) => a.id !== id);
  }
  paintAltPicker(el('alt-search') ? el('alt-search').value : '');
}
function setAltType(id, type) {
  const a = editingAlts.find((x) => x.id === id);
  if (a) a.type = ALT_TYPE_NAME[type] ? type : 'cn';
  paintAltPicker(el('alt-search') ? el('alt-search').value : '');
}
function removeAlt(id) {
  editingAlts = editingAlts.filter((a) => a.id !== id);
  paintAltPicker(el('alt-search') ? el('alt-search').value : '');
}

function paintParams() {
  el('param-list').innerHTML = editingParams.map((x, i) => `
    <div class="param-row">
      <input class="input k" value="${esc(x[0])}" placeholder="参数名" oninput="editingParams[${i}][0]=this.value">
      <input class="input" value="${esc(x[1])}" placeholder="参数值" oninput="editingParams[${i}][1]=this.value">
      <button class="x" onclick="editingParams.splice(${i},1);paintParams()">✕</button>
    </div>`).join('') || '<div class="hint" style="margin-bottom:8px">暂无参数，点下面按钮添加，如「工作电压 / 2.0 ~ 3.6 V」</div>';
}
function addParam() { editingParams.push(['', '']); paintParams(); }

function saveProduct(id, isNew) {
  const name = el('p-name').value.trim();
  const price = parseFloat(el('p-price').value);
  const brand = el('p-brand').value;
  if (!name) return toast2('请填写商品型号', 'err');
  if (!brand) return toast2('请选择品牌（没有就先去「品牌管理」新增）', 'err');
  if (!(price > 0)) return toast2('请填写有效单价', 'err');

  const flags = [];
  if (el('p-hot').checked) flags.push('hot');
  if (el('p-new').checked) flags.push('new');

  const data = {
    id: el('p-id').value.trim() || DB.nextProductId(),
    name, brand, brandCn: el('p-brandcn').value.trim(),
    cat: el('p-cat').value, cat2: el('p-cat2').value, cat3: el('p-cat3').value,
    pkg: el('p-pkg').value.trim(), mpq: +el('p-mpq').value || 1, unit: el('p-unit').value.trim() || '个',
    art: el('p-art').value, price,
    stock: +el('p-stock').value || 0, sold: +el('p-sold').value || 0,
    status: el('p-status').value, flags,
    orderStock: +el('p-orderstock').value || 0,
    leadTime: el('p-leadtime').value.trim(),
    ladder: editingLadder
      .filter((x) => +x[0] > 0 && +x[1] > 0)
      .map((x) => [+x[0], +x[1]])
      .sort((a, b) => a[0] - b[0]),
    tags: editingTags,
    images: editingImages,
    accessories: editingAcc,
    altOn: editingAltOn,
    alts: editingAltOn ? editingAlts.slice() : [],
    params: editingParams.filter((x) => x[0] && x[1]),
    desc: el('p-desc').value.trim(),
    doc: 'assets/docs/' + (el('p-id').value.trim() || DB.nextProductId()) + '.pdf'
  };
  DB.upsertProduct(data);
  saveProductAlts(data.id, { on: editingAltOn, items: editingAlts.slice() });
  closeDrawer();
  toast2(isNew ? '商品已创建' : '商品已更新', 'ok');
  render(); renderMenu(curKey());
}

/* 选品牌后自动带出中文名与该品牌商品数 */
function onBrandChange() {
  const name = el('p-brand').value;
  const b = DB.brandByName(name);
  el('p-brandcn').value = b ? (b.cn || '') : '';
  const tip = el('brand-count-tip');
  if (tip) {
    tip.textContent = b
      ? `该品牌当前 ${DB.brandProductCount(b.name)} 款在售商品，保存后自动归入品牌页`
      : '选择品牌后自动带出，并显示该品牌在售商品数';
  }
}

/* 三级分类选项：根据主分类与大分类生成 */
function cat3Options(catKey, cat2, cat3) {
  const c = CATS.find((x) => x.key === catKey) || CATS[0];
  const g = (c.groups || []).find((x) => x.h === cat2) || (c.groups || [])[0];
  if (!g) return '<option value="">—</option>';
  return g.links.map((l) => `<option value="${esc(l)}" ${cat3 === l ? 'selected' : ''}>${l}</option>`).join('');
}
function onCat2Change() {
  const catKey = el('p-cat').value;
  const cat2 = el('p-cat2').value;
  el('p-cat3').innerHTML = cat3Options(catKey, cat2, '');
}
/* 切换主分类时同步刷新大分类与三级分类 */
function onCatChange() {
  const catKey = el('p-cat').value;
  const c = CATS.find((x) => x.key === catKey) || CATS[0];
  el('p-cat2').innerHTML = (c.groups || []).map((g) => `<option value="${esc(g.h)}">${g.h}</option>`).join('');
  onCat2Change();
}

/* ===================================================================
   分类管理
   =================================================================== */
function vCategories() {
  const prods = DB.products();
  /* custom 必须在 rows 之前算：rows 的模板里要用到它（原来放后面，导致 TDZ 报错、整页渲染不出来） */
  const custom = JSON.parse(localStorage.getItem('qs_custom_cats') || '[]').map((c) => c.key);
  const rows = CATS.map((c) => {
    const n = prods.filter((p) => p.cat === c.key).length;
    return `
      <tr>
        <td><b style="color:#18375A">${c.name}</b><br><span style="font-size:11px;color:#8B95A3">${c.key}</span></td>
        <td>${c.groups.map((g) => `<span class="badge info" style="margin:2px 4px 2px 0">${g.h}</span>`).join('')}</td>
        <td>${c.groups.reduce((s, g) => s + g.links.length, 0)}</td>
        <td class="num">${n}</td>
        <td>
          <button class="btn-text" onclick="toast2('分类名称编辑：演示环境')">编辑</button>
          ${custom.includes(c.key) ? `<button class="btn-text danger" onclick="delCategory('${c.key}')">删除</button>` : ''}
        </td>
      </tr>`;
  }).join('');

  return `
  <div class="page-head">
    <div><h1>分类管理</h1><div class="desc">前台导航与筛选面板的分类结构，共 ${CATS.length} 个一级分类（其中自定义 ${custom.length} 个）</div></div>
    <div class="acts"><button class="btn btn-primary" onclick="addCategory()">新增一级分类</button></div>
  </div>

  <div class="card">
    <div class="card-head"><h3>一级分类</h3><span class="more">分类下的二级词条用于前台左侧展开面板</span></div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>分类名称</th><th>二级分组</th><th>词条数</th><th>商品数</th><th>操作</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  </div>`;
}

/* ===================================================================
   库存管理
   =================================================================== */
function vStock() {
  const list = [...DB.products()].sort((a, b) => a.stock - b.stock);
  const low = list.filter((p) => p.stock < 5000);
  const total = list.reduce((s, p) => s + p.stock, 0);

  return `
  <div class="page-head">
    <div><h1>库存管理</h1><div class="desc">低于 5,000 件的商品会标红，并在前台显示「库存紧张」</div></div>
    <div class="acts"><button class="btn btn-ghost" onclick="toast2('演示环境：库存盘点导出')">导出库存</button></div>
  </div>

  <div class="stats" style="grid-template-columns:repeat(3,1fr)">
    <div class="stat"><div class="lb">库存总量</div><div class="vl">${shortNum(total)}<small>件</small></div><div class="df">${list.length} 款商品</div></div>
    <div class="stat"><div class="lb">低库存预警</div><div class="vl" style="color:#E23B2E">${low.length}<small>款</small></div><div class="df">阈值 5,000 件</div></div>
    <div class="stat"><div class="lb">订货库存</div><div class="vl" style="color:#0B6BCB">${shortNum(list.reduce((s, p) => s + (p.orderStock || 0), 0))}<small>件</small></div><div class="df">${list.filter((p) => (p.orderStock || 0) > 0).length} 款可订货</div></div>
  </div>

  <div class="card">
    <div class="card-head"><h3>库存明细</h3><span class="more">按库存升序排列</span></div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>商品</th><th>封装</th><th>现货库存</th><th>订货库存 / 货期</th><th>已售</th><th>状态</th><th style="width:150px">操作</th></tr></thead>
        <tbody>
          ${list.slice(0, 20).map((p) => `
            <tr>
              <td><div class="th-prod"><span class="pic">${(p.images && p.images.length) ? `<img src="${p.images[0]}" alt="">` : artSVG(p.art)}</span>
                <div><b>${esc(p.name)}</b><span>${esc(p.brand)} · ${p.id}</span></div></div></td>
              <td style="font-size:12px">${esc(p.pkg)}</td>
              <td class="num" style="${p.stock < 5000 ? 'color:#E23B2E;font-weight:700' : ''}">${comma(p.stock)}</td>
              <td class="num" style="color:${(p.orderStock || 0) > 0 ? '#0B6BCB' : '#B4BCC7'}">
                ${(p.orderStock || 0) > 0 ? comma(p.orderStock) + (p.leadTime ? `<span class="lead-tag">${esc(p.leadTime)}</span>` : '') : '—'}
              </td>
              <td class="num" style="color:#8B95A3">${comma(p.sold)}</td>
              <td>${p.stock === 0 ? '<span class="badge danger">缺货</span>' : p.stock < 5000 ? '<span class="badge warn">紧张</span>' : '<span class="badge on">充足</span>'}</td>
              <td>
                <button class="btn-text" onclick="addStock('${p.id}')">入库</button>
                <button class="btn-text" onclick="editOrderStock('${p.id}')">订货</button>
              </td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>`;
}

/* 设置订货库存与货期 */
function editOrderStock(id) {
  const p = DB.product(id);
  openModal('订货库存 · ' + p.name,
    `<div class="field"><label>当前订货库存</label>
       <input class="input" value="${comma(p.orderStock || 0)}" readonly style="background:#F7F9FC;color:#8B95A3"></div>
     <div class="field"><label>订货库存数量<span class="req">*</span></label>
       <input class="input" id="ord-qty" type="number" value="${p.orderStock || ''}" placeholder="如 20000" autofocus>
       <div class="hint">客户可下单、按货期发货的库存量</div></div>
     <div class="field"><label>货期</label>
       <select class="select" id="ord-lead">
         ${['3 天', '5 天', '7 天', '10 天', '15 天', '20 天', '30 天', '45 天'].map((x) => `<option ${p.leadTime === x ? 'selected' : ''}>${x}</option>`).join('')}
       </select>
       <div class="hint">前台显示「订货 X 个 · Y 发货」</div></div>`,
    `<button class="btn btn-ghost" onclick="closeModal()">取消</button>
     <button class="btn btn-primary" onclick="doEditOrderStock('${id}')">保存</button>`);
}
function doEditOrderStock(id) {
  const n = +el('ord-qty').value || 0;
  const lead = el('ord-lead').value;
  const p = DB.product(id);
  DB.upsertProduct({ ...p, orderStock: n, leadTime: n > 0 ? lead : '' });
  closeModal();
  toast2('订货库存已更新', 'ok');
  render();
}

function addStock(id) {
  const p = DB.product(id);
  openModal('商品入库 · ' + p.name,
    `<div class="field"><label>当前库存</label><input class="input" value="${comma(p.stock)}" readonly style="background:#F7F9FC;color:#8B95A3"></div>
     <div class="field"><label>本次入库数量<span class="req">*</span></label><input class="input" id="in-qty" type="number" placeholder="如 5000" autofocus></div>
     <div class="field"><label>批次 / 备注</label><input class="input" id="in-note" placeholder="如 2026-12 批次，深圳仓"></div>`,
    `<button class="btn btn-ghost" onclick="closeModal()">取消</button>
     <button class="btn btn-primary" onclick="doAddStock('${id}')">确认入库</button>`);
}
function doAddStock(id) {
  const n = +el('in-qty').value;
  if (!(n > 0)) return toast2('请输入有效数量', 'err');
  const p = DB.product(id);
  DB.upsertProduct({ ...p, stock: p.stock + n });
  closeModal();
  toast2(`已入库 ${comma(n)} 件`, 'ok');
  render(); renderMenu(curKey());
}

/* ===================================================================
   订单管理
   =================================================================== */
function orderFilter() {
  let list = DB.orders();
  if (state.ostatus) list = list.filter((o) => normStatus(o.status) === state.ostatus);
  if (state.q) {
    const q = state.q.toLowerCase();
    list = list.filter((o) => (o.id + o.customer + o.company).toLowerCase().includes(q));
  }
  return list;
}

/* ---------- 订单状态（10 个，其中 3 个可自定义名称） ---------- */
const ORD_STATUS_BASE = ['待付款', '已付款', '仓库分拣中', '核对物料', '已发货', '待收货', '已完成', '已取消', '退款中', '订单关闭'];
const ORD_RENAMABLE = ['仓库分拣中', '核对物料', '订单关闭'];
const ORD_NAME_KEY = 'qs_order_status_names';

function ordCustomNames() {
  try { return JSON.parse(localStorage.getItem(ORD_NAME_KEY) || '{}'); } catch (e) { return {}; }
}
function ordStatuses() {
  const m = ordCustomNames();
  return ORD_STATUS_BASE.map((k) => ({ key: k, name: (ORD_RENAMABLE.includes(k) && m[k]) ? m[k] : k, custom: !!m[k] }));
}
function ordName(key) {
  const hit = ordStatuses().find((x) => x.key === key);
  return hit ? hit.name : key;
}
function normStatus(s) { return s === '待发货' ? '已付款' : s; }

const ORD_BADGE = {
  '待付款': 'warn', '已付款': 'info', '仓库分拣中': 'info', '核对物料': 'info',
  '已发货': 'info', '待收货': 'info', '已完成': 'on', '已取消': 'cancel',
  '退款中': 'danger', '订单关闭': 'cancel'
};

/* 订单当前状态可执行的下一步 */
function ordNextActions(o) {
  const s = normStatus(o.status);
  if (s === '待付款') return [{ t: '确认收款', n: '已付款' }, { t: '取消订单', n: '已取消', cls: 'danger' }];
  if (s === '已付款') return [{ t: '开始分拣', n: '仓库分拣中' }];
  if (s === '仓库分拣中') return [{ t: '核对物料', n: '核对物料' }];
  if (s === '核对物料') return [{ t: '发货', n: '已发货', ship: true }];
  if (s === '已发货') return [{ t: '标记送达', n: '待收货' }];
  if (s === '待收货') return [{ t: '完成订单', n: '已完成' }];
  if (s === '退款中') return [{ t: '同意退款', n: '已取消' }];
  return [];
}

function setOrderStatus(id, next) {
  DB.updateOrder(id, { status: next });
  Cloud.updateOrder(id, { status: next });
  toast2('状态已更新为「' + ordName(next) + '」', 'ok');
  render();
}

function editStatusNames() {
  const m = ordCustomNames();
  const rows = ORD_RENAMABLE.map((k) => `
    <div class="field"><label>${k} 的显示名称</label>
      <input class="input" id="sn-${encodeURIComponent(k)}" value="${esc(m[k] || k)}" placeholder="${k}"></div>`).join('');
  openModal('自定义状态名称',
    `<p style="font-size:12.5px;color:#5A6675;line-height:1.8;margin-bottom:14px">
       这三个状态供内部流转使用，可以改成你们习惯的叫法（例如「仓库分拣中」→「备货中」）。<br>
       留空或改回原名即恢复默认。</p>${rows}`,
    `<button class="btn btn-ghost" onclick="closeModal()">取消</button>
     <button class="btn btn-primary" onclick="saveStatusNames()">保存</button>`);
}

function saveStatusNames() {
  const m = {};
  ORD_RENAMABLE.forEach((k) => {
    const v = document.getElementById('sn-' + encodeURIComponent(k)).value.trim();
    if (v && v !== k) m[k] = v;
  });
  localStorage.setItem(ORD_NAME_KEY, JSON.stringify(m));
  closeModal();
  toast2('状态名称已保存', 'ok');
  render();
}

function vOrders() {
  const statuses = ordStatuses();
  const tabs = [{ key: '', name: '全部' }].concat(statuses.map((s) => ({ key: s.key, name: s.name })));
  const all = orderFilter();
  const pages = Math.max(1, Math.ceil(all.length / state.per));
  if (state.page > pages) state.page = pages;
  const list = all.slice((state.page - 1) * state.per, state.page * state.per);

  return `
  <div class="page-head">
    <div><h1>订单管理</h1><div class="desc">共 ${DB.orders().length} 笔订单，当前筛选 ${all.length} 笔</div></div>
    <div class="acts">
      <button class="btn btn-ghost" onclick="editStatusNames()">自定义状态名称</button>
      <button class="btn btn-ghost" onclick="toast2('演示环境：订单导出 Excel')">导出订单</button>
    </div>
  </div>

  <div class="card">
    <div class="toolbar2">
      ${tabs.map((t) => `<button class="btn ${state.ostatus === t.key ? 'btn-navy' : 'btn-ghost'} btn-sm" onclick="state.ostatus='${t.key}';state.page=1;render()">${esc(t.name)}</button>`).join('')}
      <div class="sp"></div>
      <div class="search2">
        ${svgIc('<circle cx="11" cy="11" r="6.2" stroke="currentColor" stroke-width="1.7"/><path d="M16 16l4 4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>', 14)}
        <input class="input" id="oq" placeholder="订单号 / 客户" value="${esc(state.q)}" onkeydown="if(event.key==='Enter'){state.q=this.value.trim();state.page=1;render()}">
      </div>
    </div>

    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>订单号</th><th>客户</th><th>商品</th><th>金额</th><th>支付方式</th><th>状态</th><th>下单时间</th><th style="width:170px">操作</th></tr></thead>
        <tbody>
          ${list.length ? list.map((o) => {
            const acts = ordNextActions(o);
            return `
            <tr>
              <td class="num" style="font-size:12px"><a href="javascript:;" onclick="viewOrder('${o.id}')" style="color:#2B6CB0">${o.id}</a></td>
              <td>${esc(o.customer)}<br><span style="font-size:11px;color:#8B95A3">${esc(o.company)}</span></td>
              <td style="font-size:12px;color:#5A6675;max-width:200px">${(o.items || []).length ? esc(o.items[0].name) : '—'}${(o.items || []).length > 1 ? ` 等 ${o.items.length} 种` : ''}<br><span style="color:#8B95A3">共 ${(o.items || []).reduce((s, x) => s + (+x.qty || 0), 0)} 件</span></td>
              <td class="num" style="font-weight:600">¥${money2(o.total)}</td>
              <td style="font-size:12px">${esc(o.payMethod)}${o.payNo ? `<br><span style="font-size:11px;color:#8B95A3">流水 ${esc(o.payNo)}</span>` : ''}</td>
              <td>${badgeOf(o.status)}</td>
              <td style="font-size:12px;color:#8B95A3">${o.createdAt}</td>
              <td>
                <div class="ops">
                  <button class="btn-text" onclick="viewOrder('${o.id}')">详情</button>
                  ${acts.map((a) => `<button class="btn-text ${a.cls || ''}" onclick="${a.ship ? `shipOrder('${o.id}')` : `setOrderStatus('${o.id}','${a.n}')`}">${a.t}</button>`).join('')}
                </div>
              </td>
            </tr>`; }).join('') : `<tr><td colspan="8"><div class="empty2"><h4>暂无订单</h4><p>当前筛选条件下没有订单</p></div></td></tr>`}
        </tbody>
      </table>
    </div>

    <div class="pager2">
      <span>共 ${all.length} 条</span>
      <div class="pgs">
        <button ${state.page === 1 ? 'disabled' : ''} onclick="state.page--;render()">上一页</button>
        ${Array.from({ length: pages }, (_, i) => i + 1).map((n) => `<button class="${n === state.page ? 'on' : ''}" onclick="state.page=${n};render()">${n}</button>`).join('')}
        <button ${state.page === pages ? 'disabled' : ''} onclick="state.page++;render()">下一页</button>
      </div>
    </div>
  </div>`;
}

function viewOrder(id) {
  const o = DB.order(id);
  if (!o) return;
  const goods = (o.items || []).reduce((s, x) => s + (+x.price || 0) * (+x.qty || 0), 0);
  const body = `
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:16px">
      ${badgeOf(o.status)}
      <span style="font-size:12.5px;color:#8B95A3">下单时间 ${o.createdAt}</span>
    </div>

    <div class="sec-title">客户信息</div>
    <table class="tbl" style="border:1px solid var(--line);border-radius:4px;overflow:hidden">
      <tr><td style="width:100px;color:#8B95A3">联系人</td><td>${esc(o.customer)}　${esc(o.phone)}</td></tr>
      <tr><td style="color:#8B95A3">公司</td><td>${esc(o.company)}</td></tr>
      <tr><td style="color:#8B95A3">收货地址</td><td style="line-height:1.7">${esc(o.addr)}</td></tr>
    </table>

    <div class="sec-title">商品明细</div>
    <table class="tbl" style="border:1px solid var(--line)">
      <thead><tr><th>商品</th><th>单价</th><th>数量</th><th style="text-align:right">小计</th></tr></thead>
      <tbody>
        ${o.items.map((x) => `<tr>
          <td><b>${esc(x.name)}</b><br><span style="font-size:11px;color:#8B95A3">${esc(x.brand)} · ${esc(x.pkg || '')}</span></td>
          <td class="num">¥${money2(x.price)}</td>
          <td class="num">${comma(x.qty)}</td>
          <td class="num" style="text-align:right">¥${money2(x.price * x.qty)}</td>
        </tr>`).join('')}
      </tbody>
    </table>

    <div class="sec-title">金额与物流</div>
    <table class="tbl" style="border:1px solid var(--line)">
      <tr><td style="width:100px;color:#8B95A3">商品金额</td><td class="num">¥${money2(goods)}</td></tr>
      <tr><td style="color:#8B95A3">运费</td><td class="num">¥${money2(o.freight)}</td></tr>
      <tr><td style="color:#8B95A3">支付方式</td><td>${esc(o.payMethod)}${o.payChannel === 'bank' ? ' · 对公转账' : ''}</td></tr>
      <tr><td style="color:#8B95A3">应付总额</td><td class="num" style="font-size:16px;font-weight:700;color:#E23B2E">¥${money2(o.total)}</td></tr>
      ${o.express ? `<tr><td style="color:#8B95A3">物流</td><td>${esc(o.express.company)}　<span class="num">${esc(o.express.no)}</span></td></tr>` : ''}
    </table>

    ${o.payChannel === 'bank' ? `
    <div class="sec-title">对公转账回款信息</div>
    <table class="tbl" style="border:1px solid var(--line)">
      <tr><td style="width:100px;color:#8B95A3">银行流水号</td><td class="num" style="font-weight:600">${o.payNo ? esc(o.payNo) : '<span style="color:#E23B2E;font-weight:400">客户尚未回填</span>'}</td></tr>
      <tr><td style="color:#8B95A3">实付金额</td><td class="num">${o.payAmount ? '¥' + money2(o.payAmount) : '—'}</td></tr>
      <tr><td style="color:#8B95A3">对账结果</td><td>${o.payAmount ? (Math.abs((+o.payAmount || 0) - (+o.total || 0)) < 0.01 ? '<span style="color:#12A05C">金额一致</span>' : '<span style="color:#E23B2E">金额不一致（应付 ¥' + money2(o.total) + '）</span>') : '待回填'}</td></tr>
    </table>` : ''}`;

  const na = ordNextActions(o);
  const foot = `${na.filter((a) => a.ship).map((a) => `<button class="btn btn-primary" onclick="closeDrawer();shipOrder('${o.id}')">去发货</button>`).join('')}
    ${na.filter((a) => !a.ship).map((a) => `<button class="btn btn-ghost" onclick="closeDrawer();setOrderStatus('${o.id}','${a.n}')">${a.t}</button>`).join('')}
    <button class="btn btn-ghost" onclick="closeDrawer()">关闭</button>`;
  openDrawer('订单详情 · ' + o.id, body, foot);
}

function shipOrder(id) {
  const o = DB.order(id);
  openModal('订单发货 · ' + o.id,
    `<div class="field"><label>收货人</label><input class="input" value="${esc(o.customer)}　${esc(o.addr)}" readonly style="background:#F7F9FC;color:#5A6675"></div>
     <div class="field"><label>快递公司<span class="req">*</span></label>
       <select class="select" id="ex-co">
         <option>顺丰速运</option><option>京东物流</option><option>德邦快递</option><option>中通快递</option><option>自提</option>
       </select></div>
     <div class="field"><label>运输方式</label>
       <select class="select" id="ex-mode">
         <option value="普运">顺丰普运（陆运）</option>
         <option value="空运">顺丰空运（航空）</option>
       </select></div>
     <div class="field"><label>运单号<span class="req">*</span></label>
       <input class="input" id="ex-no" placeholder="请输入运单号" value="SF${Date.now().toString().slice(-10)}"></div>
     <div class="hint">发货后订单状态变为「已发货」，前台会员中心可看到物流信息。待物流送达后再点「标记送达」。</div>`,
    `<button class="btn btn-ghost" onclick="closeModal()">取消</button>
     <button class="btn btn-primary" onclick="doShip('${id}')">确认发货</button>`);
}
function doShip(id) {
  const co = el('ex-co').value, no = el('ex-no').value.trim();
  const mode = el('ex-mode') ? el('ex-mode').value : '普运';
  if (!no) return toast2('请填写运单号', 'err');
  DB.shipOrder(id, co + ' · ' + mode, no);
  Cloud.updateOrder(id, { status: '已发货', express: { company: co, mode: mode, no: no } });
  closeModal();
  toast2('已发货，运单号 ' + no, 'ok');
  render(); renderMenu(curKey());
}
function cancelOrder(id) {
  DB.updateOrder(id, { status: '已取消' });
  Cloud.updateOrder(id, { status: '已取消' });
  toast2('订单已取消');
  render(); renderMenu(curKey());
}

/* ===================================================================
   发货 / 售后
   =================================================================== */
function vShipments() {
  const list = DB.orders().filter((o) => o.status === '待发货');
  return `
  <div class="page-head">
    <div><h1>发货管理</h1><div class="desc">${list.length} 笔订单等待发货，16:00 前需完成当天件</div></div>
  </div>
  ${list.length ? list.map((o) => `
    <div class="card" style="margin-bottom:10px">
      <div class="card-head">
        <h3 style="font-size:13px">${o.id} <span style="font-weight:400;color:#8B95A3;margin-left:8px">${o.createdAt}</span></h3>
        <span class="badge info">待发货</span>
      </div>
      <div class="card-body" style="display:flex;align-items:center;gap:16px;flex-wrap:wrap">
        <div style="flex:1;min-width:260px">
          <div style="font-size:13px;font-weight:600">${esc(o.customer)} · ${esc(o.company)}</div>
          <div style="font-size:12px;color:#8B95A3;margin-top:3px">${esc(o.addr)}</div>
        </div>
        <div style="font-size:12.5px;color:#5A6675">${o.items.map((x) => `${esc(x.name)} × ${x.qty}`).join('；')}</div>
        <div class="num" style="font-size:16px;font-weight:700">¥${money2(o.total)}</div>
        <button class="btn btn-primary" onclick="shipOrder('${o.id}')">发货</button>
      </div>
    </div>`).join('') : `<div class="card"><div class="empty2"><h4>没有待发货订单</h4><p>所有订单都已处理完毕</p></div></div>`}`;
}

function vAftersales() {
  const list = DB.orders().filter((o) => o.status === '退款中' || o.status === '已退款');
  return `
  <div class="page-head">
    <div><h1>售后管理</h1><div class="desc">退款申请与已处理记录</div></div>
  </div>
  <div class="card">
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>订单号</th><th>客户</th><th>金额</th><th>状态</th><th>申请时间</th><th style="width:150px">操作</th></tr></thead>
        <tbody>
          ${list.length ? list.map((o) => `<tr>
            <td class="num" style="font-size:12px">${o.id}</td>
            <td>${esc(o.customer)}<br><span style="font-size:11px;color:#8B95A3">${esc(o.company)}</span></td>
            <td class="num">¥${money2(o.total)}</td>
            <td>${badgeOf(o.status)}</td>
            <td style="font-size:12px;color:#8B95A3">${o.createdAt}</td>
            <td>${o.status === '退款中' ? `<button class="btn-text" onclick="approveRefund('${o.id}')">同意退款</button><button class="btn-text danger" onclick="toast2('已驳回')">驳回</button>` : '<span style="color:#8B95A3;font-size:12px">已处理</span>'}</td>
          </tr>`).join('') : `<tr><td colspan="6"><div class="empty2"><h4>暂无售后申请</h4><p>一切正常</p></div></td></tr>`}
        </tbody>
      </table>
    </div>
  </div>`;
}
function approveRefund(id) {
  DB.updateOrder(id, { status: '已退款' });
  toast2('已同意退款，款项将原路退回', 'ok');
  render(); renderMenu(curKey());
}

/* ===================================================================
   客户 / 文章
   =================================================================== */
function vCustomers() {
  const list = DB.customers();
  return `
  <div class="page-head">
    <div><h1>客户管理</h1><div class="desc">共 ${list.length} 位采购客户</div></div>
    <div class="acts"><button class="btn btn-ghost" onclick="toast2('演示环境：客户导出')">导出客户</button></div>
  </div>
  <div class="card">
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>客户</th><th>公司</th><th>手机</th><th>等级</th><th>订单数</th><th>累计采购</th><th>注册时间</th></tr></thead>
        <tbody>
          ${list.map((c) => `<tr>
            <td><b>${esc(c.n)}</b></td>
            <td style="font-size:12.5px">${esc(c.co)}</td>
            <td class="num" style="font-size:12px">${esc(c.ph)}</td>
            <td><span class="badge ${c.lv === '金牌' ? 'warn' : c.lv === '银牌' ? 'info' : 'off'}">${c.lv}</span></td>
            <td class="num">${c.orders}</td>
            <td class="num" style="font-weight:600">¥${comma(c.amt)}</td>
            <td style="font-size:12px;color:#8B95A3">${c.d}</td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>`;
}

function vArticles() {
  const list = DB.articles();
  return `
  <div class="page-head">
    <div><h1>文章公告</h1><div class="desc">首页公告位与 SEO 内容源，共 ${list.length} 篇</div></div>
    <div class="acts"><button class="btn btn-primary" onclick="editArticle()">写新文章</button></div>
  </div>
  <div class="card">
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>标题</th><th>分类</th><th>状态</th><th>浏览</th><th>日期</th><th>作者</th><th style="width:150px">操作</th></tr></thead>
        <tbody>
          ${list.map((a, i) => `<tr>
            <td><b style="font-weight:600">${esc(a.t)}</b></td>
            <td><span class="badge info">${a.cat}</span></td>
            <td>${a.st === '已发布' ? '<span class="badge on">已发布</span>' : '<span class="badge off">草稿</span>'}</td>
            <td class="num">${a.v || 0}</td>
            <td style="font-size:12px;color:#8B95A3">${a.d}</td>
            <td style="font-size:12.5px">${esc(a.a)}</td>
            <td><div class="ops">
              <button class="btn-text" onclick="editArticle(${i})">编辑</button>
              <button class="btn-text" onclick="toggleArticle(${i})">${a.st === '已发布' ? '下线' : '发布'}</button>
              <button class="btn-text danger" onclick="delArticle(${i})">删除</button>
            </div></td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>`;
}

function editArticle(i) {
  const isNew = i == null;
  const a = isNew ? { t: '', cat: '公告', st: '草稿', a: '运营中心' } : DB.articles()[i];
  openModal(isNew ? '写新文章' : '编辑文章',
    `<div class="field"><label>标题<span class="req">*</span></label><input class="input" id="a-t" value="${esc(a.t)}"></div>
     <div class="form-grid">
       <div class="field"><label>分类</label><select class="select" id="a-cat">
         ${['公告', '上新', '技术', '服务'].map((c) => `<option ${a.cat === c ? 'selected' : ''}>${c}</option>`).join('')}
       </select></div>
       <div class="field"><label>状态</label><select class="select" id="a-st">
         <option ${a.st === '已发布' ? 'selected' : ''}>已发布</option>
         <option ${a.st === '草稿' ? 'selected' : ''}>草稿</option>
       </select></div>
     </div>
     <div class="field"><label>正文</label><textarea class="textarea" id="a-body" rows="6" placeholder="正文内容，发布后展示在前台资讯页">${esc(a.body || '')}</textarea></div>`,
    `<button class="btn btn-ghost" onclick="closeModal()">取消</button>
     <button class="btn btn-primary" onclick="saveArticle(${isNew ? 'null' : i})">保存</button>`);
}
function saveArticle(i) {
  const list = DB.articles();
  const t = el('a-t').value.trim();
  if (!t) return toast2('请填写标题', 'err');
  const item = { t, cat: el('a-cat').value, st: el('a-st').value, body: el('a-body').value, a: '运营中心', d: new Date().toISOString().slice(0, 10), v: i == null ? 0 : (list[i].v || 0) };
  if (i == null) list.unshift(item); else list[i] = { ...list[i], ...item };
  DB.saveArticles(list);
  closeModal(); toast2('已保存', 'ok'); render();
}
function toggleArticle(i) {
  const list = DB.articles();
  list[i].st = list[i].st === '已发布' ? '草稿' : '已发布';
  DB.saveArticles(list); render();
}
function delArticle(i) {
  const list = DB.articles();
  list.splice(i, 1);
  DB.saveArticles(list); toast2('已删除'); render();
}

/* ===================================================================
   系统设置
   =================================================================== */
/* ===================================================================
   开票资料审核
   =================================================================== */
let invList = [], invLoaded = false, invLoading = false, invFilter = 'pending';

function loadInvoices(force) {
  if (invLoading) return;
  if (invLoaded && !force) return;
  invLoading = true;
  apiFetch('/api/invoices').then((d) => {
    invLoading = false;
    if (d && d.ok && Array.isArray(d.invoices)) { invList = d.invoices; invLoaded = true; render(); }
  }).catch(() => { invLoading = false; });
}

const INV_STATUS = {
  pending: ['待审核', 'warn'],
  approved: ['已通过', 'on'],
  rejected: ['未通过', 'danger']
};

function vInvoices() {
  if (!invLoaded) loadInvoices();
  const counts = { pending: 0, approved: 0, rejected: 0 };
  invList.forEach((x) => { if (counts[x.status] != null) counts[x.status]++; });
  const list = invFilter === 'all' ? invList : invList.filter((x) => x.status === invFilter);
  const tabs = [
    { k: 'pending', t: '待审核', n: counts.pending },
    { k: 'approved', t: '已通过', n: counts.approved },
    { k: 'rejected', t: '未通过', n: counts.rejected },
    { k: 'all', t: '全部', n: invList.length }
  ];

  return `
  <div class="page-head">
    <div><h1>开票审核</h1><div class="desc">客户提交的开票资料需审核通过后才能用于开票 · 待审 ${counts.pending} 条</div></div>
    <div class="acts"><button class="btn btn-ghost" onclick="invLoaded=false;loadInvoices(true)">刷新</button></div>
  </div>

  <div class="card">
    <div class="toolbar2">
      ${tabs.map((t) => `<button class="btn ${invFilter === t.k ? 'btn-navy' : 'btn-ghost'} btn-sm" onclick="invFilter='${t.k}';render()">${t.t}${t.n ? ' ' + t.n : ''}</button>`).join('')}
    </div>
    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>提交时间</th><th>客户</th><th>发票抬头</th><th>纳税人识别号</th><th>类型</th><th>状态</th><th style="width:150px">操作</th></tr></thead>
        <tbody>
          ${list.length ? list.map((x) => `
            <tr>
              <td style="font-size:12px;color:#8B95A3">${esc(x.createdAt || '')}</td>
              <td>${esc(x.customer || '—')}<br><span style="font-size:11px;color:#8B95A3">${esc(x.phone || '')}</span></td>
              <td style="font-size:12.5px"><b>${esc(x.title || '')}</b><br><span style="font-size:11px;color:#8B95A3">${esc(x.addr || '')}</span></td>
              <td class="num" style="font-size:12px">${esc(x.tax || '')}</td>
              <td style="font-size:12px">${x.type === 'special' ? '增值税专用' : '增值税普通'}</td>
              <td>${badgeOf2(INV_STATUS[x.status] ? INV_STATUS[x.status][0] : x.status, INV_STATUS[x.status] ? INV_STATUS[x.status][1] : 'off')}${x.status === 'rejected' && x.rejectReason ? `<br><span style="font-size:11px;color:#E23B2E">${esc(x.rejectReason)}</span>` : ''}</td>
              <td>
                <div class="ops">
                  <button class="btn-text" onclick="viewInvoice('${x.id}')">详情</button>
                  ${x.status !== 'approved' ? `<button class="btn-text" onclick="approveInvoice('${x.id}')">通过</button>` : ''}
                  ${x.status !== 'rejected' ? `<button class="btn-text danger" onclick="rejectInvoice('${x.id}')">驳回</button>` : ''}
                </div>
              </td>
            </tr>`).join('') : `<tr><td colspan="7"><div class="empty2"><h4>暂无记录</h4><p>当前筛选条件下没有开票资料</p></div></td></tr>`}
        </tbody>
      </table>
    </div>
  </div>`;
}

function badgeOf2(text, cls) { return `<span class="badge ${cls}">${esc(text)}</span>`; }

function viewInvoice(id) {
  const x = invList.find((v) => v.id === id);
  if (!x) return;
  const row = (k, v, mono) => `<tr><td style="width:110px;color:#8B95A3">${k}</td><td class="${mono ? 'num' : ''}">${esc(v || '—')}</td></tr>`;
  openModal('开票资料 · ' + (x.title || x.id),
    `<table class="tbl" style="border:1px solid var(--line)">
      ${row('客户', x.customer)}
      ${row('手机号', x.phone, 1)}
      ${row('企业名称', x.company)}
      ${row('发票类型', x.type === 'special' ? '增值税专用发票' : '增值税普通发票')}
      ${row('发票抬头', x.title)}
      ${row('税号', x.tax, 1)}
      ${row('开户银行', x.bank)}
      ${row('银行账号', x.acct, 1)}
      ${row('注册地址', x.addr)}
      ${row('注册电话', x.tel)}
      ${row('提交时间', x.createdAt)}
      ${row('审核时间', x.reviewedAt)}
    </table>
    <div class="hint" style="margin-top:12px">审核前请核对：抬头与营业执照一致、税号为 18 位统一社会信用代码、专票必须有开户行与账号。</div>`,
    `<button class="btn btn-ghost" onclick="closeModal()">关闭</button>
     ${x.status !== 'approved' ? `<button class="btn btn-primary" onclick="closeModal();approveInvoice('${x.id}')">审核通过</button>` : ''}
     ${x.status !== 'rejected' ? `<button class="btn btn-ghost" style="color:#E23B2E" onclick="closeModal();rejectInvoice('${x.id}')">驳回</button>` : ''}`);
}

function approveInvoice(id) {
  apiFetch('/api/invoices/' + encodeURIComponent(id), {
    method: 'PUT',
    body: JSON.stringify({ status: 'approved' })
  }).then((d) => {
    if (d && d.ok) {
      const x = invList.find((v) => v.id === id);
      if (x) { x.status = 'approved'; x.rejectReason = ''; }
      toast2('已审核通过', 'ok');
      render();
    } else toast2('操作失败', 'err');
  }).catch(() => toast2('操作失败：网络不可达', 'err'));
}

function rejectInvoice(id) {
  openModal('驳回开票资料',
    `<div class="field"><label>驳回原因<span class="req">*</span></label>
       <textarea class="textarea" id="rej-reason" rows="3" placeholder="如：税号与抬头不匹配 / 缺少开户行信息 / 抬头与营业执照不一致"></textarea></div>
     <div class="hint">原因会显示在客户的「开票资料」页，请写具体一点，方便对方修改。</div>`,
    `<button class="btn btn-ghost" onclick="closeModal()">取消</button>
     <button class="btn btn-primary" style="background:#E23B2E" onclick="doRejectInvoice('${id}')">确认驳回</button>`);
}

function doRejectInvoice(id) {
  const reason = el('rej-reason').value.trim();
  if (!reason) return toast2('请填写驳回原因', 'err');
  apiFetch('/api/invoices/' + encodeURIComponent(id), {
    method: 'PUT',
    body: JSON.stringify({ status: 'rejected', rejectReason: reason })
  }).then((d) => {
    if (d && d.ok) {
      const x = invList.find((v) => v.id === id);
      if (x) { x.status = 'rejected'; x.rejectReason = reason; }
      closeModal();
      toast2('已驳回', 'ok');
      render();
    } else toast2('操作失败', 'err');
  }).catch(() => toast2('操作失败：网络不可达', 'err'));
}

/* ===================================================================
   运费设置（顺丰运费模板）
   =================================================================== */
const FREIGHT_DEFAULT = {
  packWeight: 0.15,
  freeGate: 99,
  gd: { pu: { first: 13, add: 2 } },
  other: { pu: { first: 13, add: 7 }, air: { first: 22, add: 13 } }
};
let freightTpl = JSON.parse(JSON.stringify(FREIGHT_DEFAULT));
let freightLoaded = false;

function loadFreightTpl(cb) {
  if (freightLoaded) { if (cb) cb(); return; }
  apiFetch('/api/settings/freight').then((d) => {
    if (d && d.ok && d.value) freightTpl = Object.assign(JSON.parse(JSON.stringify(FREIGHT_DEFAULT)), d.value);
    freightLoaded = true;
    if (cb) cb();
  }).catch(() => { freightLoaded = true; if (cb) cb(); });
}

function vFreight() {
  if (!freightLoaded) { loadFreightTpl(() => render()); }
  const t = freightTpl;
  const cell = (path, val, unit) => `<input class="input num-in" data-p="${path}" value="${val}" step="0.01" min="0">`;

  return `
  <div class="page-head">
    <div><h1>运费设置</h1><div class="desc">深圳仓发货 · 默认顺丰 · 改完保存后前台结算页立即生效</div></div>
    <div class="acts"><button class="btn btn-primary" onclick="saveFreightTpl()">保存设置</button></div>
  </div>

  <div class="card" style="padding:20px 22px">
    <div class="sec-title" style="margin-top:0">首重与续重（元，首重 1kg）</div>
    <table class="tbl" style="border:1px solid var(--line)">
      <thead><tr><th>区域</th><th>运输方式</th><th style="width:150px">首重（1kg）</th><th style="width:150px">续重（元/kg）</th><th>说明</th></tr></thead>
      <tbody>
        <tr>
          <td><b>广东省内</b></td><td>顺丰普运</td>
          <td>${cell('gd.pu.first', t.gd.pu.first)}</td><td>${cell('gd.pu.add', t.gd.pu.add)}</td>
          <td style="font-size:12px;color:#8B95A3">省内仅此一种，前台不显示空运</td>
        </tr>
        <tr>
          <td rowspan="2"><b>广东省外</b></td><td>顺丰普运（陆运）</td>
          <td>${cell('other.pu.first', t.other.pu.first)}</td><td>${cell('other.pu.add', t.other.pu.add)}</td>
          <td style="font-size:12px;color:#8B95A3">陆运，2–4 天</td>
        </tr>
        <tr>
          <td>顺丰空运（航空）</td>
          <td>${cell('other.air.first', t.other.air.first)}</td><td>${cell('other.air.add', t.other.air.add)}</td>
          <td style="font-size:12px;color:#8B95A3">航空，1–2 天</td>
        </tr>
      </tbody>
    </table>

    <div class="sec-title">包邮与包装</div>
    <table class="tbl" style="border:1px solid var(--line)">
      <tbody>
        <tr><td style="width:180px;color:#8B95A3">包邮门槛（商品金额）</td><td>${cell('freeGate', t.freeGate)} <span style="font-size:12px;color:#8B95A3">元，满额免普运运费，空运补差价</span></td></tr>
        <tr><td style="color:#8B95A3">包装重量</td><td>${cell('packWeight', t.packWeight)} <span style="font-size:12px;color:#8B95A3">kg，每单固定加在商品实重上</span></td></tr>
      </tbody>
    </table>

    <div class="sec-title">计费规则说明</div>
    <div class="hint-box">
      <p>一、计费重量 = 商品毛重 × 数量 + 包装重量，按 0.1kg 向上取整；不足 1kg 按 1kg 的首重计。</p>
      <p>二、运费 = 首重价 + 续重价 ×（计费重量 − 1）。例：省内 3kg = 首重 + 续重 × 2。</p>
      <p>三、体积重量 = 长×宽×高 ÷ 12000，与实重取大者。元器件密度高，通常按实重计费。</p>
      <p>四、新疆、西藏、内蒙古、青海、宁夏、海南等偏远地区，顺丰实际收费高于标准价，差额由客服发货前电话确认。</p>
    </div>

    <div class="hint" style="margin-top:14px">以上为当前生效值，已同步到云端，前台结算页读取同一份数据。</div>
  </div>`;
}

function saveFreightTpl() {
  const t = JSON.parse(JSON.stringify(FREIGHT_DEFAULT));
  const setPath = (obj, path, val) => {
    const seg = path.split('.');
    let o = obj;
    for (let i = 0; i < seg.length - 1; i++) { o = o[seg[i]] = o[seg[i]] || {}; }
    o[seg[seg.length - 1]] = val;
  };
  document.querySelectorAll('.num-in').forEach((elx) => {
    const v = parseFloat(elx.value);
    if (isNaN(v) || v < 0) return;
    setPath(t, elx.dataset.p, v);
  });
  freightTpl = t;
  apiFetch('/api/settings/freight', { method: 'POST', body: JSON.stringify({ value: freightTpl }) })
    .then((d) => {
      if (d && d.ok) { toast2('\u8fd0\u8d39\u8bbe\u7f6e\u5df2\u4fdd\u5b58\uff0c\u524d\u53f0\u5df2\u751f\u6548', 'ok'); render(); }
      else toast2('\u4fdd\u5b58\u5931\u8d25\uff0c\u8bf7\u68c0\u67e5\u767b\u5f55\u72b6\u6001', 'err');
    }).catch(() => toast2('\u4fdd\u5b58\u5931\u8d25\uff1a\u7f51\u7edc\u4e0d\u53ef\u8fbe', 'err'));
}

function vSettings() {
  const s = DB.settings();
  return `
  <div class="page-head">
    <div><h1>系统设置</h1><div class="desc">店铺信息、运费规则、支付与物流渠道</div></div>
  </div>

  <div class="card" style="margin-bottom:12px">
    <div class="card-head"><h3>店铺信息</h3></div>
    <div class="card-body">
      <div class="form-grid">
        <div class="field"><label>店铺名称</label><input class="input" id="s-name" value="${esc(s.shopName)}"></div>
        <div class="field"><label>绑定域名</label><input class="input" id="s-domain" value="${esc(s.domain)}"></div>
        <div class="field"><label>客服电话</label><input class="input" id="s-tel" value="${esc(s.tel)}"></div>
        <div class="field"><label>业务邮箱</label><input class="input" id="s-email" value="${esc(s.email)}"></div>
        <div class="field full"><label>公司地址</label><input class="input" id="s-addr" value="${esc(s.address)}"></div>
      </div>
    </div>
  </div>

  <div class="card" style="margin-bottom:12px">
    <div class="card-head"><h3>运费规则</h3><span class="more">前台购物车按此计算</span></div>
    <div class="card-body">
      <div class="form-grid">
        <div class="field"><label>包邮门槛（元）</label><input class="input" id="s-free" type="number" value="${s.freeShip}"></div>
        <div class="field"><label>未满额运费（元）</label><input class="input" id="s-fee" type="number" value="${s.shipFee}"></div>
        <div class="field"><label>低库存预警阈值（件）</label><input class="input" id="s-low" type="number" value="${s.lowStock}"></div>
      </div>
    </div>
  </div>

  <div class="card" style="margin-bottom:12px">
    <div class="card-head"><h3>支付渠道</h3><span class="more">需在后台配置商户号与密钥后才能真收款</span></div>
    <div class="card-body">
      <div class="check-row" style="flex-direction:column;gap:12px">
        <label><input type="checkbox" id="pay-wx" ${s.pay.wx ? 'checked' : ''}> 微信支付（Native 扫码 / H5）<span class="badge on" style="margin-left:6px">已开通</span></label>
        <label><input type="checkbox" id="pay-ali" ${s.pay.ali ? 'checked' : ''}> 支付宝（电脑网站支付）<span class="badge on" style="margin-left:6px">已开通</span></label>
        <label><input type="checkbox" id="pay-bank" ${s.pay.bank ? 'checked' : ''}> 对公转账</label>
        <label><input type="checkbox" id="pay-credit" ${s.pay.credit ? 'checked' : ''}> 月结账期（需企业资质审核）</label>
      </div>
    </div>
  </div>

  <div class="card" style="margin-bottom:12px">
    <div class="card-head"><h3>物流渠道</h3></div>
    <div class="card-body">
      <div class="check-row" style="flex-direction:column;gap:12px">
        <label><input type="checkbox" id="sh-sf" ${s.ship.sf ? 'checked' : ''}> 顺丰速运</label>
        <label><input type="checkbox" id="sh-sfe" ${s.ship.sfe ? 'checked' : ''}> 顺丰特快</label>
        <label><input type="checkbox" id="sh-pick" ${s.ship.pick ? 'checked' : ''}> 到店自提</label>
      </div>
    </div>
  </div>

  <div style="display:flex;gap:10px">
    <button class="btn btn-primary" onclick="saveSettings()">保存设置</button>
    <button class="btn btn-ghost" onclick="if(confirm('确定恢复演示数据？所有修改将丢失')){localStorage.clear();location.reload()}">恢复演示数据</button>
  </div>`;
}

function saveSettings() {
  DB.saveSettings({
    shopName: el('s-name').value, domain: el('s-domain').value,
    tel: el('s-tel').value, email: el('s-email').value, address: el('s-addr').value,
    freeShip: +el('s-free').value, shipFee: +el('s-fee').value, lowStock: +el('s-low').value,
    pay: { wx: el('pay-wx').checked, ali: el('pay-ali').checked, bank: el('pay-bank').checked, credit: el('pay-credit').checked },
    ship: { sf: el('sh-sf').checked, sfe: el('sh-sfe').checked, pick: el('sh-pick').checked }
  });
  toast2('设置已保存', 'ok');
}

/* ===================================================================
   替代关系（crossref）
   queryPn = 客户会搜的型号（可以不在商品库）；altId = 我们已上架的商品
   =================================================================== */
/* 商品列表也以云端为准：后台删完/换设备登录，要能看到云端真实状态，
   否则本地缓存和云端对不上（后台 0 款、云端还有，或反过来） */
let __prodAt = 0, __prodLoading = false;
function maybeLoadProducts(cb) {
  if (__prodLoading || Date.now() - __prodAt < 60000) return;
  __prodLoading = true;
  const t = setTimeout(() => { __prodLoading = false; }, 12000);
  apiFetch('/api/products').then((d) => {
    clearTimeout(t);
    __prodLoading = false;
    __prodAt = Date.now();
    if (d && d.ok && Array.isArray(d.products)) {
      /* 只在本地为空（清缓存/换设备）且云端有数据时回填；
         本地有数据就不动，避免把离线新增还没推上去的商品冲掉 */
      if (!DB.products().length && d.products.length) {
        DB.saveProducts(d.products);
        syncToFront();
        if (typeof cb === 'function') cb();
      }
    }
  }).catch(() => { clearTimeout(t); __prodLoading = false; });
}

/* 品牌也要从云端拉：region（国产/进口）这类新字段只存在库里，
   不拉的话后台列表一直显示"未设"，前台筛选也就白搭 */
let __brAt = 0, __brLoading = false;
function maybeLoadBrands(cb) {
  if (__brLoading || Date.now() - __brAt < 60000) return;
  __brLoading = true;
  /* 兜底：请求要是挂住不回，别让标志位一直卡住（否则以后进页面再也不拉了） */
  const t = setTimeout(() => { __brLoading = false; }, 12000);
  apiFetch('/api/brands').then((d) => {
    clearTimeout(t);
    __brLoading = false;
    __brAt = Date.now();
    if (d && d.ok && Array.isArray(d.brands) && d.brands.length) {
      DB.saveBrands(d.brands);          // 顺带把前台缓存也刷新
      if (typeof cb === 'function') cb();
    }
  }).catch(() => { clearTimeout(t); __brLoading = false; });
}

let __crAt = 0, __crLoading = false;
function maybeLoadCrossref(cb) {
  if (__crLoading || Date.now() - __crAt < 60000) return;
  __crLoading = true;
  /* 先把上次没推成功的补推一遍，再拉云端 */
  flushCrossrefDirty()
    .then(() => Cloud.loadCrossref())
    .then((rows) => {
      __crLoading = false;
      __crAt = Date.now();
      if (rows && typeof cb === 'function') cb();
    })
    .catch(() => { __crLoading = false; });
}

let __missAt = 0, __missLoading = false;function maybeLoadMiss(cb) {
  /* 这个接口很轻，10 秒节流就够；间隔太长会让人以为报表是空的 */
  if (__missLoading || Date.now() - __missAt < 10000) return;
  __missLoading = true;
  Cloud.searchLog().then((w) => {
    __missLoading = false;
    __missAt = Date.now();
    window.__missWords = w || [];
    if (typeof cb === 'function') cb();
  }).catch(() => { __missLoading = false; });
}

const ALT_TYPE_TXT = { pin: '引脚兼容', func: '功能等效', alias: '同型号别名' };

function prodLabel(id) {
  const p = DB.product(id);
  return p ? (p.name + (p.brand ? '（' + p.brand + '）' : '')) : '未找到（' + id + '）';
}

function vCrossref() {
  const all = DB.crossref();
  const kw = String(state.xq || '').toLowerCase();
  const list = kw
    ? all.filter((r) => (r.queryPn + ' ' + (r.queryBrand || '') + ' ' + prodLabel(r.altId)).toLowerCase().includes(kw))
    : all;

  const pnCount = new Set(all.map((r) => r.queryPn)).size;
  const pinCount = all.filter((r) => r.altType === 'pin').length;
  const miss = window.__missWords || [];

  return `
  <div class="page-head">
    <div>
      <h1>替代关系</h1>
      <div class="desc">客户搜左列型号时，右侧商品会作为「替代参考」一起出现；左列型号没上架也能命中。</div>
    </div>
    <div class="acts">
      <button class="btn btn-ghost" onclick="openImportCrossref()">批量导入</button>
      <button class="btn btn-primary" onclick="editCrossref('')">+ 新增替代关系</button>
    </div>
  </div>

  <div class="stats" style="grid-template-columns:repeat(3,1fr)">
    <div class="stat"><div class="lb">替代关系</div><div class="vl">${all.length}<small>条</small></div><div class="df">覆盖 ${pnCount} 个被替代型号</div></div>
    <div class="stat"><div class="lb">引脚兼容级</div><div class="vl" style="color:#0B6BCB">${pinCount}<small>条</small></div><div class="df">客户可直接替换</div></div>
    <div class="stat"><div class="lb">搜索无结果</div><div class="vl" style="color:#E23B2E">${miss.length}<small>个词</small></div><div class="df">按这些词补替代关系</div></div>
  </div>

  <div class="card">
    <div class="toolbar2">
      <div class="search2">
        ${svgIc('<circle cx="11" cy="11" r="6.2" stroke="currentColor" stroke-width="1.7"/><path d="M16 16l4 4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>', 14)}
        <input class="input" id="xq" placeholder="被替代型号 / 品牌 / 替代商品" value="${esc(state.xq)}" onkeydown="if(event.key==='Enter'){state.xq=this.value.trim();render()}">
      </div>
      <div class="sp"></div>
      <span class="hint">共 ${list.length} 条</span>
    </div>

    <div class="tbl-wrap">
      <table class="tbl">
        <thead><tr><th>被替代型号</th><th>替代商品</th><th>替代等级</th><th>差异说明</th><th>状态</th><th style="width:120px">操作</th></tr></thead>
        <tbody>
          ${list.length ? list.map((r) => `
            <tr>
              <td>
                <b style="font-family:var(--mono);font-size:12.5px">${esc(r.queryPn)}</b>
                ${r.srcId
                  ? `<span class="cr-tag">行内</span>`
                  : `<span class="cr-tag q">搜索词</span>`}
                ${r.visibility === 'internal' ? `<span class="cr-tag i">仅内部</span>` : ''}
                ${r.queryBrand ? `<br><span style="font-size:11px;color:#8B95A3">${esc(r.queryBrand)}</span>` : ''}
                ${r.srcId ? `<br><span style="font-size:11px;color:#8B95A3">挂在 ${esc(r.srcId)} 那一行</span>` : ''}
              </td>
              <td>
                <a href="javascript:;" onclick="editProduct('${r.altId}')" style="color:#2B6CB0;font-size:12.5px">${esc(prodLabel(r.altId))}</a>
                <br><span style="font-size:11px;color:#8B95A3">${esc(r.altId)}</span>
              </td>
              <td><span class="badge ${r.altType === 'pin' ? 'info' : (r.altType === 'alias' ? 'done' : 'warn')}">${ALT_TYPE_TXT[r.altType] || '功能等效'}</span></td>
              <td style="font-size:12px;color:#5A6675;max-width:320px;line-height:1.6">${esc(r.note || '—')}</td>
              <td><span class="badge ${r.status === '停用' ? 'off' : 'on'}">${esc(r.status || '启用')}</span></td>
              <td>
                <div class="ops">
                  <button class="btn-text" onclick="editCrossref('${r.id}')">编辑</button>
                  <button class="btn-text danger" onclick="delCrossref('${r.id}')">删除</button>
                </div>
              </td>
            </tr>`).join('') : `<tr><td colspan="6"><div class="empty2"><h4>还没有替代关系</h4><p>点右上角「新增替代关系」，或从「搜索无结果」里挑客户真搜过的型号</p></div></td></tr>`}
        </tbody>
      </table>
    </div>
  </div>

  <div class="card" style="margin-top:14px">
    <div class="card-head">
      <h3>搜索无结果</h3>
      <span class="more">客户搜了但商城没命中的词，点「补一条」直接建替代关系</span>
    </div>
    <div style="padding:14px 16px">
      ${miss.length ? `<div class="miss-words">
        ${miss.map((w) => `<span class="mw-item">${esc(w.q)}<em>${w.times} 次</em>
          <a href="javascript:;" onclick="editCrossref('', ${JSON.stringify(w.q).replace(/"/g, '&quot;')})">补一条</a></span>`).join('')}
      </div>` : `<div class="hint">最近还没有搜不到的型号。前台搜索命中 0 条时会自动记到这里。</div>`}
    </div>
  </div>`;
}

/* ---------- 替代关系编辑器 ----------
   一个「替代商品」 + 多行「被替代型号」。每行有两种身份：
   · 能从商品库匹配到 → 带 srcId，前台挂在那款商品下面
   · 匹配不到（手打）→ srcId 为空，只按搜索词命中
   保存走 /api/crossref/batch，一次把增/改/删都做完。 */
let editingAltRows = [];
let editingBatchIds = [];
let editingAltId = '';

function altRowKey() { return 'ar' + Math.random().toString(36).slice(2, 8); }

function findProd(kw) {
  const k = String(kw || '').trim().toLowerCase();
  if (!k) return [];
  return DB.products()
    .filter((p) => String(p.name).toLowerCase().includes(k) || String(p.id).toLowerCase().includes(k))
    .sort((a, b) => (String(a.name).toLowerCase() === k ? -1 : 0) - (String(b.name).toLowerCase() === k ? -1 : 0))
    .slice(0, 8);
}

function prodLabelOf(p) {
  if (!p || !p.name) return '';
  return p.name + (p.brand ? '（' + p.brand + '）' : '') + ' · ' + p.id;
}

function acRender(boxId, list) {
  const box = document.getElementById(boxId);
  if (!box) return;
  if (!list.length) { box.innerHTML = ''; box.classList.remove('on'); return; }

  /* 下拉用 fixed 定位，跟着输入框走，免得被多行容器的 overflow 裁掉 */
  const inpId = boxId === 'ac-alt' ? 'x-alt-kw' : 'pn-' + boxId.slice(7);
  const inp = el(inpId);
  if (inp) {
    const r = inp.getBoundingClientRect();
    const w = Math.min(Math.max(r.width, 400), window.innerWidth - 24);
    box.style.width = w + 'px';
    box.style.left = Math.max(12, Math.min(r.left, window.innerWidth - w - 12)) + 'px';
    const below = window.innerHeight - r.bottom;
    /* 下面放不下就翻到上方 */
    box.style.top = (below < 200 && r.top > 240) ? '' : (r.bottom + 3) + 'px';
    box.style.bottom = (below < 200 && r.top > 240) ? (window.innerHeight - r.top + 3) + 'px' : '';
  }

  box.innerHTML = list.map((p) => `
    <div class="ac-item" onmousedown="acChoose('${boxId}','${p.id}')">
      <b>${esc(p.name)}</b>
      <span>${esc(p.id)} · ${esc(p.brand || '')} · ${esc(p.pkg || '')}</span>
      ${p.stock ? `<span class="ac-stock">库存 ${shortNum(p.stock)}</span>` : ''}
    </div>`).join('');
  box.classList.add('on');
}

/* 滚动时把下拉挪到输入框下面；输入框滚出视口才关掉。
   不能一滚动就关：输入框 focus 本身就会触发一次滚动 */
function repositionAc() {
  document.querySelectorAll('.ac-list.on').forEach((b) => {
    const inpId = b.id === 'ac-alt' ? 'x-alt-kw' : 'pn-' + b.id.slice(7);
    const inp = el(inpId);
    if (!inp) return;
    const r = inp.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) {
      b.classList.remove('on');
      b.innerHTML = '';
      return;
    }
    b.style.left = Math.max(12, Math.min(r.left, window.innerWidth - b.offsetWidth - 12)) + 'px';
    b.style.top = (r.bottom + 3) + 'px';
    b.style.bottom = '';
  });
}
document.addEventListener('scroll', repositionAc, true);
window.addEventListener('resize', repositionAc);

function acChoose(boxId, prodId) {
  const p = DB.product(prodId);
  if (!p) return;

  if (boxId === 'ac-alt') {
    editingAltId = p.id;
    const inp = el('x-alt-kw');
    if (inp) inp.value = prodLabelOf(p);
    const hint = el('x-alt-hint');
    if (hint) hint.textContent = '已选：' + prodLabelOf(p);
    acRender('ac-alt', []);
    return;
  }

  if (boxId.startsWith('ac-row-')) {
    const k = boxId.slice(7);
    const row = editingAltRows.find((r) => r.k === k);
    if (!row) return;
    row.srcId = p.id;
    row.pn = p.name;
    row.brand = p.brand || '';
    const pin = el('pn-' + k);
    if (pin) pin.value = p.name;
    const br = el('br-' + k);
    if (br) br.value = row.brand;
    acRender(boxId, []);
    updateSrcTag(k);
  }
}

function altSearch(kind, k) {
  const inpId = kind === 'alt' ? 'x-alt-kw' : 'pn-' + k;
  const boxId = kind === 'alt' ? 'ac-alt' : 'ac-row-' + k;
  const v = (el(inpId) || {}).value || '';
  acRender(boxId, findProd(v));
}

function onAltKw() {
  editingAltId = '';                     // 手打就当作未确认，必须点建议才生效
  const hint = el('x-alt-hint');
  if (hint) hint.textContent = '从建议里点一下才算选中，必须是已上架商品';
  altSearch('alt');
}

function onRowPn(k, v) {
  const row = editingAltRows.find((r) => r.k === k);
  if (!row) return;
  row.pn = v;
  if (row.srcId) {
    const p = DB.product(row.srcId);
    /* 手改成别的型号就当库外型号处理 */
    if (!p || p.name !== String(v).trim()) row.srcId = '';
  }
  altSearch('row', k);
  updateSrcTag(k);
}

function onRowBrand(k, v) {
  const row = editingAltRows.find((r) => r.k === k);
  if (row) row.brand = v;
}

function updateSrcTag(k) {
  const row = editingAltRows.find((r) => r.k === k);
  const tag = document.getElementById('tag-' + k);
  if (!row || !tag) return;
  const inLib = !!(row.srcId && DB.product(row.srcId));
  tag.textContent = inLib ? '库内' : '库外';
  tag.className = 'cr-src' + (inLib ? ' in' : '');
  tag.title = inLib ? '库内商品，客户搜到它时会挂出这个替代' : '库外型号，只按搜索词命中';
}

function paintAltRows() {
  const box = el('x-rows');
  if (!box) return;
  box.innerHTML = editingAltRows.map((r) => {
    const inLib = !!(r.srcId && DB.product(r.srcId));
    return `<div class="cr-row">
      <input type="checkbox" class="cr-sel" data-k="${r.k}">
      <div class="ac-wrap cr-pnw">
        <input class="input" id="pn-${r.k}" autocomplete="off" value="${esc(r.pn)}"
          placeholder="输型号 / 编号，从建议里选；也可以直接打库外型号"
          oninput="onRowPn('${r.k}', this.value)" onfocus="altSearch('row','${r.k}')">
        <div class="ac-list" id="ac-row-${r.k}"></div>
      </div>
      <input class="input cr-br" id="br-${r.k}" value="${esc(r.brand)}" placeholder="品牌"
        oninput="onRowBrand('${r.k}', this.value)">
      <span class="cr-src ${inLib ? 'in' : ''}" id="tag-${r.k}"
        title="${inLib ? '库内商品，客户搜到它时会挂出这个替代' : '库外型号，只按搜索词命中'}">${inLib ? '库内' : '库外'}</span>
      <button class="cr-del" onclick="delAltRow('${r.k}')" title="删除这一行">×</button>
    </div>`;
  }).join('');
}

function addAltRow() {
  editingAltRows.push({ k: altRowKey(), pn: '', brand: '', srcId: '', origId: null });
  paintAltRows();
  const last = editingAltRows[editingAltRows.length - 1];
  setTimeout(() => { const i = el('pn-' + last.k); if (i) i.focus(); }, 30);
}

function delAltRow(k) {
  editingAltRows = editingAltRows.filter((r) => r.k !== k);
  if (!editingAltRows.length) editingAltRows = [{ k: altRowKey(), pn: '', brand: '', srcId: '', origId: null }];
  paintAltRows();
}

function toggleAltAll(on) {
  document.querySelectorAll('.cr-sel').forEach((c) => { c.checked = !!on; });
}

function delAltSelected() {
  const ks = [...document.querySelectorAll('.cr-sel')].filter((c) => c.checked).map((c) => c.getAttribute('data-k'));
  if (!ks.length) return toast2('先勾选要删除的行', 'err');
  editingAltRows = editingAltRows.filter((r) => !ks.includes(r.k));
  if (!editingAltRows.length) editingAltRows = [{ k: altRowKey(), pn: '', brand: '', srcId: '', origId: null }];
  paintAltRows();
  toast2(`已删除 ${ks.length} 行`, 'ok');
}

function editCrossref(id, presetPn) {
  const r = id ? (DB.crossrefRow(id) || {}) : {};

  /* 批次 = 同一个替代商品 + 同等级 + 同可见性 + 同差异说明，视为一组一起编辑。
     这样同一个替代商品可以存在多组（不同说明/可见性），互不覆盖。 */
  let batch = [];
  if (id && r.altId) {
    batch = DB.crossref().filter((x) =>
      x.altId === r.altId
      && (x.altType || 'func') === (r.altType || 'func')
      && (x.visibility || 'public') === (r.visibility || 'public')
      && (x.note || '') === (r.note || ''));
  }
  editingBatchIds = batch.map((x) => x.id).filter(Boolean);
  editingAltId = r.altId || '';

  const seed = batch.length ? batch : [{ queryPn: presetPn || '', queryBrand: '', srcId: '' }];
  editingAltRows = seed.map((x) => ({
    k: altRowKey(),
    pn: x.queryPn || '',
    brand: x.queryBrand || '',
    srcId: x.srcId || '',
    origId: x.id || null
  }));

  const body = `
    <div class="form-grid">
      <div class="field full"><label>替代商品<span class="req">*</span></label>
        <div class="ac-wrap">
          <input class="input" id="x-alt-kw" autocomplete="off" placeholder="输入型号或商品编号搜索，如 SS34 / C1019"
            value="${esc(editingAltId ? prodLabelOf(DB.product(editingAltId) || {}) : '')}"
            oninput="onAltKw()" onfocus="altSearch('alt')">
          <div class="ac-list" id="ac-alt"></div>
        </div>
        <div class="hint" id="x-alt-hint">${editingAltId ? '已选：' + esc(prodLabelOf(DB.product(editingAltId) || {})) : '输入型号或编号后，从下拉建议里点一下选中'}</div>
      </div>

      <div class="field"><label>替代等级<span class="req">*</span></label>
        <select class="select" id="x-type">
          <option value="pin" ${r.altType === 'pin' ? 'selected' : ''}>引脚兼容（可直接换）</option>
          <option value="func" ${!r.altType || r.altType === 'func' ? 'selected' : ''}>功能等效（参数满足，封装可能不同）</option>
          <option value="alias" ${r.altType === 'alias' ? 'selected' : ''}>同型号别名（叫法不同）</option>
        </select></div>
      <div class="field"><label>前台可见性<span class="req">*</span></label>
        <select class="select" id="x-vis">
          <option value="public" ${(r.visibility || 'public') !== 'internal' ? 'selected' : ''}>公开 —— 客户能看到</option>
          <option value="internal" ${r.visibility === 'internal' ? 'selected' : ''}>仅内部 —— 只有后台能看到</option>
        </select></div>
      <div class="field"><label>状态</label>
        <select class="select" id="x-status">
          <option ${r.status !== '停用' ? 'selected' : ''}>启用</option>
          <option ${r.status === '停用' ? 'selected' : ''}>停用</option>
        </select></div>
      <div class="field"><label>排序权重</label>
        <input class="input" type="number" id="x-pri" value="${r.priority || 0}"></div>

      <div class="field full"><label>差异说明<span class="req">*</span></label>
        <textarea class="input" id="x-note" style="height:76px;line-height:1.7"
          placeholder="这一批型号共用同一条说明：写清引脚、封装、电气参数上的区别">${esc(r.note || '')}</textarea>
        <div class="hint">前台作为「替代参考」的悬浮说明；空着不给保存——替代买错是要赔钱的</div></div>

      <div class="field full">
        <label>被替代型号<span class="req">*</span>
          <span style="float:right;font-weight:400;font-size:12px;color:#8B95A3">共 ${editingAltRows.length} 行</span>
        </label>
        <div class="cr-tools">
          <label class="cr-all"><input type="checkbox" id="x-all" onchange="toggleAltAll(this.checked)"> 全选</label>
          <button class="btn btn-ghost btn-sm" onclick="delAltSelected()">删除所选</button>
          <button class="btn btn-ghost btn-sm" onclick="addAltRow()">+ 添加一行</button>
        </div>
        <div class="cr-rows" id="x-rows"></div>
        <div class="hint">
          带「库内」的行是商品库里的商品，客户搜到它时会挂出这个替代；
          带「库外」的行是你手打的型号，只有客户搜这个词才命中。
        </div>
      </div>
    </div>`;

  openDrawer(id ? '编辑替代关系' : '新增替代关系', body,
    `<button class="btn btn-ghost" onclick="closeDrawer()">取消</button>
     <button class="btn btn-primary" onclick="saveCrossref()">保存</button>`);

  paintAltRows();
}

async function saveCrossref() {
  const altId = editingAltId;
  const note = el('x-note').value.trim();
  if (!altId) return toast2('请选择替代商品：输型号或编号后从建议里点一下', 'err');
  if (!note) return toast2('请填写差异说明', 'err');

  const rows = editingAltRows
    .map((r) => ({
      id: r.origId || '',
      pn: String(r.pn || '').trim(),
      brand: String(r.brand || '').trim(),
      srcId: r.srcId || ''
    }))
    .filter((r) => r.pn);

  if (!rows.length) return toast2('至少填一个被替代型号', 'err');

  const seen = new Set();
  for (const r of rows) {
    const key = r.pn.toUpperCase();
    if (seen.has(key)) return toast2('型号重复了：' + r.pn, 'err');
    seen.add(key);
    if (r.srcId && r.srcId === altId) return toast2('「' + r.pn + '」就是替代商品本身，不能当被替代型号', 'err');
  }

  const keep = new Set(rows.map((r) => r.id).filter(Boolean));
  const delIds = editingBatchIds.filter((x) => !keep.has(x));

  const d = await apiFetch('/api/crossref/batch', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      altId,
      altType: el('x-type').value,
      visibility: el('x-vis').value,
      note,
      priority: +el('x-pri').value || 0,
      status: el('x-status').value,
      rows,
      delIds
    })
  });
  if (!d || !d.ok) return toast2('保存失败：' + ((d && d.error) || '网络异常，稍后重试'), 'err');

  closeDrawer();
  const fresh = await Cloud.loadCrossref();
  if (fresh) __crAt = Date.now();
  render();
  toast2(`已保存 ${d.saved} 条${d.deleted ? '，删除 ' + d.deleted + ' 条' : ''}`, 'ok');
}

function delCrossref(id) {
  const r = DB.crossrefRow(id);
  if (!r) return;
  openModal('删除替代关系',
    `<p style="font-size:13px;line-height:1.8">确定删除 <b>${esc(r.queryPn)}</b> → <b>${esc(prodLabel(r.altId))}</b> ？<br>
     删除后客户搜这个型号就不会再看到该替代品。</p>`,
    `<button class="btn btn-ghost" onclick="closeModal()">取消</button>
     <button class="btn btn-primary" onclick="doDelCrossref('${id}')">确认删除</button>`);
}
function doDelCrossref(id) {
  DB.deleteCrossref(id);
  closeModal();
  render();
  toast2('已删除');
}

/* CSV 解析：支持引号包裹的字段（差异说明里常有逗号） */
function parseCSV(text) {
  const rows = [];
  let row = [], cell = '', inQ = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"') {
        if (text[i + 1] === '"') { cell += '"'; i++; } else inQ = false;
      } else cell += c;
    } else if (c === '"') inQ = true;
    else if (c === ',' || c === '\t') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += c;
  }
  if (cell.length || row.length) { row.push(cell); rows.push(row); }
  return rows
    .map((r) => r.map((s) => String(s).trim()))
    .filter((r) => r.some((x) => x));
}

function csvCell(v) {
  const s = String(v == null ? '' : v);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

/* 下载导入模板：带 BOM，Excel 直接打开不乱码 */
function downloadCrossRefTpl() {
  const head = ['被替代型号', '品牌', '替代商品编号', '类型', '差异说明', '挂载商品编号(可选)', '可见性(内部/公开,可选)'];
  const demo = [
    ['LM1117-3.3', 'TI', 'C1011', 'pin', 'SOT-223 引脚定义一致，800mA 输出能力相当；压差与静态电流略有差异，低压差场景建议实测', '', '公开'],
    ['STM32F103C8T6', 'ST', 'C1003', 'pin', 'LQFP-48 引脚兼容可直换；GD32F103 主频 108MHz 高于 72MHz，Flash 等待周期与外设时序需重新验证', 'C1001', '公开'],
    ['XHP-2', 'JST', 'C1033', 'func', '2.5mm 间距 2 位带锁扣；本行挂 C1033 仅作示意，实际请换成确认过的等效件', 'C1033', '内部']
  ];
  const csv = '\uFEFF' + [head, ...demo].map((r) => r.map(csvCell).join(',')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = '替代关系导入模板.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast2('模板已下载，用 Excel 打开填写', 'ok');
}

/* Excel 解析库按需加载，失败就提示另存 CSV */
function loadXLSX(cb) {
  if (window.XLSX) return cb();
  const s = document.createElement('script');
  s.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
  s.onload = () => cb();
  s.onerror = () => cb(new Error('解析库加载失败'));
  document.head.appendChild(s);
}

function pickImportFile(file) {
  if (!file) return;
  const hint = el('x-file-name');
  const fill = (rows) => {
    const txt = rows.map((r) => r.map(csvCell).join(',')).join('\n');
    el('x-csv').value = txt;
    if (hint) hint.textContent = `已读取 ${file.name}，共 ${rows.length} 行，可在下面核对后再导入`;
  };

  if (/\.csv$/i.test(file.name)) {
    const r = new FileReader();
    r.onload = () => fill(parseCSV(String(r.result).replace(/^\uFEFF/, '')));
    r.readAsText(file, 'UTF-8');
    return;
  }

  if (/\.(xlsx|xls)$/i.test(file.name)) {
    loadXLSX((err) => {
      if (err || !window.XLSX) {
        return toast2('Excel 解析库没加载出来，请把表格另存为 CSV 再上传', 'err');
      }
      const r = new FileReader();
      r.onload = () => {
        try {
          const wb = XLSX.read(new Uint8Array(r.result), { type: 'array' });
          const ws = wb.Sheets[wb.SheetNames[0]];
          const rows = XLSX.utils.sheet_to_json(ws, { header: 1, blankrows: false, defval: '' });
          /* 首行是表头就跳过 */
          const body = rows.filter((a) => a.some((x) => String(x).trim()));
          if (body.length && /被替代型号|型号|query/i.test(String(body[0][0] || ''))) body.shift();
          fill(body);
        } catch (e) {
          toast2('读取表格失败：' + e.message, 'err');
        }
      };
      r.readAsArrayBuffer(file);
    });
    return;
  }

  toast2('只支持 .xlsx / .xls / .csv', 'err');
}

function openImportCrossref() {
  openDrawer('批量导入替代关系', `
    <div class="imp-steps">
      <div class="imp-step"><b>1</b><span>下载模板，用 Excel 填写</span></div>
      <div class="imp-step"><b>2</b><span>把填好的表格拖进来，或点下方选择文件</span></div>
      <div class="imp-step"><b>3</b><span>核对解析结果，点「开始导入」</span></div>
    </div>

    <div style="margin:14px 0 12px">
      <button class="btn btn-ghost btn-sm" onclick="downloadCrossRefTpl()">↓ 下载导入模板（CSV）</button>
      <span class="hint" style="margin-left:8px">7 列：型号 / 品牌 / 替代商品编号 / 类型 / 差异说明 / 挂载商品编号 / 可见性</span>
    </div>

    <label class="imp-drop" id="imp-drop">
      <input type="file" accept=".csv,.xlsx,.xls" hidden onchange="pickImportFile(this.files[0]);this.value=''">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13A1.5 1.5 0 0 0 20 18.5V15" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
      <b>点击选择 Excel / CSV 文件</b>
      <span>支持 .xlsx / .xls / .csv，一次最多 500 行</span>
    </label>
    <div class="hint" id="x-file-name" style="margin:8px 0 0"></div>

    <div class="imp-or">或者直接把表格内容粘贴到下面（逗号或制表符分隔）</div>
    <textarea class="input" id="x-csv" style="height:210px;font-family:var(--mono);font-size:12px;line-height:1.8"
      placeholder="LM1117-3.3,TI,C1011,pin,SOT-223 引脚定义一致，800mA 输出相当
1N5822,Vishay,C1019,func,同为 40V/3A 肖特基，封装由 DO-201AD 换为贴片 SMA
STM32F103C8T6,ST,C1003,pin,LQFP-48 引脚兼容，主频与外设时序需重验,C1001"></textarea>
    <div class="hint">
      类型：<b>pin</b> 引脚兼容 / <b>func</b> 功能等效 / <b>alias</b> 同型号别名，留空默认 func。<br>
      第 6 列填商品编号 = 挂在那款商品下面；不填 = 只按搜索词命中。<br>
      第 7 列填 <b>内部</b> = 仅后台可见；留空 = 公开。替代商品编号不存在的那行会被跳过。
    </div>`,
    `<button class="btn btn-ghost" onclick="closeDrawer()">取消</button>
     <button class="btn btn-primary" onclick="doImportCrossref()">开始导入</button>`);

  /* 拖拽 */
  setTimeout(() => {
    const dz = el('imp-drop');
    if (!dz) return;
    dz.addEventListener('dragover', (e) => { e.preventDefault(); dz.classList.add('over'); });
    dz.addEventListener('dragleave', () => dz.classList.remove('over'));
    dz.addEventListener('drop', (e) => {
      e.preventDefault();
      dz.classList.remove('over');
      const f = e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) pickImportFile(f);
    });
  }, 60);
}

async function doImportCrossref() {
  const raw = el('x-csv').value.trim();
  if (!raw) return toast2('请先选择文件或粘贴内容', 'err');

  const rows = parseCSV(raw).filter((a) => a[0] && !/^被替代型号$/.test(a[0]));
  if (!rows.length) return toast2('没解析到有效行', 'err');

  const payload = rows.map((a) => ({
    queryPn: a[0], queryBrand: a[1] || '', altId: a[2] || '', altType: (a[3] || 'func'),
    note: a[4] || '', srcId: a[5] || '', visibility: /内部|internal/i.test(a[6] || '') ? 'internal' : 'public'
  }));
  const d = await Cloud.importCrossref(payload);
  if (!d || !d.ok) return toast2('导入失败：' + ((d && d.error) || '未知错误'), 'err');

  const fresh = await Cloud.loadCrossref();
  if (fresh) __crAt = Date.now();
  closeDrawer();
  render();
  toast2(`导入 ${d.inserted} 条${d.skipped ? '，跳过 ' + d.skipped + ' 条' : ''}`, d.skipped ? 'err' : 'ok');
  if (d.skipped && d.detail && d.detail.length) {
    console.warn('导入跳过的行：', d.detail);
  }
}

/* ---------- 会话 ---------- */
function curKey() { return ((location.hash || '#/dashboard').replace(/^#\/?/, '')).split('/')[0] || 'dashboard'; }
function logout() {
  localStorage.removeItem(K.session);
  if (typeof Cloud !== 'undefined' && Cloud.logout) Cloud.logout();
  else localStorage.removeItem('qs_admin_token');
  toast2('已退出登录');
  setTimeout(() => location.href = 'index.html', 500);
}

/* ---------- 启动 ---------- */
(function boot() {
  const tk = localStorage.getItem('qs_admin_token');
  if (!tk || !localStorage.getItem(K.session)) { location.replace('index.html'); return; }

  /* 向云端确认 token 还有效（过期或在别处登出就回登录页） */
  fetch(CHIPSTAR_API + '/api/me', { headers: { Authorization: 'Bearer ' + tk } })
    .then((r) => r.json())
    .then((d) => {
      if (!d || !d.ok) {
        localStorage.removeItem('qs_admin_token');
        location.replace('index.html');
        return;
      }
      const b = document.querySelector('.who b');
      const sp = document.querySelector('.who span');
      if (b && d.user) b.textContent = d.user.name || d.user.username;
      if (sp) sp.textContent = d.user.role === 'admin' ? '超级管理员' : '运营';
      route();
    })
    .catch(() => route());   /* 网络抖动也先放行，本地数据照样能看 */
})();


/* ===================================================================
   分类新增 / 删除（写入 localStorage.qs_custom_cats，前台自动合并）
   =================================================================== */
const CAT_ICONS = {
  芯片: 'M8 8h8v8H8zM12 3v5M12 16v5M3 12h5M16 12h5',
  二极管: 'M4 12h4M16 12h4M8 7v10l7-5zM15 7v10',
  电容: 'M3 12h7M14 12h7M10 6v12M14 6v12',
  插头: 'M7 9h10v5a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3zM10 9V5M14 9V5',
  传感: 'M9 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0zM5 7a9 9 0 0 0 0 10M19 7a9 9 0 0 1 0 10',
  电源: 'M13 3L6 13h5l-1 8 7-10h-5z',
  工具: 'M14.6 3.2a5 5 0 0 0-4.7 6.9L4 15.9 8.1 20l5.8-5.9a5 5 0 1 0 .7-10.9z',
  其他: 'M12 2.6l8.6 4.3v10.2L12 21.4 3.4 17.1V6.9z'
};

function addCategory() {
  openModal('新增一级分类',
    `<div class="field"><label>分类名称<span class="req">*</span></label>
       <input class="input" id="nc-name" placeholder="如：光电器件"></div>
     <div class="form-grid">
       <div class="field"><label>前台图标</label>
         <select class="select" id="nc-icon">${Object.keys(CAT_ICONS).map((k) => `<option>${k}</option>`).join('')}</select></div>
       <div class="field"><label>二级分组名（可选）</label>
         <input class="input" id="nc-group" placeholder="如：LED / 光电传感器"></div>
     </div>
     <div class="hint" style="line-height:1.9">
       保存后：前台导航「全部商品分类」、筛选面板「目录」列会自动出现该分类；
       上传商品时在「所属分类」里选它即可。<br>
       筛选参数不用配置——商品只要带技术参数，前台会自动生成对应的筛选列。
     </div>`,
    `<button class="btn btn-ghost" onclick="closeModal()">取消</button>
     <button class="btn btn-primary" onclick="doAddCategory()">创建分类</button>`);
  setTimeout(() => el('nc-name') && el('nc-name').focus(), 60);
}

function doAddCategory() {
  const name = el('nc-name').value.trim();
  if (!name) return toast2('请填写分类名称', 'err');
  const group = el('nc-group').value.trim();
  const cat = {
    key: 'c' + Date.now().toString(36),
    name,
    icon: CAT_ICONS[el('nc-icon').value] || CAT_ICONS.其他,
    groups: group ? [{ h: group, links: [] }] : []
  };
  const extra = JSON.parse(localStorage.getItem('qs_custom_cats') || '[]');
  extra.push(cat);
  localStorage.setItem('qs_custom_cats', JSON.stringify(extra));
  if (!CATS.some((c) => c.key === cat.key)) CATS.push(cat);   // 当前页立即生效
  closeModal();
  toast2('分类「' + name + '」已创建，前台刷新即可看到', 'ok');
  render();
}

function delCategory(key) {
  const cat = CATS.find((c) => c.key === key);
  const n = DB.products().filter((p) => p.cat === key).length;
  openModal('删除分类',
    `<p style="font-size:13.5px;line-height:1.9">确定删除分类 <b>${esc(cat.name)}</b> 吗？<br>
     ${n ? `<span style="color:#E23B2E">该分类下还有 ${n} 款商品，删除后这些商品在前台将没有归属分类。</span>` : '该分类下暂无商品。'}</p>`,
    `<button class="btn btn-ghost" onclick="closeModal()">取消</button>
     <button class="btn btn-primary" style="background:#E23B2E" onclick="doDelCategory('${key}')">确认删除</button>`);
}

function doDelCategory(key) {
  const extra = JSON.parse(localStorage.getItem('qs_custom_cats') || '[]').filter((c) => c.key !== key);
  localStorage.setItem('qs_custom_cats', JSON.stringify(extra));
  const i = CATS.findIndex((c) => c.key === key);
  if (i >= 0) CATS.splice(i, 1);
  closeModal();
  toast2('分类已删除', 'ok');
  render();
}
