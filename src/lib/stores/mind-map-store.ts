import type { MindNode, MindEdge } from '$lib/types';
import { v4 as uuidv4 } from 'uuid';
import { browser } from '$app/environment';
import { writable, derived, get } from 'svelte/store';
import { exportToJSON as exportToJSONUtil, downloadJSON, uploadJSON } from '$lib/utils/io-utils';

// LocalStorage 键
const STORAGE_KEY = 'nodus-mindmap-data';

// 历史记录状态
interface HistoryState {
	nodes: MindNode[];
	edges: MindEdge[];
}

// ========== 创建响应式 Store ==========
function createMindMapStore() {
	// 历史记录
	const history = writable<HistoryState[]>([]);
	const historyIndex = writable(-1);

	// 核心状态
	const nodes = writable<MindNode[]>([
		{
			id: 'root',
			type: 'mindNode',
			position: { x: 0, y: 0 },
			data: { label: '中心主题', nodeType: 'root' }
		}
	]);

	const edges = writable<MindEdge[]>([]);
	const selectedNodeIds = writable<string[]>([]);

	// 派生状态
	const selectedNodes = derived([nodes, selectedNodeIds], ([$nodes, $selectedNodeIds]) =>
		$nodes.filter((n) => $selectedNodeIds.includes(n.id))
	);

	const canUndo = derived([historyIndex], ([$historyIndex]) => $historyIndex > 0);
	const canRedo = derived([historyIndex, history], ([$historyIndex, $history]) =>
		$historyIndex < $history.length - 1
	);

	// ========== LocalStorage 持久化 ==========
	function saveToLocalStorage() {
		if (!browser) return;

		try {
			const $nodes = get(nodes);
			const $edges = get(edges);
			const data = {
				nodes: $nodes,
				edges: $edges,
				version: Date.now()
			};
			localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
		} catch (error) {
			console.error('Failed to save to LocalStorage:', error);
		}
	}

	function loadFromLocalStorage(): boolean {
		if (!browser) return false;

		try {
			const saved = localStorage.getItem(STORAGE_KEY);
			if (!saved) return false;

			const data = JSON.parse(saved);
			if (data.nodes && Array.isArray(data.nodes)) {
				nodes.set(data.nodes);
				edges.set(data.edges || []);
				return true;
			}
		} catch (error) {
			console.error('Failed to load from LocalStorage:', error);
		}

		return false;
	}

	function clearLocalStorage() {
		if (!browser) return;

		try {
			localStorage.removeItem(STORAGE_KEY);
			nodes.set([
				{
					id: 'root',
					type: 'mindNode',
					position: { x: 0, y: 0 },
					data: { label: '中心主题', nodeType: 'root' }
				}
			]);
			edges.set([]);
			selectedNodeIds.set([]);
		} catch (error) {
			console.error('Failed to clear LocalStorage:', error);
		}
	}

	// ========== 撤销/重做 ==========

	function saveToHistory() {
		const $nodes = get(nodes);
		const $edges = get(edges);
		const $historyIndex = get(historyIndex);
		const $history = get(history);

		const currentState = {
			nodes: JSON.parse(JSON.stringify($nodes)),
			edges: JSON.parse(JSON.stringify($edges))
		};

		// 如果当前位置不在历史末尾，删除后面的历史
		const newHistory = $history.slice(0, $historyIndex + 1);
		newHistory.push(currentState);
		history.set(newHistory);
		historyIndex.set(newHistory.length - 1);

		// 限制历史记录长度
		if (newHistory.length > 50) {
			history.set(newHistory.slice(-50));
			historyIndex.set(newHistory.length - 1);
		}
	}

	function undo() {
		if (!get(canUndo)) return;

		const $historyIndex = get(historyIndex);
		const $history = get(history);

		const newIndex = $historyIndex - 1;
		const prevState = $history[newIndex];

		historyIndex.set(newIndex);
		nodes.set(JSON.parse(JSON.stringify(prevState.nodes)));
		edges.set(JSON.parse(JSON.stringify(prevState.edges)));
	}

	function redo() {
		if (!get(canRedo)) return;

		const $historyIndex = get(historyIndex);
		const $history = get(history);

		const newIndex = $historyIndex + 1;
		const nextState = $history[newIndex];

		historyIndex.set(newIndex);
		nodes.set(JSON.parse(JSON.stringify(nextState.nodes)));
		edges.set(JSON.parse(JSON.stringify(nextState.edges)));
	}

	// ========== 节点操作 ==========

	function addNode(parentId: string | null = null): MindNode | null {
		const newNode: MindNode = {
			id: uuidv4(),
			type: 'mindNode',
			position: { x: 0, y: 0 },
			data: {
				label: '新节点',
				nodeType: parentId ? 'child' : 'root'
			}
		};

		// 如果有父节点，设置位置在父节点旁边
		if (parentId) {
			const $nodes = get(nodes);
			const $edges = get(edges);
			const parentNode = $nodes.find((n) => n.id === parentId);
			if (parentNode) {
				newNode.position = {
					x: parentNode.position.x + 200,
					y: parentNode.position.y
				};

				// 自动连接
				edges.set([
					...$edges,
					{
						id: uuidv4(),
						source: parentId,
						target: newNode.id
					}
				]);
			}
		}

		nodes.update(($nodes) => [...$nodes, newNode]);
		saveToHistory();

		return newNode;
	}

	function deleteNode(nodeId: string): boolean {
		const $nodes = get(nodes);
		const nodeIndex = $nodes.findIndex((n) => n.id === nodeId);
		if (nodeIndex === -1) return false;

		// 不能删除根节点
		if ($nodes[nodeIndex].data.nodeType === 'root') {
			console.warn('Cannot delete root node');
			return false;
		}

		// 删除节点
		nodes.update(($nodes) => $nodes.filter((n) => n.id !== nodeId));

		// 删除相关边
		edges.update(($edges) => $edges.filter((e) => e.source !== nodeId && e.target !== nodeId));

		// 清除选中状态
		selectedNodeIds.update((ids) => ids.filter((id) => id !== nodeId));

		saveToHistory();

		return true;
	}

	function updateNode(nodeId: string, updates: Partial<MindNode>): void {
		nodes.update(($nodes) =>
			$nodes.map((node) => (node.id === nodeId ? { ...node, ...updates } : node))
		);

		// 注意：不保存历史，因为 updateNode 可能被频繁调用（如编辑时）
	}

	function selectNode(nodeId: string): void {
		selectedNodeIds.set([nodeId]);
	}

	function clearSelection(): void {
		selectedNodeIds.set([]);
	}

	// ========== 边操作 ==========

	function addEdge(source: string, target: string): void {
		const $edges = get(edges);

		// 检查是否已存在
		const exists = $edges.some((e) => e.source === source && e.target === target);

		if (exists) return;

		const newEdge: MindEdge = {
			id: uuidv4(),
			source,
			target
		};

		edges.update(($edges) => [...$edges, newEdge]);
		saveToHistory();
	}

	function deleteEdge(edgeId: string): void {
		edges.update(($edges) => $edges.filter((e) => e.id !== edgeId));
		saveToHistory();
	}

	// ========== 批量操作 ==========

	function setNodesAndEdges(newNodes: MindNode[], newEdges: MindEdge[]): void {
		nodes.set(newNodes);
		edges.set(newEdges);
		saveToHistory();
	}

	// ========== 导入/导出 ==========

	async function exportToJSON(): Promise<void> {
		const $nodes = get(nodes);
		const $edges = get(edges);

		const data = {
			nodes: $nodes,
			edges: $edges,
			exportedAt: new Date().toISOString()
		};

		await downloadJSON(data, 'mindmap.json');
	}

	async function importFromJSONFile(file: File): Promise<void> {
		try {
			const data = await uploadJSON(file);

			if (data.nodes && Array.isArray(data.nodes)) {
				nodes.set(data.nodes);
				edges.set(data.edges || []);
				saveToHistory();
			} else {
				throw new Error('Invalid file format');
			}
		} catch (error) {
			console.error('Failed to import JSON:', error);
			throw error;
		}
	}

	return {
		// 状态
		nodes,
		edges,
		selectedNodeIds,
		selectedNodes,
		canUndo,
		canRedo,

		// LocalStorage
		saveToLocalStorage,
		loadFromLocalStorage,
		clearLocalStorage,

		// 撤销/重做
		undo,
		redo,

		// 节点操作
		addNode,
		deleteNode,
		updateNode,
		selectNode,
		clearSelection,

		// 边操作
		addEdge,
		deleteEdge,

		// 批量操作
		setNodesAndEdges,

		// 导入/导出
		exportToJSON,
		importFromJSONFile
	};
}

