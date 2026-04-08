import { writable, derived } from 'svelte/store';
import type { Note, SortConfig } from '$lib/types';

export const notes = writable<Note[]>([]);
export const loading = writable(false);
export const error = writable<string | null>(null);
export const totalNotes = writable(0);
export const currentPage = writable(1);
export const searchQuery = writable('');
export const sortConfig = writable<SortConfig>({ field: 'createdAt', order: 'desc' });
export const pinnedIds = writable<Set<number>>(loadPinnedIds());

function loadPinnedIds(): Set<number> {
	try {
		const raw = localStorage.getItem('notes_pinned');
		return raw ? new Set(JSON.parse(raw) as number[]) : new Set();
	} catch {
		return new Set();
	}
}

pinnedIds.subscribe((ids) => {
	localStorage.setItem('notes_pinned', JSON.stringify([...ids]));
});

export function togglePin(id: number): void {
	pinnedIds.update((ids) => {
		const next = new Set(ids);
		if (next.has(id)) {
			next.delete(id);
		} else {
			next.add(id);
		}
		return next;
	});
}

export const sortedNotes = derived([notes, pinnedIds], ([$notes, $pinned]) => {
	const pinned = $notes.filter((n) => $pinned.has(n.id));
	const unpinned = $notes.filter((n) => !$pinned.has(n.id));
	return [...pinned, ...unpinned];
});
