# New Conversation Prompt — WILDPATH Product Detail A1

请接手 WILDPATH 商品详情页 Editorial A1 的已批准实施工作。

项目目录：
`D:\codex-project\web6`

开始前必须使用：
- [@superpowers](plugin://superpowers@openai-curated-remote)
- [@product-design](plugin://product-design@openai-curated-remote)
- Superpowers executing-plans
- Superpowers test-driven-development
- 对应的 frontend 实现技能
- Playwright
- verification-before-completion / 对应 verification 技能
- 仅在我明确扩大到 Shopify 或真实交易架构时使用 @shopify；当前不允许扩大

首先完整阅读：
1. `D:\codex-project\web6\WILDPATH-HANDOFF-2026-07-12.md`
2. `D:\codex-project\web6\WILDPATH-PRODUCT-DETAIL-A1-HANDOFF-2026-07-12.md`
3. `D:\codex-project\web6\docs\superpowers\specs\2026-07-12-wildpath-product-detail-editorial-a1-design.md`
4. `D:\codex-project\web6\docs\superpowers\plans\2026-07-12-wildpath-product-detail-editorial-a1.md`
5. `D:\codex-project\web6\design-handoff-baseline-2026-07-12-qa.md`
6. `D:\codex-project\web6\design-product-detail-editorial-a1-spec-qa.md`
7. `D:\codex-project\web6\design-product-detail-editorial-a1-plan-qa.md`
8. `D:\codex-project\web6\package.json`

设计与实施计划已经批准。不要重新 brainstorming，不要再询问设计方向；直接使用 executing-plans 按计划从 Task 1 开始执行。

开始时先运行：
```powershell
git status --short
git branch --show-current
```

安全要求：
- 当前工作区有大量用户的 tracked/untracked 修改，必须全部保留
- 禁止 git reset --hard、git checkout -- .、git clean
- 禁止用 git restore 覆盖用户文件
- 不得删除无关文件或强制切换分支
- 不得创建 worktree
- 未经要求不得 stage、commit、push 或创建 PR
- 每个任务结束只运行验证和 Git 只读检查
- 不得修改首页、Collections、共享商品卡、精选商品、商品目录 JSON 或已审核商品图片
- 不得添加低质量商品、伪造图片审核、生成替代商品图或远程热链图片
- 不得把静态目录描述成真实交易系统

批准范围：
- 仅升级 `/products/[handle]/`
- 采用 Editorial A1
- 桌面平衡双栏
- 移动端顺序：品牌/分类 → 标题 → 摘要 → 价格 → 画廊 → 本地加购 → 规格 → Product information
- 图片使用暖中性色舞台、稳定留白和 contain，不强裁主体
- 只有至少两张不同的有效本地图时才显示缩略图
- 缺失信息直接隐藏，不显示 Default、SKU unavailable、Not rated yet、demo、待填充、等待数据等文案
- 主购物体验不得像数据后台
- 底部只保留必要的原始商品和数据来源链接
- 本地购物车继续工作
- 禁用结账文案使用：`Online checkout is not available`
- 辅助说明使用：`This site does not process payments or create orders.`
- 不得暗示库存、配送、退货、付款、订单、评价或真实购买能力
- 不接 Shopify

实施要求：
1. 严格执行 `docs/superpowers/plans/2026-07-12-wildpath-product-detail-editorial-a1.md` 的五个任务。
2. 全程 TDD：先 RED，再最小 GREEN，再回归。
3. 每个任务保留精确测试结果和检查点。
4. 实现完成后使用真实生产静态导出验收，不得用开发服务器代替最终证据。
5. 验收真实单图和多图商品。
6. 覆盖桌面 1440×1024、移动 390×844、画廊鼠标/键盘、焦点、目标尺寸、200% 缩放、标题结构、替代文本、选中状态、购物车、控制台、横向溢出和断图。
7. 真实逐屏滚动加载全部 140 张 Collections 商品图，确认 140 loaded、0 unloaded、0 broken。
8. 最终运行：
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
9. 生成独立报告：
`D:\codex-project\web6\design-product-detail-editorial-a1-qa.md`
10. 持续工作到批准阶段完整实现并验证，不要在只完成代码或只通过构建时停止。
11. 不要 stage、commit、push 或创建 PR。

开始时先简短报告你读到的批准范围、当前 Git 状态和执行顺序，然后直接进入 Task 1 的 RED 测试。

