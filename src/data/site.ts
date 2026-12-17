/* ════════════════════════════════════════════════════════════════════
   site.ts — TODA a copy e TODO o dado da página (PRD-GBR-001 §10).
   Fonte: "Copy para grand opening GB Rowlett" (ETAPA 1, 9 out 2026) +
   flyer "Regular Schedule". Nada de texto no TSX.

   Dado que o cliente não mandou é `null` + marcador <Pending> na seção
   (visível em prospect, oculto em client). Nunca inventar: data, vagas
   tomadas, preço de família, bio do coach, review.
   O único número que o cliente mexe na mão é `tiers[0].claimed`.
   ════════════════════════════════════════════════════════════════════ */

import type { ProgramKey, Who } from '@/types'

/* ── A unidade ─────────────────────────────────────────────────────── */
export const site = {
  name: 'Gracie Barra Rowlett',
  shortName: 'GB Rowlett',
  network: 'Gracie Barra',
  city: 'Rowlett',
  state: 'TX',
  address: {
    line1: '3503 Rowlett Rd, Bldg K, Suite 302',
    line2: 'Rowlett, TX 75088',
    full: '3503 Rowlett Rd, Bldg K, Suite 302, Rowlett, TX 75088',
  },
  phone: '(945) 381-1909',
  phoneHref: 'tel:+19453811909',
  smsHref: 'sms:+19453811909',
  email: 'info@gbrowlett.com', // [CONFIRMAR domínio da LP] (§20 #16)
  url: 'https://gbrowlett.com',
  /** [CONFIRMAR] @gbrowlett existe? null = pendência, nunca ícone vazio. (§20 #15) */
  socials: { instagram: 'https://www.instagram.com/gbrowlett/' as string | null, facebook: null as string | null },
  /** Abertura: SEM DATA. A de 7 dez 2026 caiu (a vistoria atrasou; ClickUp 17twvjxa9gx,
      11 dez 2026). Com data de novo, ela liga o carimbo de dias na oferta e o <meta
      opening-at> do prerender; a seção de abertura não tem mais contador. (§20 #1) */
  openingISO: null as string | null,
  openingLabel: null as string | null,
  /** [CONFIRMAR] primeira aula. (§20 #1) */
  firstClassesLabel: null as string | null,
  /** O filme do hero: o b-roll da obra existe (IMG_1600/1601.MOV em Obras GB) mas
      ainda não chegou em brand/video (>10 MB no conector). Poster AVIF até lá. (§20 #19) */
  heroFilm: { mobile: null as string | null, desktop: null as string | null },
  /** Mapa e rota pelo PERFIL DA EMPRESA no Google ("Gracie Barra Rowlett"), não pelo
      endereço: o endereço cai na Rowlett Rd, e a academia faz frente para a Miller Rd
      (pedido do cliente, 20 out 2026). O pino do perfil quem controla é o dono. */
  mapsEmbedSrc: 'https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1sGracie+Barra+Rowlett,+Rowlett,+TX!6i16',
  directionsHref:
    'https://www.google.com/maps/dir/?api=1&destination=Gracie+Barra+Rowlett%2C+3503+Rowlett+Rd+Bldg+K+Suite+302%2C+Rowlett%2C+TX+75088',
  coachName: 'Andre Carepa',
  coachYears: 27,
}

/* ── A oferta ──────────────────────────────────────────────────────── */
export const pricing = {
  /** A oferta de 14 dez 2026 (ClickUp 17twvjxa9gx): $97 a cada duas semanas, 40% off no
      uniforme e sem registration fee. Substitui a Founding de $87 (First 50 / Founding Class). */
  offer: { amount: 97, period: 'every two weeks', registration: 0, uniformOff: 40 },
  /** Preço cheio informado em out 2026. Não aparece mais na página: não sabemos se segue
      valendo junto com a oferta de $97. */
  standard: { amount: 107, period: 'every two weeks', enrollment: 47, uniform: 199 },
  adultsAccess: 'unlimited',
  kidsAccess: 'unlimited',
  /** [CONFIRMAR] preço da família, com número. (§20 #7) */
  family: null as string | null,
  /** [CONFIRMAR] o $97 vale enquanto o membro treinar? (§20 #4) */
  permanent: null as boolean | null,
  /** [CONFIRMAR] cobrança no pré-cadastro. Assumido: nada cobrado hoje. (§20 #5) */
  chargedToday: null as boolean | null,
}

