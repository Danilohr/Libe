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

-- ============================================================
-- 5. PROFISSIONAIS
-- ============================================================

create table public.profissionais (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  tipo text not null check (tipo in ('profissional', 'interprete')),
  especialidade text not null,
  disponivel boolean not null default true,
  criado_em timestamptz not null default now()
);


-- ============================================================
-- 6. USUÁRIOS (TABELA DEFAULT)
-- ============================================================

create table auth.users (
  instance_id uuid null,
  id uuid not null,
  aud character varying(255) null,
  role character varying(255) null,
  email character varying(255) null,
  encrypted_password character varying(255) null,
  email_confirmed_at timestamp with time zone null,
  invited_at timestamp with time zone null,
  confirmation_token character varying(255) null,
  confirmation_sent_at timestamp with time zone null,
  recovery_token character varying(255) null,
  recovery_sent_at timestamp with time zone null,
  email_change_token_new character varying(255) null,
  email_change character varying(255) null,
  email_change_sent_at timestamp with time zone null,
  last_sign_in_at timestamp with time zone null,
  raw_app_meta_data jsonb null,
  raw_user_meta_data jsonb null,
  is_super_admin boolean null,
  created_at timestamp with time zone null,
  updated_at timestamp with time zone null,
  phone text null default null::character varying,
  phone_confirmed_at timestamp with time zone null,
  phone_change text null default ''::character varying,
  phone_change_token character varying(255) null default ''::character varying,
  phone_change_sent_at timestamp with time zone null,
  confirmed_at timestamp with time zone GENERATED ALWAYS as (LEAST(email_confirmed_at, phone_confirmed_at)) STORED null,
  email_change_token_current character varying(255) null default ''::character varying,
  email_change_confirm_status smallint null default 0,
  banned_until timestamp with time zone null,
  reauthentication_token character varying(255) null default ''::character varying,
  reauthentication_sent_at timestamp with time zone null,
  is_sso_user boolean not null default false,
  deleted_at timestamp with time zone null,
  is_anonymous boolean not null default false,
  constraint users_pkey primary key (id),
  constraint users_phone_key unique (phone),
  constraint users_email_change_confirm_status_check check (
    (
      (email_change_confirm_status >= 0)
      and (email_change_confirm_status <= 2)
    )
  )
) TABLESPACE pg_default;

create index IF not exists users_instance_id_idx on auth.users using btree (instance_id) TABLESPACE pg_default;

create index IF not exists users_instance_id_email_idx on auth.users using btree (instance_id, lower((email)::text)) TABLESPACE pg_default;

create unique INDEX IF not exists confirmation_token_idx on auth.users using btree (confirmation_token) TABLESPACE pg_default
where
  ((confirmation_token)::text !~ '^[0-9 ]*$'::text);

create unique INDEX IF not exists recovery_token_idx on auth.users using btree (recovery_token) TABLESPACE pg_default
where
  ((recovery_token)::text !~ '^[0-9 ]*$'::text);

create unique INDEX IF not exists email_change_token_current_idx on auth.users using btree (email_change_token_current) TABLESPACE pg_default
where
  (
    (email_change_token_current)::text !~ '^[0-9 ]*$'::text
  );

create unique INDEX IF not exists email_change_token_new_idx on auth.users using btree (email_change_token_new) TABLESPACE pg_default
where
  (
    (email_change_token_new)::text !~ '^[0-9 ]*$'::text
  );

create unique INDEX IF not exists reauthentication_token_idx on auth.users using btree (reauthentication_token) TABLESPACE pg_default
where
  (
    (reauthentication_token)::text !~ '^[0-9 ]*$'::text
  );

create unique INDEX IF not exists users_email_partial_key on auth.users using btree (email) TABLESPACE pg_default
where
  (is_sso_user = false);

create index IF not exists users_is_anonymous_idx on auth.users using btree (is_anonymous) TABLESPACE pg_default;

create index IF not exists idx_users_email on auth.users using btree (email) TABLESPACE pg_default;

create index IF not exists idx_users_created_at_desc on auth.users using btree (created_at desc) TABLESPACE pg_default;

create index IF not exists idx_users_last_sign_in_at_desc on auth.users using btree (last_sign_in_at desc) TABLESPACE pg_default;

create index IF not exists idx_users_name on auth.users using btree (((raw_user_meta_data ->> 'name'::text))) TABLESPACE pg_default
where
  ((raw_user_meta_data ->> 'name'::text) is not null);

```
