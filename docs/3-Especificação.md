# 3. Especificações do Projeto

📌 **Pré-requisito:** Planejamento do Projeto (Cronograma e Sprints definidos).

Nesta seção serão detalhados:

- ✅ Requisitos Funcionais  
- ✅ Histórias de Usuário  
- ✅ Requisitos Não Funcionais  
- ✅ Restrições do Projeto  

O objetivo é organizar claramente as funcionalidades, qualidades e limites da solução.

---

# 3.1 Requisitos Funcionais

---

## Tabela de Requisitos Funcionais

| ID    | Descrição do Requisito | Prioridade |
|-------|------------------------|------------|
| RF-01 | O sistema deve permitir que os usuários criem uma conta informando nome, e-mail, senha | 🔴 ALTA |
| RF-02 | O sistema deve permitir a autenticação dos usuários cadastrados. | 🔴 ALTA |
| RF-03 | O sistema deve listar os profissionais aprovados, exibindo nome, especialidade e disponibilidade. | 🔴 ALTA |
| RF-04 | O sistema deve permitir filtrar a lista de profissionais por especialidade (Fonoaudiólogo(a), Professor(a) intérprete e Psicólogo(a)). | 🔴 ALTA |
| RF-05 | O sistema deve permitir o acesso à tela de chamada. | 🟡 MÉDIA |
| RF-06 | O sistema deve armazenar no banco de dados as informações fornecidas no cadastro do usuário. | 🔴 ALTA |
| RF-07 | O sistema deve validar o preenchimento dos campos obrigatórios antes de concluir o cadastro. | 🔴 ALTA |
| RF-08 | O sistema deve permitir que os profissionais registem, abram, fechem ou apaguem slots de horários de atendimento na agenda. | 🔴 ALTA |
| RF-09 | O sistema deve permitir que o usuário encerre uma chamada pela própria tela de chamada. | 🟡 MÉDIA |
| RF-10 | O sistema deve permitir que profissionais aprovados criem publicações (posts) contendo texto e suporte a upload de imagens no feed da comunidade. | 🔴 ALTA |
| RF-11 | O sistema deve permitir que o autor apague as suas próprias publicações e os respetivos ficheiros de imagem associados no storage. | 🟡 MÉDIA |
| RF-12 | O sistema deve permitir que os utilizadores autenticados deem e removam curtidas (likes) nas publicações do feed. | 🟡 MÉDIA |
| RF-13 | O sistema deve permitir que os utilizadores escrevam e visualizem comentários em tempo real nas publicações do feed. | 🔴 ALTA |
| RF-14 | O sistema deve restringir o acesso à criação de posts e moderação de documentos estritamente a perfis com status aprovado (profissionais e administradores). | 🔴 ALTA |
| RF-15 | O sistema deve exibir uma sidebar de navegação na tela inicial do aluno com acesso às seções: Meus Conteúdos, IntérpreteJá, Minhas Consultas, Feed, Profissionais e Meu Perfil. | 🔴 ALTA |
| RF-16 | O sistema deve carregar e exibir os vídeos disponíveis para o aluno a partir da tabela `aulas_gravadas` do Supabase. | 🔴 ALTA |
| RF-17 | O sistema deve exibir cards placeholder enquanto os vídeos ainda estão sendo carregados do Supabase. | 🟡 MÉDIA |
| RF-18 | O sistema deve gerar automaticamente a thumbnail dos vídeos do YouTube a partir do ID do vídeo. | 🟡 MÉDIA |
| RF-19 | O sistema deve exibir o avatar e o nome do aluno autenticado na sidebar, carregados da tabela `profiles` do Supabase. | 🔴 ALTA |
| RF-20 | O sistema deve persistir a seção ativa da navegação do aluno no localStorage para manter o estado entre recarregamentos. | 🟡 MÉDIA |
| RF-21 | O sistema deve exibir KPIs na tela inicial do profissional com as métricas: consultas do dia, próximas consultas dos 7 dias, taxa de realização no mês e avaliação média. | 🔴 ALTA |
| RF-22 | O sistema deve listar as próximas consultas do dia na tela inicial do profissional, exibindo horário, nome do aluno, assunto e status (agendada/realizada). | 🔴 ALTA |
| RF-23 | O sistema deve exibir um relógio em tempo real na tela inicial do profissional, atualizado a cada 30 segundos. | 🟡 MÉDIA |
| RF-24 | O sistema deve exibir uma mensagem informativa quando não houver consultas agendadas para o dia na tela do profissional. | 🟡 MÉDIA |
| RF-25 | O sistema deve exibir, na seção Profissionais do aluno, a lista de profissionais aprovados, apresentando em cada card o avatar, o nome, a especialidade e a disponibilidade, com opções de busca por nome, ordenação alfabética e filtro por especialidade. | 🔴 ALTA |
| RF-26 |O sistema deve permitir que o aluno, na tela IntérpreteJá, selecione o profissional e o assunto do atendimento em listas suspensas, validando o preenchimento de ambos antes do envio. | 🔴 ALTA |
| RF-27 |O sistema deve permitir que o aluno envie uma solicitação de chamada ao profissional selecionado e informá-lo de que deve aguardar o aceite.| 🔴 ALTA |
| RF-28 | O sistema deve permitir que o aluno autenticado visualize a listagem das suas consultas (agendamentos), exibindo profissional, especialidade, assunto, data/hora e status. | 🔴 ALTA |
| RF-29 | O sistema deve permitir filtrar a listagem de consultas do aluno por status (todos, agendados, realizados e cancelados). | 🔴 ALTA |
| RF-30 | O sistema deve permitir que o aluno entre na chamada de vídeo de uma consulta quando o status estiver agendado e existir um link de sala (`room_url`). | 🔴 ALTA |
| RF-31 | O sistema deve permitir que o profissional autenticado visualize os agendamentos a ele dirigidos, com aluno, assunto e status. | 🔴 ALTA |
| RF-32 | O sistema deve permitir que o profissional aceite ou recuse solicitações pendentes do IntérpreteJá. | 🔴 ALTA |
| RF-33 | O sistema deve exibir, na tela inicial do profissional, um dashboard com KPIs e gráficos de atendimentos (últimas 4 semanas) e ocupação da agenda (próximos 7 dias), com dados persistidos no Supabase. | 🔴 ALTA |
| RF-34 | O sistema deve permitir que o aluno avalie uma consulta já realizada, registrando nota que alimenta os indicadores do painel do profissional. | 🟡 MÉDIA |

