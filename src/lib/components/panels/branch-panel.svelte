<script lang="ts">
	import type { Branch } from '$lib/types';
	import { branches, currentBranch, createBranch, switchBranch, deleteBranch } from '$lib/stores/version-store';

	let {
		open = false,
		onswitch,
		onclose
	}: {
		open?: boolean;
		onswitch?: (event: { branch: Branch }) => void;
		onclose?: () => void;
	} = $props();

	let showCreateDialog = $state(false);
	let newBranchName = $state('');
	let error = $state('');

	function handleCreateBranch() {
		error = '';

		if (!newBranchName.trim()) {
			error = '请输入分支名称';
			return;
		}

		// 验证分支名格式
		if (!/^[a-zA-Z0-9-_]+$/.test(newBranchName)) {
			error = '分支名称只能包含字母、数字、连字符和下划线';
			return;
		}

		const result = createBranch(newBranchName.trim());
		if (!result) {
			error = '分支已存在或创建失败';
			return;
		}

		newBranchName = '';
		showCreateDialog = false;
	}

	function handleSwitchBranch(branch: Branch) {
		if (branch.name === currentBranch?.name) return;

		const success = switchBranch(branch.name);
		if (success) {
			onswitch?.({ branch });
		}
	}

	function handleDeleteBranch(branch: Branch) {
		if (branch.isMain) {
			error = '不能删除主分支';
			return;
		}

		if (branch.name === currentBranch?.name) {
			error = '不能删除当前分支';
			return;
		}

		const success = deleteBranch(branch.name);
		if (!success) {
			error = '删除失败';
		}
	}
</script>