export type Tier = {
  /** Vai para o lead (tier e tag tier-<id>) e para o Clarity. */
  id: 'opening-offer'
  order: 'I'
  label: string
  /** null = sem limite de vagas (a oferta de $97 não tem contador). */
  seats: number | null
  claimed: number | null
  perk: { title: string; short: string; big?: string; bigSub?: string }
  /** Os benefícios no painel do formulário. */
  perks: string[]
  note: string
}

/* Desde 14 dez 2026 é UMA oferta, sem grupos: saem The First 50 (uniforme incluído,
   38 de 50) e The Founding Class (50% off), os dois a $87. */
export const tiers: Tier[] = [
  {
    id: 'opening-offer',
    order: 'I',
    label: 'Opening offer',
    seats: null,
    claimed: null,
    perk: { title: '40% off the Gracie Barra uniform', short: '40% off uniform', big: '40% off', bigSub: 'the Gracie Barra uniform' },
    perks: ['$97 every two weeks', 'No registration fee', '40% off the Gracie Barra uniform'],
    note: 'Adults and kids train unlimited.',
  },
]

/** A faixa à venda: a primeira com vaga (claimed desconhecido conta como aberta).
    Tudo que fala do "grupo atual" lê daqui, nunca tiers[0]. */
export const openTier: Tier =
  tiers.find((t) => t.seats === null || t.claimed === null || t.claimed < t.seats) ?? tiers[tiers.length - 1]

/** Vagas restantes do grupo aberto; null enquanto `claimed` ou `seats` for pendência. */
export const spotsLeft = (t: Tier = openTier): number | null =>
  t.seats === null || t.claimed === null ? null : Math.max(0, t.seats - t.claimed)


/* ── I · Hero ──────────────────────────────────────────────────────── */
export const hero = {
  eyebrow: 'Opening soon · Rowlett, TX',
  /** O trecho vermelho com duplicado em contorno: "never trained". */
  title: [
    { text: "A new Gracie Barra is coming to Rowlett, built for people who've" },
    { text: 'never trained.', accent: true },
  ],
  lead: 'Kids from 3, teens and adults. No experience needed. The official Gracie Barra curriculum, led by Andre Carepa, 27 years in jiu-jitsu.',
  /** A oferta em destaque no hero (pedido do João Vitor: "a oferta está muito pequena"). */
  offer: { label: 'Opening Offer', price: '$97', per: 'every two weeks', perks: ['No registration fee', '40% off uniform'] },
  cta: 'Claim my spot',
  /** Cena 2: a frase da oferta. `w` = largura em em (AdihausDIN Cn Bold Italic,
      scripts/fit-lines.py). As duas linhas grandes usam a mesma largura (a da mais
      longa, "Pay less than everyone" = 8.094em), então saem no mesmo corpo; a
      pequena usa 17.4 e sai a ~47% delas (as grandes cresceram a pedido do Adryan,
      a pequena ficou no tamanho de antes). */
  scene: {
    lines: [
      { text: 'Join before we open.', w: 17.4 },
      { text: 'Pay less than everyone', w: 8.094, big: true },
      { text: 'who joins after.', w: 8.094, big: true, accent: true },
    ],
    cta: 'See the opening offer',
  },
  /** O alt descreve a FOTO: é o Andre num tatame Gracie Barra, não a Rowlett. [CONFIRMAR autorização] */
  posterAlt: 'Andre Carepa in a white gi drilling a technique with a student on a blue Gracie Barra mat',
  filmPending: 'Hero b-roll: IMG_1600 / IMG_1601 (Obras GB) still to be delivered to brand/video',
}

/* ── Letreiro em X ─────────────────────────────────────────────────── */
export const marquee = {
  red: ['$97 every two weeks', 'No registration fee', '40% off uniform', 'Kids from 3', '18 classes a week'],
  navy: ['Rowlett, TX', 'Gracie Barra', 'No experience needed', 'Opening soon'],
}

