<script lang="ts">
	import { SvelteFlow, Background, Controls, MiniMap } from '@xyflow/svelte';
	import '@xyflow/svelte/dist/style.css';
	import type { NodeTypes } from '@xyflow/svelte';
	import type { MindNode } from '$lib/types/node';
	import { onMount } from 'svelte';

	import GraphNode from './graph-node.svelte';
	import Toolbar from './toolbar.svelte';
	import NodeEditor from '../panels/node-editor.svelte';
	import CommitDialog from '../pr/commit-dialog.svelte';
	import CreatePrDialog from '../pr/create-pr-dialog.svelte';
	import PrList from '../pr/pr-list.svelte';
	import PrDetail from '../pr/pr-detail.svelte';
	import HistoryPanel from '../panels/history-panel.svelte';
	import BranchPanel from '../panels/branch-panel.svelte';
	import UserGuide from './user-guide.svelte';
	import {
		nodes,
		edges,
		selectedNodeIds,
		addNode,
		deleteNode,
		addEdge,
		selectNode,
		clearSelection,
		undo,
		redo,
		canUndo,
		canRedo,
		loadFromLocalStorage,
		setNodesAndEdges
	} from '$lib/stores/mind-map-store';
	import {
		createCommit,
		currentBranch,
		currentCommit,
		switchBranch,
		rollbackToCommit
	} from '$lib/stores/version-store';

	// 注册自定义节点
	const nodeTypes: NodeTypes = {
		mindNode: GraphNode
	};

	// 本地 viewport 状态
	let localViewport = $state({ x: 0, y: 0, zoom: 1 });

	// 版本控制面板状态
	let showCommitDialog = $state(false);
	let showHistoryPanel = $state(false);
	let showBranchPanel = $state(false);
	let showCreatePrDialog = $state(false);
	let showPrList = $state(false);
	let selectedPrId = $state<string | null>(null);
	let showUserGuide = $state(true);

	// 组件挂载时加载保存的数据
	onMount(() => {
		// 尝试从 LocalStorage 加载数据
		loadFromLocalStorage();

		// 添加快捷键监听
		window.addEventListener('keydown', handleKeyDown);
		return () => {
			window.removeEventListener('keydown', handleKeyDown);
		};
	});

	// 快捷键处理
	function handleKeyDown(event: KeyboardEvent) {
		// 如果正在编辑输入框，不处理快捷键
		if (
			event.target instanceof HTMLInputElement ||
			event.target instanceof HTMLTextAreaElement
		) {
			return;
		}

		// Enter - 创建同一级节点
		if (event.key === 'Enter') {
			event.preventDefault();
			if ($selectedNodeIds.length > 0) {
				// 获取第一个选中节点的父节点
				const selectedNode = $nodes.find((n) => n.id === $selectedNodeIds[0]);
				if (selectedNode) {
					// 查找连接到选中节点的边，找到父节点
					const parentEdge = $edges.find((e) => e.target === selectedNode.id);
					const parentId = parentEdge?.source || null;
					addNode(parentId);
				}
			} else {
				// 没有选中节点时，创建根节点
				addNode(null);
			}
		}

		// Tab - 创建子节点
		if (event.key === 'Tab') {
			event.preventDefault();
			if ($selectedNodeIds.length > 0) {
				// 为第一个选中节点创建子节点
				addNode($selectedNodeIds[0]);
			}
		}

		// Delete / Backspace - 删除选中节点
		if (event.key === 'Delete' || event.key === 'Backspace') {
			if ($selectedNodeIds.length > 0) {
				$selectedNodeIds.forEach((id) => deleteNode(id));
			}
		}

		// Ctrl+Z - 撤销
		if ((event.ctrlKey || event.metaKey) && event.key === 'z' && !event.shiftKey) {
			event.preventDefault();
			if (canUndo) {
				undo();
			}
		}

		// Ctrl+Shift+Z 或 Ctrl+Y - 重做
		if (
			((event.ctrlKey || event.metaKey) && event.shiftKey && event.key === 'z') ||
			((event.ctrlKey || event.metaKey) && event.key === 'y')
		) {
			event.preventDefault();
			if (canRedo) {
				redo();
			}
		}

		// Ctrl+D - 复制节点
		if ((event.ctrlKey || event.metaKey) && event.key === 'd') {
			event.preventDefault();
			// TODO: 实现节点复制功能
		}
	}

	// 事件处理
	function handleNodeClick(event: { node: MindNode }) {
		// SvelteFlow handles selection automatically via onselectionchange
	}

	function handlePaneClick() {
		clearSelection();
	}

	function handleSelectionChange(event: { selected: string[] }) {
		// Sync with SvelteFlow's internal selection state
		selectedNodeIds.set(event.selected || []);
	}

	function handleConnect(connection: { source: string; target: string }) {
		addEdge(connection.source, connection.target);
	}

	function handleDelete() {
		$selectedNodeIds.forEach((id) => deleteNode(id));
	}

	function handleAddNode() {
		// 如果有选中的节点，添加子节点；否则添加根节点
		const parentId = $selectedNodeIds.length > 0 ? $selectedNodeIds[0] : null;
		addNode(parentId);
	}

	function handleUndo() {
		if (canUndo) undo();
	}

	function handleRedo() {
		if (canRedo) redo();
	}

	// 版本控制处理函数
	function handleOpenCommitDialog() {
		showCommitDialog = true;
	}

	function handleCommit(event: { message: string }) {
		createCommit(event.message, $nodes, $edges);
		showCommitDialog = false;
	}

	function handleOpenHistory() {
		showHistoryPanel = !showHistoryPanel;
		showBranchPanel = false;
		showPrList = false;
	}

	function handleOpenBranches() {
		showBranchPanel = !showBranchPanel;
		showHistoryPanel = false;
		showPrList = false;
	}

	function handleOpenPrList() {
		showPrList = !showPrList;
		showHistoryPanel = false;
		showBranchPanel = false;
	}

	function handleOpenCreatePr() {
		showCreatePrDialog = true;
	}

	function handleHistoryRollback(event: { commitId: string; data: { nodes: MindNode[]; edges: any[] } }) {
		// 应用回滚的数据
		setNodesAndEdges(event.data.nodes, event.data.edges);
		showHistoryPanel = false;
	}

	function handleBranchSwitch(event: { branch: any }) {
		// 切换分支
		const success = switchBranch(event.branch.name);
		if (success) {
			// 获取分支对应的提交数据并应用
			const data = rollbackToCommit(event.branch.commitId);
			if (data) {
				setNodesAndEdges(data.nodes, data.edges);
			}
			showBranchPanel = false;
		}
	}

	function handlePrCreated(event: { prId: string }) {
		showCreatePrDialog = false;
		selectedPrId = event.prId;
	}

	function handleViewPr(event: { prId: string }) {
		selectedPrId = event.prId;
	}

	function handlePrClose() {
		selectedPrId = null;
	}
