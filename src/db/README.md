Banco de dados foi criado utilizando o Supabase (Postgresql).
[Link](https://supabase.com/dashboard/project/seu-projeto)
String de conexão fornecida para o time:
```
postgresql://postgres.seu-projeto:[YOUR-PASSWORD]@aws-0-us-east-1.pooler.supabase.com:6543/postgres
```

## Arquivo .sql


```sql

-- ============================================================
-- LIBE - Libras e Bem-Estar
-- Banco de dados PostgreSQL / Supabase
-- ============================================================

-- ============================================================
-- 1. PERFIS
-- ============================================================

create table public.profiles (
  id uuid not null,
  nome_completo text not null,
  email text not null,
  tipo text not null,
  especialidade text null,
  documento_url text null,
  status text not null default 'pendente'::text,
  created_at timestamp with time zone not null default timezone ('utc'::text, now()),
  constraint profiles_pkey primary key (id),
  constraint profiles_id_fkey foreign KEY (id) references auth.users (id) on delete CASCADE
) TABLESPACE pg_default;



-- ============================================================
-- 2. PROFISSIONAIS / INTÉRPRETES
-- ============================================================

create table public.providers (
  id uuid not null default gen_random_uuid(),
  profile_id uuid not null,
  kind text not null
    check (kind in ('professional', 'interpreter')),
  specialty text null,
  bio text null,
  is_available boolean not null default true,
  created_at timestamp with time zone not null
  default now(),
  constraint providers_pkey primary key (id),
  constraint providers_profile_id_fkey foreign key (profile_id)
    references public.profiles (id) on delete cascade,
  constraint providers_profile_id_unique unique (profile_id)
);


-- ============================================================
-- 3. SESSÕES DE CHAMADA
-- ============================================================

create table public.call_sessions (
  id uuid not null default gen_random_uuid(),
  created_by uuid not null,
  provider_id uuid not null,
  status text not null default 'pending'
    check (status in ('pending', 'active', 'ended')),
  room_url text null,
  started_at timestamp with time zone null,
  ended_at timestamp with time zone null,
  created_at timestamp with time zone not null default now(),

  constraint call_sessions_pkey
  primary key (id),
  
  constraint call_sessions_created_by_fkey
  foreign key (created_by)
  references public.profiles (id)
  on delete cascade,
  
  constraint call_sessions_provider_id_fkey
  foreign key (provider_id)
  references public.providers (id)
  on delete cascade
);


-- ============================================================
-- 4. AULAS / CONTEÚDOS GRAVADOS
-- ============================================================

create table public.aulas_gravadas (
  id uuid not null default gen_random_uuid(),
  created_at timestamp with time zone not null default now(),
  titulo text not null,
  descricao text null,
  youtube_url text not null,
  constraint aulas_gravadas_pkey primary key (id)
);
```