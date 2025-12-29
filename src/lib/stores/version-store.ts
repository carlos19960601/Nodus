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
import { writable, derived, get } from 'svelte/store';

// ========== LocalStorage Keys ==========
const STORAGE_KEY_VERSIONS = 'nodus-version-data';

// ========== 创建响应式 Store ==========
function createVersionStore() {
	// 核心状态
	const commits = writable<Commit[]>([]);
	const branches = writable<Branch[]>([]);
	const currentBranchName = writable<string>('main');
	const currentCommitId = writable<string | null>(null);
	const pullRequests = writable<PullRequest[]>([]);
	const currentAuthor = writable<string>('Anonymous');

	// 派生状态
	const currentBranch = derived(
		[branches, currentBranchName],
		([$branches, $currentBranchName]) =>
			$branches.find((b) => b.name === $currentBranchName) || null
	);

	const currentCommit = derived(
		[commits, currentCommitId],
		([$commits, $currentCommitId]) =>
			$commits.find((c) => c.id === $currentCommitId) || null
	);

	const commitHistory = derived(
		[commits, currentCommitId],
		([$commits, $currentCommitId]) => {
			const history = getCommitHistoryInternal($currentCommitId, $commits);
			return history.map((c) => ({
				id: c.id,
				message: c.message,
				author: c.author,
				timestamp: c.timestamp,
				branch: c.branch,
				shortId: c.id.slice(0, 8)
			}));
		}
	);

	const openPullRequests = derived(pullRequests, ($pullRequests) =>
		$pullRequests.filter((pr) => pr.status === 'open')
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
		const $currentAuthor = get(currentAuthor);

		const initialCommit: Commit = {
			id: uuidv4(),
			message: 'Initial commit',
			author: $currentAuthor,
			timestamp: Date.now(),
			nodes: [],
			edges: [],
			parentId: null,
			branch: 'main'
		};

		commits.set([initialCommit]);
		currentCommitId.set(initialCommit.id);

		const mainBranch: Branch = {
			name: 'main',
			commitId: initialCommit.id,
			isMain: true,
			createdAt: Date.now(),
			updatedAt: Date.now()
		};

		branches.set([mainBranch]);
		currentBranchName.set('main');

		saveToLocalStorage();
	}

	// ========== 提交操作 ==========
	function createCommit(message: string, nodes: MindNode[], edges: MindEdge[]): Commit {
		const $currentCommitId = get(currentCommitId);
		const $commits = get(commits);
		const $currentBranchName = get(currentBranchName);
		const $currentAuthor = get(currentAuthor);
		const $branches = get(branches);

		if (!$currentCommitId && $commits.length === 0) {
			throw new Error('No current commit. Please initialize first.');
		}

		const newCommit: Commit = {
			id: uuidv4(),
			message: message || 'Update',
			author: $currentAuthor,
			timestamp: Date.now(),
			nodes: JSON.parse(JSON.stringify(nodes)),
			edges: JSON.parse(JSON.stringify(edges)),
			parentId: $currentCommitId,
			branch: $currentBranchName
		};

		// 添加到提交历史
		commits.update((c) => [...c, newCommit]);
		currentCommitId.set(newCommit.id);

		// 更新当前分支指针
		const branchIndex = $branches.findIndex((b) => b.name === $currentBranchName);
		if (branchIndex !== -1) {
			branches.update((b) => {
				const newBranches = [...b];
				newBranches[branchIndex] = {
					...newBranches[branchIndex],
					commitId: newCommit.id,
					updatedAt: Date.now()
				};
				return newBranches;
			});
		}

		saveToLocalStorage();

		return newCommit;
	}

	function getCommitHistory(commitId: string | null): Commit[] {
		const $commits = get(commits);
		return getCommitHistoryInternal(commitId, $commits);
	}

	function getCommitHistoryInternal(commitId: string | null, commitsList: Commit[]): Commit[] {
		if (!commitId) return [];

		const history: Commit[] = [];
		let current = commitsList.find((c) => c.id === commitId);

		while (current) {
			history.unshift(current);
			const parentId = current.parentId;
			current = parentId ? commitsList.find((c) => c.id === parentId) : undefined;
		}

		return history;
	}

	function rollbackToCommit(commitId: string): { nodes: MindNode[]; edges: MindEdge[] } | null {
		const $commits = get(commits);
		const targetCommit = $commits.find((c) => c.id === commitId);
		if (!targetCommit) {
			return null;
		}

		return {
			nodes: JSON.parse(JSON.stringify(targetCommit.nodes)),
			edges: JSON.parse(JSON.stringify(targetCommit.edges))
		};
	}

	// ========== 分支操作 ==========
	function createBranch(name: string, fromCommitId?: string): Branch | null {
		const $branches = get(branches);
		const $currentCommitId = get(currentCommitId);

		// 验证分支名
		if ($branches.some((b) => b.name === name)) {
			console.error(`Branch "${name}" already exists`);
			return null;
		}

		const startCommitId = fromCommitId || $currentCommitId;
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

		branches.update((b) => [...b, newBranch]);
		saveToLocalStorage();

		return newBranch;
	}

	function switchBranch(name: string): boolean {
		const $branches = get(branches);
		const branch = $branches.find((b) => b.name === name);
		if (!branch) {
			console.error(`Branch "${name}" not found`);
			return false;
		}

		currentBranchName.set(name);
		currentCommitId.set(branch.commitId);

		saveToLocalStorage();

		return true;
	}

	function deleteBranch(name: string): boolean {
		const $branches = get(branches);
		const $currentBranchName = get(currentBranchName);

		const branch = $branches.find((b) => b.name === name);
		if (!branch) {
			return false;
		}

		// 保护主分支
		if (branch.isMain) {
			console.error('Cannot delete main branch');
			return false;
		}

		// 不能删除当前分支
		if (name === $currentBranchName) {
			console.error('Cannot delete current branch');
			return false;
		}

		branches.update((b) => b.filter((b) => b.name !== name));
		saveToLocalStorage();

		return true;
	}

	function getBranchHistory(branchName: string): Commit[] {
		const $branches = get(branches);
		const $commits = get(commits);

		const branch = $branches.find((b) => b.name === branchName);
		if (!branch) return [];

		return getCommitHistoryInternal(branch.commitId, $commits);
	}

	// ========== Pull Request 操作 ==========
	function createPullRequest(
		title: string,
		description: string,
		sourceBranch: string,
		targetBranch: string,
		baseCommitId?: string
	): PullRequest | null {
		const $branches = get(branches);
		const $currentAuthor = get(currentAuthor);

		// 验证分支
		const source = $branches.find((b) => b.name === sourceBranch);
		const target = $branches.find((b) => b.name === targetBranch);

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
			author: $currentAuthor,
			status: 'open',
			createdAt: Date.now(),
			updatedAt: Date.now(),
			comments: [],
			baseCommitId
		};

		pullRequests.update((pr) => [...pr, newPR]);
		saveToLocalStorage();

		return newPR;
	}

	function mergePullRequest(prId: string): boolean {
		const $pullRequests = get(pullRequests);
		const $branches = get(branches);
		const $commits = get(commits);
		const $currentBranchName = get(currentBranchName);
		const $currentAuthor = get(currentAuthor);

		const prIndex = $pullRequests.findIndex((p) => p.id === prId);
		const pr = $pullRequests[prIndex];
		if (!pr || pr.status !== 'open') {
			return false;
		}

		// 获取源分支和目标分支的最新提交
		const sourceBranch = $branches.find((b) => b.name === pr.sourceBranch);
		const targetBranch = $branches.find((b) => b.name === pr.targetBranch);

		if (!sourceBranch || !targetBranch) {
			return false;
		}

		// 创建合并提交
		const sourceCommit = $commits.find((c) => c.id === sourceBranch.commitId);
		const targetCommit = $commits.find((c) => c.id === targetBranch.commitId);

		if (!sourceCommit || !targetCommit) {
			return false;
		}

		// 使用源分支的状态作为合并后的状态
		const mergeCommit: Commit = {
			id: uuidv4(),
			message: `Merge PR #${pr.id.slice(0, 6)}: ${pr.title}`,
			author: $currentAuthor,
			timestamp: Date.now(),
			nodes: JSON.parse(JSON.stringify(sourceCommit.nodes)),
			edges: JSON.parse(JSON.stringify(sourceCommit.edges)),
			parentId: targetCommit.id,
			branch: pr.targetBranch
		};

		commits.update((c) => [...c, mergeCommit]);

		// 更新目标分支
		branches.update((b) => {
			const newBranches = [...b];
			const targetIndex = newBranches.findIndex((br) => br.name === pr.targetBranch);
			if (targetIndex !== -1) {
				newBranches[targetIndex] = {
					...newBranches[targetIndex],
					commitId: mergeCommit.id,
					updatedAt: Date.now()
				};
			}
			return newBranches;
		});

		// 如果在目标分支上，切换到新提交
		if ($currentBranchName === pr.targetBranch) {
			currentCommitId.set(mergeCommit.id);
		}

		// 更新 PR 状态
		pullRequests.update((pr) => {
			const newPRs = [...pr];
			const prIdx = newPRs.findIndex((p) => p.id === prId);
			if (prIdx !== -1) {
				newPRs[prIdx] = {
					...newPRs[prIdx],
					status: 'merged' as const,
					mergeCommitId: mergeCommit.id,
					updatedAt: Date.now()
				};
			}
			return newPRs;
		});

		saveToLocalStorage();

		return true;
	}

	function closePullRequest(prId: string): boolean {
		const $pullRequests = get(pullRequests);
		const prIndex = $pullRequests.findIndex((p) => p.id === prId);
		if (prIndex === -1 || $pullRequests[prIndex].status !== 'open') {
			return false;
		}

		pullRequests.update((pr) => {
			const newPRs = [...pr];
			newPRs[prIndex] = {
				...newPRs[prIndex],
				status: 'closed' as const,
				updatedAt: Date.now()
			};
			return newPRs;
		});

		saveToLocalStorage();

		return true;
	}

	// ========== 评论操作 ==========
	function addComment(
		prId: string,
		content: string,
		nodeId?: string,
		parentId?: string
	): Comment | null {
		const $pullRequests = get(pullRequests);
		const $currentAuthor = get(currentAuthor);

		const prIndex = $pullRequests.findIndex((p) => p.id === prId);
		if (prIndex === -1) return null;

		const newComment: Comment = {
			id: uuidv4(),
			prId,
			author: $currentAuthor,
			content,
			timestamp: Date.now(),
			nodeId,
			parentId
		};

		pullRequests.update((pr) => {
			const newPRs = [...pr];
			newPRs[prIndex] = {
				...newPRs[prIndex],
				comments: [...newPRs[prIndex].comments, newComment],
				updatedAt: Date.now()
			};
			return newPRs;
		});

		saveToLocalStorage();

		return newComment;
	}

	function deleteComment(prId: string, commentId: string): boolean {
		const $pullRequests = get(pullRequests);
		const prIndex = $pullRequests.findIndex((p) => p.id === prId);
		if (prIndex === -1) return false;

		pullRequests.update((pr) => {
			const newPRs = [...pr];
			newPRs[prIndex] = {
				...newPRs[prIndex],
				comments: newPRs[prIndex].comments.filter((c) => c.id !== commentId),
				updatedAt: Date.now()
			};
			return newPRs;
		});

		saveToLocalStorage();

		return true;
	}

	function getComments(prId: string): Comment[] {
		const $pullRequests = get(pullRequests);
		const pr = $pullRequests.find((p) => p.id === prId);
		return pr?.comments || [];
	}

	function getNodeComments(prId: string, nodeId: string): Comment[] {
		const $pullRequests = get(pullRequests);
		const pr = $pullRequests.find((p) => p.id === prId);
		if (!pr) return [];

		return pr.comments.filter((c) => c.nodeId === nodeId);
	}

	// ========== 差异计算 ==========
	function diffCommits(fromId: string, toId: string): VersionDiff | null {
		const $commits = get(commits);
		const fromCommit = $commits.find((c) => c.id === fromId);
		const toCommit = $commits.find((c) => c.id === toId);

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

	// ========== LocalStorage 持久化 ==========
	function saveToLocalStorage() {
		if (!browser) return;

		try {
			const $commits = get(commits);
			const $branches = get(branches);
			const $currentBranchName = get(currentBranchName);
			const $currentCommitId = get(currentCommitId);
			const $pullRequests = get(pullRequests);
			const $currentAuthor = get(currentAuthor);

			const data = {
				commits: $commits,
				branches: $branches,
				currentBranchName: $currentBranchName,
				currentCommitId: $currentCommitId,
				pullRequests: $pullRequests,
				currentAuthor: $currentAuthor,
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
				commits.set(data.commits);
				branches.set(data.branches || []);
				currentBranchName.set(data.currentBranchName || 'main');
				currentCommitId.set(data.currentCommitId || null);
				pullRequests.set(data.pullRequests || []);
				currentAuthor.set(data.currentAuthor || 'Anonymous');

				return true;
			}
		} catch (error) {
			console.error('Failed to load version data:', error);
		}

		return false;
	}

	function clearVersionData() {
		if (!browser) return;

		try {
			localStorage.removeItem(STORAGE_KEY_VERSIONS);
			commits.set([]);
			branches.set([]);
			currentBranchName.set('main');
			currentCommitId.set(null);
			pullRequests.set([]);
		} catch (error) {
			console.error('Failed to clear version data:', error);
		}
	}

	return {
		// 状态
		commits,
		branches,
		currentBranchName,
		currentCommitId,
		pullRequests,
		currentAuthor,

		// 派生状态
		currentBranch,
		currentCommit,
		commitHistory,
		openPullRequests,

		// 函数
		createCommit,
		getCommitHistory,
		rollbackToCommit,
		createBranch,
		switchBranch,
		deleteBranch,
		getBranchHistory,
		createPullRequest,
		mergePullRequest,
		closePullRequest,
		addComment,
		deleteComment,
		getComments,
		getNodeComments,
		diffCommits,
		clearVersionData,

		// 初始化
		initialize
	};
}

