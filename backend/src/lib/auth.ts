import type { Context } from 'hono';
import { HttpError } from './http.js';
import { supabase } from './supabase.js';

export async function requireUser(c: Context) {
	const authorization = c.req.header('Authorization');
	const token = authorization?.startsWith('Bearer ') ? authorization.slice('Bearer '.length) : null;

	if (!token) {
		throw new HttpError(401, 'Authentication is required.');
	}

	const {
		data: { user },
		error
	} = await supabase.auth.getUser(token);

	if (error || !user) {
		throw new HttpError(401, 'Authentication is required.', error?.message);
	}

	return user;
}
