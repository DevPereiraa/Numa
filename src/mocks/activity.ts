import type { CareerGoal, Horizon, InfluenceKey, Localized, Meeting, MoodEntry, MoodKey, Note, Plan, Recognition } from '@/types'
import { seeded } from '@/utils/random'
import { daysAgo } from './builders'
import { l } from './catalog'

/* ---------- Mood check-ins ---------- */

const TEMPER: Record<string, MoodKey[]> = {
  marina: ['focused', 'joyful', 'motivated', 'calm', 'tired', 'curious', 'anxious'],
  theo: ['calm', 'focused', 'proud'], lucas: ['focused', 'joyful', 'tired'], priya: ['motivated', 'curious', 'anxious'],
  noah: ['curious', 'calm', 'anxious', 'joyful'], ines: ['calm', 'tired', 'proud'], kenji: ['calm', 'focused'],
  sofia: ['joyful', 'motivated', 'tired'], david: ['curious', 'joyful', 'calm'], yara: ['motivated', 'proud', 'focused'],
  camila: ['motivated', 'joyful', 'anxious'], oliver: ['calm', 'curious', 'tired', 'joyful'], mei: ['curious', 'anxious', 'motivated'],
  zoe: ['joyful', 'focused', 'curious'], hana: ['calm', 'curious', 'proud'], elias: ['focused', 'calm', 'tired'],
  beatriz: ['joyful', 'curious', 'motivated', 'tired'], samuel: ['motivated', 'proud', 'tired'], clara: ['focused', 'calm', 'proud'],
  amara: ['calm', 'motivated', 'joyful'], diego: ['joyful', 'motivated', 'curious'], ruth: ['calm', 'proud', 'joyful'],
  tomas: ['joyful', 'curious', 'motivated'], leila: ['joyful', 'curious', 'anxious'],
}
const INFLUENCES: InfluenceKey[] = ['people', 'work', 'meetings', 'rest', 'health', 'home', 'learning', 'recognition', 'deadline']

const MARINA_NOTES: Record<number, Localized> = {
  1: l('The prototype finally made sense to someone who had never seen it.', 'O protótipo finalmente fez sentido para alguém que nunca tinha visto.', 'El prototipo por fin tuvo sentido para alguien que nunca lo había visto.'),
  4: l('Two hours without notifications. I had forgotten what that felt like.', 'Duas horas sem notificações. Tinha esquecido como era.', 'Dos horas sin notificaciones. Había olvidado cómo era.'),
  9: l('Slept badly. I was short with Lucas and apologised.', 'Dormi mal. Fui seca com o Lucas e pedi desculpas.', 'Dormí mal. Fui cortante con Lucas y le pedí perdón.'),
  15: l('Presented in front of the whole studio. My hands shook, my voice did not.', 'Apresentei para o estúdio inteiro. As mãos tremeram, a voz não.', 'Presenté ante todo el estudio. Me temblaron las manos, la voz no.'),
  22: l('A quiet Monday. Clay under my nails from Sunday.', 'Segunda tranquila. Ainda com argila do domingo nas unhas.', 'Un lunes tranquilo. Aún con arcilla del domingo en las uñas.'),
}

export function seedMoods(): MoodEntry[] {
  return Object.entries(TEMPER).flatMap(([personId, temper]) => {
    const r = seeded(`mood-${personId}`)
    const own = personId === 'marina'
    const days = Array.from({ length: 34 }, (_, i) => i + 1).filter((d) => (own ? r() < 0.72 || MARINA_NOTES[d] : r() < 0.34 || d === 2 + Math.floor(r() * 3)))
    return days.map((d) => {
      const count = own ? 2 + Math.floor(r() * 2) : 1 + Math.floor(r() * 2)
      const feelings = [...temper]
        .map((key) => ({ key, w: r() }))
        .sort((a, b) => a.w - b.w)
        .slice(0, count)
        .map(({ key }) => ({ key, intensity: [25, 50, 75, 100][Math.floor(r() * 4)] }))
      const low = feelings.some((f) => f.key === 'tired' || f.key === 'anxious')
      const level = () => Math.max(1, Math.min(5, Math.round((low ? 2.4 : 3.8) + (r() - 0.5) * 2)))
      return {
        id: `m-${personId}-${d}`, personId, date: daysAgo(d, 9 + Math.floor(r() * 8)), feelings,
        energy: level(), motivation: level(),
        influences: INFLUENCES.filter(() => r() < 0.2).slice(0, 3),
        note: own ? MARINA_NOTES[d] : undefined,
      }
    })
  })
}

/* ---------- Career goals ---------- */

const goal = (personId: string, horizon: Horizon, title: Localized, done = false): CareerGoal => ({
  id: `g-${personId}-${horizon}-${title.en.length}`, personId, horizon, title, done,
})

