import type { Album } from '$lib/albums.js';
import { backendServerFetch } from '$lib/server/backend.js';
import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types.js';

export const load: PageServerLoad = async ({ params }) => {
	try {
		const response = await backendServerFetch(`/api/public/albums/${params.slug}`);
		const { data: album } = (await response.json()) as { data: Album };

		return { album };
	} catch {
		throw error(404, 'Album not found.');
	}
};
