-- ============================================================================
--  Muhammadrizo Rustamov — Akademik portfel: Supabase sozlamalari
--  Supabase → SQL Editor → New query → shu faylni to'liq qo'ying → RUN.
--  Faylni bir necha marta ishga tushirsangiz ham xato bermaydi.
-- ============================================================================

-- 1) Asosiy jadval: barcha bo'limlar (profil, ta'lim, loyihalar, sertifikatlar, galereya ...)
create table if not exists public.portfolio_items (
  id           text primary key,
  collection   text not null check (collection in (
                 'profile', 'education', 'projects', 'achievements', 'skills',
                 'certificates', 'interests', 'socialLinks', 'gallery')),
  data         jsonb not null default '{}'::jsonb,
  sort_order   integer not null default 0,
  is_published boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists portfolio_items_collection_idx
  on public.portfolio_items (collection, sort_order);

-- updated_at ni avtomatik yangilash
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists portfolio_items_touch on public.portfolio_items;
create trigger portfolio_items_touch
  before update on public.portfolio_items
  for each row execute function public.touch_updated_at();

-- 2) Adminlar ro'yxati (faqat shu yerdagi foydalanuvchilar tahrirlay oladi)
create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- is_admin() tashqi API ga ochilmagan "private" sxemada turadi
create schema if not exists private;
grant usage on schema private to anon, authenticated;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated;

-- 3) Xavfsizlik qoidalari (Row Level Security)
alter table public.portfolio_items enable row level security;
alter table public.admins enable row level security;

drop policy if exists "Hamma e'lon qilinganlarni o'qiydi" on public.portfolio_items;
create policy "Hamma e'lon qilinganlarni o'qiydi"
  on public.portfolio_items for select
  to anon, authenticated
  using (is_published or (select private.is_admin()));

drop policy if exists "Admin qo'shadi" on public.portfolio_items;
create policy "Admin qo'shadi"
  on public.portfolio_items for insert
  to authenticated
  with check ((select private.is_admin()));

drop policy if exists "Admin tahrirlaydi" on public.portfolio_items;
create policy "Admin tahrirlaydi"
  on public.portfolio_items for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

drop policy if exists "Admin o'chiradi" on public.portfolio_items;
create policy "Admin o'chiradi"
  on public.portfolio_items for delete
  to authenticated
  using ((select private.is_admin()));

drop policy if exists "Foydalanuvchi o'zini tekshiradi" on public.admins;
create policy "Foydalanuvchi o'zini tekshiradi"
  on public.admins for select
  to authenticated
  using (user_id = (select auth.uid()));
-- admins jadvaliga sayt orqali yozib bo'lmaydi — faqat SQL Editor orqali.

grant select on public.portfolio_items to anon, authenticated;
grant insert, update, delete on public.portfolio_items to authenticated;
grant select on public.admins to authenticated;

-- 4) Rasm va PDF ombori (Storage bucket)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio',
  'portfolio',
  true,
  10485760, -- 10 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "portfolio: admin yuklaydi" on storage.objects;
create policy "portfolio: admin yuklaydi"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'portfolio' and (select private.is_admin()));

drop policy if exists "portfolio: admin yangilaydi" on storage.objects;
create policy "portfolio: admin yangilaydi"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'portfolio' and (select private.is_admin()))
  with check (bucket_id = 'portfolio' and (select private.is_admin()));

drop policy if exists "portfolio: admin o'chiradi" on storage.objects;
create policy "portfolio: admin o'chiradi"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'portfolio' and (select private.is_admin()));

drop policy if exists "portfolio: admin ro'yxatni ko'radi" on storage.objects;
create policy "portfolio: admin ro'yxatni ko'radi"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'portfolio' and (select private.is_admin()));
-- Bucket "public" bo'lgani uchun rasmlar ommaviy havola orqali hammaga ko'rinadi.

-- ============================================================================
--  5) O'ZINGIZNI ADMIN QILISH (Authentication → Users da foydalanuvchi
--     yaratgandan KEYIN, emailni o'zingiznikiga almashtirib ishga tushiring):
--
--  insert into public.admins (user_id)
--  select id from auth.users where email = 'rustamovmuhammadrizo21@gmail.com'
--  on conflict do nothing;
-- ============================================================================
