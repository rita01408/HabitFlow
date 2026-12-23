# HabitFlow

**HabitFlow——轻量级个人习惯养成与每日打卡管理系统**

## 项目简介

HabitFlow 是一个运行在浏览器中的个人习惯管理应用，用于记录日常习惯、完成每日打卡，并查看历史记录和数据统计。数据保存在当前浏览器的 LocalStorage 中，适合本地使用和个人习惯养成。

GitHub 仓库：[https://github.com/rita01408/HabitFlow](https://github.com/rita01408/HabitFlow)

## 核心功能

- **习惯管理：** 新增、编辑和删除习惯，记录名称、描述、分类和创建日期；删除习惯时会同时删除其关联的打卡记录。
- **每日打卡：** 为习惯记录当天打卡，每个习惯每天最多保留一条有效打卡记录。
- **打卡取消：** 取消当天打卡，不影响其他日期的历史记录。
- **历史记录：** 按日期查看打卡记录，支持查看全部历史或筛选指定日期。
- **分类筛选：** 按全部、学习、运动或生活分类筛选习惯。
- **数据统计：** 展示累计打卡次数、连续打卡天数、总体和单个习惯的完成率，以及按自然周统计的每周打卡概况。

> 每日提醒功能在需求文档中有规划，但当前代码尚未开放，不应视为已实现功能。

## 技术栈

- **Vue 3：** 使用组件和 Composition API 构建用户界面。
- **Vite 8：** 提供开发服务器、生产构建和预览功能。
- **JavaScript：** 项目使用 ES Modules，不使用 TypeScript。
- **原生 CSS：** 使用项目自定义样式，无 UI 框架依赖。
- **LocalStorage：** 在当前浏览器中持久化保存习惯和打卡记录。
- **Vitest：** 对连续打卡、应打卡天数和完成率等统计逻辑进行单元测试。
- **GitHub Actions：** 在 Push 和 Pull Request 时自动执行测试与构建。

项目当前不使用后端、数据库、Pinia、Vue Router、用户登录或云同步。

## 项目目录结构

```text
HabitFlow/
├─ .github/
│  └─ workflows/
│     └─ ci.yml              # GitHub Actions：测试和生产构建
├─ .vscode/
│  └─ extensions.json        # 推荐的编辑器扩展
├─ docs/
│  ├─ requirements.md        # 功能需求与验收标准
│  └─ Reflection.md          # 项目开发反思与工程实践
├─ public/
│  ├─ favicon.svg            # 页面图标
│  └─ icons.svg              # 图标资源
├─ src/
│  ├─ assets/
│  │  ├─ hero.png
│  │  ├─ vite.svg
│  │  └─ vue.svg
│  ├─ components/
│  │  ├─ AddHabitModal.vue   # 新增/编辑习惯弹窗
│  │  ├─ HabitCard.vue       # 习惯卡片与打卡操作
│  │  └─ HelloWorld.vue      # 初始模板示例组件
│  ├─ utils/
│  │  ├─ habitStats.js       # 连续打卡、应打卡天数和完成率工具
│  │  └─ habitStats.test.js  # Vitest 单元测试
│  ├─ App.vue                # 页面主组件、状态与交互
│  ├─ main.js                # Vue 应用入口
│  └─ style.css              # 全局和页面样式
├─ .gitignore
├─ index.html
├─ package.json
├─ package-lock.json
├─ prompt_contract.md
├─ vite.config.js
└─ README.md
```

## 环境要求

- **Node.js：** Vite 8 要求 Node.js `^20.19.0` 或 `>=22.12.0`。
- **npm：** 随 Node.js 安装的 npm 均可；GitHub Actions 使用 Node.js 22。
- **浏览器：** 使用支持现代 JavaScript 和 LocalStorage 的常见桌面浏览器。

## 安装与启动

在项目根目录执行：

```bash
npm install
npm run dev
```

Vite 启动后，请根据终端显示的本地地址（通常为 `http://localhost:5173`）访问应用。

如需启动已构建的生产版本：

```bash
npm run preview
```

## 测试与构建

运行 Vitest 单元测试：

```bash
npm test
```

当前测试位于 `src/utils/habitStats.test.js`，覆盖连续打卡、应打卡天数和习惯完成率等边界情况，共包含 9 个测试用例。

生成生产构建：

```bash
npm run build
```

构建产物默认输出到 `dist/`。该目录由 `.gitignore` 排除，不需要提交到版本库。

## 自动化工作流与 Git 协作

- 建议在功能分支上开发，避免直接在主分支上进行范围较大的修改；提交信息可遵循 Conventional Commits，例如 `feat:`、`fix:`、`test:` 和 `ci:`。
- 完成修改后，通过 GitHub Pull Request 提交评审，使需求、实现、测试和文档变更集中展示，便于人工审核和回溯。
- `.github/workflows/ci.yml` 会在 `push` 和 `pull_request` 时运行 GitHub Actions：
  1. 使用 Node.js 22；
  2. 执行 `npm ci` 安装锁定依赖；
  3. 执行 `npm test`；
  4. 执行 `npm run build`。

## 项目限制

- 当前没有后端和数据库，数据仅保存在当前浏览器的 LocalStorage 中。
- 不提供账户体系、登录注册和跨设备同步。
- 切换浏览器、清除浏览器存储或使用隐私模式可能导致数据不可见或丢失。
- 每日提醒功能尚未开放；浏览器关闭时也无法保证后台提醒。
- 不承诺社交、云同步等扩展能力，具体需求以 [需求文档](docs/requirements.md) 为准。
