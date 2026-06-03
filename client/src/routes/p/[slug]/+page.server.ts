import type { Portfolio } from '$lib/portfolios.js';
import { backendServerFetch } from '$lib/server/backend.js';
import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types.js';

export const load: PageServerLoad = async ({ params }) => {
	try {
		const response = await backendServerFetch(`/api/public/portfolios/${params.slug}`);
		const { data: portfolio } = (await response.json()) as { data: Portfolio };

		return { portfolio };
	} catch {
		throw error(404, 'Portfolio not found.');
	}
};
