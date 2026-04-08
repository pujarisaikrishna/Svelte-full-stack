<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { get } from 'svelte/store';
	import type { Note, NoteFormData, SortConfig, SortField } from '$lib/types';
	import { fetchNotes, createNote, updateNote, deleteNote } from '$lib/api/notes';
	import {
		notes,
		loading,
		error,
		totalNotes,
		currentPage,
		searchQuery,
		sortConfig,
		sortedNotes
	} from '$lib/stores/notes';
	import { darkMode } from '$lib/stores/theme';
	import { toasts } from '$lib/stores/toasts';
	import { syncStore } from '$lib/stores/sync';

	import NoteCard from '$lib/components/NoteCard.svelte';
	import NoteForm from '$lib/components/NoteForm.svelte';
	import Modal from '$lib/components/Modal.svelte';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import SkeletonCard from '$lib/components/SkeletonCard.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import Pagination from '$lib/components/Pagination.svelte';
	import SyncIndicator from '$lib/components/SyncIndicator.svelte';

	const LIMIT = 20;

	// UI state
	let showCreateModal = false;
	let editingNote: Note | null = null;
	let deletingNote: Note | null = null;
	let confirmDeleteOpen = false;
	let deletingId: number | null = null;
	let savingNote = false;
	let deletingInProgress = false;

	// Soft-delete tracking: notes pending real deletion
	let softDeletedIds = new Set<number>();

	// Debounce
	let searchTimer: ReturnType<typeof setTimeout>;
	let rawSearch = '';

	// Derived
	$: totalPages = Math.ceil($totalNotes / LIMIT);
	$: hasSearch = $searchQuery.trim().length > 0;

	// Load notes on mount and whenever page/sort/search changes
	async function load(page = $currentPage) {
		loading.set(true);
		error.set(null);
		try {
			const result = await fetchNotes({
				page,
				limit: LIMIT,
				search: $searchQuery || undefined,
				sortBy: $sortConfig.field,
				order: $sortConfig.order
			});
			notes.set(result.notes);
			totalNotes.set(result.total);
			currentPage.set(page);
		} catch (e) {
			error.set(e instanceof Error ? e.message : 'Failed to load notes');
		} finally {
			loading.set(false);
		}
	}

	onMount(() => {
		load(1);

		// Keyboard shortcuts
		window.addEventListener('keydown', handleGlobalKeydown);

		// Online/offline handling
		window.addEventListener('online', handleOnline);
	});

	onDestroy(() => {
		window.removeEventListener('keydown', handleGlobalKeydown);
		window.removeEventListener('online', handleOnline);
		clearTimeout(searchTimer);
	});

	function handleOnline() {
		syncStore.flush();
	}

	function handleGlobalKeydown(e: KeyboardEvent) {
		const tag = (e.target as HTMLElement).tagName;
		const isEditing = tag === 'INPUT' || tag === 'TEXTAREA';

		if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
			e.preventDefault();
			showCreateModal = true;
		}

		if (e.key === 'Escape') {
			if (showCreateModal) showCreateModal = false;
			if (editingNote) editingNote = null;
			if (confirmDeleteOpen) confirmDeleteOpen = false;
		}

		if ((e.ctrlKey || e.metaKey) && e.key === 'k' && !isEditing) {
			e.preventDefault();
			document.getElementById('search-input')?.focus();
		}
	}

	function handleSearchInput(e: Event) {
		rawSearch = (e.target as HTMLInputElement).value;
		clearTimeout(searchTimer);
		searchTimer = setTimeout(() => {
			searchQuery.set(rawSearch);
			load(1);
		}, 350);
	}

	function handleSort(field: SortField) {
		sortConfig.update((s: SortConfig) => ({
			field,
			order: s.field === field && s.order === 'desc' ? 'asc' : 'desc'
		}));
		load(1);
	}

	async function handleCreate(e: CustomEvent<NoteFormData>) {
		savingNote = true;
		const data = e.detail;
		const tempId = -Date.now();
		const optimistic: Note = {
			id: tempId,
			...data,
			createdAt: new Date().toISOString()
		};

		// Optimistic add
		notes.update((ns) => [optimistic, ...ns]);
		totalNotes.update((t) => t + 1);
		showCreateModal = false;

		try {
			const created = await createNote(data);
			notes.update((ns) => ns.map((n) => (n.id === tempId ? created : n)));
			toasts.success('Note created!');
		} catch {
			// Rollback
			notes.update((ns) => ns.filter((n) => n.id !== tempId));
			totalNotes.update((t) => t - 1);
			toasts.error('Failed to create note. Saved offline.');
			syncStore.addPending({
				id: crypto.randomUUID(),
				type: 'create',
				note: optimistic,
				timestamp: Date.now()
			});
		} finally {
			savingNote = false;
		}
	}

	async function handleEdit(e: CustomEvent<NoteFormData>) {
		if (!editingNote) return;
		savingNote = true;
		const data = e.detail;
		const original = { ...editingNote };
		const updated: Note = { ...original, ...data };

		// Optimistic update
		notes.update((ns) => ns.map((n) => (n.id === original.id ? updated : n)));
		editingNote = null;

		try {
			const saved = await updateNote(original.id, data);
			notes.update((ns) => ns.map((n) => (n.id === saved.id ? saved : n)));
			toasts.success('Note updated!');
		} catch {
			notes.update((ns) => ns.map((n) => (n.id === original.id ? original : n)));
			toasts.error('Failed to update note. Saved offline.');
			syncStore.addPending({
				id: crypto.randomUUID(),
				type: 'update',
				note: updated,
				timestamp: Date.now()
			});
		} finally {
			savingNote = false;
		}
	}

	function openDelete(note: Note) {
		deletingNote = note;
		confirmDeleteOpen = true;
	}

	async function confirmDelete() {
		if (!deletingNote) return;
		const note = deletingNote;
		confirmDeleteOpen = false;
		deletingNote = null;
		deletingInProgress = true;
		deletingId = note.id;

		// Soft delete: remove optimistically, store for undo
		softDeletedIds.add(note.id);
		notes.update((ns) => ns.filter((n) => n.id !== note.id));
		totalNotes.update((t) => t - 1);

		// Show undo toast for 10s
		let realDeleteTimer: ReturnType<typeof setTimeout>;
		const toastId = toasts.undo(`"${note.title}" deleted`, () => {
			clearTimeout(realDeleteTimer);
			softDeletedIds.delete(note.id);
			notes.update((ns) => [note, ...ns]);
			totalNotes.update((t) => t + 1);
			deletingId = null;
		});

		realDeleteTimer = setTimeout(async () => {
			softDeletedIds.delete(note.id);
			try {
				await deleteNote(note.id);
			} catch {
				// If offline, queue it
				syncStore.addPending({
					id: crypto.randomUUID(),
					type: 'delete',
					note,
					timestamp: Date.now()
				});
			}
			deletingId = null;
			deletingInProgress = false;
			toasts.remove(toastId);
		}, 10000);
	}

	function handlePageChange(e: CustomEvent<number>) {
		load(e.detail);
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}

	function toggleDark() {
		darkMode.update((d) => !d);
	}

	$: sortLabel = {
		id: 'ID',
		title: 'Title',
		createdAt: 'Date'
	}[$sortConfig.field];