/* ── II · Oferta de fundação ───────────────────────────────────────── */
export const offer = {
  /* A oferta de 14 dez 2026 (ClickUp 17twvjxa9gx): $97 a cada duas semanas, 40% off no
     uniforme, sem registration fee. Um ingresso com canhoto: a metade I é o preço, a II é
     o cupom do uniforme (nítido, sem cadeado: não existe mais grupo "travado"). */
  eyebrow: 'The offer',
  title: [{ text: 'The opening offer.' }],
  body: 'Start with the opening group in Rowlett. Adults and kids train unlimited.',
  passLabel: 'Opening offer: $97 every two weeks and 40% off the Gracie Barra uniform',
  openPill: 'Open now',
  stubPill: 'Included',
  stubLabel: 'Uniform',
  ticketCta: 'Claim my spot',
  priceLine: '$97',
  pricePer: 'every two weeks',
  rateLine: 'Join before the doors open',
  /** Cada benefício com o valor ao lado: o visitante não precisa fazer conta. */
  value: [
    { text: '$0 registration fee', tag: 'Save $47' },
    { text: '40% off the Gracie Barra uniform', tag: '$199 value' },
    { text: 'Unlimited classes, adults and kids', tag: null },
  ] as Array<{ text: string; tag: string | null }>,
  /** O canhoto: o cupom do uniforme. */
  stub: { big: '40% off', bigSub: 'the Gracie Barra uniform', line: 'No registration fee', perk: '$97 every two weeks' },
  stubNote: 'Your uniform discount comes with the opening offer.',
  fine: 'Opening offer for new members.',
  stamp: { ring: 'Doors open in · ', label: 'days', sr: 'days to opening' },
}

/* ── III · Programas ───────────────────────────────────────────────── */
export interface Program {
  key: ProgramKey
  title: string
  tag: string
  line: string
  /** Descreve a FOTO. Troca a foto, troca o alt. */
  alt: string
  image: 'p-lc1' | 'p-lc2' | 'p-juniors' | 'p-adults'
  /** Foto de outra unidade GB usada como placeholder marcado. */
  photoPending: string | null
  /** Quem este programa atende, para o passo 1 do formulário. */
  who: Who[]
  action: string
}

/** Título mais longo dos cards, em em (AdihausDIN Cn Bold Italic): os quatro usam o
    mesmo tamanho, calculado para este caber numa linha. scripts/fit-lines.py. */
export const PROGRAM_TITLE_EM = 7.3

export const programs = {
  eyebrow: 'The classes',
  title: [{ text: 'Find your class.' }],
  cards: [
    {
      key: 'lc1',
      title: 'Little Champions 1',
      tag: 'ages 3–6',
      line: 'Kids from 3 learn to move, fall and focus, in a class only for their age.', // [CONFIRMAR com copy]
      alt: 'A black-belt instructor kneeling beside a young student in a blue gi on the mat',
      image: 'p-lc1',
      photoPending: null,
      who: ['child', 'family'],
      action: 'Claim a Little Champions 1 spot',
    },
    {
      key: 'lc2',
      title: 'Little Champions 2',
      tag: 'ages 7–9',
      line: 'Fundamentals for kids 7 to 9, grouped by age.', // [CONFIRMAR com copy]
      alt: 'An instructor coaching two girls in white gis through a drill on a blue mat',
      image: 'p-lc2',
      photoPending: null,
      who: ['child', 'family'],
      action: 'Claim a Little Champions 2 spot',
    },
    {
      key: 'juniors',
      title: 'Juniors',
      tag: 'ages 10–14',
      line: 'The same curriculum, with more technique and more responsibility.', // [CONFIRMAR com copy]
      alt: "An instructor adjusting a teen student's grip during a drill",
      image: 'p-juniors',
      photoPending: null,
      who: ['child', 'teen', 'family'],
      action: 'Claim a Juniors spot',
    },
    {
      key: 'adults',
      title: 'Adults · All Levels',
      tag: '17+ · teens 15–16',
      line: 'No experience required. Teens 15–16 train in this class, same curriculum.',
      alt: 'Two instructors coaching adult students through a guard drill on a blue mat',
      image: 'p-adults',
      photoPending: null,
      who: ['me', 'teen', 'family'],
      action: 'Claim an Adults spot',
    },
  ] satisfies Program[],
}

