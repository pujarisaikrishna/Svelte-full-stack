import { writable } from 'svelte/store';
import type { Toast, ToastType } from '$lib/types';

function createToastStore() {
	const { subscribe, update } = writable<Toast[]>([]);

	function add(message: string, type: ToastType = 'info', options?: Partial<Toast>): string {
		const id = crypto.randomUUID();
		const toast: Toast = {
			id,
			type,
			message,
			duration: type === 'undo' ? 10000 : 4000,
			...options
		};

		update((toasts) => [...toasts, toast]);

		if (toast.duration && toast.duration > 0) {
			setTimeout(() => remove(id), toast.duration);
		}

		return id;
	}

	function remove(id: string): void {
		update((toasts) => toasts.filter((t) => t.id !== id));
	}

	function success(message: string): string {
		return add(message, 'success');
	}

	function error(message: string): string {
		return add(message, 'error');
	}

	function undo(message: string, undoAction: () => void): string {
		return add(message, 'undo', { undoAction, duration: 10000 });
	}

	return { subscribe, add, remove, success, error, undo };
}

export const toasts = createToastStore();
