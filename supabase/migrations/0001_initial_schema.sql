-- MaasISO E-learning initial schema
-- PostgreSQL / Supabase

create extension if not exists pgcrypto;

create type public.app_role as enum ('admin', 'trainer', 'student');
create type public.org_role as enum ('org_admin', 'manager', 'member');
create type public.enrollment_status as enum ('pending', 'active', 'revoked');
create type public.enrollment_source as enum ('purchase', 'code', 'seat', 'admin_grant');
create type public.purchase_status as enum ('open', 'paid', 'failed', 'refunded');
create type public.lesson_type as enum ('video', 'text', 'quiz', 'download');
create type public.content_status as enum ('draft', 'review', 'published', 'archived');
create type public.notification_type as enum ('discussion_reply', 'reminder', 'recert_due', 'system');
create type public.certificate_state as enum ('active', 'expired', 'superseded');
create type public.coupon_discount_type as enum ('percentage', 'fixed');
create type public.support_priority as enum ('low', 'medium', 'high');
create type public.support_status as enum ('open', 'in_progress', 'closed');

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create or replace function public.generate_member_code()
returns text
language plpgsql
as $$
declare
  code text;
begin
  code := concat('M-', upper(substr(encode(gen_random_bytes(4), 'hex'), 1, 8)));
  return code;
end;
$$;

create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  organization_id uuid references public.organizations(id),
  full_name text,
  member_code text not null unique default public.generate_member_code(),
  role public.app_role not null default 'student',
  two_factor_enabled boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.org_role not null default 'member',
  created_at timestamptz not null default timezone('utc', now()),
  primary key (organization_id, user_id)
);

create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.team_members (
  team_id uuid not null references public.teams(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (team_id, user_id)
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text,
  status public.content_status not null default 'draft',
  price_cents integer not null default 0,
  cover_image_url text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  order_index integer not null,
  created_at timestamptz not null default timezone('utc', now()),
  unique (course_id, order_index)
);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules(id) on delete cascade,
  title text not null,
  type public.lesson_type not null,
  content jsonb not null default '{}'::jsonb,
  order_index integer not null,
  duration_minutes integer,
  created_at timestamptz not null default timezone('utc', now()),
  unique (module_id, order_index)
);

create table if not exists public.content_versions (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  version_no integer not null,
  status public.content_status not null default 'draft',
  snapshot jsonb not null default '{}'::jsonb,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default timezone('utc', now()),
  unique (course_id, version_no)
);

