import type { Context } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import type { ZodError } from 'zod';

export class HttpError extends Error {
	constructor(
		public readonly status: ContentfulStatusCode,
		message: string,
		public readonly details?: unknown
	) {
		super(message);
		this.name = 'HttpError';
	}
}

export function jsonError(c: Context, status: ContentfulStatusCode, message: string, details?: unknown) {
	return c.json({ error: { message, details } }, status);
}

export function formatZodError(error: ZodError) {
	return error.issues.map((issue) => ({
		path: issue.path.join('.'),
		message: issue.message
	}));
}
