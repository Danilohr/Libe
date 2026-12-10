# 5. Interface do Sistema

> ⚠️ **Aviso aos Squads:**
> Diferente da Seção 4 (onde vocês colocaram os wireframes/Mockups), esta seção é o **Portfólio Visual** do software real. Aqui devem constar apenas as capturas de tela (screenshots) do **sistema já codificado e funcionando**.

Esta seção apresenta as telas reais da aplicação LIBE em funcionamento, organizadas de acordo com a Sprint em que cada funcionalidade (Fatia Vertical) foi entregue. Todas as telas contam com o widget de tradução para Libras, acessível pelo botão fixo no canto direito da tela.

---

## 5.1. Galeria de Telas (Por Sprint)

---

### 🟢 Sprint 1: Hello World / Tela Inicial

#### Login

**Funcionalidade:** Autenticação de Usuários.

**Descrição:** Ponto de entrada do sistema. A tela apresenta, à esquerda, um painel institucional com a proposta da plataforma e, à direita, o formulário de acesso, em que o usuário informa e-mail e senha. A partir dela é possível seguir para a recuperação de senha ou para a criação de uma nova conta.

<p align="center">
  <img width="900" alt="Tela de Login" src="images/Telas-perfil/login.png" />
</p>

#### Recuperação de Senha

**Funcionalidade:** Recuperação de Acesso.

**Descrição:** O usuário informa o e-mail cadastrado e recebe um link para redefinir a senha. A tela também oferece um atalho para voltar ao login.

<p align="center">
  <img width="900" alt="Tela de Recuperação de Senha" src="images/Telas-perfil/recuperasenha.png" />
</p>

---

### 🟡 Sprint 2: MVP (Primeira Fatia Vertical)

#### Criação de Conta

**Funcionalidade:** Cadastro de Usuários.

**Descrição:** Formulário de cadastro em que o usuário informa nome completo, e-mail e senha (mínimo de 6 caracteres) e escolhe como vai utilizar a plataforma, por exemplo como aluno/paciente ou como profissional. Os dados são validados antes do envio e armazenados no Supabase. Cadastros de profissionais ficam pendentes até a aprovação do administrador.

<p align="center">
  <img width="900" alt="Tela de Criação de Conta" src="images/Telas-perfil/criaconta.png" />
</p>

#### Meu Perfil

**Funcionalidade:** Gestão do Perfil do Usuário.

**Descrição:** O usuário autenticado visualiza e atualiza seus dados cadastrais. A tela permite alterar a foto de perfil (JPG ou PNG, com limite de 2 MB), que passa a ser exibida no cabeçalho do sistema, e editar nome completo, telefone, cidade e data de nascimento. Os campos obrigatórios são sinalizados com asterisco, e o e-mail é exibido apenas para consulta, por estar vinculado à autenticação da conta. O botão "Salvar" grava as alterações no Supabase e o botão "Sair da conta" encerra a sessão.

<p align="center">
  <img width="900" alt="Tela Meu Perfil" src="images/Telas-perfil/meuperfil.png" />
</p>

---

### 🔵 Sprint 3: Core (Regras de Negócio)

#### Meus Conteúdos

**Funcionalidade:** Conteúdos Educativos em Libras (Tela Inicial do Aluno).

**Descrição:** Tela inicial do aluno, com a sidebar de navegação e as aulas gravadas de Libras carregadas do Supabase e organizadas por nível. Cada vídeo é exibido em um card com a thumbnail gerada automaticamente a partir do YouTube, o título e a descrição resumida, que pode ser expandida pela opção "Ver mais".

<p align="center">
  <img width="900" alt="Tela Meus Conteúdos" src="images/Telas-perfil/meusconteudos.png" />
</p>

#### Tela Inicial do Profissional

**Funcionalidade:** Painel do Profissional.

**Descrição:** Tela inicial do profissional com indicadores (KPIs) de consultas, relógio em tempo real e a lista das próximas consultas do dia.

<p align="center">
  <img width="900" alt="Tela Inicial do Profissional" src="images/home_prof_v2.png" />
</p>

#### Minhas Consultas

**Funcionalidade:** Acompanhamento de Consultas do Aluno.

**Descrição:** O aluno acompanha seus agendamentos e o histórico de atendimentos, podendo filtrar a listagem por status (Todos, Agendados, Realizados e Cancelados). Nas consultas confirmadas que possuem link de sala, fica disponível a opção de entrar na chamada de vídeo. Quando não há consultas para o filtro selecionado, o sistema exibe uma mensagem informativa.

<p align="center">
  <img width="900" alt="Tela Minhas Consultas" src="images/Telas-perfil/minhasconsultas.png" />
</p>

---

### 🔴 Sprint 4: Entrega Final

#### Feed da Comunidade

**Funcionalidade:** Feed da Comunidade, Publicações Multimídia e Interações Sociais em Tempo Real.

