<script lang="ts">
	import AlbumGrid from '$lib/components/AlbumGrid.svelte';
	import { updateAlbumVisibility, type Album, type AlbumVisibility } from '$lib/albums.js';
	import type { PageData } from './$types.js';

	const { data }: { data: PageData } = $props();
	let updatedAlbum = $state<Album | null>(null);
	let isUpdating = $state(false);
	let errorMessage = $state('');
	const album = $derived(updatedAlbum ?? data.album);

	async function setVisibility(visibility: AlbumVisibility) {
		if (album.visibility === visibility || isUpdating) {
			return;
		}

		isUpdating = true;
		errorMessage = '';

		try {
			updatedAlbum = await updateAlbumVisibility(album.id, visibility);
		} catch (error) {
			errorMessage = error instanceof Error ? error.message : 'Failed to update album access.';
		} finally {
			isUpdating = false;
		}
	}
</script>

<svelte:head>
	<title>{album.name} | Sudo Photo</title>
</svelte:head>

<main class="min-h-screen bg-[#0c0b09] px-4 py-5 font-sans text-[#f4efe4]">
	<div class="mx-auto w-full max-w-[1180px]">
		<header class="mb-6 flex items-center justify-between border border-[#f4efe4]/15 bg-[#181713] p-3">
			<a class="text-sm font-black tracking-[0.04em] uppercase" href="/dashboard">Sudo Photo</a>
			<a class="text-sm font-bold text-[#8fc8c1] hover:underline" href="/dashboard">Dashboard</a>
		</header>

		<section class="mb-8 grid gap-6 border border-[#f4efe4]/15 bg-[#181713] p-[clamp(24px,5vw,56px)] lg:grid-cols-[1fr_auto] lg:items-end">
			<div>
				<p class="text-[0.74rem] font-black tracking-[0.14em] text-[#d5ff45] uppercase">
					{album.photographyType} / {album.shootDate}
				</p>
				<h1 class="mt-3 text-[clamp(2.35rem,6vw,5.4rem)] leading-none font-black uppercase">
					{album.name}
				</h1>
				<p class="mt-4 text-sm font-bold tracking-[0.08em] text-[#b7b1a3] uppercase">
					{album.photos.length} photo{album.photos.length === 1 ? '' : 's'} / {album.visibility}
				</p>
			</div>

			<div class="grid gap-3 lg:min-w-80">
				<div class="grid grid-cols-2 border border-[#f4efe4]/15">
					<button
						class={`min-h-11 px-3 text-[0.74rem] font-black tracking-[0.05em] uppercase ${album.visibility === 'private' ? 'bg-[#d5ff45] text-[#0c0b09]' : 'bg-[#0c0b09] text-[#f4efe4]'}`}
						type="button"
						disabled={isUpdating}
						onclick={() => setVisibility('private')}
					>
						Private
					</button>
					<button
						class={`min-h-11 px-3 text-[0.74rem] font-black tracking-[0.05em] uppercase ${album.visibility === 'public' ? 'bg-[#d5ff45] text-[#0c0b09]' : 'bg-[#0c0b09] text-[#f4efe4]'}`}
						type="button"
						disabled={isUpdating}
						onclick={() => setVisibility('public')}
					>
						Public
					</button>
				</div>

				{#if album.visibility === 'public'}
					<a
						class="break-all border border-[#8fc8c1]/50 bg-[#8fc8c1]/10 p-3 text-sm font-bold text-[#f4efe4] hover:underline"
						href={data.publicUrl}
						target="_blank"
						rel="noreferrer"
					>
						{data.publicUrl}
					</a>
				{:else}
					<p class="border border-[#f4efe4]/15 bg-[#0c0b09] p-3 text-sm text-[#b7b1a3]">
						Only your signed-in account can view this album.
					</p>
				{/if}

				{#if errorMessage}
					<p class="border border-[#b7442e]/50 bg-[#b7442e]/15 p-3 text-sm">{errorMessage}</p>
				{/if}
			</div>
		</section>

		<AlbumGrid photos={album.photos} />
	</div>
</main>
