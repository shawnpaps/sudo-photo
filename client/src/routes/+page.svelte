<script lang="ts">
	type Feature = {
		kicker: string;
		title: string;
		copy: string;
	};

	type PaletteColor = {
		name: string;
		hex: string;
		role: string;
		className: string;
	};

	const navItems = ['System', 'Palette', 'Studios'];

	const linkBase =
		'inline-flex min-h-10 items-center justify-center border border-[#f4efe4]/15 px-4 py-3 text-[0.74rem] font-black uppercase tracking-[0.05em] transition hover:-translate-y-0.5 hover:border-[#d5ff45]/70';
	const eyebrowClass = 'text-[0.74rem] font-black uppercase tracking-[0.14em] text-[#d5ff45]';
	const sectionTitleClass =
		'mt-3 max-w-4xl text-[clamp(2.25rem,5vw,4.9rem)] leading-[0.96] font-black uppercase tracking-normal text-[#f4efe4]';
	const ctaClass = (variant: 'primary' | 'secondary') =>
		`${linkBase} ${
			variant === 'primary'
				? 'border-[#d5ff45] bg-[#d5ff45] text-[#0c0b09]'
				: 'bg-[#f4efe4]/10 text-[#f4efe4]'
		}`;

	const stats = [
		{ value: '00', label: 'beige presets' },
		{ value: '12', label: 'modular launch blocks' },
		{ value: '4k', label: 'image-first canvas' }
	];

	const features: Feature[] = [
		{
			kicker: '01 / Direction',
			title: 'Templates with a point of view',
			copy: 'Start with layouts that feel editorial, architectural, and alive. No airy beige grids. No default wedding-site cadence.'
		},
		{
			kicker: '02 / Control',
			title: 'Portfolios built like systems',
			copy: 'Reusable collections, case-study blocks, proofing gates, and launch-ready pages keep the site sharp after the first publish.'
		},
		{
			kicker: '03 / Texture',
			title: 'A visual language for real work',
			copy: 'Film grain, harsh crop options, contact-sheet rhythms, and confident type give photographers a site that has some dirt under its nails.'
		}
	];

	const palette: PaletteColor[] = [
		{
			name: 'Blackroom',
			hex: '#0C0B09',
			role: 'Primary ground',
			className: 'bg-[#0C0B09]'
		},
		{ name: 'Graphite', hex: '#181713', role: 'Panels and nav', className: 'bg-[#181713]' },
		{ name: 'Oxide', hex: '#B7442E', role: 'Brand heat', className: 'bg-[#B7442E]' },
		{
			name: 'Contact Cyan',
			hex: '#8FC8C1',
			role: 'Cool signal',
			className: 'bg-[#8FC8C1]'
		},
		{
			name: 'Acid Marker',
			hex: '#D5FF45',
			role: 'Action accent',
			className: 'bg-[#D5FF45]'
		},
		{ name: 'Bone Print', hex: '#F4EFE4', role: 'Text and paper', className: 'bg-[#F4EFE4]' }
	];
</script>

<svelte:head>
	<title>Sudo Photo | Portfolio platform for sharper photographers</title>
	<meta
		name="description"
		content="Sudo Photo is a modern, gritty portfolio platform for photographers who want a site that does not look like everyone else's wedding portfolio."
	/>
</svelte:head>

<main
	class="min-h-screen bg-[#0c0b09] bg-[radial-gradient(circle_at_26%_18%,rgba(183,68,46,0.18),transparent_31rem),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(135deg,#0c0b09_0%,#181713_52%,#0f1110_100%)] [background-size:auto,72px_72px,72px_72px,auto] px-3 py-3 font-sans text-[#f4efe4] selection:bg-[#d5ff45] selection:text-[#0c0b09] sm:px-4 sm:py-5"
