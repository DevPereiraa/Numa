# Numa

**Veja a pessoa, não apenas o perfil.** Uma plataforma de experiência das pessoas e gestão de talentos que ajuda empresas a conhecer, desenvolver e valorizar quem está por trás dos cargos. É uma demonstração somente frontend, com uma empresa fictícia, a Numa Studio: 25 pessoas, 5 departamentos e 5 equipes.

<p>
  <a href="docs/screens/profile-web-full.webp"><img src="docs/screens/profile-web.webp" width="76%" alt="Meu Perfil na web"></a>
  <a href="docs/screens/profile-mobile-full.webp"><img src="docs/screens/profile-mobile.webp" width="21%" alt="Meu Perfil no celular"></a>
</p>

- **Duas experiências:** Colaborador, e Pessoas & Cultura para quem lidera.
- **Três idiomas** (inglês, português e espanhol) e **temas claro e escuro**, trocados sem recarregar a página.
- **Privacidade por seção:** cada pessoa decide quem vê o quê, e a interface sempre mostra isso.
- **Tudo fica salvo no navegador.** Sem backend e sem APIs externas.

## Como rodar

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # checagem de tipos + build de produção
npm run preview  # serve o build
```

Feito com React 19, TypeScript, Vite, React Router, Recharts, date-fns e Lucide.

## Perfis de demonstração

Troque de perfil pelo avatar, no canto superior direito.

| Pessoa | Cargo | O que vê |
| --- | --- | --- |
| Emily Parker | Designer de Produto Sênior | Experiência de colaborador |
| Luke Foster | Engenheiro Frontend | Experiência de colaborador |
| Ryan Mitchell | Líder de Design | Colaborador e Pessoas & Cultura, para as pessoas que lidera |
| Angela Robinson | Diretora de Pessoas e Cultura | Colaborador e Pessoas & Cultura, para a empresa toda |

## Telas

Web à esquerda, celular à direita. Clique em uma imagem para abrir a página inteira. Os prints mostram o app em inglês, o idioma padrão.

- **Pessoal:** [Meu Perfil](#meu-perfil) · [Meu Humor](#meu-humor) · [Meu Desenvolvimento](#meu-desenvolvimento) · [Minha Voz](#minha-voz) · [Meu Diário](#meu-diário)
- **Pessoas:** [Diretório de Pessoas](#diretório-de-pessoas) · [Perfil de um colega](#perfil-de-um-colega) · [Equipes](#equipes) · [Competências & Talentos](#competências--talentos) · [Conexões](#conexões) · [Reconhecimento](#reconhecimento) · [Conversas 1:1](#conversas-11)
- **Gestão:** [Insights da Equipe](#insights-da-equipe) · [Planos de Desenvolvimento](#planos-de-desenvolvimento)
- **Espaço:** [Visão Geral](#visão-geral) · [Organização](#organização) · [Configurações](#configurações)

### Pessoal

#### Meu Perfil

`/profile`: o coração do produto: uma pessoa vista por inteiro. O topo reúne o retrato recortado, o nome, a disponibilidade, os bilhetes e os sentimentos que a pessoa registrou.

- Apresentação, valores pessoais, competências, preferências e estilo de trabalho, o que ofereço e o que preciso, objetivos, notas e a trajetória na empresa, tudo editável na própria página.
- Um selo em cada seção mostra quem pode vê-la, e **Ver como** exibe a página como alguém da equipe, qualquer pessoa ou a sua liderança a veria.
- O indicador de preenchimento só orienta o que ainda falta. Nunca é uma nota.

<p>
  <a href="docs/screens/profile-web-full.webp"><img src="docs/screens/profile-web.webp" width="76%" alt="Meu Perfil na web"></a>
  <a href="docs/screens/profile-mobile-full.webp"><img src="docs/screens/profile-mobile.webp" width="21%" alt="Meu Perfil no celular"></a>
</p>

#### Meu Humor

`/mood`: um check-in voluntário sobre sentimentos, energia, motivação e o que influenciou o dia. Qualquer pergunta pode ser pulada.

- Bolhas da semana, linha do tempo do humor (7 ou 30 dias), tendências de energia e motivação e reflexões pessoais.
- Privado por padrão, com uma opção para sair das médias anônimas da equipe quando quiser.

<p>
  <a href="docs/screens/mood-web-full.webp"><img src="docs/screens/mood-web.webp" width="76%" alt="Meu Humor na web"></a>
  <a href="docs/screens/mood-mobile-full.webp"><img src="docs/screens/mood-mobile.webp" width="21%" alt="Meu Humor no celular"></a>
</p>

#### Meu Desenvolvimento

`/development`: aonde a pessoa quer chegar e como está avançando.

- Objetivos de carreira para os próximos meses, para daqui a um ou dois anos e para um dia.
- Planos de crescimento com etapas, prazo, progresso, feedback e status.
- Áreas de desenvolvimento (quero aprender, estou desenvolvendo, tenho segurança) e uma lista de conquistas.

<p>
  <a href="docs/screens/development-web-full.webp"><img src="docs/screens/development-web.webp" width="76%" alt="Meu Desenvolvimento na web"></a>
  <a href="docs/screens/development-mobile-full.webp"><img src="docs/screens/development-mobile.webp" width="21%" alt="Meu Desenvolvimento no celular"></a>
</p>

#### Minha Voz

`/voice`: uma apresentação falada de até 90 segundos, gravada com o microfone do navegador.

- Gravar, pausar, retomar, ouvir, excluir e gravar de novo, com a forma de onda ao vivo.
- Uma versão escrita para quem não pode ou prefere não ouvir.
- As gravações ficam no navegador. As vozes de demonstração são sintetizadas e identificadas como tal.

<p>
  <a href="docs/screens/voice-web-full.webp"><img src="docs/screens/voice-web.webp" width="76%" alt="Minha Voz na web"></a>
  <a href="docs/screens/voice-mobile-full.webp"><img src="docs/screens/voice-mobile.webp" width="21%" alt="Minha Voz no celular"></a>
</p>

#### Meu Diário

`/journal`: um lugar tranquilo para textos mais longos e notas curtas, organizados por mês.

- Sugestões de escrita para quando a página está em branco.
- Cada registro tem a própria visibilidade e começa privado.

<p>
  <a href="docs/screens/journal-web-full.webp"><img src="docs/screens/journal-web.webp" width="76%" alt="Meu Diário na web"></a>
  <a href="docs/screens/journal-mobile-full.webp"><img src="docs/screens/journal-mobile.webp" width="21%" alt="Meu Diário no celular"></a>
</p>

### Pessoas

#### Diretório de Pessoas

`/people`: todas as pessoas do estúdio, com foto, cargo, principais competências, valores e uma breve apresentação.

- Busca por nome, filtros por departamento, competência, localização e disponibilidade, e ordenação.

<p>
  <a href="docs/screens/people-web-full.webp"><img src="docs/screens/people-web.webp" width="76%" alt="Diretório de Pessoas na web"></a>
  <a href="docs/screens/people-mobile-full.webp"><img src="docs/screens/people-mobile.webp" width="21%" alt="Diretório de Pessoas no celular"></a>
</p>

#### Perfil de um colega

`/people/:id`: o perfil completo de outra pessoa, só com o que ela escolheu compartilhar com você.

- Dá para reconhecer a pessoa ou marcar uma conversa direto do topo.
- A página informa quais seções não foram compartilhadas, em vez de esconder que elas existem.

<p>
  <a href="docs/screens/person-web-full.webp"><img src="docs/screens/person-web.webp" width="76%" alt="Perfil de um colega na web"></a>
  <a href="docs/screens/person-mobile-full.webp"><img src="docs/screens/person-mobile.webp" width="21%" alt="Perfil de um colega no celular"></a>
</p>

#### Equipes

`/teams`: as cinco equipes como constelações de pessoas. Escolha uma para ver do que ela é feita.

- Gestor, integrantes, objetivos compartilhados e interesses em comum.
- A composição da equipe mostra como as competências se distribuem por área, sem comparar indivíduos.

<p>
  <a href="docs/screens/teams-web-full.webp"><img src="docs/screens/teams-web.webp" width="76%" alt="Equipes na web"></a>
  <a href="docs/screens/teams-mobile-full.webp"><img src="docs/screens/teams-mobile.webp" width="21%" alt="Equipes no celular"></a>
</p>

#### Competências & Talentos

`/skills`: um mapa do conhecimento que as pessoas escolheram compartilhar.

- **Explorar** uma competência mostra quem a domina e quem quer aprendê-la.
- **Matriz de competências**, distribuição **por equipe** e **coleções** próprias.
- Os níveis são autodeclarados.

<p>
  <a href="docs/screens/skills-web-full.webp"><img src="docs/screens/skills-web.webp" width="76%" alt="Competências & Talentos na web"></a>
  <a href="docs/screens/skills-mobile-full.webp"><img src="docs/screens/skills-mobile.webp" width="21%" alt="Competências & Talentos no celular"></a>
</p>

#### Conexões

`/connections`: sugestões de pessoas com quem vale a pena conversar, baseadas só em informações compartilhadas. Cada sugestão explica o motivo.

- Pessoas que podem ensinar você, aprender com você, dividir interesses ou complementar suas competências.
- Mentores disponíveis e grupos de interesse para participar ou criar.

<p>
  <a href="docs/screens/connections-web-full.webp"><img src="docs/screens/connections-web.webp" width="76%" alt="Conexões na web"></a>
  <a href="docs/screens/connections-mobile-full.webp"><img src="docs/screens/connections-mobile.webp" width="21%" alt="Conexões no celular"></a>
</p>

#### Reconhecimento

`/recognition`: um mural de agradecimentos, cada mensagem ligada a um valor da empresa.

- Envie um reconhecimento, filtre por valor e veja o que recebeu ou enviou.

<p>
  <a href="docs/screens/recognition-web-full.webp"><img src="docs/screens/recognition-web.webp" width="76%" alt="Reconhecimento na web"></a>
  <a href="docs/screens/recognition-mobile-full.webp"><img src="docs/screens/recognition-mobile.webp" width="21%" alt="Reconhecimento no celular"></a>
</p>

#### Conversas 1:1

`/one-on-ones`: conversas entre duas pessoas: preparar, conversar e lembrar do que foi combinado.

- Tópicos, observações e próximos passos com responsável. Compromissos em aberto reaparecem na conversa seguinte.
- Cada observação tem a própria visibilidade, que começa em "só eu". As conversas passadas ficam no histórico.

<p>
  <a href="docs/screens/one-on-ones-web-full.webp"><img src="docs/screens/one-on-ones-web.webp" width="76%" alt="Conversas 1:1 na web"></a>
  <a href="docs/screens/one-on-ones-mobile-full.webp"><img src="docs/screens/one-on-ones-mobile.webp" width="21%" alt="Conversas 1:1 no celular"></a>
</p>

### Gestão

#### Insights da Equipe

`/insights`: sinais agregados que ajudam a liderança a começar conversas melhores. Nunca pontuações individuais.

- Engajamento, participação em check-ins, avanço dos planos, reconhecimentos, objetivos de carreira, competências e preferências de trabalho.
- Sentimentos só aparecem para grupos com 5 ou mais pessoas que aceitaram participar. Escolha a equipe Signal para ver os dados ocultos por essa regra.

<p>
  <a href="docs/screens/insights-web-full.webp"><img src="docs/screens/insights-web.webp" width="76%" alt="Insights da Equipe na web"></a>
  <a href="docs/screens/insights-mobile-full.webp"><img src="docs/screens/insights-mobile.webp" width="21%" alt="Insights da Equipe no celular"></a>
</p>

#### Planos de Desenvolvimento

`/plans`: os planos que as pessoas compartilharam com a liderança ou com Pessoas & Cultura.

- Crie planos, atualize etapas, adicione marcos e feedback, pause ou conclua.
- Filtre por status e por pessoa.

<p>
  <a href="docs/screens/plans-web-full.webp"><img src="docs/screens/plans-web.webp" width="76%" alt="Planos de Desenvolvimento na web"></a>
  <a href="docs/screens/plans-mobile-full.webp"><img src="docs/screens/plans-mobile.webp" width="21%" alt="Planos de Desenvolvimento no celular"></a>
</p>

### Espaço

#### Visão Geral

`/overview`: o começo do dia: um check-in rápido, a próxima conversa, o seu próximo passo e alguém para conhecer.

- Quem lidera também vê os planos parados há mais tempo e a disponibilidade da equipe.

<p>
  <a href="docs/screens/overview-web-full.webp"><img src="docs/screens/overview-web.webp" width="76%" alt="Visão Geral na web"></a>
  <a href="docs/screens/overview-mobile-full.webp"><img src="docs/screens/overview-mobile.webp" width="21%" alt="Visão Geral no celular"></a>
</p>

#### Organização

`/organization`: quem é a empresa: missão, visão, valores, departamentos e liderança.

- Na experiência Pessoas & Cultura, é possível editar a organização e os valores.
- **Onde nossos valores encontram os seus** liga os valores da empresa aos valores pessoais que as pessoas compartilham.

<p>
  <a href="docs/screens/organization-web-full.webp"><img src="docs/screens/organization-web.webp" width="76%" alt="Organização na web"></a>
  <a href="docs/screens/organization-mobile-full.webp"><img src="docs/screens/organization-mobile.webp" width="21%" alt="Organização no celular"></a>
</p>

#### Configurações

`/settings`: perfil, privacidade, notificações, conta, organização e preferências.

- Defina a visibilidade de cada seção ou torne tudo privado de uma vez.
- **Conta → Restaurar dados de demonstração** volta ao conteúdo original.

<p>
  <a href="docs/screens/settings-web-full.webp"><img src="docs/screens/settings-web.webp" width="76%" alt="Configurações na web"></a>
  <a href="docs/screens/settings-mobile-full.webp"><img src="docs/screens/settings-mobile.webp" width="21%" alt="Configurações no celular"></a>
</p>

### Tema escuro

A primeira visita segue o tema do sistema, e a escolha manual fica salva. O tema escuro tem cores próprias, em vez de cores invertidas.

<p>
  <a href="docs/screens/profile-dark-web-full.webp"><img src="docs/screens/profile-dark-web.webp" width="76%" alt="Tema escuro na web"></a>
  <a href="docs/screens/profile-dark-mobile-full.webp"><img src="docs/screens/profile-dark-mobile.webp" width="21%" alt="Tema escuro no celular"></a>
</p>

## Estrutura

| Pasta | Função |
| --- | --- |
| `src/types` | Modelo de domínio |
| `src/mocks` | Pessoas, atividades e catálogos de demonstração, em três idiomas |
| `src/services` | Armazenamento, regras de privacidade, agregação, sugestões, áudio e migração de dados salvos |
| `src/contexts` | Preferências, dados e sessão, avisos |
| `src/locales` | Textos da interface em inglês, português e espanhol (conferidos pelo TypeScript) |
| `src/components`, `src/pages`, `src/styles` | Design system, telas e cores dos temas |
| `docs/screens` | Prints usados neste arquivo |

## Modelo de privacidade

Cada seção do perfil tem um nível: Privado (só a pessoa), Compartilhado (equipe e liderança), Organização (todos) ou Gestão (lideranças e Pessoas & Cultura). Humor, notas e voz são privados por padrão. Sentimentos só são agregados para grupos com 5 ou mais pessoas que aceitaram participar. **Essas permissões são simuladas no navegador e não representam segurança de produção.**

## Retratos

Fotos de banco de imagem, quase todas do Unsplash, recortadas. Cada pessoa tem três arquivos em `src/assets/portraits`: `<id>.webp` (topo do perfil), `<id>-bust.webp` (cards) e `<id>-face.webp` (avatares). As fontes estão em [CREDITS.md](src/assets/portraits/CREDITS.md). As pessoas fotografadas não têm relação com os perfis fictícios.
