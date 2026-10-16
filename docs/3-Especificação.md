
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
| RF-02| O sistema deve permitir a autenticação dos usuários cadastrados. | 🔴 ALTA |
| RF-03 | O sistema deve listar os profissionais e intérpretes cadastrados, exibindo nome, tipo, especialidade e disponibilidade. | 🔴 ALTA |
| RF-04 | O sistema deve permitir filtrar a lista por tipo (profissional ou intérprete). | 🔴 ALTA |
| RF-05 | O sistema deve permitir o acesso à tela de chamada. |  🟡 MÉDIA  |
| RF-06 | O sistema deve armazenar no banco de dados as informações fornecidas no cadastro do usuário. | 🔴 ALTA |
| RF-07 | O sistema deve validar o preenchimento dos campos obrigatórios antes de concluir o cadastro. | 🔴 ALTA |
| RF-08 | O sistema deve permitir que os profissionais registem, abram, fechem ou apaguem slots de horários de atendimento na agenda. | 🔴 ALTA  |
| RF-09 | O sistema deve permitir que o usuário encerre uma chamada pela própria tela de chamada. | 🟡 MÉDIA  |
| RF-10 | O sistema deve permitir que profissionais aprovados criem publicações (posts) contendo texto e suporte a upload de imagens no feed da comunidade. | 🔴 ALTA  |
| RF-11 | O sistema deve permitir que o autor apague as suas próprias publicações e os respetivos ficheiros de imagem associados no storage. | 🟡 MÉDIA  |
| RF-12 | O sistema deve permitir que os utilizadores autenticados deem e removam curtidas (likes) nas publicações do feed. | 🟡 MÉDIA  |
| RF-13 | O sistema deve permitir que os utilizadores escrevam e visualizem comentários em tempo real nas publicações do feed. | 🔴 ALTA  |
| RF-14 | O sistema deve restringir o acesso à criação de posts e moderação de documentos estritamente a perfis com status aprovado (profissionais e administradores). | 🔴 ALTA  |



---
# 3.2 Histórias de Usuário

### História 1 (relacionada ao RF-01)

Como usuário, quero criar uma conta informando meus dados para que eu possa me cadastrar no sistema.

---

### História 2 (relacionada ao RF-02)

Como usuário cadastrado, quero realizar minha autenticação para que eu possa acessar o sistema.

---

### História 3 (relacionada ao RF-03)

Como usuário, quero visualizar os profissionais e intérpretes cadastrados para que eu possa consultar as opções disponíveis.

---

### História 4 (relacionada ao RF-04)

Como usuário, quero filtrar a lista por profissional ou intérprete para que eu possa encontrar mais facilmente o atendimento desejado.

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

Como usuário, quero encerrar uma chamada pela própria tela para que eu possa finalizar a comunicação quando necessário.

---

### História 9 (relacionada ao RF-09)

Como profissional, quero registar, abrir, fechar ou apagar slots de horários de atendimento para que eu possa gerir a minha disponibilidade na agenda.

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
| RNF-01 | O sistema deve apresentar bom desempenho durante sua utilização. | 🟡 MÉDIA |
| RNF-02 | O sistema deve garantir a segurança dos dados dos usuários. | 🔴 ALTA |
| RNF-03 | O sistema deve possuir uma interface simples e de fácil utilização. | 🔴 ALTA |
| RNF-04 | O sistema deve ser compatível com os principais navegadores web. | 🟡 MÉDIA |
| RNF-05 | O sistema deve permitir futuras atualizações e expansão de funcionalidades. | 🟡 MÉDIA |
| RNF-06 | O sistema deve manter os dados armazenados de forma segura e íntegra. | 🔴 ALTA |
| RNF-07 | O sistema deve implementar políticas de segurança a nível de linha (Row Level Security - RLS) na base de dados para controlar estritamente o acesso, leitura e escrita de dados por utilizador. | 🔴 ALTA |
| RNF-08 | As interações de engajamento no feed (curtidas e comentários) devem utilizar atualização otimizada no estado local para garantir feedback visual instantâneo sem recarregamentos globais da página. | 🟡 MÉDIA |
| RNF-09 | O sistema deve utilizar armazenamento em nuvem segregado por buckets com regras restritivas para o upload de imagens de publicações e documentos profissionais. | 🔴 ALTA |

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
| R-02 | O sistema deve funcionar apenas dentro da rede interna da empresa. |
| R-03 | O software deve ser compatível com Windows e Linux. |
| R-04 | O sistema deve utilizar obrigatoriamente a plataforma Supabase para serviços de autenticação e gestão de base de dados relacional. |
| R-05 | A criação de publicações no feed e a moderação de documentos são restritas exclusivamente a utilizadores com o perfil de profissional aprovado ou administrador. |
| R-06 | O armazenamento de ficheiros multimédia (imagens de posts e documentos profissionais) deve utilizar obrigatoriamente os buckets configurados no Supabase Storage. |
| R-07 | A base de dados deve implementar restrições de acesso estritas através de políticas de nível de linha (Row Level Security - RLS). |
| R-08 | As interações de curtidas e comentários devem garantir uma experiência fluida através de atualizações otimizadas no estado local, sem recarregamentos globais da página.    |

