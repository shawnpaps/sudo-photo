<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import PortfolioGrid from '$lib/components/PortfolioGrid.svelte';
	import { createPortfolio, portfolioLayouts, type PortfolioLayout } from '$lib/portfolios.js';
	import type { PageData } from './$types.js';

	const { data }: { data: PageData } = $props();

	let name = $state('');
	let businessName = $state('');
	let bio = $state('');
	let layout = $state<PortfolioLayout>('editorial');
	let selectedPhotoIds = $state<string[]>([]);
	let errorMessage = $state('');
	let isSubmitting = $state(false);
	let initializedName = $state(false);

	const allPhotos = $derived(data.albums.flatMap((album) => album.photos));
	const selectedPhotos = $derived(
		selectedPhotoIds
			.map((photoId) => allPhotos.find((photo) => photo.id === photoId))
			.filter((photo) => photo !== undefined)
	);

	$effect(() => {
		if (!initializedName) {
			name = data.user.user_metadata.name || '';
			initializedName = true;
		}
	});

	function togglePhoto(photoId: string) {
		selectedPhotoIds = selectedPhotoIds.includes(photoId)
			? selectedPhotoIds.filter((id) => id !== photoId)
			: [...selectedPhotoIds, photoId];
	}

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		errorMessage = '';

		if (!selectedPhotoIds.length) {
			errorMessage = 'Choose at least one photo for the portfolio.';
			return;
		}

		isSubmitting = true;

		try {
			const portfolio = await createPortfolio({
				name,
				businessName,
				bio,
				layout,
				photoIds: selectedPhotoIds
			});

			await goto(resolve(`/p/${portfolio.publicSlug}`));
		} catch (error) {
			errorMessage = error instanceof Error ? error.message : 'Portfolio creation failed.';
			isSubmitting = false;
		}
	}
</script>

<svelte:head>
	<title>Create portfolio | Sudo Photo</title>
</svelte:head>

