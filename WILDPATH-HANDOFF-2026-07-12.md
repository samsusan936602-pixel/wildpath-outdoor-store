# WILDPATH 工作交接文档

日期：2026-07-12  
项目目录：`D:\codex-project\web6`  
当前分支：`codex/wildpath-static-store`

## 1. 接手前必读

开始任何后续设计或开发前必须使用：

- `@superpowers`
- `@product-design`
- 仅在讨论 Shopify 或真实交易架构时使用 `@shopify`
- 前端实现和浏览器验收使用对应的 frontend、Playwright 与 verification 技能

继续工作时必须先完整阅读：

- `WILDPATH-HANDOFF-2026-07-12.md`
- `design-qa.md`
- `design-cart-qa.md`
- `design-commerce-truthfulness-qa.md`
- `design-catalog-p0-d-qa.md`
- `design-catalog-p0-e-qa.md`
- `design-category-links-p1-a-qa.md`
- `docs/superpowers/specs/2026-07-12-wildpath-category-links-p1-a-design.md`
- `docs/superpowers/plans/2026-07-12-wildpath-category-links-p1-a.md`
- `package.json`

## 2. Git 与工作区安全

当前工作区包含大量 tracked/untracked 用户修改，全部必须保留。

严禁：

- `git reset --hard`
- `git checkout -- .`
- 使用 `git restore` 覆盖用户文件
- `git clean`
- 删除不相关文件
- 强制切换分支
- 未经要求创建 worktree
- 未经要求 stage、commit、push 或创建 PR
- 为满足数量门槛导入低质量、重复或弱相关商品
- 批量伪造商品图片审核结果

开始时只运行只读检查：

```powershell
git status --short
git branch --show-current
```

## 3. 项目定位与真实商业边界

WILDPATH 是高完成度的静态户外用品独立站演示，当前技术栈：

- Next.js 16.2.10
- React 19.2.7
- TypeScript 5.7.2
- Tailwind CSS 4.1.11
- Framer Motion 12.23.12
- Lucide React
- 本地 JSON 商品目录
- 本地托管商品图片
- 静态生成商品详情页
- `localStorage` 演示购物车

当前不是可真实交易的在线商店，没有连接：

- Shopify 商店、Storefront API、Cart API 或 Checkout
- 支付、库存、订单、税费、配送或履约系统
- 用户账户、邮件营销、评论、CMS 或分析服务

所有界面和文案必须继续真实反映该边界，不得暗示支持付款、订单、库存、配送、退货、账户、评论或真实客服。

如果未来启动 Shopify，必须先确认商户身份、店铺、市场、货币、商品所有权、库存、税费、配送、退货、支付、隐私、客服、履约、域名及营销同意策略，并先写架构设计。

## 4. 当前页面

- `/`：首页
- `/collections/`：商品搜索、筛选与排序
- `/products/[handle]/`：140 个静态商品详情页
- `/journal/`：静态 Journal 页面
- `/policies/`：Demo Storefront Notices
- `/_not-found`：Next.js Not Found

生产构建当前生成 147 个静态页面。

## 5. 已完成里程碑

### P0-A：Collections

- 搜索、分类、品牌、价格筛选与排序
- URL 参数同步和 Back/Forward 状态恢复
- 空状态、清除筛选、键盘焦点
- 桌面四列、移动端单列和无横向溢出

### P0-B：本地演示购物车

- 商品卡与详情页加入购物车
- 商品 + 变体稳定行身份
- 数量、删除、小计、版本化存储和跨标签同步
- 桌面/移动抽屉、焦点循环、Escape、背景关闭和焦点恢复
- 明确禁用的演示结账边界

### P0-C：商业真实性

- 移除虚假配送、退货、保修、支付、账户和订阅承诺
- 增加 Demo Storefront Notices
- 明确商品来源、分类定价和不可交易边界

### P0-D：目录与数据安全管线

- Amazon Berkeley Objects 与 Open Icecat 数据导入
- 候选区、人工提升流程、重复拦截与本地图片约束
- 防止导入器覆盖已审核 raw 数据

### P0-E：商品主图人工验真

- 最终保留 140 个商品
- 140/140 当前主图具备有效人工审核
- 历史审核 141 条，其中 1 条保留已剔除商品的失败记录

当前分类数量：

- Camp Kitchen：23
- Coolers：6
- Hike & Explore：21
- Lighting：19
- New Arrivals：22
- Packs & Bags：27
- Tents & Shelters：22

用户已明确接受当前商品数量，不得为了旧数量门槛牺牲质量，也不得擅自降低验证器标准。

