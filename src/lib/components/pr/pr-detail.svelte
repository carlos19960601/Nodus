<script lang="ts">
	import { pullRequests, branches, mergePullRequest, closePullRequest, addComment, deleteComment } from '$lib/stores/version-store';
	import { formatDistanceToNow } from 'date-fns';
	import { zhCN } from 'date-fns/locale';
	import DiffView from '../diff/diff-view.svelte';
	import type { PullRequest, Comment } from '$lib/types';

	let {
		prId,
		onclose
	}: {
		prId: string;
		onclose?: () => void;
	} = $props();

	let showDiffView = $state(false);
	let newComment = $state('');
	let error = $state('');

	const pr = $derived($pullRequests.find((p: PullRequest) => p.id === prId));

	function formatTime(timestamp: number): string {
		return formatDistanceToNow(new Date(timestamp), {
			addSuffix: true,
			locale: zhCN
		});
	}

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

	function handleViewDiff() {
		showDiffView = !showDiffView;
	}

	function handleMerge() {
		if (!pr) return;

		const success = mergePullRequest(pr.id);
		if (success) {
			error = '';
			onclose?.();
		} else {
			error = '合并失败';
		}
	}

	function handleClose() {
		if (!pr) return;

		const success = closePullRequest(pr.id);
		if (success) {
			error = '';
			onclose?.();
		} else {
			error = '关闭失败';
		}
	}

	function handleAddComment() {
		if (!pr || !newComment.trim()) return;

		const comment = addComment(pr.id, newComment.trim());
		if (comment) {
			newComment = '';
			error = '';
		} else {
			error = '添加评论失败';
		}
	}

	function handleDeleteComment(commentId: string) {
		if (!pr) return;

		const success = deleteComment(pr.id, commentId);
		if (!success) {
			error = '删除评论失败';
		}
	}

	// 获取源分支和目标分支的提交ID，用于diff
	const sourceCommitId = $derived(() => {
		if (!pr) return null;
		const branch = $branches.find((b) => b.name === pr.sourceBranch);
		return branch?.commitId || null;
	});

	const targetCommitId = $derived(() => {
		if (!pr) return null;
		const branch = $branches.find((b) => b.name === pr.targetBranch);
		return branch?.commitId || null;
	});
</script>

