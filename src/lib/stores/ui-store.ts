// UI 相关状态
export let isToolbarVisible = $state(true);
export let isPanelOpen = $state(false);
export let activePanel = $state<'edit' | 'details' | null>(null);
export let theme = $state<'light' | 'dark'>('light');
