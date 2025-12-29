<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import * as Dialog from '$lib/components/ui/dialog';
	import { Textarea } from '$lib/components/ui/textarea';
	import { Label } from '$lib/components/ui/label';

	let {
		open = false,
		oncommit,
		ontoggle
	}: {
		open: boolean;
		oncommit?: (event: { message: string }) => void;
		ontoggle?: (event: { open: boolean }) => void;
	} = $props();

	let message = $state('');

	function handleCommit() {
		if (message.trim() && oncommit) {
			oncommit({ message: message.trim() });
			message = '';
		}
	}

	function handleOpenChange(value: boolean) {
		if (!value) {
			message = '';
		}
		ontoggle?.({ open: value });
	}
</script>

<Dialog.Root open={open} onOpenChange={handleOpenChange}>
	<Dialog.Content class="sm:max-w-md">
		<Dialog.Header>
			<Dialog.Title>创建提交</Dialog.Title>
			<Dialog.Description>
				输入提交信息来记录当前的思维导图状态。
			</Dialog.Description>
		</Dialog.Header>

		<div class="grid gap-4 py-4">
			<div class="grid gap-2">
				<Label for="message">提交信息</Label>
				<Textarea
					id="message"
					bind:value={message}
					placeholder="描述你的更改..."
					rows={4}
					autofocus
					onkeydown={(e) => {
						if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
							e.preventDefault();
							handleCommit();
						}
					}}
				/>
				<p class="text-xs text-muted-foreground">
					按 Cmd+Enter 或 Ctrl+Enter 快速提交
				</p>
			</div>
		</div>

		<Dialog.Footer>
			<Button variant="outline" onclick={() => handleOpenChange(false)}>取消</Button>
			<Button onclick={handleCommit} disabled={!message.trim()}>提交</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
