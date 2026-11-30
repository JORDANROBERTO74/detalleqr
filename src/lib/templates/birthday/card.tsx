'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { TemplateCardProps } from '../types'
import { ageAt, parseBirthDate, untilNextBirthday } from './elapsed'
import type { BirthdayContent } from './schema'
import styles from './card.module.css'

/** More than this and the cake stops reading as candles; the overflow shows as "×N". */
const MAX_VISIBLE_CANDLES = 5

type Card = { key: string; name: string; node: ReactNode }

function CakeScene({
  name,
  tagline,
  candles,
  signature,
  onNext,
}: {
  name: string
  tagline: string
  candles: number | null
  signature: string
  onNext: () => void
}) {
  const [blown, setBlown] = useState(false)
  const visible = candles === null ? 3 : Math.min(candles, MAX_VISIBLE_CANDLES)
  const overflow = candles !== null && candles > MAX_VISIBLE_CANDLES ? candles : null

  return (
    <section className={styles.card} aria-labelledby="birthday-cake-title">
      <p className={styles.eyebrow}>Para ti, hoy</p>
      <h1 id="birthday-cake-title" className={styles.display}>
        {name}
      </h1>
      {tagline ? <p className={styles.copy}>{tagline}</p> : null}

      <div className={styles.cakeWrap}>
        <div className={styles.candleRow} aria-hidden="true">
          {Array.from({ length: visible }, (_, index) => (
            <span key={index} className={`${styles.candle} ${blown ? styles.candleOut : ''}`} />
          ))}
          {overflow ? <span className={styles.moreCandles}>×{overflow}</span> : null}
        </div>
        <div className={styles.cake} aria-hidden="true" />
        <div className={styles.plate} aria-hidden="true" />
      </div>

      {!blown ? (
        <button type="button" className={styles.blowHint} onClick={() => setBlown(true)}>
          Toca para soplar las velas
        </button>
      ) : (
        <p className={styles.blowHint} role="status">
          Pedido concedido
        </p>
      )}

      {signature ? <p className={styles.countLabel}>{signature}</p> : null}

      <button type="button" className={styles.primary} onClick={onNext}>
        Abrir la sorpresa <ArrowRight size={15} aria-hidden="true" />
      </button>
    </section>
  )
}

function CountdownScene({ birthDate, age, onNext }: { birthDate: Date; age: number | null; onNext: () => void }) {
  const [now, setNow] = useState<Date | null>(null)

  useEffect(() => {
    const id = window.setTimeout(() => setNow(new Date()), 0)
    return () => window.clearTimeout(id)
  }, [])

  const next = now ? untilNextBirthday(birthDate, now) : null
  const completed = now ? ageAt(birthDate, now) : null
  const shownAge = age ?? completed

  return (
    <section className={styles.card} aria-labelledby="birthday-countdown-title">
      <p className={styles.eyebrow}>La vuelta al sol</p>
      <h2 id="birthday-countdown-title" className={styles.title}>
        {next?.isToday ? (
          <>
            Hoy es <em>tu día</em>
          </>
        ) : (
          <>
            El día <em>ya viene</em>
          </>
        )}
      </h2>

      <div className={styles.countWrap}>
        {next?.isToday ? (
          <strong className={styles.todayValue}>¡Feliz cumpleaños!</strong>
        ) : (
          <>
            <span className={styles.countValue}>{next?.days ?? 0}</span>
            <span className={styles.countLabel}>{next?.days === 1 ? 'día' : 'días'}</span>
          </>
        )}
      </div>

      {shownAge !== null ? (
        <p className={styles.ageLine}>
          {shownAge} año{shownAge === 1 ? '' : 's'} de historias, y las que faltan.
        </p>
      ) : null}

      <button type="button" className={styles.primary} onClick={onNext}>
        Ver los recuerdos <ArrowRight size={15} aria-hidden="true" />
      </button>
    </section>
  )
}

