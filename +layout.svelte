<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { darkMode } from '$lib/stores/theme';
	import ToastContainer from '$lib/components/ToastContainer.svelte';

	onMount(() => {
		// Apply dark class on mount based on store
		if ($darkMode) {
			document.documentElement.classList.add('dark');
		} else {
			document.documentElement.classList.remove('dark');
		}
	});
</script>

<svelte:head>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=DM+Sans:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<div class="min-h-screen bg-cream-50 font-body text-ink-800 transition-colors duration-200 dark:bg-ink-900 dark:text-cream-100">
	<slot />
	<ToastContainer />
</div>
