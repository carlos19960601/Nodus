<script lang="ts">
	import Button from '$lib/components/ui/button/button.svelte';
	import {
		Download,
		Upload,
		FileDown,
		RotateCcw,
	 Trash2
	} from '@lucide/svelte';
	import { exportToJSON, importFromJSONFile, clearLocalStorage } from '$lib/stores/mind-map-store';

	let showMenu = $state(false);

	async function handleImport() {
		const success = await importFromJSONFile();
		if (success) {
			showMenu = false;
		} else {
			alert('导入失败，请确保选择有效的 JSON 文件');
		}
	}

	function handleExport() {
		const timestamp = new Date().toISOString().slice(0, 10);
		exportToJSON(`mindmap-${timestamp}.json`);
		showMenu = false;
	}

	function handleClear() {
		if (confirm('确定要清空当前思维导图吗？此操作不可撤销。')) {
			clearLocalStorage();
			location.reload();
		}
	}

	function toggleMenu() {
		showMenu = !showMenu;
	}

	// 点击外部关闭菜单
	function handleClickOutside(event: MouseEvent) {
		if (!event.target) return;
		const target = event.target as HTMLElement;
		if (!target.closest('.file-menu-container')) {
			showMenu = false;
		}
	}
</script>

<svelte:window onclick={handleClickOutside} />

<div class="file-menu-container">
	<Button variant="ghost" size="icon" onclick={toggleMenu} title="文件菜单">
		<FileDown />
	</Button>

	{#if showMenu}
		<div class="file-menu">
			<button class="menu-item" onclick={handleExport}>
				<Download />
				<span>导出 JSON</span>
			</button>
			<button class="menu-item" onclick={handleImport}>
				<Upload />
				<span>导入 JSON</span>
			</button>
			<div class="menu-divider"></div>
			<button class="menu-item danger" onclick={handleClear}>
				<Trash2 />
				<span>清空画布</span>
			</button>
		</div>
	{/if}
</div>

<style>
	.file-menu-container {
		position: relative;
		display: inline-block;
	}

	.file-menu {
		position: absolute;
		bottom: calc(100% + 8px);
		left: 0;
		background: oklch(var(--color-card));
		border: 1px solid oklch(var(--color-border));
		border-radius: 8px;
		box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
		min-width: 180px;
		padding: 4px;
		z-index: 1001;
		animation: fadeIn 150ms ease;
	}

	@keyframes fadeIn {
		from {
			opacity: 0;
			transform: translateY(-10px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.menu-item {
		display: flex;
		align-items: center;
		gap: 12px;
		width: 100%;
		padding: 10px 12px;
		background: none;
		border: none;
		border-radius: 6px;
		cursor: pointer;
		font-size: 14px;
		color: oklch(var(--color-foreground));
		transition: all 150ms ease;
		text-align: left;
	}

	.menu-item:hover {
		background: oklch(var(--color-muted));
	}

	.menu-item.danger {
		color: oklch(14.3 91.6% 42.4%);
	}

	.menu-item.danger:hover {
		background: oklch(14.3 91.6% 42.4% / 0.1);
	}

	.menu-divider {
		height: 1px;
		background: oklch(var(--color-border));
		margin: 4px 0;
	}
</style>
