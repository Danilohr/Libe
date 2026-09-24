
# 4. Projeto da Solução

> ⚠️ **Aviso aos Squads (Software House)**
>
> Esta seção **não deve ser preenchida integralmente antes da codificação**.
> Trata-se de um **Documento Vivo**, que deverá ser atualizado **incrementalmente a cada Sprint**, refletindo fielmente o código real implementado.

---

## 4.1 Arquitetura da Solução (Sprint 1 e 2)

 ### 📎 Inserir o Diagrama de Arquitetura do Projeto do Grupo

A arquitetura do sistema foi projetada seguindo o modelo de fatias verticais, garantindo o desacoplamento e a comunicação clara entre as camadas da aplicação web. O fluxo estabelecido conecta diretamente a interface do utilizador aos serviços em nuvem:

**- Front-end (Web App):** Desenvolvido em React utilizando o Vite como empacotador e TypeScript. É executado diretamente no navegador do usuário, contendo as telas de autenticação (Login, Cadastro, Recuperação de Senha) e o painel administrativo.

**- API / Back-end (Serviços Geridos):** Utiliza os serviços integrados do Supabase, que fornecem endpoints de API RESTful seguros e autenticação nativa sem necessidade de gerir um servidor web tradicional dedicado.

**- Banco de Dados:** Banco de dados relacional em nuvem (PostgreSQL, gerido pelo Supabase), onde são persistidas as informações de cadastro e perfis dos usuários.

<img width="2720" height="1720" alt="arquitetura" src="https://github.com/user-attachments/assets/d8352221-d6ae-4ea5-bf80-b25ca1554666" />


---

## 4.2 Tecnologias Utilizadas (Sprint 1)

Descreva as tecnologias, linguagens, frameworks, bibliotecas e serviços escolhidos pelo Squad.

| Dimensão | Tecnologia Escolhida |
|----------|----------------------|
| Banco de Dados (SGBD) | PostgreSQL (via Supabase) |
| Back-end (API) | Supabase Auth e API REST (Serviços em nuvem geridos) |
| Front-end / Mobile | React, Vite, TypeScript, HTML5 e CSS3 (Web App) |
| Hospedagem / Deploy | GitHub Pages / Vercel / Supabase Hosting |
| Gestão e Versionamento | GitHub, Git e GitHub Projects (Kanban) |

 ⚠️ **Observação:**
 - GitHub Pages não executa back-end.
 - Utilize apenas tecnologias realmente implementadas.

---

##  4.3 Wireframes ou Mockups (A partir da Sprint 2)

Apresente os protótipos das telas (Wireframes/Mockups) apenas das funcionalidades que estão sendo implementadas na Sprint atual.

Cada Wireframe ou Mockups devem estar associados a pelo menos:

- Um Requisito Funcional (RF-XX)
- Uma História de Usuário


## 📌 Exemplo Ilustrativo – Tela de Cadastro (RF-01)

**História associada:** Como usuário, quero criar uma conta para acessar o sistema.

Representação simplificada do Wireframe:


**Descrição:** A interface contempla todos os campos exigidos pelo RF-01 e permite persistência no banco após validação no backend.

---
🔧 **Ferramentas sugeridas:**
- Figma  
- MarvelApp  
- Balsamiq  
---

### 📎 Inserir AQUI Wireframes/ Mockups do Projeto de Software

**1. Tela de Cadastro (RF-01 / RF-07)**
História associada: Como usuário, quero criar uma conta informando nome, e-mail, senha e endereço para poder acessar o sistema.

Descrição: A interface contempla todos os campos exigidos pelo RF-01 e valida o preenchimento obrigatório no front-end antes de efetuar a persistência segura dos dados na base de dados através do Supabase.

<img width="772" height="549" alt="teladecadastro" src="https://github.com/user-attachments/assets/560207de-7067-4e3b-89e5-c8416e893748" />

**2. Tela de Login / Autenticação (RF-02)**
História associada: Como usuário cadastrado, quero me autenticar no sistema utilizando minhas credenciais (e-mail e senha) para acessar o painel.

Descrição: Interface de acesso que valida as credenciais do utilizador diretamente contra a API de autenticação do Supabase, redirecionando-o para o painel em caso de sucesso.

<img width="772" height="544" alt="teladelogin" src="https://github.com/user-attachments/assets/2f71c3bf-2b98-4af9-af90-bdf008411b50" />

**3. Tela de Recuperação / Redefinição de Senha**
História associada: Como usuário, quero poder recuperar ou redefinir a minha senha caso a tenha esquecido, garantindo o acesso contínuo à minha conta.

Descrição: Interface que envia instruções de recuperação para o e-mail registado e permite definir uma nova senha no sistema.

<img width="765" height="547" alt="telarecuperarsenha" src="https://github.com/user-attachments/assets/c9e0dd98-f48b-4f26-8b30-b7be455aee71" />

**4. Tela – Diretório de Profissionais e Intérpretes (RF-03 e RF-04)**
História associada: Como usuário, quero visualizar os profissionais e intérpretes cadastrados para que eu possa consultar as opções disponíveis, e filtrar a lista por profissional ou intérprete para encontrar mais facilmente o atendimento desejado.

Descrição: a tela exibe a lista de profissionais e intérpretes cadastrados, mostrando nome, tipo, especialidade e disponibilidade (RF-03). Um filtro no topo permite alternar entre "Todos", "Profissionais" e "Intérpretes" (RF-04).

