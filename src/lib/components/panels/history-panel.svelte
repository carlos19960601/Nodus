<script lang="ts">
	import type { CommitHistoryItem } from '$lib/types';
	import { commitHistory, rollbackToCommit } from '$lib/stores/version-store';
	import { formatDistanceToNow } from 'date-fns';
	import { zhCN } from 'date-fns/locale';

	let {
		open = false,
		onselect,
		onrollback,
		onclose
	}: {
		open?: boolean;
		onselect?: (event: { commitId: string }) => void;
		onrollback?: (event: { commitId: string; data: { nodes: any[]; edges: any[] } }) => void;
		onclose?: () => void;
	} = $props();

	let selectedCommitId = $state<string | null>(null);

	function formatTime(timestamp: number): string {
		return formatDistanceToNow(new Date(timestamp), {
			addSuffix: true,
			locale: zhCN
		});
	}

	function handleCommitClick(item: CommitHistoryItem) {
		selectedCommitId = item.id;
		onselect?.({ commitId: item.id });
	}

	function handleRollback() {
		if (!selectedCommitId) return;

		const data = rollbackToCommit(selectedCommitId);
		if (data) {
			onrollback?.({ commitId: selectedCommitId, data });
		}
	}
</script>

<div class="history-panel">
	<div class="panel-header">
		<h3 class="text-lg font-semibold">提交历史</h3>
		<button
			class="text-sm text-muted-foreground hover:text-foreground"
			onclick={() => onclose?.()}
		>
			关闭
		</button>
	</div>

	<div class="panel-content">
		{#if commitHistory.length === 0}
			<div class="empty-state">
				<p class="text-muted-foreground">暂无提交历史</p>
			</div>
		{:else}
			<div class="commit-list">
				{#each commitHistory as item}
					<div
						class="commit-item"
						class:selected={selectedCommitId === item.id}
						onclick={() => handleCommitClick(item)}
						role="button"
						tabindex="0"
						onkeydown={(e) => e.key === 'Enter' && handleCommitClick(item)}
					>
						<div class="commit-icon">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="16"
								height="16"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
								class="lucide lucide-git-commit"
							>
								<circle cx="12" cy="12" r="3"></circle>
								<line x1="3" y1="12" x2="9" y2="12"></line>
								<line x1="15" y1="12" x2="21" y2="12"></line>
							</svg>
						</div>
						<div class="commit-info">
							<div class="commit-header">
								<span class="commit-sha">{item.shortId}</span>
								<span class="commit-branch">{item.branch}</span>
								<span class="commit-time">{formatTime(item.timestamp)}</span>
							</div>
							<div class="commit-message">{item.message}</div>
							<div class="commit-author">by {item.author}</div>
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</div>

	{#if selectedCommitId}
		<div class="panel-footer">
			<button
				class="btn-rollback"
				onclick={handleRollback}
				title="回滚到此提交（覆盖当前状态）"
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					width="16"
					height="16"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					class="lucide lucide-undo-2"
				>
					<path d="M9 14 4 9l5-5"></path>
					<path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11"></path>
				</svg>
				回滚到此版本
			</button>
		</div>
	{/if}
</div>

<style>
	.history-panel {
		display: flex;
		flex-direction: column;
		height: 100%;
		background: white;
		border-left: 1px solid #e5e7eb;
	}

	.panel-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 1rem;
		border-bottom: 1px solid #e5e7eb;
	}

	.panel-header h3 {
		margin: 0;
	}

	.panel-content {
		flex: 1;
		overflow-y: auto;
	}

	.empty-state {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 2rem;
		text-align: center;
	}

	.commit-list {
		padding: 0.5rem;
	}

	.commit-item {
		display: flex;
		gap: 0.75rem;
		padding: 0.75rem;
		border-radius: 0.5rem;
		cursor: pointer;
		transition: background-color 0.15s;
		border: 1px solid transparent;
	}

	.commit-item:hover {
		background-color: #f9fafb;
	}

	.commit-item.selected {
		background-color: #eff6ff;
		border-color: #3b82f6;
	}

	.commit-item:focus-visible {
		outline: 2px solid #3b82f6;
		outline-offset: -2px;
	}

	.commit-icon {
		display: flex;
		align-items: flex-start;
		padding-top: 0.125rem;
		color: #6b7280;
		flex-shrink: 0;
	}

	.commit-info {
		flex: 1;
		min-width: 0;
	}

	.commit-header {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-bottom: 0.25rem;
		font-size: 0.75rem;
	}

	.commit-sha {
		font-family: monospace;
		font-weight: 600;
		color: #f59e0b;
	}

	.commit-branch {
		padding: 0.125rem 0.375rem;
		background-color: #f3f4f6;
		border-radius: 0.25rem;
		font-size: 0.7rem;
		color: #6b7280;
	}

	.commit-time {
		margin-left: auto;
		color: #9ca3af;
	}

	.commit-message {
		font-weight: 500;
		color: #111827;
		margin-bottom: 0.25rem;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.commit-author {
		font-size: 0.75rem;
		color: #6b7280;
	}

	.panel-footer {
		padding: 1rem;
		border-top: 1px solid #e5e7eb;
	}

	.btn-rollback {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		width: 100%;
		padding: 0.5rem 1rem;
		background-color: #f3f4f6;
		border: 1px solid #d1d5db;
		border-radius: 0.375rem;
		font-size: 0.875rem;
		font-weight: 500;
		cursor: pointer;
		transition: all 0.15s;
	}

	.btn-rollback:hover {
		background-color: #e5e7eb;
		border-color: #9ca3af;
	}

	.btn-rollback:active {
		background-color: #d1d5db;
	}
</style>
