create table if not exists public.lesson_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid default auth.uid(),


  tema text not null,
  disciplina text not null,
  faixa_etaria text not null,
  ano_serie text not null,
  duracao_min int not null check (duracao_min > 0 and duracao_min <= 300),


  habilidades_bncc text,
  objetivos_especificos text,

  -- Resultado IA
  plano_json jsonb not null,

  created_at timestamptz not null default now()
);

-- Melhorar desempenho de busca
create index if not exists idx_lesson_plans_user_id
  on public.lesson_plans (user_id);

create index if not exists idx_lesson_plans_created_at
  on public.lesson_plans (created_at desc);

-- Segurança (RLS)
alter table public.lesson_plans enable row level security;

create policy "Select own plans"
on public.lesson_plans for select
using (auth.uid() = user_id);

create policy "Insert as self"
on public.lesson_plans for insert
with check (auth.uid() = user_id or user_id is null);

create policy "Update own plans"
on public.lesson_plans for update
using (auth.uid() = user_id);

create policy "Delete own plans"
on public.lesson_plans for delete
using (auth.uid() = user_id);