/* ── IV · A obra (Why Us) ──────────────────────────────────────────── */
export const build = {
  eyebrow: 'Behind the doors',
  title: [{ text: 'The academy is new.' }, { text: "That's your advantage.", br: true }],
  body: "No established cliques, no corner of the mat that's already taken. You walk in with the rest of the first group, and you help set the tone of the room.",
  /** [CONFIRMAR] etapa atual da obra. null = <Pending>. */
  phase: null as string | null,
  phasePending: 'Current stage of the build',
  phaseLabel: 'Right now',
  /** A academia pronta (fotos do cliente, 16 dez 2026). `title` descreve CADA foto: vira o alt. */
  latest: [
    { id: 'lounge', image: 'room-1', title: 'The finished academy seen from the lounge: armchairs and stools, then the blue mat and the Gracie Barra wall' },
    { id: 'mat', image: 'room-2', title: 'The blue mat with the Gracie Barra Rowlett logo on the padded wall' },
    { id: 'desk', image: 'room-3', title: 'The mat with the front desk and the glass entrance behind it' },
    { id: 'wall', image: 'room-4', title: 'The Gracie Barra Rowlett, Texas logo on the blue padded wall' },
    { id: 'front', image: 'room-5', title: 'The storefront with the Gracie Barra Jiu-Jitsu & Self-Defense sign' },
  ] as const,
  stages: [
    { id: 'rolls', image: 'room-6', title: 'Rolls of blue mat being laid out on the training floor' },
    { id: 'floor', image: 'room-7', title: 'The full training floor covered in blue mat, with the front desk at the back' },
    { id: 'chairs', image: 'room-8', title: 'White armchairs in the lounge beside a table with Gracie Barra Rowlett gear' },
    { id: 'wide', image: 'room-9', title: 'The open training floor seen from the mat, with the entrance in the distance' },
    { id: 'gear', image: 'room-10', title: 'A rack of Gracie Barra T-shirts next to the mat' },
  ] as const,
  rowsLabel: { latest: 'The academy: lounge, mat, front desk and storefront', earlier: 'More of the academy: mats, training floor and gear' },
  /** As razões de "why us", só o título (tópicos). */
  plates: ['Beginners are the plan, not the exception.', 'One trip for the whole family.'],
  cta: 'Claim my spot',
}

/* ── V · Horários (texto, nunca imagem) ────────────────────────────── */
export type SlotKey = 'adults' | 'lc1' | 'lc2-juniors'
export interface Slot {
  t: string
  p: SlotKey
}
export const scheduleGroups: Record<SlotKey, { label: string; short: string; name: string; sub: string; programs: ProgramKey[]; who: Who }> = {
  adults: { label: 'Adults + Teens · Fundamentals / All Levels', short: 'Adults + Teens', name: 'Adults + Teens', sub: 'All levels', programs: ['adults'], who: 'me' },
  lc1: { label: 'Little Champions 1 (3–6)', short: 'LC1 · 3–6', name: 'Little Champions 1', sub: 'Ages 3–6', programs: ['lc1'], who: 'child' },
  'lc2-juniors': { label: 'LC2 + Juniors (7–14)', short: 'LC2 + Juniors · 7–14', name: 'LC2 + Juniors', sub: 'Ages 7–14', programs: ['lc2', 'juniors'], who: 'child' },
}
export const schedule: { day: string; long: string; slots: Slot[] }[] = [
  { day: 'Mon', long: 'Monday', slots: [{ t: '12:00 PM', p: 'adults' }, { t: '5:15 PM', p: 'lc2-juniors' }, { t: '6:30 PM', p: 'adults' }] },
  { day: 'Tue', long: 'Tuesday', slots: [{ t: '6:00 AM', p: 'adults' }, { t: '4:30 PM', p: 'lc1' }, { t: '5:30 PM', p: 'lc2-juniors' }, { t: '6:30 PM', p: 'adults' }] },
  { day: 'Wed', long: 'Wednesday', slots: [{ t: '12:00 PM', p: 'adults' }, { t: '5:15 PM', p: 'lc2-juniors' }, { t: '6:30 PM', p: 'adults' }] },
  { day: 'Thu', long: 'Thursday', slots: [{ t: '6:00 AM', p: 'adults' }, { t: '4:30 PM', p: 'lc1' }, { t: '5:30 PM', p: 'lc2-juniors' }, { t: '6:30 PM', p: 'adults' }] },
  { day: 'Fri', long: 'Friday', slots: [{ t: '12:00 PM', p: 'adults' }] },
  { day: 'Sat', long: 'Saturday', slots: [{ t: '9:00 AM', p: 'lc1' }, { t: '10:00 AM', p: 'lc2-juniors' }, { t: '11:00 AM', p: 'adults' }] },
]

