import type { AlbumPhoto } from '$lib/albums.js';
import { backendFetch } from '$lib/backend.js';

export type PortfolioLayout = 'editorial' | 'studio' | 'minimal';

export type Portfolio = {
	id: string;
	name: string;
	businessName: string;
	bio: string;
	layout: PortfolioLayout;
	publicSlug: string;
	createdAt: string;
	updatedAt: string;
	photos: AlbumPhoto[];
};

export const portfolioLayouts: {
	id: PortfolioLayout;
	name: string;
	description: string;
}[] = [
	{
		id: 'editorial',
		name: 'Editorial',
		description: 'Large intro, generous spacing, and a gallery that feels like a magazine feature.'
	},
	{
		id: 'studio',
		name: 'Studio',
		description: 'Bold contrast, compact details, and a gallery built for commercial portfolios.'
	},
	{
		id: 'minimal',
		name: 'Minimal',
		description: 'Quiet typography, lots of white space, and a restrained image-first presentation.'
	}
];

export async function createPortfolio(input: {
	name: string;
	businessName: string;
	bio: string;
	layout: PortfolioLayout;
	photoIds: string[];
}) {
	const response = await backendFetch('/api/portfolios', {
		method: 'POST',
		body: JSON.stringify(input)
	});
	const { data } = (await response.json()) as { data: Portfolio };

	return data;
}