### P1-A：分类链接最小修正

最新完成阶段只修改了首页 Header、移动菜单和 Footer 中 14 个分类链接：

- 七个分类现在进入 `/collections/?category=...`
- Collections 自动恢复对应分类、标题和结果数量
- 首页布局、样式、图片、文案、动画、区块顺序和十个精选商品均未改变
- 没有新增路由抽象、策展模块、页面、组件或依赖

主要修改文件：

- `components/site-header.tsx`
- `app/page.tsx`
- `lib/commerce-truthfulness.test.ts`

交付文件：

- `docs/superpowers/specs/2026-07-12-wildpath-category-links-p1-a-design.md`
- `docs/superpowers/plans/2026-07-12-wildpath-category-links-p1-a.md`
- `design-category-links-p1-a-qa.md`

## 6. 最新验证证据

最新完整阶段验证：

- `npm run test:storefront`：19/19 通过
- `npm run test:scrape`：28/28 通过
- `npm run validate:catalog-image-reviews`：140 个商品通过
- `npm run validate:catalog-sample-mode`：140 个商品通过
- `npm run lint`：通过
- `npm run build`：通过，生成 147 个静态页面
- `git diff --check`：通过，仅输出既有 LF/CRLF 转换警告

`npm run validate:catalog` 仍会因为旧数量门槛返回非零状态。该结果是已批准的产品负责人例外，不是当前质量缺陷：

- 总商品 140/175
- 多个分类低于旧的 25 件门槛
- 图片审核与当前商品质量验证已经通过

## 7. 最新浏览器验收

使用 Playwright CLI 对生产静态导出进行真实 Chromium 验收：

- 桌面 Header → `Tents & Shelters` → 22 items
- 移动菜单 → `Hike & Explore` → 21 items
- 首页 Footer → `Camp Kitchen` → 23 items
- 生产控制台：0 errors、0 warnings
- 390px 移动视口：`scrollWidth === clientWidth === 390`
- 1440px 桌面视口：`scrollWidth === clientWidth === 1440`
- 检查视口内断图：0
- 键盘 `Tab` 后焦点匹配 `:focus-visible`

截图：

- `output/playwright/category-links-p1-a/01-desktop-header-tents.png`
- `output/playwright/category-links-p1-a/02-mobile-menu-hike.png`
- `output/playwright/category-links-p1-a/03-footer-camp-kitchen.png`

## 8. 已确认的产品决策

- 总体方向：先完成品牌内容、商品详情和 SEO，再决定是否接 Shopify。
- 核心人群：周末露营、汽车露营和轻徒步用户。
- 品牌承诺：帮助用户更轻松地准备一次高质量周末户外行程。
- 用户明确要求不改变首页设计。
- 用户最终批准的首页范围仅为分类链接修正；不改变精选商品、文案或视觉结构。

不得在后续对话中把早期讨论过但被用户拒绝的首页重组、策展模块或文案重写视为已批准需求。

## 9. 当前未完成事项

较高价值的后续候选阶段包括：

1. 商品详情页升级：移动端标题与购买面板、真实规格层级、画廊交互、相关商品和结构化数据。
2. 内容与 SEO：About、FAQ、Journal 文章结构、metadata、canonical、Open Graph、sitemap、robots、Breadcrumb/Product/Article 结构化数据。
3. 搜索与发现：搜索建议、Recently Viewed、Related Products，以及明确标注本地性质的 Wishlist。
4. 质量与性能：完整无障碍审计、Lighthouse、Core Web Vitals、图片加载策略和真实浏览器回归。

这些均未获当前阶段批准。下一位接手者必须重新使用 Superpowers brainstorming，一次只问一个关键问题，给出 2–3 条路线并等待用户批准设计。

## 10. 建议的下一次启动流程

1. 阅读本交接文档和所有 QA/spec/plan。
2. 运行 Git 只读检查。
3. 重新运行最新基线验证，确保交接后没有漂移。
4. 使用生产静态导出复核当前页面和控制台。
5. 使用 Superpowers brainstorming，一次只问一个问题，确认下一阶段选择商品详情页还是内容/SEO。
6. 用户批准设计后写入 `docs/superpowers/specs/`，自查并请用户审阅。
7. 使用 writing-plans 制定实施计划。
8. 使用 TDD 执行，并在完成前重新验证。
9. 每一阶段生成新的 Markdown QA 报告和桌面/移动浏览器证据。

## 11. 常用验证命令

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

不要用旧日志或“应该没问题”代替新鲜验证证据。