/** Contagens DERIVADAS do dado, nunca digitadas. */
export const scheduleCounts = (() => {
  const all = schedule.flatMap((d) => d.slots)
  const by = (k: SlotKey) => all.filter((s) => s.p === k).length
  return { total: all.length, adults: by('adults'), lc1: by('lc1'), lc2Juniors: by('lc2-juniors') }
})()

/** "I work all day" — gerado da grade: os horários de adultos agrupados por hora. */
export const adultTimesSentence = (() => {
  const byTime = new Map<string, string[]>()
  for (const d of schedule) for (const s of d.slots) if (s.p === 'adults') byTime.set(s.t, [...(byTime.get(s.t) ?? []), d.long])
  const span = (days: string[]) => {
    const order = schedule.map((d) => d.long)
    const idx = days.map((d) => order.indexOf(d)).sort((a, b) => a - b)
    const contiguous = idx.every((v, i) => i === 0 || v === idx[i - 1] + 1)
    if (days.length >= 3 && contiguous) return `${order[idx[0]]} to ${order[idx[idx.length - 1]]}`
    return days.length === 1 ? days[0] : `${days.slice(0, -1).join(', ')} and ${days[days.length - 1]}`
  }
  const parts = [...byTime.entries()].map(([t, days]) => `${t.replace(':00', '').replace('12 PM', 'noon')} ${days.length === 1 ? 'on ' : ''}${span(days.map((d) => (days.length === 1 ? d : d.slice(0, 3) === 'Sat' ? 'Saturday' : d)))}`)
  return parts.join(', ').replace(/, ([^,]*)$/, ', and $1') + '.'
})()

export const scheduleCopy = {
  eyebrow: 'The schedule',
  title: [{ text: 'Our schedule.' }],
  lead: 'Classes from 6 AM to 6:30 PM, six days a week. Pick the time that keeps you consistent.',
  summary: (c: typeof scheduleCounts) => `${c.total} classes a week · ${c.adults} adults · ${c.lc1 + c.lc2Juniors} kids`,
  note: (n: number) => `${n} adult classes a week, including 6 AM on Tue/Thu for anyone who has to be at work by 8.`,
  tabsLabel: 'Schedule by program',
  /** O formato da GB Charleston: abas por público, um card por turma, o selo oficial do programa GB. */
  tabs: [
    { id: 'all', label: 'All classes' },
    { id: 'kids', label: 'Kids' },
    { id: 'adults', label: 'Adults + Teens' },
  ] as const,
  /** Selo oficial GB de cada turma: GBK (kids, verde) e GB1 (adultos, azul). */
  badge: { adults: 'gb1', lc1: 'gbk', 'lc2-juniors': 'gbk' } as Record<SlotKey, 'gb1' | 'gbk'>,
  cardAction: 'Claim a spot',
  slotAction: 'Claim a spot in this class',
  sundayClosed: 'Sunday closed',
}

/* ── VI · Para os pais ─────────────────────────────────────────────── */
export const parents = {
  eyebrow: 'For parents',
  title: [{ text: 'What parents ask us first' }],
  /** Quem fala em cada balão (a pergunta é do pai; a resposta, da academia). */
  asker: 'A parent asks',
  answerer: 'Gracie Barra Rowlett',
  /** `image` é o fundo de cada card (fotos definitivas do Adryan). */
  items: [
    { q: 'Is it safe?', a: "There's no striking in jiu-jitsu, and a tap always means stop. Kids train by age group: a 3-year-old never trains with a 12-year-old.", image: 'parents-1' as const },
    { q: 'Will it make my child aggressive?', a: 'Jiu-jitsu is built on leverage and control, not hitting, and kids practice staying calm when something is hard.', image: 'parents-2' as const },
    { q: "Will the coach know my child's name?", a: "You're joining before we open, so you're among the first families we get to know.", image: 'parents-3' as const },
  ],
  cta: 'Claim a spot for my child',
}

/* ── VII · Sem experiência ─────────────────────────────────────────── */
export const ready = {
  eyebrow: 'No experience',
  title: [{ text: 'Never trained?' }, { text: "That's the starting line.", br: true }],
  needLabel: 'You need',
  need: ['comfortable clothes', 'to show up', 'curiosity', 'respect for your training partners', 'the courage to walk in the first time'],
  dontLabel: "You don't need",
  dont: ['experience', 'to be in shape', 'strength or flexibility', 'to know anyone', 'to feel ready first'],
  photoAlt: 'The head coach in a white Gracie Barra gi and black belt, arms crossed, in front of the red Gracie Barra triangle',
}

