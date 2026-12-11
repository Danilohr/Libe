# AGENTS.md — LIBE

Instruções para qualquer assistente de IA (Cursor, Copilot, etc.) e referência rápida para o time.

## Contexto

Projeto acadêmico (PUC Minas) — app **LIBE** (inclusão / Libras / bem-estar).  
Stack prevista: front React/React Native + Supabase (PostgreSQL).

## Como trabalhar no código

- Prefira **componentes reutilizáveis** (UI genérica separada da lógica de tela).
- Evite duplicar a mesma lógica em várias telas: centralize helpers, client Supabase e acesso a dados.
- Mantenha arquivos **pequenos e legíveis**; uma responsabilidade por módulo quando fizer sentido.
- Siga o que já existir no repositório (pastas, nomes, estilo). Não invente estrutura paralela sem necessidade.
- Não coloque senhas, keys ou connection strings com credenciais no código versionado.

## Separação de responsabilidades

Respeite os limites e práticas SOLID, separando responsabilidades, reusabilidade e qualidade de código. (Ex: Erros de auth do cliente Supabase (`Auth session missing`, etc.) **não** devem aparecer como erro da feature; trate na camada de auth ou ignore silenciosamente na tela.)

## Commits e mudanças

- Alterações **atômicas**: um objetivo claro por commit (ex.: só SQL, só uma tela, só docs).
- Mensagens curtas e úteis (`feat:`, `fix:`, `docs:`, `db:`).
- Não misture refatoração grande com feature nova no mesmo commit.
- No Kanban da Sprint (`docs/2-Planejamento-Projeto.md`), marque **Feito** só se houver commit correspondente no GitHub.

## Escopo

- Projeto de faculdade: soluções simples e diretas; evite over-engineering.
- Não altere arquivos que não sejam necessários à tarefa pedida.
- Documentação acadêmica (`docs/`) só muda quando a tarefa pedir.
