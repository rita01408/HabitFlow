# HabitFlow 软件设计与系统架构说明

## 一、系统概述

HabitFlow 是一个运行在浏览器中的轻量级个人习惯养成与每日打卡管理系统。系统用于新增、编辑和删除个人习惯，记录当天打卡，取消当天打卡，按日期查看历史打卡，并展示累计打卡、连续打卡和完成率等统计数据。

### 1.1 设计目标

- 为个人提供简单直接的习惯管理和每日打卡界面；
- 在浏览器本地保存习惯和打卡数据，刷新或重新打开页面后能够恢复；
- 按自然日计算连续打卡、应打卡天数和完成率；
- 使用少量 Vue 组件划分页面交互与展示职责；
- 不引入后端、数据库、用户登录、状态管理框架或路由框架；
- 将易错的统计计算集中为可复用的纯函数模块。

### 1.2 技术架构

项目采用基于浏览器的单页应用架构：

- Vue 3 提供组件化界面、响应式状态和组件事件；
- Vite 提供开发服务器、模块构建和生产打包；
- JavaScript 编写业务逻辑，不使用 TypeScript；
- 原生 CSS 管理页面样式；
- LocalStorage 保存习惯及打卡记录。

`src/main.js` 使用 `createApp(App).mount('#app')` 挂载根组件。应用没有 HTTP 客户端、API 路由、数据库访问层或服务端进程。

### 1.3 技术边界

需求文档明确规定项目不开发后端、数据库、社交、用户登录和云同步功能，不设置每周目标次数，也不擅自增加 Pinia、Vue Router 等第三方依赖。每日提醒虽在需求文档中有规划，但当前 `App.vue` 中明确显示为“每日提醒功能暂未开放”，不属于本次已实现功能。

## 二、系统总体架构图

```mermaid
flowchart TB
    U[用户]

    subgraph UI["用户交互层"]
        B["浏览器窗口与表单"]
    end

    subgraph VUE["Vue 页面与组件层"]
        M["src/main.js<br/>创建并挂载 Vue 应用"]
        A["App.vue<br/>页面状态、筛选、历史、统计和持久化协调"]
        HM["AddHabitModal.vue<br/>新增或编辑习惯表单"]
        HC["HabitCard.vue<br/>习惯卡片与打卡操作"]
    end

    subgraph LOGIC["业务逻辑层"]
        HS["habitStats.js<br/>连续打卡、应打卡天数、完成率"]
        APPLOG["App.vue 内业务函数<br/>读写、校验、新增、编辑、删除、打卡"]
    end

    subgraph DATA["数据持久化层"]
        LS["window.localStorage"]
    end

    U --> B
    B --> A
    M --> A
    A --> HM
    A --> HC
    HM -->|"close / save 事件"| A
    HC -->|"edit / delete / toggle-check-in 事件"| A
    A --> APPLOG
    APPLOG --> LS
    A --> HS
    HS -->|"统计结果"| A
    LS -->|"JSON 字符串"| APPLOG
```

架构图中的持久化层只调用浏览器原生的 `window.localStorage`，不存在独立后端或数据库节点。

## 三、功能模块设计

### 3.1 习惯管理模块

习惯管理由 `App.vue` 和 `AddHabitModal.vue` 协作完成：

- `App.vue` 保存习惯数组、打开或关闭弹窗、区分新增和编辑状态；
- `AddHabitModal.vue` 提供名称、描述、分类和创建日期表单；
- 名称去除首尾空格后不能为空；
- 分类固定为学习、运动、生活；
- 新增习惯时由 `App.vue` 生成唯一 ID，并将 `checkIns` 初始化为空数组；
- 编辑习惯时保留原习惯的打卡记录；
- 删除习惯时先由浏览器确认，再删除习惯及其中包含的关联打卡日期。

### 3.2 每日打卡模块

每日打卡由 `App.vue` 和 `HabitCard.vue` 协作完成：

- `HabitCard.vue` 根据 `checkedToday` 显示“今日已打卡”或“今日尚未打卡”，并提供打卡或取消打卡按钮；
- `App.vue` 使用当天本地日期字符串判断重复打卡；
- 首次打卡时向 `checkIns` 添加当天日期；
- 再次切换时删除当天日期；
- 每个习惯每天只保留一条日期字符串，不会重复添加同一天；
- 打卡和取消操作成功后，通过 `persistHabits()` 写入 LocalStorage。

### 3.3 历史记录模块

历史记录由 `App.vue` 在内存中生成：

