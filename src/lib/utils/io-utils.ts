import type { MindNode, MindEdge } from '$lib/types';
import { browser } from '$app/environment';

export interface MindMapData {
	nodes: MindNode[];
	edges: MindEdge[];
	version: string;
	createdAt: number;
	updatedAt: number;
}

export function exportToJSON(nodes: MindNode[], edges: MindEdge[]): MindMapData {
	return {
		nodes,
		edges,
		version: '1.0.0',
		createdAt: Date.now(),
		updatedAt: Date.now()
	};
}

export function downloadJSON(data: MindMapData, filename = 'mindmap.json') {
	if (!browser) return;

	const json = JSON.stringify(data, null, 2);
	const blob = new Blob([json], { type: 'application/json' });
	const url = URL.createObjectURL(blob);

	const link = document.createElement('a');
	link.href = url;
	link.download = filename;
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);
	URL.revokeObjectURL(url);
}

export function importFromJSON(json: string): { nodes: MindNode[]; edges: MindEdge[] } {
	try {
		const data = JSON.parse(json) as MindMapData;

		if (!data.nodes || !Array.isArray(data.nodes)) {
			throw new Error('Invalid data format');
		}

		return {
			nodes: data.nodes,
			edges: data.edges || []
		};
	} catch (error) {
		console.error('Failed to import JSON:', error);
		throw error;
	}
}

export function triggerFileUpload(): Promise<File | null> {
	return new Promise((resolve) => {
		if (!browser) {
			resolve(null);
			return;
		}

		const input = document.createElement('input');
		input.type = 'file';
		input.accept = '.json';

		input.onchange = (e) => {
			const file = (e.target as HTMLInputElement).files?.[0] || null;
			resolve(file);
		};

		input.oncancel = () => {
			resolve(null);
		};

		input.click();
	});
}

export async function uploadJSON(): Promise<MindMapData | null> {
	const file = await triggerFileUpload();

	if (!file) return null;

	return new Promise((resolve, reject) => {
		const reader = new FileReader();

		reader.onload = (e) => {
			try {
				const json = e.target?.result as string;
				const data = importFromJSON(json);
				resolve({
					...data,
					version: '1.0.0',
					createdAt: Date.now(),
					updatedAt: Date.now()
				});
			} catch (error) {
				reject(error);
			}
		};

		reader.onerror = () => {
			reject(new Error('Failed to read file'));
		};

		reader.readAsText(file);
	});
}