---
## 3.5 Regras de Negócio

> Regras de Negócio definem as condições e políticas que o sistema deve seguir para garantir o correto funcionamento alinhado ao negócio.  
>  
> Elas indicam **quando** e **como** certas ações devem ocorrer, usando o padrão:  
>  
> **Se (condição) for verdadeira, então (ação) deve ser tomada.**  
>  
> Exemplo:  
> - "Um usuário só poderá finalizar um cadastro se todos os dados forem inseridos e validados com sucesso."  
>  
> Também pode ser escrito assim (if/then):  
> - "Se o usuário tem saldo acima de X, então a opção de empréstimo estará liberada."

---

 A tabela abaixo deve ser preenchida com as regras de negócio que **impactam seu projeto**. Os textos no quadro são apenas ilustrativos.

|ID    | Regra de Negócio                                                       |
|-------|-----------------------------------------------------------------------|
|RN-01 | Se um utilizador se registar com o perfil de profissional, então o seu status inicial será definido como "pendente" e o acesso às funcionalidades de publicação ficará bloqueado até aprovação do administrador.                     |
|RN-02 | Se o perfil de um profissional for rejeitado pelo administrador, então o sistema permitirá que ele atualize os seus dados e documentos para solicitar uma nova análise.           |
|RN-03 | Se um utilizador tiver o status de aprovado e for do tipo profissional ou administrador, então o sistema exibirá a opção para criar novas publicações com texto e imagem no feed.         |
|RN-04 | Se um utilizador tentar apagar uma publicação, então o sistema validará se o ID do utilizador autenticado corresponde estritamente ao autor do post.                       |
|RN-05 | Se um utilizador registar uma curtida (like) numa publicação onde já tenha curtido anteriormente, então o sistema removerá a curtida existente (alternância de estado).                         |
|RN-06 | Se um profissional abrir novos horários na sua agenda, então o sistema disponibilizará os slots para visualização imediata pelos alunos e utilizadores comuns.   |
|RN-07 | Se um utilizador submeter um comentário numa publicação do feed, então o sistema associará o comentário ao post e exibirá a mensagem instantaneamente para todos os visualizadores sem recarregar a página. |
|RN-08 | Se um profissional anexar um ficheiro de imagem durante a criação de uma publicação, então o sistema fará o upload para o bucket de armazenamento correspondente no Supabase Storage e gerará um link público. |
|RN-09 | Se um administrador aprovar ou rejeitar o cadastro de um profissional, então o sistema atualizará o status do perfil e registará o respetivo motivo de moderação. |
|RN-10 | Se um utilizador não autenticado tentar interagir com curtidas ou comentários, então o sistema bloqueará a ação e exigirá o início de sessão. |                        |

💡 **Dica:** Explique sempre o motivo ou impacto da regra no sistema.

---
> **Links Úteis**:
> - [O que são Requisitos Funcionais e Requisitos Não Funcionais?](https://codificar.com.br/requisitos-funcionais-nao-funcionais/)
> - [O que são requisitos funcionais e requisitos não funcionais?](https://analisederequisitos.com.br/requisitos-funcionais-e-requisitos-nao-funcionais-o-que-sao/)
