import type { MindNode, MindEdge } from './index';

/**
 * 版本提交对象
 * 类似 Git 的 commit，包含完整的节点和边快照
 */
export interface Commit {
	/** 提交 ID (UUID) */
	id: string;

	/** 提交信息 */
	message: string;

	/** 作者 */
	author: string;

	/** 提交时间戳 */
	timestamp: number;

	/** 节点快照 */
	nodes: MindNode[];

	/** 边快照 */
	edges: MindEdge[];

	/** 父提交 ID (指向直接前驱) */
	parentId: string | null;

	/** 所属分支名称 */
	branch: string;
}

/**
 * 分支对象
 * 轻量级分支，只是指向提交的指针
 */
export interface Branch {
	/** 分支名称 */
	name: string;

	/** 指向的提交 ID */
	commitId: string;

	/** 是否为主分支 (main/master) */
	isMain: boolean;

	/** 创建时间 */
	createdAt: number;

	/** 最后更新时间 */
	updatedAt: number;
}

/**
 * PR 状态
 */
export type PRStatus = 'open' | 'merged' | 'closed';

/**
 * Pull Request 对象
 */
export interface PullRequest {
	/** PR ID */
	id: string;

	/** PR 标题 */
	title: string;

	/** PR 描述 */
	description: string;

	/** 源分支名称 */
	sourceBranch: string;

	/** 目标分支名称 */
	targetBranch: string;

	/** 作者 */
	author: string;

	/** 状态 */
	status: PRStatus;

	/** 创建时间 */
	createdAt: number;

	/** 更新时间 */
	updatedAt: number;

	/** 关联的评论列表 */
	comments: Comment[];

	/** 基于的提交 ID (可选，用于指定对比基准) */
	baseCommitId?: string;

	/** 合并时的提交 ID (仅 merged 状态) */
	mergeCommitId?: string;
}

/**
 * 评论对象
 */
export interface Comment {
	/** 评论 ID */
	id: string;

	/** 关联的 PR ID */
	prId: string;

	/** 作者 */
	author: string;

	/** 评论内容 */
	content: string;

	/** 评论时间 */
	timestamp: number;

	/** 可选，关联的节点 ID (用于节点级别评论) */
	nodeId?: string;

	/** 父评论 ID (用于回复) */
	parentId?: string;
}

/**
 * 节点变更类型
 */
export type NodeChangeType = 'added' | 'removed' | 'modified';

/**
 * 节点字段变更
 */
export interface FieldChange {
	/** 字段名 */
	field: string;

	/** 旧值 */
	oldValue: unknown;

	/** 新值 */
	newValue: unknown;
}

/**
 * 节点变更详情
 */
export interface NodeChange {
	/** 变更类型 */
	type: NodeChangeType;

	/** 节点对象 */
	node: MindNode;

	/** 旧节点状态 (仅 modified 类型) */
	oldNode?: MindNode;

	/** 具体的字段变更列表 (仅 modified 类型) */
	fieldChanges?: FieldChange[];
}

/**
 * 边变更详情
 */
export interface EdgeChange {
	/** 变更类型 */
	type: NodeChangeType;

	/** 边对象 */
	edge: MindEdge;

	/** 旧边状态 (仅 modified 类型) */
	oldEdge?: MindEdge;
}

/**
 * 版本差异对象
 */
export interface VersionDiff {
	/** 基础提交 ID */
	fromCommitId: string;

	/** 目标提交 ID */
	toCommitId: string;

	/** 新增的节点 */
	addedNodes: MindNode[];

	/** 删除的节点 */
	removedNodes: MindNode[];

	/** 修改的节点 */
	modifiedNodes: NodeChange[];

	/** 新增的边 */
	addedEdges: MindEdge[];

	/** 删除的边 */
	removedEdges: MindEdge[];

	/** 修改的边 */
	modifiedEdges: EdgeChange[];
}

/**
 * 版本历史项
 * 用于 UI 显示的精简版本信息
 */
export interface CommitHistoryItem {
	id: string;
	message: string;
	author: string;
	timestamp: number;
	branch: string;
	shortId: string; // 短 ID (前 8 位)
}
