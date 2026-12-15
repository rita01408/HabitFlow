# HabitFlow

**HabitFlow——轻量级个人习惯养成与每日打卡管理系统**

## 项目简介

HabitFlow 面向希望培养并坚持个人习惯的用户，帮助记录习惯、完成每日打卡并追踪完成情况。项目旨在让个人习惯记录和回顾更简单。当前代码仍是 Vue 3 + Vite 初始模板，以下业务功能为计划实现，不代表已完成。

GitHub 仓库：[https://github.com/rita01408/HabitFlow](https://github.com/rita01408/HabitFlow)

## 核心功能

以下功能依据 [需求文档](docs/requirements.md)，计划实现：

- **习惯管理：** 新增、编辑和删除习惯，记录名称、描述、分类和创建日期。
- **每日打卡：** 每个习惯每天最多一条有效打卡记录，支持取消当天打卡。
- **历史记录：** 按日期查看过去的打卡情况。
- **数据统计：** 查看累计打卡次数、当前连续打卡天数、完成率和每周打卡概况。
- **分类筛选：** 按学习、运动和生活分类筛选习惯。
- **每日提醒：** 默认在 23:00 提醒尚未完成的习惯；浏览器关闭时无法保证后台提醒。

## 技术栈

- Vue 3
- Vite
- JavaScript
- 原生 CSS
- LocalStorage

项目不使用后端、数据库、用户登录或云同步；不随意增加 Pinia、Vue Router 等第三方依赖。

## 项目运行方法

在项目根目录执行：

```sh
npm install
npm run dev
```

## 项目结构

```text
HabitFlow/
├─ .github/
│  └─ workflows/            # 计划目录：GitHub Actions 工作流
├─ docs/
│  └─ requirements.md       # 项目需求与验收标准
├─ public/
│  ├─ favicon.svg           # 页面图标
│  └─ icons.svg             # SVG 图标资源
├─ src/
│  ├─ assets/               # 图片和模板图标资源
│  ├─ components/
│  │  └─ HelloWorld.vue     # Vue/Vite 初始示例组件
│  ├─ App.vue               # 根组件
│  ├─ main.js               # 应用入口
│  └─ style.css             # 全局样式
├─ tests/                   # 计划目录：自动化测试
├─ index.html               # HTML 页面入口
├─ package.json             # 项目依赖和 npm 脚本
├─ prompt_contract.md       # AI 开发规则
└─ vite.config.js           # Vite 配置
```

## AI 原生软件工程工作流程

AI 在流程中提供辅助，需求决策、代码审核和验收由人工负责；审核反馈可回到需求或实现阶段继续迭代。

```mermaid
flowchart TD
    A[1. 需求分析与契约化] --> A1{人工确认需求}
    A1 -->|确认| B[2. 原型与设计]
    A1 -->|需修改| A
    B --> B1{人工审核设计}
    B1 -->|通过| C[3. AI 辅助编码实现]
    B1 -->|需修改| B
    C --> C1{人工检查代码}
    C1 -->|通过| D[4. Git 版本控制与 GitHub 协作]
    C1 -->|需修改| C
    D --> D1{人工审查 PR}
    D1 -->|通过| E[5. AI 辅助测试与质量保障]
    D1 -->|需修改| C
    E --> E1{人工测试验收}
    E1 -->|通过| F[合并或交付]
    E1 -->|未通过，反馈修改| C
```

## 项目限制

- 当前版本使用浏览器 LocalStorage 在本地保存数据。
- 不提供账号登录和云同步。
- 浏览器关闭后无法保证每日提醒在后台运行。
- 业务功能仍在计划阶段，具体实现以项目需求文档为准。
