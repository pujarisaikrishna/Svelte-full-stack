<script lang="ts">
	import { createEventDispatcher } from 'svelte';

	export let title: string = '';
	export let open = false;

	const dispatch = createEventDispatcher<{ close: void }>();

	function handleBackdrop(e: MouseEvent) {
		if (e.target === e.currentTarget) dispatch('close');
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') dispatch('close');
	}
</script>

<svelte:window on:keydown={handleKeydown} />

{#if open}
	<!-- Backdrop -->
	<!-- svelte-ignore a11y-click-events-have-key-events a11y-no-static-element-interactions -->
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/40 p-4 backdrop-blur-sm animate-fade-in"
		on:click={handleBackdrop}
		aria-modal="true"
		role="dialog"
		aria-label={title}
	>
		<!-- Panel -->
		<div
			class="w-full max-w-lg rounded-2xl bg-white shadow-2xl animate-scale-in dark:bg-ink-800"
		>
			{#if title}
				<header class="flex items-center justify-between border-b border-ink-100 px-6 py-4 dark:border-ink-700">
					<h2 class="font-display text-lg font-semibold text-ink-800 dark:text-cream-100">
						{title}
					</h2>
					<button
						on:click={() => dispatch('close')}
						class="rounded-lg p-1.5 text-ink-400 transition-colors hover:bg-ink-100 hover:text-ink-600 dark:hover:bg-ink-700 dark:hover:text-ink-200"
						aria-label="Close modal"
					>
						<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<path d="M18 6L6 18M6 6l12 12" stroke-linecap="round" />
						</svg>
					</button>
				</header>
			{/if}

			<div class="p-6">
				<slot />
			</div>
		</div>
	</div>
{/if}
