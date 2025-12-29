import type { MindNode, MindEdge } from '$lib/types';

export function findNodeParent(nodeId: string, edges: MindEdge[]): string | null {
	const edge = edges.find((e) => e.target === nodeId);
	return edge?.source || null;
}

export function findNodeChildren(nodeId: string, edges: MindEdge[]): string[] {
	return edges.filter((e) => e.source === nodeId).map((e) => e.target);
}

export function calculateTreeDepth(
	nodeId: string,
	nodes: MindNode[],
	edges: MindEdge[]
): number {
	const parent = findNodeParent(nodeId, edges);
	if (!parent) return 0;
	return 1 + calculateTreeDepth(parent, nodes, edges);
}
