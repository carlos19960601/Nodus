<script lang="ts">
	import { openPullRequests, pullRequests } from '$lib/stores/version-store';
	import { formatDistanceToNow } from 'date-fns';
	import { zhCN } from 'date-fns/locale';
	import type { PullRequest } from '$lib/types';

	let {
		open = false,
		onview,
		onclose
	}: {
		open: boolean;
		onview?: (event: { prId: string }) => void;
		onclose?: () => void;
	} = $props();

	let filterStatus = $state<'all' | 'open' | 'merged' | 'closed'>('open');

	function formatTime(timestamp: number): string {
		return formatDistanceToNow(new Date(timestamp), {
			addSuffix: true,
			locale: zhCN
		});
	}

	const filteredPRs = $derived(() => {
		if (filterStatus === 'all') return pullRequests;
		return pullRequests.filter((pr: PullRequest) => pr.status === filterStatus);
	});

	function getStatusBadge(status: PullRequest['status']) {
		const styles = {
			open: 'bg-green-100 text-green-700 border-green-300',
			merged: 'bg-purple-100 text-purple-700 border-purple-300',
			closed: 'bg-gray-100 text-gray-700 border-gray-300'
		};

		const labels = {
			open: 'Open',
			merged: 'Merged',
			closed: 'Closed'
		};

		return { style: styles[status], label: labels[status] };
	}

	function handleViewPR(prId: string) {
		onview?.({ prId });
	}
</script>

<div class="pr-list-panel">
	<div class="panel-header">
		<h3 class="text-lg font-semibold">Pull Requests</h3>
		<button class="text-sm text-muted-foreground hover:text-foreground" onclick={() => onclose?.()}>
			关闭
		</button>
	</div>

	<div class="panel-content">
		<!-- Filter Tabs -->
		<div class="filter-tabs">
			<button
				class="filter-tab"
				class:active={filterStatus === 'open'}
				onclick={() => (filterStatus = 'open')}
			>
				Open ({openPullRequests.length})
			</button>
			<button
				class="filter-tab"
				class:active={filterStatus === 'merged'}
				onclick={() => (filterStatus = 'merged')}
			>
				Merged
			</button>
			<button
				class="filter-tab"
				class:active={filterStatus === 'closed'}
				onclick={() => (filterStatus = 'closed')}
			>
				Closed
			</button>
			<button
				class="filter-tab"
				class:active={filterStatus === 'all'}
				onclick={() => (filterStatus = 'all')}
			>
				All
			</button>
		</div>

		<!-- PR List -->
		{#if filteredPRs().length === 0}
			<div class="empty-state">
				<p class="text-muted-foreground">没有 Pull Request</p>
			</div>
		{:else}
			<div class="pr-list">
				{#each filteredPRs() as pr}
					<div class="pr-item" onclick={() => handleViewPR(pr.id)} role="button" tabindex="0">
						<div class="pr-header">
							<h4 class="pr-title">{pr.title}</h4>
							<span class="pr-status" class:getStatusBadge(pr.status).style>
								{getStatusBadge(pr.status).label}
							</span>
						</div>

						<p class="pr-description">
							{pr.description || '没有描述'}
						</p>

						<div class="pr-meta">
							<span class="pr-branch">
								{pr.sourceBranch} → {pr.targetBranch}
							</span>
							<span class="pr-comments">
								<svg
									xmlns="http://www.w3.org/2000/svg"
									width="14"
									height="14"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									stroke-width="2"
									stroke-linecap="round"
									stroke-linejoin="round"
								>
									<path
										d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
									></path>
								</svg>
								{pr.comments.length}
							</span>
							<span class="pr-time">{formatTime(pr.createdAt)}</span>
						</div>

						<div class="pr-author">by {pr.author}</div>
					</div>
				{/each}
			</div>
		{/if}
	</div>
</div>

<style>
	.pr-list-panel {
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

	.filter-tabs {
		display: flex;
		gap: 0.25rem;
		padding: 0.5rem;
		border-bottom: 1px solid #e5e7eb;
	}

	.filter-tab {
		flex: 1;
		padding: 0.5rem 0.75rem;
		background: transparent;
		border: 1px solid transparent;
		border-radius: 0.375rem;
		font-size: 0.75rem;
		font-weight: 500;
		cursor: pointer;
		transition: all 0.15s;
		color: #6b7280;
	}

	.filter-tab:hover {
		background-color: #f3f4f6;
	}

	.filter-tab.active {
		background-color: #eff6ff;
		color: #2563eb;
		border-color: #bfdbfe;
	}

	.empty-state {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 3rem 1rem;
		text-align: center;
	}

	.pr-list {
		padding: 0.5rem;
	}

	.pr-item {
		padding: 0.75rem;
		border: 1px solid #e5e7eb;
		border-radius: 0.5rem;
		margin-bottom: 0.5rem;
		cursor: pointer;
		transition: all 0.15s;
	}

	.pr-item:hover {
		background-color: #f9fafb;
		border-color: #d1d5db;
	}

	.pr-item:focus-visible {
		outline: 2px solid #3b82f6;
		outline-offset: -2px;
	}

	.pr-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 0.5rem;
		margin-bottom: 0.5rem;
	}

	.pr-title {
		margin: 0;
		font-size: 0.875rem;
		font-weight: 600;
		color: #111827;
		flex: 1;
	}

	.pr-status {
		padding: 0.125rem 0.5rem;
		border-radius: 9999px;
		font-size: 0.7rem;
		font-weight: 500;
		flex-shrink: 0;
	}

	.pr-description {
		font-size: 0.875rem;
		color: #6b7280;
		margin: 0 0 0.75rem 0;
		overflow: hidden;
		text-overflow: ellipsis;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
		line-clamp: 2;
	}

	.pr-meta {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin-bottom: 0.5rem;
		font-size: 0.75rem;
		color: #6b7280;
	}

	.pr-branch {
		font-family: monospace;
		font-weight: 500;
		color: #059669;
	}

	.pr-comments {
		display: flex;
		align-items: center;
		gap: 0.25rem;
	}

	.pr-time {
		margin-left: auto;
	}

	.pr-author {
		font-size: 0.75rem;
		color: #9ca3af;
	}
</style>