<img width="650" height="580" alt="Image" src="https://github.com/user-attachments/assets/aece6097-824d-43ce-b3dd-974417745c11" />

**5. Tela – Filtro "Profissionais" (RF-04)**
História associada: Como usuário, quero filtrar a lista por profissional ou intérprete para que eu possa encontrar mais facilmente o atendimento desejado.

Descrição: ao selecionar a aba "Profissionais", a tela exibe apenas os cadastros do tipo profissional. São exibidos os cards de Ana Beatriz Souza (Fonoaudióloga, disponível agora), João Pedro Martins (Psicólogo, indisponível no momento) e Rafael Nogueira (Terapeuta Ocupacional, disponível agora).

<img width="535" height="234" alt="Image" src="https://github.com/user-attachments/assets/39a6961c-8483-4357-9046-a4f9ff078307" />

**6. Tela – Filtro "Intérpretes" (RF-04)**
História associada: Como usuário, quero filtrar a lista por profissional ou intérprete para que eu possa encontrar mais facilmente o atendimento desejado.

Descrição: ao selecionar a aba "Intérpretes", a listagem é atualizada para mostrar apenas os intérpretes de Libras cadastrados, exibindo também sua área de atuação. São exibidos os cards de Carlos Eduardo Lima (Intérprete de Libras — Educação, disponível agora), Fernanda Alves (Intérprete de Libras — Saúde, indisponível no momento) e Mariana Costa (Intérprete de Libras — Eventos, disponível agora).

<img width="519" height="224" alt="Image" src="https://github.com/user-attachments/assets/d8f37f4a-302c-4906-b023-a97e5ae47cbd" />

---
## 4.4 Modelagem de Dados (Sprint 2 e 3)

O sistema exige persistência de dados.

A documentação do banco seguirá a abordagem de **entrega contínua**, sendo expandida conforme evolução do projeto.

---

### 4.4.1 Script Físico (Entrega na Sprint 2 - MVP)

Para a primeira fatia vertical (MVP), o Squad deverá entregar o **script de criação das tabelas ou coleções utilizadas**.

#### 🔹 Para Banco Relacional (SQL)

Incluir:

- Comandos `CREATE TABLE`
- Definição de chave primária (PK)
- Definição de chaves estrangeiras (FK)

**Exemplo:**

```sql
CREATE TABLE Usuario (
    Id INT PRIMARY KEY,
    Nome VARCHAR(100),
    Email VARCHAR(150) UNIQUE,
    Senha VARCHAR(200)
);
```
Para atender à persistência de dados da primeira fatia vertical (MVP) do sistema, foi estruturado o script SQL relacional para a gestão de utilizadores e perfis na base de dados PostgreSQL (salvo na pasta src/bd do repositório).

```sql
CREATE TABLE usuarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    criado_em TIMESTAMP DEFAULT NOW()
);
```
---

### Para Banco NoSQL

Incluir a estrutura dos documentos JSON (Schema).

**Exemplo:**

```json
{
  "nome": "João Silva",
  "email": "joao@email.com",
  "senha": "hash_da_senha"
}
```

### 📁 Obrigatório

O arquivo .sql ou .js deve ser salvo na pasta: src/bd

 - É permitido colar um trecho do script no README apenas para visualização rápida.
 
---
### 4.4.2 Representação do Modelo Físico de Dados (Entrega na Sprint 3 - Core)


> **Fundamentação:** Os modelos de dados físicos fornecem detalhes minuciosos que auxiliam administradores e desenvolvedores na implementação da lógica de negócios em um banco de dados real.
> Eles incluem elementos não especificados no modelo lógico, como:
> - Tipos de dados específicos da plataforma
> - Restrições
> - Índices
> - Triggers (quando aplicável)
> - Procedimentos armazenados (quando aplicável)
>
>Por representarem um banco real, devem respeitar:
> - Convenções de nomenclatura
> - Restrições da plataforma
> - Uso adequado de palavras reservadas <br>


**Exemplo:**

<img src="https://d2908q01vomqb2.cloudfront.net/b6692ea5df920cad691c20319a6fffd7a4a766b8/2021/11/09/BDB-1321-image005.png" width="85%">

**FONTE:** <https://aws.amazon.com/pt/compare/the-difference-between-logical-and-physical-data-model/>

<br>O grupo deverá gerar um diagrama físico do banco de dados (estrutura real das tabelas), evidenciando PKs, FKs e relacionamentos, conforme implementado no código.

Este modelo deve exibir:
- Tabelas ou coleções existentes
- Atributos com seus respectivos tipos de dados
- Chaves Primárias (PK)
- Chaves Estrangeiras (FK)
- Relacionamentos entre tabelas
- Restrições implementadas (quando aplicável)

---

### 📌 Requisitos Obrigatórios

- O diagrama deve representar fielmente o banco já implementado.
- Deve refletir exatamente o que foi criado nas Sprints 2 e 3.
- Não incluir tabelas que não existam no código.
- Deve contemplar o controle de acesso de usuários, quando implementado.
- Deve respeitar as convenções e restrições da plataforma utilizada.

---

### 📎 Representação do Modelo Físico de Dados
🚨 O grupo deverá inserir aqui a imagem do diagrama físico de dados.

---
🔧**Ferramentas Sugeridas**
- MySQL Workbench (engenharia reversa automática)
- DbDesigner
- Lucidchart