</script>

<div class="mind-flow-container">
	<!-- 悬浮工具栏 -->
	<Toolbar
		{handleAddNode}
		{handleDelete}
		{handleUndo}
		{handleRedo}
		{canUndo}
		{canRedo}
		handleOpenCommitDialog={handleOpenCommitDialog}
		handleOpenHistory={handleOpenHistory}
		handleOpenBranches={handleOpenBranches}
		handleOpenPrList={handleOpenPrList}
		handleOpenCreatePr={handleOpenCreatePr}
	/>

	<!-- 节点编辑面板 -->
	<NodeEditor />

	<!-- 提交对话框 -->
	<CommitDialog
		open={showCommitDialog}
		oncommit={handleCommit}
		ontoggle={(e) => (showCommitDialog = e.open)}
	/>

	<!-- 历史面板 -->
	{#if showHistoryPanel}
		<div class="side-panel right">
			<HistoryPanel
				open={showHistoryPanel}
				onselect={() => {}}
				onrollback={handleHistoryRollback}
				onclose={() => (showHistoryPanel = false)}
			/>
		</div>
	{/if}

	<!-- 分支面板 -->
	{#if showBranchPanel}
		<div class="side-panel right">
			<BranchPanel
				open={showBranchPanel}
				onswitch={handleBranchSwitch}
				onclose={() => (showBranchPanel = false)}
			/>
		</div>
	{/if}

	<!-- PR 列表面板 -->
	{#if showPrList}
		<div class="side-panel right">
			<PrList
				open={showPrList}
				onview={handleViewPr}
				onclose={() => (showPrList = false)}
			/>
		</div>
	{/if}

	<!-- PR 详情面板 -->
	{#if selectedPrId}
		<div class="side-panel right">
			<PrDetail
				prId={selectedPrId}
				onclose={handlePrClose}
			/>
		</div>
	{/if}

	<!-- 创建 PR 对话框 -->
	<CreatePrDialog
		open={showCreatePrDialog}
		oncreate={handlePrCreated}
		ontoggle={(e) => (showCreatePrDialog = e.open)}
	/>

	<!-- 用户引导 -->
	<UserGuide show={showUserGuide} onclose={() => (showUserGuide = false)} />

	<!-- 主画布 -->
	<SvelteFlow
		nodes={$nodes}
		edges={$edges}
		{nodeTypes}
		fitView
		minZoom={0.1}
		maxZoom={2}
		onnodeclick={handleNodeClick}
		onpaneclick={handlePaneClick}
		onselectionchange={handleSelectionChange}
		onconnect={handleConnect}
		connectOnClick={true}
		bind:viewport={localViewport}
	>
		<Background />
		<Controls />
		<MiniMap />
	</SvelteFlow>
</div>

<style>
	.mind-flow-container {
		width: 100vw;
		height: 100vh;
		position: relative;
		overflow: hidden;
	}

	.side-panel {
		position: absolute;
		top: 0;
		bottom: 0;
		width: 320px;
		z-index: 100;
		box-shadow: -2px 0 8px rgba(0, 0, 0, 0.1);
	}

	.side-panel.right {
		right: 0;
	}

	:global(.svelte-flow) {
		background-color: #f8fafc;
	}

	/* 控制按钮样式 */
	:global(.svelte-flow__controls) {
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
		border: 1px solid #e2e8f0;
	}

	:global(.svelte-flow__controls-button) {
		background: #ffffff !important;
		border-bottom: 1px solid #e2e8f0 !important;
		transition: all 150ms ease;
	}

	:global(.svelte-flow__controls-button:hover) {
		background: #f1f5f9 !important;
	}

	:global(.svelte-flow__controls-button:last-child) {
		border-bottom: none !important;
	}

	/* MiniMap 样式 */
	:global(.svelte-flow__minimap) {
		background: #ffffff !important;
		border: 1px solid #e2e8f0;
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
	}

	:global(.svelte-flow__minimap-node) {
		stroke: #e2e8f0;
		stroke-width: 1;
	}

	/* 背景网格样式 */
	:global(.svelte-flow__background) {
		background-color: #f8fafc;
	}

	:global(.svelte-flow__edge-path) {
		stroke: #94a3b8;
		stroke-width: 2;
	}

	:global(.svelte-flow__edge-path.selected) {
		stroke: #3b82f6;
		stroke-width: 3;
	}

	:global(.svelte-flow__edge-path:hover) {
		stroke: #3b82f6;
	}
</style>