- 将所有习惯的 `checkIns` 展开为按习惯和日期描述的记录；
- 每条记录包含 `date`、`habitId`、`habitName` 和 `category`；
- 默认按日期降序排列，同一天再按习惯名称排序；
- 用户可选择日期，页面只显示该日期对应的打卡记录；
- 未选择日期时显示全部历史打卡记录；
- 历史数据直接来自各习惯的 `checkIns`，没有独立历史存储对象。

### 3.4 分类筛选模块

分类筛选由 `App.vue` 完成：

- 分类选项为全部、学习、运动、生活；
- `activeCategory` 保存当前筛选值；
- `visibleHabits` 根据筛选值返回全部习惯或指定分类的习惯；
- 筛选只影响今日习惯列表，不改变原始 `habits` 数组。

### 3.5 数据统计模块

数据统计由 `App.vue` 与 `habitStats.js` 协作完成：

- 累计打卡次数为所有习惯 `checkIns` 数量之和；
- 当前连续打卡天数调用 `getCurrentStreak()`；
- 单个习惯完成率调用 `getHabitCompletion()`；
- 总体完成率由各习惯的 `expectedDays` 和 `completedDays` 汇总计算；
- 每周统计以当前自然周周一为起点，生成周一至周日共七天；
- 每天的打卡数量在所有习惯中累计；
- 不设置每周目标次数。

## 四、模块职责与调用关系

| 模块 | 主要职责 | 实际调用关系 |
|---|---|---|
| `src/main.js` | 导入全局样式和根组件，创建 Vue 应用并挂载到 `index.html` 的 `#app` | 调用 `createApp(App).mount('#app')` |
| `src/App.vue` | 根页面及应用编排：加载和保存 LocalStorage、管理习惯与打卡状态、分类筛选、历史记录、统计数据、弹窗和提示 | 导入并渲染 `AddHabitModal.vue`、`HabitCard.vue`；导入并调用 `habitStats.js` 中的统计函数 |
| `src/components/AddHabitModal.vue` | 展示新增或编辑习惯表单，校验名称并向父组件发出保存或关闭事件 | 接收 `open`、`today`、`habit` props；发出 `close` 和 `save(formData)` 事件，由 `App.vue` 处理 |
| `src/components/HabitCard.vue` | 展示习惯名称、描述、分类、今日状态和操作按钮 | 接收 `habit`、`disabled`、`checkedToday` props；发出 `edit`、`delete`、`toggle-check-in` 事件，由 `App.vue` 处理 |
| `src/utils/habitStats.js` | 提供自然日连续打卡、应打卡天数和习惯完成率的纯计算函数 | 由 `App.vue` 导入并调用，不直接访问组件或 LocalStorage |

调用关系可以概括为：

```mermaid
flowchart LR
    MAIN["main.js"] --> APP["App.vue"]
    APP --> MODAL["AddHabitModal.vue"]
    APP --> CARD["HabitCard.vue"]
    APP --> STATS["habitStats.js"]
    MODAL -->|"save 或 close"| APP
    CARD -->|"edit、delete 或 toggle-check-in"| APP
```

组件之间没有直接调用关系：弹窗和习惯卡片通过 Vue 的 props 和自定义事件与 `App.vue` 通信。

## 五、数据结构设计

### 5.1 习惯对象

保存在 `habits` 数组中的习惯对象具有以下字段：

| 字段 | 类型 | 含义 |
|---|---|---|
| `id` | 字符串 | 新增习惯时使用 `crypto.randomUUID()` 生成；如果浏览器不支持随机 UUID，则使用时间戳和随机字符串组合 |
| `name` | 字符串 | 习惯名称，提交时去除首尾空格且不能为空 |
| `description` | 字符串 | 习惯描述，可为空字符串 |
| `category` | 字符串 | 分类，只接受学习、运动或生活 |
| `createdAt` | 字符串 | 创建日期，格式为 `YYYY-MM-DD` |
| `checkIns` | 字符串数组 | 已打卡日期，格式为 `YYYY-MM-DD`，不允许重复日期 |

示例结构：

```json
{
  "id": "示例唯一字符串",
  "name": "每天阅读",
  "description": "阅读个人书籍",
  "category": "学习",
  "createdAt": "2026-12-23",
  "checkIns": ["2026-12-23"]
}
```

示例中的 ID 和日期仅用于说明数据结构，不代表固定生成值。

### 5.2 LocalStorage 键名

系统使用的 LocalStorage 键名为：

```text
habitflow.habits
```

该键对应的值是习惯对象数组序列化后的 JSON 字符串。当前代码未发现其他已实现的 LocalStorage 键名。

### 5.3 数据读取

应用初始化时调用 `loadHabits()`：

