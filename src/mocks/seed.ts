import type { Database, Organization, Person, Team, UserSettings } from '@/types'
import { seedGoals, seedMeetings, seedMoods, seedNotes, seedPlans, seedRecognitions } from './activity'
import { l } from './catalog'
import { peopleA } from './people-a'
import { peopleB } from './people-b'

export const DB_VERSION = 4

const teams = (): Team[] => [
  { id: 'canvas', name: 'Canvas', leadId: 'ryan', tone: 'lilac', purpose: l('We shape the products people touch every day.', 'Damos forma aos produtos que as pessoas usam todos os dias.', 'Damos forma a los productos que la gente usa cada día.'),
    goals: [
      { id: 't1', text: l('Launch the Aurora patient guide', 'Lançar o guia do paciente da Aurora', 'Lanzar la guía del paciente de Aurora'), done: false },
      { id: 't2', text: l('Keep one library for all products', 'Manter uma só biblioteca para todos os produtos', 'Mantener una sola biblioteca para todos los productos'), done: true },
      { id: 't3', text: l('Design reviews led by a different person each month', 'Revisões de design conduzidas por uma pessoa diferente a cada mês', 'Revisiones de diseño dirigidas por una persona distinta cada mes'), done: false },
    ] },
  { id: 'foundation', name: 'Foundation', leadId: 'megan', tone: 'sky', purpose: l('We keep things standing, so nobody has to think about it.', 'Mantemos tudo de pé para que ninguém precise pensar nisso.', 'Mantenemos todo en pie para que nadie tenga que pensarlo.'),
    goals: [
      { id: 't1', text: l('Zero night alerts that could have waited', 'Zero alertas noturnos que poderiam esperar', 'Cero alertas nocturnas que podían esperar'), done: false },
      { id: 't2', text: l('Every new screen tested by keyboard', 'Toda tela nova testada pelo teclado', 'Cada pantalla nueva probada con teclado'), done: true },
    ] },
  { id: 'signal', name: 'Signal', leadId: 'chloe', tone: 'pink', purpose: l('We help good work be noticed, without shouting.', 'Ajudamos o bom trabalho a ser visto, sem gritar.', 'Ayudamos a que el buen trabajo se note, sin gritar.'),
    goals: [
      { id: 't1', text: l('One honest case study every month', 'Um estudo de caso sincero por mês', 'Un caso de estudio sincero al mes'), done: false },
      { id: 't2', text: l('Share experiment results with everyone', 'Compartilhar os resultados dos experimentos com todos', 'Compartir los resultados de los experimentos con todos'), done: false },
    ] },
  { id: 'compass', name: 'Compass', leadId: 'hannah', tone: 'yellow', purpose: l('We ask better questions before anyone builds an answer.', 'Fazemos perguntas melhores antes que alguém construa uma resposta.', 'Hacemos mejores preguntas antes de que alguien construya una respuesta.'),
    goals: [
      { id: 't1', text: l('Everyone at the studio joins one interview', 'Todos no estúdio participam de uma entrevista', 'Todo el estudio participa en una entrevista'), done: false },
      { id: 't2', text: l('Research time in every proposal', 'Tempo de pesquisa em toda proposta', 'Tiempo de investigación en cada propuesta'), done: false },
      { id: 't3', text: l('Three-year direction agreed', 'Direção de três anos definida', 'Dirección a tres años acordada'), done: true },
    ] },
  { id: 'hearth', name: 'Hearth', leadId: 'ruth', tone: 'mint', purpose: l('We look after the place where everyone else works.', 'Cuidamos do lugar onde todo mundo trabalha.', 'Cuidamos el lugar donde trabajan todos los demás.'),
    goals: [
      { id: 't1', text: l('A first week nobody forgets', 'Uma primeira semana inesquecível', 'Una primera semana inolvidable'), done: true },
      { id: 't2', text: l('A learning day every month', 'Um dia de aprendizado por mês', 'Un día de aprendizaje al mes'), done: false },
    ] },
]

