import type {
	Commit,
	Branch,
	PullRequest,
	Comment,
	VersionDiff,
	CommitHistoryItem,
	NodeChange,
	EdgeChange,
	FieldChange
} from '$lib/types';
import type { MindNode, MindEdge } from '$lib/types';
import { v4 as uuidv4 } from 'uuid';
import { browser } from '$app/environment';

// ========== LocalStorage Keys ==========
const STORAGE_KEY_VERSIONS = 'nodus-version-data';

// ========== 核心状态 ==========

/** 提交历史列表 */
let commits = $state<Commit[]>([]);

/** 分支列表 */
export let branches = $state<Branch[]>([]);

/** 当前分支名称 */
let currentBranchName = $state<string>('main');

/** 当前提交 ID (HEAD) */
let currentCommitId = $state<string | null>(null);

/** Pull Request 列表 */
let pullRequests = $state<PullRequest[]>([]);

/** 默认作者 */
let currentAuthor = $state<string>('Anonymous');

// ========== 派生状态 ==========

/** 当前分支对象 */
export const currentBranch = $derived(
	branches.find((b) => b.name === currentBranchName) || null
);

/** 当前提交对象 */
export const currentCommit = $derived(
	commits.find((c) => c.id === currentCommitId) || null
);

/** 提交历史（时间线） */
export const commitHistory = $derived(
	getCommitHistory(currentCommitId).map((c) => ({
		id: c.id,
		message: c.message,
		author: c.author,
		timestamp: c.timestamp,
		branch: c.branch,
		shortId: c.id.slice(0, 8)
	}))
);

/** 当前可用的 PR */
export const openPullRequests = $derived(
	pullRequests.filter((pr) => pr.status === 'open')
);

// ========== 初始化 ==========

function initialize() {
	if (!browser) return;

	// 尝试从 LocalStorage 加载
	const saved = loadFromLocalStorage();
	if (!saved) {
		// 创建初始分支
		createInitialBranch();
	}
}

function createInitialBranch() {
	const initialCommit: Commit = {
		id: uuidv4(),
		message: 'Initial commit',
		author: currentAuthor,
		timestamp: Date.now(),
		nodes: [],
		edges: [],
		parentId: null,
		branch: 'main'
	};

	commits = [initialCommit];
	currentCommitId = initialCommit.id;

	const mainBranch: Branch = {
		name: 'main',
		commitId: initialCommit.id,
		isMain: true,
		createdAt: Date.now(),
		updatedAt: Date.now()
	};

	branches = [mainBranch];
	currentBranchName = 'main';

	saveToLocalStorage();
}

// ========== 提交操作 ==========

/**
 * 创建新提交
 * @param message 提交信息
 * @param nodes 节点快照
 * @param edges 边快照
 */
export function createCommit(message: string, nodes: MindNode[], edges: MindEdge[]): Commit {
	if (!currentCommitId && commits.length === 0) {
		throw new Error('No current commit. Please initialize first.');
	}

	const newCommit: Commit = {
		id: uuidv4(),
		message: message || 'Update',
		author: currentAuthor,
		timestamp: Date.now(),
		nodes: JSON.parse(JSON.stringify(nodes)), // 深拷贝
		edges: JSON.parse(JSON.stringify(edges)),
		parentId: currentCommitId,
		branch: currentBranchName
	};

	// 添加到提交历史
	commits = [...commits, newCommit];
	currentCommitId = newCommit.id;

	// 更新当前分支指针
	const branchIndex = branches.findIndex((b) => b.name === currentBranchName);
	if (branchIndex !== -1) {
		branches[branchIndex].commitId = newCommit.id;
		branches[branchIndex].updatedAt = Date.now();
		branches = [...branches]; // 触发响应式更新
	}

	saveToLocalStorage();

	return newCommit;
}

/**
 * 获取提交历史链（从指定提交回溯到根提交）
 */
export function getCommitHistory(commitId: string | null): Commit[] {
	if (!commitId) return [];

	const history: Commit[] = [];
	let current = commits.find((c) => c.id === commitId);

	while (current) {
		history.unshift(current);
		const parentId = current.parentId;
		current = parentId ? commits.find((c) => c.id === parentId) : undefined;
	}

	return history;
}

