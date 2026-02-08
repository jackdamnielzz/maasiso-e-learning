-- Lesson assignment submissions per user and lesson

create table if not exists public.lesson_assignments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  submission_text text not null,
  submission_link text,
  comment_text text,
  status text not null default 'draft' check (status in ('draft', 'submitted', 'needs_changes', 'reviewed')),
  feedback_text text,
  reviewer_id uuid references auth.users(id) on delete set null,
  submitted_at timestamptz,
  reviewed_at timestamptz,
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, lesson_id)
);

create index if not exists idx_lesson_assignments_user on public.lesson_assignments(user_id);
create index if not exists idx_lesson_assignments_lesson on public.lesson_assignments(lesson_id);

drop trigger if exists trg_lesson_assignments_updated_at on public.lesson_assignments;
create trigger trg_lesson_assignments_updated_at
before update on public.lesson_assignments
for each row execute function public.touch_updated_at();

alter table public.lesson_assignments enable row level security;

create policy lesson_assignments_select on public.lesson_assignments
for select
using (user_id = auth.uid() or public.current_app_role() in ('admin', 'trainer'));

create policy lesson_assignments_write on public.lesson_assignments
for all
using (user_id = auth.uid() or public.current_app_role() in ('admin', 'trainer'))
with check (user_id = auth.uid() or public.current_app_role() in ('admin', 'trainer'));
