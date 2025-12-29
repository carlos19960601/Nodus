# Nodus · 知识图谱协作前端

## 🧠 项目简介

**Nodus** 是下一代结构化知识协作平台的前端项目。它在一个**无限画布**上，以**思维导图**作为核心交互形式，直观地呈现与编辑结构化的知识图谱。其独特之处在于引入了**类 Git 的协作流程**，用户可以通过提交、评审 Pull Request 的方式来共同演进知识，确保内容的可信度与版本可追溯。

> Nodus 取义自拉丁语“节点”，象征知识网络中每一个核心的连接点，也寓意产品是构建清晰思维与集体智慧的基础。

**核心特征：**
*   **无限画布思维导图**：在自由延展的画布上，以节点与连接线构建、浏览知识体系。
*   **Git 式知识协作**：支持对知识图谱发起修改请求（Pull Request），经过评审后才可合并，保障内容质量。
*   **实时协同查看**：多用户可实时在同一画布上探索与评论。
*   **结构化评论**：针对任意知识节点进行聚焦讨论。

## 🛠️ 技术栈

本项目基于现代、高效的 Web 技术栈构建，追求极致的开发体验与运行时性能。

| 领域              | 技术选型                                                                                   | 说明                                                              |
| :---------------- | :----------------------------------------------------------------------------------------- | :---------------------------------------------------------------- |
| **包管理器**      | [Bun](https://bun.sh/)                                                                     | 快速的 JavaScript 运行时和包管理器。                              |
| **框架**          | [SvelteKit](https://kit.svelte.dev/) + [Svelte 5](https://svelte.dev/blog/svelte-5)        | 应用框架与下一代响应式 UI 编译器。使用 Svelte 5 的 `runes` 语法。 |
| **语言**          | TypeScript, Svelte Template                                                                | 强类型保证代码质量与开发体验。                                    |
| **无限画布**      | [@xyflow/svelte](https://xyflow.com/svelte/getting-started)                                | 基于 Svelte 的高性能、可定制节点图库，是思维导图交互层的核心。    |
| **UI 组件与样式** | [Tailwind CSS](https://tailwindcss.com/) + [shadcn-svelte](https://www.shadcn-svelte.com/) | 实用优先的 CSS 框架，配合高质量组件库，快速构建美观一致的 UI。    |
| **状态管理**      | Svelte 5 Runes (`$state`, `$derived`, `$effect`)                                           | 使用 Svelte 5 内置的响应式原语进行细粒度状态管理。                |
| **代码质量**      | ESLint, Prettier, husky                                                                    | 代码检查、格式化与 Git 提交钩子。                                 |

## 🚀 快速开始

### 环境要求

- [Bun](https://bun.sh/) >= 1.0.0

### 安装依赖

```bash
bun install
```

### 开发命令

```bash
bun run dev              # 启动开发服务器
bun run build           # 构建生产版本
bun run preview         # 预览生产构建
bun run check           # 类型检查
bun run check:watch     # 监听模式类型检查
bun run format          # 格式化代码
bun run lint            # 代码检查
```

### 添加 shadcn-svelte 组件

项目使用 shadcn-svelte 作为基础 UI 组件库。添加新组件：

```bash
bunx shadcn-svelte@latest add [component-name]
```

组件将被添加到 `src/lib/components/ui/` 目录。

### 样式规范

项目使用 Tailwind CSS 作为样式设计规范。所有样式应优先使用 Tailwind 工具类，避免编写自定义 CSS。特殊情况可在组件文件中使用 `<style>` 块。

## 📁 项目结构与开发规范

### 目录结构
```
src/
├── lib/
│   ├── components/          # 可复用组件
│   │   ├── canvas/         # 画布相关 (mind-flow, custom-node...)
│   │   ├── panels/         # 侧边面板 (details-panel, edit-panel...)
│   │   └── ui/             # 基础UI组件 (button, icon...)
│   ├── stores/             # Svelte状态管理
│   │   ├── mindMapStore.js # 核心画布状态（使用runes）
│   │   └── uiStore.js      # UI全局状态
│   ├── utils/              # 工具函数
│   │   ├── graphLogic.js   # 图谱数据操作
│   │   └── validation.js   # 校验逻辑
│   └── styles/             # 全局样式
├── routes/                 # SvelteKit路由
│   ├── +page.svelte       # 主页面
│   ├── +layout.svelte     # 根布局
│   └── api/               # 前端模拟API（开发用）
└── app.html
```

### 组件规范
1.  **命名**：组件使用 `kebab-case`（小写字母和连字符），如 `graph-node.svelte`、`details-panel.svelte`。工具函数使用 `camelCase`。
2.  **职责**：组件应专注于单一职责。画布、面板、业务逻辑应分离。
3.  **Props**：使用 TypeScript 定义清晰的组件接口，为必要 Props 提供默认值。
4.  **事件**：使用 Svelte 的事件派发机制，父组件通过 `on:eventName` 监听。

### 状态管理规范
1.  **首选 Runes**：新状态逻辑统一使用 Svelte 5 的 `$state`, `$derived`, `$effect` 实现。
2.  **Store 组织**：将相关的状态与操作封装在同一个 store 文件中（如 `mindMapStore.js`），并按功能模块划分。
3.  **不可变更新**：更新数组或对象时，始终创建新的引用，以保持响应性。

**示例 store 代码片段：**
```javascript
// lib/stores/mindMapStore.js
export let nodes = $state([]);
export let edges = $state([]);
export let selectedNodeId = $state(null);

export function addNode(newNode) {
  nodes = [...nodes, newNode]; // 使用不可变更新
}
```

### 代码风格与提交
1.  **格式化**：项目已配置 Prettier，提交前请确保代码已格式化（`bun run format`）。
2.  **检查**：使用 ESLint 进行检查（`bun run lint`）。
3.  **提交信息**：遵循 [Conventional Commits](https://www.conventionalcommits.org/) 规范。
    ```
    feat(canvas): 添加节点折叠展开功能
    fix(api): 修复PR提交数据字段缺失问题
    docs: 更新README安装说明
    ```
4.  **Git Hooks**：通过 husky 设置提交前自动化检查（`lint-staged`）。

### 画布交互开发约定
1.  **节点类型**：在 `mind-flow.svelte` 中统一注册自定义节点类型（如 `mindNode`）。
2.  **事件处理**：画布事件（如节点点击、连接创建）应在顶层组件处理，再通过状态 store 分发。
3.  **性能**：对于大型图谱，应考虑实现节点的虚拟渲染或懒加载。

## 🔮 后续规划
- [ ] 实现节点折叠/展开的完整交互与视觉逻辑。
- [ ] 构建完整的 Pull Request 提交、对比（diff）界面。
- [ ] 集成实时协同（WebSocket）的初级实现。
- [ ] 编写完整的单元测试与组件测试。

---

**Nodus** —— 连接思想的节点，编织集体的智慧。