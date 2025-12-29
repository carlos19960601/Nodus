# Nodus 开发任务清单

## 📋 第四阶段：Git 式协作流程

### 核心功能概述
实现类似 Git 的版本控制和协作流程，包括版本历史、分支管理、Pull Request、变更对比和评论系统。

---

## 🎯 待实现任务

### 1. 数据结构设计 ✅ (部分完成)

#### 1.1 创建版本控制类型定义
**文件**: `src/lib/types/version.ts`

需要定义的类型：
- `Commit` - 版本提交对象
  - id: 提交 ID
  - message: 提交信息
  - author: 作者
  - timestamp: 时间戳
  - nodes: 节点快照
  - edges: 边快照
  - parentId: 父提交 ID
  - branch: 所属分支

- `Branch` - 分支对象
  - name: 分支名称
  - commitId: 指向的提交 ID
  - isMain: 是否为主分支
  - createdAt: 创建时间

- `PullRequest` - PR 对象
  - id: PR ID
  - title: 标题
  - description: 描述
  - sourceBranch: 源分支
  - targetBranch: 目标分支
  - author: 作者
  - status: 状态 (open/merged/closed)
  - createdAt: 创建时间
  - updatedAt: 更新时间
  - comments: 评论列表
  - baseCommitId: 基于的提交

- `Comment` - 评论对象
  - id: 评论 ID
  - prId: 关联的 PR ID
  - author: 作者
  - content: 内容
  - timestamp: 时间
  - nodeId: 可选，关联的节点 ID

- `VersionDiff` - 版本差异对象
  - added: 新增的节点
  - removed: 删除的节点
  - modified: 修改的节点（包含旧值、新值、变更列表）

---

### 2. 版本管理核心功能

#### 2.1 创建版本控制 Store
**文件**: `src/lib/stores/version-store.ts`

功能需求：
- 管理提交历史（commits 数组）
- 管理分支列表（branches 数组）
- 当前分支状态（currentBranch）
- 当前提交状态（currentCommit）
- PR 列表（pullRequests 数组）

核心函数：
- `createCommit(message: string)` - 创建新提交
- `createBranch(name: string, fromCommit?: string)` - 创建分支
- `switchBranch(name: string)` - 切换分支
- `getCommitHistory(commitId: string)` - 获取提交历史链
- `diffCommits(fromId: string, toId: string)` - 比较两个提交的差异

---

#### 2.2 实现提交功能
**触发方式**: 工具栏的"提交"按钮

功能：
- 捕获当前节点和边的状态
- 生成提交信息（用户输入）
- 记录时间戳和作者
- 保存到提交历史
- 关联到当前分支

UI 组件：
- 提交对话框（输入提交信息）
- 提交历史列表

---

#### 2.3 实现分支管理
**核心功能**:
- 创建新分支（从当前提交或指定提交）
- 切换分支
- 删除分支（保护主分支）
- 查看分支列表

UI 组件：
- 分支选择器（下拉菜单或侧边栏）
- 分支创建对话框
- 分支列表视图

---

### 3. Pull Request 系统

#### 3.1 创建 PR 界面
**文件**: `src/lib/components/pr/create-pr-modal.svelte`

功能：
- 输入 PR 标题和描述
- 选择源分支和目标分支
- 选择基础提交（可选）
- 预览变更
- 提交创建

触发方式：
- 工具栏的"创建 PR"按钮
- 分支比较页面

---

#### 3.2 PR 列表和详情
**文件**: `src/lib/components/pr/pr-list.svelte`

功能：
- 显示所有 PR
- 按状态筛选（open/merged/closed）
- 点击查看详情
- 显示评论数量

---

#### 3.3 PR 详情页面
**文件**: `src/lib/components/pr/pr-detail.svelte`

功能：
- 显示 PR 信息
- 变更对比视图
- 评论列表
- 添加评论
- 合并/关闭 PR 操作

---

### 4. 变更对比视图

#### 4.1 实现差异计算
**文件**: `src/lib/utils/version-utils.ts`