---

# 3.2 Histórias de Usuário

### História 1 (relacionada ao RF-01)

Como usuário, quero criar uma conta informando meus dados para que eu possa me cadastrar no sistema.

---

### História 2 (relacionada ao RF-02)

Como usuário cadastrado, quero realizar minha autenticação para que eu possa acessar o sistema.

---

### História 3 (relacionada ao RF-03)

Como usuário, quero visualizar os profissionais aprovados cadastrados para que eu possa consultar as opções disponíveis.

---

### História 4 (relacionada ao RF-04)

Como usuário, quero filtrar a lista por especialidade para que eu possa encontrar mais facilmente o atendimento desejado.

---

### História 5 (relacionada ao RF-05)

Como usuário, quero acessar a tela de chamada para que eu possa utilizar o recurso de comunicação.

---

### História 6 (relacionada ao RF-06)

Como usuário, quero que meus dados de cadastro sejam armazenados no banco de dados para que meu cadastro fique registrado no sistema.

---

### História 7 (relacionada ao RF-07)

Como usuário, quero ser informado quando algum campo obrigatório não estiver preenchido para que eu possa corrigir os dados antes de concluir o cadastro.

---

### História 8 (relacionada ao RF-08)

Como profissional, quero registrar, abrir, fechar ou apagar slots de horários de atendimento para que eu possa gerir a minha disponibilidade na agenda.

---

### História 9 (relacionada ao RF-09)

Como usuário, quero encerrar uma chamada pela própria tela para que eu possa finalizar a comunicação quando necessário.

---

### História 10 (relacionada ao RF-10)

Como profissional aprovado, quero criar publicações contendo texto e suporte a upload de imagens para que possa partilhar conteúdos relevantes no feed da comunidade.

---

### História 11 (relacionada ao RF-11)

Como autor de uma publicação, quero poder apagar o meu post e o respetivo ficheiro de imagem associado para que consiga remover conteúdos publicados por engano ou desatualizados.

---

### História 12 (relacionada ao RF-12)

Como utilizador autenticado, quero dar e remover curtidas (likes) nas publicações do feed para que possa demonstrar apoio e interagir com o conteúdo.

---

### História 13 (relacionada ao RF-13)

Como utilizador, quero escrever e visualizar comentários em tempo real nas publicações para que possa debater e trocar ideias com os outros membros da comunidade.

