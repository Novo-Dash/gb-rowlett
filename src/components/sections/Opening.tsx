/* ════════════════════════════════════════════════════════════════════
   [X] Abertura — na ÚNICA banda escura do corpo (--night), com a fachada
   a 30% ao fundo. "The doors open soon." em red-glow com duplicado e o
   registro em <dl> de 4 colunas ("Opening date: Coming soon"). Fundo e véu em preto.
   Sem contador: a data da abertura está em aberto (a vistoria atrasou,
   ClickUp 17twvjxa9gx, 11 dez 2026). O contador de dias/horas saiu junto
   com a data; com data confirmada de novo, ele volta pelo git (Odo +
   useCountdown seguem no projeto).
   ════════════════════════════════════════════════════════════════════ */

import { opening } from '@/data/site'
import { Cta } from '../ui/Cta'
import { Eyebrow } from '../ui/Eyebrow'
import { Lines } from '../ui/Lines'
import { Pic } from '../ui/Pic'

export function Opening() {
  return (
    <section id="opening" className="open on-dark" aria-labelledby="opening-title">
      <div className="open__bg" aria-hidden="true">
        <Pic name="opening" alt="" sizes="100vw" />
        <span className="open__veil" />
      </div>
      <div className="shell open__in">
        <div className="open__head">
          <Eyebrow tone="light">{opening.eyebrow}</Eyebrow>
          <Lines id="opening-title" className="d h2 open__title" parts={[{ text: opening.title[0].text, accent: true }]} />
        </div>

        <dl className="open__register">
          {opening.register.map((r) => (
            <div key={r.term} className="open__reg">
              <dt className="label">{r.term}</dt>
              <dd className="d">{r.value}</dd>
            </div>
          ))}
        </dl>

        <div className="open__cta">
          <Cta origin="opening" size="block">
            {opening.cta}
          </Cta>
        </div>
      </div>
    </section>
  )
}
