# AI 协作规范与实践记录

## 一、AI 协作工具与使用方式

HabitFlow 使用 GitHub Copilot 辅助软件开发。项目采用 Vue 3、Vite、JavaScript、原生 CSS 和 LocalStorage；Git 与 GitHub 用于版本管理和协作，Vitest 用于统计逻辑的单元测试，GitHub Actions 用于自动测试和生产构建。

结合项目开发反思、AI 开发规则、代码、Git 历史和现有文档，Copilot 在本项目中的辅助用途包括：

- **需求理解：** 帮助归纳习惯管理、每日打卡、历史记录和统计需求，并注意每日提醒尚未开放；
- **代码解释：** 辅助理解 Vue 组件、响应式状态、日期计算及其调用关系；
- **代码生成：** 协助草拟习惯管理、打卡和页面功能实现；
- **错误排查：** 根据代码和报错信息协助定位问题，提出修复思路；
- **测试编写：** 按日期计算和统计规则协助整理 Vitest 测试场景；
- **文档整理：** 协助梳理 README、开发工作流和系统架构等说明。

`docs/Reflection.md` 记录了开发中使用 GitHub Copilot 辅助理解 Vue 代码、编写功能和抽取统计逻辑，并由人工核对抽取前后的页面结果、LocalStorage 数据结构和日期规则。仓库中没有保存 Copilot 的完整对话，也没有记录使用次数、节省时间或建议采纳比例，因此本文不对这些指标作推测。

## 二、AI 协作基本规范

本项目的 [`prompt_contract.md`](../prompt_contract.md) 已规定 AI 协作的基本约束。实际使用时应遵循以下规范：

1. **提供必要背景。** 说明 HabitFlow 的定位、当前技术栈、相关需求文件和代码位置，避免 AI 脱离项目上下文提出不适用方案。
2. **明确任务范围。** 指定要解决的问题、期望结果和验收标准；若只要求修改文档，应明确不修改业务代码和其他文档。
3. **限制修改范围。** 说明允许修改的文件，避免无关重构、格式化或依赖变更。
4. **先检查现有实现。** 要求 AI 阅读相关组件、工具函数、测试和文档后再提出或实施修改，优先复用当前结构。
5. **遵守技术边界。** 使用 Vue 3、Vite、JavaScript、原生 CSS 和 LocalStorage；不擅自增加后端、数据库、Pinia、Vue Router 或未要求功能。
6. **要求可验证结果。** 明确需要运行哪些测试或构建命令，并要求如实汇报执行结果；没有运行的检查不得宣称通过。
7. **人工审核后采纳。** 开发者检查生成内容与需求、代码结构、数据格式和差异是否一致，再决定是否使用。

AI 不得擅自扩大需求、把计划功能描述为已实现、编造函数或测试结果，也不能代替开发者作出技术决策、代码审核或最终验收。对于代码依据不足或存在多种合理选择的事项，应先确认或标为待核实。

## 三、典型 AI 协作场景

下表中的“开发任务”和“最终成果”依据项目代码、文档及 Git 记录整理。“AI 可提供的帮助”说明适合该任务的辅助方式；除 `docs/Reflection.md` 概述的代码理解、功能实现和统计逻辑抽取外，仓库没有逐项保存 Copilot 对各功能、测试或 CI 提交的贡献记录，因此不将这些描述作为某次 AI 输出的逐字或独立归因。没有存档逐字对话的提示词均在第四部分标为重构示例，而非历史原文。