>
	<div class="mx-auto w-full max-w-[1180px]">
		<header
			class="sticky top-3 z-10 mb-5 grid grid-cols-[1fr_auto] items-center gap-3 border border-[#f4efe4]/15 bg-[#0c0b09]/80 p-2 backdrop-blur-xl lg:top-4 lg:grid-cols-[1fr_auto_1fr] lg:gap-5"
			aria-label="Main navigation"
		>
			<a
				class="inline-flex items-center gap-2.5 text-sm font-black tracking-[0.04em] uppercase"
				href="/"
				aria-label="Sudo Photo home"
			>
				<span
					class="grid aspect-square w-[34px] place-items-center bg-[#d5ff45] text-[0.74rem] text-[#0c0b09]"
					>SP</span
				>
				<span>Sudo Photo</span>
			</a>

			<nav
				class="hidden items-center gap-1.5 justify-self-center lg:flex"
				aria-label="Page sections"
			>
				{#each navItems as item (item)}
					<a class={linkBase} href={`#${item.toLowerCase()}`}>{item}</a>
				{/each}
			</nav>

			<a
				class={`${linkBase} justify-self-end bg-[#f4efe4]/10 text-[0.68rem] sm:text-[0.74rem]`}
				href="/sign-in"
			>
				Sign in
			</a>
		</header>

		<section
			class="relative grid min-h-[min(760px,calc(100vh-104px))] overflow-hidden border border-[#f4efe4]/15 bg-[#181713] lg:grid-cols-[minmax(0,0.92fr)_minmax(360px,1.08fr)]"
			aria-labelledby="hero-title"
		>
			<div
				class="absolute inset-0 z-[1] bg-[linear-gradient(90deg,rgba(12,11,9,0.94)_0%,rgba(12,11,9,0.72)_45%,transparent_72%),linear-gradient(180deg,transparent_0%,rgba(12,11,9,0.38)_100%)]"
			></div>

			<div
				class="relative z-[2] flex max-w-[680px] flex-col justify-center px-5 py-10 sm:px-7 sm:py-11 lg:px-[clamp(40px,5.4vw,78px)]"
			>
				<p class={eyebrowClass}>Portfolio platform / for photographers with taste and teeth</p>
				<h1
					id="hero-title"
					class="mt-3 mb-5 text-[clamp(2.72rem,14vw,4.2rem)] leading-[0.88] font-black tracking-normal text-[#f4efe4] uppercase lg:text-[clamp(3.1rem,6.55vw,6.35rem)]"
				>
					Websites for photographers who refuse the wedding template machine.
				</h1>
				<p class="mb-6 max-w-[620px] text-[clamp(1.02rem,1.7vw,1.28rem)] leading-7 text-[#b7b1a3]">
					Sudo Photo gives independent photographers a sharper publishing system: image-led pages,
					gritty editorial themes, and enough structure to launch without sanding down the work.
				</p>

				<div class="flex flex-wrap gap-2.5" aria-label="Primary actions">
					{@render ctaLink('Sign in', '/sign-in', 'primary')}
					{@render ctaLink('View palette', '#palette', 'secondary')}
				</div>
			</div>

			<figure class="relative z-0 m-0 min-h-80 lg:min-h-[540px]">
				<img
					class="h-full w-full object-cover contrast-110 saturate-[0.86]"
					src="/images/sudo-photo-hero.png"
					alt="Gritty editorial photography studio setup with prints, camera gear, and hard shadows"
				/>
				<figcaption
					class="absolute right-5 bottom-5 w-[min(280px,calc(100%-40px))] border border-[#f4efe4]/20 bg-[#0c0b09]/75 p-4 backdrop-blur-xl"
				>
					<span class="mb-1.5 block text-[0.72rem] font-black text-[#8fc8c1] uppercase">
						Visual system
					</span>
					<strong class="block text-base leading-snug"
						>Darkroom grit, clean product discipline.</strong
					>
				</figcaption>
			</figure>
		</section>

		<section
			class="mb-18 flex flex-col border-y border-[#f4efe4]/15 sm:mb-24 sm:flex-row sm:items-center sm:justify-between"
			aria-label="Platform positioning"
		>
			{#each stats as stat (stat.label)}
				<div class="flex-1 border-t border-[#f4efe4]/15 py-5 first:border-t-0 sm:border-t-0">
					<strong class="block text-[clamp(2rem,4vw,4rem)] leading-none font-black text-[#b7442e]">
						{stat.value}
					</strong>
					<span
						class="mt-1.5 block text-[0.78rem] font-black tracking-[0.08em] text-[#b7b1a3] uppercase"
					>
						{stat.label}
					</span>
				</div>
			{/each}
		</section>

		<section
			id="system"
			class="mb-19 grid gap-7 sm:mb-26 lg:grid-cols-[minmax(260px,0.76fr)_minmax(0,1.24fr)] lg:gap-[clamp(28px,6vw,76px)]"
		>
			{@render sectionLabel('The platform', 'Modern without becoming clean-room sterile.')}

			<div class="grid gap-3">
				{#each features as feature (feature.kicker)}
					{@render featureCard(feature)}
				{/each}
			</div>
		</section>

		<section id="palette" class="mb-19 grid gap-7 sm:mb-26">
			{@render sectionLabel(
				'Color direction',
				'A palette that feels like a contact sheet left on concrete.'
			)}

			<div class="grid border border-[#f4efe4]/15 sm:grid-cols-3 xl:grid-cols-6">
				{#each palette as color (color.hex)}
					{@render paletteSwatch(color)}
				{/each}
			</div>
		</section>

		<section
			id="studios"
			class="flex flex-col items-stretch gap-7 border border-[#f4efe4]/15 bg-[linear-gradient(135deg,rgba(183,68,46,0.24),transparent_48%),#181713] p-[clamp(28px,6vw,70px)] sm:flex-row sm:items-end sm:justify-between"
		>
			<div>
				<p class={eyebrowClass}>For launch</p>
				<h2 class={`${sectionTitleClass} max-w-[780px]`}>
					Built for photographers who want their site to feel authored.
				</h2>
			</div>
			{@render ctaLink('Sign in to start', '/sign-in', 'primary')}
		</section>
	</div>
</main>

{#snippet sectionLabel(eyebrow: string, title: string)}
	<div class="lg:sticky lg:top-26">
		<p class={eyebrowClass}>{eyebrow}</p>
		<h2 class={sectionTitleClass}>{title}</h2>
	</div>
{/snippet}

{#snippet ctaLink(label: string, href: string, variant: 'primary' | 'secondary')}
	<a class={ctaClass(variant)} {href}>
		{label}
	</a>
{/snippet}

{#snippet featureCard(feature: Feature)}
	<article
		class="flex min-h-48 flex-col items-start justify-end border border-[#f4efe4]/15 bg-[linear-gradient(135deg,rgba(244,239,228,0.08),transparent),rgba(24,23,19,0.82)] p-[clamp(22px,4vw,42px)]"
	>
		<p class={eyebrowClass}>{feature.kicker}</p>
		<h3
			class="mt-4 mb-3 text-[clamp(1.45rem,2.4vw,2.15rem)] leading-none font-black text-[#f4efe4]"
		>
			{feature.title}
		</h3>
		<p class="text-base leading-7 text-[#b7b1a3]">{feature.copy}</p>
	</article>
{/snippet}

{#snippet paletteSwatch(color: PaletteColor)}
	<article
		class="border-b border-[#f4efe4]/15 bg-[#0c0b09]/45 last:border-b-0 sm:border-r sm:last:border-r-0 xl:border-b-0"
	>
		<div class={`min-h-34 border-b border-[#f4efe4]/15 ${color.className}`}></div>
		<div class="p-4">
			<h3 class="mb-2 text-base font-black text-[#f4efe4] uppercase">{color.name}</h3>
			<p class="m-0 text-sm leading-6 text-[#b7b1a3]">{color.hex}</p>
			<span class="block text-sm leading-6 text-[#b7b1a3]">{color.role}</span>
		</div>
	</article>
{/snippet}
