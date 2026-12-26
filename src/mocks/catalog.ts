import type { DepartmentId, Localized, MoodKey, SkillCategory, Tone } from '@/types'

export const l = (en: string, pt: string, es: string): Localized => ({ en, pt, es })
const same = (name: string) => l(name, name, name)

export const DEPARTMENTS: Record<DepartmentId, { name: Localized; tone: Tone; headId: string }> = {
  design: { name: l('Design', 'Design', 'Diseño'), tone: 'lilac', headId: 'claire' },
  engineering: { name: l('Engineering', 'Engenharia', 'Ingeniería'), tone: 'sky', headId: 'david' },
  product: { name: l('Product', 'Produto', 'Producto'), tone: 'yellow', headId: 'samuel' },
  marketing: { name: l('Brand & Marketing', 'Marca & Marketing', 'Marca y Marketing'), tone: 'pink', headId: 'robert' },
  people: { name: l('People & Culture', 'Pessoas & Cultura', 'Personas y Cultura'), tone: 'mint', headId: 'angela' },
}

export const CATEGORY_TONE: Record<SkillCategory, Tone> = {
  design: 'lilac', engineering: 'sky', product: 'yellow', marketing: 'pink',
  business: 'peach', leadership: 'mint', communication: 'peach', research: 'sky',
}
export const CATEGORIES = Object.keys(CATEGORY_TONE) as SkillCategory[]

export const SKILLS: Record<string, { name: Localized; category: SkillCategory }> = {
  productDesign: { name: l('Product Design', 'Design de Produto', 'Diseño de Producto'), category: 'design' },
  designSystems: { name: same('Design Systems'), category: 'design' },
  prototyping: { name: l('Prototyping', 'Prototipagem', 'Prototipado'), category: 'design' },
  motion: { name: l('Motion Design', 'Motion Design', 'Diseño de Movimiento'), category: 'design' },
  visualIdentity: { name: l('Visual Identity', 'Identidade Visual', 'Identidad Visual'), category: 'design' },
  illustration: { name: l('Illustration', 'Ilustração', 'Ilustración'), category: 'design' },
  accessibility: { name: l('Accessibility', 'Acessibilidade', 'Accesibilidad'), category: 'design' },
  react: { name: same('React'), category: 'engineering' },
  typescript: { name: same('TypeScript'), category: 'engineering' },
  apis: { name: l('API Design', 'Design de APIs', 'Diseño de APIs'), category: 'engineering' },
  cloud: { name: l('Cloud Infrastructure', 'Infraestrutura em Nuvem', 'Infraestructura en la Nube'), category: 'engineering' },
  observability: { name: l('Observability', 'Observabilidade', 'Observabilidad'), category: 'engineering' },
  testing: { name: l('Test Automation', 'Automação de Testes', 'Automatización de Pruebas'), category: 'engineering' },
  python: { name: same('Python'), category: 'engineering' },
  roadmap: { name: l('Roadmapping', 'Construção de Roadmap', 'Planificación de Roadmap'), category: 'product' },
  discovery: { name: l('Product Discovery', 'Descoberta de Produto', 'Descubrimiento de Producto'), category: 'product' },
  prioritisation: { name: l('Prioritisation', 'Priorização', 'Priorización'), category: 'product' },
  brandStrategy: { name: l('Brand Strategy', 'Estratégia de Marca', 'Estrategia de Marca'), category: 'marketing' },
  copywriting: { name: l('Copywriting', 'Redação', 'Redacción'), category: 'marketing' },
  growth: { name: l('Growth Experiments', 'Experimentos de Crescimento', 'Experimentos de Crecimiento'), category: 'marketing' },
  analytics: { name: l('Marketing Analytics', 'Análise de Marketing', 'Analítica de Marketing'), category: 'marketing' },
  budgeting: { name: l('Budgeting', 'Gestão Orçamentária', 'Gestión Presupuestaria'), category: 'business' },
  negotiation: { name: l('Negotiation', 'Negociação', 'Negociación'), category: 'business' },
  operations: { name: l('Operations', 'Operações', 'Operaciones'), category: 'business' },
  hiring: { name: l('Hiring', 'Contratação', 'Contratación'), category: 'business' },
  coaching: { name: l('Coaching', 'Coaching', 'Coaching'), category: 'leadership' },
  delegation: { name: l('Delegation', 'Delegação', 'Delegación'), category: 'leadership' },
  strategy: { name: l('Strategic Thinking', 'Pensamento Estratégico', 'Pensamiento Estratégico'), category: 'leadership' },
  conflict: { name: l('Conflict Resolution', 'Resolução de Conflitos', 'Resolución de Conflictos'), category: 'leadership' },
  storytelling: { name: l('Storytelling', 'Storytelling', 'Narrativa'), category: 'communication' },
  facilitation: { name: l('Facilitation', 'Facilitação', 'Facilitación'), category: 'communication' },
  publicSpeaking: { name: l('Public Speaking', 'Falar em Público', 'Hablar en Público'), category: 'communication' },
  writing: { name: l('Clear Writing', 'Escrita Clara', 'Escritura Clara'), category: 'communication' },
  listening: { name: l('Active Listening', 'Escuta Ativa', 'Escucha Activa'), category: 'communication' },
  userResearch: { name: l('User Research', 'Pesquisa com Usuários', 'Investigación con Usuarios'), category: 'research' },
  interviews: { name: l('Interviewing', 'Entrevistas', 'Entrevistas'), category: 'research' },
  dataAnalysis: { name: l('Data Analysis', 'Análise de Dados', 'Análisis de Datos'), category: 'research' },
  synthesis: { name: l('Synthesis', 'Síntese', 'Síntesis'), category: 'research' },
}