---

### História 14 (relacionada ao RF-14)

Como administrador do sistema, quero que o acesso à criação de posts e moderação seja restrito apenas a perfis devidamente aprovados para que a segurança e a qualidade do feed sejam mantidas.

---

### História 15 (relacionada ao RF-15)

Como aluno, quero acessar as seções do sistema pela sidebar de navegação para que eu possa transitar entre as funcionalidades de forma rápida e intuitiva.

---

### História 16 (relacionada ao RF-16)

Como aluno, quero visualizar os vídeos disponíveis na minha tela inicial para que eu possa acessar os conteúdos gravados das aulas.

---

### História 17 (relacionada ao RF-17)

Como aluno, quero ver cards de carregamento enquanto os vídeos são buscados para que a interface não pareça vazia ou quebrada durante o carregamento.

---

### História 18 (relacionada ao RF-18)

Como aluno, quero visualizar a thumbnail do vídeo automaticamente para que eu possa identificar o conteúdo antes de assistir.

---

### História 19 (relacionada ao RF-19)

Como aluno, quero ver meu avatar e nome na sidebar para que eu possa confirmar que estou autenticado com minha conta correta.

---

### História 20 (relacionada ao RF-20)

Como aluno, quero que o sistema lembre qual seção eu estava acessando para que eu não perca minha posição ao recarregar a página.

---

### História 21 (relacionada ao RF-21)

Como profissional, quero visualizar os KPIs da minha atividade na tela inicial para que eu tenha uma visão rápida do meu desempenho.

---

### História 22 (relacionada ao RF-22)

Como profissional, quero ver a lista das minhas consultas do dia na tela inicial para que eu possa me organizar e me preparar para os atendimentos.

---

### História 23 (relacionada ao RF-23)

Como profissional, quero visualizar o horário atual em tempo real na minha tela inicial para que eu possa acompanhar o tempo sem sair da plataforma.

---

### História 24 (relacionada ao RF-24)

Como profissional, quero ser informado quando não houver consultas agendadas para o dia para que eu saiba que minha agenda está livre.

---
### História 25 (relacionada ao RF-25)

Como aluno, quero visualizar, buscar e filtrar os profissionais aprovados na plataforma para que eu encontre rapidamente quem está disponível para me atender.

---

### História 26 (relacionada ao RF-26)

Como aluno, quero escolher o profissional e o assunto do atendimento para que o profissional saiba o motivo da minha solicitação antes de aceitá-la.

---

### História 27 (relacionada ao RF-27)

Como aluno, quero enviar uma solicitação de chamada e ser informado de que devo aguardar o aceite para que eu tenha certeza de que o profissional recebeu meu pedido.

---

### História 28 (relacionada ao RF-28)

Como aluno autenticado, quero visualizar a listagem das minhas consultas com profissional, especialidade, assunto, data/hora e status para acompanhar os atendimentos solicitados.

---

### História 29 (relacionada ao RF-29)

Como aluno, quero filtrar minhas consultas por status (agendados, realizados ou cancelados) para encontrar rapidamente o atendimento desejado.

---

### História 30 (relacionada ao RF-30)

Como aluno, quero entrar na chamada de vídeo de uma consulta agendada quando houver link de sala disponível para iniciar o atendimento remoto.

---

### História 31 (relacionada ao RF-31)

Como profissional autenticado, quero visualizar os agendamentos a mim dirigidos para gerir minha fila de atendimentos.

---

### História 32 (relacionada ao RF-32)

Como profissional, quero aceitar ou recusar solicitações pendentes do IntérpreteJá para que o aluno saiba se o atendimento imediato foi confirmado.

---

### História 33 (relacionada ao RF-33)

Como profissional na tela inicial, quero ver um dashboard com números e gráficos dos atendimentos para ter uma visão rápida do desempenho com dados reais.

---

### História 34 (relacionada ao RF-34)

Como aluno, quero avaliar uma consulta já realizada para registrar minha nota sobre o atendimento.

---

# 3.3 Requisitos Não Funcionais

Os **Requisitos Não Funcionais (RNF)** definem características de qualidade do sistema, como:

- ⚡ Desempenho  
- 🔒 Segurança  
- 🎨 Usabilidade  
- 📈 Escalabilidade  
- 🌐 Compatibilidade  

Eles garantem a qualidade da solução.

---

## Tabela de Requisitos Não Funcionais

