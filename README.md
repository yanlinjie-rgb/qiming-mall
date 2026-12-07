# 启明芯城 CHIPSTAR — 电子元器件商城

面向研发与中小批量生产的电子元器件现货商城，对标立创商城的交互结构。纯静态前端 + 本地数据驱动的后台管理系统，零构建、零依赖，可直接托管在 GitHub Pages / Cloudflare Pages / 任意静态服务器。

> 当前为**演示版本**：支付、物流、短信等外部服务均为占位交互，商品与订单数据存放在浏览器 localStorage。

---

## 在线预览

- **前台商城**：https://yanlinjie-rgb.github.io/qiming-mall/
- **商家后台**：https://yanlinjie-rgb.github.io/qiming-mall/admin/
  - 演示账号 `admin`，登录密码见后台登录页下方的提示（另需输入页面上的 4 位验证码）
  - ⚠️ 这是纯前端演示账号，没有真实权限。接入真实后端前必须改成服务端鉴权

---

## 页面结构

### 前台（`/`）

| 文件 | 说明 |
|---|---|
| `index.html` | 首页：分类树、轮播、热销 Tab、品牌墙、应用方案、BOM 上传区 |
| `products.html` | 商品列表：**多列联动筛选**（目录树/品牌/归属地/封装/分类专属参数）+ 立创式搜索行（参数/标签/价格梯度/库存交期/数量加购）+ 排序 + 清单/瀑布切换 |
| `product.html` | 商品详情：阶梯价随数量实时计算、规格书下载、技术文档、替代型号、FAQ |
| `brands.html` | **品牌专区总览**：6099 个品牌，A-Z 首字母索引 + 关键词搜索 + 公司简介弹窗 |
| `brand.html` | 单个品牌页：品牌字标、公司简介、官网、主营产品、该品牌在售商品 |
| `new.html` | 新品上市：本周上新、往期上架记录表 |
| `solution.html` | 应用方案：5 个行业方案的坑点、布板建议、推荐器件清单（可整套加购） |
| `bom.html` | BOM 配单：粘贴料表自动匹配现货、算阶梯价、缺料给建议、一键加购 |
| `cart.html` | 购物车：勾选、改数量、阶梯价重算、满 ¥99 包邮 |
| `checkout.html` | 结算：收货地址、配送、支付、发票、订单摘要 |
| `login.html` | 登录 / 注册 |
| `member.html` | 会员中心：订单概览、状态筛选、再次购买 |

### 后台（`/admin/`）

单页应用（hash 路由），10 个模块：

仪表盘（7 日销售折线、订单状态分布、热销榜）、商品管理（增删改查、上下架、参数编辑、规格书上传）、分类管理、库存管理（低库存预警、入库）、订单管理（详情、发货、取消）、发货管理、售后管理、客户管理、文章公告、系统设置。

**前后台数据联动**：后台修改商品后会写入 `localStorage.qs_front_products`，前台加载时优先采用，下架商品自动从前台移除。

---

## 目录结构

```
.
├── index.html / products.html / product.html / brand.html
├── new.html / solution.html / bom.html / brands.html
├── data/
│   ├── brands.js             品牌索引（6099 条，315KB）
│   ├── brands-stat.js        品牌统计
│   └── desc/A.js … Z.js      按首字母分片的品牌介绍（点开才加载）
├── brandimg/                 品牌 logo（5768 张，26.7MB）
├── cart.html / checkout.html / login.html / member.html
├── admin/
│   ├── index.html            后台登录
│   ├── app.html              后台主界面
│   └── assets/{css,js}
├── assets/
│   ├── css/                  style(基础) home(首页) shop(列表详情) trade(交易)
│   ├── js/
│   │   ├── data.js           商品/品牌/分类数据（换成接口 JSON 即可对接后端）
│   │   └── app.js            公共组件、购物车、封装 SVG 生成器
│   ├── img/logo.png
│   └── docs/                 40 份演示用 datasheet PDF
├── _build-datasheets.js      根据 data.js 批量生成 PDF 的脚本
└── _build-brands.js          根据品牌清单 xlsx 生成索引/分片/图片的脚本
```

---

## 本地运行

静态站不需要构建，但**必须用 HTTP 方式打开**（`file://` 下部分浏览器会限制 localStorage）：