**Descrição:** Módulo de rede social onde profissionais aprovados publicam conteúdos com texto e imagem, identificados pelo nome, especialidade e data da publicação. Os usuários interagem por meio de curtidas instantâneas e comentários exibidos em tempo real.

<p align="center">
  <img width="900" alt="Feed da Comunidade" src="images/Telas-perfil/feedcomunidade.png" />
</p>

#### Profissionais & Agendar

**Funcionalidade:** Listagem de Profissionais e Agendamento de Consultas.

**Descrição:** O aluno visualiza os profissionais aprovados em cards com foto, nome, especialidade e uma breve apresentação. É possível pesquisar pelo nome e filtrar por especialidade (Fonoaudiólogo(a), Professor(a) intérprete e Psicólogo(a)). Pelo botão "Ver Horários", o aluno consulta os horários abertos na agenda do profissional e realiza o agendamento.

<p align="center">
  <img width="900" alt="Tela Profissionais e Agendamento" src="images/Telas-perfil/profissionais.png" />
</p>

#### IntérpreteJá

**Funcionalidade:** Solicitação de Atendimento Imediato.

**Descrição:** A tela apresenta o passo a passo do atendimento imediato: escolher um profissional disponível, selecionar o assunto da chamada e aguardar o aceite em tempo real. Quando não há intérprete disponível no momento, o sistema exibe um aviso e oferece um atalho para agendar uma consulta formal.

<p align="center">
  <img width="900" alt="Tela IntérpreteJá" src="images/Telas-perfil/interpreteja.png" />
</p>

---

### Painel do Administrador

Telas de uso exclusivo do administrador da plataforma, responsável por moderar o cadastro de profissionais e gerenciar as aulas gravadas exibidas aos alunos.

#### Aprovação de Profissionais (Pendentes)

**Funcionalidade:** Moderação de Cadastros de Profissionais.

**Descrição:** Tela inicial do administrador, com a sidebar de navegação e a lista de profissionais que aguardam análise na aba "Pendentes". Cada cadastro exibe nome, e-mail, especialidade e o acesso seguro ao documento comprobatório, gerado por link temporário. Quando o profissional não anexou documento, o sistema exibe um aviso em destaque. Em cada cadastro, o administrador pode aprovar o profissional ou solicitar ajuste. Também é possível pesquisar por nome ou e-mail e filtrar por especialidade.

<p align="center">
  <img width="900" alt="Tela de Aprovação de Profissionais - Pendentes" src="images/Telas-admin/aprovacaoProfiPendentes.png" />
</p>

#### Aprovação de Profissionais (Finalizados)

**Funcionalidade:** Histórico de Profissionais Aprovados.

**Descrição:** A aba "Finalizados" reúne os profissionais cujo cadastro já foi aprovado, identificados pela etiqueta "APROVADO". O administrador mantém acesso ao documento comprobatório e aos filtros de busca por nome, e-mail e especialidade. A tela também mostra o contador de cadastros em cada aba (Pendentes, Aguardando Ajuste e Finalizados).

<p align="center">
  <img width="900" alt="Tela de Aprovação de Profissionais - Finalizados" src="images/Telas-admin/aprovacaoProfiFinalizado.png" />
</p>

#### Gestão de Aulas

**Funcionalidade:** Cadastro e Listagem de Aulas Gravadas.

**Descrição:** O administrador publica novas aulas de Libras preenchendo título, descrição e o link do vídeo no YouTube. As aulas cadastradas aparecem na lista ao lado, com título, descrição e o atalho para assistir ao vídeo, e passam a ser exibidas na tela "Meus Conteúdos" dos alunos. O sistema mostra a quantidade total de aulas já cadastradas.

<p align="center">
  <img width="900" alt="Tela de Gestão de Aulas" src="images/Telas-admin/gestaoaulas.png" />
</p>


---

### Painel do Profissional

Telas de uso exclusivo do profissional aprovado, com acompanhamento dos atendimentos, gestão da agenda e do plantão, consultas agendadas, participação no feed da comunidade e edição do perfil profissional.

#### Início (Home)

**Funcionalidade:** Painel Inicial do Profissional.

**Descrição:** Tela inicial do profissional, com saudação personalizada, relógio em tempo real e o resumo do atendimento em quatro indicadores (KPIs): consultas do dia, próximas consultas dos próximos 7 dias, taxa de realização no mês e avaliação média com o total de avaliações recebidas. Abaixo, a lista "Próximas consultas de hoje" mostra horário, nome do aluno, assunto e status de cada atendimento. O botão "Ver detalhes" expande o resumo com os gráficos.

<p align="center">
  <img width="900" alt="Tela Início do Profissional" src="images/Telas-profissional/homeprofi.png" />
</p>

#### Dashboard de Atendimentos

**Funcionalidade:** Indicadores e Gráficos de Desempenho.