| ID | Descrição do Requisito | Prioridade |
|---|---|---|
| RNF-01 | O sistema deve carregar as telas principais e responder às consultas ao banco de dados em até 2 segundos em conexões padrão de banda larga. | 🟡 MÉDIA |
| RNF-02 | O sistema deve garantir a confidencialidade dos dados dos usuários utilizando criptografia em trânsito (HTTPS/TLS) e senhas armazenadas com hash seguro. | 🔴 ALTA |
| RNF-03 | O sistema deve possuir uma interface intuitiva, permitindo que um novo usuário conclua fluxos principais (como cadastro ou solicitação de atendimento) em até 4 passos e sem necessidade de treinamento prévio. | 🔴 ALTA |
| RNF-04 | O sistema deve ser compatível com as duas últimas versões estáveis dos navegadores Google Chrome, Mozilla Firefox, Microsoft Edge e Safari. | 🟡 MÉDIA |
| RNF-05 | O código-fonte do sistema deve ser estruturado em componentes modulares e desacoplados, permitindo a adição de novas funcionalidades sem impactar os módulos existentes. | 🟡 MÉDIA |
| RNF-06 | O sistema deve manter os dados armazenados de forma segura e íntegra. | 🔴 ALTA |
| RNF-07 | O sistema deve implementar políticas de segurança a nível de linha (Row Level Security - RLS) na base de dados para controlar estritamente o acesso, leitura e escrita de dados por utilizador. | 🔴 ALTA |
| RNF-08 | As interações de engajamento no feed (curtidas e comentários) devem utilizar atualização otimizada no estado local para garantir feedback visual instantâneo sem recarregamentos globais da página. | 🟡 MÉDIA |
| RNF-09 | O sistema deve utilizar armazenamento em nuvem segregado por buckets com regras restritivas para o upload de imagens de publicações e documentos profissionais. | 🔴 ALTA |
| RNF-10 | A interface das telas do aluno e do profissional deve seguir um padrão visual consistente, utilizando a mesma paleta de cores, tipografia e componentes de navegação. | 🔴 ALTA |
| RNF-11 | O estado de navegação do aluno deve ser persistido no localStorage para garantir continuidade da experiência entre sessões. | 🟡 MÉDIA |
| RNF-12 | A busca, a ordenação e os filtros da lista de profissionais devem ser aplicados no estado local da interface, com resposta imediata e sem recarregar a página. | 🔴 ALTA |
| RNF-13 |O indicador de disponibilidade deve combinar cor e texto (e não apenas cor), garantindo a compreensão por todos os usuários. | 🔴 ALTA |

# 3.4 Restrições do Projeto

📌 **Restrições** são limitações externas impostas ao projeto.

Elas podem envolver:
- 📅 Prazo
- 🖥️ Tecnologia obrigatória ou proibida
- 🌐 Ambiente de execução
- 📜 Normas legais
- 🏢 Políticas institucionais

⚠️ Diferente dos RNFs, as restrições impõem **limites fixos** ao projeto.

---

## Tabela de Restrições

| ID  | Restrição |
|-----|-----------|
| R-01 | O projeto deverá ser entregue até o final do semestre. |
| R-02 | O sistema deve estar acessível publicamente pela web (deploy na Vercel), sem restrição a rede interna. |
| R-03 | O software deve ser compatível com Windows e Linux. |
| R-04 | O sistema deve utilizar obrigatoriamente a plataforma Supabase para serviços de autenticação e gestão de base de dados relacional. |
| R-05 | A criação de publicações no feed e a moderação de documentos são restritas exclusivamente a utilizadores com o perfil de profissional aprovado ou administrador. |
| R-06 | O armazenamento de ficheiros multimédia (imagens de posts e documentos profissionais) deve utilizar obrigatoriamente os buckets configurados no Supabase Storage. |
| R-07 | A base de dados deve implementar restrições de acesso estritas através de políticas de nível de linha (Row Level Security - RLS). |
| R-08 | As interações de curtidas e comentários devem garantir uma experiência fluida através de atualizações otimizadas no estado local, sem recarregamentos globais da página. |

---

## 3.5 Regras de Negócio

> Regras de Negócio definem as condições e políticas que o sistema deve seguir para garantir o correto funcionamento alinhado ao negócio.  
>  
> Elas indicam **quando** e **como** certas ações devem ocorrer, usando o padrão:  
>  
> **Se (condição) for verdadeira, então (ação) deve ser tomada.**  

---