export const seedGoals = (): CareerGoal[] => [
  goal('marina', 'short', l('Give one internal talk a quarter', 'Dar uma palestra interna por trimestre', 'Dar una charla interna por trimestre')),
  goal('marina', 'short', l('Lead a full discovery from start to end', 'Conduzir uma descoberta do começo ao fim', 'Dirigir un descubrimiento de principio a fin'), true),
  goal('marina', 'mid', l('Mentor two junior designers', 'Ser mentora de duas pessoas em início de carreira', 'Ser mentora de dos personas que empiezan')),
  goal('marina', 'mid', l('Make motion part of my everyday work', 'Fazer do motion parte do meu dia a dia', 'Hacer del movimiento parte de mi día a día')),
  goal('marina', 'long', l('Open a small school of craft and design', 'Abrir uma pequena escola de ofício e design', 'Abrir una pequeña escuela de oficio y diseño')),
  goal('theo', 'short', l('Hand over design reviews to the team', 'Passar as revisões de design para a equipe', 'Dejar las revisiones de diseño en manos del equipo')),
  goal('theo', 'long', l('Write a book about calm teams', 'Escrever um livro sobre equipes tranquilas', 'Escribir un libro sobre equipos tranquilos')),
  goal('lucas', 'short', l('Cover the component library with tests', 'Cobrir a biblioteca de componentes com testes', 'Cubrir la biblioteca de componentes con pruebas')),
  goal('lucas', 'mid', l('Speak at a frontend meetup in Recife', 'Palestrar em um meetup de frontend no Recife', 'Hablar en un encuentro de frontend en Recife')),
  goal('priya', 'mid', l('Lead a product from day one', 'Liderar um produto desde o primeiro dia', 'Liderar un producto desde el primer día')),
  goal('noah', 'short', l('Publish one animation I coded myself', 'Publicar uma animação que eu mesmo programei', 'Publicar una animación programada por mí')),
  goal('ines', 'mid', l('Have two people ready to lead', 'Ter duas pessoas prontas para liderar', 'Tener a dos personas listas para liderar')),
  goal('kenji', 'short', l('Finish the cloud certification', 'Concluir a certificação de nuvem', 'Terminar la certificación de nube'), true),
  goal('sofia', 'mid', l('Run the yearly resilience week', 'Organizar a semana anual de resiliência', 'Organizar la semana anual de resiliencia')),
  goal('yara', 'short', l('Bring five users with disabilities into testing', 'Trazer cinco pessoas com deficiência para os testes', 'Sumar a cinco personas con discapacidad a las pruebas')),
  goal('camila', 'short', l('Stop approving every single layout', 'Parar de aprovar cada layout', 'Dejar de aprobar cada diseño')),
  goal('mei', 'short', l('Present an experiment to the whole studio', 'Apresentar um experimento para o estúdio inteiro', 'Presentar un experimento a todo el estudio')),
  goal('oliver', 'long', l('Finish the novel. Truly.', 'Terminar o romance. De verdade.', 'Terminar la novela. De verdad.')),
  goal('zoe', 'mid', l('Design one product screen from start to finish', 'Desenhar uma tela de produto do início ao fim', 'Diseñar una pantalla de producto de principio a fin')),
  goal('hana', 'mid', l('Make research a habit in every team', 'Tornar a pesquisa um hábito em todas as equipes', 'Convertir la investigación en hábito de todos los equipos')),
  goal('beatriz', 'short', l('Facilitate a workshop on my own', 'Facilitar um workshop sozinha', 'Facilitar un taller por mi cuenta'), true),
  goal('samuel', 'long', l('Hand the studio to the people who work in it', 'Entregar o estúdio a quem trabalha nele', 'Entregar el estudio a quienes trabajan en él')),
  goal('amara', 'mid', l('Publish our salary bands', 'Publicar nossas faixas salariais', 'Publicar nuestras bandas salariales')),
  goal('diego', 'short', l('Shorten hiring to three conversations', 'Reduzir a contratação a três conversas', 'Reducir la contratación a tres conversaciones')),
  goal('tomas', 'mid', l('Design a full learning path', 'Criar uma trilha completa de aprendizagem', 'Diseñar una ruta completa de aprendizaje')),
  goal('leila', 'short', l('Meet every person at the studio', 'Conhecer cada pessoa do estúdio', 'Conocer a cada persona del estudio')),
]

/* ---------- Development plans ---------- */

interface PlanSeed {
  id: string; personId: string; by: string; title: Localized; description: Localized; skillId?: string
  /** text and, when complete, how many days ago */
  steps: [Localized, number?][]
  due: number; created: number; updated: number; status?: Plan['status']; visibility?: Plan['visibility']
  feedback?: [string, number, Localized][]
}
const plan = (s: PlanSeed): Plan => ({
  id: `p-${s.id}`, personId: s.personId, createdBy: s.by, title: s.title, description: s.description, skillId: s.skillId,
  steps: s.steps.map(([text, d], i) => ({ id: `p-${s.id}-s${i}`, text, done: d !== undefined, doneAt: d === undefined ? undefined : daysAgo(d) })),
  due: daysAgo(-s.due), createdAt: daysAgo(s.created), updatedAt: daysAgo(s.updated), status: s.status ?? 'active',
  visibility: s.visibility ?? 'management',
  feedback: (s.feedback ?? []).map(([authorId, d, text], i) => ({ id: `p-${s.id}-f${i}`, authorId, date: daysAgo(d), text })),
})

