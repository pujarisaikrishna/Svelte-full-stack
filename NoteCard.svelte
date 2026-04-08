<script lang="ts">
	import type { Note } from '$lib/types';
	import { pinnedIds, togglePin } from '$lib/stores/notes';
	import { createEventDispatcher } from 'svelte';

	export let note: Note;
	export let deleting = false;

	const dispatch = createEventDispatcher<{
		edit: Note;
		delete: Note;
	}>();

	$: isPinned = $pinnedIds.has(note.id);

	function formatDate(iso: string): string {
		return new Intl.DateTimeFormat('en-US', {
			month: 'short',
			day: 'numeric',
			year: 'numeric'
		}).format(new Date(iso));
	}
</script>

<article
	class="group relative flex flex-col rounded-2xl border border-ink-100 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-ink-700 dark:bg-ink-800"
	class:opacity-50={deleting}
	class:scale-95={deleting}
>
	<!-- Pin indicator -->
	{#if isPinned}
		<div
			class="absolute -top-1.5 left-4 h-3 w-3 rounded-full bg-amber-400 shadow-sm ring-2 ring-white dark:ring-ink-800"
		></div>
	{/if}

	<header class="mb-3 flex items-start justify-between gap-3">
		<h2
			class="font-display text-lg font-semibold leading-tight text-ink-800 line-clamp-2 dark:text-cream-100"
		>
			{note.title}
		</h2>
		<button
			on:click={() => togglePin(note.id)}
			title={isPinned ? 'Unpin note' : 'Pin note'}
			class="shrink-0 rounded-lg p-1.5 text-ink-300 transition-colors hover:bg-amber-50 hover:text-amber-500 dark:hover:bg-ink-700"
			aria-label={isPinned ? 'Unpin note' : 'Pin note'}
		>
			<svg
				class="h-4 w-4"
				class:fill-amber-400={isPinned}
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
			>
				<path
					d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
				/>
			</svg>
		</button>
	</header>

	<p class="mb-4 flex-1 text-sm leading-relaxed text-ink-500 line-clamp-3 dark:text-ink-300">
		{note.content}
	</p>

	<footer class="flex items-center justify-between">
		<time
			datetime={note.createdAt}
			class="font-mono text-xs text-ink-400 dark:text-ink-500"
		>
			{formatDate(note.createdAt)}
		</time>

		<div class="flex items-center gap-1">
			<button
				on:click={() => dispatch('edit', note)}
				class="rounded-lg px-3 py-1.5 text-xs font-medium text-ink-500 transition-colors hover:bg-ink-50 hover:text-ink-700 dark:text-ink-400 dark:hover:bg-ink-700 dark:hover:text-ink-200"
				aria-label="Edit note"
			>
				Edit
			</button>
			<button
				on:click={() => dispatch('delete', note)}
				class="rounded-lg px-3 py-1.5 text-xs font-medium text-ink-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-ink-500 dark:hover:bg-red-900/20 dark:hover:text-red-400"
				aria-label="Delete note"
			>
				Delete
			</button>
		</div>
	</footer>
</article>
