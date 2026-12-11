# 2. Cronograma e Gestão de Papéis por Sprint

Nesta seção, a equipe registra os papéis, os prazos e o status das fatias verticais de cada Sprint. Os quadros do GitHub Projects complementam este arquivo; o preenchimento das tabelas abaixo é o registro oficial para cruzamento com o histórico de commits.

> **Regra de Organização:** Para cada *Sprint*, deverá ser criado um *Project* separado no GitHub, sendo nomeados rigidamente como **Sprint 1**, **Sprint 2**, e assim sucessivamente.
>
> **Nota sobre o Desenvolvimento:** Neste projeto, **não haverá separação rígida entre desenvolvedores *Front-end* e *Back-end***. Todos os integrantes atuarão como **Full-stack**, o que significa que o aluno responsável por pegar uma funcionalidade (História de Usuário / Requisito Funcional) deverá acompanhá-la e desenvolvê-la do início ao fim — contemplando tanto a persistência/banco de dados quanto a lógica de negócio e a interface de tela.

---

## 2.1. Divisão de Papéis por Sprint

Apresenta-se a divisão de papéis entre os membros do grupo em cada *sprint*. Como a equipe atua de forma *Full-stack* no desenvolvimento, os papéis alternam-se entre a liderança ágil, a modelagem de processos, a engenharia de dados e a codificação *ponta a ponta*.

---

### 📋 Sprint 1 — Foco: *Hello World* + Visão do Produto

| Papel | Responsável |
|-------|-------------|
| **Tech Lead & Arquiteto de Software** | Gabriel |
| **Arquiteto de Dados & DBA** | Danilo |
| **Desenvolvedor Full-stack & Especialista Técnico** | Gabriela |
| **Facilitador Ágil (Scrum Master)** | Maria |
| **Gerente de Qualidade (QA & Testes)** | João |

---

### 🔀 Sprint 2 — Foco: MVP

| Papel | Responsável |
|-------|-------------|
| **Tech Lead & Arquiteto de Software** | Gabriel |
| **Arquiteto de Dados & DBA** | Danilo |
| **Desenvolvedor Full-stack & Especialista Técnico** | Gabriela |
| **Facilitador Ágil (Scrum Master)** | Maria |
| **Gerente de Qualidade (QA & Testes)** | João |

---

### 🗄️ Sprint 3 — Foco: Regras de Negócio

| Papel | Responsável |
|-------|-------------|
| **Tech Lead & Arquiteto de Software** | Gabriel |
| **Arquiteto de Dados & DBA** | Danilo |
| **Desenvolvedor Full-stack & Especialista Técnico** | Gabriela |
| **Facilitador Ágil (Scrum Master)** | Maria |
| **Gerente de Qualidade (QA & Testes)** | João |

---

### 🏆 Sprint 4 — Foco: Conclusão da Ferramenta

| Papel | Responsável |
|-------|-------------|
| **Tech Lead & Arquiteto de Software** | Gabriel |
| **Arquiteto de Dados & DBA** | Danilo |
| **Desenvolvedor Full-stack & Especialista Técnico** | Gabriela |
| **Facilitador Ágil (Scrum Master)** | Maria |
| **Gerente de Qualidade (QA & Testes)** | João |

---

### 📦 Sprint 5 — Foco: Documentação Final, Deploy e Apresentação

| Papel | Responsável |
|-------|-------------|
| **Tech Lead & Arquiteto de Software** | Gabriel |
| **Arquiteto de Dados & DBA** | Danilo |
| **Desenvolvedor Full-stack & Especialista Técnico** | Gabriela |
| **Facilitador Ágil (Scrum Master)** | Maria |
| **Gerente de Qualidade (QA & Testes)** | João |

---

## 2.2. Quadros de Tarefas (Kanban)

Links dos GitHub Projects (complementares):

