create extension if not exists "pgcrypto";

create table if not exists public.albums (
	id uuid primary key default gen_random_uuid(),
	owner_user_id uuid not null references auth.users(id) on delete cascade,
	name text not null,
	photography_type text not null,
	shoot_date date not null,
	description text,
	visibility text not null default 'private',
	public_slug text not null default encode(gen_random_bytes(12), 'hex'),
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now(),
	deleted_at timestamptz,
	constraint albums_visibility_check check (visibility in ('private', 'public')),
	constraint albums_public_slug_unique unique (public_slug)
);

create table if not exists public.photos (
	id uuid primary key default gen_random_uuid(),
	owner_user_id uuid not null references auth.users(id) on delete cascade,
	album_id uuid not null references public.albums(id) on delete cascade,
	title text not null,
	description text,
	image_url text,
	storage_path text,
	tags text[] not null default '{}',
	taken_at timestamptz,
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now(),
	deleted_at timestamptz,
	constraint photos_has_image_source check (image_url is not null or storage_path is not null)
);

create table if not exists public.portfolios (
	id uuid primary key default gen_random_uuid(),
	owner_user_id uuid not null references auth.users(id) on delete cascade,
	name text not null,
	business_name text not null,
	bio text not null,
	layout text not null default 'editorial',
	public_slug text not null default encode(gen_random_bytes(12), 'hex'),
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now(),
	deleted_at timestamptz,
	constraint portfolios_layout_check check (layout in ('editorial', 'studio', 'minimal')),
	constraint portfolios_public_slug_unique unique (public_slug)
);

create table if not exists public.portfolio_photos (
	portfolio_id uuid not null references public.portfolios(id) on delete cascade,
	photo_id uuid not null references public.photos(id) on delete cascade,
	sort_order integer not null,
	created_at timestamptz not null default now(),
	primary key (portfolio_id, photo_id)
);

create index if not exists albums_owner_user_id_idx on public.albums(owner_user_id);
create index if not exists albums_public_slug_idx on public.albums(public_slug);
create index if not exists albums_visibility_idx on public.albums(visibility);
create index if not exists albums_deleted_at_idx on public.albums(deleted_at);
create index if not exists photos_owner_user_id_idx on public.photos(owner_user_id);
create index if not exists photos_album_id_idx on public.photos(album_id);
create index if not exists photos_created_at_idx on public.photos(created_at desc);
create index if not exists photos_tags_idx on public.photos using gin(tags);
create index if not exists photos_deleted_at_idx on public.photos(deleted_at);
create index if not exists portfolios_owner_user_id_idx on public.portfolios(owner_user_id);
create index if not exists portfolios_public_slug_idx on public.portfolios(public_slug);
create index if not exists portfolios_deleted_at_idx on public.portfolios(deleted_at);
create index if not exists portfolio_photos_photo_id_idx on public.portfolio_photos(photo_id);
create index if not exists portfolio_photos_sort_order_idx on public.portfolio_photos(sort_order);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
	new.updated_at = now();
	return new;
end;
$$;

drop trigger if exists albums_set_updated_at on public.albums;
create trigger albums_set_updated_at
before update on public.albums
for each row
execute function public.set_updated_at();

drop trigger if exists photos_set_updated_at on public.photos;
create trigger photos_set_updated_at
before update on public.photos
for each row
execute function public.set_updated_at();

drop trigger if exists portfolios_set_updated_at on public.portfolios;
create trigger portfolios_set_updated_at
before update on public.portfolios
for each row
execute function public.set_updated_at();
