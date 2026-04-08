<script lang="ts">
	import { syncStore } from '$lib/stores/sync';

	$: ({ status } = syncStore);
	$: s = $status;
</script>

{#if !s.online || s.pendingCount > 0 || s.syncing}
	<div
		class="flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium"
		class:bg-amber-100={!s.online}
		class:text-amber-700={!s.online}
		class:dark:bg-amber-900={!s.online}
		class:dark:text-amber-300={!s.online}
		class:bg-blue-100={s.online && (s.syncing || s.pendingCount > 0)}
		class:text-blue-700={s.online && (s.syncing || s.pendingCount > 0)}
		class:dark:bg-blue-900={s.online && (s.syncing || s.pendingCount > 0)}
		class:dark:text-blue-300={s.online && (s.syncing || s.pendingCount > 0)}
	>
		{#if s.syncing}
			<svg class="h-3 w-3 animate-spin" viewBox="0 0 24 24" fill="none">
				<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
				<path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
			</svg>
			Syncing...
		{:else if !s.online}
			<span class="h-2 w-2 rounded-full bg-amber-500"></span>
			Offline · {s.pendingCount} pending
		{:else if s.pendingCount > 0}
			<span class="h-2 w-2 rounded-full bg-blue-500"></span>
			{s.pendingCount} unsynced
		{/if}
	</div>
{/if}
