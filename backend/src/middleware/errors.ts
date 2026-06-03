import type { ErrorHandler } from 'hono';
import { ZodError } from 'zod';
import { formatZodError, HttpError, jsonError } from '../lib/http.js';
import { env } from '../env.js';

export const errorHandler: ErrorHandler = (error, c) => {
	if (error instanceof HttpError) {
		return jsonError(c, error.status, error.message, error.details);
	}

	if (error instanceof ZodError) {
		return jsonError(c, 400, 'Invalid request payload.', formatZodError(error));
	}

	console.error(error);

	return jsonError(
		c,
		500,
		'Internal server error.',
		env.NODE_ENV === 'development' ? { message: error.message } : undefined
	);
};
