import { Hono } from 'hono';
import { z } from 'zod';
import { requireUser } from '../lib/auth.js';
import { HttpError } from '../lib/http.js';
import { supabase } from '../lib/supabase.js';

const photoCreateSchema = z.object({
	title: z.string().trim().min(1).max(160),
	description: z.string().trim().max(2000).optional().nullable(),
	imageUrl: z.string().url().optional().nullable(),
	storagePath: z.string().trim().min(1).max(500).optional().nullable(),
	albumId: z.string().uuid(),
	tags: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
	takenAt: z.string().datetime().optional().nullable()
});

const photoUpdateSchema = photoCreateSchema.partial();

const photoListSchema = z.object({
	albumId: z.string().uuid().optional(),
	limit: z.coerce.number().int().min(1).max(100).default(30),
	cursor: z.string().datetime().optional()
});

function toPhotoInsert(input: z.infer<typeof photoCreateSchema>, ownerUserId: string) {
	return {
		owner_user_id: ownerUserId,
		title: input.title,
		description: input.description ?? null,
		image_url: input.imageUrl ?? null,
		storage_path: input.storagePath ?? null,
		album_id: input.albumId,
		tags: input.tags,
		taken_at: input.takenAt ?? null
	};
}

function toPhotoUpdate(input: z.infer<typeof photoUpdateSchema>) {
	return {
		...(input.title !== undefined ? { title: input.title } : {}),
		...(input.description !== undefined ? { description: input.description } : {}),
		...(input.imageUrl !== undefined ? { image_url: input.imageUrl } : {}),
		...(input.storagePath !== undefined ? { storage_path: input.storagePath } : {}),
		...(input.albumId !== undefined ? { album_id: input.albumId } : {}),
		...(input.tags !== undefined ? { tags: input.tags } : {}),
		...(input.takenAt !== undefined ? { taken_at: input.takenAt } : {})
	};
}

export const photoRoutes = new Hono();

photoRoutes.get('/photos', async (c) => {
	const user = await requireUser(c);
	const query = photoListSchema.parse({
		albumId: c.req.query('albumId'),
		limit: c.req.query('limit'),
		cursor: c.req.query('cursor')
	});

	let request = supabase
		.from('photos')
		.select('*')
		.eq('owner_user_id', user.id)
		.is('deleted_at', null)
		.order('created_at', { ascending: false })
		.limit(query.limit);

	if (query.albumId) {
		request = request.eq('album_id', query.albumId);
	}

	if (query.cursor) {
		request = request.lt('created_at', query.cursor);
	}

	const { data, error } = await request;

	if (error) {
		throw new HttpError(500, 'Failed to list photos.', error.message);
	}

	return c.json({ data });
});

photoRoutes.post('/photos', async (c) => {
	const user = await requireUser(c);
	const body = photoCreateSchema.parse(await c.req.json());

	if (!body.imageUrl && !body.storagePath) {
		throw new HttpError(400, 'Provide either imageUrl or storagePath.');
	}

	const { data: album, error: albumError } = await supabase
		.from('albums')
		.select('id')
		.eq('id', body.albumId)
		.eq('owner_user_id', user.id)
		.is('deleted_at', null)
		.single();

	if (albumError || !album) {
		throw new HttpError(404, 'Album not found.', albumError?.message);
	}

	const { data, error } = await supabase
		.from('photos')
		.insert(toPhotoInsert(body, user.id))
		.select('*')
		.single();

	if (error) {
		throw new HttpError(500, 'Failed to create photo.', error.message);
	}

	return c.json({ data }, 201);
});

photoRoutes.get('/photos/:id', async (c) => {
	const user = await requireUser(c);
	const id = z.string().uuid().parse(c.req.param('id'));
	const { data, error } = await supabase
		.from('photos')
		.select('*')
		.eq('id', id)
		.eq('owner_user_id', user.id)
		.is('deleted_at', null)
		.single();

	if (error) {
		throw new HttpError(error.code === 'PGRST116' ? 404 : 500, 'Photo not found.', error.message);
	}

	return c.json({ data });
});

photoRoutes.patch('/photos/:id', async (c) => {
	const user = await requireUser(c);
	const id = z.string().uuid().parse(c.req.param('id'));
	const body = photoUpdateSchema.parse(await c.req.json());

	if (body.albumId) {
		const { data: album, error: albumError } = await supabase
			.from('albums')
			.select('id')
			.eq('id', body.albumId)
			.eq('owner_user_id', user.id)
			.is('deleted_at', null)
			.single();

		if (albumError || !album) {
			throw new HttpError(404, 'Album not found.', albumError?.message);
		}
	}

	const { data, error } = await supabase
		.from('photos')
		.update(toPhotoUpdate(body))
		.eq('id', id)
		.eq('owner_user_id', user.id)
		.is('deleted_at', null)
		.select('*')
		.single();

	if (error) {
		throw new HttpError(error.code === 'PGRST116' ? 404 : 500, 'Failed to update photo.', error.message);
	}

	return c.json({ data });
});

photoRoutes.delete('/photos/:id', async (c) => {
	const user = await requireUser(c);
	const id = z.string().uuid().parse(c.req.param('id'));
	const { error } = await supabase
		.from('photos')
		.update({ deleted_at: new Date().toISOString() })
		.eq('id', id)
		.eq('owner_user_id', user.id)
		.is('deleted_at', null);

	if (error) {
		throw new HttpError(500, 'Failed to delete photo.', error.message);
	}

	return c.body(null, 204);
});