</script>

<div class="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
	<!-- Header -->
	<header class="mb-8 flex items-start justify-between gap-4">
		<div>
			<h1 class="font-display text-3xl font-bold tracking-tight text-ink-900 dark:text-cream-100 sm:text-4xl">
				Notae
			</h1>
			<p class="mt-1 text-sm text-ink-400 dark:text-ink-500">
				{$totalNotes} note{$totalNotes !== 1 ? 's' : ''}
			</p>
		</div>

		<div class="flex items-center gap-2">
			<SyncIndicator />

			<!-- Dark mode toggle -->
			<button
				on:click={toggleDark}
				class="rounded-xl p-2.5 text-ink-500 transition-colors hover:bg-ink-100 dark:text-ink-400 dark:hover:bg-ink-700"
				aria-label="Toggle dark mode"
				title="Toggle dark mode"
			>
				{#if $darkMode}
					<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<circle cx="12" cy="12" r="5" />
						<path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke-linecap="round" />
					</svg>
				{:else}
					<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
						<path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" stroke-linecap="round" stroke-linejoin="round" />
					</svg>
				{/if}
			</button>

			<!-- New note button -->
			<button
				on:click={() => (showCreateModal = true)}
				class="flex items-center gap-2 rounded-xl bg-ink-800 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-ink-700 dark:bg-amber-500 dark:hover:bg-amber-400"
				title="New note (Ctrl+N)"
			>
				<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
					<path d="M12 5v14M5 12h14" stroke-linecap="round" />
				</svg>
				<span class="hidden sm:inline">New note</span>
			</button>
		</div>
	</header>

	<!-- Toolbar: search + sort -->
	<div class="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
		<!-- Search -->
		<div class="relative flex-1">
			<svg
				class="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
			>
				<circle cx="11" cy="11" r="8" />
				<path d="m21 21-4.35-4.35" stroke-linecap="round" />
			</svg>
			<input
				id="search-input"
				type="search"
				value={rawSearch}
				on:input={handleSearchInput}
				placeholder="Search notes… (Ctrl+K)"
				class="w-full rounded-xl border border-ink-200 bg-white py-2.5 pl-10 pr-4 text-sm text-ink-800 outline-none placeholder:text-ink-400 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 dark:border-ink-700 dark:bg-ink-800 dark:text-cream-100 dark:placeholder:text-ink-500 dark:focus:border-amber-500"
			/>
		</div>

		<!-- Sort controls -->
		<div class="flex items-center gap-1 rounded-xl border border-ink-200 bg-white p-1 dark:border-ink-700 dark:bg-ink-800">
			{#each (['createdAt', 'title', 'id'] as SortField[]) as field}
				<button
					on:click={() => handleSort(field)}
					class="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors"
					class:bg-ink-800={$sortConfig.field === field}
					class:text-white={$sortConfig.field === field}
					class:dark:bg-amber-500={$sortConfig.field === field}
					class:text-ink-500={$sortConfig.field !== field}
					class:hover:bg-ink-50={$sortConfig.field !== field}
					class:dark:text-ink-400={$sortConfig.field !== field}
					class:dark:hover:bg-ink-700={$sortConfig.field !== field}
				>
					{{ createdAt: 'Date', title: 'Title', id: 'ID' }[field]}
					{#if $sortConfig.field === field}
						<svg class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
							{#if $sortConfig.order === 'asc'}
								<path d="M18 15l-6-6-6 6" stroke-linecap="round" stroke-linejoin="round" />
							{:else}
								<path d="M6 9l6 6 6-6" stroke-linecap="round" stroke-linejoin="round" />
							{/if}
						</svg>
					{/if}
				</button>
			{/each}
		</div>
	</div>

	<!-- Error state -->
	{#if $error}
		<div class="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
			⚠️ {$error}
			<button on:click={() => load(1)} class="ml-2 font-medium underline">Retry</button>
		</div>
	{/if}

	<!-- Notes grid -->
	{#if $loading}
		<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
			<SkeletonCard count={6} />
		</div>
	{:else if $sortedNotes.length === 0}
		<EmptyState type={hasSearch ? 'no-results' : 'no-notes'} />
	{:else}
		<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
			{#each $sortedNotes as note (note.id)}
				<div class="animate-slide-up">
					<NoteCard
						{note}
						deleting={deletingId === note.id}
						on:edit={(e) => (editingNote = e.detail)}
						on:delete={(e) => openDelete(e.detail)}
					/>
				</div>
			{/each}
		</div>

		<!-- Pagination -->
		{#if totalPages > 1}
			<div class="mt-10">
				<Pagination page={$currentPage} {totalPages} on:change={handlePageChange} />
			</div>
		{/if}
	{/if}
</div>

<!-- Footer -->
<footer class="border-t border-ink-100 py-6 text-center text-xs text-ink-400 dark:border-ink-800 dark:text-ink-600">
	Built with Svelte + TailwindCSS ·
	<a
		href="https://github.com/YOUR_USERNAME/notes-app"
		target="_blank"
		rel="noopener noreferrer"
		class="underline hover:text-ink-600 dark:hover:text-ink-400"
	>
		GitHub
	</a>
</footer>

<!-- Create Modal -->
<Modal open={showCreateModal} title="New note" on:close={() => (showCreateModal = false)}>
	<NoteForm
		loading={savingNote}
		on:submit={handleCreate}
		on:cancel={() => (showCreateModal = false)}
	/>
</Modal>

<!-- Edit Modal -->
<Modal open={!!editingNote} title="Edit note" on:close={() => (editingNote = null)}>
	{#if editingNote}
		<NoteForm
			note={editingNote}
			loading={savingNote}
			on:submit={handleEdit}
			on:cancel={() => (editingNote = null)}
		/>
	{/if}
</Modal>

<!-- Confirm Delete Modal -->
<ConfirmModal
	open={confirmDeleteOpen}
	title="Delete note"
	message={`Are you sure you want to delete "${deletingNote?.title}"? You'll have 10 seconds to undo this.`}
	confirmLabel="Delete"
	danger={true}
	loading={deletingInProgress}
	on:confirm={confirmDelete}
	on:cancel={() => {
		confirmDeleteOpen = false;
		deletingNote = null;
	}}
/>