功能：
- 比较两个提交的节点
- 比较两个提交的边
- 生成差异对象（added/removed/modified）
- 识别具体的变更（label、position、color 等）

---

#### 4.2 创建差异显示组件
**文件**: `src/lib/components/diff/diff-view.svelte`

功能：
- 并排显示两个版本
- 高亮变更部分
- 支持节点级别的 diff
- 支持字段级别的 diff

显示内容：
- 新增的节点（绿色高亮）
- 删除的节点（红色高亮 + 删除线）
- 修改的节点（黄色高亮，显示具体变更）

---

### 5. 评论系统

#### 5.1 评论 Store
**文件**: `src/lib/stores/comment-store.ts`

功能：
- 添加评论
- 删除评论
- 查询 PR 的评论
- 查询节点的评论

---

#### 5.2 评论组件
**文件**: `src/lib/components/comments/comment-list.svelte`

功能：
- 显示评论列表
- 时间线展示
- 作者信息和时间
- 编辑/删除自己的评论

---

#### 5.3 节点评论
**功能**：
- 在节点上显示评论气泡
- 点击查看所有评论
- 快速添加评论

---

### 6. UI 组件

#### 6.1 版本历史面板
**文件**: `src/lib/components/panels/history-panel.svelte`

功能：
- 显示提交历史时间线
- 点击提交查看详情
- 支持回滚到指定提交
- 显示提交信息和作者

---

#### 6.2 分支管理面板
**文件**: `src/lib/components/panels/branch-panel.svelte`

功能：
- 显示所有分支
- 当前分支高亮
- 切换分支
- 创建新分支
- 删除分支

---

#### 6.3 工具栏更新
**文件**: `src/lib/components/canvas/toolbar.svelte`

新增按钮：
- 提交按钮（commit）
- 创建 PR 按钮
- 分支选择器
- 历史记录按钮

---

### 7. 数据持久化扩展

#### 7.1 扩展 LocalStorage
**功能**：
- 保存提交历史
- 保存分支信息
- 保存 PR 数据
- 保存评论数据

---

#### 7.2 导入/导出扩展
**功能**：
- 导出完整版本历史
- 导出单个分支
- 导出 PR 数据

---

### 8. 测试和优化

#### 8.1 功能测试
- 测试提交和回滚
- 测试分支创建和切换
- 测试 PR 创建和合并
- 测试评论功能
- 测试导入导出

#### 8.2 性能优化
- 大型历史的性能优化
- 差异计算优化
- 懒加载历史记录

---

## 📝 实现优先级

### P0 (必须实现)
1. ✅ 版本控制类型定义
2. ⏳ 版本控制 Store（提交、分支基础）
3. ⏳ 提交功能
4. ⏳ 历史面板
5. ⏳ 基础 diff 计算

### P1 (重要功能)
6. ⏳ 分支管理（创建、切换）
7. ⏳ PR 创建和列表
8. ⏳ 变更对比视图
9. ⏳ PR 详情和合并

### P2 (增强功能)
10. ⏳ 评论系统
11. ⏳ 节点级评论
12. ⏳ 完整的合并冲突处理
13. ⏳ 导入导出扩展

---

## 🔧 技术要点

### 状态管理
- 使用 Svelte 5 runes 管理版本状态
- 分离 version-store 和 mind-map-store
- 保持单向数据流

### 数据结构
- 提交历史使用链表结构（parentId）
- 分支使用指针引用 commitId
- PR 关联源分支和目标分支

### 差异计算算法
- 节点匹配：通过 ID 或位置匹配
- 变更检测：深度比较节点 data
- 字段级 diff：识别具体变更的字段

### 性能考虑
- 大型历史的分页加载
- 差异计算的懒执行
- 虚拟滚动长列表

---

## 📂 文件结构

