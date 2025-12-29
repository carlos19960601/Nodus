<script lang="ts">
	import { X, Keyboard, MousePointer2, GitBranch, GitPullRequest } from '@lucide/svelte';

	let {
		show = true,
		onclose
	}: {
		show?: boolean;
		onclose?: () => void;
	} = $props();

	const shortcuts = [
		{ key: 'Enter', description: '创建同级节点', icon: '↵' },
		{ key: 'Tab', description: '创建子节点', icon: '⇥' },
		{ key: 'Delete/Backspace', description: '删除选中节点', icon: '⌫' },
		{ key: '双击节点', description: '编辑节点文本', icon: '✎' },
		{ key: '拖拽连接点', description: '连接节点', icon: '⊕' },
		{ key: 'Ctrl+Z', description: '撤销操作', icon: '↶' },
		{ key: 'Ctrl+Shift+Z', description: '重做操作', icon: '↷' }
	];

	const features = [
		{ title: '版本控制', description: '使用提交功能保存思维导图的快照', icon: GitBranch },
		{ title: '协作功能', description: '创建 Pull Request 进行知识协作', icon: GitPullRequest },
		{ title: '无限画布', description: '在无限画布上自由拖拽和缩放', icon: MousePointer2 }
	];
</script>

{#if show}
	<div class="guide-overlay" onclick={(e) => e.currentTarget === e.target && onclose?.()}>
		<div class="guide-panel">
			<div class="guide-header">
				<h2>
					<Keyboard size={20} />
					欢迎使用 Nodus
				</h2>
				<button class="close-btn" onclick={onclose}>
					<X size={20} />
				</button>
			</div>

			<div class="guide-content">
				<section class="guide-section">
					<h3>快捷键操作</h3>
					<div class="shortcuts-grid">
						{#each shortcuts as shortcut}
							<div class="shortcut-item">
								<div class="shortcut-key">{shortcut.icon}</div>
								<div class="shortcut-desc">
									<div class="shortcut-title">{shortcut.key}</div>
									<div class="shortcut-detail">{shortcut.description}</div>
								</div>
							</div>
						{/each}
					</div>
				</section>

				<section class="guide-section">
					<h3>核心功能</h3>
					<div class="features-list">
						{#each features as feature}
							<div class="feature-item">
								<svelte:component this={feature.icon} size={20} />
								<div>
									<div class="feature-title">{feature.title}</div>
									<div class="feature-desc">{feature.description}</div>
								</div>
							</div>
						{/each}
					</div>
				</section>

				<section class="guide-section tips">
					<h3>使用提示</h3>
					<ul class="tips-list">
						<li>点击节点选中，拖拽节点移动位置</li>
						<li>双击节点可以编辑文本内容</li>
						<li>从节点底部拖拽连接点到另一个节点即可建立连线</li>
						<li>使用工具栏的功能按钮进行版本控制操作</li>
						<li>所有更改会自动保存到浏览器本地存储</li>
					</ul>
				</section>

				<button class="start-btn" onclick={onclose}>
					开始使用
				</button>
			</div>
		</div>
	</div>
{/if}

<style>
	.guide-overlay {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.6);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 1000;
		padding: 20px;
		animation: fadeIn 200ms ease;
	}

	@keyframes fadeIn {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	.guide-panel {
		background: #ffffff;
		border-radius: 16px;
		max-width: 600px;
		width: 100%;
		max-height: 80vh;
		overflow-y: auto;
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
		animation: slideUp 300ms ease;
	}

	@keyframes slideUp {
		from {
			opacity: 0;
			transform: translateY(20px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.guide-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 24px;
		border-bottom: 1px solid #e2e8f0;
	}

	.guide-header h2 {
		margin: 0;
		display: flex;
		align-items: center;
		gap: 12px;
		font-size: 20px;
		font-weight: 600;
		color: #1e293b;
	}

	.close-btn {
		padding: 8px;
		background: transparent;
		border: none;
		cursor: pointer;
		color: #64748b;
		border-radius: 8px;
		transition: all 150ms ease;
	}

	.close-btn:hover {
		background: #f1f5f9;
		color: #1e293b;
	}

	.guide-content {
		padding: 24px;
	}

	.guide-section {
		margin-bottom: 24px;
	}

	.guide-section:last-child {
		margin-bottom: 0;
	}

	.guide-section h3 {
		margin: 0 0 16px 0;
		font-size: 16px;
		font-weight: 600;
		color: #334155;
	}

	.shortcuts-grid {
		display: grid;
		gap: 12px;
	}

	.shortcut-item {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 12px;
		background: #f8fafc;
		border-radius: 8px;
		transition: all 150ms ease;
	}

	.shortcut-item:hover {
		background: #f1f5f9;
		transform: translateX(4px);
	}

	.shortcut-key {
		width: 40px;
		height: 40px;
		display: flex;
		align-items: center;
		justify-content: center;
		background: #ffffff;
		border: 2px solid #e2e8f0;
		border-radius: 8px;
		font-size: 20px;
		font-weight: 600;
		color: #3b82f6;
		flex-shrink: 0;
	}

	.shortcut-desc {
		flex: 1;
	}

	.shortcut-title {
		font-weight: 600;
		color: #1e293b;
		font-size: 14px;
	}

	.shortcut-detail {
		color: #64748b;
		font-size: 13px;
		margin-top: 2px;
	}

	.features-list {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.feature-item {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 12px;
		background: #f8fafc;
		border-radius: 8px;
		color: #3b82f6;
	}

	.feature-title {
		font-weight: 600;
		color: #1e293b;
		font-size: 14px;
	}

	.feature-desc {
		color: #64748b;
		font-size: 13px;
		margin-top: 2px;
	}

	.tips {
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		padding: 16px;
		border-radius: 12px;
		color: #ffffff;
	}

	.tips h3 {
		color: #ffffff;
		margin: 0 0 12px 0;
	}

	.tips-list {
		margin: 0;
		padding-left: 20px;
	}

	.tips-list li {
		margin-bottom: 8px;
		line-height: 1.5;
	}

	.tips-list li:last-child {
		margin-bottom: 0;
	}

	.start-btn {
		width: 100%;
		padding: 14px;
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: #ffffff;
		border: none;
		border-radius: 12px;
		font-size: 16px;
		font-weight: 600;
		cursor: pointer;
		transition: all 150ms ease;
		margin-top: 8px;
	}

	.start-btn:hover {
		transform: translateY(-2px);
		box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
	}

	/* 滚动条样式 */
	.guide-panel::-webkit-scrollbar {
		width: 8px;
	}

	.guide-panel::-webkit-scrollbar-track {
		background: #f1f5f9;
		border-radius: 4px;
	}

	.guide-panel::-webkit-scrollbar-thumb {
		background: #cbd5e1;
		border-radius: 4px;
	}

	.guide-panel::-webkit-scrollbar-thumb:hover {
		background: #94a3b8;
	}
</style>