// 辅助函数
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

// 导出单例
export const versionStore = createVersionStore();
versionStore.initialize();

// 向后兼容：导出各个状态和方法
export const branches = versionStore.branches;
export const pullRequests = versionStore.pullRequests;
export const currentBranch = versionStore.currentBranch;
export const currentCommit = versionStore.currentCommit;
export const commitHistory = versionStore.commitHistory;
export const openPullRequests = versionStore.openPullRequests;

export const createCommit = versionStore.createCommit;
export const getCommitHistory = versionStore.getCommitHistory;
export const rollbackToCommit = versionStore.rollbackToCommit;
export const createBranch = versionStore.createBranch;
export const switchBranch = versionStore.switchBranch;
export const deleteBranch = versionStore.deleteBranch;
export const getBranchHistory = versionStore.getBranchHistory;
export const createPullRequest = versionStore.createPullRequest;
export const mergePullRequest = versionStore.mergePullRequest;
export const closePullRequest = versionStore.closePullRequest;
export const addComment = versionStore.addComment;
export const deleteComment = versionStore.deleteComment;
export const getComments = versionStore.getComments;
export const getNodeComments = versionStore.getNodeComments;
export const diffCommits = versionStore.diffCommits;
export const clearVersionData = versionStore.clearVersionData;
