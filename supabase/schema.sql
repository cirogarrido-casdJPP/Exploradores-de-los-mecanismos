-- ============================================================================
-- EXPLORADORES DE LOS MECANISMOS - COLEGIO CASD JOSÉ PRUDENCIO PADILLA
-- Esquema completo de Base de Datos en Supabase (PostgreSQL + Auth + RLS)
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. PERFILES Y ROLES DE USUARIO (vinculado a auth.users de Supabase)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'student' check (role in ('student', 'teacher')),
  full_name text not null,
  grade text not null default '8° (Octavo)',
  student_group text not null default '1',
  student_code text unique,
  account_status text not null default 'activo' check (account_status in ('activo', 'inactivo')),
  enrolled_date date not null default current_date,
  teacher_observation text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. PROGRESO ACADÉMICO DEL ESTUDIANTE
create table if not exists public.student_progress (
  student_id uuid primary key references public.profiles(id) on delete cascade,
  xp integer not null default 0 check (xp >= 0),
  completed_modules text[] not null default '{}',
  completed_practice text[] not null default '{}',
  completed_experiments text[] not null default '{}',
  completed_challenges integer[] not null default '{}',
  played_games text[] not null default '{}',
  earned_badges text[] not null default '{}',
  best_evaluation_percentage integer not null default 0 check (best_evaluation_percentage between 0 and 100),
  last_evaluation jsonb,
  updated_at timestamptz not null default now()
);

-- 3. RESULTADOS HISTÓRICOS DE EVALUACIONES (Inmutables para estudiantes)
create table if not exists public.evaluation_results (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  evaluation_name text not null,
  eval_type text not null check (eval_type in ('final', 'modulo', 'reto')),
  module_id text,
  total_questions integer not null check (total_questions > 0),
  correct_answers integer not null check (correct_answers >= 0),
  incorrect_answers integer not null check (incorrect_answers >= 0),
  grade_score numeric(3,1) not null check (grade_score >= 1.0 and grade_score <= 5.0),
  percentage integer not null check (percentage between 0 and 100),
  module_breakdown jsonb,
  question_details jsonb,
  last_admin_correction jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_eval_results_student on public.evaluation_results(student_id, created_at desc);

-- 4. PROGRESO DEL VIDEOJUEGO MECHANIC VALLEY
create table if not exists public.game_progress (
  student_id uuid primary key references public.profiles(id) on delete cascade,
  save_state jsonb not null default '{}'::jsonb,
  level integer not null default 1 check (level >= 1),
  xp integer not null default 0 check (xp >= 0),
  coins integer not null default 50 check (coins >= 0),
  completed_missions text[] not null default '{}',
  completed_constructions text[] not null default '{}',
  completed_minigames text[] not null default '{}',
  earned_badges text[] not null default '{}',
  updated_at timestamptz not null default now()
);

-- 5. REGISTRO DE ACTIVIDADES EDUCATIVAS DEL VIDEOJUEGO (Misiones, Construcciones, Minijuegos)
create table if not exists public.game_activity_results (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  activity_key text not null,
  name text not null,
  kind text not null check (kind in ('mision', 'construccion', 'minijuego')),
  topic text not null,
  total_questions integer not null check (total_questions > 0),
  correct_answers integer not null check (correct_answers >= 0),
  incorrect_answers integer not null check (incorrect_answers >= 0),
  score_percent integer not null check (score_percent between 0 and 100),
  grade_score numeric(3,1) not null check (grade_score >= 1.0 and grade_score <= 5.0),
  xp_earned integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_game_activity_student on public.game_activity_results(student_id, created_at desc);

-- 6. AUDITORÍA ADMINISTRATIVA DE CORRECCIONES (Prohibido modificar notas en silencio)
create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id),
  teacher_name text not null,
  evaluation_id uuid not null references public.evaluation_results(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  previous_grade numeric(3,1) not null,
  new_grade numeric(3,1) not null,
  previous_percentage integer not null,
  new_percentage integer not null,
  reason text not null check (char_length(trim(reason)) >= 5),
  created_at timestamptz not null default now()
);

-- ============================================================================
-- FUNCIONES AUXILIARES Y PROTECCIÓN ANTI-ESCALAMIENTO DE PRIVILEGIOS
-- ============================================================================

create or replace function public.is_active_teacher()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'teacher'
      and account_status = 'activo'
  );
