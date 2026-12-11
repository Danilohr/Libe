# 4. Projeto da Solução

Esta seção descreve a arquitetura, as tecnologias, os protótipos e o modelo de dados da versão final do LIBE.

---

## 4.1 Arquitetura da Solução

A arquitetura segue o modelo de fatias verticais: cada funcionalidade percorre interface, serviços em nuvem e persistência.

**- Front-end (Web App):** React com Vite e JavaScript. Executa no navegador, com autenticação, painéis do aluno, do profissional e do administrador, feed da comunidade, agendamento e IntérpreteJá.

**- API / Back-end (Serviços Geridos):** Supabase (API REST, Auth, Storage e Realtime), sem servidor web próprio.

**- Banco de Dados:** PostgreSQL gerido pelo Supabase, com políticas de _Row Level Security_ (RLS).

**- Videochamada:** salas Jitsi Meet geradas por consulta ou solicitação imediata.

**- Hospedagem:** [Vercel](https://psg-ads-2026-2-p5-tiai-psg-ads-2026.vercel.app/).

<img width="980" alt="Arquitetura do LIBE" src="images/arquitetura.png" />

---

## 4.2 Tecnologias Utilizadas

| Dimensão               | Tecnologia Escolhida                                              |
| ---------------------- | ----------------------------------------------------------------- |
| Banco de Dados (SGBD)  | PostgreSQL (via Supabase)                                         |
| Back-end (API)         | Supabase Auth, API REST, Storage e Realtime                       |
| Front-end              | React, Vite, JavaScript, HTML5 e CSS3 (Web App)                   |
| Videochamada           | Jitsi Meet (`meet.jit.si`)                                        |
| Pagamentos             | Stripe (sandbox)                                                  |
| Acessibilidade         | Widget VLibras                                                    |
| Hospedagem / Deploy    | [Vercel](https://psg-ads-2026-2-p5-tiai-psg-ads-2026.vercel.app/) |
| Gestão e Versionamento | GitHub, Git e GitHub Projects (Kanban)                            |

---

## 4.3 Wireframes ou Mockups (Sprint 2)

Os protótipos abaixo foram elaborados na Sprint 2 e associam telas a requisitos e histórias de usuário. A interface real, com screenshots do sistema em funcionamento, está na [Seção 5](./5-Interface-Sistema.md).

**1. Tela de Cadastro (RF-01 / RF-07)**  
História associada: Como usuário, quero criar uma conta informando nome, e-mail e senha para poder acessar o sistema.

Descrição: A interface contempla os campos exigidos pelo RF-01 e valida o preenchimento obrigatório no front-end antes da persistência no Supabase.

<img width="900" alt="Tela de Cadastro" src="images/Telas-perfil/criaconta.png" />

**2. Tela de Login / Autenticação (RF-02)**  
História associada: Como usuário cadastrado, quero me autenticar no sistema utilizando e-mail e senha para acessar o painel.

Descrição: Interface de acesso que valida as credenciais contra a API de autenticação do Supabase e redireciona para o painel correspondente ao tipo de perfil.

<img width="900" alt="Tela de Login" src="images/Telas-perfil/login.png" />

**3. Tela de Recuperação / Redefinição de Senha**  
História associada: Como usuário, quero recuperar ou redefinir a senha caso a tenha esquecido, garantindo o acesso contínuo à conta.

Descrição: Interface que envia instruções de recuperação para o e-mail cadastrado e permite definir uma nova senha.

<img width="900" alt="Tela de Recuperação de Senha" src="images/Telas-perfil/recuperasenha.png" />

**4. Tela – Diretório de Profissionais (RF-03 e RF-04)**  
História associada: Como usuário, quero visualizar os profissionais aprovados e filtrar por especialidade para encontrar o atendimento desejado.

Descrição: A tela exibe cards com nome, especialidade e disponibilidade. O filtro por especialidade (Fonoaudiólogo(a), Professor(a) intérprete e Psicólogo(a)) corresponde ao RF-04 da versão final; o mockup da Sprint 2 ainda usava as abas "Profissionais" e "Intérpretes".

<img width="900" alt="Diretório de Profissionais" src="images/Telas-perfil/profissionais.png" />

**5. Tela – Filtro por especialidade (RF-04)**  
História associada: Como usuário, quero filtrar a lista por especialidade para encontrar mais facilmente o atendimento desejado.

Descrição: Protótipo da Sprint 2 com o recorte "Profissionais". Na versão final, o filtro equivalente é por especialidade.

<img width="900" alt="Filtro por especialidade" src="images/Telas-perfil/profissionais.png" />

**6. Tela – Recorte de intérpretes (RF-04)**  
História associada: Como usuário, quero localizar intérpretes de Libras para o atendimento desejado.

Descrição: Protótipo da Sprint 2. Na versão final, o Professor(a) intérprete é uma especialidade da listagem unificada de profissionais.

<img width="900" alt="Profissionais intérpretes na listagem" src="images/Telas-perfil/profissionais.png" />

---

## 4.4 Modelagem de Dados

O sistema persiste dados no PostgreSQL do Supabase. A documentação do banco acompanhou a entrega contínua nas Sprints 2 a 4.

### 4.4.1 Script Físico

O script do esquema relacional está em [`src/db/schema.sql`](../src/db/schema.sql). A tabela `auth.users` é nativa do Supabase Auth; o aplicativo usa `public.profiles` (e tabelas relacionadas) como extensão do cadastro.

### 4.4.2 Representação do Modelo Físico de Dados

O diagrama representa o banco implementado (perfis, agenda, agendamentos, feed, aulas e sessões de chamada).

![Diagrama físico](./images/4-diagrama-físico.png)
