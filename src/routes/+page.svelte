<script lang="ts">
	import MindFlow from '$lib/components/canvas/mind-flow.svelte';
</script>

<div class="page">
	<MindFlow />
</div>

<style>
	.page {
		width: 100%;
		height: 100vh;
		margin: 0;
		padding: 0;
		overflow: hidden;
	}

	:global(body) {
		margin: 0;
		padding: 0;
	}
</style>