export const seedPlans = (): Plan[] => [
  plan({ id: 'motion', personId: 'marina', by: 'marina', skillId: 'motion', due: 52, created: 95, updated: 6,
    title: l('Learn to explain with motion', 'Aprender a explicar com movimento', 'Aprender a explicar con movimiento'),
    description: l('Use animation to show how things relate, starting with the Aurora patient guide.', 'Usar animação para mostrar como as coisas se relacionam, começando pelo guia do paciente da Aurora.', 'Usar la animación para mostrar cómo se relacionan las cosas, empezando por la guía del paciente de Aurora.'),
    steps: [
      [l('Spend an afternoon with Noah on the basics', 'Passar uma tarde com o Noah no básico', 'Pasar una tarde con Noah en lo básico'), 80],
      [l('Recreate three transitions I admire', 'Recriar três transições que admiro', 'Recrear tres transiciones que admiro'), 41],
      [l('Animate one screen of Aurora', 'Animar uma tela da Aurora', 'Animar una pantalla de Aurora'), 6],
      [l('Test it with five patients', 'Testar com cinco pacientes', 'Probarla con cinco pacientes')],
      [l('Share what I learned with the design team', 'Compartilhar o que aprendi com a equipe de design', 'Compartir lo aprendido con el equipo de diseño')],
    ],
    feedback: [['theo', 5, l('The Aurora screen reads twice as fast now. Show Hana before you test.', 'A tela da Aurora ficou duas vezes mais rápida de entender. Mostre à Hana antes de testar.', 'La pantalla de Aurora se entiende el doble de rápido. Enséñasela a Hana antes de probar.')]] }),
  plan({ id: 'voice', personId: 'marina', by: 'theo', skillId: 'publicSpeaking', due: 24, created: 70, updated: 15,
    title: l('Get comfortable in front of a room', 'Ficar à vontade diante de uma plateia', 'Sentirme a gusto ante una sala'),
    description: l('Small rooms first, bigger rooms later. No slides on the first try.', 'Primeiro salas pequenas, depois as maiores. Sem slides na primeira tentativa.', 'Primero salas pequeñas, luego más grandes. Sin diapositivas la primera vez.'),
    steps: [[l('Tell a project story to the team', 'Contar a história de um projeto para a equipe', 'Contar la historia de un proyecto al equipo'), 55], [l('Present at the monthly gathering', 'Apresentar no encontro mensal', 'Presentar en el encuentro mensual'), 15], [l('Apply to one outside event', 'Me inscrever em um evento externo', 'Postularme a un evento externo')]] }),
  plan({ id: 'tests', personId: 'lucas', by: 'lucas', skillId: 'testing', due: 40, created: 60, updated: 11,
    title: l('Tests that help instead of nag', 'Testes que ajudam em vez de atrapalhar', 'Pruebas que ayudan en vez de estorbar'),
    description: l('Cover the 20 most used components.', 'Cobrir os 20 componentes mais usados.', 'Cubrir los 20 componentes más usados.'),
    steps: [[l('Pair with Yara for one morning', 'Fazer dupla com a Yara por uma manhã', 'Trabajar en pareja con Yara una mañana'), 48], [l('Cover form components', 'Cobrir os componentes de formulário', 'Cubrir los componentes de formulario'), 11], [l('Cover navigation', 'Cobrir a navegação', 'Cubrir la navegación')], [l('Write a one-page guide', 'Escrever um guia de uma página', 'Escribir una guía de una página')]] }),
  plan({ id: 'strategy', personId: 'priya', by: 'priya', skillId: 'strategy', due: 88, created: 120, updated: 34,
    title: l('Think in years, not sprints', 'Pensar em anos, não em sprints', 'Pensar en años, no en sprints'),
    description: l('Prepare to lead a product from its first day.', 'Me preparar para liderar um produto desde o primeiro dia.', 'Prepararme para liderar un producto desde el primer día.'),
    steps: [[l('Shadow Samuel in two planning rounds', 'Acompanhar o Samuel em duas rodadas de planejamento', 'Acompañar a Samuel en dos rondas de planificación'), 70], [l('Write a three-year view of Lumen', 'Escrever uma visão de três anos para o Lumen', 'Escribir una visión de tres años para Lumen'), 34], [l('Defend it in front of the leads', 'Defendê-la diante das lideranças', 'Defenderla ante los responsables')]] }),
  plan({ id: 'code', personId: 'noah', by: 'theo', skillId: 'react', due: 17, created: 85, updated: 28,
    title: l('From file to browser', 'Do arquivo ao navegador', 'Del archivo al navegador'),
    description: l('Ship one animation without a handoff.', 'Publicar uma animação sem repassar para outra pessoa.', 'Publicar una animación sin pasarla a otra persona.'),
    steps: [[l('Finish the interactive course', 'Terminar o curso interativo', 'Terminar el curso interactivo'), 58], [l('Rebuild an old animation in code', 'Refazer uma animação antiga em código', 'Rehacer una animación antigua en código'), 28], [l('Ship it with Lucas reviewing', 'Publicar com revisão do Lucas', 'Publicarla con revisión de Lucas')]],
    feedback: [['theo', 27, l('You were closer than you thought. Ask Lucas this week, not next.', 'Você estava mais perto do que pensava. Fale com o Lucas nesta semana, não na próxima.', 'Estabas más cerca de lo que creías. Habla con Lucas esta semana, no la próxima.')]] }),
  plan({ id: 'coach', personId: 'ines', by: 'david', skillId: 'coaching', due: 65, created: 100, updated: 19,
    title: l('Ask first, answer later', 'Perguntar primeiro, responder depois', 'Preguntar primero, responder después'),
    description: l('Turn one-on-ones into coaching conversations.', 'Transformar as conversas individuais em conversas de orientação.', 'Convertir las conversaciones individuales en conversaciones de orientación.'),
    steps: [[l('Join Amara’s coaching circle', 'Participar da roda de coaching da Amara', 'Unirme al círculo de coaching de Amara'), 76], [l('Practise with Sofía and Kenji', 'Praticar com a Sofía e o Kenji', 'Practicar con Sofía y Kenji'), 19], [l('Ask both for feedback', 'Pedir feedback aos dos', 'Pedir feedback a ambos')]] }),
  plan({ id: 'cloud', personId: 'kenji', by: 'kenji', skillId: 'cloud', due: -9, created: 170, updated: 9, status: 'done',
    title: l('Cloud certification', 'Certificação de nuvem', 'Certificación de nube'), description: l('Study on Wednesday mornings.', 'Estudar nas manhãs de quarta.', 'Estudiar los miércoles por la mañana.'),
    steps: [[l('Networking module', 'Módulo de redes', 'Módulo de redes'), 110], [l('Practice exam', 'Simulado', 'Examen de práctica'), 37], [l('Final exam', 'Prova final', 'Examen final'), 9]] }),
  plan({ id: 'facil', personId: 'sofia', by: 'ines', skillId: 'facilitation', due: 33, created: 50, updated: 22,
    title: l('Workshops with a beginning and an end', 'Workshops com começo e fim', 'Talleres con principio y final'), description: l('Prepare enough to improvise well.', 'Preparar o suficiente para improvisar bem.', 'Preparar lo suficiente para improvisar bien.'),
    steps: [[l('Co-host a session with Tomáš', 'Conduzir uma sessão com o Tomáš', 'Conducir una sesión con Tomáš'), 22], [l('Lead a resilience exercise', 'Liderar um exercício de resiliência', 'Dirigir un ejercicio de resiliencia')], [l('Collect feedback from the group', 'Coletar feedback do grupo', 'Recoger feedback del grupo')]] }),
  plan({ id: 'let-go', personId: 'camila', by: 'rafael', skillId: 'delegation', due: 12, created: 90, updated: 41,
    title: l('Letting go of the last 10%', 'Soltar os últimos 10%', 'Soltar el último 10 %'), description: l('Two projects shipped without my final approval.', 'Dois projetos entregues sem a minha aprovação final.', 'Dos proyectos entregados sin mi aprobación final.'),
    steps: [[l('Agree what “good” means with Zoé and Oliver', 'Combinar com a Zoé e o Oliver o que é “bom”', 'Acordar con Zoé y Oliver qué es “bueno”'), 64], [l('Step out of the anniversary project', 'Sair do projeto do aniversário', 'Salir del proyecto del aniversario'), 41], [l('Review together what happened', 'Rever juntos o que aconteceu', 'Revisar juntos qué pasó')]] }),
  plan({ id: 'story', personId: 'mei', by: 'camila', skillId: 'storytelling', due: 46, created: 45, updated: 8,
    title: l('Numbers with a plot', 'Números com enredo', 'Números con argumento'), description: l('Present results in five minutes, no jargon.', 'Apresentar resultados em cinco minutos, sem jargão.', 'Presentar resultados en cinco minutos, sin jerga.'),
    steps: [[l('Rewrite one report with Oliver', 'Reescrever um relatório com o Oliver', 'Reescribir un informe con Oliver'), 27], [l('Rehearse with Beatriz', 'Ensaiar com a Beatriz', 'Ensayar con Beatriz'), 8], [l('Present to the studio', 'Apresentar para o estúdio', 'Presentar ante el estudio')]] }),
  plan({ id: 'nego', personId: 'hana', by: 'hana', skillId: 'negotiation', due: 74, created: 55, updated: 25,
    title: l('Protect time for research', 'Proteger o tempo da pesquisa', 'Proteger el tiempo de investigación'), description: l('Agree on research time in every new project.', 'Combinar tempo de pesquisa em todo projeto novo.', 'Acordar tiempo de investigación en cada proyecto nuevo.'),
    steps: [[l('Learn how Ruth prepares a negotiation', 'Aprender como a Ruth prepara uma negociação', 'Aprender cómo Ruth prepara una negociación'), 25], [l('Try it on the next proposal', 'Testar na próxima proposta', 'Probarlo en la próxima propuesta')]] }),
  plan({ id: 'chart', personId: 'elias', by: 'hana', skillId: 'storytelling', due: 28, created: 75, updated: 52,
    title: l('One chart, one message', 'Um gráfico, uma mensagem', 'Un gráfico, un mensaje'), description: l('Make findings easy to retell.', 'Fazer com que os achados sejam fáceis de recontar.', 'Lograr que los hallazgos sean fáciles de contar.'),
    steps: [[l('Rewrite last quarter’s summary', 'Reescrever o resumo do último trimestre', 'Reescribir el resumen del último trimestre'), 52], [l('Ask three people what they remember', 'Perguntar a três pessoas do que elas lembram', 'Preguntar a tres personas qué recuerdan')]] }),
  plan({ id: 'proto', personId: 'beatriz', by: 'beatriz', skillId: 'prototyping', due: 58, created: 38, updated: 13,
    title: l('Bring something to touch', 'Levar algo para tocar', 'Llevar algo que se pueda tocar'), description: l('Use quick prototypes in interviews.', 'Usar protótipos rápidos nas entrevistas.', 'Usar prototipos rápidos en las entrevistas.'),
    steps: [[l('Learn the basics with Marina', 'Aprender o básico com a Marina', 'Aprender lo básico con Marina'), 13], [l('Prototype the next interview guide', 'Prototipar o próximo roteiro de entrevista', 'Prototipar la próxima guía de entrevista')]] }),
  plan({ id: 'data', personId: 'diego', by: 'ruth', skillId: 'analytics', due: 36, created: 62, updated: 30, status: 'paused',
    title: l('Read our hiring data', 'Ler nossos dados de contratação', 'Leer nuestros datos de contratación'), description: l('Know where good candidates give up.', 'Saber onde boas candidaturas desistem.', 'Saber dónde abandonan las buenas candidaturas.'),
    steps: [[l('Map the current steps', 'Mapear as etapas atuais', 'Mapear las etapas actuales'), 30], [l('Build a simple report with Elias', 'Montar um relatório simples com o Elias', 'Crear un informe sencillo con Elias')]] }),
  plan({ id: 'draw', personId: 'tomas', by: 'tomas', skillId: 'illustration', due: 80, created: 44, updated: 16,
    title: l('Beyond the stick figure', 'Além do boneco palito', 'Más allá del monigote'), description: l('Illustrate my own workshop cards.', 'Ilustrar minhas próprias cartas de workshop.', 'Ilustrar mis propias tarjetas de taller.'),
    steps: [[l('Draw something every day for two weeks', 'Desenhar algo todo dia por duas semanas', 'Dibujar algo cada día durante dos semanas'), 16], [l('Ask Zoé for a critique', 'Pedir uma crítica à Zoé', 'Pedir una crítica a Zoé')], [l('Print the first deck', 'Imprimir o primeiro baralho', 'Imprimir la primera baraja')]] }),
  plan({ id: 'brand', personId: 'leila', by: 'ruth', skillId: 'brandStrategy', due: 70, created: 30, updated: 4,
    title: l('Understand what our brand says', 'Entender o que nossa marca diz', 'Entender qué dice nuestra marca'), description: l('Learn the thinking behind the look.', 'Aprender o pensamento por trás do visual.', 'Aprender el pensamiento detrás de la imagen.'),
    steps: [[l('Read the brand guide with Camila', 'Ler o guia de marca com a Camila', 'Leer la guía de marca con Camila'), 4], [l('Write the studio story in one page', 'Escrever a história do estúdio em uma página', 'Escribir la historia del estudio en una página')]] }),
]

