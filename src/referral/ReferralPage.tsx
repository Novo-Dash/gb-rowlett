/* ════════════════════════════════════════════════════════════════════
   /referral · o Referral Program do Gracie Barra Rowlett.

   Estrutura das LPs de referral da frota (GB Charleston → Melbourne → 2002),
   seção por seção: topo, hero + faixa de fotos, passos + formulário,
   prêmios, regras, chamada final, footer. Identidade da LP do Rowlett:
   branco com o pattern GB, AdihausDIN Cn itálica, o botão de canto cortado,
   o marinho no card dos passos e no footer, a noite na chamada final.

   O formulário, como na frota (padrão do Charleston):
   · UM POST, no Inbound Webhook do GHL da sub-conta. Nada de Supabase,
     nada de backup no app: só o GHL.
   · Quem é identificado (Advanced Matching / Enhanced Conversions) é o
     AMIGO indicado, que é o lead; quem indicou viaja como dado extra.
   · Sem URL de webhook o envio é RECUSADO com mensagem clara (nunca posta
     em endereço vazio). Em modo prospect nada sai: o payload vai ao console.

   Celular (≤899px): prêmios em trilho de arrastar (o próximo card espia),
   sem máscara de fade; nenhum pin.
   ════════════════════════════════════════════════════════════════════ */

import { useEffect, useId, useRef, useState } from 'react'
import { footer, site } from '@/data/site'
import { UX } from '@/lib/ux'
import { useInView } from '@/motion/inview'
import { captureAttribution, formatPhone, getAttribution, prefillFromUrl, toE164 } from '@/nd/attribution'
import { client } from '@/nd/config'
import { adsConversion, fbTrack, gaTrack, identify } from '@/nd/tracking'
import { trackCall, trackDirections, trackEmail, trackViewContent } from '@/track'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { Lines } from '@/components/ui/Lines'
import { Arrow, ArrowDown, LogoOutline, Mail, Phone, Route } from '@/components/ui/Icons'
import { final, form, hero, meta, rewards, rules, steps, strip, top, type Reward } from './data'
// depois do index.css no bundle: vence .d / .h2 / .lead / .label de mesma especificidade
import '@/styles/referral.css'

/* ── O webhook ────────────────────────────────────────────────────────
   O trigger "Inbound Webhook" do Referral na sub-conta do Rowlett (Adryan,
   09/12/2026). VITE_REFERRAL_WEBHOOK_URL (Vercel) troca sem mexer no código. */
export const REFERRAL_WEBHOOK_URL =
  (import.meta.env.VITE_REFERRAL_WEBHOOK_URL as string | undefined) ||
  'https://services.leadconnectorhq.com/hooks/tSFdGfOzOGpfMR97gufl/webhook-trigger/YyRBKPB6u5FCduQ6EnHd'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const

/** As 5 UTMs da visita: a da URL; senão a primeira guardada pelo kit (o QR não tem UTM). */
function readUtms() {
  const attr = getAttribution()
  const out = {} as Record<(typeof UTM_KEYS)[number], string>
  for (const k of UTM_KEYS) out[k] = (attr[k] ?? '').trim()
  return out
}

/* ── botões: o Cta da página, aqui como âncora (desce) ou submit ── */
function Anchor({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <a className={['cta', className].filter(Boolean).join(' ')} href={href}>
      <span className="cta__face" aria-hidden="true" />
      <span className="cta__label">{children}</span>
      <span className="cta__icon cta__icon--down" aria-hidden="true">
        <ArrowDown />
      </span>
    </a>
  )
}

/* ── o formulário ── */
type Key = keyof typeof form.fields
type Values = Record<Key, string>
const EMPTY: Values = { referrer_name: '', referrer_email: '', name: '', email: '', phone: '' }
type Status = 'idle' | 'sending' | 'done' | 'error' | 'unavailable'