| 场景 | 遇到的问题或开发任务 | 向 AI 提出的需求（归纳） | AI 可提供的帮助（逐项归属未留档） | 人类检查与采纳决定 | 最终产生的成果 |
|---|---|---|---|---|---|
| 1. 需求分析与功能拆分 | 需要把个人习惯打卡目标转成边界清楚、可实现、可验收的功能，同时限制技术范围 | 按项目定位梳理习惯管理、打卡、历史、统计等功能及业务规则，不扩大技术栈 | 可协助归纳需求、拆分验收条件，并整理技术约束和未实现事项 | 开发者应确认自然日规则、分类、本地保存方式及每日提醒限制；项目文档提供需求和规则证据，但逐项需求讨论记录未留档 | `docs/requirements.md` 的功能、规则和验收标准；`prompt_contract.md` 的技术和 AI 协作约束 |
| 2. Vue 组件和功能代码开发 | 需要实现首页、习惯管理、打卡及历史等界面功能，并与现有 Vue 结构配合 | 阅读现有 Vue 文件，按指定功能修改相关组件，保留现有数据行为 | 可协助理解组件和状态关系、生成实现草稿、检查交互或错误处理；开发反思确认 Copilot 曾辅助理解 Vue 和编写功能，但未逐项标注提交 | 开发者应检查 `App.vue` 与子组件的 props、事件、LocalStorage 行为和界面状态，并运行相关验证；具体每个功能的采纳记录未留档 | Git 历史包含首页、习惯管理、每日打卡和打卡历史等功能分支及对应实现，如 `feature/home-dashboard`、`feature/habit-management`、`feature/daily-checkin`、`feature/checkin-history` |
| 3. 统计逻辑抽取与优化 | 连续打卡、应打卡天数和完成率涉及容易出错的自然日边界，页面逻辑需要复用和验证 | 将统计计算从页面分离为可测试的函数，同时保持现有结果与数据格式 | 开发反思明确记录 Copilot 辅助统计逻辑抽取；可协助解释原计算、整理纯函数边界和提出日期测试场景 | 开发反思记录了人工核对抽取前后页面结果、LocalStorage 数据结构和日期边界；逐条提示词未留档 | `src/utils/habitStats.js` 中的 `getCurrentStreak`、`getExpectedDayCount` 和 `getHabitCompletion`；`docs/Reflection.md` 记录此项实践 |
| 4. 单元测试编写 | 统计逻辑需要验证今天/昨天的连续规则、日期区间及完成率边界 | 按需求规则为统计工具编写 Vitest 测试，覆盖正常及边界情况 | 可协助将验收规则转成测试候选用例；仓库没有逐项记录 Copilot 对测试文件的贡献 | 开发者应审核测试数据和期望值并运行测试；项目材料记录了测试覆盖目标和结果，但没有保存测试编写会话 | `src/utils/habitStats.test.js`；Git 历史中的 `095db1b test: add core habit statistics unit tests`；项目文档记录共 9 个测试 |
| 5. GitHub Actions 自动化工作流配置 | 需要在 Push 和 Pull Request 时重复执行测试与生产构建 | 配置使用 Node.js 和 npm 锁文件，在自动化环境安装依赖、运行测试和构建 | 可协助起草 workflow 配置及步骤说明；仓库没有逐项记录 Copilot 对 CI 配置的贡献 | 开发者应检查触发条件、Node.js 版本、命令与 `package.json` 一致，并查看实际运行结果；具体逐次审查记录未留档 | `.github/workflows/ci.yml`；Git 历史中的 `a848973 ci: add GitHub Actions workflow`；已有记录显示检查到的 5 次运行均成功 |
| 6. README、工作流和架构文档编写 | 文档需准确反映实现，避免把计划功能、未核实部署或工具记录写成事实 | 依据当前代码、配置、需求及 Git 记录整理文档，并限制只修改指定文档 | 可辅助检查文件内容、归纳功能和工具职责、组织 Markdown 结构；具体逐项文档建议及采纳记录未归档 | 开发者应核对函数、字段、命令、触发条件、未实现功能及文件差异；对未知记录明确写“待核实” | `README.md`、`docs/workflow.md`、`docs/architecture.md`；Git 历史包括 `475d57b docs: update project README`、`dea4801 docs: add AI-native development workflow`、`edf15dc docs: add system architecture documentation` |

上述成果反映项目文件和 Git 提交中可查到的实现。除 `docs/Reflection.md` 对 Copilot 用途的概述外，提交历史本身不能证明某一行代码由 AI 单独生成，也不能证明具体建议是否逐条被采纳。

## 四、典型提示词记录

当前项目没有将 Copilot 对话原文存入仓库。以下提示词是**根据真实开发任务整理的示例**，用于展示适合本项目的提问方式，不是逐字历史记录，也不证明曾在某次会话中原样发送。