// 导出单例
export const mindMapStore = createMindMapStore();

// 向后兼容：导出各个状态和方法
export const nodes = mindMapStore.nodes;
export const edges = mindMapStore.edges;
export const selectedNodeIds = mindMapStore.selectedNodeIds;
export const selectedNodes = mindMapStore.selectedNodes;
export const canUndo = mindMapStore.canUndo;
export const canRedo = mindMapStore.canRedo;

export const saveToLocalStorage = mindMapStore.saveToLocalStorage;
export const loadFromLocalStorage = mindMapStore.loadFromLocalStorage;
export const clearLocalStorage = mindMapStore.clearLocalStorage;

export const undo = mindMapStore.undo;
export const redo = mindMapStore.redo;

export const addNode = mindMapStore.addNode;
export const deleteNode = mindMapStore.deleteNode;
export const updateNode = mindMapStore.updateNode;
export const selectNode = mindMapStore.selectNode;
export const clearSelection = mindMapStore.clearSelection;

export const addEdge = mindMapStore.addEdge;
export const deleteEdge = mindMapStore.deleteEdge;

export const setNodesAndEdges = mindMapStore.setNodesAndEdges;

export const exportToJSON = mindMapStore.exportToJSON;
export const importFromJSONFile = mindMapStore.importFromJSONFile;