| Sprint | Link do Quadro |
|--------|----------------|
| **Sprint 1** | [Quadro da Sprint 1](https://github.com/orgs/ICEI-PUC-Minas-PSG-ADS-TI/projects/102) |
| **Sprint 2** | [Quadro da Sprint 2](https://github.com/orgs/ICEI-PUC-Minas-PSG-ADS-TI/projects/107) |
| **Sprint 3** | [Quadro da Sprint 3](https://github.com/orgs/ICEI-PUC-Minas-PSG-ADS-TI/projects/108) |
| **Sprint 4** | [Quadro da Sprint 4](https://github.com/orgs/ICEI-PUC-Minas-PSG-ADS-TI/projects/110) |

As tabelas a seguir descrevem as fatias verticais essenciais. Status **Feito** indica evidência correspondente no GitHub (código, SQL ou documentação da fatia).

### Sprint 1 — Hello World + Visão do Produto

| Tarefa | Responsável | Prazo | Status |
|--------|-------------|-------|--------|
| Visão do produto, README e contexto inicial | Maria / Gabriela | 03/09/2026 | Feito |
| Papéis por Sprint e estrutura do planejamento | Gabriel | 01/09/2026 | Feito |
| Login e cadastro com Supabase Auth | Maria | 03/09/2026 | Feito |
| Esquema inicial do banco (`profiles`, `providers`, sessões) | Danilo | 03/09/2026 | Feito |
| Link dos quadros Kanban no planejamento | João | 03/09/2026 | Feito |

### Sprint 2 — MVP

| Tarefa | Responsável | Prazo | Status |
|--------|-------------|-------|--------|
| Telas principais do app (login, cadastro, diretório) | Gabriel | 24/09/2026 | Feito |
| Requisitos e histórias do diretório de profissionais (RF-03/RF-04) | Gabriela / João | 22/09/2026 | Feito |
| Projeto da solução (arquitetura e wireframes) | Maria | 24/09/2026 | Feito |
| Script SQL (`users`, `profissionais`) | Danilo | 24/09/2026 | Feito |
| Imagens iniciais das telas | Gabriel | 24/09/2026 | Feito |

### Sprint 3 — Regras de Negócio

| Tarefa | Responsável | Prazo | Status |
|--------|-------------|-------|--------|
| Home do aluno (aulas gravadas) e home do profissional | Gabriel | 13/10/2026 | Feito |
| Perfil completo, foto e atualização da sidebar | João | 31/10/2026 | Feito |
| Tela Minhas Consultas (aluno) | Danilo | 17/10/2026 | Feito |
| Filtros, ordem A-Z e especialidades em Profissionais | Gabriela / João | 21/10/2026 | Feito |
| Schema atualizado, diagrama físico e serviços de acesso ao banco | Danilo / João | 31/10/2026 | Feito |
| Especificação das regras de negócio e telas do aluno/profissional | Maria / Gabriel | 16/10/2026 | Feito |

### Sprint 4 — Conclusão da Ferramenta

| Tarefa | Responsável | Prazo | Status |
|--------|-------------|-------|--------|
| Telas modernas, logo, perfil profissional e fluxo de agendamento | Maria | 18/11/2026 | Feito |
| Dashboard do profissional (KPIs reais, gráficos e ocupação da agenda) | Danilo | 10/12/2026 | Feito |
| Portfólio visual (screenshots por Sprint, admin e profissional) | Gabriela | 10/12/2026 | Feito |
| Conclusão, referências e RNFs da entrega | Gabriela | 10/12/2026 | Feito |

### Sprint 5 — Entregas Finais

| Tarefa | Responsável | Prazo | Status |
|--------|-------------|-------|--------|
| Deploy (Vercel), vídeo no README e e-mails dos integrantes | Danilo | 10/12/2026 | Feito |
| Screenshots finais do painel profissional e admin | Gabriela | 10/12/2026 | Feito |
| Consolidação da documentação com o código final | Equipe LIBE | 10/12/2026 | Feito |