/**
 * 回滚到指定提交
 */
export function rollbackToCommit(commitId: string): { nodes: MindNode[]; edges: MindEdge[] } | null {
	const targetCommit = commits.find((c) => c.id === commitId);
	if (!targetCommit) {
		return null;
	}

	// 返回该提交的快照
	return {
		nodes: JSON.parse(JSON.stringify(targetCommit.nodes)),
		edges: JSON.parse(JSON.stringify(targetCommit.edges))
	};
}

// ========== 分支操作 ==========

/**
 * 创建新分支
 * @param name 分支名称
 * @param fromCommitId 起始提交 ID（可选，默认使用当前提交）
 */
export function createBranch(name: string, fromCommitId?: string): Branch | null {
	// 验证分支名
	if (branches.some((b) => b.name === name)) {
		console.error(`Branch "${name}" already exists`);
		return null;
	}

	const startCommitId = fromCommitId || currentCommitId;
	if (!startCommitId) {
		console.error('No commit to branch from');
		return null;
	}

	const newBranch: Branch = {
		name,
		commitId: startCommitId,
		isMain: false,
		createdAt: Date.now(),
		updatedAt: Date.now()
	};

	branches = [...branches, newBranch];
	saveToLocalStorage();

	return newBranch;
}

/**
 * 切换分支
 */
export function switchBranch(name: string): boolean {
	const branch = branches.find((b) => b.name === name);
	if (!branch) {
		console.error(`Branch "${name}" not found`);
		return false;
	}

	currentBranchName = name;
	currentCommitId = branch.commitId;

	saveToLocalStorage();

	return true;
}

/**
 * 删除分支
 */
export function deleteBranch(name: string): boolean {
	const branch = branches.find((b) => b.name === name);
	if (!branch) {
		return false;
	}

	// 保护主分支
	if (branch.isMain) {
		console.error('Cannot delete main branch');
		return false;
	}

	// 不能删除当前分支
	if (name === currentBranchName) {
		console.error('Cannot delete current branch');
		return false;
	}

	branches = branches.filter((b) => b.name !== name);
	saveToLocalStorage();

	return true;
}

/**
 * 获取分支的提交历史
 */
export function getBranchHistory(branchName: string): Commit[] {
	const branch = branches.find((b) => b.name === branchName);
	if (!branch) return [];

	return getCommitHistory(branch.commitId);
}

// ========== Pull Request 操作 ==========

/**
 * 创建 Pull Request
 */
export function createPullRequest(
	title: string,
	description: string,
	sourceBranch: string,
	targetBranch: string,
	baseCommitId?: string
): PullRequest | null {
	// 验证分支
	const source = branches.find((b) => b.name === sourceBranch);
	const target = branches.find((b) => b.name === targetBranch);

	if (!source || !target) {
		console.error('Invalid source or target branch');
		return null;
	}

	if (sourceBranch === targetBranch) {
		console.error('Source and target branch cannot be the same');
		return null;
	}

	const newPR: PullRequest = {
		id: uuidv4(),
		title,
		description,
		sourceBranch,
		targetBranch,
		author: currentAuthor,
		status: 'open',
		createdAt: Date.now(),
		updatedAt: Date.now(),
		comments: [],
		baseCommitId
	};

	pullRequests = [...pullRequests, newPR];
	saveToLocalStorage();

	return newPR;
}

/**
 * 合并 Pull Request
 */