**Descrição:** Ao expandir o resumo, o profissional visualiza dois gráficos. O primeiro mostra os atendimentos realizados e cancelados nas últimas 4 semanas. O segundo exibe a ocupação da agenda nos próximos 7 dias, com os horários disponíveis e ocupados por dia e o percentual total de ocupação. O botão "Recolher" volta à visão resumida, e o menu lateral também pode ser recolhido para ampliar a área de leitura.

<p align="center">
  <img width="900" alt="Dashboard do Painel do Profissional" src="images/Telas-profissional/dashboard-painelprofissional.png" />
</p>

#### Meus Horários & Plantão

**Funcionalidade:** Gestão de Agenda e Plantão IntérpreteJá.

**Descrição:** No topo, o profissional ativa ou desativa o plantão do IntérpreteJá, que o torna disponível para chamadas imediatas de alunos, e define a faixa de horário do plantão. Logo abaixo, o formulário "Novo Horário" permite abrir um horário informando data, início, fim e o tipo de atendimento (Social, gratuito, ou Particular, com valor definido). Os horários cadastrados aparecem em lista, filtrável por mês e com paginação, identificados como Disponível ou Ocupado. Nos horários livres é possível fechar ou reabrir o horário, e todos podem ser excluídos.

<p align="center">
  <img width="900" alt="Tela Meus Horários e Plantão" src="images/Telas-profissional/horariosplantao.png" />
</p>

#### Consultas Agendadas

**Funcionalidade:** Acompanhamento das Consultas Reservadas pelos Alunos.

**Descrição:** O profissional acompanha todas as consultas marcadas pelos alunos, com nome, e-mail, telefone (quando informado), assunto, horário e o tipo de atendimento (Social ou Particular, com valor). A listagem pode ser filtrada por status (Todas, Agendadas, Realizadas e Canceladas) e por data. As consultas cujo horário já passou são classificadas automaticamente como realizadas.

##### Todas

Exibe o histórico completo, com os status Agendado, Realizado e Cancelado identificados por cor.

<p align="center">
  <img width="900" alt="Consultas Agendadas - Todas" src="images/Telas-profissional/consultaTodas.png" />
</p>

##### Agendadas

Lista as consultas futuras. Cada uma oferece o botão "Entrar na Chamada", que abre a sala de vídeo, e o botão "Cancelar".

<p align="center">
  <img width="900" alt="Consultas Agendadas - Agendadas" src="images/Telas-profissional/consultasagendadas.png" />
</p>

##### Realizadas

Reúne os atendimentos já concluídos, marcados como "Finalizado".

<p align="center">
  <img width="900" alt="Consultas Agendadas - Realizadas" src="images/Telas-profissional/consultasrealizadas.png" />
</p>

##### Canceladas

Mostra as consultas canceladas. Quando o cancelamento é feito pelo profissional, a justificativa informada fica registrada e é exibida em destaque no card, e o horário correspondente é fechado na agenda.

<p align="center">
  <img width="900" alt="Consultas Agendadas - Canceladas" src="images/Telas-profissional/consultascanceladas.png" />
</p>

#### Feed da Comunidade (Profissional)

**Funcionalidade:** Publicações e Interações do Profissional.

**Descrição:** O profissional acompanha o feed da comunidade, com publicações identificadas por nome, especialidade e data, além do número de curtidas e comentários de cada uma. Pelo botão "Nova Publicação" ele cria conteúdos novos e, nas publicações de sua autoria, pode excluí-las pelo ícone de lixeira.

<p align="center">
  <img width="900" alt="Feed da Comunidade do Profissional" src="images/Telas-profissional/feedcomunidadeProfissional.png" />
</p>

#### Nova Publicação

**Funcionalidade:** Criação de Publicações no Feed.

**Descrição:** Janela para criar uma nova publicação, com campo de texto para dicas de saúde, artigos ou novidades e área para anexar uma imagem. O botão "Publicar" envia o conteúdo ao feed, e o "X" no canto fecha a janela sem publicar.

<p align="center">
  <img width="900" alt="Tela Nova Publicação" src="images/Telas-profissional/novapublicacao.png" />
</p>

#### Meu Perfil (Profissional)

**Funcionalidade:** Gestão do Perfil Profissional.

**Descrição:** O profissional atualiza a foto e os dados pessoais (nome completo, telefone, cidade e data de nascimento), enquanto o e-mail é exibido apenas para consulta. A seção "Dados profissionais" reúne especialidade, tipo de conta, bio, formação, experiência e serviços ofertados, informações que aparecem para os alunos na tela de agendamento. A opção "Disponível para atendimentos" controla a visibilidade do profissional. O botão "Salvar" grava as alterações, e "Sair da conta" encerra a sessão.

<p align="center">
  <img width="900" alt="Tela Meu Perfil do Profissional - Dados pessoais" src="images/Telas-profissional/perfilprofissional1.png" />
</p>

<p align="center">
  <img width="900" alt="Tela Meu Perfil do Profissional - Dados profissionais" src="images/Telas-profissional/perfilprofissional2.png" />
</p>
