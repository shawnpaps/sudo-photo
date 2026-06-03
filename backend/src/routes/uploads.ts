import { Hono } from 'hono';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { env } from '../env.js';
import { requireUser } from '../lib/auth.js';
import { HttpError } from '../lib/http.js';
import { supabase } from '../lib/supabase.js';

const signedUploadSchema = z.object({
	filename: z.string().trim().min(1).max(180),
	bucket: z.string().trim().min(1).optional().default(env.SUPABASE_STORAGE_BUCKET)
});

export const uploadRoutes = new Hono();

uploadRoutes.post('/uploads/sign', async (c) => {
	const user = await requireUser(c);
	const body = signedUploadSchema.parse(await c.req.json());
	const extension = body.filename.split('.').pop()?.toLowerCase()?.replace(/[^a-z0-9]/g, '') || 'jpg';
	const path = `${user.id}/albums/${randomUUID()}.${extension}`;
	const { data, error } = await supabase.storage.from(body.bucket).createSignedUploadUrl(path);

	if (error) {
		throw new HttpError(500, 'Failed to create signed upload URL.', error.message);
	}

	return c.json({ data: { ...data, bucket: body.bucket, path } });
});