/* ── IX · Como reservar (3 graus na faixa) ─────────────────────────── */
export const reserve = {
  eyebrow: 'What happens next',
  title: [{ text: 'How to reserve your spot.' }],
  steps: [
    { n: '01', title: 'Pre-register.', body: "Pick who's training and which class. About a minute." },
    { n: '02', title: 'We confirm your spot.', body: 'We text you to confirm your spot and answer any question before the doors open.' },
    {
      n: '03',
      title: 'Doors open.',
      body: 'You start with the first group. You get the address, what to wear, what to bring and what class looks like, in writing.',
    },
  ],
  meter: 'steps',
  /** O selo de cada card conforme a rolagem: feito, agora, depois. */
  status: { done: 'Done', now: 'Now', next: 'Next' },
  cta: 'Claim my spot',
}

/* ── X · Abertura (contador) ───────────────────────────────────────── */
export const opening = {
  /* Sem data e sem contador (a data da abertura está em aberto, 11 dez 2026). */
  eyebrow: 'Opening soon',
  title: [{ text: 'The doors open soon.' }],
  register: [
    { term: 'Address', value: '3503 Rowlett Rd, Bldg K, Suite 302' },
    { term: 'Opening date', value: 'Coming soon' },
    { term: 'Programs', value: 'Kids 3–14 · Teens · Adults' },
    { term: 'Opening offer', value: '$97 / 2 weeks' },
  ],
  photoAlt: 'The Gracie Barra Rowlett storefront with the sign installed, under a grey sky',
  cta: 'Claim my spot',
}

/* ── XI · Perguntas ────────────────────────────────────────────────── */
export interface FaqItem {
  q: string
  /** null = resposta 100% pendente: em client a pergunta some da lista e do JSON-LD. */
  a: string | null
  pending?: string
}
export const faq = {
  eyebrow: 'Questions',
  title: [{ text: 'Good questions.' }],
  items: [
    { q: "I've never trained. Will I be the worst person in the room?", a: "Everyone on that mat was new once. Classes start from zero, and since the academy is new, you won't be walking into an established room." },
    { q: 'My kid has never done a sport. Is that a problem?', a: 'No experience needed, at any age. Kids train by age (3–6, 7–9, 10–14), so your child starts with kids their own age.' },
    { q: 'I work all day. When could I actually train?', a: adultTimesSentence },
    { q: "What's the opening offer?", a: '$97 every two weeks with no registration fee and 40% off the Gracie Barra uniform. Adults and kids train unlimited.' },
    { q: 'Am I locked into a contract? What if I need to pause?', a: null, pending: 'Contract, cancellation notice, pause rule (§20 #6)' },
    { q: 'Am I charged when I pre-register? When do you open?', a: "We're opening soon in Rowlett, and everyone who pre-registers hears the date first.", pending: 'Is anything charged at pre-registration? (§20 #5)' },
    { q: "My teen is 15. Kids' class or adults'?", a: '15- and 16-year-olds train in the adult class, learning the same curriculum.', pending: 'Sparring pairing rule for teens (§20 #12)' },
    { q: "Do you have a women's class?", a: "Not at launch, but it's in our plans. Women are welcome in Adults All Levels.", pending: 'Andre approves this answer (§20 #13)' },
    { q: 'How much does a family pay?', a: null, pending: 'Family price, with the number (§20 #7)' },
  ] satisfies FaqItem[],
  cta: 'Claim my spot',
}

/* ── Mapa + Footer ─────────────────────────────────────────────────── */
export const footer = {
  about: 'A new Gracie Barra academy in Rowlett, TX.',
  academyLabel: 'The academy',
  visitLabel: 'Where we are',
  programsLabel: 'Classes',
  links: [
    { label: 'The opening offer', href: '#offer' },
    { label: 'Classes', href: '#programs' },
    { label: 'Schedule', href: '#schedule' },
    { label: 'Questions', href: '#faq' },
  ],
  directions: 'Get directions',
  call: 'Call or text',
  emailLabel: 'Email',
  mapTitle: [{ text: 'Right here in Rowlett' }],
  mapIframeTitle: 'Map: Gracie Barra Rowlett, 3503 Rowlett Rd, Bldg K, Suite 302, Rowlett, TX 75088',
  marquee: 'Gracie Barra Rowlett',
  copyright: '© 2026 Gracie Barra Rowlett',
  affiliation: 'Gracie Barra affiliate',
  madeBy: 'Site by Novo Dash',
  madeByHref: 'https://novodash.com',
}