```bash
python -m http.server 8080
# 然后访问 http://127.0.0.1:8080
```

**品牌 LOGO**：首页品牌墙、品牌页头部、品牌专区均用品牌清单里的真实 LOGO（`brandimg/{品牌ID}.jpg`，白底 JPEG，配 `mix-blend-mode: multiply` 融入白背景）。清单里没有 LOGO 的品牌（ST 意法半导体、Sunlord 顺络电子、CJ 长电科技）用白底彩色字标兜底。改 LOGO 只需改 `assets/js/data.js` 里对应品牌的 `logo` 字段。

**站点图标**：`assets/img/favicon.ico`（16~256 多尺寸）+ `favicon-16/32/48/96.png` + `apple-touch-icon.png`，深蓝 `#18375A` 大写 C。生成方式：Arial Black 渲染 → 按字形边界裁剪 → 等比缩放到画布宽度 80%，保证 16px 下仍可辨。

**品牌专区的数据来源**：《启明芯城品牌清单.xlsx》（6690 条，含品牌名/首字母/公司简介/logo 路径）。构建时做了三件事：合并同名的中英文写法（如 `VISHAY` / `VISHAY (威世)` / `VISHAY/威世` 合为一条，6690 → 6093）、补齐清单缺失但站内有货的品牌（ST、Sunlord）、把公司简介按首字母切片避免首屏卡顿。重新生成：

```bash
BRAND_XLSX="/path/启明芯城品牌清单.xlsx" \
BRAND_IMG="/path/品牌专区/images" \
BRAND_OUT="." \
PYTHON_BIN="python" \
node _build-brands.js
```

重新生成规格书 PDF（可选）：

```bash
node _build-datasheets.js
```

---

## 技术说明

**商品图片不用实拍图**。13 种封装的 SVG 生成器（`app.js` 里的 `ART`）：QFP / SOIC / SOT / TO-220 / 贴片 / 电解 / 电感 / 模块 / 排针 / Type-C / 继电器 / DIP / OLED。按商品的 `art` 字段调用，风格统一、体积小、不依赖外部图床。

**筛选是标准分面搜索**。计算某一列的候选值时先排除该列自身条件，所以勾选品牌后其它列会自动收窄到剩余可选值。

**品牌是独立主体**：后台「品牌管理」建档（名称 / 中文名 / 归属地 / 官网 / 介绍 / LOGO / 授权代理证书 / 状态）。商品编辑时品牌只能从已建档品牌里选，`brand` 字段即品牌归属，品牌页的商品列表就是按该字段过滤出来的。前台 `brand.html?b=品牌名` 渲染品牌头 + 品牌产品 / 技术支持（证书）/ 品牌动态三个 tab，未建档的品牌也能进（显示「品牌档案完善中」并列出在售型号）。

**商品数据字段**（`assets/js/data.js`，后台可编辑并写入 localStorage）：

| 字段 | 说明 |
|---|---|
| `images` | 商品图片（后台可上传多张，第一张为封面；当前存 dataURL，接对象存储后改传 URL） |
| `tags` | 自定义标签，如「SMT 扩展库」「商城现货」，后台可随时增删 |
| `accessories` | 配套产品 id 列表，后台勾选已上架商品，前台详情页「配套产品」区块展示，可一键整套加购 |
| `ladder` | 阶梯价 `[[起订量, 单价], …]`，档位数量与单价都可自定义，后台可增删档位 |
| `orderStock` / `leadTime` | 订货库存与货期，前台显示「订货 X 个 · Y 发货」 |

**搜索结果行**按立创样式排布，一屏内看到：商品图（含收藏/对比/数据手册/复制）、型号（搜索词标黄）+ 品牌 / 封装 / 类目 / 编号、参数描述、优惠券与标签、价格梯度、库存交期（现货 + 订货）、数量与加入购物车（按阶梯价实时算总额）、近期成交与备货入口。

**站内链接统一新标签打开**：商城场景下用户要保留搜索结果页，所以详情、品牌、分类等站内跳转都用 `window.open(..., 'noopener')` 新开标签，后台保持当前页跳转。实现见 `assets/js/app.js` 的 `openLinksInNewTab`。

