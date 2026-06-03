import type { Album } from '$lib/albums.js';
import { backendServerFetch } from '$lib/server/backend.js';
import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types.js';

export const load: PageServerLoad = async ({ locals }) => {
	const { session, user } = await locals.safeGetSession();

	if (!user) {
		throw redirect(303, '/sign-in');
	}

	const listResponse = await backendServerFetch('/api/albums', {}, session?.access_token);
	const { data: albumSummaries } = (await listResponse.json()) as { data: Album[] };
	const albums = await Promise.all(
		albumSummaries.map(async (album) => {
			const response = await backendServerFetch(
				`/api/albums/${album.id}`,
				{},
				session?.access_token
			);
			const { data } = (await response.json()) as { data: Album };

			return data;
		})
	);

	return {
		albums,
		user
	};
};
