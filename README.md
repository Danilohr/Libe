# LIBE – Libras e Bem-Estar

`CURSO: Análise e Desenvolvimento de Sistemas`

`DISCIPLINA: Trabalho Interdisciplinar: Aplicações Inovadoras`

`SEMESTRE: 2026/2`

O projeto **LIBE – Libras e Bem-Estar** é uma plataforma web de inclusão, acessibilidade e interação da comunidade surda. O sistema reúne conteúdos educativos em Libras, agendamento de atendimentos com profissionais (psicólogos, fonoaudiólogos e professores intérpretes) e um feed da comunidade.

O principal problema identificado é que a maioria dos conteúdos digitais utiliza apenas legendas em português, o que não atende plenamente todas as pessoas surdas, principalmente aquelas que utilizam a **Libras como primeira língua** e podem ter dificuldades com o português escrito. A LIBE contribui para a redução dessa barreira, oferecendo conteúdos mais acessíveis, atendimentos remotos e inclusão digital.

## Deploy, repositório e vídeo

| Item | Link |
|------|------|
| **Aplicação (Vercel)** | https://psg-ads-2026-2-p5-tiai-psg-ads-2026.vercel.app/ |
| **Repositório GitHub** | https://github.com/ICEI-PUC-Minas-PSG-ADS-TI/psg-ads-2026-2-p5-tiai-psg-ads-2026-2-p5-tiai-Libe.git |
| **Vídeo de demonstração** | https://youtu.be/Qcu-yNWWkoU |

[![Vídeo de demonstração do LIBE](https://img.youtube.com/vi/Qcu-yNWWkoU/hqdefault.jpg)](https://youtu.be/Qcu-yNWWkoU)

## ODS Alinhados

- **ODS 3 – Saúde e Bem-Estar:** promover o acesso a serviços e informações relacionadas à saúde, incluindo o acompanhamento de intérpretes em atendimentos remotos.
- **ODS 4 – Educação de Qualidade:** oferecer conteúdos, cursos e oportunidades de aprendizagem acessíveis à comunidade surda.
- **ODS 10 – Redução das Desigualdades:** promover inclusão, acessibilidade e maior participação social das pessoas surdas.

## Integrantes

- Maria - 
- Gabriela - 
- Gabriel - 
- Danilo - 
- João - 

## Orientador

- Juliana Padilha

## Funcionalidades Principais

- Cadastro e login de usuários (aluno, profissional e administrador);
- Recuperação de senha;
- Moderação de cadastros de profissionais e gestão de aulas gravadas;
- Feed da comunidade, com publicações, curtidas e comentários em tempo real;
- Perfil do aluno e do profissional;
- Listagem de profissionais, agenda e agendamento de consultas (social ou particular);
- IntérpreteJá (solicitação de atendimento imediato);
- Chamada de vídeo por sala Jitsi;
- Painel do profissional com indicadores e gráficos de atendimento.

## Público-Alvo

A plataforma é destinada principalmente à comunidade surda, pessoas que utilizam Libras, familiares, ouvintes interessados em aprender Libras, intérpretes e profissionais que desejam promover maior acessibilidade e inclusão.

## Tecnologias Utilizadas

- **Front-end:** React + Vite (aplicação web)
- **Back-end / banco:** Supabase (PostgreSQL, Auth, Storage e Realtime)
- **Videochamada:** Jitsi Meet
- **Pagamentos (sandbox):** Stripe
- **Acessibilidade:** widget VLibras
- **Hospedagem:** Vercel

## Instruções de utilização

### Variáveis de ambiente (Supabase)

As credenciais do Supabase **não** ficam no código. Use um arquivo `.env` na raiz do projeto (já ignorado pelo Git).

1. Copie o modelo:
   ```bash
   cp .env.example .env
   ```
2. Preencha com os valores do painel do Supabase (**Project Settings → API**):
   ```env
   VITE_SUPABASE_URL=https://seu-projeto.supabase.co
   VITE_SUPABASE_ANON_KEY=sua_anon_key_aqui
   ```
3. Reinicie o servidor Vite após alterar o `.env`.

O client em `src/services/supabase.js` lê essas variáveis via `import.meta.env`. Sem elas, a aplicação lança erro ao iniciar.

> Não commite o `.env`. O arquivo `.env.example` (só com placeholders) pode ser versionado.

# Documentação

<ol>
<li><a href="docs/1-Contexto.md">Documentação de Contexto</a></li>
<li><a href="docs/2-Planejamento-Projeto.md">Planejamento do Projeto</a></li>
<li><a href="docs/3-Especificação.md">Especificação do Projeto</a></li>
<li><a href="docs/4-Projeto-Solucao.md">Projeto da Solução</a></li>
<li><a href="docs/5-Interface-Sistema.md">Interface do Sistema</a></li>
<li><a href="docs/6-Conclusão.md">Conclusão</a></li>
<li><a href="docs/7-Referências.md">Referências</a></li>
</ol>

# Código

<li><a href="src/README.md">Código Fonte</a></li>

# Apresentação

<li><a href="docs/apresentacao/README.md">Apresentação da Solução</a></li>

## Histórico de versões

- **1.0.0**
  - Entrega final: aplicação web em produção (Vercel), vídeo de demonstração e documentação consolidada.
- **0.1.0**
  - Criação da documentação inicial do projeto LIBE – Libras e Bem-Estar.
  - Definição do problema social e das funcionalidades iniciais.
  - Definição dos ODS alinhados ao projeto.
  - Início do planejamento e desenvolvimento da aplicação.