function GalleryScene({ photos, caption, onNext }: { photos: string[]; caption: string; onNext: () => void }) {
  const [active, setActive] = useState(0)
  const safeActive = Math.min(active, photos.length - 1)

  return (
    <section className={styles.card} aria-labelledby="birthday-gallery-title">
      <p className={styles.eyebrow}>Momentos del año</p>
      <h2 id="birthday-gallery-title" className={styles.title}>
        Un año en <em>{photos.length === 1 ? 'una imagen' : `${photos.length} imágenes`}</em>
      </h2>

      {photos.length === 1 ? (
        <figure className={styles.bento}>
          <div className={`${styles.tile} ${styles.tileSingle}`}>
            <Image
              src={photos[0]}
              alt={`Recuerdo de ${caption}`}
              fill
              sizes="(max-width: 640px) 90vw, 320px"
              className={styles.tileImg}
              priority
            />
          </div>
        </figure>
      ) : (
        <div className={styles.bento}>
          <div className={`${styles.tile} ${styles.tileHero}`}>
            <Image
              src={photos[safeActive]}
              alt={`Recuerdo ${safeActive + 1} de ${caption}`}
              fill
              sizes="(max-width: 640px) 45vw, 160px"
              className={styles.tileImg}
            />
            <span className={styles.counter}>
              {String(safeActive + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
            </span>
          </div>
          <div className={styles.tileStrip}>
            {photos
              .filter((_, index) => index !== safeActive)
              .slice(0, 4)
              .map((url) => (
                <button
                  type="button"
                  key={url}
                  className={styles.thumb}
                  onClick={() => setActive(photos.indexOf(url))}
                  aria-label={`Ver recuerdo ${photos.indexOf(url) + 1}`}
                >
                  <Image src={url} alt="" fill sizes="80px" className={styles.tileImg} />
                </button>
              ))}
          </div>
        </div>
      )}

      <button type="button" className={styles.primary} onClick={onNext}>
        Leer el mensaje <ArrowRight size={15} aria-hidden="true" />
      </button>
    </section>
  )
}

function MessageScene({ message, signature, onNext }: { message: string; signature: string; onNext: () => void }) {
  const paragraphs = message.split(/\n{2,}/).filter(Boolean)

  return (
    <section className={styles.card} aria-labelledby="birthday-message-title">
      <p className={styles.eyebrow}>Escrito para ti</p>
      <h2 id="birthday-message-title" className={styles.title}>
        Lo que quería <em>decirte</em>
      </h2>

      <article className={styles.messageCard}>
        <p className={styles.eyebrow}>Tu mensaje</p>
        {paragraphs.map((paragraph, index) => (
          <p key={index} className={styles.messageCopy}>
            {paragraph}
          </p>
        ))}
        {signature ? (
          <p className={styles.signoff}>
            Con todo mi cariño,
            <strong>{signature}</strong>
          </p>
        ) : null}
      </article>

      <button type="button" className={styles.primary} onClick={onNext}>
        Último pase <ArrowRight size={15} aria-hidden="true" />
      </button>
    </section>
  )
}

function CloseScene({
  coverPhotoUrl,
  name,
  onRestart,
}: {
  coverPhotoUrl?: string | null
  name: string
  onRestart: () => void
}) {
  return (
    <section className={styles.card} aria-labelledby="birthday-close-title">
      <div className={styles.closeWrap}>
        {coverPhotoUrl ? (
          <figure className={styles.closePhoto}>
            <Image
              src={coverPhotoUrl}
              alt={`Foto de ${name}`}
              fill
              sizes="(max-width: 640px) 62vw, 220px"
              className={styles.tileImg}
            />
          </figure>
        ) : null}
        <h2 id="birthday-close-title" className={styles.title}>
          Que se repita <em>muchos años más</em>
        </h2>
        <p className={styles.closeNote}>Hecho a mano · para siempre</p>
        <button type="button" className={styles.primary} onClick={onRestart}>
          Volver a empezar <ArrowRight size={15} aria-hidden="true" />
        </button>
      </div>
    </section>
  )
}

export function BirthdayCard({
  content,
  coverPhotoUrl,
  galleryUrls = [],
  className = '',
  showBrand = false,
}: TemplateCardProps) {
  const data = content as BirthdayContent
  const deckRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [mounted, setMounted] = useState(false)

  // The age depends on the current date, so it is resolved after mount to keep
  // SSR and hydration in step (same approach as the graduation counter).
  useEffect(() => {
    const id = window.setTimeout(() => setMounted(true), 0)
    return () => window.clearTimeout(id)
  }, [])

  const birthDate = useMemo(() => (data.birthDate ? parseBirthDate(data.birthDate) : null), [data.birthDate])
  const age = mounted && birthDate ? ageAt(birthDate, new Date()) : null
  const candles = data.ageTurning ?? age
  const photos = useMemo(() => galleryUrls.filter(Boolean), [galleryUrls])

  const scrollTo = useCallback((index: number) => {
    const deck = deckRef.current
    if (!deck) return
    const clamped = Math.max(0, Math.min(deck.children.length - 1, index))
    const left = clamped * deck.clientWidth

    // `smooth` is ignored (and leaves the deck where it was) in a hidden tab and
    // under reduced motion: fall back to an instant jump so navigation never dies.
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || document.hidden) {
      deck.scrollTo({ left, behavior: 'instant' })
      return
    }
    deck.scrollTo({ left, behavior: 'smooth' })
  }, [])

  const cards: Card[] = []

  cards.push({
    key: 'cake',
    name: 'Pastel',
    node: (
      <CakeScene
        name={data.name}
        tagline={data.tagline}
        candles={candles}
        signature={data.signature}
        onNext={() => scrollTo(1)}
      />
    ),
  })

  if (birthDate) {
    const index = cards.length
    cards.push({
      key: 'countdown',
      name: 'Cuenta atrás',
      node: <CountdownScene birthDate={birthDate} age={age} onNext={() => scrollTo(index + 1)} />,
    })
  }

  if (photos.length > 0) {
    const index = cards.length
    cards.push({
      key: 'gallery',
      name: 'Recuerdos',
      node: <GalleryScene photos={photos} caption={data.name} onNext={() => scrollTo(index + 1)} />,
    })
  }

  {
    const index = cards.length
    cards.push({
      key: 'message',
      name: 'El mensaje',
      node: <MessageScene message={data.message} signature={data.signature} onNext={() => scrollTo(index + 1)} />,
    })
  }

  cards.push({
    key: 'close',
    name: 'El cierre',
    node: <CloseScene coverPhotoUrl={coverPhotoUrl} name={data.name} onRestart={() => scrollTo(0)} />,
  })

  const onScroll = useCallback(() => {
    const deck = deckRef.current
    if (!deck || deck.clientWidth === 0) return
    setActive(Math.round(deck.scrollLeft / deck.clientWidth))
  }, [])

  const current = Math.max(0, Math.min(active, cards.length - 1))

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      if (
        event.target instanceof HTMLElement &&
        ['BUTTON', 'INPUT', 'TEXTAREA', 'SELECT', 'VIDEO'].includes(event.target.tagName)
      ) {
        return
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        scrollTo(current + 1)
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        scrollTo(current - 1)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [current, scrollTo])

  return (
    <div className={`${styles.root} ${className}`}>
      <p className={styles.visuallyHidden} aria-live="polite" aria-atomic="true">
        {`Tarjeta ${current + 1} de ${cards.length}: ${cards[current].name}`}
      </p>

      <div className={styles.deck} ref={deckRef} onScroll={onScroll}>
        {cards.map((card) => (
          <div key={card.key} className={styles.cardSlot}>
            {card.node}
          </div>
        ))}
      </div>

      <nav className={styles.nav} aria-label="Navegación de la carta">
        <button
          type="button"
          className={styles.navButton}
          onClick={() => scrollTo(current - 1)}
          disabled={current === 0}
          aria-label="Tarjeta anterior"
        >
          <ArrowLeft size={16} aria-hidden="true" />
        </button>
        <div className={styles.dots} role="group" aria-label="Ir a la tarjeta">
          {cards.map((card, index) => (
            <button
              type="button"
              key={card.key}
              className={`${styles.dot} ${index === current ? styles.dotActive : ''}`}
              onClick={() => scrollTo(index)}
              aria-label={card.name}
              aria-current={index === current ? 'true' : undefined}
            />
          ))}
        </div>
        <button
          type="button"
          className={styles.navButton}
          onClick={() => scrollTo(current + 1)}
          disabled={current === cards.length - 1}
          aria-label="Tarjeta siguiente"
        >
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </nav>

      {showBrand ? (
        <Link href="/" className={styles.brand}>
          DetalleQR
        </Link>
      ) : null}
    </div>
  )
}
