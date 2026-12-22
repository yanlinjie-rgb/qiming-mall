/* 启明芯城 - 云端数据同步（Cloudflare Workers + D1）
 *
 * 作用：页面加载时先把云端最新数据取回来，写进本地缓存，
 *      然后 app.js 里原有的 syncFromAdmin 会把这份数据合并进 PRODUCTS / BRANDS。
 *      这样后台改的东西，前台刷新就能看到。
 *
 * 设计说明：
 *   - 用同步 XHR，是为了保证在 app.js 渲染前数据就已经就位；
 *   - 取不到（离线 / 接口挂了）就静默跳过，页面照常用 data.js 的静态数据；
 *   - 不写死业务逻辑，只做「云端 → 本地缓存」这一件事。
 */
(function cloudSync() {
  var API = 'https://qiming-api.603779789.workers.dev';
  var T_PRODUCTS = 'qs_front_products';
  var T_BRANDS = 'qs_front_brands';

  try {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', API + '/api/bootstrap', false);
    /* 注意：同步 XHR 不允许设置 timeout，设了会抛 InvalidAccessError，
       整个脚本会被 catch 静默吞掉，表现就是「云端数据一直拉不到」。 */
    xhr.send(null);
    if (xhr.status !== 200) return;

    var d = JSON.parse(xhr.responseText);
    if (!d || !d.ok) return;

    /* 注意：空数组也要写进去——后台把商品删光时，空列表就是「全删了」，
       以前加了 .length 判断，导致删光后仍沿用旧缓存/静态数据 */
    if (Array.isArray(d.products)) {
      try {
        localStorage.setItem(T_PRODUCTS, JSON.stringify(d.products));
        window.__cloudProducts = d.products.length;
      } catch (e) {
        /* 存不下就至少把当前分类用不到图片剔掉再试一次 */
        var slim = d.products.map(function (p) {
          return Object.assign({}, p, { images: [] });
        });
        localStorage.setItem(T_PRODUCTS, JSON.stringify(slim));
      }
    }

    if (Array.isArray(d.brands)) {
      var alive = d.brands.filter(function (b) { return b.status !== '停用'; });
      try {
        localStorage.setItem(T_BRANDS, JSON.stringify(alive));
        window.__cloudBrands = alive.length;
      } catch (e) { /* ignore */ }
    }

    /* 替代对照表：搜索页用它判断「搜的型号有没有替代品」 */
    if (Array.isArray(d.crossref)) {
      try {
        localStorage.setItem('qs_front_crossref', JSON.stringify(d.crossref));
        window.__cloudCrossref = d.crossref.length;
      } catch (e) { /* ignore */ }
    }

    /* 商品替代料配置（后台商品编辑里勾选录入）：{ 商品id: { on, items: [{id,type}] } } */
    try {
      var ax = new XMLHttpRequest();
      ax.open('GET', API + '/api/settings/product_alts', false);
      ax.send(null);
      if (ax.status === 200) {
        var ad = JSON.parse(ax.responseText);
        if (ad && ad.ok && ad.value && typeof ad.value === 'object') {
          localStorage.setItem('qs_front_alts', JSON.stringify(ad.value));
          window.__cloudAlts = 1;
        }
      }
    } catch (e) { /* ignore */ }
  } catch (e) {
    /* 离线或接口异常，继续用静态数据 */
  }
})();
