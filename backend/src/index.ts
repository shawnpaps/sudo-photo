import { serve } from '@hono/node-server';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { secureHeaders } from 'hono/secure-headers';
import { Hono } from 'hono';
import { env } from './env.js';
import { errorHandler } from './middleware/errors.js';
import { albumRoutes } from './routes/albums.js';
import { healthRoutes } from './routes/health.js';
import { photoRoutes } from './routes/photos.js';
import { portfolioRoutes } from './routes/portfolios.js';
import { uploadRoutes } from './routes/uploads.js';

const app = new Hono();

app.use('*', logger());
app.use('*', secureHeaders());
app.use(
	'*',
	cors({
		origin: env.CORS_ORIGIN.split(',').map((origin) => origin.trim()),
		allowMethods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
		allowHeaders: ['Content-Type', 'Authorization'],
		credentials: true
	})
);

app.route('/', healthRoutes);
app.route('/api', albumRoutes);
app.route('/api', photoRoutes);
app.route('/api', portfolioRoutes);
app.route('/api', uploadRoutes);

app.notFound((c) => c.json({ error: { message: 'Not found.' } }, 404));
app.onError(errorHandler);

serve(
	{
		fetch: app.fetch,
		port: env.PORT
	},
	(info) => {
		console.log(`Sudo Photo backend listening on http://localhost:${info.port}`);
	}
);

export default app;
