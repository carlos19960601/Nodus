<script lang="ts">
	import { nodes, selectNode, clearSelection } from '$lib/stores/mind-map-store';
	import { Search, X } from '@lucide/svelte';
	import Button from '$lib/components/ui/button/button.svelte';

	let showSearch = $state(false);
	let searchQuery = $state('');
	let searchResults = $state<string[]>([]);
	let currentIndex = $state(0);

	// 搜索节点
	function searchNodes(query: string) {
		searchQuery = query;

		if (!query.trim()) {
			searchResults = [];
			return;
		}

		const results = $nodes.filter((node) =>
			node.data.label.toLowerCase().includes(query.toLowerCase())
		);

		searchResults = results.map((r) => r.id);
		currentIndex = 0;

		// 如果有结果，选中第一个
		if (results.length > 0) {
			selectNode(results[0].id);
		}
	}

	// 导航到下一个结果
	function nextResult() {
		if (searchResults.length === 0) return;

		currentIndex = (currentIndex + 1) % searchResults.length;
		selectNode(searchResults[currentIndex]);
	}

	// 导航到上一个结果
	function previousResult() {
		if (searchResults.length === 0) return;

		currentIndex = (currentIndex - 1 + searchResults.length) % searchResults.length;
		selectNode(searchResults[currentIndex]);
	}

	// 切换搜索框显示
	function toggleSearch() {
		showSearch = !showSearch;
		if (showSearch) {
			// 聚焦搜索输入框
			setTimeout(() => {
				const input = document.querySelector('.search-input');
				if (input instanceof HTMLInputElement) {
					input.focus();
				}
			}, 100);
		} else {
			// 清空搜索
			searchQuery = '';
			searchResults = [];
			clearSelection();
		}
	}

	// 快捷键支持
	function handleKeyDown(event: KeyboardEvent) {
		if (!showSearch) return;

		if (event.key === 'Enter') {
			event.preventDefault();
			if (event.shiftKey) {
				previousResult();
			} else {
				nextResult();
			}
		} else if (event.key === 'Escape') {
			event.preventDefault();
			toggleSearch();
		}
	}
</script>

<svelte:window onkeydown={handleKeyDown} />

<div class="search-container">
	{#if showSearch}
		<div class="search-box">
			<Search class="search-icon" size={18} />
			<input
				type="text"
				class="search-input"
				bind:value={searchQuery}
				oninput={(e) => searchNodes(e.currentTarget.value)}
				placeholder="搜索节点..."
			/>
			{#if searchQuery}
				<button class="clear-btn" onclick={() => searchNodes('')}>
					<X size={16} />
				</button>
			{/if}
		</div>
		<div class="search-info" class:visible={searchResults.length > 0}>
			<span>{currentIndex + 1} / {searchResults.length}</span>
			<button class="nav-btn" onclick={previousResult} title="上一个 (Shift+Enter)">
				←
			</button>
			<button class="nav-btn" onclick={nextResult} title="下一个 (Enter)">
				→
			</button>
		</div>
	{:else}
		<Button variant="ghost" size="icon" onclick={toggleSearch} title="搜索节点 (Ctrl+F)">
			<Search />
		</Button>
	{/if}
</div>

<style>
	.search-container {
		position: relative;
		display: inline-block;
	}

	.search-box {
		position: absolute;
		bottom: calc(100% + 8px);
		right: 0;
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 8px 12px;
		background: oklch(var(--color-card));
		border: 1px solid oklch(var(--color-border));
		border-radius: 8px;
		box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
		min-width: 280px;
		animation: slideUp 150ms ease;
	}

	@keyframes slideUp {
		from {
			opacity: 0;
			transform: translateY(10px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.search-icon {
		color: oklch(var(--color-muted-foreground));
		flex-shrink: 0;
	}

	.search-input {
		flex: 1;
		background: none;
		border: none;
		outline: none;
		font-size: 14px;
		color: oklch(var(--color-foreground));
		min-width: 0;
	}

	.search-input::placeholder {
		color: oklch(var(--color-muted-foreground));
	}

	.clear-btn {
		background: none;
		border: none;
		padding: 4px;
		cursor: pointer;
		color: oklch(var(--color-muted-foreground));
		border-radius: 4px;
		flex-shrink: 0;
		transition: all 150ms ease;
	}

	.clear-btn:hover {
		background: oklch(var(--color-muted));
		color: oklch(var(--color-foreground));
	}

	.search-info {
		position: absolute;
		bottom: calc(100% + 8px);
		right: 0;
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 6px 12px;
		background: oklch(var(--color-card));
		border: 1px solid oklch(var(--color-border));
		border-radius: 8px;
		box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
		font-size: 13px;
		color: oklch(var(--color-muted-foreground));
		opacity: 0;
		pointer-events: none;
		transition: all 150ms ease;
	}

	.search-info.visible {
		opacity: 1;
		pointer-events: auto;
	}

	.nav-btn {
		background: none;
		border: none;
		padding: 4px 8px;
		cursor: pointer;
		color: oklch(var(--color-foreground));
		border-radius: 4px;
		transition: all 150ms ease;
	}

	.nav-btn:hover {
		background: oklch(var(--color-muted));
	}
</style>
