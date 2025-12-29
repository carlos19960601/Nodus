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
		padding: 12px 20px;
		border-radius: 12px;
		background: #ffffff;
		border: 2px solid #e2e8f0;
		min-width: 120px;
		max-width: 300px;
		transition: all 150ms ease;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
		font-size: 14px;
		font-weight: 500;
		color: #1e293b;
	}

	.graph-node:hover {
		box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
		border-color: #3b82f6;
		transform: translateY(-1px);
	}

	.graph-node.selected {
		border-color: #3b82f6;
		box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
		background: #eff6ff;
	}

	/* 根节点特殊样式 */
	.graph-node[data-node-type='root'] {
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: #ffffff;
		border-color: #667eea;
		font-weight: 600;
		font-size: 16px;
		padding: 16px 24px;
		box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
	}

	.graph-node[data-node-type='root']:hover {
		box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
		transform: translateY(-2px);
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
		pointer-events: none;
	}

	.node-input {
		width: 100%;
		padding: 6px 8px;
		font-size: 14px;
		border: 2px solid #3b82f6;
		background: #ffffff;
		border-radius: 6px;
		outline: none;
		text-align: center;
		font-weight: 500;
	}

	.node-input:focus {
		box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
	}

	/* 连接点样式 */
	:global(.svelte-flow__handle) {
		width: 12px;
		height: 12px;
		background: #94a3b8;
		border: 2px solid #ffffff;
		transition: all 150ms ease;
	}

	:global(.svelte-flow__handle:hover) {
		width: 16px;
		height: 16px;
		background: #3b82f6;
		transform: scale(1.1);
	}

	:global(.svelte-flow__handle.connecting) {
		background: #3b82f6;
	}
</style>
