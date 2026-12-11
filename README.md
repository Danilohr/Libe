# LIBE – Libras e Bem-Estar

`CURSO: Análise e Desenvolvimento de Sistemas`

`DISCIPLINA: Trabalho Interdiciplinar: Aplicações Inovadoras`

`SEMESTRE: 2026/2`

O projeto **LIBE – Libras e Bem-Estar** propõe a criação de um aplicativo móvel voltado para a inclusão, acessibilidade e interação da comunidade surda. O sistema busca oferecer uma plataforma onde usuários possam acessar conteúdos em vídeo com legendas e tradução em Libras.

O principal problema identificado é que a maioria dos conteúdos digitais utiliza apenas legendas em português, o que não atende plenamente todas as pessoas surdas, principalmente aquelas que utilizam a **Libras como primeira língua** e podem ter dificuldades com o português escrito. A LIBE pretende contribuir para a redução dessa barreira, oferecendo conteúdos mais acessíveis e promovendo a inclusão digital e social.

O projeto busca, também, atendimentos online de pscicólogos e fonoaudiólogos para pessoas surdas e não surdas, através de consultas pagas e atendimentos sociais.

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

O aplicativo LIBE poderá possuir as seguintes funcionalidades:

- Cadastro e login de usuários;
- Feed com vídeos sobre diversos assuntos;
- Vídeos com legendas e tradução em Libras;
- Curtidas, reações e comentários;
- Perfil dos usuários;
- Compartilhamento de conteúdos;
- Contato com intérpretes de Libras;
- Agendamento de atendimentos online;
- Acompanhamento remoto de intérpretes em consultas e atendimentos;

## Público-Alvo

O aplicativo é destinado principalmente à comunidade surda, pessoas que utilizam Libras, familiares, ouvintes interessados em aprender Libras, intérpretes e profissionais que desejam promover maior acessibilidade e inclusão.

## Tecnologias Utilizadas

- React / React Native -> front-end
- Supabase ou Firebase -> back-end
- Apis de video (Daily.co:,Agora.io:)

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

<li><a href="presentation/README.md">Apresentação da Solução</a></li>

## Histórico de versões

- **0.1.0**
  - Criação da documentação inicial do projeto LIBE – Libras e Bem-Estar.
  - Definição do problema social e das funcionalidades iniciais.
  - Definição dos ODS alinhados ao projeto.
  - Início do planejamento e desenvolvimento da aplicação.
