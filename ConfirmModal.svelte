<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import Modal from './Modal.svelte';

	export let open = false;
	export let title = 'Are you sure?';
	export let message = '';
	export let confirmLabel = 'Confirm';
	export let danger = false;
	export let loading = false;

	const dispatch = createEventDispatcher<{ confirm: void; cancel: void }>();
</script>

<Modal {open} {title} on:close={() => dispatch('cancel')}>
	<p class="mb-6 text-sm leading-relaxed text-ink-500 dark:text-ink-400">
		{message}
	</p>

	<div class="flex items-center justify-end gap-2">
		<button
			on:click={() => dispatch('cancel')}
			class="rounded-xl px-4 py-2 text-sm font-medium text-ink-500 transition-colors hover:bg-ink-100 dark:text-ink-400 dark:hover:bg-ink-700"
			disabled={loading}
		>
			Cancel
		</button>
		<button
			on:click={() => dispatch('confirm')}
			class="flex items-center gap-2 rounded-xl px-5 py-2 text-sm font-medium text-white transition-colors disabled:opacity-60"
			class:bg-red-500={danger}
			class:hover:bg-red-600={danger}
			class:bg-ink-800={!danger}
			class:hover:bg-ink-700={!danger}
			disabled={loading}
		>
			{#if loading}
				<svg class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
					<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
					<path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
				</svg>
			{/if}
			{confirmLabel}
		</button>
	</div>
</Modal>
