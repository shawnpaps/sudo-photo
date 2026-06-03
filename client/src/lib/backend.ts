import { env } from '$env/dynamic/public';
import { createSupabaseBrowserClient } from '$lib/supabase.js';

type BackendFetchOptions = Omit<RequestInit, 'headers'> & {
	headers?: HeadersInit;
};

export async function backendFetch(path: string, options: BackendFetchOptions = {}) {
	const backendUrl = env.PUBLIC_BACKEND_URL;

	if (!backendUrl) {
		throw new Error('PUBLIC_BACKEND_URL is required for backend requests.');
	}

	const supabase = createSupabaseBrowserClient();
	const {
		data: { session }
	} = await supabase.auth.getSession();

	const response = await fetch(`${backendUrl}${path}`, {
		...options,
		headers: {
			'Content-Type': 'application/json',
			...(session ? { Authorization: `Bearer ${session.access_token}` } : {}),
			...options.headers
		}
	});

	if (!response.ok) {
		throw new Error(`Backend request failed: ${response.status} ${response.statusText}`);
	}

	return response;
}
