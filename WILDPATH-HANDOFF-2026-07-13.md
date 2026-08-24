# WILDPATH 后续工作交接文档

日期：2026-07-13  
项目目录：`D:\codex-project\web6`  
当前分支：`codex/wildpath-static-store`

## 1. 新对话接手要求

开始后续设计或实现前，必须先使用：

- `@superpowers`
- `@product-design`
- Superpowers 对应工作流；已有批准计划时使用 `executing-plans`
- 实现或修复时使用 `test-driven-development`
- 对应的 frontend 实现技能
- Playwright 进行真实浏览器验收
- `verification-before-completion` / 对应 verification 技能

只有用户明确将范围扩大到 Shopify 或真实交易架构时才使用 `@shopify`。当前项目没有批准接入 Shopify。

开始时先运行只读检查：

```powershell
git status --short
git branch --show-current
```

## 2. 首先完整阅读

1. `WILDPATH-HANDOFF-2026-07-13.md`
2. `WILDPATH-HANDOFF-2026-07-12.md`
3. `WILDPATH-PRODUCT-DETAIL-A1-HANDOFF-2026-07-12.md`
4. `docs/superpowers/specs/2026-07-12-wildpath-product-detail-editorial-a1-design.md`
5. `docs/superpowers/plans/2026-07-12-wildpath-product-detail-editorial-a1.md`
6. `docs/superpowers/specs/2026-07-12-wildpath-product-image-presentation-b-design.md`
7. `docs/superpowers/plans/2026-07-12-wildpath-product-image-presentation-b.md`
8. `docs/superpowers/specs/2026-07-13-wildpath-remove-brand-filter-design.md`
9. `docs/superpowers/plans/2026-07-13-wildpath-remove-brand-filter.md`
10. `design-product-detail-editorial-a1-qa.md`
11. `design-product-image-presentation-b-qa.md`
12. `package.json`

需要追溯更早阶段时，再阅读项目根目录下其他 `design-*-qa.md` 和 `docs/superpowers/` 文档。

## 3. Git 与工作区安全

当前工作区包含大量 tracked/untracked 用户修改，全部必须保留。它们覆盖此前多个已批准阶段，不能被当作临时文件清理。

禁止：

- `git reset --hard`
- `git checkout -- .`
- 使用 `git restore` 覆盖用户文件
- `git clean`
- 删除无关文件
- 强制切换分支
- 创建 worktree
- 未经明确要求 stage、commit、push 或创建 PR

不得为了缩小 diff 或恢复“干净状态”覆盖任何已有修改。每个任务结束仅执行验证和 Git 只读检查。

## 4. 项目定位与边界

WILDPATH 是高完成度的静态户外用品目录体验：

- Next.js 16.2.10
- React 19.2.7
- TypeScript 5.7.2
- 本地 JSON 商品目录
- 140 个商品与本地审核图片
- 140 个静态商品详情页
- `localStorage` 本地演示购物车
- 生产构建共生成 147 个静态页面

它不是真实交易系统，也没有 Shopify、付款、订单、库存、税费、配送、退货、账户、评价、CMS 或履约后端。

所有后续文案和交互必须保持真实边界：

- 禁用结账文案：`Online checkout is not available`
- 辅助说明：`This site does not process payments or create orders.`
- 不得暗示库存、配送、退货、付款、订单、评价或真实购买能力

## 5. 已完成的最新批准工作

### 5.1 商品详情页 Editorial A1

`/products/[handle]/` 已完成 Editorial A1 升级：

- 桌面采用平衡双栏编辑式布局
- 移动端顺序为品牌/分类、标题、摘要、价格、画廊、本地加购、规格、Product information
- 图片使用暖中性色舞台、稳定留白和非破坏性 `contain`
- 仅在存在至少两张不同有效本地图时显示缩略图
- 缺失信息直接隐藏，不显示 Default、SKU unavailable、Not rated yet、demo 或待填充文案
- 底部仅保留必要的原始商品与数据来源链接
- 本地购物车和真实交易边界保持正常

主要新增或修改文件包括：

- `app/products/[handle]/page.tsx`
- `components/product-gallery.tsx`
- `components/product-purchase-panel.tsx`
- `lib/product-detail.ts`
- `lib/product-detail.test.ts`
- `app/globals.css`

### 5.2 全站商品展示图片排版 B

商品卡与商品详情图已统一为非破坏性展示：

- 暖中性色舞台
- 根据图片主体几何形态提供稳定留白
- 使用 `contain`，不强裁主体
- 保留已审核本地图片，不生成替代图、不远程热链

主要文件：

- `components/product-card.tsx`
- `components/product-gallery.tsx`
- `lib/product-image-presentation.ts`
- `lib/product-image-presentation.test.ts`
- `app/globals.css`

### 5.3 Collections 品牌筛选完整移除

用户批准选择“完整移除”，不只是隐藏 UI。

已完成：

