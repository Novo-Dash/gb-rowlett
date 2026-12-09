/* ════════════════════════════════════════════════════════════════════
   /referral · toda a copy e todo o dado da página do Referral Program.

   Estrutura das LPs de referral da frota (GB Charleston → Melbourne → 2002):
   topo, hero com faixa de fotos, passos + formulário, prêmios, regras,
   chamada final, footer. Na identidade da LP do Rowlett.

   Prêmios: tabela do professor (ClickUp 17twvjx9jq1, comentário do Matheus
   em 08/12/2026). Não existe prêmio de 600 nem de 900 pontos.
   Regras: as da frota, SEM a "Program Duration" (o Rowlett não tem datas)
   e sem o prêmio do aluno novo (a tabela do Rowlett não traz nenhum).
   Quantos pontos cada ação rende: a página do Charleston não diz, e esta
   também não (o Matheus confirma com o professor se for diferente).
   ════════════════════════════════════════════════════════════════════ */

import type { LinePart } from '@/components/ui/Lines'

export const meta = {
  title: 'Referral Program · Gracie Barra Rowlett · Refer a Friend, Earn Rewards',
  description:
    'Refer a friend to Gracie Barra Rowlett and earn points for GB gear, private classes, a month of tuition, an Adidas gear bundle and an Apple Watch Ultra 4.',
  path: '/referral',
}

export const top = {
  home: 'Gracie Barra Rowlett, home',
  label: 'Referral Program',
  cta: 'Refer a friend',
}

export const hero = {
  eyebrow: 'Referral Program',
  title: [
    { text: 'Bring a friend.' },
    { text: 'Earn points.', accent: true, br: true },
    { text: 'Get rewards.', br: true },
  ] as LinePart[],
  lead: 'Jiu-jitsu is better with someone you trust beside you on the mat. Refer a friend to Gracie Barra Rowlett, earn points and trade them for real rewards.',
  cta: 'Refer a friend',
}

/** A faixa de fotos do topo: o professor no tatame (Drive do cliente) intercalado com as turmas. */
const s = (n: number) => ({ src: `/img/referral/s-${n}-300.webp`, src2: `/img/referral/s-${n}-560.webp` })
const p = (name: string) => ({ src: `/img/${name}-360.webp`, src2: `/img/${name}-${name.startsWith('parents') ? 517 : 390}.webp` })
export const strip = {
  alt: 'Training at Gracie Barra Rowlett',
  photos: [s(1), p('p-lc1'), s(2), p('parents-2'), s(3), p('p-juniors'), s(4), p('parents-1'), s(5), p('p-adults')],
}

export const steps = {
  eyebrow: 'Three steps',
  title: [{ text: 'Refer. They join.' }, { text: 'You earn.', accent: true, br: true }] as LinePart[],
  items: [
    { t: 'Send us your friend', d: 'Fill in the form with their name, email and phone. We reach out and invite them to train.' },
    { t: 'They join the academy', d: 'A referral counts once your friend signs up for a membership and makes the first payment.' },
    { t: 'Your points add up', d: 'Trade them for GB gear, private classes, a month of tuition and more.' },
  ],
  top: { label: 'Top reward', name: 'Apple Watch Ultra 4', pts: 1500 },
}

export const form = {
  title: 'Refer a friend',
  intro: "Send us your friend's details and we'll invite them to train with us.",
  you: 'Your details',
  friend: "Friend's details",
  fields: {
    referrer_name: { label: 'Your name', placeholder: 'John Doe' },
    referrer_email: { label: 'Your email', placeholder: 'john@example.com' },
    name: { label: "Friend's name", placeholder: 'Mike Smith' },
    email: { label: "Friend's email", placeholder: 'mike@example.com' },
    phone: { label: "Friend's phone", placeholder: '(555) 123-4567' },
  },
  errors: {
    referrer_name: 'Please enter your name.',
    referrer_email: 'Please enter a valid email address.',
    name: "Please enter your friend's name.",
    email: 'Please enter a valid email address.',
    phone: 'Please enter a valid 10-digit US phone number.',
  },
  submit: 'Send referral',
  sending: 'Sending…',
  doneTitle: 'Referral sent.',
  success: 'Thank you! Your referral was sent. Your friend will hear from us shortly.',
  another: 'Refer another friend',
  error: (phone: string) => `Something went wrong. Please try again or call us at ${phone}.`,
  unavailable: (phone: string) => `We could not send your referral right now. Please call us at ${phone}.`,
}

export type Reward = { pts: number; label: string; img: string; alt: string; top?: boolean }
const r = (name: string) => `/img/referral/r-${name}`
export const rewards = {
  eyebrow: 'The rewards',
  title: [{ text: 'Earn points.' }, { text: 'Redeem rewards.', accent: true, br: true }] as LinePart[],
  lead: 'Every friend who joins gets you closer to the next prize.',
  unit: 'points',
  topFlag: 'Top reward',
  items: [
    { pts: 100, label: 'GB T-shirt', img: r('shirt'), alt: 'A red Gracie Barra jiu-jitsu T-shirt' },
    { pts: 200, label: 'GB Hoodie', img: r('hoodie'), alt: 'Two red Gracie Barra hoodies, front and back' },
    { pts: 300, label: '1 Private Class', img: r('private-1'), alt: 'Professor Andre Carepa teaching one on one on the mat' },
    { pts: 400, label: 'GB1 Gi', img: r('gi'), alt: 'A white Gracie Barra GB1 gi' },
    { pts: 500, label: '1 Month of Tuition', img: r('tuition'), alt: 'The Gracie Barra Rowlett storefront and sign' },
    { pts: 700, label: '3 Private Classes', img: r('private-3'), alt: 'A one on one jiu-jitsu lesson at Gracie Barra Rowlett' },
    { pts: 800, label: 'Adidas Gear Bundle', img: r('bundle'), alt: 'Gracie Barra Adidas gear: a gi, a rash guard and a T-shirt' },
    { pts: 1000, label: '5 Private Classes', img: r('private-5'), alt: 'Professor Andre Carepa showing a grip in a private class' },
    { pts: 1500, label: 'Apple Watch Ultra 4', img: r('watch'), alt: 'An Apple Watch Ultra with an orange band', top: true },
  ] as Reward[],
}

export const rules = {
  eyebrow: 'The rules',
  title: [{ text: 'How it' }, { text: 'works.', accent: true }] as LinePart[],
  items: [
    { t: 'Eligibility', d: 'All current members in good standing are eligible to participate in the referral program.' },
    { t: 'Referral Verification', d: "Referrals must be verified by having the new member provide the referrer's name upon signing up, or by submitting a referral form available at the academy or online." },
    { t: 'Qualifying Referral', d: 'A referral qualifies once the new member has signed up for a membership and has made their first payment.' },
    { t: 'Reward Distribution', d: 'Rewards are distributed monthly.' },
    { t: 'No Limits', d: 'There are no limits to the number of referrals a current member can make, but rewards will be capped monthly.' },
    { t: 'Referral Tracking', d: 'Participants are responsible for ensuring their referrals are tracked properly. The academy may provide an online dashboard or regular updates.' },
    { t: 'Fair Play', d: 'Any attempts to game the system may result in disqualification from the program.' },
  ],
}

export const final = {
  title: [{ text: 'Ready to start' }, { text: 'earning?', accent: true }] as LinePart[],
  text: 'Bring your friends to the mat and get rewarded for every referral.',
  cta: 'Refer a friend',
}