| 对应任务 | 根据实际任务整理的提示词示例 | 目标 | 可核实的使用效果或成果 |
|---|---|---|---|
| 需求分析与功能拆分 | “请先阅读 `docs/requirements.md` 和 `prompt_contract.md`。按当前 Vue 3 + Vite、JavaScript、LocalStorage 的边界，将习惯管理、打卡、历史和统计整理成可验收的规则；标明每日提醒等尚未实现的内容，不增加需求。” | 让需求整理以项目契约为依据，避免把计划混为现状 | 需求文档包含功能规则和 Given-When-Then 验收标准；每日提醒被标为规划内容 |
| Vue 组件开发 | “请先检查 `src/App.vue`、相关组件及现有数据结构。只实现指定的习惯交互，沿用当前组件通信和 LocalStorage 写入方式；不要引入新依赖。完成后列出改动并说明验证方法。” | 引导 AI 先了解调用关系，再生成范围受控的 Vue 修改 | 现有实现采用 `AddHabitModal.vue`、`HabitCard.vue` 与 `App.vue` 的 props 和事件协作；具体提示词原文未存档 |
| 统计逻辑抽取 | “请检查现有页面中的连续打卡和完成率计算，并结合需求中的自然日规则，提出可单独测试的纯函数。先说明函数输入输出，再确认抽取不会改变 LocalStorage 格式或页面结果。” | 降低日期边界错误并将计算与页面展示分开 | 统计函数位于 `src/utils/habitStats.js`，对应测试位于 `src/utils/habitStats.test.js`；`docs/Reflection.md` 记载了抽取及人工核对 |
| 单元测试 | “请根据 `habitStats.js` 和需求验收标准为 Vitest 编写测试，覆盖今天已打卡、从昨天计数、连续中断、空记录、日期范围及完成率边界。测试应验证业务规则，不要只断言实现细节。” | 从验收标准生成统计逻辑测试候选用例 | 测试文件包含连续天数、应打卡天数和完成率场景，共 9 项测试 |
| GitHub Actions | “请检查 `package.json` 中的脚本和锁文件，为 Node.js 环境配置 GitHub Actions，在 Push 和 Pull Request 时运行依赖安装、`npm test` 和 `npm run build`。不要增加未使用的检查步骤。” | 将现有项目命令接入 CI | `.github/workflows/ci.yml` 中配置 Node.js 22、`npm ci`、`npm test` 和 `npm run build` |
| 文档整理 | “请以当前代码、需求和配置为准，只修改指定的 Markdown 文件。列出已实现能力与限制；未知的历史、部署或审核信息写为待核实，不要虚构。” | 生成与实现一致、可审查的文档 | README、工作流和架构说明按指定文件整理；逐字提示词及具体 AI 对话并未存档 |

提示词示例是工作方式建议，不是对开发者历史提问内容的复刻。实际使用时应补充具体文件、修改范围、边界条件和预期验证命令。

## 五、AI 输出审核与质量控制

### 5.1 对照需求规格说明书

将 AI 提供的实现或文档与 `docs/requirements.md`、`prompt_contract.md` 对照，重点检查：

- 习惯名称非空、分类受限以及删除习惯时清理关联记录；
- 打卡按习惯和自然日保存，取消当天打卡不影响其他日期；
- 连续打卡和完成率的日期边界符合需求；
- 是否错误地声称每日提醒、账户、后端或云同步已经实现。

### 5.2 检查修改范围和真实代码依据

- 使用 `git status --short` 和 `git diff` 确认只改了任务允许的文件；
- 阅读差异，检查是否包含无关重构、依赖变更或格式化；
- 核对引用的函数、变量、组件事件、字段、脚本命令和 LocalStorage 键名是否真实存在；
- 对于历史对话、Issue 数量、AI 使用量、审查人、部署地址等没有记录的内容，标明未知，不推测补全。

### 5.3 运行测试与构建

本项目提供以下验证命令：

```bash
npm test
npm run build
```

`npm test` 执行 `vitest run`；测试文件覆盖统计函数的日期与完成率边界。`npm run build` 验证 Vite 生产构建。应根据实际运行结果决定是否采纳修改，并如实报告失败、未运行或需要人工复验的情况。不能把测试通过当成页面所有交互均已覆盖。

### 5.4 检查 Git 差异和 Pull Request

提交前检查 `git diff --check`、`git status` 和差异内容；通过 GitHub Pull Request 查看变更范围和说明。项目的 Git 历史中存在功能分支、合并提交及测试、CI 提交，支持变更回溯。具体某个 PR 的审查意见、审批人数和采纳过程若没有记录，不应补写为事实。

### 5.5 自动化结果与人工判断

