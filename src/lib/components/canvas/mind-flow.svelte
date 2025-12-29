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
	import HistoryPanel from '../panels/history-panel.svelte';
	import BranchPanel from '../panels/branch-panel.svelte';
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
	import { createCommit, currentBranch, currentCommit } from '$lib/stores/version-store';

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

		// Delete / Backspace - 删除选中节点
		if (event.key === 'Delete' || event.key === 'Backspace') {
			if (selectedNodeIds.length > 0) {
				selectedNodeIds.forEach((id) => deleteNode(id));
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
		selectNode(event.node.id);
	}

	function handlePaneClick() {
		clearSelection();
	}

	function handleConnect(connection: { source: string; target: string }) {
		addEdge(connection.source, connection.target);
	}

	function handleDelete() {
		selectedNodeIds.forEach((id) => deleteNode(id));
	}

	function handleAddNode() {
		// 如果有选中的节点，添加子节点；否则添加根节点
		const parentId = selectedNodeIds.length > 0 ? selectedNodeIds[0] : null;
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
		createCommit(event.message, nodes, edges);
		showCommitDialog = false;
	}

	function handleOpenHistory() {
		showHistoryPanel = !showHistoryPanel;
		showBranchPanel = false;
	}

	function handleOpenBranches() {
		showBranchPanel = !showBranchPanel;
		showHistoryPanel = false;
	}

	function handleHistoryRollback(event: { commitId: string; data: { nodes: MindNode[]; edges: any[] } }) {
		// 应用回滚的数据
		setNodesAndEdges(event.data.nodes, event.data.edges);
		showHistoryPanel = false;
	}

	function handleBranchSwitch(event: { branch: any }) {
		// 切换分支后需要应用分支的数据
		// 这里可以添加提示用户刷新或重新加载的逻辑
		showBranchPanel = false;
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

	<!-- 主画布 -->
	<SvelteFlow
		{nodes}
		{edges}
		{nodeTypes}
		fitView
		minZoom={0.1}
		maxZoom={2}
		onnodeclick={handleNodeClick}
		onpaneclick={handlePaneClick}
		onconnect={handleConnect}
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
		background-color: oklch(var(--color-background));
	}
</style>