export function mergePullRequest(prId: string): boolean {
	const pr = pullRequests.find((p) => p.id === prId);
	if (!pr || pr.status !== 'open') {
		return false;
	}

	// 获取源分支和目标分支的最新提交
	const sourceBranch = branches.find((b) => b.name === pr.sourceBranch);
	const targetBranch = branches.find((b) => b.name === pr.targetBranch);

	if (!sourceBranch || !targetBranch) {
		return false;
	}

	// 创建合并提交
	const sourceCommit = commits.find((c) => c.id === sourceBranch.commitId);
	const targetCommit = commits.find((c) => c.id === targetBranch.commitId);

	if (!sourceCommit || !targetCommit) {
		return false;
	}

	// 使用源分支的状态作为合并后的状态
	const mergeCommit: Commit = {
		id: uuidv4(),
		message: `Merge PR #${pr.id.slice(0, 6)}: ${pr.title}`,
		author: currentAuthor,
		timestamp: Date.now(),
		nodes: JSON.parse(JSON.stringify(sourceCommit.nodes)),
		edges: JSON.parse(JSON.stringify(sourceCommit.edges)),
		parentId: targetCommit.id, // 父提交是目标分支的提交
		branch: pr.targetBranch
	};

	commits = [...commits, mergeCommit];

	// 更新目标分支
	targetBranch.commitId = mergeCommit.id;
	targetBranch.updatedAt = Date.now();
	branches = [...branches];

	// 如果在目标分支上，切换到新提交
	if (currentBranchName === pr.targetBranch) {
		currentCommitId = mergeCommit.id;
	}

	// 更新 PR 状态
	pr.status = 'merged';
	pr.mergeCommitId = mergeCommit.id;
	pr.updatedAt = Date.now();
	pullRequests = [...pullRequests];

	saveToLocalStorage();

	return true;
}

/**
 * 关闭 Pull Request
 */
export function closePullRequest(prId: string): boolean {
	const prIndex = pullRequests.findIndex((p) => p.id === prId);
	if (prIndex === -1 || pullRequests[prIndex].status !== 'open') {
		return false;
	}

	pullRequests[prIndex].status = 'closed';
	pullRequests[prIndex].updatedAt = Date.now();
	pullRequests = [...pullRequests];

	saveToLocalStorage();

	return true;
}

// ========== 评论操作 ==========

/**
 * 添加评论到 PR
 */
export function addComment(
	prId: string,
	content: string,
	nodeId?: string,
	parentId?: string
): Comment | null {
	const pr = pullRequests.find((p) => p.id === prId);
	if (!pr) return null;

	const newComment: Comment = {
		id: uuidv4(),
		prId,
		author: currentAuthor,
		content,
		timestamp: Date.now(),
		nodeId,
		parentId
	};

	pr.comments = [...pr.comments, newComment];
	pr.updatedAt = Date.now();
	pullRequests = [...pullRequests];

	saveToLocalStorage();

	return newComment;
}

/**
 * 删除评论
 */
export function deleteComment(prId: string, commentId: string): boolean {
	const pr = pullRequests.find((p) => p.id === prId);
	if (!pr) return false;

	pr.comments = pr.comments.filter((c) => c.id !== commentId);
	pr.updatedAt = Date.now();
	pullRequests = [...pullRequests];

	saveToLocalStorage();

	return true;
}

/**
 * 获取 PR 的所有评论
 */
export function getComments(prId: string): Comment[] {
	const pr = pullRequests.find((p) => p.id === prId);
	return pr?.comments || [];
}

/**
 * 获取特定节点的评论
 */
export function getNodeComments(prId: string, nodeId: string): Comment[] {
	const pr = pullRequests.find((p) => p.id === prId);
	if (!pr) return [];

	return pr.comments.filter((c) => c.nodeId === nodeId);
}

// ========== 差异计算 ==========

/**
 * 比较两个提交的差异
 */
export function diffCommits(fromId: string, toId: string): VersionDiff | null {
	const fromCommit = commits.find((c) => c.id === fromId);
	const toCommit = commits.find((c) => c.id === toId);

	if (!fromCommit || !toCommit) {
		return null;
	}

	return {
		fromCommitId: fromId,
		toCommitId: toId,
		addedNodes: findAddedNodes(fromCommit.nodes, toCommit.nodes),
		removedNodes: findRemovedNodes(fromCommit.nodes, toCommit.nodes),
		modifiedNodes: findModifiedNodes(fromCommit.nodes, toCommit.nodes),
		addedEdges: findAddedEdges(fromCommit.edges, toCommit.edges),
		removedEdges: findRemovedEdges(fromCommit.edges, toCommit.edges),
		modifiedEdges: findModifiedEdges(fromCommit.edges, toCommit.edges)
	};
}

