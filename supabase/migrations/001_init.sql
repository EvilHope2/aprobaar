-- Learnix Supabase schema aligned to MVP contract
create type public.user_role as enum ('student', 'teacher', 'admin');
create type public.course_status as enum ('draft', 'published', 'hidden');
create type public.lesson_type as enum ('video', 'pdf', 'text');

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  role public.user_role not null default 'student',
  full_name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null,
  category text not null,
  level text not null,
  price_cents integer not null,
  discount_percent integer not null default 0,
  status public.course_status not null default 'draft',
  thumbnail_path text,
  preview_video_url text,
  rating numeric(2,1) not null default 0,
  subtitle text not null default '',
  duration_minutes integer not null default 0,
  type text not null default 'video',
  learning_points text[] not null default '{}',
  coupon_code text,
  coupon_discount_percent integer,
  featured boolean not null default false,
  trending boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  sort_order integer not null default 1
);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules(id) on delete cascade,
  title text not null,
  type public.lesson_type not null,
  content_url text,
  file_path text,
  text_content text,
  duration_minutes integer not null default 0,
  sort_order integer not null default 1,
  is_preview boolean not null default false
);

create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  purchased_at timestamptz not null default now(),
  price_paid integer not null default 0,
  payment_provider text not null default 'demo',
  unique(course_id, student_id)
);

create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  completed boolean not null default false,
  updated_at timestamptz not null default now(),
  unique(lesson_id, student_id)
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  created_at timestamptz not null default now(),
  unique(course_id, student_id)
);

create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text not null,
  badge_text text not null,
  cta_text text not null,
  cta_link text not null,
  enabled boolean not null default true,
  sort_order integer not null default 1
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.modules enable row level security;
alter table public.lessons enable row level security;
alter table public.enrollments enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.reviews enable row level security;
alter table public.banners enable row level security;
alter table public.reports enable row level security;

create policy "profiles read all" on public.profiles for select using (true);
create policy "profiles insert own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles update own or admin" on public.profiles
for update using (auth.uid() = id or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy "courses published visible" on public.courses
for select using (
  status = 'published'
  or teacher_id = auth.uid()
  or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);

create policy "courses write owner or admin" on public.courses
for all using (
  teacher_id = auth.uid()
  or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
) with check (
  teacher_id = auth.uid()
  or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);

create policy "modules read visible course" on public.modules
for select using (true);
create policy "modules write owner or admin" on public.modules
for all using (
  exists (
    select 1 from public.courses c
    where c.id = course_id and (
      c.teacher_id = auth.uid()
      or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
    )
  )
) with check (
  exists (
    select 1 from public.courses c
    where c.id = course_id and (
      c.teacher_id = auth.uid()
      or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
    )
  )
);

create policy "lessons read visible course" on public.lessons
for select using (true);
create policy "lessons write owner or admin" on public.lessons
for all using (
  exists (
    select 1 from public.modules m
    join public.courses c on c.id = m.course_id
    where m.id = module_id and (
      c.teacher_id = auth.uid()
      or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
    )
  )
) with check (
  exists (
    select 1 from public.modules m
    join public.courses c on c.id = m.course_id
    where m.id = module_id and (
      c.teacher_id = auth.uid()
      or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
    )
  )
);

create policy "enrollments owner or admin" on public.enrollments
for select using (
  student_id = auth.uid()
  or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);
create policy "enrollments insert owner or admin" on public.enrollments
for insert with check (
  student_id = auth.uid()
  or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);

create policy "progress owner" on public.lesson_progress
for all using (student_id = auth.uid()) with check (student_id = auth.uid());

create policy "reviews read all" on public.reviews for select using (true);
create policy "reviews write enrolled" on public.reviews
for all using (
  student_id = auth.uid()
  and exists (select 1 from public.enrollments e where e.course_id = course_id and e.student_id = auth.uid())
) with check (
  student_id = auth.uid()
  and exists (select 1 from public.enrollments e where e.course_id = course_id and e.student_id = auth.uid())
);

create policy "banners read enabled" on public.banners
for select using (
  enabled = true
  or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);
create policy "banners admin write" on public.banners
for all using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
) with check (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);

create policy "reports insert own" on public.reports
for insert with check (reporter_id = auth.uid());
create policy "reports admin read" on public.reports
for select using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);

insert into storage.buckets (id, name, public)
values ('thumbnails', 'thumbnails', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('course-pdfs', 'course-pdfs', false)
on conflict (id) do nothing;

create policy "thumbnails read public" on storage.objects
for select using (bucket_id = 'thumbnails');

create policy "thumbnails write teacher_or_admin" on storage.objects
for insert with check (
  bucket_id = 'thumbnails'
  and exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('teacher', 'admin')
  )
);

create policy "course_pdfs_write_teacher_or_admin" on storage.objects
for insert with check (
  bucket_id = 'course-pdfs'
  and exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role in ('teacher', 'admin')
  )
);

create policy "course_pdfs_read_teacher_or_enrolled_or_admin" on storage.objects
for select using (
  bucket_id = 'course-pdfs'
  and (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'teacher')
    or exists (
      select 1
      from public.enrollments e
      join public.lessons l on l.file_path = storage.objects.name
      join public.modules m on m.id = l.module_id
      where e.course_id = m.course_id and e.student_id = auth.uid()
    )
  )
);

insert into public.banners (title, subtitle, badge_text, cta_text, cta_link, enabled, sort_order)
values
  ('Volvé al cole con descuentos fuertes', 'Cursos de apoyo escolar y habilidades digitales con hasta 35% OFF.', 'Promo Marzo', 'Explorar cursos', '/cursos', true, 1),
  ('Sumate como docente en Learnix', 'Publicá tu curso y empezá a vender en todo Argentina.', 'Marketplace abierto', 'Ir al panel docente', '/panel-docente', true, 2)
on conflict do nothing;
