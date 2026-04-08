import { writable, get } from 'svelte/store';
import type { PendingOperation, SyncStatus } from '$lib/types';
import { createNote, updateNote, deleteNote } from '$lib/api/notes';

const STORAGE_KEY = 'notes_pending_ops';

function loadPending(): PendingOperation[] {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		return raw ? (JSON.parse(raw) as PendingOperation[]) : [];
	} catch {
		return [];
	}
}

function savePending(ops: PendingOperation[]): void {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(ops));
}

function createSyncStore() {
	const pending = writable<PendingOperation[]>(loadPending());
	const status = writable<SyncStatus>({
		online: typeof navigator !== 'undefined' ? navigator.onLine : true,
		syncing: false,
		pendingCount: 0,
		lastSynced: null
	});

	pending.subscribe((ops) => {
		savePending(ops);
		status.update((s) => ({ ...s, pendingCount: ops.length }));
	});

	async function flush(): Promise<void> {
		const ops = get(pending);
		if (ops.length === 0) return;

		status.update((s) => ({ ...s, syncing: true }));

		const remaining: PendingOperation[] = [];

		for (const op of ops) {
			try {
				if (op.type === 'create') {
					await createNote({ title: op.note.title, content: op.note.content });
				} else if (op.type === 'update') {
					await updateNote(op.note.id, { title: op.note.title, content: op.note.content });
				} else if (op.type === 'delete') {
					await deleteNote(op.note.id);
				}
			} catch {
				remaining.push(op);
			}
		}

		pending.set(remaining);
		status.update((s) => ({ ...s, syncing: false, lastSynced: new Date() }));
	}

	function addPending(op: PendingOperation): void {
		pending.update((ops) => [...ops, op]);
	}

	function removePending(id: string): void {
		pending.update((ops) => ops.filter((op) => op.id !== id));
	}

	if (typeof window !== 'undefined') {
		window.addEventListener('online', () => {
			status.update((s) => ({ ...s, online: true }));
			flush();
		});
		window.addEventListener('offline', () => {
			status.update((s) => ({ ...s, online: false }));
		});
	}

	return { pending, status, flush, addPending, removePending };
}

export const syncStore = createSyncStore();
