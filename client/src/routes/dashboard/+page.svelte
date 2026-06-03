<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import type { PageData } from './$types.js';

	const { data }: { data: PageData } = $props();

	async function signOut() {
		await data.supabase.auth.signOut();
		await invalidateAll();
		await goto(resolve('/'));
	}
</script>

<svelte:head>
	<title>Dashboard | Sudo Photo</title>
</svelte:head>

<main class="min-h-screen bg-[#0c0b09] px-4 py-5 font-sans text-[#f4efe4]">
	<div class="mx-auto w-full max-w-[1180px]">
		<header
			class="mb-6 flex items-center justify-between border border-[#f4efe4]/15 bg-[#181713] p-3"
		>
			<a
				class="inline-flex items-center gap-2.5 text-sm font-black tracking-[0.04em] uppercase"
				href={resolve('/dashboard')}
			>
				<span
					class="grid aspect-square w-[34px] place-items-center bg-[#d5ff45] text-[0.74rem] text-[#0c0b09]"
					>SP</span
				>
				<span>Sudo Photo</span>
			</a>
			<button
				class="inline-flex min-h-10 items-center justify-center border border-[#f4efe4]/15 bg-[#f4efe4]/10 px-4 py-3 text-[0.74rem] font-black tracking-[0.05em] uppercase transition hover:-translate-y-0.5 hover:border-[#d5ff45]/70"
				type="button"
				onclick={signOut}
			>
				Sign out
			</button>
		</header>

		<section class="border border-[#f4efe4]/15 bg-[#181713] p-[clamp(28px,6vw,70px)]">
			<p class="text-[0.74rem] font-black tracking-[0.14em] text-[#d5ff45] uppercase">Dashboard</p>
			<h1
				class="mt-3 max-w-4xl text-[clamp(2.25rem,5vw,4.9rem)] leading-[0.96] font-black tracking-normal uppercase"
			>
				{data.user.user_metadata.name || data.user.email}
			</h1>
			<p class="mt-5 max-w-2xl text-lg leading-8 text-[#b7b1a3]">
				Create proofing albums, manage access, and publish public links when a shoot is ready to
				share.
			</p>
			<a
				class="mt-7 inline-flex min-h-11 items-center justify-center border border-[#d5ff45] bg-[#d5ff45] px-5 py-3 text-[0.74rem] font-black tracking-[0.05em] text-[#0c0b09] uppercase transition hover:-translate-y-0.5"
				href={resolve('/dashboard/albums/new')}
			>
				New album
			</a>
			<a
				class="mt-7 ml-3 inline-flex min-h-11 items-center justify-center border border-[#f4efe4]/15 bg-[#f4efe4]/10 px-5 py-3 text-[0.74rem] font-black tracking-[0.05em] text-[#f4efe4] uppercase transition hover:-translate-y-0.5 hover:border-[#d5ff45]/70"
				href={resolve('/dashboard/portfolio/new')}
			>
				Create portfolio site
			</a>
		</section>

		<section class="mt-5">
			<div class="mb-3 flex items-end justify-between gap-4">
				<div>
					<p class="text-[0.74rem] font-black tracking-[0.14em] text-[#d5ff45] uppercase">
						Portfolio sites
					</p>
					<h2 class="mt-1 text-2xl font-black uppercase">Published collections</h2>
				</div>
				<a
					class="text-sm font-bold text-[#8fc8c1] hover:underline"
					href={resolve('/dashboard/portfolio/new')}
				>
					New portfolio
				</a>
			</div>

			{#if data.portfolios.length}
				<div class="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
					{#each data.portfolios as portfolio (portfolio.id)}
						<a
							class="block border border-[#f4efe4]/15 bg-[#181713] p-5 transition hover:-translate-y-0.5 hover:border-[#d5ff45]/70"
							href={resolve(`/p/${portfolio.publicSlug}`)}
							target="_blank"
							rel="noreferrer"
						>
							<div class="flex items-start justify-between gap-4">
								<h3 class="text-xl leading-none font-black uppercase">{portfolio.businessName}</h3>
								<span
									class="border border-[#f4efe4]/15 px-2 py-1 text-[0.65rem] font-black tracking-[0.08em] uppercase"
								>
									{portfolio.layout}
								</span>
							</div>
							<p class="mt-4 text-sm font-bold text-[#d5ff45]">{portfolio.name}</p>
							<p class="mt-1 text-sm text-[#b7b1a3]">
								{portfolio.photos.length} selected photo{portfolio.photos.length === 1 ? '' : 's'}
							</p>
						</a>
					{/each}
				</div>
			{:else}
				<div class="border border-dashed border-[#f4efe4]/20 bg-[#181713] p-8">
					<p class="max-w-xl text-base leading-7 text-[#b7b1a3]">
						No portfolio sites yet. Choose a layout, add your bio, and feature the strongest photos
						from your albums.
					</p>
				</div>
			{/if}
		</section>

		<section class="mt-5">
			<div class="mb-3 flex items-end justify-between gap-4">
				<div>
					<p class="text-[0.74rem] font-black tracking-[0.14em] text-[#8fc8c1] uppercase">Albums</p>
					<h2 class="mt-1 text-2xl font-black uppercase">Recent shoots</h2>
				</div>
			</div>

			{#if data.albums.length}
				<div class="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
					{#each data.albums as album (album.id)}
						<a
							class="block border border-[#f4efe4]/15 bg-[#181713] p-5 transition hover:-translate-y-0.5 hover:border-[#d5ff45]/70"
							href={resolve(`/dashboard/albums/${album.id}`)}
						>
							<div class="flex items-start justify-between gap-4">
								<h3 class="text-xl leading-none font-black uppercase">{album.name}</h3>
								<span
									class="border border-[#f4efe4]/15 px-2 py-1 text-[0.65rem] font-black tracking-[0.08em] uppercase"
								>
									{album.visibility}
								</span>
							</div>
							<p class="mt-4 text-sm font-bold text-[#d5ff45]">{album.photographyType}</p>
							<p class="mt-1 text-sm text-[#b7b1a3]">{album.shootDate}</p>
						</a>
					{/each}
				</div>
			{:else}
				<div class="border border-dashed border-[#f4efe4]/20 bg-[#181713] p-8">
					<p class="max-w-xl text-base leading-7 text-[#b7b1a3]">
						No albums yet. Start with the shoot name, photography type, date, and photos.
					</p>
				</div>
			{/if}
		</section>
	</div>
</main>