**三级分类体系**：主分类 13 个 / 大分类 37 个 / 子分类 538 个，对标立创商城的分类结构（数据源为「立创分类图册」导出的分类清单）。商品用三个字段挂分类：`cat`（主分类 key）、`cat2`（大分类名）、`cat3`（子分类名）。首页左侧分类树、导航下拉面板、列表页「目录」筛选列、详情页面包屑全部按这三级联动：

- 左侧分类树 13 项超出高度，面板内部滚动；hover 出的二级面板用 `position: fixed` 由 JS 定位并限制在视口内（滚动容器里的 absolute 会被 `overflow` 裁掉，这是必须用 fixed 的原因）。
- 列表页「目录」列是两级树：大分类可勾选也可以点 `+` 展开子分类，子分类单独可勾。选大分类 = 该大分类下全部商品，选子分类 = 精确到子分类。
- 分类面板里的子分类链接带 `sub=` 参数，点进去列表页会自动选中该子分类并展开对应大分类。
- 后台商品表单的大分类 / 三级分类是联动下拉，选项直接来自 `CATS`，避免手填名称不一致导致前台筛选分裂成两列。

**筛选轴自动推断**：分类里没有手工配置筛选维度时，系统会从该分类商品的技术参数中自动提取——出现率 ≥ 50%、取值 2~40 种的参数，按频次取前 4 个作为筛选列。所以新增分类、上传带参数的产品后，前台会自动长出对应的筛选列，不需要改代码。手工配置见 `products.html` 里的 `CAT_FACETS`。

**阶梯价**：由单价自动推导为 1+ / 10+(94%) / 100+(88%) / 1000+(82%) 四档，购物车按实际数量匹配对应档位。

**数据层**：`assets/js/data.js`（前台）+ `admin/assets/js/store.js`（后台）。接真实后端时只需把这两处的读写换成接口调用，界面层不用动。

---

## 后端（Cloudflare Workers + D1 + R2）

接口地址：`https://qiming-api.603779789.workers.dev`

| 方法 | 路径 | 鉴权 | 说明 |
|---|---|---|---|
| GET | `/api/bootstrap` | 公开 | 前台首屏数据（商品 + 品牌 + 设置），`assets/js/cloud.js` 加载时同步拉取 |
| POST | `/api/login` | 公开 | 账号密码换 token，PBKDF2-SHA256(10 万次) 校验，token 存 `sessions` 表 |
| POST | `/api/logout` | 登录 | 删除当前会话 |
| GET | `/api/me` | 登录 | 校验 token 是否有效 |
| POST | `/api/orders` | 公开 | 前台提交订单（结算页调用） |
| GET | `/api/orders` | 登录 | 后台订单列表，支持 `status` / `q` 过滤 |
| GET/PUT/DELETE | `/api/orders/:id` | 登录 | 订单详情、改状态/填运单、删除 |
| GET/POST | `/api/products` | 读公开 / 写登录 | 商品增改（PUT 语义，只写传进来的字段） |
| GET/POST/DELETE | `/api/products/:id` | 读公开 / 写登录 | 单个商品 |
| GET/POST/DELETE | `/api/brands` `/api/brands/:id` | 读公开 / 写登录 | 品牌 |
| POST | `/api/upload` | 登录 | 上传图片/PDF，返回可直接引用的 URL |
| GET | `/api/file/<key>` | 公开 | 文件回源（先查 R2，再查 D1） |
| GET/POST | `/api/crossref` | 登录 | 替代对照表列表 / 单条写入 |
| DELETE | `/api/crossref/:id` | 登录 | 删除替代关系 |
| POST | `/api/crossref/import` | 登录 | 批量导入（≤500 行，逐条校验替代商品编号） |
| POST / GET | `/api/search-log` | 写公开 / 读登录 | 搜索无结果上报 / 按词聚合报表 |

**认证**：登录后前端把 token 存 `localStorage.qs_admin_token`，所有写请求带 `Authorization: Bearer <token>`；返回 401 自动回登录页。token 有效期 7 天，退出登录即失效。**已移除原先硬编码在 `store.js` 里的 `X-Admin-Key`。**

**图片存储**：优先写入 R2 桶 `qiming-assets`；若 R2 未开通，自动降级为 base64 存 D1 的 `files` 表（单张上限 1MB），前端无需区分。上传前浏览器会先把图压到长边 1200px / JPEG 0.82，手机原图 3MB 能压到 150KB 左右。