function Field({ id, value, error, onChange, wide, ...rest }: { id: Key; value: string; error?: string; onChange: (v: string) => void; wide?: boolean } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id' | 'value' | 'onChange' | 'className'>) {
  const f = form.fields[id]
  const iid = `rf-${id}`
  return (
    <div className={`nd-stack-xs${wide ? ' rf-form__wide' : ''}`}>
      <label htmlFor={iid} className="nd-label">
        {f.label}
      </label>
      <input
        id={iid}
        name={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={f.placeholder}
        {...rest}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${iid}-err` : undefined}
        className={`nd-input${error ? ' is-error' : ''}`}
      />
      {error ? (
        <p id={`${iid}-err`} className="nd-error">
          {error}
        </p>
      ) : null}
    </div>
  )
}

function ReferralForm() {
  const [values, setValues] = useState<Values>(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({})
  const [status, setStatus] = useState<Status>('idle')
  const set = (k: Key, v: string) => {
    setValues((p) => ({ ...p, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }

  // Membro chegando por link de e-mail do GHL: os dados dele preenchem "Your details".
  useEffect(() => {
    const pre = prefillFromUrl()
    if (pre.fullName || pre.email) setValues((v) => ({ ...v, referrer_name: v.referrer_name || pre.fullName, referrer_email: v.referrer_email || pre.email }))
  }, [])

  const validate = () => {
    const e: Partial<Record<Key, string>> = {}
    if (!values.referrer_name.trim()) e.referrer_name = form.errors.referrer_name
    if (!EMAIL_RE.test(values.referrer_email.trim())) e.referrer_email = form.errors.referrer_email
    if (!values.name.trim()) e.name = form.errors.name
    if (!EMAIL_RE.test(values.email.trim())) e.email = form.errors.email
    if (values.phone.replace(/\D/g, '').length !== 10) e.phone = form.errors.phone
    setErrors(e)
    const first = (Object.keys(EMPTY) as Key[]).find((k) => e[k])
    if (first) document.getElementById(`rf-${first}`)?.focus()
    return !first
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault()
    if (status === 'sending' || !validate()) return

    // O contrato da frota (Charleston): 11 campos, telefone em E.164.
    const payload = {
      source: 'Referral',
      referrer_name: values.referrer_name.trim(),
      referrer_email: values.referrer_email.trim(),
      name: values.name.trim(),
      email: values.email.trim(),
      phone: toE164(values.phone),
      ...readUtms(),
    }

    if (UX.prospect) {
      console.warn('[referral] modo prospect: NÃO enviado', REFERRAL_WEBHOOK_URL || '(sem URL)', payload)
    } else {
      if (!REFERRAL_WEBHOOK_URL) {
        setStatus('unavailable')
        return
      }
      setStatus('sending')
      try {
        const res = await fetch(REFERRAL_WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
        if (!res.ok) {
          setStatus('error')
          return
        }
      } catch {
        setStatus('error')
        return
      }
      // O amigo é o lead: identificado antes do Lead (o espelho da CAPI leva o PII dele).
      // Sem dedupe por sessão de propósito: duas indicações = dois leads reais.
      const user = { name: payload.name, email: payload.email, phone: payload.phone }
      identify(user)
      fbTrack('Lead', { content_category: 'referral' }, user)
      gaTrack('generate_lead', { form: 'referral' })
      adsConversion(client.tracking.adsLeadLabel)
    }
    setStatus('done')
    // pronto para o próximo amigo: os dados de quem indica ficam
    setValues((p) => ({ ...EMPTY, referrer_name: p.referrer_name, referrer_email: p.referrer_email }))
    setErrors({})
  }

  if (status === 'done') {
    return (
      <div className="rf-form rf-form--done nd" role="status">
        <span className="rf-done__mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
        <p className="d rf-form__title">{form.doneTitle}</p>
        <p className="rf-form__intro">{form.success}</p>
        <button type="button" className="rf-another" onClick={() => setStatus('idle')}>
          {form.another}
        </button>
      </div>
    )
  }

  const sending = status === 'sending'
  return (
    <form onSubmit={submit} noValidate className="rf-form nd" aria-labelledby="rf-form-title">
      <h2 id="rf-form-title" className="d rf-form__title">
        {form.title}
      </h2>
      <p className="rf-form__intro">{form.intro}</p>

      <p className="rf-form__sec">
        <span>{form.you}</span>
        <i />
      </p>
      <div className="rf-form__grid">
        <Field id="referrer_name" value={values.referrer_name} onChange={(v) => set('referrer_name', v)} error={errors.referrer_name} autoComplete="name" />
        <Field id="referrer_email" type="email" value={values.referrer_email} onChange={(v) => set('referrer_email', v)} error={errors.referrer_email} autoComplete="email" inputMode="email" />
      </div>

      <p className="rf-form__sec">
        <span>{form.friend}</span>
        <i />
      </p>
      <div className="rf-form__grid">
        <Field id="name" value={values.name} onChange={(v) => set('name', v)} error={errors.name} autoComplete="off" />
        <Field id="email" type="email" value={values.email} onChange={(v) => set('email', v)} error={errors.email} autoComplete="off" inputMode="email" />
        <Field id="phone" type="tel" value={values.phone} onChange={(v) => set('phone', formatPhone(v))} error={errors.phone} autoComplete="off" inputMode="tel" maxLength={14} wide />
      </div>

      <button type="submit" className="cta cta--block rf-submit" disabled={sending} aria-busy={sending}>
        <span className="cta__face" aria-hidden="true" />
        <span className="cta__label">{sending ? form.sending : form.submit}</span>
        <span className="cta__icon" aria-hidden="true">
          <Arrow />
        </span>
      </button>
      <div aria-live="polite" role="status" className="rf-form__status">
        {status === 'error' ? form.error(site.phone) : status === 'unavailable' ? form.unavailable(site.phone) : null}
      </div>
    </form>
  )
}

/* ── um prêmio ── */
function RewardCard({ r, i }: { r: Reward; i: number }) {
  return (
    <li className={`rf-rw${r.top ? ' rf-rw--top' : ''}`} style={{ ['--i' as string]: i % 3 }}>
      <div className="rf-rw__pic">
        <picture>
          <source type="image/avif" srcSet={`${r.img}-440.avif 440w, ${r.img}-760.avif 760w`} sizes="(min-width: 900px) calc(var(--rf-w) / 3), 78vw" />
          <img src={`${r.img}-440.webp`} srcSet={`${r.img}-440.webp 440w, ${r.img}-760.webp 760w`} sizes="(min-width: 900px) 30vw, 78vw" alt={r.alt} width={760} height={507} loading="lazy" decoding="async" draggable={false} />
        </picture>
        {r.top ? <span className="rf-rw__flag label">{rewards.topFlag}</span> : null}
      </div>
      <p className="rf-rw__pts d" aria-hidden="true">
        <b className="tnum">{r.pts}</b> {rewards.unit}
      </p>
      <h3 className="d rf-rw__name">
        {r.label}
        <span className="sr-only">
          , {r.pts} {rewards.unit}
        </span>
      </h3>
    </li>
  )
}

/* ── uma regra (acordeão no desenho do FAQ da LP) ── */
function Rules() {
  const [openIdx, setOpenIdx] = useState(0)
  const uid = useId().replace(/:/g, '')
  const list = useRef<HTMLUListElement>(null)
  useInView(list)
  return (
    <ul ref={list} className="faq__list rf-rules__list">
      {rules.items.map((it, i) => {
        const isOpen = openIdx === i
        const qid = `${uid}-q${i}`
        const aid = `${uid}-a${i}`
        return (
          <li key={it.t} className="faq__item" data-open={isOpen ? '' : undefined} style={{ ['--i' as string]: i }}>
            <h3 className="faq__h">
              <button id={qid} type="button" className="faq__q" aria-expanded={isOpen} aria-controls={aid} onClick={() => setOpenIdx(isOpen ? -1 : i)}>
                <span className="faq__num d" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="faq__qt">{it.t}</span>
                <span className="faq__icon" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 16 16">
                    <path className="faq__ih" d="M2 8h12" />
                    <path className="faq__iv" d="M8 2v12" />
                  </svg>
                </span>
              </button>
            </h3>
            <div id={aid} role="region" aria-labelledby={qid} className="faq__a" inert={!isOpen}>
              <div>
                <p>{it.d}</p>
              </div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export function ReferralPage() {
  const grid = useRef<HTMLUListElement>(null)
  useInView(grid)

  // Topo do funil desta página (o denominador do Lead do envio).
  useEffect(() => {
    captureAttribution()
    fbTrack('ViewContent', { content_name: 'Referral' })
    gaTrack('view_content', { content_name: 'Referral' })
    trackViewContent('referral')
  }, [])

  // dev: o index.html é o da "/" (o build gera o referral.html com o head próprio)
  useEffect(() => {
    if (document.title !== meta.title) document.title = meta.title
  }, [])

  const photos = [...strip.photos, ...strip.photos]

  return (
    <div className="gbr rf">
      <div className="pattern" aria-hidden="true" />
      <a href="#refer" className="skip">
        Skip to the form
      </a>

      {/* ── TOPO ── */}
      <header className="rf-top">
        <div className="shell rf-top__in">
          <a href="/" className="rf-top__brand" aria-label={top.home}>
            <img src="/img/badge-112.webp" srcSet="/img/badge-112.webp 1x, /img/badge-150.webp 2x" alt="" width={48} height={48} />
            <span className="label">{top.label}</span>
          </a>
          <Anchor href="#refer" className="rf-top__cta">
            {top.cta}
          </Anchor>
        </div>
      </header>

      <main id="main">
        {/* ── HERO ── */}
        <section className="rf-hero" aria-labelledby="rf-hero-title">
          <div className="shell rf-hero__in">
            <Eyebrow>{hero.eyebrow}</Eyebrow>
            <Lines as="h1" id="rf-hero-title" className="d h1 rf-hero__title" parts={hero.title} onLoad />
            <p className="lead rf-hero__lead">{hero.lead}</p>
            <Anchor href="#refer" className="cta--block">
              {hero.cta}
            </Anchor>
          </div>

          <div className="rf-strip" aria-hidden="true">
            <div className="rf-strip__track">
              {photos.map((ph, i) => (
                <div key={i} className="rf-strip__card">
                  <img src={ph.src} srcSet={`${ph.src} 1x, ${ph.src2} 2x`} alt="" width={300} height={400} loading={i < 6 ? 'eager' : 'lazy'} decoding="async" draggable={false} />
                </div>
              ))}
            </div>
          </div>
          <p className="sr-only">{strip.alt}</p>
        </section>

        {/* ── PASSOS + FORMULÁRIO ── */}
        <section id="refer" className="rf-refer" aria-label={form.title}>
          <div className="shell rf-refer__in">
            <div className="rf-steps on-dark">
              <Eyebrow tone="light">{steps.eyebrow}</Eyebrow>
              <Lines className="d h2 rf-steps__title" parts={steps.title} />
              <ol className="rf-steps__list">
                {steps.items.map((s, i) => (
                  <li key={s.t}>
                    <span className="d rf-steps__n" aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <p className="rf-steps__t">{s.t}</p>
                      <p className="rf-steps__d">{s.d}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="rf-steps__top">
                <span className="label">{steps.top.label}</span>
                <span className="d rf-steps__topname">{steps.top.name}</span>
                <span className="d rf-steps__toppts">
                  <b className="tnum">{steps.top.pts}</b> {rewards.unit}
                </span>
              </p>
            </div>
            <ReferralForm />
          </div>
        </section>

        {/* ── PRÊMIOS ── */}
        <section className="rf-rewards" aria-labelledby="rf-rewards-title">
          <div className="shell rf-rewards__in">
            <div className="rf-rewards__head">
              <div>
                <Eyebrow>{rewards.eyebrow}</Eyebrow>
                <Lines id="rf-rewards-title" className="d h2" parts={rewards.title} />
              </div>
              <p className="lead rf-rewards__lead">{rewards.lead}</p>
            </div>
            <ul ref={grid} className="rf-grid">
              {rewards.items.map((r, i) => (
                <RewardCard key={r.pts} r={r} i={i} />
              ))}
            </ul>
          </div>
        </section>

        {/* ── REGRAS ── */}
        <section className="faq rf-rules" aria-labelledby="rf-rules-title">
          <div className="shell faq__in">
            <div className="faq__head">
              <Eyebrow>{rules.eyebrow}</Eyebrow>
              <Lines id="rf-rules-title" className="d h2 faq__title" parts={rules.title} />
            </div>
            <Rules />
          </div>
        </section>

        {/* ── CHAMADA FINAL ── */}
        <section className="rf-final on-dark" aria-labelledby="rf-final-title">
          <div className="shell rf-final__in">
            <Lines id="rf-final-title" className="d h2" parts={final.title} />
            <p className="lead rf-final__text">{final.text}</p>
            <Anchor href="#refer" className="cta--block">
              {final.cta}
            </Anchor>
          </div>
        </section>
      </main>

      {/* ── FOOTER (o da LP: onde fica, ações escritas, mapa, letreiro, base) ── */}
      <footer className="foot on-dark">
        <div className="shell">
          <div className="foot__where">
            <div className="foot__wherehead">
              <Eyebrow tone="light">{footer.visitLabel}</Eyebrow>
              <Lines id="rf-where-title" className="d h2 foot__title" parts={footer.mapTitle} />
              <address className="foot__addr">
                {site.address.line1}
                <br />
                {site.address.line2}
              </address>
              <ul className="foot__acts">
                <li>
                  <a className="foot__line" href={site.directionsHref} target="_blank" rel="noopener noreferrer" onClick={trackDirections}>
                    <span className="foot__ic">
                      <Route />
                    </span>
                    <span>{footer.directions}</span>
                  </a>
                </li>
                <li>
                  <a className="foot__line" href={site.phoneHref} onClick={trackCall}>
                    <span className="foot__ic">
                      <Phone />
                    </span>
                    <span>
                      {footer.call} {site.phone}
                    </span>
                  </a>
                </li>
                <li>
                  <a className="foot__line" href={`mailto:${site.email}`} onClick={trackEmail}>
                    <span className="foot__ic">
                      <Mail />
                    </span>
                    <span>{site.email}</span>
                  </a>
                </li>
              </ul>
            </div>
            <div className="foot__map">
              <iframe title={footer.mapIframeTitle} src={site.mapsEmbedSrc} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </div>
          </div>
        </div>

        <div className="foot__marquee" aria-hidden="true">
          <div className="foot__track">
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i} className="d foot__word">
                <span>{footer.marquee}</span>
                <LogoOutline />
              </span>
            ))}
          </div>
        </div>

        <div className="shell">
          <div className="foot__base">
            <span>{footer.copyright}</span>
            <a href="/">{site.name}</a>
            <a href={footer.madeByHref} target="_blank" rel="noopener noreferrer">
              {footer.madeBy}
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