const org = (): Organization => ({
  name: 'Numa Studio',
  founded: new Date().getFullYear() - 7,
  description: l('An independent product studio of 25 people in 18 cities. We design, build and look after digital things that people need to trust.', 'Um estúdio independente de produtos com 25 pessoas em 18 cidades. Desenhamos, construímos e cuidamos de coisas digitais em que as pessoas precisam confiar.', 'Un estudio independiente de productos con 25 personas en 18 ciudades. Diseñamos, construimos y cuidamos cosas digitales en las que la gente necesita confiar.'),
  mission: l('Make useful things, together, without wearing anyone out.', 'Fazer coisas úteis, juntos, sem desgastar ninguém.', 'Hacer cosas útiles, en equipo, sin desgastar a nadie.'),
  vision: l('A place where people do the best work of their lives and still have a life.', 'Um lugar onde as pessoas fazem o melhor trabalho da vida e ainda têm vida.', 'Un lugar donde las personas hacen el mejor trabajo de su vida y siguen teniendo vida.'),
  values: [
    { id: 'together', name: l('Carry it together', 'Carregar juntos', 'Llevarlo entre todos'), tone: 'yellow', related: ['collaboration', 'empathy'], description: l('We offer help before it is asked for.', 'Oferecemos ajuda antes que alguém peça.', 'Ofrecemos ayuda antes de que la pidan.') },
    { id: 'care', name: l('Care about the inside', 'Cuidar do avesso', 'Cuidar el revés'), tone: 'lilac', related: ['craft', 'creativity'], description: l('We do well even what nobody will see.', 'Fazemos bem até o que ninguém vai ver.', 'Hacemos bien incluso lo que nadie verá.') },
    { id: 'candour', name: l('Say it kindly, say it soon', 'Falar com gentileza, falar logo', 'Decirlo con amabilidad y pronto'), tone: 'sky', related: ['honesty', 'courage'], description: l('We do not let small things become big silences.', 'Não deixamos coisas pequenas virarem grandes silêncios.', 'No dejamos que lo pequeño se vuelva un gran silencio.') },
    { id: 'teach', name: l('Learn out loud', 'Aprender em voz alta', 'Aprender en voz alta'), tone: 'mint', related: ['learning', 'leadership'], description: l('We share what we know and admit what we do not.', 'Compartilhamos o que sabemos e admitimos o que não sabemos.', 'Compartimos lo que sabemos y admitimos lo que no.') },
    { id: 'everyone', name: l('Make room for everyone', 'Abrir espaço para todos', 'Hacer sitio para todos'), tone: 'pink', related: ['inclusion', 'balance', 'autonomy'], description: l('If somebody is left out, we are not finished.', 'Se alguém ficou de fora, ainda não terminamos.', 'Si alguien quedó fuera, no hemos terminado.') },
  ],
})

export const DEFAULT_SETTINGS: UserSettings = {
  notifications: { recognition: true, oneOnOnes: true, plans: true, checkIn: true },
  includeInAggregates: true,
  suggestConnections: true,
  readNotifications: [],
}

/** Robert is on leave and opted out, so team Signal is too small for mood averages. */
const settings = (people: Person[]) =>
  Object.fromEntries(people.map((p) => [p.id, { ...DEFAULT_SETTINGS, includeInAggregates: p.id !== 'robert' }]))

export function createSeed(): Database {
  const people = [...peopleA(), ...peopleB()]
  return {
    version: DB_VERSION,
    people,
    teams: teams(),
    org: org(),
    moods: seedMoods(),
    goals: seedGoals(),
    plans: seedPlans(),
    meetings: seedMeetings(),
    recognitions: seedRecognitions(),
    notes: seedNotes(),
    collections: [
      { id: 'c1', name: l('To launch a new product', 'Para lançar um produto', 'Para lanzar un producto'), skillIds: ['discovery', 'productDesign', 'react', 'apis', 'growth'], createdBy: 'rachel' },
      { id: 'c2', name: l('To make things accessible', 'Para tornar acessível', 'Para hacerlo accesible'), skillIds: ['accessibility', 'testing', 'userResearch', 'writing'], createdBy: 'lauren' },
      { id: 'c3', name: l('To tell our story', 'Para contar nossa história', 'Para contar nuestra historia'), skillIds: ['brandStrategy', 'storytelling', 'copywriting', 'visualIdentity', 'publicSpeaking'], createdBy: 'chloe' },
    ],
    groups: [
      { id: 'gr1', name: l('Clay & coffee', 'Argila & café', 'Arcilla y café'), description: l('Ceramics on the first Saturday of the month. Crooked bowls welcome.', 'Cerâmica no primeiro sábado do mês. Tigelas tortas são bem-vindas.', 'Cerámica el primer sábado del mes. Los cuencos torcidos son bienvenidos.'), tone: 'peach', members: ['emily', 'ryan', 'chloe', 'zoe', 'claire', 'thomas'] },
      { id: 'gr2', name: l('Slow runners', 'Corredores sem pressa', 'Corredores sin prisa'), description: l('Nobody gets left behind. Podcasts allowed.', 'Ninguém fica para trás. Pode ouvir podcast.', 'Nadie se queda atrás. Se permiten pódcast.'), tone: 'mint', members: ['megan', 'rachel', 'ethan', 'samuel', 'robert'] },
      { id: 'gr3', name: l('One film a month', 'Um filme por mês', 'Una película al mes'), description: l('We watch apart and argue together.', 'Assistimos separados e discutimos juntos.', 'La vemos por separado y la discutimos en grupo.'), tone: 'lilac', members: ['noah', 'chloe', 'dylan', 'ruth', 'madison'] },
      { id: 'gr4', name: l('The studio band', 'A banda do estúdio', 'La banda del estudio'), description: l('Bass, a choir that cannot sing, one very patient drummer.', 'Baixo, um coral que não canta e uma pessoa muito paciente na bateria.', 'Un bajo, un coro que no sabe cantar y una persona muy paciente a la batería.'), tone: 'sky', members: ['luke', 'brooke', 'noah', 'sarah', 'leah'] },
      { id: 'gr5', name: l('Table for six', 'Mesa para seis', 'Mesa para seis'), description: l('Board games, bread by David.', 'Jogos de tabuleiro com pão do David.', 'Juegos de mesa con pan de David.'), tone: 'yellow', members: ['david', 'kevin', 'thomas', 'ethan'] },
    ],
    settings: settings(people),
  }
}
