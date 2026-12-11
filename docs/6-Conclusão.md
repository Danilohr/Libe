## 6.1 Síntese dos Resultados

O LIBE – Libras e Bem-Estar entregou uma plataforma web voltada à comunidade surda que reúne, em um único ambiente, conteúdo educativo, atendimento especializado e interação comunitária. A solução responde ao problema identificado na Sprint 1: a fragmentação dos serviços e a predominância do português escrito como única forma de acesso a conteúdos e atendimentos digitais.

Ao longo de quatro Sprints, a solução evoluiu em fatias verticais:

- **Sprint 1:** construção da base do sistema, com autenticação e navegação principal.
- **Sprint 2:** ampliação do MVP com o cadastro de usuários e profissionais, o envio de documentos e um painel administrativo de moderação, garantindo que apenas profissionais aprovados atuem na plataforma.
- **Sprint 3:** implementação das regras de negócio centrais, com a agenda de horários dos profissionais, o painel do aluno com acesso às aulas gravadas e o painel do profissional com indicadores e lista de consultas do dia.
- **Sprint 4:** conclusão da plataforma com o feed da comunidade (publicações com imagem, curtidas e comentários em tempo real), a listagem de profissionais com busca e filtros, o fluxo IntérpreteJá para solicitação de atendimento e o acompanhamento de consultas, incluindo aceite ou recusa de pedidos e acesso à chamada de vídeo.

A solução se conecta diretamente aos Objetivos de Desenvolvimento Sustentável (ODS) definidos na Sprint 1:

- **ODS 3 (Saúde e Bem-Estar):** facilita o acesso remoto a psicólogos, fonoaudiólogos e professores intérpretes, centralizando a busca, a solicitação e o acompanhamento dos atendimentos.
- **ODS 4 (Educação de Qualidade):** disponibiliza aulas gravadas de Libras na área do aluno.
- **ODS 10 (Redução das Desigualdades):** oferece um espaço de comunicação e apoio mútuo por meio do feed moderado e adota cuidados de acessibilidade, como indicadores de disponibilidade que combinam cor e texto.

Como principal contribuição, o LIBE tem potencial para reduzir a dependência de canais dispersos e pouco acessíveis, oferecendo à comunidade surda um caminho único e mais autônomo para aprender, buscar apoio profissional e interagir.

---

## 6.2 Limitações e Trabalhos Futuros

Quanto ao escopo, o conteúdo educativo depende de vídeos hospedados no YouTube e cadastrados manualmente na tabela `aulas_gravadas`. A trilha estruturada por níveis (básico, intermediário e avançado) e o acompanhamento do progresso do aluno, previstos nos objetivos iniciais, não foram implementados. Além disso, a chamada de vídeo depende de um link de sala externo (`room_url`), pois a plataforma ainda não possui um módulo próprio de videochamada com intérprete integrado à sessão. Também não há notificações por e-mail ou push sobre o aceite ou a recusa de pedidos, o que obriga o aluno a consultar a tela "Minhas consultas".

Quanto aos aspectos técnicos, o sistema foi entregue como aplicação web, sem aplicativo móvel nativo, embora o público-alvo utilize majoritariamente smartphones. A plataforma também é fortemente acoplada ao Supabase (autenticação, banco de dados, Storage e Realtime), o que simplificou o desenvolvimento, mas dificulta uma eventual migração de infraestrutura. Por fim, a cobertura de testes automatizados é limitada, e a validação foi majoritariamente manual.

Para uma futura Versão 2.0, a equipe sugere:

1. Desenvolver um aplicativo móvel em React Native, aproveitando a base já existente no Supabase.
2. Criar trilhas de aprendizagem de Libras por níveis, com acompanhamento de progresso e avaliações.
3. Integrar uma solução própria de videochamada, com a possibilidade de incluir o intérprete como terceiro participante da consulta.
4. Implementar notificações de pedidos, confirmações e lembretes de consultas.
5. Permitir que os alunos avaliem os atendimentos, alimentando os indicadores do painel do profissional.
6. Ampliar os recursos de acessibilidade, com vídeos em Libras explicando o uso de cada tela e tradução dos conteúdos do feed.

---

## 6.3 Lições Aprendidas

A atuação como *Software House* com fatias verticais exigiu que cada integrante assumisse uma funcionalidade de ponta a ponta, do banco de dados à interface. Esse modelo *full-stack* permitiu que todos tivessem contato com todas as camadas do sistema e reduziu a dependência entre os membros, mas exigiu mais alinhamento para manter a consistência visual e técnica entre telas desenvolvidas por pessoas diferentes. A manutenção dos mesmos papéis nas quatro Sprints (Tech Lead, DBA, Desenvolvedora Full-stack, Scrum Master e QA) favoreceu a responsabilidade e a continuidade, enquanto o uso de um quadro do GitHub Projects por Sprint deu visibilidade às tarefas e aos prazos.

Entre os principais desafios técnicos, destaca-se a segurança no banco de dados. Configurar as políticas de *Row Level Security* (RLS) no Supabase, de modo que cada usuário veja e altere apenas os próprios dados (o aluno, apenas suas consultas; o profissional, apenas os pedidos dirigidos a ele), exigiu diversas rodadas de testes e ajustes. Outro desafio foi a gestão de perfis e permissões, com três tipos de usuário (aluno, profissional e administrador) e um fluxo de aprovação de profissionais que impactou várias telas e regras de negócio. O armazenamento de arquivos no Supabase Storage, com regras específicas para imagens de publicações e documentos profissionais, os comentários em tempo real e as curtidas com atualização otimista também demandaram estudo além do conteúdo visto em sala.

No versionamento, o trabalho em *branches* separadas por integrante e por Sprint permitiu o desenvolvimento em paralelo, mas gerou conflitos de *merge*, principalmente em arquivos compartilhados, como a navegação e os componentes de *layout*. A equipe superou essas dificuldades com integrações mais frequentes, revisão conjunta antes dos *merges* e comunicação constante nas reuniões de acompanhamento.

Como principal aprendizado, o grupo concluiu que planejar o modelo de dados e as permissões desde o início reduz o retrabalho nas Sprints seguintes, e que documentar com clareza os requisitos e as regras de negócio facilita a divisão das fatias e a integração final do sistema.
