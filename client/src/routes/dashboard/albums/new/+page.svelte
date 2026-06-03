<script lang="ts">
	import { goto } from '$app/navigation';
	import { createAlbum, uploadAlbumPhoto, type AlbumVisibility } from '$lib/albums.js';

	let name = $state('');
	let photographyType = $state('');
	let shootDate = $state('');
	let visibility = $state<AlbumVisibility>('private');
	let files = $state<File[]>([]);
	let errorMessage = $state('');
	let isSubmitting = $state(false);
	let progressMessage = $state('');

	function selectPhotos(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		files = Array.from(input.files ?? []);
	}

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		errorMessage = '';

		if (!files.length) {
			errorMessage = 'Add at least one photo from the shoot.';
			return;
		}

		isSubmitting = true;

		try {
			progressMessage = `Uploading ${files.length} photo${files.length === 1 ? '' : 's'}...`;
			const photos = [];

			for (const file of files) {
				photos.push(await uploadAlbumPhoto(file));
			}

			progressMessage = 'Creating album...';
			const album = await createAlbum({
				name,
				photographyType,
				shootDate,
				visibility,
				photos
			});

			await goto(`/dashboard/albums/${album.id}`);
		} catch (error) {
			errorMessage = error instanceof Error ? error.message : 'Album creation failed.';
			isSubmitting = false;
			progressMessage = '';
		}
	}
</script>

<svelte:head>
	<title>New album | Sudo Photo</title>
</svelte:head>

<main class="min-h-screen bg-[#0c0b09] px-4 py-5 font-sans text-[#f4efe4]">
	<div class="mx-auto w-full max-w-[960px]">
		<header class="mb-6 flex items-center justify-between border border-[#f4efe4]/15 bg-[#181713] p-3">
			<a class="text-sm font-black tracking-[0.04em] uppercase" href="/dashboard">Sudo Photo</a>
			<a class="text-sm font-bold text-[#8fc8c1] hover:underline" href="/dashboard">Dashboard</a>
		</header>

		<section class="border border-[#f4efe4]/15 bg-[#181713] p-[clamp(24px,5vw,56px)]">
			<p class="text-[0.74rem] font-black tracking-[0.14em] text-[#d5ff45] uppercase">
				Album creation
			</p>
			<h1 class="mt-3 text-[clamp(2.25rem,5vw,4.8rem)] leading-none font-black uppercase">
				New shoot
			</h1>

			<form class="mt-8 grid gap-5" onsubmit={submit}>
				<div class="grid gap-5 md:grid-cols-2">
					<label class="grid gap-2 text-sm font-bold text-[#b7b1a3]">
						Album name
						<input
							class="min-h-12 border border-[#f4efe4]/15 bg-[#0c0b09] px-3 text-base text-[#f4efe4] outline-none focus:border-[#d5ff45]"
							bind:value={name}
							required
						/>
					</label>

					<label class="grid gap-2 text-sm font-bold text-[#b7b1a3]">
						Type of photography
						<input
							class="min-h-12 border border-[#f4efe4]/15 bg-[#0c0b09] px-3 text-base text-[#f4efe4] outline-none focus:border-[#d5ff45]"
							bind:value={photographyType}
							placeholder="Portrait, wedding, editorial..."
							required
						/>
					</label>
				</div>

				<div class="grid gap-5 md:grid-cols-2">
					<label class="grid gap-2 text-sm font-bold text-[#b7b1a3]">
						Shoot date
						<input
							class="min-h-12 border border-[#f4efe4]/15 bg-[#0c0b09] px-3 text-base text-[#f4efe4] outline-none focus:border-[#d5ff45]"
							type="date"
							bind:value={shootDate}
							required
						/>
					</label>

					<fieldset class="grid gap-2">
						<legend class="text-sm font-bold text-[#b7b1a3]">Access</legend>
						<div class="grid grid-cols-2 border border-[#f4efe4]/15">
							<button
								class={`min-h-12 px-3 text-[0.74rem] font-black tracking-[0.05em] uppercase ${visibility === 'private' ? 'bg-[#d5ff45] text-[#0c0b09]' : 'bg-[#0c0b09] text-[#f4efe4]'}`}
								type="button"
								onclick={() => (visibility = 'private')}
							>
								Private
							</button>
							<button
								class={`min-h-12 px-3 text-[0.74rem] font-black tracking-[0.05em] uppercase ${visibility === 'public' ? 'bg-[#d5ff45] text-[#0c0b09]' : 'bg-[#0c0b09] text-[#f4efe4]'}`}
								type="button"
								onclick={() => (visibility = 'public')}
							>
								Public
							</button>
						</div>
					</fieldset>
				</div>

				<label class="grid gap-2 text-sm font-bold text-[#b7b1a3]">
					Photos from the shoot
					<input
						class="border border-dashed border-[#f4efe4]/25 bg-[#0c0b09] p-5 text-base text-[#f4efe4] file:mr-4 file:border-0 file:bg-[#d5ff45] file:px-4 file:py-2 file:text-sm file:font-black file:text-[#0c0b09] file:uppercase"
						type="file"
						accept="image/*"
						multiple
						onchange={selectPhotos}
						required
					/>
				</label>

				{#if files.length}
					<p class="text-sm font-bold text-[#8fc8c1]">
						{files.length} photo{files.length === 1 ? '' : 's'} selected
					</p>
				{/if}

				{#if errorMessage}
					<p class="border border-[#b7442e]/50 bg-[#b7442e]/15 p-3 text-sm text-[#f4efe4]">
						{errorMessage}
					</p>
				{/if}

				{#if progressMessage}
					<p class="border border-[#8fc8c1]/50 bg-[#8fc8c1]/15 p-3 text-sm text-[#f4efe4]">
						{progressMessage}
					</p>
				{/if}

				<button
					class="inline-flex min-h-12 items-center justify-center border border-[#d5ff45] bg-[#d5ff45] px-5 py-3 text-[0.74rem] font-black tracking-[0.05em] text-[#0c0b09] uppercase transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
					type="submit"
					disabled={isSubmitting}
				>
					{isSubmitting ? 'Creating...' : 'Create album'}
				</button>
			</form>
		</section>
	</div>
</main>