/* ── Formulário (kit nd, fluxo da Rowlett) ─────────────────────────── */
export const form = {
  title: 'Hold my spot',
  stepLabel: (n: number, total: number) => `Step ${n} of ${total}`,
  who: {
    label: "Who's training?",
    options: [
      { key: 'child' as Who, title: 'My child', hint: 'Ages 3–14' },
      { key: 'teen' as Who, title: 'My teen', hint: 'Ages 15–16, adult class' },
      { key: 'me' as Who, title: 'Me', hint: 'Adults · All Levels' },
      { key: 'family' as Who, title: 'The whole family', hint: 'Pick more than one class' },
    ],
    error: 'Pick who is training.',
  },
  program: {
    label: 'Which class?',
    multiHint: 'Pick every class that applies.',
    error: 'Pick a class.',
  },
  contact: {
    label: 'Your details',
    name: 'Name',
    phone: 'Phone',
    email: 'Email',
    namePlaceholder: 'Your full name',
    phonePlaceholder: '(555) 555-0100',
    emailPlaceholder: 'you@email.com',
    errors: {
      name: 'Please enter your full name.',
      email: 'Please enter a valid email address.',
      phone: 'Please enter a 10 digit phone number.',
    },
  },
  next: 'Next',
  back: 'Back',
  submit: 'Hold my spot',
  sending: 'Sending…',
  micro: 'Nothing is charged today. We hold your spot and confirm it with you.', // [CONFIRMAR cobrança] (§20 #5)
  microPending: 'Charge at pre-registration (§20 #5) · confirmation channel (§20 #9)',
  consentPending: 'Consent text (§20 #23)',
  success: {
    title: "You're on the list.",
    body: "We'll confirm your spot",
    channelPending: 'Confirmation channel and timing (§20 #9)',
    done: 'Done',
  },
  error: "That didn't go through. Call or text (945) 381-1909 and we'll hold your spot.",
  close: 'Close',
  page: 'gbr-grand-opening',
  /** Com turmas ativas no GHL (Location ID configurado): o agendamento da especificação
      (dados + turma ao vivo → dia e horário). Texto neutro: não promete aula grátis. */
  live: {
    title: 'Book your first class',
    loading: 'Loading classes…',
    classLabel: 'Choose your class',
    child: "Your child's first name",
    childHint: 'The child who will be training. You stay as the contact.',
    childError: "Please enter your child's first name.",
    classError: 'Please choose a class.',
    continue: 'Continue',
    nextNote: 'Next: pick the day and time of your first class.',
    pickTitle: 'Pick your time',
    noTimes: "We can't show open times for this class right now. Confirm and we'll call or text you with a day and a time.",
    confirm: 'Confirm my class',
    bookedTitle: "You're booked",
    bookedText: (first: string) => `${first ? `${first}, a` : 'A'} confirmation is on its way to your phone and email.`,
    requestTitle: 'We have your request',
    requestText: (first: string) => `${first ? `Thanks, ${first}. ` : ''}We'll call or text you to set your class.`,
    another: { child: '+ Book another child', class: '+ Book another class' },
    done: 'Done',
    allSet: 'All set',
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
  },
}

/* ════════════════════════════════════════════════════════════════════
   AVISOS DE PUBLICAÇÃO — pendências que saíram da página a pedido do
   Adryan, mas não estão resolvidas. Não aparecem em nenhum modo; o build
   de publicação (npm run build:client) imprime esta lista no terminal.
   Resolveu um item? Tire daqui.
   ════════════════════════════════════════════════════════════════════ */
export const publishWarnings: string[] = [
  'Does the $97 hold for as long as the member keeps training? (pricing.permanent)',
  'Opening offer: does it end on a date or after a number of spots? The page does not say.',
  'Step 2 of "How to reserve": how soon the confirmation text goes out.',
  'For parents: where parents stay during class.',
  'For parents: kids photo authorization for the card photos. Card 2 shows another academy sign (Austin Land Village, TX).',
  'Footer: landmark, parking and nearby cities (suggested: Garland, Sachse, Rockwall).',
  'Schedule: the flyer legend mentions GB2 (white belt 2 stripes+), but the grid has no GB2 class, so none is published.',
]