<div class="branch-panel">
	<div class="panel-header">
		<h3 class="text-lg font-semibold">分支管理</h3>
		<button
			class="text-sm text-muted-foreground hover:text-foreground"
			onclick={() => onclose?.()}
		>
			关闭
		</button>
	</div>

	<div class="panel-content">
		{#if branches.length === 0}
			<div class="empty-state">
				<p class="text-muted-foreground">暂无分支</p>
			</div>
		{:else}
			<div class="branch-list">
				{#each branches as branch}
					<div
						class="branch-item"
						class:current={branch.name === currentBranch?.name}
						class:main={branch.isMain}
					>
						<div class="branch-info">
							<div class="branch-header">
								<span class="branch-name">{branch.name}</span>
								{#if branch.isMain}
									<span class="branch-badge main">主分支</span>
								{:else if branch.name === currentBranch?.name}
									<span class="branch-badge current">当前</span>
								{/if}
							</div>
							<div class="branch-meta">
								<span class="branch-commit">提交: {branch.commitId.slice(0, 8)}</span>
							</div>
						</div>
						<div class="branch-actions">
							{#if branch.name !== currentBranch?.name}
								<button
									class="btn-switch"
									onclick={() => handleSwitchBranch(branch)}
									title="切换到此分支"
								>
									切换
								</button>
							{/if}
							{#if !branch.isMain && branch.name !== currentBranch?.name}
								<button
									class="btn-delete"
									onclick={() => handleDeleteBranch(branch)}
									title="删除分支"
								>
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
										<path d="M3 6h18"></path>
										<path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
										<path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
									</svg>
								</button>
							{/if}
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</div>

	<div class="panel-footer">
		{#if error}
			<div class="error-message">{error}</div>
		{/if}
		<button class="btn-create" onclick={() => (showCreateDialog = true)}>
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
			>
				<line x1="12" y1="5" x2="12" y2="19"></line>
				<line x1="5" y1="12" x2="19" y2="12"></line>
			</svg>
			创建新分支
		</button>
	</div>

	{#if showCreateDialog}
		<div class="dialog-overlay" onclick={() => (showCreateDialog = false)}>
			<div class="dialog" onclick={(e) => e.stopPropagation()}>
				<div class="dialog-header">
					<h3>创建新分支</h3>
				</div>
				<div class="dialog-content">
					<label for="branch-name" class="label">分支名称</label>
					<input
						id="branch-name"
						type="text"
						class="input"
						bind:value={newBranchName}
						placeholder="feature-branch"
						autofocus
						onkeydown={(e) => {
							if (e.key === 'Enter') {
								e.preventDefault();
								handleCreateBranch();
							} else if (e.key === 'Escape') {
								showCreateDialog = false;
								newBranchName = '';
								error = '';
							}
						}}
					/>
					{#if error}
						<div class="error-message">{error}</div>
					{/if}
				</div>
				<div class="dialog-footer">
					<button class="btn-cancel" onclick={() => (showCreateDialog = false)}>取消</button>
					<button class="btn-confirm" onclick={handleCreateBranch} disabled={!newBranchName.trim()}
						>创建</button
					>
				</div>
			</div>
		</div>
	{/if}
</div>

<style>
	.branch-panel {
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

	.branch-list {
		padding: 0.5rem;
	}

	.branch-item {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.75rem;
		border-radius: 0.5rem;
		border: 1px solid #e5e7eb;
		margin-bottom: 0.5rem;
		transition: all 0.15s;
	}

	.branch-item:hover {
		background-color: #f9fafb;
	}

	.branch-item.current {
		background-color: #eff6ff;
		border-color: #3b82f6;
	}

	.branch-item.main {
		border-color: #f59e0b;
	}

	.branch-info {
		flex: 1;
		min-width: 0;
	}

	.branch-header {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-bottom: 0.25rem;
	}

	.branch-name {
		font-weight: 600;
		color: #111827;
	}

	.branch-badge {
		padding: 0.125rem 0.375rem;
		border-radius: 0.25rem;
		font-size: 0.7rem;
		font-weight: 500;
	}

	.branch-badge.main {
		background-color: #fef3c7;
		color: #d97706;
	}

	.branch-badge.current {
		background-color: #dbeafe;
		color: #2563eb;
	}

	.branch-meta {
		font-size: 0.75rem;
		color: #6b7280;
	}

	.branch-actions {
		display: flex;
		gap: 0.5rem;
	}

	.btn-switch {
		padding: 0.375rem 0.75rem;
		background-color: #3b82f6;
		color: white;
		border: none;
		border-radius: 0.375rem;
		font-size: 0.75rem;
		font-weight: 500;
		cursor: pointer;
		transition: background-color 0.15s;
	}

	.btn-switch:hover {
		background-color: #2563eb;
	}

	.btn-delete {
		padding: 0.375rem;
		background-color: transparent;
		color: #6b7280;
		border: 1px solid #d1d5db;
		border-radius: 0.375rem;
		cursor: pointer;
		transition: all 0.15s;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.btn-delete:hover {
		background-color: #fee2e2;
		color: #dc2626;
		border-color: #dc2626;
	}

	.panel-footer {
		padding: 1rem;
		border-top: 1px solid #e5e7eb;
	}

	.btn-create {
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

	.btn-create:hover {
		background-color: #e5e7eb;
		border-color: #9ca3af;
	}

	.error-message {
		padding: 0.5rem;
		margin-bottom: 0.5rem;
		background-color: #fee2e2;
		color: #991b1b;
		border-radius: 0.375rem;
		font-size: 0.875rem;
	}

	/* Dialog styles */
	.dialog-overlay {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background-color: rgba(0, 0, 0, 0.5);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 1000;
	}

	.dialog {
		background: white;
		border-radius: 0.5rem;
		padding: 1.5rem;
		min-width: 320px;
		max-width: 90%;
		box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
	}

	.dialog-header {
		margin-bottom: 1rem;
	}

	.dialog-header h3 {
		margin: 0;
		font-size: 1.125rem;
		font-weight: 600;
	}

	.dialog-content {
		margin-bottom: 1rem;
	}

	.label {
		display: block;
		margin-bottom: 0.5rem;
		font-size: 0.875rem;
		font-weight: 500;
		color: #374151;
	}

	.input {
		width: 100%;
		padding: 0.5rem 0.75rem;
		border: 1px solid #d1d5db;
		border-radius: 0.375rem;
		font-size: 0.875rem;
		outline: none;
		transition: border-color 0.15s;
	}

	.input:focus {
		border-color: #3b82f6;
		box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
	}

	.dialog-footer {
		display: flex;
		justify-content: flex-end;
		gap: 0.5rem;
	}

	.btn-cancel {
		padding: 0.5rem 1rem;
		background-color: white;
		border: 1px solid #d1d5db;
		border-radius: 0.375rem;
		font-size: 0.875rem;
		cursor: pointer;
		transition: background-color 0.15s;
	}

	.btn-cancel:hover {
		background-color: #f9fafb;
	}

	.btn-confirm {
		padding: 0.5rem 1rem;
		background-color: #3b82f6;
		color: white;
		border: none;
		border-radius: 0.375rem;
		font-size: 0.875rem;
		cursor: pointer;
		transition: background-color 0.15s;
	}

	.btn-confirm:hover:not(:disabled) {
		background-color: #2563eb;
	}

	.btn-confirm:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
</style>