1. 使用 `window.localStorage.getItem('habitflow.habits')` 读取数据；
2. 如果键不存在，返回空习惯数组、可写状态和空错误；
3. 如果键存在，将字符串使用 `JSON.parse()` 转换为数组；
4. 检查数组格式、对象字段、分类、日期格式、打卡日期唯一性和习惯 ID 唯一性；
5. 校验成功后复制并清理习惯名称首尾空格；
6. 校验失败或读取异常时，禁用存储写入并显示错误提示，不覆盖已有数据。

### 5.4 数据写入

新增、编辑、删除和切换打卡时，先在内存中生成 `nextHabits`，再调用 `persistHabits(nextHabits)`：

1. 当存储不可用时，直接停止保存；
2. 使用 `JSON.stringify(nextHabits)` 序列化；
3. 使用 `window.localStorage.setItem(STORAGE_KEY, ...)` 写入；
4. 写入成功后更新 `habits.value`；
5. 写入失败时记录错误并停止页面状态更新；
6. 保存成功后可显示新增、更新、删除或打卡等提示。

## 六、核心函数与接口说明

本节中的“接口”指组件 props、组件事件和普通 JavaScript 函数，不是 HTTP API。

### 6.1 `src/utils/habitStats.js`

| 函数 | 参数 | 返回值 | 用途 |
|---|---|---|---|
| `getCalendarDayNumber(dateString)` | `dateString`：`YYYY-MM-DD` 字符串 | 数字：UTC 自然日序号 | 将日期转换为用于自然日距离计算的整数，内部使用 |
| `addCalendarDays(dateString, amount)` | 日期字符串和整数天数 | `YYYY-MM-DD` 字符串 | 在自然日基础上增加或减少日期，内部用于连续打卡计算 |
| `getCurrentStreak(checkIns, todayDate)` | 打卡日期数组和当天日期字符串 | 数字 | 今天已打卡时从今天向前统计，否则从昨天向前统计；中断或无记录时返回相应连续天数 |
| `getExpectedDayCount(startDate, endDate)` | 开始和结束日期字符串 | 数字或 0 | 计算包含首尾两端的自然日数量；开始日期晚于结束日期时返回 0 |
| `getHabitCompletion(habit, endDate)` | 习惯对象及结束日期字符串 | `{ expectedDays, completedDays, rate }` | 计算习惯创建日至结束日的应打卡天数、有效打卡天数和取整完成率；未来创建日期可返回 `rate: null` |

`getHabitCompletion()` 对应的 `habit` 参数至少依赖 `createdAt` 和 `checkIns` 字段。实际完成天数只统计不早于创建日期且不晚于结束日期的打卡记录。

### 6.2 `src/App.vue`

| 函数或计算属性 | 参数或依赖 | 返回值或用途 |
|---|---|---|
| `getLocalDateString(date)` | 可选 `Date`，默认当前时间 | 返回本地时区的 `YYYY-MM-DD` 字符串 |
| `isDateString(value)` | 任意值 | 判断值是否为合法格式的日期字符串，不校验实际日期有效性 |
| `isHabitRecord(habit)` | 任意值 | 判断对象是否符合习惯存储格式，包括字段类型、分类、日期格式和打卡日期唯一性 |
| `loadHabits()` | 无显式参数，读取浏览器存储 | 返回包含 `habits`、`ready`、`error` 的对象 |
| `persistHabits(nextHabits)` | 下一版习惯数组 | 写入成功返回 `true`，写入失败返回 `false` |
| `createHabitId()` | 无参数 | 优先返回随机 UUID，否则返回时间戳加随机字符串 |
| `openAddHabit()` | 无参数 | 清空编辑对象并打开新增弹窗 |
| `openEditHabit(habit)` | 待编辑习惯对象 | 在存储可用时设置编辑对象并打开弹窗 |
| `closeHabitModal()` | 无参数 | 关闭弹窗并清空编辑对象 |
| `saveHabit(formData)` | 由弹窗发出的表格数据对象 | 新增或更新习惯，持久化成功后关闭弹窗并提示 |
| `deleteHabit(habit)` | 待读删除习惯对象 | 确认后删除习惯及关联打卡记录 |
| `toggleTodayCheckIn(habitId)` | 字符串习惯 ID | 切换当天打卡状态并更新存储 |
| `visibleHabits` | `habits` 和 `activeCategory` | 返回当前分类下的习惯数组 |
| `historyRecords` | `habits` | 展开并排序后的历史打卡记录数组 |
| `visibleHistoryRecords` | `historyRecords` 和 `historyDate` | 按选定日期筛选或返回全部历史记录 |
| `habitCompletionStats` | `habits` 和 `todayDate` | 返回包含习惯和完成率的统计对象数组 |
| `weeklyDayStats` | `todayDate` 和 `habits` | 返回周一至周日的日期、打卡数量和柱状图高度 |

