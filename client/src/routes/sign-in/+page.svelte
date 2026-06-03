<script lang="ts">
	import { goto } from '$app/navigation';
	import { createSupabaseBrowserClient } from '$lib/supabase.js';

	let mode = $state<'sign-in' | 'sign-up'>('sign-in');
	let name = $state('');
	let email = $state('');
	let password = $state('');
	let errorMessage = $state('');
	let successMessage = $state('');
	let isSubmitting = $state(false);

	const title = $derived(mode === 'sign-in' ? 'Sign in' : 'Create account');
	const submitLabel = $derived(mode === 'sign-in' ? 'Sign in' : 'Create account');

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		errorMessage = '';
		successMessage = '';
		isSubmitting = true;

		const supabase = createSupabaseBrowserClient();
		const result =
			mode === 'sign-in'
				? await supabase.auth.signInWithPassword({
						email,
						password
					})
				: await supabase.auth.signUp({
						email,
						password,
						options: {
							data: {
								name
							},
							emailRedirectTo: `${window.location.origin}/dashboard`
						}
					});

		isSubmitting = false;

		if (result.error) {
			errorMessage = result.error.message || 'Authentication failed.';
			return;
		}

		if (mode === 'sign-up' && !result.data.session) {
			successMessage = 'Check your email to confirm the account before signing in.';
			return;
		}

		await goto('/dashboard');
	}
</script>

<svelte:head>
	<title>{title} | Sudo Photo</title>
</svelte:head>

<main
	class="grid min-h-screen place-items-center bg-[#0c0b09] px-4 py-10 font-sans text-[#f4efe4]"
>
	<section class="w-full max-w-md border border-[#f4efe4]/15 bg-[#181713] p-6 shadow-2xl">
		<a
			class="mb-8 inline-flex items-center gap-2.5 text-sm font-black tracking-[0.04em] uppercase"
			href="/"
		>
			<span
				class="grid aspect-square w-[34px] place-items-center bg-[#d5ff45] text-[0.74rem] text-[#0c0b09]"
				>SP</span
			>
			<span>Sudo Photo</span>
		</a>

		<div class="mb-6">
			<p class="text-[0.74rem] font-black tracking-[0.14em] text-[#d5ff45] uppercase">
				Portfolio workspace
			</p>
			<h1 class="mt-2 text-4xl leading-none font-black tracking-normal uppercase">{title}</h1>
		</div>

		<form class="grid gap-4" onsubmit={submit}>
			{#if mode === 'sign-up'}
				<label class="grid gap-2 text-sm font-bold text-[#b7b1a3]">
					Name
					<input
						class="min-h-11 border border-[#f4efe4]/15 bg-[#0c0b09] px-3 text-base text-[#f4efe4] outline-none focus:border-[#d5ff45]"
						bind:value={name}
						autocomplete="name"
						required
					/>
				</label>
			{/if}

			<label class="grid gap-2 text-sm font-bold text-[#b7b1a3]">
				Email
				<input
					class="min-h-11 border border-[#f4efe4]/15 bg-[#0c0b09] px-3 text-base text-[#f4efe4] outline-none focus:border-[#d5ff45]"
					type="email"
					bind:value={email}
					autocomplete="email"
					required
				/>
			</label>

			<label class="grid gap-2 text-sm font-bold text-[#b7b1a3]">
				Password
				<input
					class="min-h-11 border border-[#f4efe4]/15 bg-[#0c0b09] px-3 text-base text-[#f4efe4] outline-none focus:border-[#d5ff45]"
					type="password"
					bind:value={password}
					autocomplete={mode === 'sign-in' ? 'current-password' : 'new-password'}
					minlength="8"
					required
				/>
			</label>

			{#if errorMessage}
				<p class="border border-[#b7442e]/50 bg-[#b7442e]/15 p-3 text-sm text-[#f4efe4]">
					{errorMessage}
				</p>
			{/if}

			{#if successMessage}
				<p class="border border-[#8fc8c1]/50 bg-[#8fc8c1]/15 p-3 text-sm text-[#f4efe4]">
					{successMessage}
				</p>
			{/if}

			<button
				class="inline-flex min-h-11 items-center justify-center border border-[#d5ff45] bg-[#d5ff45] px-4 py-3 text-[0.74rem] font-black tracking-[0.05em] text-[#0c0b09] uppercase transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
				type="submit"
				disabled={isSubmitting}
			>
				{isSubmitting ? 'Working...' : submitLabel}
			</button>
		</form>

		<button
			class="mt-5 text-sm font-bold text-[#8fc8c1] underline-offset-4 hover:underline"
			type="button"
			onclick={() => {
				mode = mode === 'sign-in' ? 'sign-up' : 'sign-in';
				errorMessage = '';
				successMessage = '';
			}}
		>
			{mode === 'sign-in' ? 'Create an account' : 'Use an existing account'}
		</button>
	</section>
</main>