|ID    | Regra de Negócio                                                       |
|-------|-----------------------------------------------------------------------|
|RN-01 | Se um utilizador se registar com o perfil de profissional, então o seu status inicial será definido como "pendente" e o acesso às funcionalidades de publicação ficará bloqueado até aprovação do administrador. |
|RN-02 | Se o perfil de um profissional for rejeitado pelo administrador, então o sistema permitirá que ele atualize os seus dados e documentos para solicitar uma nova análise. |
|RN-03 | Se um utilizador tiver o status de aprovado e for do tipo profissional ou administrador, então o sistema exibirá a opção para criar novas publicações com texto e imagem no feed. |
|RN-04 | Se um utilizador tentar apagar uma publicação, então o sistema validará se o ID do utilizador autenticado corresponde estritamente ao autor do post. |
|RN-05 | Se um utilizador registar uma curtida (like) numa publicação onde já tenha curtido anteriormente, então o sistema removerá a curtida existente (alternância de estado). |
|RN-06 | Se um profissional abrir novos horários na sua agenda, então o sistema disponibilizará os slots para visualização imediata pelos alunos e utilizadores comuns. |
|RN-07 | Se um utilizador submeter um comentário numa publicação do feed, então o sistema associará o comentário ao post e exibirá a mensagem instantaneamente para todos os visualizadores sem recarregar a página. |
|RN-08 | Se um profissional anexar um ficheiro de imagem durante a criação de uma publicação, então o sistema fará o upload para o bucket de armazenamento correspondente no Supabase Storage e gerará um link público. |
|RN-09 | Se um administrador aprovar ou rejeitar o cadastro de um profissional, então o sistema atualizará o status do perfil e registará o respetivo motivo de moderação. |
|RN-10 | Se um utilizador não autenticado tentar interagir com curtidas ou comentários, então o sistema bloqueará a ação e exigirá o início de sessão. |
|RN-11 | Se o aluno estiver autenticado, então o sistema carregará seu avatar e nome completo da tabela `profiles` do Supabase e os exibirá na sidebar da tela inicial. |
|RN-12 | Se a tabela `aulas_gravadas` retornar vídeos do YouTube, então o sistema gerará automaticamente a thumbnail a partir do ID do vídeo sem necessidade de upload manual de imagem. |
|RN-13 | Se o aluno navegar entre seções e recarregar a página, então o sistema restaurará a última seção ativa a partir do valor armazenado no localStorage. |
|RN-14 | Se não houver consultas agendadas para o dia na agenda do profissional, então o sistema exibirá uma mensagem informativa no lugar da lista de consultas. |
|RN-15 | Se um utilizador não autenticado tentar aceder a "Minhas consultas", então o sistema não listará agendamentos e exigirá o início de sessão. |
|RN-16 | Se um aluno autenticado abrir "Minhas consultas", então o sistema listará apenas os agendamentos em que `aluno_id` corresponde ao utilizador autenticado, ordenados do mais recente para o mais antigo. |
|RN-17 | Se o status de um agendamento for `agendado` (ainda no horário) e existir `room_url`, então o sistema habilitará a ação "Entrar na chamada"; caso contrário, a entrada na chamada permanecerá indisponível. |
|RN-18 | Se um agendamento for criado na tela de profissionais, então o status inicial será `agendado` e só poderá evoluir para `realizado` ou `cancelado`. |
|RN-19 | Se um profissional autenticado abrir a visão de consultas, então o sistema listará apenas os agendamentos em que ele é o profissional destinatário. |
|RN-20 | Se o profissional aceitar uma solicitação pendente do IntérpreteJá, então o sistema atualizará o status para aceite e disponibilizará o link da sala; se recusar, atualizará para recusado/cancelado. |
|RN-21 | Se o dashboard da tela inicial do profissional for exibido, então os indicadores e gráficos deverão refletir dados reais persistidos no Supabase (sem valores meramente fictícios de demonstração). |
|RN-22 | Se uma consulta estiver com status `realizado` e o aluno ainda não tiver avaliado, então o sistema permitirá registrar a nota na tela "Minhas consultas". |

---
> **Links Úteis**:
> - [O que são Requisitos Funcionais e Requisitos Não Funcionais?](https://codificar.com.br/requisitos-funcionais-nao-funcionais/)
> - [O que são requisitos funcionais e requisitos não funcionais?](https://analisederequisitos.com.br/requisitos-funcionais-e-requisitos-nao-funcionais-o-que-sao/)
