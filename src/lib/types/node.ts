import type { Node } from '@xyflow/svelte';

export interface MindNodeData {
	label: string;
	description?: string;
	nodeType: NodeType;
	color?: string;
	icon?: string;
	[key: string]: unknown;
}

export type NodeType = 'default' | 'root' | 'branch' | 'leaf';

export type MindNode = Node & {
	data: MindNodeData;
};
