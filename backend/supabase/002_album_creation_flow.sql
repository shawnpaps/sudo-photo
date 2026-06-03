create extension if not exists "pgcrypto";

alter table public.albums
	add column if not exists owner_user_id uuid references auth.users(id) on delete cascade,
	add column if not exists name text,
	add column if not exists photography_type text,
	add column if not exists shoot_date date,
	add column if not exists visibility text not null default 'private',
	add column if not exists public_slug text not null default encode(gen_random_bytes(12), 'hex');

do $$
begin
	if exists (
		select 1
		from information_schema.columns
		where table_schema = 'public'
			and table_name = 'albums'
			and column_name = 'title'
	) then
		execute 'update public.albums set name = coalesce(name, title, ''Untitled album'') where name is null';
	else
		update public.albums
		set name = coalesce(name, 'Untitled album')
		where name is null;
	end if;
end $$;

update public.albums
set
	photography_type = coalesce(photography_type, 'Photography'),
	shoot_date = coalesce(shoot_date, created_at::date, current_date)
where photography_type is null
	or shoot_date is null;

alter table public.albums
	alter column name set not null,
	alter column photography_type set not null,
	alter column shoot_date set not null;

do $$
begin
	if not exists (
		select 1
		from pg_constraint
		where conname = 'albums_visibility_check'
			and conrelid = 'public.albums'::regclass
	) then
		alter table public.albums
			add constraint albums_visibility_check check (visibility in ('private', 'public'));
	end if;
end $$;

create unique index if not exists albums_public_slug_unique_idx on public.albums(public_slug);
create index if not exists albums_owner_user_id_idx on public.albums(owner_user_id);
create index if not exists albums_public_slug_idx on public.albums(public_slug);
create index if not exists albums_visibility_idx on public.albums(visibility);
create index if not exists albums_deleted_at_idx on public.albums(deleted_at);

alter table public.photos
	add column if not exists owner_user_id uuid references auth.users(id) on delete cascade;

create index if not exists photos_owner_user_id_idx on public.photos(owner_user_id);
