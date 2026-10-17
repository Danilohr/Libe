Banco de dados foi criado utilizando o Supabase (Postgresql).
[Link](https://supabase.com/dashboard/project/seu-projeto)
String de conexão fornecida para o time:

```
postgresql://postgres.seu-projeto:[YOUR-PASSWORD]@aws-0-us-east-1.pooler.supabase.com:6543/postgres
```

## Arquivo .sql

```sql
-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.profiles (
  id uuid NOT NULL,
  nome_completo text NOT NULL,
  email text NOT NULL,
  tipo text NOT NULL,
  especialidade text,
  documento_url text,
  status text NOT NULL DEFAULT 'pendente'::text,
  created_at timestamp with time zone NOT NULL DEFAULT timezone('utc'::text, now()),
  foto_url text,
  telefone text,
  cidade text,
  data_nascimento date,
  motivo_rejeicao text,
  avatar_url text,
  CONSTRAINT profiles_pkey PRIMARY KEY (id),
  CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id)
);
CREATE TABLE public.providers (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL UNIQUE,
  kind text NOT NULL CHECK (kind = ANY (ARRAY['professional'::text, 'interpreter'::text])),
  specialty text,
  bio text,
  is_available boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  formacao text,
  experiencia text,
  servicos text,
  CONSTRAINT providers_pkey PRIMARY KEY (id),
  CONSTRAINT providers_profile_id_fkey FOREIGN KEY (profile_id) REFERENCES public.profiles(id)
);
CREATE TABLE public.call_sessions (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  created_by uuid NOT NULL,
  provider_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'pending'::text CHECK (status = ANY (ARRAY['pending'::text, 'active'::text, 'ended'::text])),
  room_url text,
  started_at timestamp with time zone,
  ended_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT call_sessions_pkey PRIMARY KEY (id),
  CONSTRAINT call_sessions_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.profiles(id),
  CONSTRAINT call_sessions_provider_id_fkey FOREIGN KEY (provider_id) REFERENCES public.providers(id)
);
CREATE TABLE public.aulas_gravadas (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  titulo text NOT NULL,
  descricao text,
  youtube_url text NOT NULL,
  CONSTRAINT aulas_gravadas_pkey PRIMARY KEY (id)
);
CREATE TABLE public.profissionais (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  tipo text NOT NULL CHECK (tipo = ANY (ARRAY['profissional'::text, 'interprete'::text])),
  especialidade text NOT NULL,
  disponivel boolean NOT NULL DEFAULT true,
  criado_em timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT profissionais_pkey PRIMARY KEY (id)
);
CREATE TABLE public.provider_reviews (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  provider_id uuid NOT NULL,
  reviewer_id uuid NOT NULL,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT provider_reviews_pkey PRIMARY KEY (id),
  CONSTRAINT provider_reviews_provider_id_fkey FOREIGN KEY (provider_id) REFERENCES public.providers(id),
  CONSTRAINT provider_reviews_reviewer_id_fkey FOREIGN KEY (reviewer_id) REFERENCES public.profiles(id)
);
CREATE TABLE public.agendas (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  profissional_id uuid NOT NULL,
  data date NOT NULL,
  horario_inicio time without time zone NOT NULL,
  horario_fim time without time zone NOT NULL,
  status text DEFAULT 'disponivel'::text CHECK (status = ANY (ARRAY['disponivel'::text, 'ocupado'::text, 'fechado'::text])),
  created_at timestamp with time zone NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT agendas_pkey PRIMARY KEY (id),
  CONSTRAINT agendas_profissional_id_fkey FOREIGN KEY (profissional_id) REFERENCES public.profiles(id)
);
CREATE TABLE public.posts (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  autor_id uuid NOT NULL,
  conteudo text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT timezone('utc'::text, now()),
  imagem_url text,
  CONSTRAINT posts_pkey PRIMARY KEY (id),
  CONSTRAINT posts_autor_id_fkey FOREIGN KEY (autor_id) REFERENCES public.profiles(id)
);
CREATE TABLE public.comentarios (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL,
  autor_id uuid NOT NULL,
  comentario text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT comentarios_pkey PRIMARY KEY (id),
  CONSTRAINT comentarios_post_id_fkey FOREIGN KEY (post_id) REFERENCES public.posts(id),
  CONSTRAINT comentarios_autor_id_fkey FOREIGN KEY (autor_id) REFERENCES public.profiles(id)
);
CREATE TABLE public.curtidas (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL,
  user_id uuid NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT curtidas_pkey PRIMARY KEY (id),
  CONSTRAINT curtidas_post_id_fkey FOREIGN KEY (post_id) REFERENCES public.posts(id),
  CONSTRAINT curtidas_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id)
);
CREATE TABLE public.solicitacoes_chamada (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  aluno_id uuid,
  aluno_nome text,
  profissional_id uuid,
  assunto text,
  status text DEFAULT 'pendente'::text,
  meet_link text,
  created_at timestamp with time zone NOT NULL DEFAULT timezone('utc'::text, now()),
  CONSTRAINT solicitacoes_chamada_pkey PRIMARY KEY (id),
  CONSTRAINT solicitacoes_chamada_aluno_id_fkey FOREIGN KEY (aluno_id) REFERENCES auth.users(id),
  CONSTRAINT solicitacoes_chamada_profissional_id_fkey FOREIGN KEY (profissional_id) REFERENCES auth.users(id)
);
create table if not exists public.agendamentos (
  id uuid not null default gen_random_uuid(),
  aluno_id uuid not null,
  profissional_id uuid not null,
  assunto text not null,
  status text not null default 'pendente_confirmacao'::text
    check (status = any (array[
      'pendente_confirmacao'::text,
      'confirmado'::text,
      'realizado'::text,
      'cancelado'::text
    ])),
  room_url text,
  agendado_para timestamp with time zone,
  created_at timestamp with time zone not null default timezone('utc'::text, now()),
  updated_at timestamp with time zone not null default timezone('utc'::text, now()),
  constraint agendamentos_pkey primary key (id),
  constraint agendamentos_aluno_id_fkey foreign key (aluno_id) references public.profiles(id),
  constraint agendamentos_profissional_id_fkey foreign key (profissional_id) references public.profiles(id)
);

alter table public.agendamentos enable row level security;

create policy "aluno_seleciona_proprios_agendamentos"
  on public.agendamentos for select
  using (auth.uid() = aluno_id or auth.uid() = profissional_id);

create policy "aluno_insere_proprio_agendamento"
  on public.agendamentos for insert
  with check (auth.uid() = aluno_id);

create policy "participantes_atualizam_agendamento"
  on public.agendamentos for update
  using (auth.uid() = aluno_id or auth.uid() = profissional_id);
```
