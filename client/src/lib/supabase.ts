import { env } from '$env/dynamic/public';
import { createBrowserClient, createServerClient, isBrowser } from '@supabase/ssr';

type SupabaseLoadEvent = {
	fetch: typeof fetch;
	data: {
		cookies: { name: string; value: string }[];
	};
	depends: (...dependencies: `${string}:${string}`[]) => void;
};

function getSupabaseEnv() {
	if (!env.PUBLIC_SUPABASE_URL || !env.PUBLIC_SUPABASE_ANON_KEY) {
		throw new Error('PUBLIC_SUPABASE_URL and PUBLIC_SUPABASE_ANON_KEY are required.');
	}

	return {
		anonKey: env.PUBLIC_SUPABASE_ANON_KEY,
		url: env.PUBLIC_SUPABASE_URL
	};
}

export const createSupabaseBrowserClient = () => {
	const { anonKey, url } = getSupabaseEnv();

	return createBrowserClient(url, anonKey);
};

export const createSupabaseLoadClient = ({ fetch, data, depends }: SupabaseLoadEvent) => {
	depends('supabase:auth');
	const { anonKey, url } = getSupabaseEnv();

	return isBrowser()
		? createBrowserClient(url, anonKey, {
				global: { fetch }
			})
		: createServerClient(url, anonKey, {
				global: { fetch },
				cookies: {
					getAll() {
						return data.cookies;
					}
				}
			});
};
