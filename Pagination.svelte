<script lang="ts">
	import { createEventDispatcher } from 'svelte';

	export let page: number;
	export let totalPages: number;

	const dispatch = createEventDispatcher<{ change: number }>();

	$: pages = buildPages(page, totalPages);

	function buildPages(current: number, total: number): (number | '...')[] {
		if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

		const result: (number | '...')[] = [1];

		if (current > 3) result.push('...');
		for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) {
			result.push(i);
		}
		if (current < total - 2) result.push('...');
		result.push(total);

		return result;
	}
</script>

{#if totalPages > 1}
	<nav class="flex items-center justify-center gap-1" aria-label="Pagination">
		<button
			on:click={() => dispatch('change', page - 1)}
			disabled={page <= 1}
			class="rounded-xl p-2 text-ink-500 transition-colors hover:bg-ink-100 disabled:opacity-30 dark:text-ink-400 dark:hover:bg-ink-700"
			aria-label="Previous page"
		>
			<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<path d="M15 18l-6-6 6-6" stroke-linecap="round" stroke-linejoin="round" />
			</svg>
		</button>

		{#each pages as p (p === '...' ? `ellipsis-${Math.random()}` : p)}
			{#if p === '...'}
				<span class="px-2 text-sm text-ink-400">…</span>
			{:else}
				<button
					on:click={() => dispatch('change', p)}
					class="h-9 min-w-9 rounded-xl text-sm font-medium transition-colors"
					class:bg-ink-800={p === page}
					class:text-white={p === page}
					class:dark:bg-amber-500={p === page}
					class:text-ink-600={p !== page}
					class:hover:bg-ink-100={p !== page}
					class:dark:text-ink-400={p !== page}
					class:dark:hover:bg-ink-700={p !== page}
					aria-current={p === page ? 'page' : undefined}
				>
					{p}
				</button>
			{/if}
		{/each}

		<button
			on:click={() => dispatch('change', page + 1)}
			disabled={page >= totalPages}
			class="rounded-xl p-2 text-ink-500 transition-colors hover:bg-ink-100 disabled:opacity-30 dark:text-ink-400 dark:hover:bg-ink-700"
			aria-label="Next page"
		>
			<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
				<path d="M9 18l6-6-6-6" stroke-linecap="round" stroke-linejoin="round" />
			</svg>
		</button>
	</nav>
{/if}
