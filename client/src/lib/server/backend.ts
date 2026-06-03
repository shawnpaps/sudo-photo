import { env } from '$env/dynamic/public';

export async function backendServerFetch(
	path: string,
	options: RequestInit = {},
	accessToken?: string | null
) {
	const backendUrl = env.PUBLIC_BACKEND_URL;

	if (!backendUrl) {
		throw new Error('PUBLIC_BACKEND_URL is required for backend requests.');
	}

	const response = await fetch(`${backendUrl}${path}`, {
		...options,
		headers: {
			'Content-Type': 'application/json',
			...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
			...options.headers
		}
	});

	if (!response.ok) {
		const body = await response.text();
		throw new Error(
			`Backend request failed: ${response.status} ${response.statusText}${body ? ` ${body}` : ''}`
		);
	}

	return response;
}
