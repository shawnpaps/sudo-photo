import type { Album } from '$lib/albums.js';
import { backendServerFetch } from '$lib/server/backend.js';
import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types.js';

export const load: PageServerLoad = async ({ locals, params, url }) => {
	const { session, user } = await locals.safeGetSession();

	if (!user) {
		throw redirect(303, '/sign-in');
	}

	const response = await backendServerFetch(`/api/albums/${params.id}`, {}, session?.access_token);
	const { data: album } = (await response.json()) as { data: Album };

	return {
		album,
		publicUrl: `${url.origin}/a/${album.publicSlug}`,
		user
	};
};