/* ---------- One-on-ones ---------- */

export const seedMeetings = (): Meeting[] => [
  { id: 'mt-1', title: l('Fortnightly catch-up', 'Bate-papo quinzenal', 'Puesta al día quincenal'), hostId: 'theo', participantIds: ['theo', 'marina'], date: daysAgo(-3, 14), completed: false,
    topics: [
      { id: 'a', text: l('Aurora: what did the patients say?', 'Aurora: o que os pacientes disseram?', 'Aurora: ¿qué dijeron los pacientes?'), done: false },
      { id: 'b', text: l('Mentoring someone next year', 'Ser mentora de alguém no ano que vem', 'Ser mentora de alguien el próximo año'), done: false },
      { id: 'c', text: l('How is the workload, honestly?', 'Como está a carga de trabalho, de verdade?', '¿Cómo va la carga de trabajo, de verdad?'), done: false },
    ], notes: [], nextSteps: [] },
  { id: 'mt-2', title: l('After the big presentation', 'Depois da grande apresentação', 'Después de la gran presentación'), hostId: 'theo', participantIds: ['theo', 'marina'], date: daysAgo(12, 14), completed: true,
    topics: [
      { id: 'a', text: l('How it felt to present', 'Como foi apresentar', 'Cómo fue presentar'), done: true },
      { id: 'b', text: l('Next step for the speaking plan', 'Próximo passo do plano de falar em público', 'Próximo paso del plan para hablar en público'), done: true },
    ],
    notes: [
      { id: 'n1', authorId: 'marina', date: daysAgo(12, 15), visibility: 'shared', text: l('Nerves came before, not during. A smaller room for rehearsal helped.', 'O nervosismo veio antes, não durante. Ensaiar numa sala menor ajudou.', 'Los nervios llegaron antes, no durante. Ensayar en una sala pequeña ayudó.') },
      { id: 'n2', authorId: 'theo', date: daysAgo(12, 15), visibility: 'private', text: l('Remember to mention her to the conference team.', 'Lembrar de falar dela para a equipe da conferência.', 'Recordar hablar de ella con el equipo de la conferencia.') },
      { id: 'n3', authorId: 'marina', date: daysAgo(12, 16), visibility: 'private', text: l('He noticed. I should ask for the bigger stage.', 'Ele reparou. Eu deveria pedir o palco maior.', 'Se dio cuenta. Debería pedir el escenario más grande.') },
    ],
    nextSteps: [
      { id: 's1', text: l('Send three event suggestions', 'Enviar três sugestões de eventos', 'Enviar tres sugerencias de eventos'), ownerId: 'theo', done: true },
      { id: 's2', text: l('Choose one event and apply', 'Escolher um evento e se inscrever', 'Elegir un evento y postularse'), ownerId: 'marina', done: false },
    ] },
  { id: 'mt-3', title: l('Pairing on prototypes', 'Dupla de protótipos', 'Prototipos en pareja'), hostId: 'marina', participantIds: ['marina', 'beatriz'], date: daysAgo(-6, 10), completed: false,
    topics: [{ id: 'a', text: l('A prototype people can hold', 'Um protótipo que as pessoas possam segurar', 'Un prototipo que se pueda tener en la mano'), done: false }], notes: [], nextSteps: [] },
  { id: 'mt-4', title: l('Noah and the last mile', 'Noah e a reta final', 'Noah y el último tramo'), hostId: 'theo', participantIds: ['theo', 'noah'], date: daysAgo(-1, 11), completed: false,
    topics: [{ id: 'a', text: l('What is keeping the animation from shipping?', 'O que falta para publicar a animação?', '¿Qué falta para publicar la animación?'), done: false }], notes: [], nextSteps: [] },
  { id: 'mt-5', title: l('Rhythm check', 'Como está o ritmo', 'Cómo va el ritmo'), hostId: 'theo', participantIds: ['theo', 'lucas'], date: daysAgo(20, 16), completed: true,
    topics: [{ id: 'a', text: l('Late nights lately', 'Noites longas ultimamente', 'Noches largas últimamente'), done: true }],
    notes: [{ id: 'n1', authorId: 'theo', date: daysAgo(20, 17), visibility: 'management', text: l('We agreed on no releases after 6 p.m.', 'Combinamos: nada de publicar depois das 18h.', 'Acordamos no publicar después de las 18 h.') }],
    nextSteps: [{ id: 's1', text: l('Move the release window to mornings', 'Passar as publicações para a manhã', 'Pasar las publicaciones a la mañana'), ownerId: 'lucas', done: false }] },
  { id: 'mt-6', title: l('Growing the Hearth team', 'O crescimento da equipe Hearth', 'El crecimiento del equipo Hearth'), hostId: 'amara', participantIds: ['amara', 'ruth'], date: daysAgo(-2, 9), completed: false,
    topics: [{ id: 'a', text: l('Leila’s first six months', 'Os primeiros seis meses da Leila', 'Los primeros seis meses de Leila'), done: false }, { id: 'b', text: l('Office accessibility review', 'Revisão de acessibilidade do escritório', 'Revisión de accesibilidad de la oficina'), done: false }], notes: [], nextSteps: [] },
  { id: 'mt-7', title: l('Leadership, one year on', 'Liderança, um ano depois', 'Liderazgo, un año después'), hostId: 'amara', participantIds: ['amara', 'theo'], date: daysAgo(26, 10), completed: true,
    topics: [{ id: 'a', text: l('What the team needs from Theo', 'O que a equipe precisa do Theo', 'Qué necesita el equipo de Theo'), done: true }],
    notes: [{ id: 'n1', authorId: 'amara', date: daysAgo(26, 11), visibility: 'shared', text: l('More presence, not more meetings.', 'Mais presença, não mais reuniões.', 'Más presencia, no más reuniones.') }],
    nextSteps: [{ id: 's1', text: l('Open hour every Thursday', 'Hora aberta toda quinta', 'Hora abierta cada jueves'), ownerId: 'theo', done: true }] },
]

