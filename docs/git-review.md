# Git 版本管理、代码审查与软件测试报告

## 一、Git 版本管理策略

HabitFlow 使用 Git 记录源码、测试、配置和文档的演进，并通过 GitHub 保存远程分支及 Pull Request 合并历史。当前项目是 Vue 3 + Vite 前端应用，主要代码使用 JavaScript；项目数据保存在浏览器 LocalStorage 中。Git 不负责运行时数据存储，而是用于版本控制、协作和回溯。

### 1.1 主分支与功能分支

- 仓库中存在 `main` 主分支，当前记录中的 `origin/main` 与 `main` 指向主线提交。
- 项目使用以 `feature/` 命名的功能分支开展首页、习惯管理、打卡、历史、统计、测试及 CI 工作。
- 功能完成后，提交通过 GitHub Pull Request 合并回主分支；历史中能看到对应合并提交。
- 当前检出的分支为 `docs/final-assignment`，不代表开发历史中曾将此分支直接合并到 `main`。
- 仓库材料没有提供分支保护规则或强制 CI 门禁配置，相关设置待核实。

### 1.2 提交规范与回溯

提交历史中采用了清晰的 Conventional Commits 风格前缀，例如 `feat:`、`fix:`、`test:`、`ci:` 和 `docs:`。这是已观察到的提交习惯；仓库中没有配置或证据表明该格式由自动工具强制校验。

Git 可通过提交图、分支和合并提交回溯功能的引入过程，例如使用 `git log --graph --oneline --all` 查看分支演进，查看具体提交或比较两个提交之间的差异。必要时可以通过创建修复提交或 `git revert` 撤销某一变更；本次检查到的历史没有提供使用 `git revert` 回滚的记录，因此不将回滚描述为已发生的实践。

## 二、功能分支开发实践

以下分支名、功能提交和 PR 合并提交均来自当前 Git 历史。合并提交说明了历史中出现的 PR 编号；本表不推断 PR 的审查意见或审批人数。

| 功能主题 | 功能分支 | 功能提交 | 对应合并提交 |
|---|---|---|---|
| 首页仪表板 | `feature/home-dashboard` | `e967681` — `feat: build HabitFlow home dashboard` | `679505c` — `Merge pull request #1 from rita01408/feature/home-dashboard` |
| 习惯管理与本地存储 | `feature/habit-management` | `e7d58a1` — `feat: implement habit management and local storage` | `7554d66` — `Merge pull request #2 from rita01408/feature/habit-management` |
| 每日打卡 | `feature/daily-checkin` | `1bcd1b4` — `feat: implement daily habit check-ins` | `162c81c` — `Merge pull request #3 from rita01408/feature/daily-checkin` |
| 打卡历史 | `feature/checkin-history` | `0962b60` — `feat: add check-in history view` | `673f15a` — `Merge pull request #4 from rita01408/feature/checkin-history` |
| 数据统计 | `feature/statistics` | `c06e105` — `feat: add habit statistics dashboard` | `af67a45` — `Merge pull request #5 from rita01408/feature/statistics` |
| 统计单元测试 | `feature/unit-tests` | `095db1b` — `test: add core habit statistics unit tests` | `9fee3a1` — `Merge pull request #9 from rita01408/feature/unit-tests` |
| GitHub Actions CI | `feature/github-actions` | `a848973` — `ci: add GitHub Actions workflow` | `ce4b51b` — `Merge pull request #10 from rita01408/feature/github-actions` |

这些记录展示了功能分支按主题组织并通过合并提交整合到主线的做法。提交标题可用于识别变更意图，但无法单独证明实现过程中的讨论、具体作者贡献或代码审查内容。

## 三、Pull Request 与代码审查

Git 历史中的合并提交可确认以下 PR 曾将相应功能分支合并：#1 至 #5 分别对应首页、习惯管理、每日打卡、打卡历史和统计功能；#9 对应统计单元测试；#10 对应 GitHub Actions 工作流。合并提交的父子关系也显示这些功能分支被整合进主线历史。

Pull Request 在此流程中用于集中展示分支差异、变更说明和自动化结果，便于在合并前进行检查。人工审查应关注：

- 修改是否满足需求和验收标准；
- 是否保持 LocalStorage 数据格式及既有行为；
- 是否包含必要测试，且测试覆盖业务边界；
- 是否存在无关文件或未说明的依赖变更；
- CI 测试和构建是否成功；
- 文档是否如实说明当前功能和限制。

需要区分“存在 PR 合并记录”和“存在可核实的审查细节”：当前可见 Git 历史能够证明对应 PR 合并提交，但没有提供具体审查意见、审查人、审批人数、请求修改或逐条反馈记录。因此，本文不声称某个 PR 得到特定人员或人数的审核，也不虚构审查结论。分支保护或必须通过 CI 后才能合并的设置同样待核实。

## 四、单元测试设计

### 4.1 测试工具与位置

项目使用 Vitest。`package.json` 中的测试脚本为：

```bash
npm test
```

该脚本执行 `vitest run`。当前统计测试文件为 `src/utils/habitStats.test.js`，被测函数位于 `src/utils/habitStats.js`。测试直接验证纯计算函数，不启动完整 Vue 页面，也不覆盖浏览器交互。

