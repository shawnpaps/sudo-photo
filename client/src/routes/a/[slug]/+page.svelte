<script lang="ts">
	import AlbumGrid from '$lib/components/AlbumGrid.svelte';
	import type { PageData } from './$types.js';

	const { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>{data.album.name} | Sudo Photo</title>
</svelte:head>

<main class="min-h-screen bg-[#0c0b09] px-4 py-5 font-sans text-[#f4efe4]">
	<div class="mx-auto w-full max-w-[1180px]">
		<header class="mb-6 border border-[#f4efe4]/15 bg-[#181713] p-3">
			<a class="text-sm font-black tracking-[0.04em] uppercase" href="/">Sudo Photo</a>
		</header>

		<section class="mb-8 border border-[#f4efe4]/15 bg-[#181713] p-[clamp(24px,5vw,56px)]">
			<p class="text-[0.74rem] font-black tracking-[0.14em] text-[#d5ff45] uppercase">
				{data.album.photographyType} / {data.album.shootDate}
			</p>
			<h1 class="mt-3 text-[clamp(2.35rem,6vw,5.4rem)] leading-none font-black uppercase">
				{data.album.name}
			</h1>
			<p class="mt-4 text-sm font-bold tracking-[0.08em] text-[#b7b1a3] uppercase">
				{data.album.photos.length} photo{data.album.photos.length === 1 ? '' : 's'}
			</p>
		</section>

		<AlbumGrid photos={data.album.photos} />
	</div>
</main>