<main class="min-h-screen bg-[#0c0b09] px-4 py-5 font-sans text-[#f4efe4]">
	<div class="mx-auto w-full max-w-[1180px]">
		<header
			class="mb-6 flex items-center justify-between border border-[#f4efe4]/15 bg-[#181713] p-3"
		>
			<a class="text-sm font-black tracking-[0.04em] uppercase" href={resolve('/dashboard')}
				>Sudo Photo</a
			>
			<a class="text-sm font-bold text-[#8fc8c1] hover:underline" href={resolve('/dashboard')}
				>Dashboard</a
			>
		</header>

		<form class="grid gap-5 lg:grid-cols-[420px_1fr]" onsubmit={submit}>
			<section
				class="border border-[#f4efe4]/15 bg-[#181713] p-[clamp(24px,5vw,44px)] lg:sticky lg:top-5 lg:self-start"
			>
				<p class="text-[0.74rem] font-black tracking-[0.14em] text-[#d5ff45] uppercase">
					Portfolio website
				</p>
				<h1 class="mt-3 text-[clamp(2.15rem,4vw,4.2rem)] leading-none font-black uppercase">
					Create portfolio
				</h1>

				<div class="mt-8 grid gap-4">
					<label class="grid gap-2 text-sm font-bold text-[#b7b1a3]">
						Name
						<input
							class="min-h-12 border border-[#f4efe4]/15 bg-[#0c0b09] px-3 text-base text-[#f4efe4] outline-none focus:border-[#d5ff45]"
							bind:value={name}
							required
						/>
					</label>

					<label class="grid gap-2 text-sm font-bold text-[#b7b1a3]">
						Business name
						<input
							class="min-h-12 border border-[#f4efe4]/15 bg-[#0c0b09] px-3 text-base text-[#f4efe4] outline-none focus:border-[#d5ff45]"
							bind:value={businessName}
							required
						/>
					</label>

					<label class="grid gap-2 text-sm font-bold text-[#b7b1a3]">
						Short bio
						<textarea
							class="min-h-32 resize-y border border-[#f4efe4]/15 bg-[#0c0b09] px-3 py-3 text-base text-[#f4efe4] outline-none focus:border-[#d5ff45]"
							bind:value={bio}
							maxlength="900"
							required
						></textarea>
					</label>
				</div>

				<fieldset class="mt-6 grid gap-3">
					<legend class="text-sm font-bold text-[#b7b1a3]">Layout</legend>
					<div class="grid gap-2">
						{#each portfolioLayouts as option (option.id)}
							<button
								class={`border p-4 text-left transition hover:-translate-y-0.5 ${layout === option.id ? 'border-[#d5ff45] bg-[#d5ff45] text-[#0c0b09]' : 'border-[#f4efe4]/15 bg-[#0c0b09] text-[#f4efe4]'}`}
								type="button"
								onclick={() => (layout = option.id)}
							>
								<span class="block text-sm font-black tracking-[0.08em] uppercase"
									>{option.name}</span
								>
								<span
									class={`mt-2 block text-sm leading-6 ${layout === option.id ? 'text-[#24210f]' : 'text-[#b7b1a3]'}`}
								>
									{option.description}
								</span>
							</button>
						{/each}
					</div>
				</fieldset>

				{#if errorMessage}
					<p class="mt-5 border border-[#b7442e]/50 bg-[#b7442e]/15 p-3 text-sm">{errorMessage}</p>
				{/if}

				<button
					class="mt-6 inline-flex min-h-12 w-full items-center justify-center border border-[#d5ff45] bg-[#d5ff45] px-5 py-3 text-[0.74rem] font-black tracking-[0.05em] text-[#0c0b09] uppercase transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
					type="submit"
					disabled={isSubmitting}
				>
					{isSubmitting ? 'Creating...' : 'Publish portfolio'}
				</button>
			</section>

			<section class="grid gap-5">
				<div class="border border-[#f4efe4]/15 bg-[#181713] p-5">
					<div class="flex flex-wrap items-end justify-between gap-3">
						<div>
							<p class="text-[0.74rem] font-black tracking-[0.14em] text-[#8fc8c1] uppercase">
								Photos
							</p>
							<h2 class="mt-1 text-2xl font-black uppercase">
								{selectedPhotoIds.length} selected
							</h2>
						</div>
						<p class="max-w-sm text-sm leading-6 text-[#b7b1a3]">
							Selections keep the order you choose here and appear in the published offset grid.
						</p>
					</div>
				</div>

				{#if data.albums.length}
					{#each data.albums as album (album.id)}
						<section class="border border-[#f4efe4]/15 bg-[#181713] p-5">
							<div class="mb-4 flex flex-wrap items-end justify-between gap-3">
								<div>
									<h3 class="text-xl font-black uppercase">{album.name}</h3>
									<p class="mt-1 text-sm font-bold text-[#b7b1a3]">
										{album.photographyType} / {album.shootDate}
									</p>
								</div>
								<p class="text-sm font-bold text-[#8fc8c1]">
									{album.photos.length} photo{album.photos.length === 1 ? '' : 's'}
								</p>
							</div>

							<div class="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
								{#each album.photos as photo (photo.id)}
									<button
										class={`group relative aspect-[4/5] overflow-hidden border bg-[#0c0b09] ${selectedPhotoIds.includes(photo.id) ? 'border-[#d5ff45]' : 'border-[#f4efe4]/15'}`}
										type="button"
										aria-pressed={selectedPhotoIds.includes(photo.id)}
										onclick={() => togglePhoto(photo.id)}
									>
										<img
											class="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
											src={photo.displayUrl}
											alt={photo.title}
											loading="lazy"
										/>
										<span
											class={`absolute top-2 left-2 grid aspect-square w-8 place-items-center border text-xs font-black ${selectedPhotoIds.includes(photo.id) ? 'border-[#d5ff45] bg-[#d5ff45] text-[#0c0b09]' : 'border-[#f4efe4]/70 bg-[#0c0b09]/70 text-[#f4efe4]'}`}
										>
											{selectedPhotoIds.includes(photo.id)
												? selectedPhotoIds.indexOf(photo.id) + 1
												: ''}
										</span>
									</button>
								{/each}
							</div>
						</section>
					{/each}
				{:else}
					<div class="border border-dashed border-[#f4efe4]/20 bg-[#181713] p-8">
						<p class="max-w-xl text-base leading-7 text-[#b7b1a3]">
							Create an album first, then return here to choose photos for the portfolio site.
						</p>
					</div>
				{/if}

				{#if selectedPhotos.length}
					<section class="border border-[#f4efe4]/15 bg-[#181713] p-5">
						<p class="text-[0.74rem] font-black tracking-[0.14em] text-[#d5ff45] uppercase">
							Preview
						</p>
						<h2 class="mt-2 text-2xl font-black uppercase">{businessName || 'Business name'}</h2>
						<p class="mt-2 max-w-2xl text-sm leading-6 text-[#b7b1a3]">
							{bio || 'Your short bio will appear above the selected photo grid.'}
						</p>
						<div class="mt-6">
							<PortfolioGrid photos={selectedPhotos} {layout} />
						</div>
					</section>
				{/if}
			</section>
		</form>
	</div>
</main>