### 4.2 测试对象和场景

当前共有 **9 个测试用例**，覆盖范围如下：

| 被测函数 | 用例数 | 已覆盖场景 |
|---|---:|---|
| `getCurrentStreak` | 4 | 连续记录包含今天；今天未打卡时从昨天起算；遇到日期间隔时停止；没有记录时返回 0 |
| `getExpectedDayCount` | 2 | 计算包含开始和结束日期的天数；开始日期晚于结束日期时返回 0 |
| `getHabitCompletion` | 3 | 计算有效日期范围内完成率；创建日期晚于统计结束日期时返回无完成率；忽略创建日期之前和结束日期之后的打卡 |

测试内容对应项目的自然日统计规则，并通过 `expect` 比较具体返回值。现有测试没有覆盖 `App.vue` 的 LocalStorage 读写、弹窗交互、卡片按钮、历史筛选或周统计页面。

## 五、GitHub Actions 自动化测试

工作流文件为 `.github/workflows/ci.yml`，配置内容如下：

| 项目 | 配置 |
|---|---|
| 触发条件 | `push` 和 `pull_request` |
| 运行环境 | `ubuntu-latest` |
| Node.js | 22 |
| 依赖安装 | `npm ci`，使用 npm 锁文件安装依赖 |
| 单元测试 | `npm test` |
| 生产构建 | `npm run build` |

该工作流在推送代码和提交 Pull Request 时执行测试和构建，未配置浏览器端到端测试、代码覆盖率阈值或独立 lint 步骤。

已核实的 GitHub Actions 记录为 **5 次工作流运行，均显示成功**。现有可用记录没有提供这些运行的编号或具体日期，因此本文不补充相关信息。成功结果只说明工作流中配置的安装、测试和构建步骤成功，不代表所有功能均已通过人工验收。

## 六、测试与构建结果

### 6.1 本地验证

本报告编写期间，在当前工作区执行了以下命令：

```text
npm test
Test Files  1 passed (1)
Tests       9 passed (9)
```

```text
npm run build
vite v8.4.3 building client environment for production...
14 modules transformed
Build completed successfully
```

以上是本次执行的本地验证结果。测试通过说明当前统计单元测试成功；构建成功说明 Vite 可生成生产构建，不等同于进行了部署或完整页面功能测试。

### 6.2 CI 验证

GitHub Actions 的配置会在 `push` 和 `pull_request` 时执行 `npm ci`、`npm test` 和 `npm run build`。已核实的 5 次工作流运行均成功。由于没有已核实的运行编号和日期，本报告只汇总成功次数，不将本地执行结果与某一特定 CI 运行对应。

### 6.3 测试范围说明

当前测试主要针对 `habitStats.js` 的纯计算函数。单元测试不能代替完整的页面交互测试；通过测试也不能证明浏览器存储权限、LocalStorage 异常、响应式布局、实际浏览器兼容性或所有业务流程均正常。页面行为仍需人工检查，或在后续引入并实际配置相应的组件/浏览器测试后验证。

## 七、问题与改进

### 7.1 当前不足

- 自动化测试集中于连续打卡、应打卡天数和完成率，尚未覆盖 `App.vue` 的习惯新增、编辑、删除、LocalStorage 失败处理和页面状态流转。
- 当前没有组件测试或端到端测试配置；GitHub Actions 也未执行浏览器交互测试。
- 没有代码覆盖率阈值、lint 或静态分析步骤的配置记录。
- Git 历史可以确认分支合并，但无法确认具体 PR 审查意见、审查人数、审批细节或分支保护规则。
- Conventional Commits 风格出现在历史提交中，但未发现自动校验提交格式的配置。

### 7.2 后续建议

以下属于建议，不代表已经实施：

1. 按需求验收标准补充 `App.vue` 相关行为测试，重点覆盖习惯新增、编辑、删除及打卡取消后的状态和存储结果。
2. 评估是否增加 Vue 组件测试或浏览器端到端测试，以验证弹窗表单、分类筛选、历史日期筛选及导航等交互。
3. 根据团队需要评估是否增加 lint、覆盖率报告或阈值，并明确由 CI 执行。
4. 在 GitHub 仓库设置中核实并酌情配置主分支保护、PR 审核要求和 CI 必需检查。
5. 在 PR 描述中记录需求依据、主要变更、测试命令和实际结果；保存必要审查结论，便于后续追溯。
6. 仅在确认项目需求后扩展自动化范围，不把待采用的工具或流程写成当前能力。

## 八、实践总结

HabitFlow 的 Git 功能分支将首页、习惯管理、每日打卡、历史、统计、测试和 CI 工作分开组织；合并提交使这些改动能够沿主线回溯。Vitest 为连续天数和完成率等容易受日期边界影响的逻辑提供了可重复的单元验证；GitHub Actions 则在 Push 和 Pull Request 时自动执行测试与生产构建。

这些机制有助于控制变更范围、尽早发现统计逻辑错误并保留构建验证证据。但它们不能代替需求判断、页面交互核验或人工代码审查。后续应在不夸大现状的基础上补充界面测试，并保留更完整的 PR 审查与验证记录，从而提升质量保障的覆盖度和可追溯性。