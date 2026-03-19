-- ============================================================
-- DevOS — Supabase Database Schema (idempotent / safe to re-run)
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ============================================================

create extension if not exists "uuid-ossp";

-- ─────────────────────────────────────────────────────────────
-- DROP existing policies before re-creating (safe re-run)
-- ─────────────────────────────────────────────────────────────
do $$ begin
  -- profiles
  drop policy if exists "Users can view own profile"    on public.profiles;
  drop policy if exists "Users can update own profile"  on public.profiles;
  drop policy if exists "Profile is inserted automatically" on public.profiles;
  -- completed_topics
  drop policy if exists "Users manage own completed_topics" on public.completed_topics;
  -- tasks
  drop policy if exists "Users manage own tasks"        on public.tasks;
  -- planners
  drop policy if exists "Users manage own planners"     on public.planners;
  -- planner_weeks
  drop policy if exists "Users manage own planner_weeks" on public.planner_weeks;
  -- planner_week_tasks
  drop policy if exists "Users manage own planner_week_tasks" on public.planner_week_tasks;
  -- jobs
  drop policy if exists "Users manage own jobs"         on public.jobs;
  -- health_logs
  drop policy if exists "Users manage own health_logs"  on public.health_logs;
  -- mental_logs
  drop policy if exists "Users manage own mental_logs"  on public.mental_logs;
  -- study_hours
  drop policy if exists "Users manage own study_hours"  on public.study_hours;
exception when others then null;
end $$;

-- ─────────────────────────────────────────────────────────────
-- TABLES
-- ─────────────────────────────────────────────────────────────

