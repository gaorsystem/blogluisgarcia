-- =====================================================================
-- TINTERO (Blog Personal de Luis Garcia) — Esquema Supabase + Realtime
-- Copia y pega todo este script en: Supabase Dashboard → SQL Editor → Run
-- =====================================================================

-- 1) TABLA DE PERFIL DEL AUTOR (con redes sociales y WhatsApp en JSONB)
create table if not exists public.profiles (
  id text primary key default 'main',
  name text not null,
  handle text not null,
  bio text not null default '',
  avatar text not null default '',
  socials jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 2) TABLA DE CATEGORÍAS EDITABLES (Pensamientos, Ideas, Diario, Ensayos...)
create table if not exists public.categories (
  id text primary key,
  label text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 3) TABLA DE PUBLICACIONES (texto, imagen, video autoplay, link externo)
create table if not exists public.posts (
  id text primary key,
  content text not null,
  category text not null default 'pensamiento',
  image text,
  video_url text,
  link_url text,
  link_label text,
  tags text[] not null default '{}'::text[],
  likes integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_posts_created_at on public.posts (created_at desc);
create index if not exists idx_posts_category on public.posts (category);

-- 4) TRIGGER AUTOMÁTICO PARA updated_at
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_posts_updated_at on public.posts;
create trigger trg_posts_updated_at
  before update on public.posts
  for each row execute function public.handle_updated_at();

-- 5) FUNCIÓN SEGURA PARA LIKES CONCURRENTES EN TIEMPO REAL
create or replace function public.adjust_post_like(target_post_id text, delta integer)
returns integer
language sql
security definer
as $$
  update public.posts
  set likes = greatest(0, likes + delta)
  where id = target_post_id
  returning likes;
$$;

-- 6) HABILITAR REALTIME (INSERT / UPDATE / DELETE en vivo)
alter table public.profiles replica identity full;
alter table public.categories replica identity full;
alter table public.posts replica identity full;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'profiles'
  ) then
    alter publication supabase_realtime add table public.profiles;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'categories'
  ) then
    alter publication supabase_realtime add table public.categories;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'posts'
  ) then
    alter publication supabase_realtime add table public.posts;
  end if;
end $$;

-- 7) ROW LEVEL SECURITY (RLS)
-- Lectura pública para todos. Las políticas de escritura permiten usar el panel
-- admin local inmediatamente. Para máxima seguridad en producción, sustituye
-- las políticas de insert/update/delete por: auth.role() = 'authenticated'
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.posts enable row level security;

drop policy if exists "Lectura publica perfiles" on public.profiles;
create policy "Lectura publica perfiles" on public.profiles for select using (true);
drop policy if exists "Escritura perfiles" on public.profiles;
create policy "Escritura perfiles" on public.profiles for all using (true) with check (true);

drop policy if exists "Lectura publica categorias" on public.categories;
create policy "Lectura publica categorias" on public.categories for select using (true);
drop policy if exists "Escritura categorias" on public.categories;
create policy "Escritura categorias" on public.categories for all using (true) with check (true);

drop policy if exists "Lectura publica posts" on public.posts;
create policy "Lectura publica posts" on public.posts for select using (true);
drop policy if exists "Escritura posts" on public.posts;
create policy "Escritura posts" on public.posts for all using (true) with check (true);

grant execute on function public.adjust_post_like(text, integer) to anon, authenticated;

-- 8) DATOS INICIALES (Luis Garcia + categorías base)
insert into public.profiles (id, name, handle, bio, avatar, socials)
values (
  'main',
  'Luis Garcia',
  'luisgarcia',
  'Escribo para detenerme un momento, ordenar lo que siento y guardar lo que la vida me va enseñando. Aquí comparto pensamientos sencillos, de esos que llegan cuando uno baja el ritmo. Si algo de esto te acompaña, qué bueno que estés aquí.',
  '',
  '{"whatsapp": "", "instagram": "", "tiktok": "", "youtube": "", "x": "", "linkedin": "", "github": "", "website": ""}'::jsonb
)
on conflict (id) do nothing;

insert into public.categories (id, label, sort_order)
values
  ('pensamiento', 'Pensamientos', 0),
  ('idea', 'Ideas', 1),
  ('diario', 'Diario', 2),
  ('ensayo', 'Ensayos', 3)
on conflict (id) do nothing;

-- 9) STORAGE PÚBLICO PARA IMÁGENES (posts y avatar del perfil)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

drop policy if exists "Lectura publica media" on storage.objects;
create policy "Lectura publica media"
  on storage.objects for select
  using (bucket_id = 'media');

drop policy if exists "Subida media" on storage.objects;
create policy "Subida media"
  on storage.objects for insert
  with check (bucket_id = 'media');

drop policy if exists "Actualizacion media" on storage.objects;
create policy "Actualizacion media"
  on storage.objects for update
  using (bucket_id = 'media')
  with check (bucket_id = 'media');

drop policy if exists "Eliminacion media" on storage.objects;
create policy "Eliminacion media"
  on storage.objects for delete
  using (bucket_id = 'media');