/* ---------- Recognition ---------- */

const kudos = (id: number, fromId: string, toId: string, valueId: string, d: number, message: Localized, cheers: string[] = []): Recognition => ({
  id: `r-${id}`, fromId, toId, valueId, date: daysAgo(d, 11), message, cheers,
})
export const seedRecognitions = (): Recognition[] => [
  kudos(1, 'beatriz', 'marina', 'together', 2, l('Marina stayed after hours to help me build my first prototype and never once touched my mouse.', 'A Marina ficou depois do horário me ajudando a montar meu primeiro protótipo e não pegou no meu mouse nem uma vez.', 'Marina se quedó después de hora ayudándome con mi primer prototipo y no tocó mi ratón ni una vez.'), ['hana', 'theo', 'zoe']),
  kudos(2, 'theo', 'lucas', 'care', 4, l('For cutting the loading time in half and telling nobody until I noticed.', 'Por reduzir o carregamento pela metade e não contar a ninguém até eu perceber.', 'Por reducir la carga a la mitad y no decírselo a nadie hasta que lo noté.'), ['marina', 'priya']),
  kudos(3, 'sofia', 'kenji', 'care', 7, l('His migration notes saved my Sunday. Literally, my whole Sunday.', 'As notas de migração dele salvaram meu domingo. Literalmente, o domingo inteiro.', 'Sus notas de migración salvaron mi domingo. Literalmente, el domingo entero.'), ['ines', 'david']),
  kudos(4, 'mei', 'oliver', 'teach', 9, l('He crossed out 200 words of my report and explained every single one.', 'Ele riscou 200 palavras do meu relatório e explicou uma por uma.', 'Tachó 200 palabras de mi informe y me explicó cada una.'), ['camila', 'leila', 'marina']),
  kudos(5, 'priya', 'yara', 'everyone', 12, l('Yara asked “who are we leaving out?” in the first meeting. It changed the project.', 'A Yara perguntou “quem estamos deixando de fora?” na primeira reunião. Isso mudou o projeto.', 'Yara preguntó “¿a quién estamos dejando fuera?” en la primera reunión. Cambió el proyecto.'), ['amara', 'samuel', 'marina', 'david']),
  kudos(6, 'marina', 'noah', 'teach', 15, l('An entire afternoon teaching me easing curves with dance steps. I finally understood.', 'Uma tarde inteira me ensinando curvas de animação com passos de dança. Finalmente entendi.', 'Una tarde entera enseñándome curvas de animación con pasos de baile. Por fin lo entendí.'), ['theo', 'lucas']),
  kudos(7, 'ruth', 'leila', 'candour', 18, l('She asked why we did the newsletter that way. Nobody knew. Now it is better.', 'Ela perguntou por que fazíamos a carta daquele jeito. Ninguém sabia. Agora está melhor.', 'Preguntó por qué hacíamos la carta así. Nadie lo sabía. Ahora es mejor.'), ['amara', 'tomas']),
  kudos(8, 'samuel', 'hana', 'candour', 23, l('For telling me my favourite idea did not survive a single interview.', 'Por me contar que minha ideia favorita não sobreviveu a uma única entrevista.', 'Por decirme que mi idea favorita no sobrevivió a una sola entrevista.'), ['clara', 'elias', 'beatriz']),
  kudos(9, 'lucas', 'marina', 'candour', 28, l('She apologised before I even realised she had been short with me. That is rare.', 'Ela pediu desculpas antes de eu perceber que tinha sido seca comigo. Isso é raro.', 'Me pidió perdón antes de que yo notara que había sido cortante. Eso es raro.'), ['priya']),
  kudos(10, 'camila', 'zoe', 'care', 34, l('Sixty stamps, each one with a story. The client framed them.', 'Sessenta selos, cada um com uma história. O cliente emoldurou.', 'Sesenta sellos, cada uno con una historia. El cliente los enmarcó.'), ['clara', 'marina']),
  kudos(11, 'amara', 'ruth', 'together', 41, l('She ran the whole office move and still remembered every birthday.', 'Ela cuidou da mudança inteira do escritório e ainda lembrou de todos os aniversários.', 'Llevó toda la mudanza de la oficina y aun así recordó cada cumpleaños.'), ['diego', 'samuel', 'tomas']),
  kudos(12, 'david', 'ines', 'together', 55, l('A year without a serious outage, and she says “we” every time.', 'Um ano sem nenhuma queda séria, e ela sempre diz “nós”.', 'Un año sin caídas graves, y siempre dice “nosotros”.'), ['sofia', 'kenji', 'yara']),
  kudos(13, 'elias', 'beatriz', 'teach', 63, l('I came for the numbers and she made me listen to the recordings. She was right.', 'Eu vim pelos números e ela me fez ouvir as gravações. Tinha razão.', 'Vine por los números y me hizo escuchar las grabaciones. Tenía razón.'), ['hana']),
  kudos(14, 'diego', 'tomas', 'everyone', 70, l('His workshop had something for the loud people and for the quiet ones.', 'O workshop dele tinha espaço para quem fala alto e para quem fala baixo.', 'Su taller tenía sitio para quienes hablan alto y para quienes hablan bajo.'), ['leila', 'ruth']),
]

