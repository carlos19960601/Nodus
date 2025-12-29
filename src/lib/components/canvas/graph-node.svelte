<script lang="ts">
	import type { Node } from '@xyflow/svelte';
	import type { MindNodeData } from '$lib/types/node';
	import { Handle, Position } from '@xyflow/svelte';
	import { updateNode } from '$lib/stores/mind-map-store';

	interface GraphNodeProps {
		id: string;
		data: MindNodeData;
		selected: boolean;
	}

	let { id, data, selected }: GraphNodeProps = $props();

	let isEditing = $state(false);
	let tempLabel = $state(data.label);

	// 计算节点背景色
	const nodeStyle = $derived(() => {
		if (data.color) {
			return `background: ${data.color}; border-color: ${data.color};`;
		}
		return '';
	});

	function handleDoubleClick() {
		isEditing = true;
		tempLabel = data.label;
	}

	function handleBlur() {
		if (tempLabel !== data.label) {
			updateNode(id, {
				label: tempLabel
			});
		}
		isEditing = false;
	}

	function handleKeyDown(event: KeyboardEvent) {
		if (event.key === 'Enter') {
			event.preventDefault();
			handleBlur();
		} else if (event.key === 'Escape') {
			isEditing = false;
		}
	}
</script>

<div
	class="graph-node"
	class:selected={selected}
	class:has-custom-color={!!data.color}
	ondblclick={handleDoubleClick}
	data-node-type={data.nodeType}
	style={nodeStyle()}
>
	<!-- 输入连接点 -->
	<Handle type="target" position={Position.Top} />

	<!-- 节点内容 -->
	{#if isEditing}
		<input
			type="text"
			class="node-input"
			bind:value={tempLabel}
			onblur={handleBlur}
			onkeydown={handleKeyDown}
			autofocus
		/>
	{:else}
		<div class="node-content">
			<span class="node-label">{data.label}</span>
		</div>
	{/if}

	<!-- 输出连接点 -->
	<Handle type="source" position={Position.Bottom} />
</div>

<style>
	.graph-node {
		padding: 12px 16px;
		border-radius: 8px;
		background: oklch(var(--color-card));
		border: 2px solid oklch(var(--color-border));
		min-width: 120px;
		max-width: 300px;
		transition: all 150ms ease;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
	}

	.graph-node:hover {
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
		border-color: oklch(var(--color-primary) / 0.5);
	}

	.graph-node.selected {
		border-color: oklch(var(--color-primary));
		box-shadow: 0 0 0 3px oklch(var(--color-ring) / 0.3);
	}

	/* 根节点特殊样式 */
	.graph-node[data-node-type='root'] {
		background: oklch(var(--color-primary));
		color: oklch(var(--color-primary-foreground));
		border-color: oklch(var(--color-primary));
		font-weight: 600;
	}

	/* 自定义颜色节点 */
	.graph-node.has-custom-color {
		border-color: transparent;
	}

	.graph-node.has-custom-color[data-node-type='root'] {
		/* 根节点同时有自定义颜色时，使用自定义颜色 */
	}

	.node-content {
		text-align: center;
	}

	.node-label {
		font-size: 14px;
		line-height: 1.4;
		word-wrap: break-word;
	}

	.node-input {
		width: 100%;
		padding: 4px;
		font-size: 14px;
		border: none;
		background: oklch(var(--color-background));
		border-radius: 4px;
		outline: none;
		text-align: center;
	}

	.node-input:focus {
		box-shadow: 0 0 0 2px oklch(var(--color-ring));
	}

	:global(.svelte-flow__handle) {
		width: 8px;
		height: 8px;
		background: oklch(var(--color-muted-foreground));
		border: 2px solid oklch(var(--color-card));
	}
</style>
