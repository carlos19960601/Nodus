import type { MindNode, MindEdge } from '$lib/types';
import { v4 as uuidv4 } from 'uuid';
import { browser } from '$app/environment';
import { exportToJSON as exportToJSONUtil, downloadJSON, uploadJSON } from '$lib/utils/io-utils';

// LocalStorage 键
const STORAGE_KEY = 'nodus-mindmap-data';

// 历史记录状态
interface HistoryState {
	nodes: MindNode[];
	edges: MindEdge[];
}

let history = $state<HistoryState[]>([]);
let historyIndex = $state(-1);

// ========== 核心状态 ==========
export let nodes = $state<MindNode[]>([
	{
		id: 'root',
		type: 'mindNode',
		position: { x: 0, y: 0 },
		data: { label: '中心主题', nodeType: 'root' }
	}
]);

export let edges = $state<MindEdge[]>([]);
export let selectedNodeIds = $state<string[]>([]);

// ========== LocalStorage 持久化 ==========
export function saveToLocalStorage() {
	if (!browser) return;

	try {
		const data = {
			nodes,
			edges,
			version: Date.now()
		};
		localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
	} catch (error) {
		console.error('Failed to save to LocalStorage:', error);
	}
}

export function loadFromLocalStorage(): boolean {
	if (!browser) return false;

	try {
		const saved = localStorage.getItem(STORAGE_KEY);
		if (!saved) return false;

		const data = JSON.parse(saved);
		if (data.nodes && Array.isArray(data.nodes)) {
			nodes = data.nodes;
			edges = data.edges || [];

			// 重置历史记录
			history = [];
			historyIndex = -1;
			saveState();

			return true;
		}
	} catch (error) {
		console.error('Failed to load from LocalStorage:', error);
	}

	return false;
}

export function clearLocalStorage() {
	if (!browser) return;

	try {
		localStorage.removeItem(STORAGE_KEY);
	} catch (error) {
		console.error('Failed to clear LocalStorage:', error);
	}
}

// 自动保存到 LocalStorage
$effect(() => {
	// 节点或边变化时自动保存（使用防抖）
	if (nodes.length > 0 || edges.length > 0) {
		const timeoutId = setTimeout(() => {
			saveToLocalStorage();
		}, 500);

		return () => clearTimeout(timeoutId);
	}
});

// 初始化时保存初始状态
$effect(() => {
	if (historyIndex === -1) {
		saveState();
	}
});

// ========== 派生状态 ==========
export const selectedNodes = $derived(
	nodes.filter((n) => selectedNodeIds.includes(n.id))
);

export const canUndo = $derived(historyIndex > 0);
export const canRedo = $derived(historyIndex < history.length - 1);

// ========== 历史记录操作 ==========
function saveState() {
	// 删除当前位置之后的所有历史记录（如果有）
	history = history.slice(0, historyIndex + 1);

	// 保存当前状态
	history = [...history, { nodes: [...nodes], edges: [...edges] }];
	historyIndex++;

	// 限制历史记录长度（最多50条）
	if (history.length > 50) {
		history = history.slice(-50);
		historyIndex = history.length - 1;
	}
}

export function undo() {
	if (!canUndo) return;

	historyIndex--;
	const state = history[historyIndex];
	nodes = [...state.nodes];
	edges = [...state.edges];
}

export function redo() {
	if (!canRedo) return;

	historyIndex++;
	const state = history[historyIndex];
	nodes = [...state.nodes];
	edges = [...state.edges];
}

// ========== 节点操作 ==========
export function addNode(parentId: string | null = null) {
	const newNode: MindNode = {
		id: uuidv4(),
		type: 'mindNode',
		position: calculatePosition(parentId),
		data: {
			label: '新节点',
			nodeType: parentId ? 'branch' : 'root'
		}
	};

	nodes = [...nodes, newNode];

	// 如果有父节点，创建连接
	if (parentId) {
		addEdge(parentId, newNode.id, false);
	} else {
		saveState();
	}

	return newNode;
}

export function updateNode(id: string, data: Partial<MindNode['data']>) {
	nodes = nodes.map((node) =>
		node.id === id ? { ...node, data: { ...node.data, ...data } } : node
	);
	saveState();
}

export function deleteNode(id: string) {
	nodes = nodes.filter((n) => n.id !== id);
	edges = edges.filter((e) => e.source !== id && e.target !== id);

	if (selectedNodeIds.includes(id)) {
		selectedNodeIds = selectedNodeIds.filter((i) => i !== id);
	}

	saveState();
}

// ========== 连接操作 ==========
export function addEdge(source: string, target: string, save = true) {
	const newEdge: MindEdge = {
		id: uuidv4(),
		source,
		target,
		type: 'smoothstep',
		animated: false,
		data: {}
	};
	edges = [...edges, newEdge];
	if (save) saveState();
}

export function deleteEdge(id: string) {
	edges = edges.filter((e) => e.id !== id);
	saveState();
}

// ========== 选择操作 ==========
export function selectNode(id: string | string[]) {
	selectedNodeIds = Array.isArray(id) ? id : [id];
}

export function clearSelection() {
	selectedNodeIds = [];
}

// ========== 画布操作 ==========
export let viewport = $state({ x: 0, y: 0, zoom: 1 });

// ========== 工具函数 ==========
function calculatePosition(parentId: string | null): { x: number; y: number } {
	if (!parentId) return { x: 0, y: 0 };

	const parentNode = nodes.find((n) => n.id === parentId);
	if (!parentNode) return { x: 0, y: 0 };

	// 简单的位置计算逻辑
	const siblingCount = edges.filter((e) => e.source === parentId).length;
	return {
		x: parentNode.position.x + 200,
		y: parentNode.position.y + (siblingCount * 80)
	};
}

// ========== 导入导出操作 ==========

/**
 * 设置节点和边的值（用于版本控制回滚等场景）
 */
export function setNodesAndEdges(newNodes: MindNode[], newEdges: MindEdge[]) {
	nodes = [...newNodes];
	edges = [...newEdges];
	saveState();
}
export function exportToJSON(filename = 'mindmap.json') {
	const data = exportToJSONUtil(nodes, edges);
	downloadJSON(data, filename);
}

export async function importFromJSONFile() {
	try {
		const data = await uploadJSON();
		if (!data) return false;

		nodes = data.nodes;
		edges = data.edges;

		// 重置历史记录
		history = [];
		historyIndex = -1;
		saveState();

		// 保存到 LocalStorage
		saveToLocalStorage();

		return true;
	} catch (error) {
		console.error('Failed to import:', error);
		return false;
	}
}

