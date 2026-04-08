<script lang="ts">
	import type { Note, NoteFormData } from '$lib/types';
	import { createEventDispatcher } from 'svelte';

	export let note: Note | null = null;
	export let loading = false;

	const dispatch = createEventDispatcher<{
		submit: NoteFormData;
		cancel: void;
	}>();

	let title = note?.title ?? '';
	let content = note?.content ?? '';
	let titleError = '';
	let contentError = '';

	const MAX_TITLE = 100;
	const MAX_CONTENT = 2000;

	function validate(): boolean {
		titleError = '';
		contentError = '';

		if (!title.trim()) {
			titleError = 'Title is required';
		} else if (title.length > MAX_TITLE) {
			titleError = `Title must be ${MAX_TITLE} characters or fewer`;
		}

		if (!content.trim()) {
			contentError = 'Content is required';
		} else if (content.length > MAX_CONTENT) {
			contentError = `Content must be ${MAX_CONTENT} characters or fewer`;
		}

		return !titleError && !contentError;
	}

	function handleSubmit() {
		if (!validate()) return;
		dispatch('submit', { title: title.trim(), content: content.trim() });
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') dispatch('cancel');
		if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') handleSubmit();
	}
</script>

<svelte:window on:keydown={handleKeydown} />

<form
	on:submit|preventDefault={handleSubmit}
	class="flex flex-col gap-4"
	novalidate
>
	<div>
		<label
			for="note-title"
			class="mb-1.5 block text-sm font-medium text-ink-600 dark:text-ink-300"
		>
			Title
			<span class="ml-1 text-xs font-normal text-ink-400">{title.length}/{MAX_TITLE}</span>
		</label>
		<input
			id="note-title"
			type="text"
			bind:value={title}
			maxlength={MAX_TITLE}
			placeholder="Note title..."
			class="w-full rounded-xl border px-4 py-2.5 text-sm text-ink-800 outline-none transition-all placeholder:text-ink-300 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 dark:border-ink-600 dark:bg-ink-700 dark:text-cream-100 dark:placeholder:text-ink-500 dark:focus:border-amber-500"
			class:border-red-400={titleError}
			class:border-ink-200={!titleError}
			autofocus
			disabled={loading}
		/>
		{#if titleError}
			<p class="mt-1 text-xs text-red-500">{titleError}</p>
		{/if}
	</div>

	<div>
		<label
			for="note-content"
			class="mb-1.5 block text-sm font-medium text-ink-600 dark:text-ink-300"
		>
			Content
			<span class="ml-1 text-xs font-normal text-ink-400">{content.length}/{MAX_CONTENT}</span>
		</label>
		<textarea
			id="note-content"
			bind:value={content}
			maxlength={MAX_CONTENT}
			rows={5}
			placeholder="Write your note..."
			class="w-full resize-y rounded-xl border px-4 py-2.5 text-sm leading-relaxed text-ink-800 outline-none transition-all placeholder:text-ink-300 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 dark:border-ink-600 dark:bg-ink-700 dark:text-cream-100 dark:placeholder:text-ink-500 dark:focus:border-amber-500"
			class:border-red-400={contentError}
			class:border-ink-200={!contentError}
			disabled={loading}
		></textarea>
		{#if contentError}
			<p class="mt-1 text-xs text-red-500">{contentError}</p>
		{/if}
	</div>

	<div class="flex items-center justify-end gap-2 pt-1">
		<p class="mr-auto text-xs text-ink-400">
			<kbd class="rounded bg-ink-100 px-1 py-0.5 font-mono text-[10px] dark:bg-ink-700">⌘↵</kbd>
			to save
		</p>
		<button
			type="button"
			on:click={() => dispatch('cancel')}
			class="rounded-xl px-4 py-2 text-sm font-medium text-ink-500 transition-colors hover:bg-ink-100 dark:text-ink-400 dark:hover:bg-ink-700"
			disabled={loading}
		>
			Cancel
		</button>
		<button
			type="submit"
			class="flex items-center gap-2 rounded-xl bg-ink-800 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-ink-700 disabled:opacity-60 dark:bg-amber-500 dark:hover:bg-amber-400"
			disabled={loading}
		>
			{#if loading}
				<svg class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
					<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
					<path
						class="opacity-75"
						fill="currentColor"
						d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
					/>
				</svg>
			{/if}
			{note ? 'Save changes' : 'Create note'}
		</button>
	</div>
</form>
