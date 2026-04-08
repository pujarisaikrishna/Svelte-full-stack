<script lang="ts">
	export let count = 6;
</script>

{#each Array(count) as _, i (i)}
	<div class="flex flex-col gap-3 rounded-2xl border border-ink-100 bg-white p-5 dark:border-ink-700 dark:bg-ink-800">
		<!-- Title skeleton -->
		<div
			class="h-5 w-3/4 rounded-lg bg-gradient-to-r from-ink-100 via-ink-50 to-ink-100 bg-[length:200%_100%] animate-shimmer dark:from-ink-700 dark:via-ink-600 dark:to-ink-700"
		></div>

		<!-- Content skeletons -->
		<div class="flex flex-col gap-2">
			<div
				class="h-3.5 w-full rounded-md bg-gradient-to-r from-ink-100 via-ink-50 to-ink-100 bg-[length:200%_100%] animate-shimmer dark:from-ink-700 dark:via-ink-600 dark:to-ink-700"
			></div>
			<div
				class="h-3.5 w-5/6 rounded-md bg-gradient-to-r from-ink-100 via-ink-50 to-ink-100 bg-[length:200%_100%] animate-shimmer dark:from-ink-700 dark:via-ink-600 dark:to-ink-700"
			></div>
			<div
				class="h-3.5 w-4/6 rounded-md bg-gradient-to-r from-ink-100 via-ink-50 to-ink-100 bg-[length:200%_100%] animate-shimmer dark:from-ink-700 dark:via-ink-600 dark:to-ink-700"
			></div>
		</div>

		<!-- Footer skeleton -->
		<div class="flex items-center justify-between">
			<div
				class="h-3 w-24 rounded-md bg-gradient-to-r from-ink-100 via-ink-50 to-ink-100 bg-[length:200%_100%] animate-shimmer dark:from-ink-700 dark:via-ink-600 dark:to-ink-700"
			></div>
			<div class="flex gap-2">
				<div class="h-6 w-12 rounded-lg bg-ink-100 dark:bg-ink-700"></div>
				<div class="h-6 w-14 rounded-lg bg-ink-100 dark:bg-ink-700"></div>
			</div>
		</div>
	</div>
{/each}
