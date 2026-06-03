import { Hono } from 'hono';
import { z } from 'zod';
import { env } from '../env.js';
import { requireUser } from '../lib/auth.js';
import { HttpError } from '../lib/http.js';
import { supabase } from '../lib/supabase.js';

const visibilitySchema = z.enum(['private', 'public']);

const albumPhotoSchema = z.object({
	title: z.string().trim().min(1).max(160),
	storagePath: z.string().trim().min(1).max(500)
});

const albumCreateSchema = z.object({
	name: z.string().trim().min(1).max(160),
	photographyType: z.string().trim().min(1).max(120),
	shootDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
	visibility: visibilitySchema.default('private'),
	photos: z.array(albumPhotoSchema).min(1).max(80)
});

const albumUpdateSchema = z.object({
	visibility: visibilitySchema
});

const signedUrlExpiresIn = 60 * 60;

function toAlbum(album: any, photos: any[] = []) {
	return {
		id: album.id,
		name: album.name,
		photographyType: album.photography_type,
		shootDate: album.shoot_date,
		visibility: album.visibility,
		publicSlug: album.public_slug,
		createdAt: album.created_at,
		updatedAt: album.updated_at,
		photos: photos.map((photo) => ({
			id: photo.id,
			title: photo.title,
			storagePath: photo.storage_path,
			imageUrl: photo.image_url,
			displayUrl: photo.display_url,
			createdAt: photo.created_at
		}))
	};
}

async function addDisplayUrls(photos: any[]) {
	return Promise.all(
		photos.map(async (photo) => {
			if (photo.image_url) {
				return { ...photo, display_url: photo.image_url };
			}

			const { data, error } = await supabase.storage
				.from(env.SUPABASE_STORAGE_BUCKET)
				.createSignedUrl(photo.storage_path, signedUrlExpiresIn);

			if (error) {
				throw new HttpError(500, 'Failed to sign photo URL.', error.message);
			}

			return { ...photo, display_url: data.signedUrl };
		})
	);
}

async function getAlbumPhotos(albumId: string) {
	const { data, error } = await supabase
		.from('photos')
		.select('*')
		.eq('album_id', albumId)
		.is('deleted_at', null)
		.order('created_at', { ascending: true });

	if (error) {
		throw new HttpError(500, 'Failed to load album photos.', error.message);
	}

	return addDisplayUrls(data ?? []);
}

export const albumRoutes = new Hono();

albumRoutes.get('/albums', async (c) => {
	const user = await requireUser(c);

	const { data, error } = await supabase
		.from('albums')
		.select('id,name,photography_type,shoot_date,visibility,public_slug,created_at,updated_at')
		.eq('owner_user_id', user.id)
		.is('deleted_at', null)
		.order('created_at', { ascending: false });

	if (error) {
		throw new HttpError(500, 'Failed to list albums.', error.message);
	}

	return c.json({ data: (data ?? []).map((album) => toAlbum(album)) });
});

albumRoutes.post('/albums', async (c) => {
	const user = await requireUser(c);
	const body = albumCreateSchema.parse(await c.req.json());

	const { data: album, error: albumError } = await supabase
		.from('albums')
		.insert({
			owner_user_id: user.id,
			name: body.name,
			photography_type: body.photographyType,
			shoot_date: body.shootDate,
			visibility: body.visibility
		})
		.select('*')
		.single();

	if (albumError) {
		throw new HttpError(500, 'Failed to create album.', albumError.message);
	}

	const { data: photos, error: photosError } = await supabase
		.from('photos')
		.insert(
			body.photos.map((photo) => ({
				owner_user_id: user.id,
				album_id: album.id,
				title: photo.title,
				storage_path: photo.storagePath,
				tags: [],
				taken_at: body.shootDate
			}))
		)
		.select('*');

	if (photosError) {
		await supabase.from('albums').delete().eq('id', album.id);
		throw new HttpError(500, 'Failed to create album photos.', photosError.message);
	}

	return c.json({ data: toAlbum(album, await addDisplayUrls(photos ?? [])) }, 201);
});

albumRoutes.get('/albums/:id', async (c) => {
	const user = await requireUser(c);
	const id = z.string().uuid().parse(c.req.param('id'));

	const { data: album, error } = await supabase
		.from('albums')
		.select('*')
		.eq('id', id)
		.eq('owner_user_id', user.id)
		.is('deleted_at', null)
		.single();

	if (error) {
		throw new HttpError(error.code === 'PGRST116' ? 404 : 500, 'Album not found.', error.message);
	}

	return c.json({ data: toAlbum(album, await getAlbumPhotos(album.id)) });
});

albumRoutes.patch('/albums/:id', async (c) => {
	const user = await requireUser(c);
	const id = z.string().uuid().parse(c.req.param('id'));
	const body = albumUpdateSchema.parse(await c.req.json());

	const { data: album, error } = await supabase
		.from('albums')
		.update({ visibility: body.visibility })
		.eq('id', id)
		.eq('owner_user_id', user.id)
		.is('deleted_at', null)
		.select('*')
		.single();

	if (error) {
		throw new HttpError(error.code === 'PGRST116' ? 404 : 500, 'Failed to update album.', error.message);
	}

	return c.json({ data: toAlbum(album, await getAlbumPhotos(album.id)) });
});

albumRoutes.get('/public/albums/:slug', async (c) => {
	const slug = z.string().trim().min(1).max(80).parse(c.req.param('slug'));

	const { data: album, error } = await supabase
		.from('albums')
		.select('*')
		.eq('public_slug', slug)
		.eq('visibility', 'public')
		.is('deleted_at', null)
		.single();

	if (error) {
		throw new HttpError(error.code === 'PGRST116' ? 404 : 500, 'Album not found.', error.message);
	}

	return c.json({ data: toAlbum(album, await getAlbumPhotos(album.id)) });
});