### 6.3 `AddHabitModal.vue` 接口

Props：

| 名称 | 类型 | 用途 |
|---|---|---|
| `open` | Boolean | 控制弹窗是否显示 |
| `today` | String | 未编辑时作为创建日期默认值 |
| `habit` | Object 或 `null` | 编辑时传入已有习惯，新增时为 `null` |

事件：

| 事件 | 参数 | 用途 |
|---|---|---|
| `close` | 无参数 | 通知父组件关闭弹窗 |
| `save` | `{ name, description, category, createdAt }` | 将表单数据传给父组件保存 |

提交时，名称去除首尾空格后为空则设置校验错误，不发出 `save` 事件。

### 6.4 `HabitCard.vue` 接口

Props：

| 名称 | 类型 | 用途 |
|---|---|---|
| `habit` | Object | 习惯展示和操作所需数据 |
| `disabled` | Boolean | 禁用编辑、删除和打卡操作 |
| `checkedToday` | Boolean | 控制今日打卡状态和按钮文案 |

事件：

| 事件 | 参数 | 用途 |
|---|---|---|
| `edit` | 无参数 | 通知父组件编辑当前习惯 |
| `delete` | 无参数 | 通知父组件删除当前习惯 |
| `toggle-check-in` | 无参数 | 通知父组件切换当天打卡状态 |

## 七、核心业务流程

### 7.1 用户新增习惯并保存

```mermaid
flowchart TD
    A[用户点击添加习惯] --> B[App.vue 调用 openAddHabit]
    B --> C[设置 editingHabit 为 null]
    C --> D[打开 AddHabitModal]
    D --> E[用户填写名称、描述、分类和创建日期]
    E --> F{名称去除首尾空格后是否为空}
    F -->|是| G[弹窗显示名称校验错误]
    G --> E
    F -->|否| H[AddHabitModal 发出 save 事件]
    H --> I[App.vue 调用 saveHabit]
    I --> J{是否处于编辑状态}
    J -->|否| K[createHabitId 生成字符串 ID]
    K --> L[构造新习惯并设置 checkIns 为空数组]
    J -->|是| M[保留原习惯打卡记录并更新表单字段]
    L --> N[persistHabits 写入新习惯数组]
    M --> N
    N --> O{LocalStorage 写入是否成功}
    O -->|否| P[保留原状态并显示存储错误]
    O -->|是| Q[更新 habits 响应式状态]
    Q --> R[关闭弹窗并显示成功提示]
    R --> S[Vue 自动更新习惯列表和统计页面]
```

新增和编辑共用同一个弹窗与提交事件；流程中的编辑分支由 `editingHabit` 是否为空决定。

### 7.2 用户每日打卡并更新统计数据

```mermaid
flowchart TD
    A[用户在 HabitCard 点击打卡或取消打卡] --> B[HabitCard 发出 toggle-check-in 事件]
    B --> C[App.vue 调用 toggleTodayCheckIn]
    C --> D[刷新 todayDate 为当天本地日期]
    D --> E{当天日期是否已存在于 habit.checkIns}
    E -->|否| F[向 checkIns 添加当天日期]
    E -->|是| G[从 checkIns 删除当天日期]
    F --> H[生成新的 habits 数组]
    G --> H
    H --> I[persistHabits 写入 LocalStorage]
    I --> J{写入是否成功}
    J -->|否| K[保留原习惯状态并显示错误]
    J -->|是| L[更新 habits 响应式状态]
    L --> M[Vue 重新计算今日完成数]
    M --> N[重新计算历史记录和连续打卡]
    N --> O[重新计算累计次数、完成率和每周概况]
    O --> P[页面更新卡片状态、统计和提示]
```

取消打卡只删除当天日期，不会删除 `checkIns` 中的其他日期。

## 八、数据流转过程

### 8.1 页面初始化

1. `main.js` 创建 Vue 应用并挂载根组件。
2. `App.vue` 初始化当天日期、筛选状态、页面视图和弹窗状态。
3. `loadHabits()` 从 `habitflow.habits`读取 JSON 数据。
4. 数据校验成功后将习惯数组保存到 `habits` 响应式变量。
5. 计算属性根据习惯数据生成今日概览、筛选列表、历史记录和统计数据。
6. 模板根据响应式状态渲染页面。

### 8.2 用户新增或编辑