create table if not exists public.profiles (
  id            uuid references auth.users(id) on delete cascade primary key,
  email         text,
  display_name  text,
  avatar_url    text,
  xp            integer     not null default 0,
  streak        integer     not null default 0,
  last_active   date,
  theme         text        not null default 'light',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists public.completed_topics (
  id           uuid        default uuid_generate_v4() primary key,
  user_id      uuid        references public.profiles(id) on delete cascade not null,
  level_id     integer     not null,
  topic        text        not null,
  completed_at timestamptz not null default now(),
  unique(user_id, level_id, topic)
);

create table if not exists public.tasks (
  id              uuid        default uuid_generate_v4() primary key,
  user_id         uuid        references public.profiles(id) on delete cascade not null,
  title           text        not null,
  category        text        not null default 'Learning',
  priority        text        not null default 'Medium',
  status          text        not null default 'Pending',
  deadline        date,
  xp_reward       integer     not null default 50,
  notes           text,
  plan_id         uuid,
  plan_week_index integer,
  plan_week_title text,
  task_type       text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table if not exists public.planners (
  id                       uuid        default uuid_generate_v4() primary key,
  user_id                  uuid        references public.profiles(id) on delete cascade not null,
  title                    text        not null,
  topic                    text        not null,
  level                    text        not null default 'Beginner',
  goals                    text[]      not null default '{}',
  daily_hours              numeric     not null default 2,
  duration                 integer     not null default 8,
  duration_unit            text        not null default 'Weeks',
  total_weeks              integer     not null default 8,
  overview                 text,
  milestones               text[]      default '{}',
  revision_strategy        text,
  project_suggestions      text[]      default '{}',
  practice_exercises       text[]      default '{}',
  is_ai                    boolean     not null default false,
  is_default               boolean     not null default false,
  is_active                boolean     not null default false,
  require_week_completion  boolean     not null default false,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now()
);

create table if not exists public.planner_weeks (
  id            uuid        default uuid_generate_v4() primary key,
  planner_id    uuid        references public.planners(id) on delete cascade not null,
  user_id       uuid        references public.profiles(id) on delete cascade not null,
  week_number   integer     not null,
  title         text        not null,
  phase         text,
  subtopics     text[]      default '{}',
  project       text,
  checkpoint    text,
  hours_planned numeric,
  started       boolean     not null default false,
  created_at    timestamptz not null default now(),
  unique(planner_id, week_number)
);

create table if not exists public.planner_week_tasks (
  id         uuid        default uuid_generate_v4() primary key,
  week_id    uuid        references public.planner_weeks(id) on delete cascade not null,
  user_id    uuid        references public.profiles(id) on delete cascade not null,
  type       text        not null default 'practice',
  text       text        not null,
  xp_reward  integer     not null default 60,
  priority   text        not null default 'Medium',
  done       boolean     not null default false,
  sort_order integer     not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.jobs (
  id           uuid        default uuid_generate_v4() primary key,
  user_id      uuid        references public.profiles(id) on delete cascade not null,
  company      text        not null,
  role         text        not null,
  status       text        not null default 'Applied',
  date_applied date        not null default current_date,
  notes        text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table if not exists public.health_logs (
  id            uuid        default uuid_generate_v4() primary key,
  user_id       uuid        references public.profiles(id) on delete cascade not null,
  date          date        not null,
  sleep_time    text,
  wake_time     text,
  sleep_quality integer,
  walk_minutes  integer     not null default 0,
  exercised     boolean     not null default false,
  water_litres  numeric,
  sunlight      boolean     not null default false,
  energy_level  integer,
  mood_level    integer,
  created_at    timestamptz not null default now(),
  unique(user_id, date)
);

create table if not exists public.mental_logs (
  id                uuid        default uuid_generate_v4() primary key,
  user_id           uuid        references public.profiles(id) on delete cascade not null,
  date              date        not null,
  reflection        text,
  stress_level      integer,
  overthinking_note text,
  goal_clarity      integer,
  gratitude         text,
  created_at        timestamptz not null default now(),
  unique(user_id, date)
);

create table if not exists public.study_hours (
  id      uuid    default uuid_generate_v4() primary key,
  user_id uuid    references public.profiles(id) on delete cascade not null,
  date    date    not null,
  hours   numeric not null default 0,
  unique(user_id, date)
);

-- ─────────────────────────────────────────────────────────────
-- INDEXES (create if not exist via do block)
-- ─────────────────────────────────────────────────────────────
do $$ begin
  if not exists (select 1 from pg_indexes where indexname = 'tasks_user_id_idx')     then create index tasks_user_id_idx     on public.tasks(user_id);     end if;
  if not exists (select 1 from pg_indexes where indexname = 'tasks_plan_id_idx')     then create index tasks_plan_id_idx     on public.tasks(plan_id);     end if;
  if not exists (select 1 from pg_indexes where indexname = 'planners_user_id_idx')  then create index planners_user_id_idx  on public.planners(user_id);  end if;
  if not exists (select 1 from pg_indexes where indexname = 'planner_weeks_pid_idx') then create index planner_weeks_pid_idx on public.planner_weeks(planner_id); end if;
  if not exists (select 1 from pg_indexes where indexname = 'pwt_week_id_idx')       then create index pwt_week_id_idx       on public.planner_week_tasks(week_id); end if;
  if not exists (select 1 from pg_indexes where indexname = 'jobs_user_id_idx')      then create index jobs_user_id_idx      on public.jobs(user_id);      end if;
exception when others then null;
end $$;

-- ─────────────────────────────────────────────────────────────
-- ROW LEVEL SECURITY
-- ─────────────────────────────────────────────────────────────
alter table public.profiles           enable row level security;
alter table public.completed_topics   enable row level security;
alter table public.tasks              enable row level security;
alter table public.planners           enable row level security;
alter table public.planner_weeks      enable row level security;
alter table public.planner_week_tasks enable row level security;
alter table public.jobs               enable row level security;
alter table public.health_logs        enable row level security;
alter table public.mental_logs        enable row level security;
alter table public.study_hours        enable row level security;

-- profiles
create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);
create policy "Profile is inserted automatically"
  on public.profiles for insert with check (auth.uid() = id);

-- all other tables: single all-operations policy
create policy "Users manage own completed_topics"
  on public.completed_topics for all using (auth.uid() = user_id);
create policy "Users manage own tasks"
  on public.tasks for all using (auth.uid() = user_id);
create policy "Users manage own planners"
  on public.planners for all using (auth.uid() = user_id);
create policy "Users manage own planner_weeks"
  on public.planner_weeks for all using (auth.uid() = user_id);
create policy "Users manage own planner_week_tasks"
  on public.planner_week_tasks for all using (auth.uid() = user_id);
create policy "Users manage own jobs"
  on public.jobs for all using (auth.uid() = user_id);
create policy "Users manage own health_logs"
  on public.health_logs for all using (auth.uid() = user_id);
create policy "Users manage own mental_logs"
  on public.mental_logs for all using (auth.uid() = user_id);
create policy "Users manage own study_hours"
  on public.study_hours for all using (auth.uid() = user_id);

-- ─────────────────────────────────────────────────────────────
-- FUNCTIONS & TRIGGERS
-- ─────────────────────────────────────────────────────────────

-- Auto-create profile row when a new auth user is created
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, display_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Auto-update updated_at on row changes
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

drop trigger if exists tasks_updated_at    on public.tasks;
drop trigger if exists planners_updated_at on public.planners;
drop trigger if exists jobs_updated_at     on public.jobs;
drop trigger if exists profiles_updated_at on public.profiles;

create trigger tasks_updated_at    before update on public.tasks    for each row execute function public.set_updated_at();
create trigger planners_updated_at before update on public.planners for each row execute function public.set_updated_at();
create trigger jobs_updated_at     before update on public.jobs     for each row execute function public.set_updated_at();
create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