export const VALUES: Record<string, { name: Localized; tone: Tone }> = {
  creativity: { name: l('Creativity', 'Criatividade', 'Creatividad'), tone: 'lilac' },
  autonomy: { name: l('Autonomy', 'Autonomia', 'Autonomía'), tone: 'sky' },
  collaboration: { name: l('Collaboration', 'Colaboração', 'Colaboración'), tone: 'yellow' },
  learning: { name: l('Learning', 'Aprendizado', 'Aprendizaje'), tone: 'mint' },
  leadership: { name: l('Leadership', 'Liderança', 'Liderazgo'), tone: 'peach' },
  empathy: { name: l('Empathy', 'Empatia', 'Empatía'), tone: 'pink' },
  honesty: { name: l('Honesty', 'Honestidade', 'Honestidad'), tone: 'sky' },
  craft: { name: l('Craft', 'Capricho', 'Oficio'), tone: 'lilac' },
  balance: { name: l('Balance', 'Equilíbrio', 'Equilibrio'), tone: 'mint' },
  humour: { name: l('Humour', 'Humor', 'Humor'), tone: 'yellow' },
  courage: { name: l('Courage', 'Coragem', 'Valentía'), tone: 'peach' },
  inclusion: { name: l('Inclusion', 'Inclusão', 'Inclusión'), tone: 'pink' },
}

export const INTERESTS: Record<string, Localized> = {
  ceramics: l('Ceramics', 'Cerâmica', 'Cerámica'),
  running: l('Running', 'Corrida', 'Correr'),
  cinema: l('Cinema', 'Cinema', 'Cine'),
  cooking: l('Cooking', 'Culinária', 'Cocina'),
  books: l('Books', 'Livros', 'Libros'),
  music: l('Making music', 'Fazer música', 'Hacer música'),
  photography: l('Photography', 'Fotografia', 'Fotografía'),
  gardening: l('Gardening', 'Jardinagem', 'Jardinería'),
  boardGames: l('Board games', 'Jogos de tabuleiro', 'Juegos de mesa'),
  hiking: l('Hiking', 'Trilhas', 'Senderismo'),
  languages: l('Languages', 'Idiomas', 'Idiomas'),
  volunteering: l('Volunteering', 'Voluntariado', 'Voluntariado'),
}

export const MOODS: Record<MoodKey, Tone> = {
  joyful: 'yellow', calm: 'sky', motivated: 'mint', focused: 'lilac',
  proud: 'peach', curious: 'mint', tired: 'lilac', anxious: 'pink',
}
export const MOOD_KEYS = Object.keys(MOODS) as MoodKey[]

/** Cities whose name changes with the language. Any other place is shown as written. */
export const CITIES: Record<string, Localized> = {
  Lisbon: l('Lisbon', 'Lisboa', 'Lisboa'), London: l('London', 'Londres', 'Londres'), Tokyo: l('Tokyo', 'Tóquio', 'Tokio'),
  Berlin: l('Berlin', 'Berlim', 'Berlín'), Singapore: l('Singapore', 'Singapura', 'Singapur'), Paris: l('Paris', 'Paris', 'París'),
  'Mexico City': l('Mexico City', 'Cidade do México', 'Ciudad de México'), 'New York': l('New York', 'Nova York', 'Nueva York'),
  Prague: l('Prague', 'Praga', 'Praga'), Madrid: l('Madrid', 'Madri', 'Madrid'), Dublin: l('Dublin', 'Dublin', 'Dublín'),
  Bogotá: l('Bogotá', 'Bogotá', 'Bogotá'), 'Tel Aviv': l('Tel Aviv', 'Tel Aviv', 'Tel Aviv'),
}
