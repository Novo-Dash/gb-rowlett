/* ════════════════════════════════════════════════════════════════════
   [II] A oferta — UM ingresso na largura da seção, com o canhoto.
   Desde 14 dez 2026 (ClickUp 17twvjxa9gx) é a oferta de abertura de $97:
   não existem mais os grupos The First 50 / The Founding Class, nem o
   contador de vagas, nem o carimbo de dias (a data da abertura está em
   aberto).

     ┌─ I · Opening offer · Open now ─────┐┆┌─ Included ─────────────────┐
     │ [card vermelho: $97, sem taxa,      ┆│ [40% OFF                   │
     │  40% off no uniforme, botão]        ┆│  the Gracie Barra uniform  │
     │                                     ┆│  No registration fee]      │
     │ Opening offer for new members.      ┆│ Your uniform discount…     │
     └─────────────────────────────────────┘┆└────────────────────────────┘
                                   (picote com os dois furos)

   O corpo é marinho; a metade I leva o card vermelho (degradê do botão)
   com o botão BRANCO de seta vermelha; a metade II é o canhoto: o cupom do
   uniforme, no mesmo quadrado do card I em marinho um degrau mais claro,
   NÍTIDO (antes era o grupo borrado com cadeado). O carimbo de dias volta
   sozinho se site.openingISO ganhar data. No celular as metades empilham e
   o picote fica horizontal.
   ════════════════════════════════════════════════════════════════════ */

import { useRef } from 'react'
import { offer, openTier, site, type Tier } from '@/data/site'
import { useDaysLeft } from '@/hooks/useCountdown'
import { useInView } from '@/motion/inview'
import { trackViewContent } from '@/track'
import { Cta } from '../ui/Cta'
import { Eyebrow } from '../ui/Eyebrow'
import { Tri, Check } from '../ui/Icons'
import { Lines } from '../ui/Lines'
import { Stamp } from '../ui/Stamp'

export function Offer() {
  const root = useRef<HTMLElement>(null)
  const pass = useRef<HTMLDivElement>(null)
  useInView(root, () => trackViewContent('offer'))
  useInView(pass)
  const days = useDaysLeft(site.openingISO)

  return (
    <section ref={root} id="offer" className="offer" aria-labelledby="offer-title">
      <div className="shell">
        <div className="offer__head">
          <div>
            <Eyebrow>{offer.eyebrow}</Eyebrow>
            <Lines id="offer-title" className="d h2 offer__title" parts={offer.title} />
          </div>
          <div className="offer__aside">
            <p className="body offer__body">{offer.body}</p>
          </div>
        </div>

        <div ref={pass} className="pass on-dark" role="group" aria-label={offer.passLabel}>
          <OpenHalf tier={openTier} days={days} />
          <span className="pass__perf" aria-hidden="true" />
          <StubHalf />
        </div>
      </div>
    </section>
  )
}

function HalfHead({ tier, pill, tone }: { tier?: Tier; pill: string; tone: 'open' | 'next' }) {
  return (
    <p className="pass__head">
      <span className="pass__order label">
        <Tri />
        {tier ? (
          <>
            <span className="tnum">{tier.order}</span> · {tier.label}
          </>
        ) : (
          <>
            <span className="tnum">II</span> · {offer.stubLabel}
          </>
        )}
      </span>
      <span className={`pass__pill pass__pill--${tone} label`}>
        {tone === 'open' ? <i aria-hidden="true" /> : null}
        {pill}
      </span>
    </p>
  )
}

function OpenHalf({ tier, days }: { tier: Tier; days: number | null }) {
  return (
    <div className="pass__half pass__half--open">
      <HalfHead tier={tier} pill={offer.openPill} tone="open" />
      <article className="tk tk--open rise" aria-label={`${tier.order} · ${tier.label}`}>
        <p className="tk__price">
          <span className="tk__amount d">{offer.priceLine}</span>
          <span className="tk__per">{offer.pricePer}</span>
        </p>
        <p className="tk__rate d">{offer.rateLine}</p>
        {/* o valor de cada benefício ao lado: sem conta de cabeça */}
        <ul className="tk__value">
          {offer.value.map((v) => (
            <li key={v.text}>
              <span className="tk__check" aria-hidden="true">
                <Check />
              </span>
              <span className="tk__vtext">{v.text}</span>
              {v.tag ? <span className="tk__tag label">{v.tag}</span> : null}
            </li>
          ))}
        </ul>
        <div className="tk__cta">
          <Cta origin="ticket" size="block" className="cta--inverse">
            {offer.ticketCta}
          </Cta>
        </div>
        {days !== null ? (
          <div className="tk__stampwrap">
            <Stamp id="offer" className="tk__stamp" ring={offer.stamp.ring} value={days} label={offer.stamp.label} srText={`${days} ${offer.stamp.sr}`} />
          </div>
        ) : null}
      </article>
      <div className="pass__foot">
        <p className="pass__fine">{offer.fine}</p>
      </div>
    </div>
  )
}

/** O canhoto: o cupom do uniforme, nítido, no mesmo quadrado do card I em marinho
    um degrau mais claro. Não é um grupo à venda: é o que vem junto com a oferta. */
function StubHalf() {
  return (
    <div className="pass__half pass__half--next">
      <HalfHead pill={offer.stubPill} tone="next" />
      <article className="tk tk--next tk--stub rise" aria-label={`${offer.stub.big} ${offer.stub.bigSub}`}>
        <p className="tk__price">
          <span className="tk__amount d">{offer.stub.big}</span>
          <span className="tk__per">{offer.stub.bigSub}</span>
        </p>
        <p className="tk__enroll d">{offer.stub.line}</p>
        <p className="tk__perk">
          <Tri />
          <span>{offer.stub.perk}</span>
        </p>
      </article>
      <div className="pass__foot">
        <p className="pass__note">{offer.stubNote}</p>
      </div>
    </div>
  )
}
