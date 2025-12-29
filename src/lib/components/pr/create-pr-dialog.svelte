<script lang="ts">
	import { branches, currentBranch, createPullRequest } from '$lib/stores/version-store';
	import { Button } from '$lib/components/ui/button';
	import * as Dialog from '$lib/components/ui/dialog';
	import type { Branch } from '$lib/types';

	let {
		open = false,
		oncreate,
		ontoggle
	}: {
		open: boolean;
		oncreate?: (event: { prId: string }) => void;
		ontoggle?: (event: { open: boolean }) => void;
	} = $props();

	let title = $state('');
	let description = $state('');
	let sourceBranch = $state($currentBranch?.name || 'main');
	let targetBranch = $state('main');
	let error = $state('');

	function handleToggle(value: boolean) {
		if (!value) {
			// Reset form when closing
			title = '';
			description = '';
			error = '';
		}
		ontoggle?.({ open: value });
	}

	function handleCreate() {
		error = '';

		// Validation
		if (!title.trim()) {
			error = '请输入 PR 标题';
			return;
		}

		if (sourceBranch === targetBranch) {
			error = '源分支和目标分支不能相同';
			return;
		}

		const source = $branches.find((b) => b.name === sourceBranch);
		const target = $branches.find((b) => b.name === targetBranch);

		if (!source || !target) {
			error = '无效的分支选择';
			return;
		}

		const pr = createPullRequest(title.trim(), description.trim(), sourceBranch, targetBranch);

		if (!pr) {
			error = '创建 PR 失败';
			return;
		}

		oncreate?.({ prId: pr.id });

		// Reset and close
		title = '';
		description = '';
		error = '';
		ontoggle?.({ open: false });
	}
</script>

<Dialog.Root open={open} onOpenChange={handleToggle}>
	<Dialog.Content class="sm:max-w-lg">
		<Dialog.Header>
			<Dialog.Title>创建 Pull Request</Dialog.Title>
			<Dialog.Description>
				创建一个 PR 来将更改从源分支合并到目标分支。
			</Dialog.Description>
		</Dialog.Header>

		<div class="grid gap-4 py-4">
			<!-- Title -->
			<div class="grid gap-2">
				<label class="text-sm font-medium">标题 <span class="text-red-500">*</span></label>
				<input
					type="text"
					class="pr-input"
					bind:value={title}
					placeholder="简要描述你的更改"
					autofocus
				/>
			</div>

			<!-- Description -->
			<div class="grid gap-2">
				<label class="text-sm font-medium">描述</label>
				<textarea
					class="pr-textarea"
					bind:value={description}
					placeholder="详细描述你的更改内容..."
					rows={4}
				/>
			</div>

			<!-- Source Branch -->
			<div class="grid gap-2">
				<label class="text-sm font-medium">源分支</label>
				<select class="pr-select" bind:value={sourceBranch}>
					{#each branches as branch}
						<option value={branch.name}>{branch.name}</option>
					{/each}
				</select>
			</div>

			<!-- Target Branch -->
			<div class="grid gap-2">
				<label class="text-sm font-medium">目标分支</label>
				<select class="pr-select" bind:value={targetBranch}>
					{#each branches as branch}
						<option value={branch.name}>{branch.name}</option>
					{/each}
				</select>
			</div>

			<!-- Error Message -->
			{#if error}
				<div class="error-message">{error}</div>
			{/if}

			<!-- Preview Info -->
			{#if sourceBranch && targetBranch && sourceBranch !== targetBranch}
				<div class="info-box">
					<p class="text-sm">
						将 <strong class="text-blue-600">{sourceBranch}</strong> 合并到
						<strong class="text-green-600">{targetBranch}</strong>
					</p>
				</div>
			{/if}
		</div>

		<Dialog.Footer>
			<Button variant="outline" onclick={() => handleToggle(false)}>取消</Button>
			<Button onclick={handleCreate} disabled={!title.trim()}>创建 PR</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>

<style>
	.pr-input,
	.pr-textarea,
	.pr-select {
		width: 100%;
		padding: 0.5rem 0.75rem;
		border: 1px solid #d1d5db;
		border-radius: 0.375rem;
		font-size: 0.875rem;
		outline: none;
		transition: border-color 0.15s;
	}

	.pr-input:focus,
	.pr-textarea:focus,
	.pr-select:focus {
		border-color: #3b82f6;
		box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
	}

	.pr-textarea {
		resize: vertical;
		min-height: 80px;
	}

	.error-message {
		padding: 0.5rem 0.75rem;
		background-color: #fee2e2;
		color: #991b1b;
		border-radius: 0.375rem;
		font-size: 0.875rem;
	}

	.info-box {
		padding: 0.75rem;
		background-color: #eff6ff;
		border: 1px solid #bfdbfe;
		border-radius: 0.375rem;
	}
</style>
