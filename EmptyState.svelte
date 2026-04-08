<script lang="ts">
	export let type: 'no-notes' | 'no-results' = 'no-notes';
</script>

<div class="flex flex-col items-center justify-center py-20 text-center">
	{#if type === 'no-notes'}
		<div class="mb-4 text-5xl">📓</div>
		<h3 class="mb-1 font-display text-xl font-semibold text-ink-700 dark:text-ink-300">
			No notes yet
		</h3>
		<p class="max-w-xs text-sm text-ink-400 dark:text-ink-500">
			Create your first note using the button above, or press
			<kbd class="rounded bg-ink-100 px-1 py-0.5 font-mono text-xs dark:bg-ink-700">Ctrl+N</kbd>.
		</p>
	{:else}
		<div class="mb-4 text-5xl">🔍</div>
		<h3 class="mb-1 font-display text-xl font-semibold text-ink-700 dark:text-ink-300">
			No results found
		</h3>
		<p class="max-w-xs text-sm text-ink-400 dark:text-ink-500">
			Try a different search term or clear the search to see all notes.
		</p>
	{/if}
</div>
