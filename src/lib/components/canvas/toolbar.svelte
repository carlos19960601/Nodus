<script lang="ts">
	import Button from '$lib/components/ui/button/button.svelte';
	import {
		Plus,
		Trash2,
		ZoomIn,
		ZoomOut,
		Maximize,
		Undo,
		Redo,
		GitCommit,
		History,
		GitBranch,
		GitPullRequest,
		FilePlus
	} from '@lucide/svelte';
	import FileMenu from './file-menu.svelte';
	import SearchBar from './search-bar.svelte';

	let {
		handleAddNode,
		handleDelete,
		handleUndo,
		handleRedo,
		canUndo,
		canRedo,
		handleOpenCommitDialog,
		handleOpenHistory,
		handleOpenBranches,
		handleOpenPrList,
		handleOpenCreatePr
	}: {
		handleAddNode: () => void;
		handleDelete: () => void;
		handleUndo: () => void;
		handleRedo: () => void;
		canUndo: boolean;
		canRedo: boolean;
		handleOpenCommitDialog?: () => void;
		handleOpenHistory?: () => void;
		handleOpenBranches?: () => void;
		handleOpenPrList?: () => void;
		handleOpenCreatePr?: () => void;
	} = $props();
</script>

<div class="toolbar">
	<div class="toolbar-group">
		<FileMenu />
		<SearchBar />
		<Button variant="default" size="icon" onclick={handleAddNode} title="添加节点">
			<Plus />
		</Button>
		<Button variant="ghost" size="icon" onclick={handleDelete} title="删除选中">
			<Trash2 />
		</Button>
	</div>

	<div class="toolbar-divider"></div>

	<div class="toolbar-group">
		<Button
			variant="ghost"
			size="icon"
			onclick={handleUndo}
			disabled={!canUndo}
			title="撤销 (Ctrl+Z)"
		>
			<Undo />
		</Button>
		<Button
			variant="ghost"
			size="icon"
			onclick={handleRedo}
			disabled={!canRedo}
			title="重做 (Ctrl+Shift+Z)"
		>
			<Redo />
		</Button>
	</div>

	<div class="toolbar-divider"></div>

	<div class="toolbar-group">
		{#if handleOpenCommitDialog}
			<Button variant="ghost" size="icon" onclick={handleOpenCommitDialog} title="创建提交">
				<GitCommit />
			</Button>
		{/if}
		{#if handleOpenHistory}
			<Button variant="ghost" size="icon" onclick={handleOpenHistory} title="提交历史">
				<History />
			</Button>
		{/if}
		{#if handleOpenBranches}
			<Button variant="ghost" size="icon" onclick={handleOpenBranches} title="分支管理">
				<GitBranch />
			</Button>
		{/if}
		{#if handleOpenPrList}
			<Button variant="ghost" size="icon" onclick={handleOpenPrList} title="Pull Requests">
				<GitPullRequest />
			</Button>
		{/if}
		{#if handleOpenCreatePr}
			<Button variant="ghost" size="icon" onclick={handleOpenCreatePr} title="创建 Pull Request">
				<FilePlus />
			</Button>
		{/if}
	</div>

	<div class="toolbar-divider"></div>

	<div class="toolbar-group">
		<Button variant="ghost" size="icon" title="放大">
			<ZoomIn />
		</Button>
		<Button variant="ghost" size="icon" title="缩小">
			<ZoomOut />
		</Button>
		<Button variant="ghost" size="icon" title="适应视图">
			<Maximize />
		</Button>
	</div>
</div>

<style>
	.toolbar {
		position: fixed;
		bottom: 24px;
		left: 50%;
		transform: translateX(-50%);
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 8px 12px;
		background: oklch(var(--color-card));
		border: 1px solid oklch(var(--color-border));
		border-radius: 12px;
		box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
		z-index: 1000;
	}

	.toolbar-group {
		display: flex;
		align-items: center;
		gap: 4px;
	}

	.toolbar-divider {
		width: 1px;
		height: 24px;
		background: oklch(var(--color-border));
		margin: 0 4px;
	}

	/* 悬浮动画效果 */
	.toolbar:hover {
		box-shadow: 0 6px 28px rgba(0, 0, 0, 0.15);
		transform: translateX(-50%) translateY(-2px);
		transition: all 200ms ease;
	}

	/* 禁用按钮样式 */
	:global(button:disabled) {
		opacity: 0.5;
		cursor: not-allowed;
	}
</style>