create table if not exists public.publish_events (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  content_version_id uuid references public.content_versions(id) on delete set null,
  published_by uuid references auth.users(id),
  published_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.prerequisites (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules(id) on delete cascade,
  prerequisite_module_id uuid not null references public.modules(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  unique (module_id, prerequisite_module_id),
  check (module_id <> prerequisite_module_id)
);

create table if not exists public.drip_rules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  module_id uuid references public.modules(id) on delete cascade,
  release_type text not null check (release_type in ('days_after_enroll', 'date')),
  days_after_enroll integer,
  release_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_type public.coupon_discount_type not null,
  discount_value integer not null,
  max_redemptions integer,
  redemption_count integer not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.coupon_redemptions (
  id uuid primary key default gen_random_uuid(),
  coupon_id uuid not null references public.coupons(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  purchase_id uuid,
  redeemed_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  reference uuid not null unique,
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete restrict,
  amount_cents integer not null,
  status public.purchase_status not null default 'open',
  mollie_payment_id text unique,
  paid_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.access_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  course_id uuid not null references public.courses(id) on delete cascade,
  organization_id uuid references public.organizations(id) on delete cascade,
  created_by uuid references auth.users(id),
  redeemed_by uuid references auth.users(id),
  redeemed_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  organization_id uuid references public.organizations(id),
  course_id uuid not null references public.courses(id) on delete restrict,
  source public.enrollment_source not null,
  status public.enrollment_status not null default 'active',
  granted_at timestamptz not null default timezone('utc', now()),
  revoked_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  unique (user_id, course_id)
);

create table if not exists public.seat_purchases (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete restrict,
  quantity integer not null check (quantity > 0),
  price_total_cents integer not null,
  purchase_id uuid references public.purchases(id) on delete set null,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.seat_licenses (
  id uuid primary key default gen_random_uuid(),
  seat_purchase_id uuid references public.seat_purchases(id) on delete cascade,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete restrict,
  assigned_to uuid references auth.users(id),
  assigned_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.seat_assignments (
  id uuid primary key default gen_random_uuid(),
  seat_license_id uuid not null references public.seat_licenses(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  assigned_by uuid references auth.users(id),
  assigned_at timestamptz not null default timezone('utc', now()),
  revoked_at timestamptz
);

create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  progress_percent integer not null default 0 check (progress_percent >= 0 and progress_percent <= 100),
  completed_at timestamptz,
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, lesson_id)
);

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  note_text text not null,
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, lesson_id)
);

create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  unique (user_id, lesson_id)
);

create table if not exists public.discussion_threads (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  module_id uuid references public.modules(id) on delete set null,
  lesson_id uuid references public.lessons(id) on delete set null,
  created_by uuid not null references auth.users(id) on delete cascade,
  title text not null,
  status text not null default 'open' check (status in ('open', 'resolved', 'closed')),
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.discussion_posts (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.discussion_threads(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  body text not null,
  is_answer boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type public.notification_type not null,
  title text not null,
  body text not null,
  payload jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.notification_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email_enabled boolean not null default true,
  in_app_enabled boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  pass_score integer not null default 70,
  max_attempts integer,
  time_limit_seconds integer,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.question_bank (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  question text not null,
  type text not null default 'single_choice',
  options jsonb not null default '[]'::jsonb,
  correct_answer jsonb not null,
  difficulty integer not null default 1,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  question_bank_id uuid references public.question_bank(id) on delete set null,
  question text not null,
  type text not null,
  options jsonb not null default '[]'::jsonb,
  correct_answer jsonb not null,
  order_index integer not null,
  unique (quiz_id, order_index)
);

create table if not exists public.quiz_sessions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  started_at timestamptz not null default timezone('utc', now()),
  finished_at timestamptz,
  unique (quiz_id, user_id, started_at)
);

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  score integer not null,
  passed boolean not null,
  attempt_no integer not null,
  answers jsonb not null default '{}'::jsonb,
  attempted_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.recert_rules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null unique references public.courses(id) on delete cascade,
  valid_for_days integer not null,
  reminder_offsets_days integer[] not null default '{60,30,7}',
  created_by uuid references auth.users(id),
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  certificate_no text not null unique,
  state public.certificate_state not null default 'active',
  verification_token text not null unique,
  issued_at timestamptz not null default timezone('utc', now()),
  expires_at timestamptz,
  pdf_path text,
  created_at timestamptz not null default timezone('utc', now()),
  unique (user_id, course_id, certificate_no)
);

create table if not exists public.recert_enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  original_certificate_id uuid references public.certificates(id) on delete set null,
  due_at timestamptz not null,
  completed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.certificate_expiry_events (
  id uuid primary key default gen_random_uuid(),
  certificate_id uuid not null references public.certificates(id) on delete cascade,
  reminder_offset_days integer not null,
  notified_at timestamptz,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.course_reviews (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  review_text text,
  created_at timestamptz not null default timezone('utc', now()),
  unique (course_id, user_id)
);

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid references public.courses(id) on delete set null,
  subject text not null,
  priority public.support_priority not null default 'medium',
  status public.support_status not null default 'open',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.support_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.support_tickets(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.api_keys (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  label text not null,
  key_hash text not null unique,
  scopes text[] not null default '{}',
  expires_at timestamptz,
  revoked_at timestamptz,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.api_access_logs (
  id bigserial primary key,
  api_key_id uuid references public.api_keys(id) on delete cascade,
  path text not null,
  method text not null,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.audit_logs (
  id bigserial primary key,
  actor_id uuid references auth.users(id),
  action text not null,
  entity_type text not null,
  entity_id text not null,
  context jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_profiles_org on public.profiles(organization_id);
create index if not exists idx_courses_status on public.courses(status);
create index if not exists idx_modules_course on public.modules(course_id, order_index);
create index if not exists idx_lessons_module on public.lessons(module_id, order_index);
create index if not exists idx_enrollments_user on public.enrollments(user_id);
create index if not exists idx_enrollments_course on public.enrollments(course_id);
create index if not exists idx_purchases_user on public.purchases(user_id);
create index if not exists idx_purchases_status on public.purchases(status);
create index if not exists idx_access_codes_course on public.access_codes(course_id);
create index if not exists idx_lesson_progress_user on public.lesson_progress(user_id);
create index if not exists idx_notes_user on public.notes(user_id);
create index if not exists idx_discussion_threads_course on public.discussion_threads(course_id);
create index if not exists idx_discussion_posts_thread on public.discussion_posts(thread_id);
create index if not exists idx_notifications_user on public.notifications(user_id, read_at);
create index if not exists idx_certificates_user on public.certificates(user_id);
create index if not exists idx_certificates_course on public.certificates(course_id);
create index if not exists idx_support_tickets_user on public.support_tickets(user_id);
create index if not exists idx_api_access_logs_key on public.api_access_logs(api_key_id);
create index if not exists idx_audit_logs_entity on public.audit_logs(entity_type, entity_id);

create trigger trg_organizations_updated_at
before update on public.organizations
for each row execute function public.touch_updated_at();

create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.touch_updated_at();

create trigger trg_courses_updated_at
before update on public.courses
for each row execute function public.touch_updated_at();

create trigger trg_lesson_progress_updated_at
before update on public.lesson_progress
for each row execute function public.touch_updated_at();

create trigger trg_notes_updated_at
before update on public.notes
for each row execute function public.touch_updated_at();

create trigger trg_notification_preferences_updated_at
before update on public.notification_preferences
for each row execute function public.touch_updated_at();

create trigger trg_support_tickets_updated_at
before update on public.support_tickets
for each row execute function public.touch_updated_at();

create or replace function public.handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, member_code)
  values (new.id, new.raw_user_meta_data ->> 'full_name', public.generate_member_code())
  on conflict (id) do nothing;

  insert into public.notification_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user_profile();

create or replace function public.current_app_role()
returns public.app_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_org_member(target_org uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.organization_members om
    where om.organization_id = target_org
      and om.user_id = auth.uid()
  )
$$;

create or replace function public.is_org_manager(target_org uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.organization_members om
    where om.organization_id = target_org
      and om.user_id = auth.uid()
      and om.role in ('org_admin', 'manager')
  )
$$;

alter table public.profiles enable row level security;
alter table public.organization_members enable row level security;
alter table public.teams enable row level security;
alter table public.team_members enable row level security;
alter table public.enrollments enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.notes enable row level security;
alter table public.bookmarks enable row level security;
alter table public.discussion_threads enable row level security;
alter table public.discussion_posts enable row level security;
alter table public.notifications enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.certificates enable row level security;
alter table public.support_tickets enable row level security;
alter table public.support_messages enable row level security;

create policy profiles_select on public.profiles
for select
using (id = auth.uid() or public.current_app_role() = 'admin');

create policy profiles_update on public.profiles
for update
using (id = auth.uid() or public.current_app_role() = 'admin')
with check (id = auth.uid() or public.current_app_role() = 'admin');

create policy org_members_select on public.organization_members
for select
using (
  user_id = auth.uid()
  or public.current_app_role() = 'admin'
  or public.is_org_member(organization_id)
);

create policy org_members_write on public.organization_members
for all
using (public.current_app_role() = 'admin' or public.is_org_manager(organization_id))
with check (public.current_app_role() = 'admin' or public.is_org_manager(organization_id));

create policy teams_select on public.teams
for select
using (
  public.current_app_role() = 'admin'
  or public.is_org_member(organization_id)
);

create policy teams_write on public.teams
for all
using (public.current_app_role() = 'admin' or public.is_org_manager(organization_id))
with check (public.current_app_role() = 'admin' or public.is_org_manager(organization_id));

create policy team_members_select on public.team_members
for select
using (
  user_id = auth.uid()
  or public.current_app_role() = 'admin'
  or exists (
    select 1
    from public.teams t
    where t.id = team_id
      and public.is_org_member(t.organization_id)
  )
);

create policy team_members_write on public.team_members
for all
using (
  public.current_app_role() = 'admin'
  or exists (
    select 1
    from public.teams t
    where t.id = team_id
      and public.is_org_manager(t.organization_id)
  )
)
with check (
  public.current_app_role() = 'admin'
  or exists (
    select 1
    from public.teams t
    where t.id = team_id
      and public.is_org_manager(t.organization_id)
  )
);

create policy enrollments_select on public.enrollments
for select
using (
  user_id = auth.uid()
  or public.current_app_role() in ('admin', 'trainer')
  or (organization_id is not null and public.is_org_manager(organization_id))
);

create policy enrollments_write on public.enrollments
for all
using (public.current_app_role() in ('admin', 'trainer'))
with check (public.current_app_role() in ('admin', 'trainer'));

create policy lesson_progress_select on public.lesson_progress
for select
using (user_id = auth.uid() or public.current_app_role() in ('admin', 'trainer'));

create policy lesson_progress_write on public.lesson_progress
for all
using (user_id = auth.uid() or public.current_app_role() in ('admin', 'trainer'))
with check (user_id = auth.uid() or public.current_app_role() in ('admin', 'trainer'));

create policy notes_select on public.notes
for select
using (user_id = auth.uid() or public.current_app_role() in ('admin', 'trainer'));

create policy notes_write on public.notes
for all
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy bookmarks_select on public.bookmarks
for select
using (user_id = auth.uid() or public.current_app_role() in ('admin', 'trainer'));

create policy bookmarks_write on public.bookmarks
for all
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy discussion_threads_select on public.discussion_threads
for select
using (auth.uid() is not null);

create policy discussion_threads_insert on public.discussion_threads
for insert
with check (created_by = auth.uid());

create policy discussion_threads_update on public.discussion_threads
for update
using (
  created_by = auth.uid()
  or public.current_app_role() in ('admin', 'trainer')
)
with check (
  created_by = auth.uid()
  or public.current_app_role() in ('admin', 'trainer')
);

create policy discussion_posts_select on public.discussion_posts
for select
using (auth.uid() is not null);

create policy discussion_posts_insert on public.discussion_posts
for insert
with check (author_id = auth.uid());

create policy discussion_posts_update on public.discussion_posts
for update
using (
  author_id = auth.uid()
  or public.current_app_role() in ('admin', 'trainer')
)
with check (
  author_id = auth.uid()
  or public.current_app_role() in ('admin', 'trainer')
);

create policy notifications_select on public.notifications
for select
using (user_id = auth.uid() or public.current_app_role() in ('admin', 'trainer'));

create policy notifications_write on public.notifications
for all
using (user_id = auth.uid() or public.current_app_role() in ('admin', 'trainer'))
with check (user_id = auth.uid() or public.current_app_role() in ('admin', 'trainer'));

create policy quiz_attempts_select on public.quiz_attempts
for select
using (user_id = auth.uid() or public.current_app_role() in ('admin', 'trainer'));

create policy quiz_attempts_insert on public.quiz_attempts
for insert
with check (user_id = auth.uid() or public.current_app_role() in ('admin', 'trainer'));

create policy certificates_select on public.certificates
for select
using (user_id = auth.uid() or public.current_app_role() in ('admin', 'trainer'));

create policy certificates_write on public.certificates
for all
using (public.current_app_role() in ('admin', 'trainer'))
with check (public.current_app_role() in ('admin', 'trainer'));

create policy support_tickets_select on public.support_tickets
for select
using (user_id = auth.uid() or public.current_app_role() in ('admin', 'trainer'));

create policy support_tickets_insert on public.support_tickets
for insert
with check (user_id = auth.uid() or public.current_app_role() in ('admin', 'trainer'));

create policy support_tickets_update on public.support_tickets
for update
using (user_id = auth.uid() or public.current_app_role() in ('admin', 'trainer'))
with check (user_id = auth.uid() or public.current_app_role() in ('admin', 'trainer'));

create policy support_messages_select on public.support_messages
for select
using (
  public.current_app_role() in ('admin', 'trainer')
  or exists (
    select 1
    from public.support_tickets t
    where t.id = ticket_id
      and t.user_id = auth.uid()
  )
);

create policy support_messages_insert on public.support_messages
for insert
with check (
  author_id = auth.uid()
  and (
    public.current_app_role() in ('admin', 'trainer')
    or exists (
      select 1
      from public.support_tickets t
      where t.id = ticket_id
        and t.user_id = auth.uid()
    )
  )
);
