import { redirect } from '@sveltejs/kit';
import type { Album } from '$lib/albums.js';
import type { Portfolio } from '$lib/portfolios.js';
import { backendServerFetch } from '$lib/server/backend.js';
import type { PageServerLoad } from './$types.js';

export const load: PageServerLoad = async ({ locals }) => {
	const { session, user } = await locals.safeGetSession();

	if (!user) {
		throw redirect(303, '/sign-in');
	}

	const response = await backendServerFetch('/api/albums', {}, session?.access_token);
	const { data: albums } = (await response.json()) as { data: Album[] };
	const portfoliosResponse = await backendServerFetch('/api/portfolios', {}, session?.access_token);
	const { data: portfolios } = (await portfoliosResponse.json()) as { data: Portfolio[] };

	return {
		albums,
		portfolios,
		user
	};
};
