import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
	PORT: z.coerce.number().int().positive().default(3001),
	NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
	CORS_ORIGIN: z.string().default('http://localhost:5173,http://127.0.0.1:5173'),
	SUPABASE_URL: z.string().url(),
	SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
	SUPABASE_STORAGE_BUCKET: z.string().min(1).default('photos')
});

export const env = envSchema.parse(process.env);
