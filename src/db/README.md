# Banco de dados

O banco foi criado no Supabase (PostgreSQL), com autenticação em `auth.users` e as tabelas de negócio em `public` (`profiles`, `agendas`, `agendamentos`, `posts`, `aulas_gravadas`, entre outras).

O script do esquema está em [`schema.sql`](./schema.sql). Credenciais e connection strings não devem ser versionadas; use o arquivo `.env` na raiz do projeto (veja `.env.example`).
