export const WHATSAPP_NUMBER = '5511999999999';

export const buildWhatsAppUrl = (message) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

export const BRAND_DATA = {
  name: 'VÉRTICE',
  fullName: 'ATELIER VÉRTICE',
  subtitle: 'ARQUITETURA CONTEMPORÂNEA',
  residenceName: 'Residência Travertino',
  referenceCode: 'REF · RT-026',
  email: 'contato@ateliervertice.arq.br',
  phoneDisplay: '(11) 99999-9999',
  hours: 'Seg a Sex · 09h às 18h',
};

export const TOUR_IMAGES = {
  facadeOff: '/images/01-fachada-apagada.webp',
  facadeMidLit: '/images/01-fachada-andar-meio.webp',
  living: '/images/03-sala.webp',
  kitchen: '/images/04-cozinha.webp',
  bathroom: '/images/05-banheiro.webp',
  bedroom: '/images/06-quarto.webp',
};

export const TOTAL_FRAMES = 240;

// Ultra-minimal cinema captions during the film (full architectural narrative lives cleanly at the end)
export const TOUR_CHAPTERS = [
  {
    id: 'fachada-on',
    shortName: 'Fachada',
    index: '01 / 05',
    title: 'Fachada Noturna',
    line: 'Luz cênica 2700K no andar central.',
    start: 0.041,
    end: 0.145,
    jumpProgress: 0.075,
  },
  {
    id: 'living',
    shortName: 'Living',
    index: '02 / 05',
    title: 'Living',
    line: 'Pé-direito duplo, pedra natural e nogueira.',
    start: 0.145,
    end: 0.375,
    jumpProgress: 0.255,
  },
  {
    id: 'cozinha',
    shortName: 'Cozinha',
    index: '03 / 05',
    title: 'Cozinha',
    line: 'Ilha monolítica em mármore contínuo.',
    start: 0.375,
    end: 0.602,
    jumpProgress: 0.485,
  },
  {
    id: 'banheiro',
    shortName: 'Banho Spa',
    index: '04 / 05',
    title: 'Sala de Banho',
    line: 'Travertino esculpido e luz indireta.',
    start: 0.602,
    end: 0.828,
    jumpProgress: 0.71,
  },
  {
    id: 'suite',
    shortName: 'Suíte',
    index: '05 / 05',
    title: 'Suíte Master',
    line: 'Ripado em madeira e varanda verde.',
    start: 0.828,
    end: 1.01,
    jumpProgress: 0.93,
  },
];

// Detailed editorial portfolio narrative placed cleanly AFTER the cinema sequence
export const CONCEPT_DATA = {
  eyebrow: 'MONOGRAFIA · RESIDÊNCIA TRAVERTINO',
  headingLead: 'Matéria bruta, silêncio visual e luz',
  headingAccent: 'desenhada para permanecer.',
  leadCopy:
    'Implantada em aclive suave entre oliveiras e terraços de pedra, a Residência Travertino equilibra balanços horizontais marcantes e interiores acolhedores.',
  bodyCopy:
    'Do espelho d\'água na chegada ao pé-direito duplo da área social, cada espaço integra travertino natural, madeira nogueira e iluminação embutida 2700K em unidade absoluta.',
  specs: [
    { label: 'Área Construída', value: '680 m²' },
    { label: 'Terreno', value: '1.150 m² em aclive' },
    { label: 'Materialidade', value: 'Travertino · Nogueira · Bronze' },
    { label: 'Luminotécnica', value: 'LED linear 2700K embutido' },
    { label: 'Escopo', value: 'Arquitetura, Interiores & Obra' },
  ],
  materials: [
    {
      name: 'Travertino Romano',
      role: 'Fachada, Lareira & Banho',
      swatch: '#DDD3C3',
      detail: 'Acabamento bruto levigado',
    },
    {
      name: 'Nogueira Americana',
      role: 'Painéis, Ripados & Cozinha',
      swatch: '#6E4B32',
      detail: 'Folha natural fosca contínua',
    },
    {
      name: 'Bronze Anodizado',
      role: 'Esquadrias & Marquises',
      swatch: '#2C2621',
      detail: 'Perfis piso-teto termoacústicos',
    },
    {
      name: 'Luz 2700K',
      role: 'Sancas, Beirais & Espelhos',
      swatch: '#E7C792',
      detail: 'Iluminação indireta integrada',
    },
  ],
};

export const PILLARS_DATA = [
  {
    num: '01',
    title: 'Luz Integrada à Estrutura',
    desc: 'Rasgos lineares 2700K nascem dentro das lajes e marcenarias, criando cenas precisas do entardecer à noite.',
    meta: 'LUMINOTÉCNICA · 2700K',
    variant: 'wide',
  },
  {
    num: '02',
    title: 'Obra Previsível em BIM',
    desc: 'Estrutura, elétrica, climatização oculta e marcenaria compatibilizadas antes do início da obra.',
    meta: 'BIM 3D · ZERO RETRABALHO',
    variant: 'dark',
  },
  {
    num: '03',
    title: 'Materiais Atemporais',
    desc: 'Travertino, mármore e madeira natural escolhidos para envelhecer com elegância.',
    meta: 'CURADORIA MATERIAL',
    variant: 'standard',
  },
  {
    num: '04',
    title: 'Paisagismo & Microclima',
    desc: 'Pé-direito duplo, ventilação cruzada e espelho d\'água com oliveiras integrados à área social.',
    meta: 'CONFORTO SENSORIAL',
    variant: 'wide',
  },
];

