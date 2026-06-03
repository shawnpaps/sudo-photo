import { backendFetch } from '$lib/backend.js';
import { createSupabaseBrowserClient } from '$lib/supabase.js';

export type AlbumVisibility = 'private' | 'public';

export type AlbumPhoto = {
	id: string;
	title: string;
	storagePath: string;
	imageUrl: string | null;
	displayUrl: string;
	createdAt: string;
};

export type Album = {
	id: string;
	name: string;
	photographyType: string;
	shootDate: string;
	visibility: AlbumVisibility;
	publicSlug: string;
	createdAt: string;
	updatedAt: string;
	photos: AlbumPhoto[];
};

export type AlbumWithPhotos = Album & {
	photos: AlbumPhoto[];
};

export async function uploadAlbumPhoto(file: File) {
	const signResponse = await backendFetch('/api/uploads/sign', {
		method: 'POST',
		body: JSON.stringify({ filename: file.name })
	});
	const { data } = (await signResponse.json()) as {
		data: { bucket: string; path: string; token: string };
	};

	const supabase = createSupabaseBrowserClient();
	const { error } = await supabase.storage
		.from(data.bucket)
		.uploadToSignedUrl(data.path, data.token, file);

	if (error) {
		throw new Error(error.message || 'Photo upload failed.');
	}

	return {
		title: file.name.replace(/\.[^.]+$/, '') || file.name,
		storagePath: data.path
	};
}

export async function createAlbum(input: {
	name: string;
	photographyType: string;
	shootDate: string;
	visibility: AlbumVisibility;
	photos: { title: string; storagePath: string }[];
}) {
	const response = await backendFetch('/api/albums', {
		method: 'POST',
		body: JSON.stringify(input)
	});
	const { data } = (await response.json()) as { data: Album };

	return data;
}

export async function updateAlbumVisibility(albumId: string, visibility: AlbumVisibility) {
	const response = await backendFetch(`/api/albums/${albumId}`, {
		method: 'PATCH',
		body: JSON.stringify({ visibility })
	});
	const { data } = (await response.json()) as { data: Album };

	return data;
}
