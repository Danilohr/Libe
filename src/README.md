# Código-fonte — LIBE

Aplicação web em React + Vite. O back-end e o banco são o Supabase (PostgreSQL, Auth, Storage e Realtime).

## Estrutura

- `screens/` — telas (login, cadastro, aluno, profissional, administrador)
- `components/` — componentes reutilizáveis (cards, dashboard, VLibras)
- `services/` — acesso ao Supabase e regras de dados (consultas, feed, KPIs)
- `db/` — script do esquema (`schema.sql`)

## Execução local

Na raiz do repositório:

```bash
cp .env.example .env
npm install
npm run dev
```

A aplicação em produção está em https://psg-ads-2026-2-p5-tiai-psg-ads-2026.vercel.app/