export const GALLERY_PLATES = [
  {
    id: 'plate-1',
    num: '01',
    category: 'EXTERIOR',
    src: '/images/01-fachada-acesa.webp',
    alt: 'Fachada principal ao entardecer com iluminação embutida e espelho d\'água',
    title: 'Fachada & Espelho d\'Água',
    desc: 'Balanços horizontais com iluminação 2700K e paisagismo em terraços.',
    featured: true,
  },
  {
    id: 'plate-2',
    num: '02',
    category: 'ÁREA SOCIAL',
    src: '/images/03-sala.webp',
    alt: 'Sala de estar com pé-direito duplo, lareira em pedra travertino e painel em madeira nogueira',
    title: 'Living Pé-Direito Duplo',
    desc: 'Lareira monolítica, painel em nogueira e abertura integral para a varanda.',
    featured: false,
  },
  {
    id: 'plate-3',
    num: '03',
    category: 'GASTRONOMIA',
    src: '/images/04-cozinha.webp',
    alt: 'Cozinha gourmet minimalista com ilha monolítica em mármore e marcenaria oculta',
    title: 'Cozinha Monolítica',
    desc: 'Ilha waterfall em mármore natural com marcenaria oculta.',
    featured: false,
  },
  {
    id: 'plate-4',
    num: '04',
    category: 'BEM-ESTAR',
    src: '/images/05-banheiro.webp',
    alt: 'Sala de banho spa revestida em pedra travertino com banheira freestanding e ducha de vidro',
    title: 'Sala de Banho Spa',
    desc: 'Banheira esculpida em bloco único e espelho flutuante retroiluminado.',
    featured: false,
  },
  {
    id: 'plate-5',
    num: '05',
    category: 'ÁREA ÍNTIMA',
    src: '/images/06-quarto.webp',
    alt: 'Suíte master minimalista com painel ripado em madeira, paleta neutra e varanda privativa',
    title: 'Suíte Master',
    desc: 'Ripado em madeira quente com luz indireta e varanda privativa.',
    featured: true,
  },
];

export const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Estudo do Terreno',
    desc: 'Leitura de topografia, insolação e rotina para a implantação ideal.',
    ctaLabel: 'Avaliar terreno',
    waMessage: 'Olá, quero conversar sobre o Estudo Preliminar do meu terreno.',
  },
  {
    step: '02',
    title: 'Arquitetura & 3D',
    desc: 'Visualização fotorrealista de cada ambiente antes de aprovar a obra.',
    ctaLabel: 'Solicitar escopo',
    waMessage: 'Olá, quero saber mais sobre o projeto de Arquitetura e Interiores.',
  },
  {
    step: '03',
    title: 'Executivo & Luz',
    desc: 'Detalhamento técnico completo de pedras, esquadrias, marcenaria e LED.',
    ctaLabel: 'Ver entregáveis',
    waMessage: 'Olá, tenho interesse no Projeto Executivo e Luminotécnica.',
  },
  {
    step: '04',
    title: 'Gestão de Obra',
    desc: 'Acompanhamento técnico e validação de acabamentos até a entrega.',
    ctaLabel: 'Falar conosco',
    waMessage: 'Olá, quero entender como funciona o Acompanhamento de Obra.',
  },
];

export const TESTIMONIALS_DATA = [
  {
    quote:
      'Quando a fachada acende ao cair da tarde sobre o espelho d\'água, parece cena de filme — e passamos pela obra com clareza total de custos.',
    author: 'Marcelo & Carolina Azevedo',
    role: 'Proprietários · Residência 680 m²',
  },
  {
    quote:
      'Travertino, madeira natural e a sala integrada à varanda trouxeram sofisticação com aconchego real para o dia a dia.',
    author: 'Henrique Bastos',
    role: 'Projeto Arquitetônico + Interiores',
  },
  {
    quote:
      'O detalhamento executivo da cozinha e da sala de banho impressionou a construtora e eliminou semanas de indecisão.',
    author: 'Dra. Renata Vasconcelos',
    role: 'Residência em Terreno em Aclive',
  },
];

export const FAQ_DATA = [
  {
    question: 'Qual o prazo de desenvolvimento de um projeto completo?',
    answer:
      'Entre 4 e 6 meses do estudo preliminar ao executivo completo (arquitetura, interiores e luminotécnica), com cronograma fechado por etapa.',
  },
  {
    question: 'Vocês atendem projetos fora da cidade ou em outros estados?',
    answer:
      'Sim. Atendemos todo o Brasil com reuniões híbridas, modelagem BIM detalhada e visitas presenciais nas fases estratégicas da obra.',
  },
  {
    question: 'O projeto inclui interiores, marcenaria e iluminação?',
    answer:
      'Sim. Arquitetura, interiores, marcenaria sob medida e luminotécnica nascem integrados, garantindo unidade visual em toda a casa.',
  },
  {
    question: 'Como funciona o primeiro passo para receber uma proposta?',
    answer:
      'Agende uma conversa inicial de 30 minutos pelo WhatsApp para analisarmos o terreno, a metragem desejada e o escopo ideal.',
  },
];
