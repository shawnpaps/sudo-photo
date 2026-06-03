<script lang="ts">
	import type { AlbumPhoto } from '$lib/albums.js';
	import type { PortfolioLayout } from '$lib/portfolios.js';

	const {
		photos,
		layout = 'editorial'
	}: {
		photos: AlbumPhoto[];
		layout?: PortfolioLayout;
	} = $props();
</script>

<div class={`portfolio-grid portfolio-grid--${layout}`}>
	{#each photos as photo (photo.id)}
		<figure class="group m-0 overflow-hidden">
			<img
				class="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
				src={photo.displayUrl}
				alt={photo.title}
				loading="lazy"
			/>
		</figure>
	{/each}
</div>

<style>
	.portfolio-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 10px;
		padding-bottom: 32px;
	}

	.portfolio-grid figure {
		aspect-ratio: 4 / 5;
		background: rgb(24 23 19);
	}

	.portfolio-grid figure:nth-child(2n) {
		margin-top: 28px;
	}

	.portfolio-grid--minimal figure {
		background: rgb(245 242 235);
	}

	@media (min-width: 760px) {
		.portfolio-grid {
			grid-template-columns: repeat(6, minmax(0, 1fr));
			gap: 16px;
			padding-bottom: 68px;
		}

		.portfolio-grid figure {
			grid-column: span 2;
			margin-top: 0;
		}

		.portfolio-grid figure:nth-child(6n + 1) {
			grid-column: span 3;
			aspect-ratio: 5 / 4;
		}

		.portfolio-grid figure:nth-child(6n + 2) {
			margin-top: 56px;
		}

		.portfolio-grid figure:nth-child(6n + 4) {
			grid-column: 2 / span 2;
			margin-top: 28px;
		}

		.portfolio-grid figure:nth-child(6n + 5) {
			grid-column: span 3;
			aspect-ratio: 16 / 11;
		}

		.portfolio-grid--studio {
			gap: 12px;
		}

		.portfolio-grid--studio figure:nth-child(6n + 2) {
			margin-top: 40px;
		}

		.portfolio-grid--minimal {
			gap: 22px;
		}

		.portfolio-grid--minimal figure:nth-child(6n + 2) {
			margin-top: 72px;
		}
	}
</style>