function findAddedNodes(oldNodes: MindNode[], newNodes: MindNode[]): MindNode[] {
	const oldIds = new Set(oldNodes.map((n) => n.id));
	return newNodes.filter((n) => !oldIds.has(n.id));
}

function findRemovedNodes(oldNodes: MindNode[], newNodes: MindNode[]): MindNode[] {
	const newIds = new Set(newNodes.map((n) => n.id));
	return oldNodes.filter((n) => !newIds.has(n.id));
}

function findModifiedNodes(oldNodes: MindNode[], newNodes: MindNode[]): NodeChange[] {
	const changes: NodeChange[] = [];

	for (const newNode of newNodes) {
		const oldNode = oldNodes.find((n) => n.id === newNode.id);
		if (!oldNode) continue;

		const fieldChanges = compareNodeData(oldNode.data, newNode.data);
		if (
			fieldChanges.length > 0 ||
			oldNode.position.x !== newNode.position.x ||
			oldNode.position.y !== newNode.position.y
		) {
			changes.push({
				type: 'modified',
				node: newNode,
				oldNode,
				fieldChanges
			});
		}
	}

	return changes;
}

function findAddedEdges(oldEdges: MindEdge[], newEdges: MindEdge[]): MindEdge[] {
	const oldIds = new Set(oldEdges.map((e) => e.id));
	return newEdges.filter((e) => !oldIds.has(e.id));
}

function findRemovedEdges(oldEdges: MindEdge[], newEdges: MindEdge[]): MindEdge[] {
	const newIds = new Set(newEdges.map((e) => e.id));
	return oldEdges.filter((e) => !newIds.has(e.id));
}

function findModifiedEdges(oldEdges: MindEdge[], newEdges: MindEdge[]): EdgeChange[] {
	const changes: EdgeChange[] = [];

	for (const newEdge of newEdges) {
		const oldEdge = oldEdges.find((e) => e.id === newEdge.id);
		if (!oldEdge) continue;

		if (oldEdge.source !== newEdge.source || oldEdge.target !== newEdge.target) {
			changes.push({
				type: 'modified',
				edge: newEdge,
				oldEdge
			});
		}
	}

	return changes;
}

/**
 * 比较节点数据差异
 */
function compareNodeData(oldData: Record<string, unknown>, newData: Record<string, unknown>): FieldChange[] {
	const changes: FieldChange[] = [];

	const allKeys = new Set([...Object.keys(oldData), ...Object.keys(newData)]);

	for (const key of allKeys) {
		const oldValue = oldData[key];
		const newValue = newData[key];

		if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
			changes.push({
				field: key,
				oldValue,
				newValue
			});
		}
	}

	return changes;
}

// ========== LocalStorage 持久化 ==========

function saveToLocalStorage() {
	if (!browser) return;

	try {
		const data = {
			commits,
			branches,
			currentBranchName,
			currentCommitId,
			pullRequests,
			currentAuthor,
			version: Date.now()
		};
		localStorage.setItem(STORAGE_KEY_VERSIONS, JSON.stringify(data));
	} catch (error) {
		console.error('Failed to save version data:', error);
	}
}

function loadFromLocalStorage(): boolean {
	if (!browser) return false;

	try {
		const saved = localStorage.getItem(STORAGE_KEY_VERSIONS);
		if (!saved) return false;

		const data = JSON.parse(saved);
		if (data.commits && Array.isArray(data.commits)) {
			commits = data.commits;
			branches = data.branches || [];
			currentBranchName = data.currentBranchName || 'main';
			currentCommitId = data.currentCommitId || null;
			pullRequests = data.pullRequests || [];
			currentAuthor = data.currentAuthor || 'Anonymous';

			return true;
		}
	} catch (error) {
		console.error('Failed to load version data:', error);
	}

	return false;
}

/**
 * 清除所有版本数据
 */
export function clearVersionData() {
	if (!browser) return;

	try {
		localStorage.removeItem(STORAGE_KEY_VERSIONS);
		commits = [];
		branches = [];
		currentBranchName = 'main';
		currentCommitId = null;
		pullRequests = [];
	} catch (error) {
		console.error('Failed to clear version data:', error);
	}
}

// ========== 初始化调用 ==========

initialize();