**会话初始化**：`sessions` 表存的是 token 的 SHA-256 而非明文，库被读走也无法拿来登录。

---

## 替代参考（cross-reference）

搜索结果里的「替代参考」不是系统算出来的，而是查一张人工维护的对照表 `crossref`。同一张表支持两种挂法：

| 字段 | 含义 |
|---|---|
| `src_id` | **挂载商品**。有值 = 这条挂在那个商品行内（客户搜到该商品时，型号下方列出替代型号）；为空 = 只按搜索词命中 |
| `query_pn` | 客户会搜的型号。**允许不在商品库**——这是「原型号没上架也能出结果」的关键 |
| `query_brand` | 该型号品牌，用于展示「替代参考 XXX · JST」 |
| `alt_id` | 指向已上架商品，必须存在于 `products` |
| `alt_type` | `pin` 引脚兼容 / `func` 功能等效 / `alias` 同型号别名 |
| `note` | 差异说明。前台作为悬浮提示，后台保存时强制必填 |

对应的三种前台表现：

| 场景 | 数据 | 呈现 |
|---|---|---|
| 原型号有货，想看能换成什么 | `src_id` = 原型号商品，`alt_id` = 替代品 | 该商品行型号栏下方一个橙色「可替代参考」块，列出替代型号 + 兼容等级 |
| 原型号没上架，但有等效件 | `src_id` 空，`query_pn` = 客户搜的型号 | 顶部红色「未收录 XXX」+ 替代品作为独立结果行 + BOM 找料入口 |
| 只是叫法不同 / 别名 | `src_id` 空，`alt_type=alias` | 同场景二 |

搜索时的判断顺序（`products.html` 的 `baseList()`）：

1. `buildSrcAlts()` 把所有 `src_id` 非空的记录按商品分组 → 行内替代（与搜索词无关）
2. 关键词照常过滤商品库 → 直接命中
3. 关键词去 `crossref.query_pn` 做**标准化全等匹配**（去空格、横线、下划线、斜杠，统一大写），**只取 `src_id` 为空的记录**，避免与行内替代重复
4. 命中的 `alt_id` 补进结果并标「替代参考」，**不按当前分类过滤**（替代品常常不在同一类目）；已在直接命中里的不重复
5. 直接命中为空时才显示红色提示条；有直接命中不挂提示条，替代直接列在行内

`CROSSREF` 由 `cloud.js` 从 `/api/bootstrap` 拉全量写进 `localStorage.qs_front_crossref`，前台在本地比对，敲字不发请求。

后台「替代关系」页（菜单 · 商品 · 替代关系）提供：列表（用「行内 / 搜索词」标签区分挂法）、新增/编辑（可选挂载商品，选了自动带出型号；替代商品 + 差异说明必填）、删除、**批量导入**（`型号,品牌,替代商品编号,类型,差异说明,挂载商品编号(可选)`，从 Excel 直接粘贴，单次 500 行）、以及**搜索无结果报表**——前台搜索命中 0 条时自动上报 `/api/search-log`，报表里点「补一条」直接把那个型号填进新增表单。

**写入可靠性**：推送失败会把任务写进 `localStorage.qs_crossref_dirty` 队列，下次进页面先补推再拉云端；`Cloud.loadCrossref()` 拉取后会把队列里未成功的行合并回去，避免「云端覆盖本地」。D1 是主副本 + 读副本，**写入后立即查询可能读到旧值，等几秒再查**。

---

## 已知限制

- 支付、物流查询、短信验证码、BOM 解析均为占位交互
- 后台商品/品牌仍以 localStorage 为即时读写层，保存后异步推送云端：**同一台电脑操作即时，换电脑需要等推送完成**（推送失败会有 toast 提示）
- 订单已完全走云端，后台订单页打开时自动拉最新
- 演示用 datasheet PDF 每一页都带 DISCLAIMER，**不可作为设计或采购依据**，正式上线需替换为原厂文件

---

## 部署

GitHub Pages：仓库 Settings → Pages → Source 选择 `main` 分支根目录即可。仓库内的 `.nojekyll` 用于跳过 Jekyll 处理。

其他选择：Cloudflare Pages、阿里云 OSS 静态托管、腾讯云 COS + CDN。