- 删除品牌下拉控件
- 从 `CollectionState`、URL 解析/序列化、筛选计数、过滤逻辑和历史记录中移除品牌状态
- 旧 `?brand=...` 参数会被忽略并从 URL 清除
- 商品卡品牌标签和文本搜索能力保留
- 桌面控件重新排列为搜索、价格、排序
- 移动端三项按整行纵向排列
- 无布局空洞、无横向溢出

相关文件：

- `components/collection-browser.tsx`
- `lib/collection-filters.ts`
- `lib/collection-filters.test.ts`
- `app/globals.css`
- `docs/superpowers/specs/2026-07-13-wildpath-remove-brand-filter-design.md`
- `docs/superpowers/plans/2026-07-13-wildpath-remove-brand-filter.md`

## 6. 最新验证证据

2026-07-13 已完成新鲜全量验证：

- `npm run validate:catalog-image-reviews`：140 products，退出码 0
- `npm run validate:catalog-sample-mode`：140 products，退出码 0
- `npm run test:scrape`：28/28 通过
- `npm run test:storefront`：35/35 通过
- `npm run lint`：通过
- `npm run build`：通过，147 个静态页面
- `git diff --check`：通过；仅有工作区既有 LF/CRLF 警告
- 未 stage、commit、push 或创建 PR

品牌筛选移除的 TDD 证据：

- Task 1 RED：4 个预期失败，覆盖品牌解析、序列化和过滤残留
- Task 1 GREEN：focused 6/6，storefront 34/34
- Task 2 RED：源码契约测试发现品牌控件仍存在
- Task 2 GREEN：focused 7/7，storefront 35/35，lint 通过

生产静态导出 Playwright 验收：

- 桌面 1440×1024：仅有搜索、价格、排序；`scrollWidth === clientWidth === 1440`
- 移动 390×844：三项控件整行纵向排列；`scrollWidth === clientWidth === 390`
- 旧品牌 URL 自动清理
- 搜索空状态、分类、价格、排序、Back/Forward 正常
- 本地 Add to kit 正常打开购物车对话框
- 控制台：0 errors、0 warnings
- Collections 逐屏滚动加载：140 loaded、0 unloaded、0 broken

最新截图：

- `output/playwright/remove-brand-filter/01-desktop.png`
- `output/playwright/remove-brand-filter/02-mobile.png`

## 7. 当前本地预览

本次交接时生产静态导出曾通过以下地址提供：

- `http://127.0.0.1:3101/`
- `http://127.0.0.1:3101/collections/`

新对话不能假设服务仍在运行。先检查端口；如未运行，应从最新生产构建的 `out/` 启动静态文件服务器。最终验收不得用开发服务器代替生产静态导出。

## 8. 冻结区域与数据安全

除非用户在新对话明确批准新的范围，否则：

- 不修改首页设计
- 不修改共享商品卡之外的无关界面
- 不修改精选商品
- 不修改商品目录 JSON
- 不修改或替换已审核商品图片
- 不新增低质量商品
- 不伪造图片审核
- 不生成替代商品图
- 不使用远程热链图片
- 不接 Shopify

静态目录不得被描述为真实可交易商城。

## 9. 后续工作的执行方式

新对话中的下一项需求尚未定义。接手者应：

1. 完整阅读本交接及相关 spec/plan/QA。
2. 运行 Git 只读检查并报告当前分支和脏工作区。
3. 根据用户的新需求选择对应技能。
4. 如果用户提出新的设计方向，使用 Product Design 与 Superpowers brainstorming，一次只确认一个关键决策。
5. 如果用户明确要求继续某个已批准计划，直接使用 `executing-plans`，不要重新 brainstorming。
6. 所有功能或修复严格采用 TDD：RED、最小 GREEN、回归。
7. 使用真实生产静态导出进行 Playwright 验收。
8. 完成前运行 `verification-before-completion` 并重新执行完整验证，不能复用本交接中的历史结果作为完成证据。
9. 不 stage、commit、push 或创建 PR，除非用户明确要求。

## 10. 常用最终验证命令

```powershell
npm run validate:catalog-image-reviews
npm run validate:catalog-sample-mode
npm run test:scrape
npm run test:storefront
npm run lint
npm run build
git diff --check
git status --short
```

## 11. 可复制到新对话的启动提示

```text
请接手 WILDPATH 的后续工作。

项目目录：D:\codex-project\web6

开始前必须使用 @superpowers、@product-design，以及与任务对应的 Superpowers、frontend、Playwright 和 verification 技能。只有我明确扩大到 Shopify 或真实交易架构时才能使用 @shopify；当前不允许扩大。

首先完整阅读：
1. D:\codex-project\web6\WILDPATH-HANDOFF-2026-07-13.md
2. 该文档“首先完整阅读”章节列出的所有相关文件

开始时先运行：
git status --short
git branch --show-current

当前工作区有大量 tracked/untracked 用户修改，必须全部保留。禁止 reset、checkout 覆盖、restore 覆盖、clean、创建 worktree，以及未经要求 stage、commit、push 或创建 PR。

先简短报告你读到的当前完成状态、Git 状态和建议执行顺序，然后等待我的下一项具体需求。不要把静态目录描述为真实交易系统，不要接 Shopify。
```
