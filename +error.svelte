<script lang="ts">
	import { page } from '$app/stores';
</script>

<svelte:head>
	<title>404 — Page not found · Notae</title>
</svelte:head>

<div class="flex min-h-screen flex-col items-center justify-center px-4 text-center">
	<p class="mb-2 font-mono text-sm font-medium tracking-widest text-ink-400 dark:text-ink-500 uppercase">
		Error {$page.status}
	</p>
	<h1 class="mb-4 font-display text-6xl font-bold text-ink-800 dark:text-cream-100 sm:text-8xl">
		{$page.status === 404 ? '404' : 'Oops'}
	</h1>
	<p class="mb-8 max-w-sm text-ink-500 dark:text-ink-400">
		{$page.status === 404
			? "This page doesn't exist. Maybe it never did."
			: $page.error?.message ?? 'Something went wrong.'}
	</p>
	<a
		href="/"
		class="rounded-xl bg-ink-800 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-ink-700 dark:bg-amber-500 dark:hover:bg-amber-400"
	>
		← Back to notes
	</a>

	<div class="absolute bottom-8 font-mono text-xs text-ink-300 dark:text-ink-700">
		notae / {$page.url.pathname}
	</div>
</div>
