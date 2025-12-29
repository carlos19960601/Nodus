import type { Edge } from '@xyflow/svelte';

export interface MindEdgeData {
	label?: string;
	animated?: boolean;
	[key: string]: unknown;
}

export type MindEdge = Edge & {
	data: MindEdgeData;
};
