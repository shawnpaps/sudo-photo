<script lang="ts">
	import { resolve } from '$app/paths';
	import PortfolioGrid from '$lib/components/PortfolioGrid.svelte';
	import type { PageData } from './$types.js';

	const { data }: { data: PageData } = $props();

	const shellClass = $derived.by(() => {
		if (data.portfolio.layout === 'minimal') {
			return 'bg-[#f5f2eb] text-[#171512]';
		}

		if (data.portfolio.layout === 'studio') {
			return 'bg-[#080807] text-[#f4efe4]';
		}

		return 'bg-[#17120e] text-[#f4efe4]';
	});

	const panelClass = $derived.by(() => {
		if (data.portfolio.layout === 'minimal') {
			return 'border-[#171512]/15';
		}

		return 'border-[#f4efe4]/15';
	});
</script>

<svelte:head>
	<title>{data.portfolio.businessName} | {data.portfolio.name}</title>
	<meta name="description" content={data.portfolio.bio} />
</svelte:head>

<main class={`min-h-screen px-4 py-5 font-sans ${shellClass}`}>
	<div class="mx-auto w-full max-w-[1220px]">
		<header class={`mb-6 flex items-center justify-between border p-3 ${panelClass}`}>
			<a class="text-sm font-black tracking-[0.04em] uppercase" href={resolve('/')}>
				{data.portfolio.businessName}
			</a>
			<p class="text-sm font-bold opacity-70">{data.portfolio.name}</p>
		</header>

		{#if data.portfolio.layout === 'studio'}
			<section
				class={`mb-8 grid gap-6 border p-[clamp(24px,6vw,70px)] lg:grid-cols-[0.75fr_1fr] lg:items-end ${panelClass}`}
			>
				<div>
					<p class="text-[0.74rem] font-black tracking-[0.16em] text-[#d5ff45] uppercase">
						Portfolio
					</p>
					<h1 class="mt-3 text-[clamp(2.5rem,7vw,6.5rem)] leading-[0.9] font-black uppercase">
						{data.portfolio.businessName}
					</h1>
				</div>
				<div>
					<p class="text-xl leading-9 text-[#d9d0bd]">{data.portfolio.bio}</p>
					<p class="mt-6 text-sm font-black tracking-[0.12em] text-[#8fc8c1] uppercase">
						{data.portfolio.name}
					</p>
				</div>
			</section>
		{:else if data.portfolio.layout === 'minimal'}
			<section class="mx-auto mb-12 max-w-3xl py-[clamp(36px,8vw,92px)] text-center">
				<p class="text-[0.74rem] font-black tracking-[0.16em] uppercase opacity-55">
					{data.portfolio.name}
				</p>
				<h1 class="mt-4 text-[clamp(2.4rem,7vw,6rem)] leading-[0.95] font-black uppercase">
					{data.portfolio.businessName}
				</h1>
				<p class="mx-auto mt-6 max-w-2xl text-lg leading-8 opacity-70">{data.portfolio.bio}</p>
			</section>
		{:else}
			<section class={`mb-8 border p-[clamp(24px,6vw,76px)] ${panelClass}`}>
				<div class="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
					<div>
						<p class="text-[0.74rem] font-black tracking-[0.16em] text-[#d5ff45] uppercase">
							Portfolio
						</p>
						<h1
							class="mt-3 max-w-4xl text-[clamp(2.6rem,7vw,6.6rem)] leading-[0.92] font-black uppercase"
						>
							{data.portfolio.businessName}
						</h1>
					</div>
					<div>
						<p class="text-xl leading-9 text-[#cfc5b1]">{data.portfolio.bio}</p>
						<p class="mt-6 text-sm font-black tracking-[0.12em] text-[#8fc8c1] uppercase">
							{data.portfolio.name}
						</p>
					</div>
				</div>
			</section>
		{/if}

		<PortfolioGrid photos={data.portfolio.photos} layout={data.portfolio.layout} />
	</div>
</main>
