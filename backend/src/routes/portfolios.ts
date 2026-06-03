import { Hono } from 'hono';
import { z } from 'zod';
import { env } from '../env.js';
import { requireUser } from '../lib/auth.js';
import { HttpError } from '../lib/http.js';
import { supabase } from '../lib/supabase.js';

const layoutSchema = z.enum(['editorial', 'studio', 'minimal']);

const portfolioCreateSchema = z.object({
	name: z.string().trim().min(1).max(120),
	businessName: z.string().trim().min(1).max(160),
	bio: z.string().trim().min(1).max(900),
	layout: layoutSchema.default('editorial'),
	photoIds: z.array(z.string().uuid()).min(1).max(48)
});

const signedUrlExpiresIn = 60 * 60;

function uniquePhotoIds(photoIds: string[]) {
	return [...new Set(photoIds)];
}

async function addDisplayUrls(photos: any[]) {
	return Promise.all(
		photos.map(async (photo) => {
			if (photo.image_url) {
				return { ...photo, display_url: photo.image_url };
			}

			const { data, error } = await supabase.storage
				.from(env.SUPABASE_STORAGE_BUCKET)
				.createSignedUrl(photo.storage_path, signedUrlExpiresIn);

			if (error) {
				throw new HttpError(500, 'Failed to sign photo URL.', error.message);
			}

			return { ...photo, display_url: data.signedUrl };
		})
	);
}

function toPortfolio(portfolio: any, photos: any[] = []) {
	return {
		id: portfolio.id,
		name: portfolio.name,
		businessName: portfolio.business_name,
		bio: portfolio.bio,
		layout: portfolio.layout,
		publicSlug: portfolio.public_slug,
		createdAt: portfolio.created_at,
		updatedAt: portfolio.updated_at,
		photos: photos.map((photo) => ({
			id: photo.id,
			title: photo.title,
			storagePath: photo.storage_path,
			imageUrl: photo.image_url,
			displayUrl: photo.display_url,
			createdAt: photo.created_at
		}))
	};
}

async function getPortfolioPhotos(portfolioId: string) {
	const { data, error } = await supabase
		.from('portfolio_photos')
		.select(
			`
			sort_order,
			photos (
				id,
				title,
				storage_path,
				image_url,
				created_at,
				deleted_at
			)
		`
		)
		.eq('portfolio_id', portfolioId)
		.order('sort_order', { ascending: true });

	if (error) {
		throw new HttpError(500, 'Failed to load portfolio photos.', error.message);
	}

	const photos = (data ?? []).flatMap((entry) => {
		const photo = Array.isArray(entry.photos) ? entry.photos[0] : entry.photos;

		return photo && !photo.deleted_at ? [photo] : [];
	});

	return addDisplayUrls(photos);
}

export const portfolioRoutes = new Hono();

portfolioRoutes.get('/portfolios', async (c) => {
	const user = await requireUser(c);

	const { data, error } = await supabase
		.from('portfolios')
		.select('id,name,business_name,bio,layout,public_slug,created_at,updated_at')
		.eq('owner_user_id', user.id)
		.is('deleted_at', null)
		.order('created_at', { ascending: false });

	if (error) {
		throw new HttpError(500, 'Failed to list portfolios.', error.message);
	}

	const portfolios = await Promise.all(
		(data ?? []).map(async (portfolio) => toPortfolio(portfolio, await getPortfolioPhotos(portfolio.id)))
	);

	return c.json({ data: portfolios });
});

portfolioRoutes.post('/portfolios', async (c) => {
	const user = await requireUser(c);
	const body = portfolioCreateSchema.parse(await c.req.json());
	const photoIds = uniquePhotoIds(body.photoIds);

	const { data: ownedPhotos, error: photosError } = await supabase
		.from('photos')
		.select('id')
		.eq('owner_user_id', user.id)
		.is('deleted_at', null)
		.in('id', photoIds);

	if (photosError) {
		throw new HttpError(500, 'Failed to validate portfolio photos.', photosError.message);
	}

	if ((ownedPhotos ?? []).length !== photoIds.length) {
		throw new HttpError(400, 'Portfolio includes photos that are unavailable.');
	}

	const { data: portfolio, error: portfolioError } = await supabase
		.from('portfolios')
		.insert({
			owner_user_id: user.id,
			name: body.name,
			business_name: body.businessName,
			bio: body.bio,
			layout: body.layout
		})
		.select('*')
		.single();

	if (portfolioError) {
		throw new HttpError(500, 'Failed to create portfolio.', portfolioError.message);
	}

	const { error: joinError } = await supabase.from('portfolio_photos').insert(
		photoIds.map((photoId, index) => ({
			portfolio_id: portfolio.id,
			photo_id: photoId,
			sort_order: index
		}))
	);

	if (joinError) {
		await supabase.from('portfolios').delete().eq('id', portfolio.id);
		throw new HttpError(500, 'Failed to add portfolio photos.', joinError.message);
	}

	return c.json({ data: toPortfolio(portfolio, await getPortfolioPhotos(portfolio.id)) }, 201);
});

portfolioRoutes.get('/portfolios/:id', async (c) => {
	const user = await requireUser(c);
	const id = z.string().uuid().parse(c.req.param('id'));

	const { data: portfolio, error } = await supabase
		.from('portfolios')
		.select('*')
		.eq('id', id)
		.eq('owner_user_id', user.id)
		.is('deleted_at', null)
		.single();

	if (error) {
		throw new HttpError(error.code === 'PGRST116' ? 404 : 500, 'Portfolio not found.', error.message);
	}

	return c.json({ data: toPortfolio(portfolio, await getPortfolioPhotos(portfolio.id)) });
});

portfolioRoutes.get('/public/portfolios/:slug', async (c) => {
	const slug = z.string().trim().min(1).max(80).parse(c.req.param('slug'));

	const { data: portfolio, error } = await supabase
		.from('portfolios')
		.select('*')
		.eq('public_slug', slug)
		.is('deleted_at', null)
		.single();

	if (error) {
		throw new HttpError(
			error.code === 'PGRST116' ? 404 : 500,
			'Portfolio not found.',
			error.message
		);
	}

	return c.json({ data: toPortfolio(portfolio, await getPortfolioPhotos(portfolio.id)) });
});
