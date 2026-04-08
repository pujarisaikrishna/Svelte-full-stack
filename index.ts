export interface Note {
	id: number;
	title: string;
	content: string;
	createdAt: string;
	pinned?: boolean;
}

export interface NoteFormData {
	title: string;
	content: string;
}

export type SortField = 'id' | 'title' | 'createdAt';
export type SortOrder = 'asc' | 'desc';

export interface SortConfig {
	field: SortField;
	order: SortOrder;
}

export interface PaginationMeta {
	page: number;
	limit: number;
	total: number;
	totalPages: number;
}

export interface NotesResponse {
	notes: Note[];
	pagination: PaginationMeta;
}

export interface PendingOperation {
	id: string;
	type: 'create' | 'update' | 'delete';
	note: Note;
	timestamp: number;
}

export interface SyncStatus {
	online: boolean;
	syncing: boolean;
	pendingCount: number;
	lastSynced: Date | null;
}

export type ToastType = 'success' | 'error' | 'info' | 'undo';

export interface Toast {
	id: string;
	type: ToastType;
	message: string;
	duration?: number;
	undoAction?: () => void;
}
