<script lang="ts">
	import type { AlbumPhoto } from '$lib/albums.js';

	const { photos }: { photos: AlbumPhoto[] } = $props();
</script>

<div class="album-grid">
	{#each photos as photo (photo.id)}
		<figure class="group m-0 overflow-hidden border border-[#f4efe4]/15 bg-[#181713]">
			<img
				class="aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
				src={photo.displayUrl}
				alt={photo.title}
				loading="lazy"
			/>
		</figure>
	{/each}
</div>

<style>
	.album-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 10px;
		padding-bottom: 28px;
	}

	.album-grid :global(figure:nth-child(2n)) {
		margin-top: 28px;
	}

	@media (min-width: 900px) {
		.album-grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: 16px;
			padding-bottom: 52px;
		}

		.album-grid :global(figure:nth-child(2n)) {
			margin-top: 0;
		}

		.album-grid :global(figure:nth-child(3n + 2)) {
			margin-top: 52px;
		}
	}
</style>
