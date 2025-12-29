<script lang="ts">
	import type { VersionDiff, NodeChange, FieldChange } from '$lib/types';
	import { diffCommits } from '$lib/stores/version-store';
	import { formatDistanceToNow } from 'date-fns';
	import { zhCN } from 'date-fns/locale';

	let {
		fromCommitId,
		toCommitId,
		onclose
	}: {
		fromCommitId: string;
		toCommitId: string;
		onclose?: () => void;
	} = $props();

	let diffResult = diffCommits(fromCommitId, toCommitId);

	function formatTime(timestamp: number): string {
		return formatDistanceToNow(new Date(timestamp), {
			addSuffix: true,
			locale: zhCN
		});
	}

	function getFieldChangeIcon(change: FieldChange) {
		return `
			<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<path d="M12 5v14M5 12h14"/>
			</svg>
		`;
	}

	function renderFieldValue(value: unknown): string {
		if (value === null) return 'null';
		if (value === undefined) return 'undefined';
		if (typeof value === 'object') return JSON.stringify(value, null, 2);
		return String(value);
	}
</script>

{#if diffResult}
	<div class="diff-view">
		<div class="diff-header">
			<h3 class="diff-title">变更对比</h3>
			<button class="btn-close" onclick={onclose}>关闭</button>
		</div>

		<div class="diff-summary">
			<div class="summary-item added">
				<span class="summary-count">{diffResult.addedNodes.length}</span>
				<span class="summary-label">新增节点</span>
			</div>
			<div class="summary-item removed">
				<span class="summary-count">{diffResult.removedNodes.length}</span>
				<span class="summary-label">删除节点</span>
			</div>
			<div class="summary-item modified">
				<span class="summary-count">{diffResult.modifiedNodes.length}</span>
				<span class="summary-label">修改节点</span>
			</div>
			<div class="summary-item edge-added">
				<span class="summary-count">{diffResult.addedEdges.length}</span>
				<span class="summary-label">新增连线</span>
			</div>
			<div class="summary-item edge-removed">
				<span class="summary-count">{diffResult.removedEdges.length}</span>
				<span class="summary-label">删除连线</span>
			</div>
		</div>

		<div class="diff-content">
			<!-- 新增节点 -->
			{#if diffResult.addedNodes.length > 0}
				<section class="diff-section">
					<h4 class="section-title added">新增节点</h4>
					<div class="diff-list">
						{#each diffResult.addedNodes as node}
							<div class="diff-item added">
								<div class="item-header">
									<span class="item-id">{node.id.slice(0, 8)}</span>
									<span class="item-label">{node.data.label}</span>
								</div>
							</div>
						{/each}
					</div>
				</section>
			{/if}

			<!-- 删除节点 -->
			{#if diffResult.removedNodes.length > 0}
				<section class="diff-section">
					<h4 class="section-title removed">删除节点</h4>
					<div class="diff-list">
						{#each diffResult.removedNodes as node}
							<div class="diff-item removed">
								<div class="item-header">
									<span class="item-id">{node.id.slice(0, 8)}</span>
									<span class="item-label">{node.data.label}</span>
								</div>
							</div>
						{/each}
					</div>
				</section>
			{/if}

			<!-- 修改节点 -->
			{#if diffResult.modifiedNodes.length > 0}
				<section class="diff-section">
					<h4 class="section-title modified">修改节点</h4>
					<div class="diff-list">
						{#each diffResult.modifiedNodes as change}
							<div class="diff-item modified">
								<div class="item-header">
									<span class="item-id">{change.node.id.slice(0, 8)}</span>
									<span class="item-label">{change.node.data.label}</span>
								</div>

								<!-- 字段变更 -->
								{#if change.fieldChanges && change.fieldChanges.length > 0}
									<div class="field-changes">
										{#each change.fieldChanges as fieldChange}
											<div class="field-change">
												<span class="field-name">{fieldChange.field}</span>
												<div class="field-values">
													<div class="field-value old">
														<span class="value-label">旧值:</span>
														<span class="value-content">{renderFieldValue(fieldChange.oldValue)}</span>
													</div>
													<div class="field-value new">
														<span class="value-label">新值:</span>
														<span class="value-content">{renderFieldValue(fieldChange.newValue)}</span>
													</div>
												</div>
											</div>
										{/each}
									</div>
								{/if}
							</div>
						{/each}
					</div>
				</section>
			{/if}

			<!-- 位置变更 -->
			{#if diffResult.modifiedNodes.some(n => n.oldNode && (n.oldNode.position.x !== n.node.position.x || n.oldNode.position.y !== n.node.position.y))}
				<section class="diff-section">
					<h4 class="section-title modified">位置变更</h4>
					<div class="diff-list">
						{#each diffResult.modifiedNodes.filter(n => n.oldNode && (n.oldNode.position.x !== n.node.position.x || n.oldNode.position.y !== n.node.position.y)) as change}
							<div class="diff-item modified">
								<div class="item-header">
									<span class="item-id">{change.node.id.slice(0, 8)}</span>
									<span class="item-label">{change.node.data.label}</span>
								</div>
								<div class="position-change">
									<span class="position-old">
										({change.oldNode?.position.x.toFixed(0)}, {change.oldNode?.position.y.toFixed(0)})
									</span>
									→
									<span class="position-new">
										({change.node.position.x.toFixed(0)}, {change.node.position.y.toFixed(0)})
									</span>
								</div>
							</div>
						{/each}
					</div>
				</section>
			{/if}

			<!-- 新增连线 -->
			{#if diffResult.addedEdges.length > 0}
				<section class="diff-section">
					<h4 class="section-title added">新增连线</h4>
					<div class="diff-list">
						{#each diffResult.addedEdges as edge}
							<div class="diff-item added">
								<div class="edge-info">
									<span class="edge-source">{edge.source.slice(0, 8)}</span>
									<span class="edge-arrow">→</span>
									<span class="edge-target">{edge.target.slice(0, 8)}</span>
								</div>
							</div>
						{/each}
					</div>
				</section>
			{/if}

			<!-- 删除连线 -->
			{#if diffResult.removedEdges.length > 0}
				<section class="diff-section">
					<h4 class="section-title removed">删除连线</h4>
					<div class="diff-list">
						{#each diffResult.removedEdges as edge}
							<div class="diff-item removed">
								<div class="edge-info">
									<span class="edge-source">{edge.source.slice(0, 8)}</span>
									<span class="edge-arrow">→</span>
									<span class="edge-target">{edge.target.slice(0, 8)}</span>
								</div>
							</div>
						{/each}
					</div>
				</section>
			{/if}

			<!-- 空状态 -->
			{#if diffResult.addedNodes.length === 0 &&
				diffResult.removedNodes.length === 0 &&
				diffResult.modifiedNodes.length === 0 &&
				diffResult.addedEdges.length === 0 &&
				diffResult.removedEdges.length === 0}
				<div class="empty-state">
					<p>没有检测到任何变更</p>
				</div>
			{/if}
		</div>
	</div>
{:else}
	<div class="diff-view">
		<div class="empty-state">
			<p>无法加载差异信息</p>
		</div>
	</div>
{/if}

<style>
	.diff-view {
		display: flex;
		flex-direction: column;
		height: 100%;
		background: white;
	}

	.diff-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 1rem;
		border-bottom: 1px solid #e5e7eb;
	}

	.diff-title {
		margin: 0;
		font-size: 1.125rem;
		font-weight: 600;
	}

	.btn-close {
		padding: 0.5rem 1rem;
		background: white;
		border: 1px solid #d1d5db;
		border-radius: 0.375rem;
		font-size: 0.875rem;
		cursor: pointer;
		transition: background 0.15s;
	}

	.btn-close:hover {
		background: #f9fafb;
	}

	.diff-summary {
		display: flex;
		gap: 1rem;
		padding: 1rem;
		border-bottom: 1px solid #e5e7eb;
		flex-wrap: wrap;
	}

	.summary-item {
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 0.75rem 1rem;
		border-radius: 0.5rem;
		min-width: 80px;
	}

	.summary-item.added {
		background: #dcfce7;
	}

	.summary-item.removed {
		background: #fee2e2;
	}

	.summary-item.modified {
		background: #fef3c7;
	}

	.summary-item.edge-added {
		background: #dbeafe;
	}

	.summary-item.edge-removed {
		background: #f3e8ff;
	}

	.summary-count {
		font-size: 1.5rem;
		font-weight: 700;
		margin-bottom: 0.25rem;
	}

	.summary-item.added .summary-count {
		color: #166534;
	}

	.summary-item.removed .summary-count {
		color: #991b1b;
	}

	.summary-item.modified .summary-count {
		color: #92400e;
	}

	.summary-item.edge-added .summary-count {
		color: #1e40af;
	}

	.summary-item.edge-removed .summary-count {
		color: #6b21a8;
	}

	.summary-label {
		font-size: 0.75rem;
		color: #6b7280;
	}

	.diff-content {
		flex: 1;
		overflow-y: auto;
		padding: 1rem;
	}

	.diff-section {
		margin-bottom: 2rem;
	}

	.section-title {
		margin: 0 0 0.75rem 0;
		font-size: 0.875rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}

	.section-title.added {
		color: #166534;
	}

	.section-title.removed {
		color: #991b1b;
	}

	.section-title.modified {
		color: #92400e;
	}

	.diff-list {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.diff-item {
		padding: 0.75rem;
		border-radius: 0.5rem;
		border: 1px solid;
	}

	.diff-item.added {
		background: #f0fdf4;
		border-color: #86efac;
	}

	.diff-item.removed {
		background: #fef2f2;
		border-color: #fca5a5;
	}

	.diff-item.modified {
		background: #fffbeb;
		border-color: #fcd34d;
	}

	.item-header {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-bottom: 0.5rem;
	}

	.item-id {
		font-family: monospace;
		font-size: 0.75rem;
		color: #6b7280;
		background: rgba(0, 0, 0, 0.05);
		padding: 0.125rem 0.375rem;
		border-radius: 0.25rem;
	}

	.item-label {
		font-weight: 500;
		color: #111827;
	}

	.field-changes {
		margin-top: 0.75rem;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.field-change {
		padding: 0.5rem;
		background: rgba(0, 0, 0, 0.03);
		border-radius: 0.375rem;
	}

	.field-name {
		font-family: monospace;
		font-size: 0.75rem;
		font-weight: 600;
		color: #374151;
		display: block;
		margin-bottom: 0.25rem;
	}

	.field-values {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.field-value {
		display: flex;
		gap: 0.5rem;
		font-size: 0.75rem;
	}

	.value-label {
		color: #6b7280;
		flex-shrink: 0;
	}

	.value-content {
		font-family: monospace;
		color: #111827;
		word-break: break-all;
	}

	.field-value.old .value-content {
		color: #dc2626;
		text-decoration: line-through;
	}

	.field-value.new .value-content {
		color: #16a34a;
	}

	.position-change {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-family: monospace;
		font-size: 0.75rem;
		color: #6b7280;
	}

	.position-old {
		color: #dc2626;
	}

	.position-new {
		color: #16a34a;
	}

	.edge-info {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-family: monospace;
		font-size: 0.75rem;
	}

	.edge-source,
	.edge-target {
		color: #374151;
	}

	.edge-arrow {
		color: #9ca3af;
	}

	.empty-state {
		display: flex;
		align-items: center;
		justify-content: center;
		height: 100%;
		color: #9ca3af;
	}
</style>