`.github/workflows/ci.yml` 在 Push 和 Pull Request 时自动执行 `npm ci`、`npm test` 和 `npm run build`。现有工作流记录中已检查到的 5 次运行均显示成功。CI 只能验证其配置的测试和构建步骤；是否满足业务预期、文档是否准确以及是否合并，仍由开发者人工判断。

## 六、AI 协作实践总结

### 6.1 实际价值

在 HabitFlow 中，Copilot 辅助理解 Vue 代码、起草功能实现、整理统计逻辑和编写文档；Git 分支与提交历史将部分开发任务分开呈现；Vitest 把易错的日期统计规则转成可重复运行的测试；GitHub Actions 在 Push 和 Pull Request 时自动检查测试与构建。这些机制降低了重复整理和手工核对的成本，并使关键统计结果更容易验证。

### 6.2 实际局限

- AI 可能遗漏日期边界或误解需求，生成的实现需要对照验收标准；
- 测试目前主要覆盖统计工具，不能据此声称所有界面交互都已自动化验证；
- Git 提交可证明文件变更及其提交信息，但不能单独证明具体代码由谁或由 AI 生成；
- 仓库没有保留逐字 Copilot 会话、使用次数、节省时间或采纳率；
- GitHub Actions 成功只证明配置的步骤成功，不等同于人工功能验收或线上部署；
- 每日提醒未实现；系统也没有后端、账户体系或跨设备同步。

### 6.3 人工审核的重要性与改进方向

开发者应继续负责需求确认、架构和技术决策、代码审查、验证结果判断及最终验收。对 AI 输出至少完成代码依据检查、差异检查、相关测试和必要构建后再采纳；提交时记录有意义的实现、测试和文档变更。

可改进之处包括：

- 在需求或缺陷较复杂时，用 GitHub Issues / Projects 辅助整理任务和待办，并只记录实际创建、关联和完成的事项；
- 为重要改动在 PR 描述中保留需求依据、验证命令和结果；
- 在实际运行测试或构建后记录结果，不以预期结果代替运行记录；
- 如需分析 AI 使用效果，先建立一致、可核实的记录方式，再统计次数或效率指标；
- 对新增交互行为按需补充相应测试，但不把尚未采用的工具或测试类型写成既有机制。

总体而言，AI 提高了 HabitFlow 开发与文档整理的辅助效率；可靠交付仍依赖明确需求、可追溯变更、自动化验证和开发者的独立判断。

### 6.4 资料依据与记录边界

本记录参考的项目文件包括：

- `prompt_contract.md`
- `docs/requirements.md`
- `docs/Reflection.md`
- `docs/workflow.md`
- `docs/architecture.md`
- `README.md`
- `src/App.vue`
- `src/components/AddHabitModal.vue`
- `src/components/HabitCard.vue`
- `src/utils/habitStats.js`
- `src/utils/habitStats.test.js`
- `package.json`
- `.github/workflows/ci.yml`

与本文场景相关的 Git 记录包括：

| 提交 | 可核实的提交主题 |
|---|---|
| `e967681` | `feat: build HabitFlow home dashboard` |
| `e7d58a1` | `feat: implement habit management and local storage` |
| `1bcd1b4` | `feat: implement daily habit check-ins` |
| `0962b60` | `feat: add check-in history view` |
| `c06e105` | `feat: add habit statistics dashboard` |
| `095db1b` | `test: add core habit statistics unit tests` |
| `a848973` | `ci: add GitHub Actions workflow` |
| `618e3a9` | `docs: add project development reflection` |
| `475d57b` | `docs: update project README` |
| `dea4801` | `docs: add AI-native development workflow` |
| `edf15dc` | `docs: add system architecture documentation` |

仓库中还可见 `feature/home-dashboard`、`feature/habit-management`、`feature/daily-checkin`、`feature/checkin-history`、`feature/statistics`、`feature/unit-tests` 和 `feature/github-actions` 等分支。分支与提交主题用于说明项目演进，不用于推断 AI 对某项提交的具体贡献。

当前材料无法确认：Copilot 对每一条提交的具体贡献、逐字历史提示词和对话、AI 使用次数或效率指标、具体代码建议的采纳率、每个 PR 的审查人与审批详情、具体 Issue / Project 任务数量及完整关联记录。对这些信息，本文只陈述可查证内容或提供明确标注的提示词示例，不作补充推断。