<script lang="ts">
	import { toasts } from '$lib/stores/toasts';
	import type { Toast } from '$lib/types';

	const icons: Record<Toast['type'], string> = {
		success: '✓',
		error: '✕',
		info: 'ℹ',
		undo: '↩'
	};

	const colors: Record<Toast['type'], string> = {
		success: 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-900/30 dark:border-emerald-700 dark:text-emerald-300',
		error: 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/30 dark:border-red-700 dark:text-red-300',
		info: 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-900/30 dark:border-blue-700 dark:text-blue-300',
		undo: 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-900/30 dark:border-amber-700 dark:text-amber-300'
	};
</script>

<div
	class="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 flex-col gap-2"
	aria-live="polite"
>
	{#each $toasts as toast (toast.id)}
		<div
			class="flex min-w-72 max-w-sm animate-slide-up items-center gap-3 rounded-xl border px-4 py-3 shadow-lg {colors[toast.type]}"
		>
			<span class="shrink-0 text-base font-bold">{icons[toast.type]}</span>
			<p class="flex-1 text-sm font-medium">{toast.message}</p>

			{#if toast.undoAction}
				<button
					on:click={() => {
						toast.undoAction?.();
						toasts.remove(toast.id);
					}}
					class="shrink-0 rounded-lg bg-amber-200 px-2.5 py-1 text-xs font-bold text-amber-900 transition-colors hover:bg-amber-300 dark:bg-amber-800 dark:text-amber-100 dark:hover:bg-amber-700"
				>
					Undo
				</button>
			{/if}

			<button
				on:click={() => toasts.remove(toast.id)}
				class="shrink-0 rounded p-0.5 opacity-60 transition-opacity hover:opacity-100"
				aria-label="Dismiss"
			>
				<svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
					<path d="M18 6L6 18M6 6l12 12" stroke-linecap="round" />
				</svg>
			</button>
		</div>
	{/each}
</div>
