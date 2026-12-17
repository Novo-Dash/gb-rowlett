/* ════════════════════════════════════════════════════════════════════
   [IV] A obra (= Why Us) — "The academy is new. That's your advantage."

   Pastilha vermelha com a etapa atual (vem do dado; pendente = marcador)
   e dez fotos REAIS da academia pronta em duas filas de borda a borda, cantos retos, véu marinho
   a 18% em repouso. Hover: as outras quatro caem a 45%, a apontada sobe,
   cresce e perde o véu (CSS puro, sem estado). As fotos são
   prova: sem filtro que as faça parecer render. As três razões de "why us"
   ficam ACIMA das fotos como tópicos: só o título, com o triângulo GB
   vermelho de marcador; o botão fica centralizado embaixo da fila.
   ════════════════════════════════════════════════════════════════════ */

import { useRef } from 'react'
import { build } from '@/data/site'
import { useInView } from '@/motion/inview'
import { Cta } from '../ui/Cta'
import { Eyebrow } from '../ui/Eyebrow'
import { Tri } from '../ui/Icons'
import { Lines } from '../ui/Lines'
import { Pending } from '../ui/Pending'
import { Pic, type MediaName } from '../ui/Pic'

export function Build() {
  const plates = useRef<HTMLUListElement>(null)
  useInView(plates)

  return (
    <section id="build" className="build" aria-labelledby="build-title">
      <div className="shell build__head">
        <div>
          <Eyebrow>{build.eyebrow}</Eyebrow>
          <Lines id="build-title" className="d h2 h2--long build__title" parts={build.title} />
        </div>
        <div className="build__aside">
          <p className="body">{build.body}</p>
          <p className="build__phase">
            <span className="build__pill label">
              <Tri />
              {build.phaseLabel}
            </span>
            {build.phase ? <span className="build__stage">{build.phase}</span> : <Pending>{build.phasePending}</Pending>}
          </p>
        </div>
      </div>

      {/* as três razões, ACIMA das fotos, em tópicos: só o título */}
      <div className="shell">
        <ul ref={plates} className="build__why">
          {build.plates.map((p, i) => (
            <li key={p} className="why rise" style={{ ['--i' as string]: i }}>
              <Tri className="why__mark" />
              <h3 className="why__t d">{p}</h3>
            </li>
          ))}
        </ul>
      </div>

      {/* duas fileiras da academia pronta (fotos do cliente, 16 dez 2026) */}
      <PhotoRow label={build.rowsLabel.latest} stages={build.latest} />
      <PhotoRow label={build.rowsLabel.earlier} stages={build.stages} />

      <div className="shell">
        <div className="build__cta">
          <Cta origin="build" size="block">
            {build.cta}
          </Cta>
        </div>
      </div>
    </section>
  )
}

type Stage = { id: string; image: MediaName; title: string }

/** Uma fileira de fotos; no desktop com mouse, a apontada cresce (acordeão). */
function PhotoRow({ label, stages }: { label: string; stages: readonly Stage[] }) {
  const row = useRef<HTMLUListElement>(null)
  useInView(row)
  return (
    <ul ref={row} className="build__row" aria-label={label}>
      {stages.map((s, i) => (
        <li key={s.id} className="build__cell" style={{ ['--k' as string]: i }}>
          <Pic name={s.image} alt={s.title} sizes="(min-width: 1024px) 45vw, (min-width: 768px) 20vw, 50vw" />
          <span className="build__veil" aria-hidden="true" />
        </li>
      ))}
    </ul>
  )
}