$$;

-- Evita que un estudiante cambie su propio rol o estado de cuenta mediante API directa
create or replace function public.prevent_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_active_teacher() then
    new.role := old.role;
    new.account_status := old.account_status;
    new.teacher_observation := old.teacher_observation;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_prevent_role_escalation on public.profiles;
create trigger trg_prevent_role_escalation
before update on public.profiles
for each row execute function public.prevent_role_escalation();

-- ============================================================================
-- POLÍTICAS DE SEGURIDAD ROW LEVEL SECURITY (RLS)
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.student_progress enable row level security;
alter table public.evaluation_results enable row level security;
alter table public.game_progress enable row level security;
alter table public.game_activity_results enable row level security;
alter table public.admin_audit_logs enable row level security;

-- PROFILES:
-- El estudiante ve solo su perfil; el docente activo ve todos.
create policy "profiles_select_own_or_teacher" on public.profiles
for select using (id = auth.uid() or public.is_active_teacher());

-- Un nuevo usuario solo puede registrarse como 'student' activo (nunca auto-asignarse 'teacher')
create policy "profiles_insert_student_only" on public.profiles
for insert with check (
  (id = auth.uid() and role = 'student' and account_status = 'activo')
  or public.is_active_teacher()
);

-- Actualización: propia (sujeta a trigger anti-escalamiento) o por docente
create policy "profiles_update_own_or_teacher" on public.profiles
for update using (id = auth.uid() or public.is_active_teacher())
with check (id = auth.uid() or public.is_active_teacher());

-- Eliminación: únicamente por docente autorizado
create policy "profiles_delete_teacher_only" on public.profiles
for delete using (public.is_active_teacher());

-- STUDENT_PROGRESS:
create policy "progress_select_own_or_teacher" on public.student_progress
for select using (student_id = auth.uid() or public.is_active_teacher());

create policy "progress_insert_own_or_teacher" on public.student_progress
for insert with check (student_id = auth.uid() or public.is_active_teacher());

create policy "progress_update_own_or_teacher" on public.student_progress
for update using (student_id = auth.uid() or public.is_active_teacher())
with check (student_id = auth.uid() or public.is_active_teacher());

-- EVALUATION_RESULTS (Estudiantes solo leen e insertan sus nuevos intentos; NUNCA editan ni borran historial):
create policy "evals_select_own_or_teacher" on public.evaluation_results
for select using (student_id = auth.uid() or public.is_active_teacher());

create policy "evals_insert_own" on public.evaluation_results
for insert with check (student_id = auth.uid() or public.is_active_teacher());

create policy "evals_update_teacher_only" on public.evaluation_results
for update using (public.is_active_teacher())
with check (public.is_active_teacher());

-- GAME_PROGRESS:
create policy "game_progress_select_own_or_teacher" on public.game_progress
for select using (student_id = auth.uid() or public.is_active_teacher());

create policy "game_progress_insert_own_or_teacher" on public.game_progress
for insert with check (student_id = auth.uid() or public.is_active_teacher());

create policy "game_progress_update_own_or_teacher" on public.game_progress
for update using (student_id = auth.uid() or public.is_active_teacher())
with check (student_id = auth.uid() or public.is_active_teacher());

-- GAME_ACTIVITY_RESULTS:
create policy "game_activity_select_own_or_teacher" on public.game_activity_results
for select using (student_id = auth.uid() or public.is_active_teacher());

create policy "game_activity_insert_own" on public.game_activity_results
for insert with check (student_id = auth.uid() or public.is_active_teacher());

-- ADMIN_AUDIT_LOGS (Solo visibles e insertables por docentes autorizados):
create policy "audit_select_teacher_only" on public.admin_audit_logs
for select using (public.is_active_teacher());

create policy "audit_insert_teacher_only" on public.admin_audit_logs
for insert with check (public.is_active_teacher() and teacher_id = auth.uid());
