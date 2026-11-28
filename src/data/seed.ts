import type { CultureEvent, Database, Post, Review, ServiceRequest, User, Comment } from '../types'
import { addDaysISO } from '../utils/format'

// Dados de exemplo para a demo (Recife e RMR).
// Pessoas, negócios e grupos são fictícios. As datas são relativas ao dia
// em que a demo é aberta, para os eventos sempre aparecerem como futuros.

export const SEED_VERSION = 6
export const DEMO_PASSWORD = '1234'

const ago = (days: number, hours = 0) => new Date(Date.now() - (days * 24 + hours) * 3600 * 1000).toISOString()

function producer(p: Omit<User, 'password' | 'following' | 'createdAt' | 'role'> & { following?: string[] }): User {
  return { ...p, password: DEMO_PASSWORD, role: 'producer', following: p.following ?? [], createdAt: ago(90) }
}

function person(p: Omit<User, 'password' | 'createdAt' | 'role' | 'bio'> & { bio?: string }): User {
  return { bio: '', ...p, password: DEMO_PASSWORD, role: 'user', createdAt: ago(40) }
}

export function createSeed(): Database {
  const users: User[] = [
    producer({
      id: 'p_dandara',
      name: 'Dandara Tranças',
      email: 'produtora@tece.app',
      city: 'Recife',
      neighborhood: 'Água Fria',
      avatarColor: '#C4532A',
      bio: 'Trancista há 12 anos. Atendo no meu espaço em Água Fria e a domicílio na Zona Norte.',
      producer: {
        category: 'trancas',
        culture: 'afro-brasileira',
        headline: 'Tranças nagô, box braids e penteados afro com história',
        services: [
          { name: 'Nagô simples', price: 'a partir de R$ 80' },
          { name: 'Box braids', price: 'a partir de R$ 250' },
          { name: 'Fulani braids', price: 'a partir de R$ 220' },
          { name: 'Oficina de tranças (grupo)', price: 'R$ 45 por pessoa' },
        ],
        portfolio: [
          { title: 'Nagô com fios dourados' },
          { title: 'Box braids longas' },
          { title: 'Penteado para casamento' },
          { title: 'Tranças infantis' },
        ],
        territory: 'Zona Norte do Recife e Olinda',
        verification: 'verified',
        roots: {
          title: 'Tranças como mapas',
          origin:
            'Em muitas sociedades africanas, a trança indicava origem, idade e estado civil. A tradição oral afro-diaspórica conta que, no período da escravidão, os desenhos das tranças nagô chegaram a guardar rotas de fuga e sementes escondidas.',
          present:
            'Hoje cada trança que faço é renda para a minha família e afirmação de identidade para quem senta na minha cadeira. Ensino a técnica em oficinas para que ela continue viva.',
        },
        plan: 'semente',
        planSince: ago(60),
        instagram: '@dandara.trancas',
        whatsapp: '(81) 9 0000-0001',
        connections: ['p_ewa', 'p_ayo'],
      },
    }),
    producer({
      id: 'p_ewa',
      name: 'Ateliê Ewà Moda Afro',
      email: 'atelie@tece.app',
      city: 'Recife',
      neighborhood: 'Santo Amaro',
      avatarColor: '#2F6B4F',
      bio: 'Ateliê de moda afro-brasileira: turbantes, batas, roupas sob medida e figurinos para grupos culturais.',
      producer: {
        category: 'trajes',
        culture: 'afro-brasileira',
        headline: 'Turbantes, figurinos e moda autoral com tecidos africanos',
        services: [
          { name: 'Turbante pronto', price: 'R$ 60 a R$ 120' },
          { name: 'Roupa sob medida', price: 'sob orçamento' },
          { name: 'Figurino para grupo cultural', price: 'sob orçamento' },
          { name: 'Oficina de amarração de turbante', price: 'R$ 35' },
        ],
        portfolio: [
          { title: 'Coleção Ojá' },
          { title: 'Figurinos de maracatu' },
          { title: 'Batas em tecido wax' },
        ],
        territory: 'Recife, entregas para todo o Brasil',
        verification: 'verified',
        roots: {
          title: 'O ojá e o tecido que fala',
          origin:
            'O ojá, pano amarrado na cabeça, vem das tradições iorubás e chegou ao Brasil com as mulheres de terreiro e as quitandeiras. As estampas de tecidos africanos carregam provérbios e símbolos.',
          present:
            'Transformamos essa herança em moda autoral feita por costureiras negras de Santo Amaro, gerando renda local e vestindo grupos culturais de Pernambuco.',
        },
        plan: 'comunidade',
        planSince: ago(80),
        instagram: '@atelie.ewa',
        connections: ['p_dandara', 'p_tambores', 'p_ara'],
      },
    }),
    producer({
      id: 'p_ara',
      name: 'Coletivo Ará Dança Afro',
      email: 'danca@tece.app',
      city: 'Recife',
      neighborhood: 'Boa Vista',
      avatarColor: '#7A3E2B',
      bio: 'Coletivo de dança afro contemporânea. Aulas abertas, espetáculos e formação de jovens da periferia.',
      producer: {
        category: 'danca',
        culture: 'afro-brasileira',
        headline: 'Dança afro, aulas abertas e espetáculos',
        services: [
          { name: 'Aula avulsa', price: 'R$ 25' },
          { name: 'Mensalidade (2x por semana)', price: 'R$ 90' },
          { name: 'Apresentação em eventos', price: 'sob orçamento' },
        ],
        portfolio: [
          { title: 'Espetáculo Ori' },
          { title: 'Aulão na praça' },
          { title: 'Formação de jovens' },
        ],
        territory: 'Centro do Recife',
        verification: 'verified',
        roots: {
          title: 'O corpo que lembra',
          origin:
            'A dança afro-brasileira nasce dos movimentos sagrados dos orixás, das rodas de samba e dos cortejos de afoxé, preservados nos terreiros mesmo quando eram proibidos.',
          present:
            'Levamos esse vocabulário para o palco e para a rua, formando jovens bailarinos negros e criando trabalho para artistas da cidade.',
        },
        plan: 'comunidade',
        planSince: ago(50),
        instagram: '@coletivo.ara',
        connections: ['p_ewa', 'p_tambores'],
      },
    }),
    producer({
      id: 'p_tambores',
      name: 'Nação Tambores do Alto',
      email: 'maracatu@tece.app',
      city: 'Recife',
      neighborhood: 'Alto José do Pinho',
      avatarColor: '#3E5C76',
      bio: 'Maracatu de baque virado do Alto José do Pinho. Ensaios abertos, oficinas de percussão e cortejos.',
      producer: {
        category: 'maracatu',
        culture: 'afro-brasileira',
        headline: 'Maracatu de baque virado, ensaios abertos e oficinas',
        services: [
          { name: 'Oficina de alfaia', price: 'R$ 40' },
          { name: 'Cortejo para eventos', price: 'sob orçamento' },
        ],
        portfolio: [
          { title: 'Cortejo de carnaval' },
          { title: 'Batuque na ladeira' },
        ],
        territory: 'Zona Norte do Recife',
        verification: 'pending',
        roots: {
          title: 'A coroação dos reis',
          origin:
            'O maracatu de baque virado tem raízes nas coroações de Reis do Congo realizadas por negros escravizados em Pernambuco. É reconhecido como Patrimônio Cultural Imaterial do Brasil.',
          present:
            'No Alto, o baque reúne crianças, jovens e mestres. As oficinas e cortejos sustentam a nação e mantêm a tradição viva o ano todo, não só no carnaval.',
        },
        plan: 'semente',
        planSince: ago(30),
        instagram: '@tamboresdoalto',
        connections: ['p_ewa', 'p_ara'],
      },
    }),
    producer({
      id: 'p_ayo',
      name: 'Mercado Ayó',
      email: 'feira@tece.app',
      city: 'Recife',
      neighborhood: 'Bairro do Recife',
      avatarColor: '#E0A526',
      bio: 'Feira mensal de afroempreendedores: moda, beleza, gastronomia, livros e música.',
      producer: {
        category: 'feira',
        culture: 'afro-brasileira',
        headline: 'Feira de afroempreendedores todo mês no Recife Antigo',
        services: [{ name: 'Estande para expositor', price: 'R$ 80 por edição' }],
        portfolio: [
          { title: '12ª edição' },
          { title: 'Praça de alimentação' },
        ],
        territory: 'Recife Antigo',
        verification: 'verified',
        roots: {
          title: 'Das quitandeiras às feiras pretas',
          origin:
            'As quitandeiras e ganhadeiras negras sustentaram a economia das cidades coloniais vendendo nas ruas, e muitas compraram a própria liberdade e a dos seus.',
          present:
            'O Mercado Ayó continua esse caminho: um espaço onde a produção negra circula, é vista e vende.',
        },
        plan: 'comunidade',
        planSince: ago(100),
        instagram: '@mercado.ayo',
        connections: ['p_dandara', 'p_iya'],
      },
    }),
    producer({
      id: 'p_bira',
      name: 'Mestre Bira Capoeira Angola',
      email: 'capoeira@tece.app',
      city: 'Recife',
      neighborhood: 'Várzea',
      avatarColor: '#8C4A6B',
      bio: 'Grupo de capoeira angola com rodas abertas e aulas para crianças e adultos.',
      producer: {
        category: 'capoeira',
        culture: 'afro-brasileira',
        headline: 'Capoeira angola para todas as idades',
        services: [{ name: 'Mensalidade', price: 'R$ 60' }],
        portfolio: [{ title: 'Roda de sábado' }],
        territory: 'Várzea e UFPE',
        verification: 'none',
        roots: {
          title: 'Luta disfarçada de dança',
          origin:
            'A capoeira foi criada por africanos escravizados e seus descendentes no Brasil. É Patrimônio Cultural Imaterial do Brasil e a roda de capoeira é patrimônio da humanidade pela UNESCO.',
          present: 'Na Várzea, a roda é escola de disciplina, música e história para as crianças do bairro.',
        },
        plan: 'raiz',
        planSince: ago(10),
        connections: [],
      },
    }),
    producer({
      id: 'p_iya',
      name: 'Cozinha da Iyá',
      email: 'cozinha@tece.app',
      city: 'Olinda',
      neighborhood: 'Amaro Branco',
      avatarColor: '#A0522D',
      bio: 'Culinária afro-brasileira, buffet para eventos e oficinas de comida de matriz africana.',
      producer: {
        category: 'gastronomia',
        culture: 'afro-brasileira',
        headline: 'Comida de matriz africana com afeto',
        services: [
          { name: 'Buffet para eventos', price: 'sob orçamento' },
          { name: 'Oficina de acarajé', price: 'R$ 70' },
        ],
        portfolio: [
          { title: 'Acarajé e abará' },
          { title: 'Buffet de casamento' },
        ],
        territory: 'Olinda e Recife',
        verification: 'verified',
        roots: {
          title: 'O tabuleiro da baiana',
          origin:
            'O acarajé e muitas receitas afro-brasileiras vêm da culinária de terreiro, que adaptou ingredientes e técnicas africanas ao Brasil.',
          present: 'Cozinhamos essa memória para festas e eventos, e ensinamos as receitas em oficinas.',
        },
        plan: 'semente',
        planSince: ago(45),
        connections: ['p_ayo'],
      },
    }),
    person({
      id: 'u_ana',
      name: 'Ana Clara Souza',
      email: 'usuario@tece.app',
      city: 'Recife',
      neighborhood: 'Casa Amarela',
      avatarColor: '#3E5C76',
      bio: 'Estudante, apaixonada por maracatu e dança afro.',
      following: ['p_tambores', 'p_ara'],
      interests: ['maracatu', 'danca', 'trajes'],
    }),
    person({ id: 'u_joana', name: 'Joana Ferreira', email: 'joana@tece.app', city: 'Olinda', neighborhood: 'Guadalupe', avatarColor: '#C4532A', following: ['p_dandara', 'p_ewa'] }),
    person({ id: 'u_pedro', name: 'Pedro Henrique Lima', email: 'pedro@tece.app', city: 'Recife', neighborhood: 'Ibura', avatarColor: '#2F6B4F', following: ['p_bira', 'p_tambores'] }),
    person({ id: 'u_luiza', name: 'Luiza Santos', email: 'luiza@tece.app', city: 'Recife', neighborhood: 'Boa Viagem', avatarColor: '#E0A526', following: ['p_dandara', 'p_ayo', 'p_iya'] }),
    person({ id: 'u_marcos', name: 'Marcos Vinícius', email: 'marcos@tece.app', city: 'Jaboatão dos Guararapes', neighborhood: 'Prazeres', avatarColor: '#7A3E2B', following: ['p_ara'] }),
  ]

  const ev = (e: Omit<CultureEvent, 'culture' | 'createdAt'> & { culture?: string }): CultureEvent => ({
    culture: 'afro-brasileira',
    createdAt: ago(5),
    ...e,
  })

  const events: CultureEvent[] = [
    ev({
      id: 'ev_oficina_trancas',
      producerId: 'p_dandara',
      title: 'Oficina de Tranças Nagô: técnica e história',
      description:
        'Aprenda a fazer tranças nagô do zero e conheça a história por trás de cada desenho. Inclui material (pente, gel e jumbo). Traga uma pessoa para praticar ou use as cabeças de treino.',
      category: 'trancas',
      city: 'Recife',
      neighborhood: 'Água Fria',
      address: 'Espaço Dandara, Rua da Esperança, 120',
      date: addDaysISO(3),
      time: '14:00',
      price: 45,
      accessibility: ['cadeirante', 'transporte'],
      going: ['u_joana', 'u_luiza'],
    }),
    ev({
      id: 'ev_trancas_infantis',
      producerId: 'p_dandara',
      title: 'Tarde de tranças infantis com contação de histórias',
      description:
        'Uma tarde para as crianças: tranças simples e coloridas enquanto ouvimos histórias de rainhas e guerreiras africanas. Responsáveis podem aprender a técnica junto.',
      category: 'trancas',
      city: 'Recife',
      neighborhood: 'Água Fria',
      address: 'Espaço Dandara, Rua da Esperança, 120',
      date: addDaysISO(11),
      time: '15:00',
      price: 0,
      accessibility: ['infantil', 'cadeirante'],
      going: ['u_ana', 'u_joana', 'u_luiza', 'u_marcos', 'u_pedro'],
    }),
    ev({
      id: 'ev_ensaio_maracatu',
      producerId: 'p_tambores',
      title: 'Ensaio aberto de maracatu de baque virado',
      description:
        'Ensaio aberto da Nação Tambores do Alto. Venha ouvir, dançar e conhecer as loas. Quem quiser tocar pode experimentar alfaia, gonguê e caixa com os batuqueiros.',
      category: 'maracatu',
      city: 'Recife',
      neighborhood: 'Alto José do Pinho',
      address: 'Sede da Nação, Ladeira do Alto, s/n',
      date: addDaysISO(2),
      time: '19:00',
      price: 0,
      accessibility: ['infantil'],
      going: ['u_ana', 'u_pedro'],
    }),
    ev({
      id: 'ev_aulao_danca',
      producerId: 'p_ara',
      title: 'Aulão de Dança Afro na Praça',
      description:
        'Aula aberta de dança afro ao som de percussão ao vivo. Para todos os corpos e níveis. Use roupa confortável e traga água.',
      category: 'danca',
      city: 'Recife',
      neighborhood: 'Boa Vista',
      address: 'Praça Maciel Pinheiro',
      date: addDaysISO(5),
      time: '09:00',
      price: 0,
      accessibility: ['cadeirante', 'libras', 'infantil', 'transporte'],
      going: ['u_ana', 'u_marcos'],
    }),
    ev({
      id: 'ev_mercado_ayo',
      producerId: 'p_ayo',
      title: 'Mercado Ayó: feira negra do Recife Antigo',
      description:
        'Mais de 40 expositores de moda, beleza, livros, gastronomia e artesanato afro. Shows ao vivo, discotecagem e espaço infantil.',
      category: 'feira',
      city: 'Recife',
      neighborhood: 'Bairro do Recife',
      address: 'Rua do Bom Jesus',
      date: addDaysISO(9),
      time: '15:00',
      price: 0,
      accessibility: ['cadeirante', 'infantil', 'transporte'],
      going: ['u_luiza', 'u_joana', 'u_ana'],
    }),
    ev({
      id: 'ev_turbante',
      producerId: 'p_ewa',
      title: 'Oficina de amarração de turbante',
      description:
        'Aprenda 5 amarrações de turbante e a história do ojá. Tecido incluso para levar para casa.',
      category: 'trajes',
      city: 'Recife',
      neighborhood: 'Santo Amaro',
      address: 'Ateliê Ewà, Rua do Lima, 45',
      date: addDaysISO(6),
      time: '10:00',
      price: 35,
      accessibility: ['transporte'],
      going: ['u_joana'],
    }),
    ev({
      id: 'ev_espetaculo_ori',
      producerId: 'p_ara',
      title: 'Espetáculo "Ori": dança afro contemporânea',
      description:
        'Espetáculo do Coletivo Ará sobre ancestralidade e futuro. Sessão com audiodescrição e intérprete de Libras.',
      category: 'danca',
      city: 'Recife',
      neighborhood: 'Santo Antônio',
      address: 'Teatro do centro, Rua do Sol',
      date: addDaysISO(12),
      time: '20:00',
      price: 30,
      accessibility: ['cadeirante', 'libras', 'audiodescricao'],
      going: ['u_marcos'],
    }),
    ev({
      id: 'ev_roda_capoeira',
      producerId: 'p_bira',
      title: 'Roda aberta de capoeira angola',
      description: 'Roda aberta para capoeiristas de todos os grupos e para quem quiser assistir.',
      category: 'capoeira',
      city: 'Recife',
      neighborhood: 'Várzea',
      address: 'Praça da Várzea',
      date: addDaysISO(4),
      time: '16:00',
      price: 0,
      accessibility: ['infantil'],
      going: ['u_pedro'],
    }),
    ev({
      id: 'ev_acaraje',
      producerId: 'p_iya',
      title: 'Oficina de acarajé e abará',
      description: 'Do feijão fradinho ao dendê: prepare acarajé e abará e conheça a história do tabuleiro.',
      category: 'gastronomia',
      city: 'Olinda',
      neighborhood: 'Amaro Branco',
      address: 'Cozinha da Iyá, Rua do Amparo, 300',
      date: addDaysISO(8),
      time: '09:30',
      price: 70,
      accessibility: [],
      going: [],
    }),
    ev({
      id: 'ev_cortejo',
      producerId: 'p_tambores',
      title: 'Oficina de alfaia para iniciantes',
      description: 'Aprenda os toques básicos do baque virado. Instrumentos disponíveis no local.',
      category: 'maracatu',
      city: 'Recife',
      neighborhood: 'Alto José do Pinho',
      address: 'Sede da Nação, Ladeira do Alto, s/n',
      date: addDaysISO(16),
      time: '15:00',
      price: 40,
      accessibility: ['infantil'],
      going: [],
    }),
  ]

  const posts: Post[] = [
    {
      id: 'p1',
      producerId: 'p_dandara',
      text: 'Abri agenda para dezembro! Box braids, fulani e nagô. Quem quiser garantir o horário para as festas, manda pedido de orçamento pelo meu perfil aqui na TECE.',
      category: 'trancas',
      likes: ['u_joana', 'u_luiza', 'u_ana'],
      createdAt: ago(0, 3),
    },
    {
      id: 'p2',
      producerId: 'p_ewa',
      text: 'Nova coleção Ojá chegando: turbantes em tecido wax costurados aqui em Santo Amaro por cinco costureiras da comunidade. Cada peça vem com o significado da estampa.',
      category: 'trajes',
      likes: ['u_joana'],
      createdAt: ago(1, 2),
    },
    {
      id: 'p3',
      producerId: 'p_tambores',
      text: 'Ensaio aberto nesta semana! O baque não para depois do carnaval. Traga a família, tem espaço para as crianças experimentarem os tambores.',
      category: 'maracatu',
      likes: ['u_ana', 'u_pedro'],
      createdAt: ago(1, 8),
    },
    {
      id: 'p4',
      producerId: 'p_ara',
      text: 'Bastidores do espetáculo "Ori". Três meses de criação com 14 jovens bailarinos formados no coletivo. Ingressos já disponíveis.',
      category: 'danca',
      likes: ['u_marcos', 'u_ana'],
      createdAt: ago(2),
    },
    {
      id: 'p5',
      producerId: 'p_ayo',
      text: 'Inscrições abertas para expositores da próxima edição do Mercado Ayó. Prioridade para quem está começando e para negócios da periferia.',
      category: 'feira',
      likes: ['u_luiza'],
      createdAt: ago(3),
    },
  ]

  const comments: Comment[] = [
    { id: 'c1', targetType: 'post', targetId: 'p1', authorId: 'u_joana', text: 'Já mandei meu pedido! Amei o último trabalho!', createdAt: ago(0, 2) },
    { id: 'c2', targetType: 'post', targetId: 'p3', authorId: 'u_ana', text: 'Vou levar minha irmã pela primeira vez!', createdAt: ago(1, 5) },
    { id: 'c3', targetType: 'event', targetId: 'ev_ensaio_maracatu', authorId: 'u_pedro', text: 'Precisa levar algo ou é só chegar?', createdAt: ago(1) },
    { id: 'c4', targetType: 'event', targetId: 'ev_ensaio_maracatu', authorId: 'p_tambores', text: 'É só chegar, Pedro! Os instrumentos ficam com a gente.', createdAt: ago(0, 20) },
    { id: 'c5', targetType: 'event', targetId: 'ev_oficina_trancas', authorId: 'u_luiza', text: 'Serve para quem nunca trançou?', createdAt: ago(2) },
    { id: 'c6', targetType: 'event', targetId: 'ev_oficina_trancas', authorId: 'p_dandara', text: 'Serve sim, Luiza! Começamos do básico.', createdAt: ago(1, 22) },
    { id: 'c7', targetType: 'event', targetId: 'ev_trancas_infantis', authorId: 'u_ana', text: 'Vou levar minha sobrinha, ela vai amar!', createdAt: ago(0, 6) },
  ]

  const reviews: Review[] = [
    { id: 'r1', producerId: 'p_dandara', authorId: 'u_joana', rating: 5, text: 'Trabalho impecável, as tranças duraram mais de dois meses. E ainda aprendi a história de cada desenho.', createdAt: ago(12) },
    { id: 'r2', producerId: 'p_dandara', authorId: 'u_luiza', rating: 5, text: 'Atendimento acolhedor e pontual. Recomendo demais!', createdAt: ago(20) },
    { id: 'r9', producerId: 'p_dandara', authorId: 'u_pedro', rating: 4, text: 'Minha filha amou as tranças. Só demorou um pouco mais do que o combinado.', createdAt: ago(3) },
    { id: 'r3', producerId: 'p_ewa', authorId: 'u_joana', rating: 5, text: 'Meu vestido de formatura ficou lindo e sob medida.', createdAt: ago(15) },
    { id: 'r4', producerId: 'p_ara', authorId: 'u_ana', rating: 5, text: 'As aulas mudaram minha relação com o meu corpo.', createdAt: ago(8) },
    { id: 'r5', producerId: 'p_ara', authorId: 'u_marcos', rating: 4, text: 'Ótimo coletivo, só queria mais turmas à noite.', createdAt: ago(18) },
    { id: 'r6', producerId: 'p_tambores', authorId: 'u_pedro', rating: 5, text: 'Ambiente familiar e muito acolhedor.', createdAt: ago(9) },
    { id: 'r7', producerId: 'p_ayo', authorId: 'u_luiza', rating: 5, text: 'A melhor feira do Recife!', createdAt: ago(25) },
    { id: 'r8', producerId: 'p_iya', authorId: 'u_luiza', rating: 5, text: 'O acarajé mais gostoso de Olinda.', createdAt: ago(30) },
  ]

  const requests: ServiceRequest[] = [
    {
      id: 'rq1',
      producerId: 'p_dandara',
      fromUserId: 'u_joana',
      type: 'orcamento',
      service: 'Box braids',
      message: 'Oi! Queria box braids médias, até a cintura, para o dia 20. Quanto fica?',
      preferredDate: addDaysISO(10),
      status: 'novo',
      createdAt: ago(0, 2),
    },
    {
      id: 'rq2',
      producerId: 'p_dandara',
      fromUserId: 'u_luiza',
      type: 'interesse',
      service: 'Oficina de tranças (grupo)',
      message: 'Tenho interesse em uma oficina para 6 amigas no meu prédio.',
      status: 'respondido',
      reply: 'Que maravilha, Luiza! Para 6 pessoas fica R$ 240 com material. Te chamo no WhatsApp para a data.',
      createdAt: ago(3),
    },
    {
      id: 'rq3',
      producerId: 'p_ewa',
      fromUserId: 'u_ana',
      type: 'orcamento',
      service: 'Figurino para grupo cultural',
      message: 'Nosso grupo de afoxé precisa de 12 figurinos para março.',
      status: 'novo',
      createdAt: ago(1),
    },
    { id: 'rq4', producerId: 'p_dandara', fromUserId: 'u_ana', type: 'orcamento', service: 'Fulani braids', message: 'Queria fulani com miçangas para um casamento.', status: 'novo', createdAt: ago(1, 4) },
    { id: 'rq5', producerId: 'p_dandara', fromUserId: 'u_marcos', type: 'interesse', service: 'Oficina de tranças (grupo)', message: 'Faz oficina em escola? Sou professor em Casa Amarela.', status: 'respondido', reply: 'Faço sim, Marcos! Vamos combinar uma visita.', createdAt: ago(2, 6) },
    { id: 'rq6', producerId: 'p_dandara', fromUserId: 'u_pedro', type: 'orcamento', service: 'Nagô simples', message: 'Nagô para minha filha de 8 anos.', status: 'fechado', reply: 'Fica R$ 80, sábado às 9h pode ser?', createdAt: ago(4) },
    { id: 'rq7', producerId: 'p_dandara', fromUserId: 'u_joana', type: 'orcamento', service: 'Nagô simples', message: 'Nagô lateral para um ensaio de fotos.', status: 'fechado', reply: 'Combinado, te espero quinta!', createdAt: ago(6) },
    { id: 'rq8', producerId: 'p_dandara', fromUserId: 'u_ana', type: 'interesse', service: 'Box braids', message: 'Quanto tempo dura a box braids?', status: 'respondido', reply: 'De 6 a 8 semanas com os cuidados certos.', createdAt: ago(9) },
    { id: 'rq9', producerId: 'p_dandara', fromUserId: 'u_luiza', type: 'orcamento', service: 'Box braids', message: 'Box braids curtas, com franja.', status: 'fechado', reply: 'R$ 250 com o material.', createdAt: ago(11) },
    { id: 'rq10', producerId: 'p_dandara', fromUserId: 'u_marcos', type: 'orcamento', service: 'Fulani braids', message: 'Para minha esposa, de presente.', status: 'fechado', reply: 'Que presente lindo! Fica R$ 220.', createdAt: ago(16) },
    { id: 'rq11', producerId: 'p_dandara', fromUserId: 'u_pedro', type: 'interesse', service: 'Oficina de tranças (grupo)', message: 'Tem turma no sábado?', status: 'respondido', reply: 'A próxima é em dezembro!', createdAt: ago(23) },
  ]

  return {
    version: SEED_VERSION,
    users,
    events,
    posts,
    comments,
    reviews,
    requests,
    sessionUserId: null,
  }
}
