<script lang="ts">
	import { selectedNodes, updateNode } from '$lib/stores/mind-map-store';
	import { X } from '@lucide/svelte';
	import Button from '$lib/components/ui/button/button.svelte';

	// 预定义颜色
	const colors = [
		{ name: '默认', value: '' },
		{ name: '红色', value: '#ef4444' },
		{ name: '橙色', value: '#f97316' },
		{ name: '黄色', value: '#eab308' },
		{ name: '绿色', value: '#22c55e' },
		{ name: '蓝色', value: '#3b82f6' },
		{ name: '紫色', value: '#a855f7' },
		{ name: '粉色', value: '#ec4899' }
	];

	// 形状选项
	const shapes = [
		{ name: '矩形', value: 'rectangle' },
		{ name: '圆形', value: 'circle' },
		{ name: '菱形', value: 'diamond' }
	];

	let label = $state('');
	let description = $state('');
	let selectedColor = $state('');
	let selectedShape = $state('rectangle');

	// 当选中节点变化时更新表单
	$effect(() => {
		if (selectedNodes.length > 0) {
			const node = selectedNodes[0];
			label = node.data.label || '';
			description = node.data.description || '';
			selectedColor = node.data.color || '';
		}
	});

	function handleSave() {
		if (selectedNodes.length > 0) {
			const node = selectedNodes[0];
			updateNode(node.id, {
				label,
				description,
				color: selectedColor
			});
		}
	}

	function handleColorChange(color: string) {
		selectedColor = color;
		if (selectedNodes.length > 0) {
			const node = selectedNodes[0];
			updateNode(node.id, { color });
		}
	}

	function isPanelOpen() {
		return selectedNodes.length > 0;
	}
</script>

{#if isPanelOpen()}
	<div class="node-editor-panel">
		<div class="panel-header">
			<h3>节点属性</h3>
			<button
				class="close-btn"
				onclick={() => {
					// TODO: 实现关闭面板功能
				}}
				title="关闭"
			>
				<X />
			</button>
		</div>

		<div class="panel-content">
			<div class="form-group">
				<label>标题</label>
				<input
					type="text"
					class="input"
					bind:value={label}
					onblur={handleSave}
					placeholder="节点标题"
				/>
			</div>

			<div class="form-group">
				<label>描述</label>
				<textarea
					class="textarea"
					bind:value={description}
					onblur={handleSave}
					placeholder="节点描述（可选）"
					rows="3"
				></textarea>
			</div>

			<div class="form-group">
				<label>颜色</label>
				<div class="color-grid">
					{#each colors as color}
						<button
							class="color-btn"
							class:active={selectedColor === color.value}
							style:background-color={color.value || 'var(--color-muted)'}
							onclick={() => handleColorChange(color.value)}
							title={color.name}
						>
							{#if selectedColor === color.value}
								<span class="check">✓</span>
							{/if}
						</button>
					{/each}
				</div>
			</div>

			<div class="form-group">
				<label>形状</label>
				<div class="shape-options">
					{#each shapes as shape}
						<button
							class="shape-btn"
							class:active={selectedShape === shape.value}
							onclick={() => (selectedShape = shape.value)}
						>
							{shape.name}
						</button>
					{/each}
				</div>
			</div>
		</div>
	</div>
{/if}

<style>
	.node-editor-panel {
		position: fixed;
		right: 24px;
		top: 24px;
		width: 280px;
		background: oklch(var(--color-card));
		border: 1px solid oklch(var(--color-border));
		border-radius: 12px;
		box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
		z-index: 1000;
		max-height: calc(100vh - 48px);
		overflow-y: auto;
		animation: slideIn 200ms ease;
	}

	@keyframes slideIn {
		from {
			opacity: 0;
			transform: translateX(20px);
		}
		to {
			opacity: 1;
			transform: translateX(0);
		}
	}

	.panel-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 16px;
		border-bottom: 1px solid oklch(var(--color-border));
	}

	.panel-header h3 {
		margin: 0;
		font-size: 16px;
		font-weight: 600;
	}

	.close-btn {
		background: none;
		border: none;
		padding: 4px;
		cursor: pointer;
		color: oklch(var(--color-muted-foreground));
		border-radius: 4px;
		transition: all 150ms ease;
	}

	.close-btn:hover {
		background: oklch(var(--color-muted));
		color: oklch(var(--color-foreground));
	}

	.panel-content {
		padding: 16px;
	}

	.form-group {
		margin-bottom: 20px;
	}

	.form-group:last-child {
		margin-bottom: 0;
	}

	.form-group label {
		display: block;
		margin-bottom: 8px;
		font-size: 14px;
		font-weight: 500;
		color: oklch(var(--color-foreground));
	}

	.input,
	.textarea {
		width: 100%;
		padding: 8px 12px;
		background: oklch(var(--color-background));
		border: 1px solid oklch(var(--color-border));
		border-radius: 6px;
		font-size: 14px;
		color: oklch(var(--color-foreground));
		transition: all 150ms ease;
	}

	.input:focus,
	.textarea:focus {
		outline: none;
		border-color: oklch(var(--color-primary));
		box-shadow: 0 0 0 2px oklch(var(--color-ring) / 0.3);
	}

	.textarea {
		resize: vertical;
		font-family: inherit;
	}

	.color-grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 8px;
	}

	.color-btn {
		width: 100%;
		aspect-ratio: 1;
		border: 2px solid oklch(var(--color-border));
		border-radius: 8px;
		cursor: pointer;
		position: relative;
		transition: all 150ms ease;
		background: oklch(var(--color-muted) / 0.3);
	}

	.color-btn:hover {
		transform: scale(1.05);
		border-color: oklch(var(--color-primary));
	}

	.color-btn.active {
		border-color: oklch(var(--color-primary));
		box-shadow: 0 0 0 2px oklch(var(--color-ring) / 0.3);
	}

	.color-btn .check {
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		color: white;
		font-weight: bold;
		font-size: 14px;
		text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
	}

	.shape-options {
		display: flex;
		gap: 8px;
	}

	.shape-btn {
		flex: 1;
		padding: 8px;
		background: oklch(var(--color-background));
		border: 1px solid oklch(var(--color-border));
		border-radius: 6px;
		cursor: pointer;
		font-size: 14px;
		color: oklch(var(--color-foreground));
		transition: all 150ms ease;
	}

	.shape-btn:hover {
		border-color: oklch(var(--color-primary));
	}

	.shape-btn.active {
		background: oklch(var(--color-primary));
		color: oklch(var(--color-primary-foreground));
		border-color: oklch(var(--color-primary));
	}
</style>
