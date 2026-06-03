import { Hono } from 'hono';
import { supabase } from '../lib/supabase.js';

export const healthRoutes = new Hono();

healthRoutes.get('/health', async (c) => {
	const { error } = await supabase.from('photos').select('id', { count: 'exact', head: true });

	return c.json({
		ok: !error,
		service: 'sudo-photo-backend',
		database: error ? 'unavailable' : 'available',
		timestamp: new Date().toISOString()
	});
});