```
src/
├── lib/
│   ├── types/
│   │   ├── node.ts ✅
│   │   ├── edge.ts ✅
│   │   └── version.ts ⏳ (待创建)
│   ├── stores/
│   │   ├── mind-map-store.ts ✅
│   │   ├── ui-store.ts ✅
│   │   ├── version-store.ts ⏳ (待创建)
│   │   └── comment-store.ts ⏳ (待创建)
│   ├── components/
│   │   ├── pr/
│   │   │   ├── create-pr-modal.svelte ⏳
│   │   │   ├── pr-list.svelte ⏳
│   │   │   ├── pr-detail.svelte ⏳
│   │   │   └── pr-card.svelte ⏳
│   │   ├── diff/
│   │   │   ├── diff-view.svelte ⏳
│   │   │   ├── node-diff.svelte ⏳
│   │   │   └── diff-highlighter.svelte ⏳
│   │   ├── comments/
│   │   │   ├── comment-list.svelte ⏳
│   │   │   ├── comment-item.svelte ⏳
│   │   │   └── comment-input.svelte ⏳
│   │   ├── panels/
│   │   │   ├── history-panel.svelte ⏳
│   │   │   ├── branch-panel.svelte ⏳
│   │   │   └── node-editor.svelte ✅
│   │   └── canvas/
│   │       ├── mind-flow.svelte ✅
│   │       ├── graph-node.svelte ✅
│   │       ├── toolbar.svelte ✅
│   │       ├── file-menu.svelte ✅
│   │       └── search-bar.svelte ✅
│   └── utils/
│       ├── version-utils.ts ⏳ (待创建)
│       ├── diff-utils.ts ⏳ (待创建)
│       ├── id-generator.ts ✅
│       ├── graph-utils.ts ✅
│       └── io-utils.ts ✅
```

---

## 🎯 实现步骤建议

### 第一步：基础架构（1-2小时）
1. 创建 `version.ts` 类型定义
2. 创建 `version-store.ts` 实现基础状态管理
3. 实现提交功能
4. 实现分支创建和切换

### 第二步：UI 组件（2-3小时）
5. 创建提交对话框
6. 创建历史面板
7. 创建分支面板
8. 更新工具栏添加新按钮

### 第三步：PR 系统（2-3小时）
9. 创建 PR 创建界面
10. 创建 PR 列表组件
11. 实现差异计算工具函数
12. 创建简单的 diff 视图

### 第四步：增强功能（1-2小时）
13. 添加评论系统
14. 完善 PR 详情页
15. 实现 PR 合并功能
16. 添加更多交互细节

### 第五步：测试和优化（1小时）
17. 功能测试
18. 性能优化
19. 修复 bug
20. 文档更新

---

## 💡 设计决策记录

### 提交模型
- 类似 Git 的快照模型
- 每个提交保存完整的节点和边状态
- 简化版，暂不考虑 delta 压缩

### 分支模型
- 轻量级分支
- 分支只是指向提交的指针
- 主分支（main）保护

### PR 流程
- PR = 源分支合并到目标分支的请求
- 合并后创建合并提交
- 支持查看变更

### 评论系统
- PR 级别评论
- 节点级别评论（可选）
- 时间线展示

---

## 🚀 当前状态

**已完成（第一、二、三阶段）**:
- ✅ 基础思维导图功能
- ✅ 撤销/重做
- ✅ 快捷键支持
- ✅ 节点编辑和样式定制
- ✅ LocalStorage 持久化
- ✅ JSON 导入/导出
- ✅ 小地图导航
- ✅ 节点搜索

**进行中（第四阶段）**:
- ⏳ Git 式协作流程（本文档）

**计划中（未来）**:
- ⏳ 实时协同（WebSocket）
- ⏳ 多人在线编辑
- ⏳ 权限管理
- ⏳ 云端同步

---

## 📚 参考资料

- Git 内部原理：https://git-scm.com/book/en/v2
- 类似项目：draw.io, Miro, Figma
- CRDT 算法（用于实时协作）
- 操作转换（OT）算法

---

**最后更新**: 2025-12-29
**当前版本**: v0.3.0