/* ---------- Notes and journal ---------- */

const note = (id: string, personId: string, d: number, text: Localized, extra: Partial<Note> = {}): Note => ({
  id: `nt-${id}`, personId, kind: 'note', date: daysAgo(d), text, tone: 'yellow', visibility: 'private', ...extra,
})
export const seedNotes = (): Note[] => [
  note('1', 'marina', 3, l('Start with the ugliest version.', 'Comece pela versão mais feia.', 'Empieza por la versión más fea.'), { tone: 'sky', visibility: 'organization' }),
  note('2', 'marina', 11, l('Ask before you solve.', 'Pergunte antes de resolver.', 'Pregunta antes de resolver.'), { tone: 'pink', visibility: 'organization' }),
  note('3', 'marina', 19, l('Quiet is also progress.', 'Silêncio também é progresso.', 'El silencio también es avance.'), { tone: 'yellow', visibility: 'shared' }),
  note('4', 'marina', 5, l('Call grandma about the blue thread.', 'Ligar para a vó sobre a linha azul.', 'Llamar a la abuela por el hilo azul.'), { tone: 'mint' }),
  note('5', 'marina', 15, l('Before the talk I wrote my first sentence on my palm. I never looked at it. Knowing it was there was enough. Maybe confidence is just that: something small you carry and do not need to use.', 'Antes da apresentação escrevi a primeira frase na palma da mão. Nem olhei. Saber que estava ali bastou. Talvez confiança seja só isso: algo pequeno que a gente carrega e não precisa usar.', 'Antes de la charla escribí mi primera frase en la palma de la mano. No la miré. Saber que estaba ahí bastó. Quizá la confianza sea solo eso: algo pequeño que llevas y no necesitas usar.'), { kind: 'entry', tone: 'lilac', title: l('What I carried in my hand', 'O que levei na mão', 'Lo que llevé en la mano') }),
  note('6', 'marina', 29, l('One of the patients said the app “spoke like a letter from the bank”. I keep repeating it to myself. Nobody wants a letter from the bank when they are scared.', 'Uma das pacientes disse que o app “falava como carta de banco”. Fico repetindo isso. Ninguém quer uma carta de banco quando está com medo.', 'Una paciente dijo que la app “hablaba como una carta del banco”. No dejo de repetírmelo. Nadie quiere una carta del banco cuando tiene miedo.'), { kind: 'entry', tone: 'sky', visibility: 'shared', title: l('A letter from the bank', 'Carta de banco', 'Una carta del banco') }),
  note('7', 'theo', 8, l('Leave the room sooner.', 'Sair da sala mais cedo.', 'Salir antes de la sala.'), { tone: 'sky', visibility: 'organization' }),
  note('8', 'theo', 14, l('Ask Noah about the stage, not the software.', 'Perguntar ao Noah sobre o palco, não sobre o software.', 'Preguntar a Noah por el escenario, no por el software.'), { tone: 'yellow' }),
  note('9', 'amara', 6, l('Tuesday door is open.', 'Terça a porta está aberta.', 'El martes la puerta está abierta.'), { tone: 'mint', visibility: 'organization' }),
  note('10', 'amara', 12, l('What are we not saying?', 'O que não estamos dizendo?', '¿Qué no estamos diciendo?'), { tone: 'pink', visibility: 'organization' }),
  note('11', 'lucas', 10, l('Milliseconds are manners.', 'Milissegundos são boas maneiras.', 'Los milisegundos son buenos modales.'), { tone: 'yellow', visibility: 'organization' }),
  note('12', 'noah', 7, l('5, 6, 7, 8…', '5, 6, 7, 8…', '5, 6, 7, 8…'), { tone: 'mint', visibility: 'organization' }),
  note('13', 'camila', 9, l('Third version, always.', 'Sempre a terceira versão.', 'Siempre la tercera versión.'), { tone: 'pink', visibility: 'organization' }),
  note('14', 'oliver', 16, l('Cut the first paragraph.', 'Corte o primeiro parágrafo.', 'Corta el primer párrafo.'), { tone: 'sky', visibility: 'organization' }),
  note('15', 'hana', 13, l('Count to seven before speaking.', 'Contar até sete antes de falar.', 'Contar hasta siete antes de hablar.'), { tone: 'yellow', visibility: 'organization' }),
  note('16', 'zoe', 5, l('More pink. No, more.', 'Mais rosa. Não, mais.', 'Más rosa. No, más.'), { tone: 'pink', visibility: 'organization' }),
  note('17', 'samuel', 21, l('Bad news first.', 'Primeiro as más notícias.', 'Primero las malas noticias.'), { tone: 'sky', visibility: 'organization' }),
  note('18', 'tomas', 4, l('Buy more scissors.', 'Comprar mais tesouras.', 'Comprar más tijeras.'), { tone: 'yellow', visibility: 'organization' }),
]