1. 用户点击今日页面中的添加或编辑按钮。
2. `App.vue` 更新弹窗状态并向 `AddHabitModal`传递新增或编辑数据。
3. 弹窗校验名称，并通过 `save`事件向 `App.vue`提交表单数据。
4. `App.vue` 生成下一版习惯数组。
5. `persistHabits()` 将数组序列化并写入 LocalStorage。
6. 写入成功后更新响应式状态，Vue 自动刷新所有依赖习惯数据的页面区域。

### 8.3 用户打卡或取消打卡

1. 用户在 `HabitCard.vue`点击打卡或取消打卡按钮。
2. 子组件发出 `toggle-check-in`事件。
3. `App.vue`确定当天日期并修改对应习惯的 `checkIns`数组。
4. 修改结果写入 LocalStorage。
5. 统计计算属性重新执行：
   - `todayCheckInCount`更新今日完成数；
   - `totalCheckInCount`更新累计次数；
   - `currentStreakDays`调用 `getCurrentStreak()`；
   - `habitCompletionStats`调用 `getHabitCompletion()`；
   - `weeklyDayStats`更新自然周概况。
6. Vue 模板根据新状态更新按钮、历史记录和统计页面。

### 8.4 用户查看历史和统计

用户切换底部导航时只改变 `activeView`；历史记录和统计数据均由现有习惯数据重新计算，不会调用额外数据源。选择历史日期时，通过 `visibleHistoryRecords`过滤日期；切换分类时，通过 `visibleHabits`过滤分类。

## 九、非功能设计与技术限制

### 9.1 可维护性

- 根组件集中应用状态和持久化协调逻辑；
- 弹窗和习惯卡片分别封装表单与列表项交互；
- 日期和统计计算集中在 `habitStats.js`；
- Vue 响应式计算属性减少模板中重复的派生计算；
- 数据加载和保存包含格式校验、错误提示和存储失败处理；
- 当前项目没有建立独立的服务层或状态管理层，符合轻量级单页应用范围。

### 9.2 可用性

- 页面通过底部导航切换今日、历史和统计视图；
- 分类筛选和历史日期筛选使用界面控件；
- 习惯名称为空时提供表单校验提示；
- 打卡、取消、新增、更新和删除操作通过提示或存储错误反馈结果；
- LocalStorage 加载失败时显示存储警告，并在存储未恢复前禁用相关操作；
- 支持常见桌面浏览器，但浏览器兼容性范围和移动端适配细节未在代码中形成独立说明，移动端效果待实际验证。

### 9.3 数据持久化和可靠性

数据保存在当前浏览器的 `habitflow.habits`键中。刷新和重新打开页面后，应用会尝试读取并校验数据。清除浏览器存储、切换浏览器或使用不同设备时无法保证数据继续存在。

数据读取失败时不会覆盖已有数据；数据写入失败时不会更新内存中的习惯状态。当前代码没有导入导出、备份恢复、数据迁移或版本升级机制，具体长期迁移方案待核实。

### 9.4 技术限制

当前系统没有：

- 后端服务；
- 数据库；
- 用户账户或登录体系；
- 服务端鉴权；
- 跨设备同步；
- 云端备份；
- 社交功能；
- 已实现的每日提醒逻辑；
- 独立的路由框架；
- Pinia 等额外状态管理依赖。

每日提醒仅存在于需求文档中，当前代码没有实现通知、定时提醒、提醒开关或提醒记录。浏览器关闭后不能保证提醒运行。

## 十、实际检查文件与主要设计结论

### 10.1 实际检查文件

本说明依据以下文件编写：

- `src/App.vue`
- `src/components/AddHabitModal.vue`
- `src/components/HabitCard.vue`
- `src/utils/habitStats.js`
- `src/main.js`
- `package.json`
- `docs/requirements.md`

### 10.2 主要设计结论

- HabitFlow 是纯浏览器端单页应用，没有后端或数据库；
- 应用入口是 `src/main.js`，根组件为 `src/App.vue`；
- 习惯、打卡记录和页面状态集中在 `App.vue`；
- `AddHabitModal.vue`负责新增和编辑表单，`HabitCard.vue`负责习惯卡片操作；
- `habitStats.js`负责连续打卡、应打卡天数和完成率的纯计算；
- 习惯对象包含 `id`、`name`、`description`、`category`、`createdAt`和`checkIns`；
- 打卡记录不是独立对象，而是习惯对象中的日期字符串数组；
- 唯一已确认的 LocalStorage 键名是 `habitflow.habits`；
- 用户操作通过组件事件进入 `App.vue`，由响应式状态和计算属性更新页面；
- 数据持久化只在浏览器本地生效，不支持跨设备同步；
- 每日提醒和线上部署状态分别属于未实现或待核实事项。