{#if pr}
	<div class="pr-detail">
		<div class="pr-detail-header">
			<div class="header-main">
				<h3 class="pr-title">{pr.title}</h3>
				<div class="pr-meta">
					<span class="pr-status" class:getStatusBadge(pr.status).style>
						{getStatusBadge(pr.status).label}
					</span>
					<span class="pr-branch">
						{pr.sourceBranch} → {pr.targetBranch}
					</span>
					<span class="pr-author">by {pr.author}</span>
					<span class="pr-time">{formatTime(pr.createdAt)}</span>
				</div>
			</div>
			<button class="btn-close" onclick={onclose}>关闭</button>
		</div>

		<div class="pr-detail-content">
			<!-- PR 描述 -->
			{#if pr.description}
				<section class="pr-section">
					<h4 class="section-title">描述</h4>
					<p class="pr-description">{pr.description}</p>
				</section>
			{/if}

			<!-- 操作按钮 -->
			{#if pr.status === 'open'}
				<section class="pr-section actions">
					<button class="btn-diff" onclick={handleViewDiff}>
						{showDiffView ? '隐藏变更' : '查看变更'}
					</button>
					<button class="btn-merge" onclick={handleMerge}>合并 PR</button>
					<button class="btn-close-pr" onclick={handleClose}>关闭 PR</button>
				</section>
			{/if}

			<!-- Diff 视图 -->
			{#if showDiffView && sourceCommitId() && targetCommitId()}
				<section class="pr-section diff-section">
					<DiffView
						fromCommitId={targetCommitId()!}
						toCommitId={sourceCommitId()!}
						onclose={() => (showDiffView = false)}
					/>
				</section>
			{/if}

			<!-- 评论 -->
			<section class="pr-section comments">
				<h4 class="section-title">
					评论 ({pr.comments.length})
				</h4>

				<!-- 添加评论 -->
				{#if pr.status === 'open'}
					<div class="comment-input-wrapper">
						<textarea
							class="comment-input"
							bind:value={newComment}
							placeholder="添加评论..."
							rows={3}
						></textarea>
						<div class="comment-actions">
							<span class="error-message">{error}</span>
							<button
								class="btn-submit-comment"
								onclick={handleAddComment}
								disabled={!newComment.trim()}
							>
								发表评论
							</button>
						</div>
					</div>
				{/if}

				<!-- 评论列表 -->
				<div class="comment-list">
					{#each pr.comments as comment}
						<div class="comment-item">
							<div class="comment-header">
								<span class="comment-author">{comment.author}</span>
								<span class="comment-time">{formatTime(comment.timestamp)}</span>
								{#if comment.nodeId}
									<span class="comment-node">节点: {comment.nodeId.slice(0, 8)}</span>
								{/if}
							</div>
							<div class="comment-content">{comment.content}</div>
							<button
								class="btn-delete-comment"
								onclick={() => handleDeleteComment(comment.id)}
								title="删除评论"
							>
								<svg
									xmlns="http://www.w3.org/2000/svg"
									width="14"
									height="14"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									stroke-width="2"
								>
									<path d="M3 6h18"></path>
									<path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
									<path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
								</svg>
							</button>
						</div>
					{:else}
						<div class="no-comments">
							<p>暂无评论</p>
						</div>
					{/each}
				</div>
			</section>
		</div>
	</div>
{:else}
	<div class="pr-detail">
		<div class="empty-state">
			<p>未找到 PR</p>
		</div>
	</div>
{/if}

<style>
	.pr-detail {
		display: flex;
		flex-direction: column;
		height: 100%;
		background: white;
	}

	.pr-detail-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		padding: 1rem;
		border-bottom: 1px solid #e5e7eb;
		gap: 1rem;
	}

	.header-main {
		flex: 1;
		min-width: 0;
	}

	.pr-title {
		margin: 0 0 0.5rem 0;
		font-size: 1.125rem;
		font-weight: 600;
		color: #111827;
	}

	.pr-meta {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		flex-wrap: wrap;
	}

	.pr-status {
		padding: 0.125rem 0.5rem;
		border-radius: 9999px;
		font-size: 0.7rem;
		font-weight: 500;
	}

	.pr-branch {
		font-family: monospace;
		font-size: 0.75rem;
		color: #059669;
	}

	.pr-author {
		font-size: 0.75rem;
		color: #6b7280;
	}

	.pr-time {
		font-size: 0.75rem;
		color: #9ca3af;
	}

	.btn-close {
		padding: 0.5rem 1rem;
		background: white;
		border: 1px solid #d1d5db;
		border-radius: 0.375rem;
		font-size: 0.875rem;
		cursor: pointer;
		transition: background 0.15s;
		flex-shrink: 0;
	}

	.btn-close:hover {
		background: #f9fafb;
	}

	.pr-detail-content {
		flex: 1;
		overflow-y: auto;
		padding: 1rem;
	}

	.pr-section {
		margin-bottom: 1.5rem;
	}

	.section-title {
		margin: 0 0 0.75rem 0;
		font-size: 0.875rem;
		font-weight: 600;
		color: #374151;
	}

	.pr-description {
		font-size: 0.875rem;
		color: #6b7280;
		line-height: 1.6;
		margin: 0;
		white-space: pre-wrap;
	}

	.pr-section.actions {
		display: flex;
		gap: 0.5rem;
		flex-wrap: wrap;
	}

	.btn-diff,
	.btn-merge,
	.btn-close-pr {
		padding: 0.5rem 1rem;
		border-radius: 0.375rem;
		font-size: 0.875rem;
		font-weight: 500;
		cursor: pointer;
		transition: all 0.15s;
	}

	.btn-diff {
		background: #eff6ff;
		color: #2563eb;
		border: 1px solid #bfdbfe;
	}

	.btn-diff:hover {
		background: #dbeafe;
	}

	.btn-merge {
		background: #dcfce7;
		color: #166534;
		border: 1px solid #86efac;
	}

	.btn-merge:hover {
		background: #bbf7d0;
	}

	.btn-close-pr {
		background: #fee2e2;
		color: #991b1b;
		border: 1px solid #fca5a5;
	}

	.btn-close-pr:hover {
		background: #fecaca;
	}

	.diff-section {
		margin: 1rem 0;
	}

	.comment-input-wrapper {
		margin-bottom: 1rem;
	}

	.comment-input {
		width: 100%;
		padding: 0.75rem;
		border: 1px solid #d1d5db;
		border-radius: 0.5rem;
		font-size: 0.875rem;
		resize: vertical;
		outline: none;
		transition: border-color 0.15s;
	}

	.comment-input:focus {
		border-color: #3b82f6;
		box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
	}

	.comment-actions {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-top: 0.5rem;
	}

	.error-message {
		color: #dc2626;
		font-size: 0.75rem;
	}

	.btn-submit-comment {
		padding: 0.5rem 1rem;
		background: #3b82f6;
		color: white;
		border: none;
		border-radius: 0.375rem;
		font-size: 0.875rem;
		cursor: pointer;
		transition: background 0.15s;
	}

	.btn-submit-comment:hover:not(:disabled) {
		background: #2563eb;
	}

	.btn-submit-comment:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.comment-list {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.comment-item {
		padding: 0.75rem;
		border: 1px solid #e5e7eb;
		border-radius: 0.5rem;
		position: relative;
	}

	.comment-header {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-bottom: 0.5rem;
		font-size: 0.75rem;
	}

	.comment-author {
		font-weight: 600;
		color: #374151;
	}

	.comment-time {
		color: #9ca3af;
	}

	.comment-node {
		font-family: monospace;
		padding: 0.125rem 0.375rem;
		background: #f3f4f6;
		border-radius: 0.25rem;
		color: #6b7280;
	}

	.comment-content {
		font-size: 0.875rem;
		color: #374151;
		line-height: 1.5;
		white-space: pre-wrap;
	}

	.btn-delete-comment {
		position: absolute;
		top: 0.5rem;
		right: 0.5rem;
		padding: 0.25rem;
		background: transparent;
		color: #9ca3af;
		border: none;
		cursor: pointer;
		opacity: 0;
		transition: opacity 0.15s, color 0.15s;
	}

	.comment-item:hover .btn-delete-comment {
		opacity: 1;
	}

	.btn-delete-comment:hover {
		color: #dc2626;
	}

	.no-comments {
		text-align: center;
		padding: 2rem;
		color: #9ca3af;
	}

	.empty-state {
		display: flex;
		align-items: center;
		justify-content: center;
		height: 100%;
		color: #9ca3af;
	}
</style>
