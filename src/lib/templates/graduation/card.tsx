'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  CassetteTape,
  ChevronDown,
  Clock3,
  GraduationCap,
  Heart,
  Sparkles,
} from 'lucide-react'
import type { GraduationContent } from './schema'
import { selectUnits } from './elapsed'
import styles from './card.module.css'

export type GraduationCardProps = {
  content: GraduationContent
  coverPhotoUrl?: string | null
  galleryUrls?: string[]
  videoUrl?: string | null
  className?: string
  /** Public cards link back to the product; in-app previews stay silent. */
  showBrand?: boolean
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]
const EASE_QUART: [number, number, number, number] = [0.23, 1, 0.32, 1]

const confetti = Array.from({ length: 22 }, (_, index) => ({
  left: `${(index * 37 + 11) % 100}%`,
  delay: `${(index % 8) * 0.65}s`,
  duration: `${7 + (index % 5)}s`,
  size: `${3 + (index % 3)}px`,
}))

/** YYYY-MM-DD as a local date; null when the string is not a real calendar day. */
function parseDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null

  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])]
  const date = new Date(year, month - 1, day)
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null

  return {
    date,
    year,
    short: `${match[3]}.${match[2]}.${match[1]}`,
    long: new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', year: 'numeric' }).format(date),
  }
}

function SceneContinue({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className={styles.sceneContinue} onClick={onClick}>
      {label}
      <ArrowRight size={16} aria-hidden="true" />
    </button>
  )
}

function Cover({ content, date, onNext }: { content: GraduationContent; date: ReturnType<typeof parseDate>; onNext: () => void }) {
  return (
    <section className={`${styles.section} ${styles.cover}`} aria-labelledby="graduation-cover-title">
      <div className={styles.coverTopline}>
        <span>UNA CARTA</span>
        <i />
        <span>{content.degree || content.university || 'GRADUACIÓN'}</span>
      </div>
      <div className={styles.coverEmblem} aria-hidden="true">
        <div className={styles.emblemRing}>
          <GraduationCap size={30} strokeWidth={1.15} />
          <span className={styles.emblemStar}>✳</span>
        </div>
      </div>
      <p className={styles.eyebrow}>{date?.short ?? `GRADUACIÓN ${content.graduationYear}`}</p>
      <h1 id="graduation-cover-title" className={styles.displayTitle}>
        {content.name}
      </h1>
      {content.tagline ? <p className={styles.coverCopy}>{content.tagline}</p> : null}
      <button type="button" className={styles.primaryPill} onClick={onNext}>
        Abrir la carta <ArrowRight size={16} aria-hidden="true" />
      </button>
      {content.signature ? (
        <div className={styles.coverSignature}>
          <span>con cariño</span>
          <strong>{content.signature}</strong>
        </div>
      ) : null}
      <span className={`${styles.floatMark} ${styles.markCap}`} aria-hidden="true">
        ✧
      </span>
      <span className={`${styles.floatMark} ${styles.markStar}`} aria-hidden="true">
        ✳
      </span>
      <span className={`${styles.floatMark} ${styles.markHeart}`} aria-hidden="true">
        ♡
      </span>
    </section>
  )
}

function Portrait({
  content,
  date,
  coverPhotoUrl,
  totalPhotos,
  onNext,
}: {
  content: GraduationContent
  date: ReturnType<typeof parseDate>
  coverPhotoUrl: string
  totalPhotos: number
  onNext: () => void
}) {
  const caption = [content.degree, content.university].filter(Boolean).join(' · ')

  return (
    <section className={styles.section} aria-labelledby="graduation-portrait-title">
      <p className={styles.eyebrow}>
        {date?.long ?? `Graduación ${content.graduationYear}`}
      </p>
      <h2 id="graduation-portrait-title" className={styles.visuallyHidden}>
        Retrato
      </h2>
      <figure className={styles.portraitFrame}>
        <Image
          src={coverPhotoUrl}
          alt={`Foto de ${content.name}`}
          fill
          sizes="(max-width: 640px) 100vw, 576px"
          className={styles.portraitImg}
          priority
        />
        <span className={styles.portraitNumber}>
          01 / {String(totalPhotos).padStart(2, '0')}
        </span>
      </figure>
      {caption ? <p className={styles.photoCaption}>{caption}</p> : null}
      <span className={styles.tinyRule} aria-hidden="true" />
      <SceneContinue label="Seguir la historia" onClick={onNext} />
    </section>
  )
}

function VideoScene({
  content,
  videoUrl,
  onNext,
}: {
  content: GraduationContent
  videoUrl: string
  onNext: () => void
}) {
  const [revealed, setRevealed] = useState(false)
  const reduced = useReducedMotion()

  return (
    <section className={styles.section} aria-labelledby="graduation-video-title">
      <p className={styles.eyebrow}>UN RECUERDO PARA TI</p>
      <h2 id="graduation-video-title" className={styles.sectionTitle}>
        Un momento para
        <br />
        <em>volver a ver</em>
      </h2>
      <div className={styles.songSwap}>
        <AnimatePresence mode="popLayout" initial={false}>
          {!revealed && (
            <motion.button
              type="button"
              key="cassette"
              className={styles.cassette}
              onClick={() => setRevealed(true)}
              aria-label="Reproducir el video"
              aria-expanded={false}
              aria-controls="graduation-video"
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, rotate: -6 }}
              animate={{ opacity: 1, scale: 1, rotate: -3 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92, rotate: 2, filter: 'blur(4px)' }}
              transition={{ duration: reduced ? 0.12 : 0.42, ease: EASE }}
              whileTap={reduced ? undefined : { scale: 0.98 }}
            >
              <span className={styles.cassetteLabel}>
                <span>lado A · {content.graduationYear}</span>
                <strong>Nuestro video</strong>
              </span>
              <span className={styles.cassetteWindow}>
                <i />
                <span />
                <i />
              </span>
              <span className={styles.cassetteBottom}>
                <span>PLAY • REPEAT</span>
                <span>♥ PARA TI ♥</span>
              </span>
            </motion.button>
          )}
          {revealed && (
            <motion.div
              key="video"
              id="graduation-video"
              className={styles.videoWrap}
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 10 }}
              transition={{ duration: reduced ? 0.12 : 0.42, ease: EASE, delay: reduced ? 0 : 0.12 }}
            >
              <video
                src={videoUrl}
                controls
                playsInline
                preload="metadata"
                className={styles.videoEl}
              >
                Tu navegador no puede reproducir este video.
              </video>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <p className={styles.cassettePrompt}>
        {revealed ? 'Un momento para volver a ver' : 'Toca el casete para ver el video'}
      </p>
      {revealed ? (
        <button type="button" className={styles.cassetteRevert} onClick={() => setRevealed(false)}>
          <CassetteTape size={15} aria-hidden="true" /> Volver al casete
        </button>
      ) : null}
      <SceneContinue label="Seguir celebrando" onClick={onNext} />
    </section>
  )
}

function Milestone({
  start,
  onNext,
  nextLabel,
}: {
  start: Date
  onNext: () => void
  nextLabel: string
}) {
  const [now, setNow] = useState<Date | null>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const tick = () => setNow(new Date())
    const timer = window.setInterval(tick, 1000)
    const first = window.setTimeout(tick, 0)
    return () => {
      window.clearInterval(timer)
      window.clearTimeout(first)
    }
  }, [])

  const { units, scale } = now
    ? selectUnits(start, now)
    : { units: [{ label: 'H', value: 0 }, { label: 'MIN', value: 0 }, { label: 'S', value: 0 }], scale: 'hours' as const }

  const gridClass =
    scale === 'years' ? styles.countYears : scale === 'days' ? styles.countDays : styles.countHours

  return (
    <section className={styles.section} aria-labelledby="graduation-milestone-title">
      <div className={styles.clockIcon} aria-hidden="true">
        <Clock3 size={26} strokeWidth={1.25} />
      </div>
      <p className={styles.eyebrow}>EL TIEMPO MÁS BONITO</p>
      <h2 id="graduation-milestone-title" className={`${styles.sectionTitle} ${styles.smallTitle}`}>
        Desde ese día,
        <br />
        <em>todo cambió</em>
      </h2>
      <div className={styles.countCard}>
        <p className={styles.countHeading}>desde tu graduación</p>
        <div className={`${styles.countGrid} ${gridClass}`} role="timer" aria-label="Tiempo desde la graduación">
          <AnimatePresence mode="popLayout" initial={false}>
            {units.map(({ label, value }) => (
              <motion.div
                className={styles.countUnit}
                key={label}
                layout
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.96 }}
                transition={{ duration: reduced ? 0.1 : 0.26, ease: EASE_QUART }}
              >
                <strong className={styles.countValue}>{String(value).padStart(2, '0')}</strong>
                <span>{label}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <div className={styles.countFooter}>
          <span />
          DESDE EL {new Intl.DateTimeFormat('es', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(start)}
          <span />
        </div>
      </div>
      <SceneContinue label={nextLabel} onClick={onNext} />
    </section>
  )
}

function Memories({
  content,
  photos,
  onNext,
}: {
  content: GraduationContent
  photos: string[]
  onNext: () => void
}) {
  const [index, setIndex] = useState(0)
  const reduced = useReducedMotion()
  const active = Math.min(index, photos.length - 1)
  const previous = () => setIndex((current) => (Math.min(current, photos.length - 1) + photos.length - 1) % photos.length)
  const next = () => setIndex((current) => (Math.min(current, photos.length - 1) + 1) % photos.length)
  const tagline = [content.name, content.degree].filter(Boolean).join(' · ')
  const count = photos.length === 1 ? 'un latido' : `${photos.length} latidos`

  return (
    <section className={styles.section} aria-labelledby="graduation-memories-title">
      <p className={styles.eyebrow}>PEQUEÑOS GRANDES MOMENTOS</p>
      <h2 id="graduation-memories-title" className={styles.sectionTitle}>
        Tu historia, <em>en {count}</em>
      </h2>
      <div
        className={styles.polaroid}
        aria-roledescription="carrusel"
        aria-label={`Recuerdos de ${content.name}`}
      >
        <div className={styles.polaroidPhoto}>
          <AnimatePresence initial={false}>
            {photos.map(
              (url, position) =>
                position === active && (
                  <motion.div
                    key={url}
                    className={styles.polaroidImg}
                    initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.02 }}
                    transition={{ duration: reduced ? 0.1 : 0.45, ease: EASE_QUART }}
                  >
                    <Image
                      src={url}
                      alt={`Recuerdo ${position + 1} de ${content.name}`}
                      fill
                      sizes="(max-width: 640px) 80vw, 336px"
                      className={styles.photoImg}
                    />
                  </motion.div>
                )
            )}
          </AnimatePresence>
          <span className={styles.photoCounter}>
            {String(active + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
          </span>
        </div>
        <p className={styles.polaroidCaption}>{tagline}</p>
        <div className={styles.polaroidControls}>
          <button type="button" className={styles.arrowButton} onClick={previous} aria-label="Foto anterior">
            <ArrowLeft size={17} aria-hidden="true" />
          </button>
          <div className={styles.carouselDots} role="group" aria-label="Seleccionar recuerdo">
            {photos.map((url, position) => (
              <button
                type="button"
                key={url}
                className={`${styles.dot} ${position === active ? styles.active : ''}`}
                onClick={() => setIndex(position)}
                aria-label={`Ver recuerdo ${position + 1}`}
                aria-pressed={position === active}
              />
            ))}
          </div>
          <button type="button" className={styles.arrowButton} onClick={next} aria-label="Foto siguiente">
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>
      </div>
      <p className={styles.doctorTag}>{tagline}</p>
      <SceneContinue label="Leer la carta" onClick={onNext} />
    </section>
  )
}

function Dedication({ content, onNext }: { content: GraduationContent; onNext: () => void }) {
  const [opened, setOpened] = useState(false)
  const reduced = useReducedMotion()
  const paragraphs = content.message.split(/\n{2,}/).filter(Boolean)

  return (
    <section
      className={`${styles.section} ${styles.letterSection} ${opened ? styles.isOpen : ''}`}
      aria-labelledby="graduation-letter-title"
    >
      <p className={styles.eyebrow}>UNA CARTA PARA TI</p>
      <h2 id="graduation-letter-title" className={styles.sectionTitle}>
        Lo que no te pude decir
        <br />
        <em>en todos estos años</em>
      </h2>
      <motion.button
        type="button"
        className={styles.envelope}
        onClick={() => setOpened(true)}
        aria-expanded={opened}
        aria-label={opened ? 'Carta abierta' : 'Abrir la carta'}
        whileTap={reduced ? undefined : { scale: 0.985 }}
        tabIndex={opened ? -1 : 0}
      >
        <span className={styles.envelopeBack} />
        <span className={styles.envelopePaper} />
        <span className={styles.envelopeFlap} />
        <span className={styles.envelopeSeal}>
          <Heart size={15} fill="currentColor" aria-hidden="true" />
          <small>{opened ? 'Con cariño' : 'Descúbrela'}</small>
        </span>
        {!opened ? (
          <span className={styles.envelopePrompt}>
            Hay un mensaje para ti <ChevronDown size={13} aria-hidden="true" />
          </span>
        ) : null}
      </motion.button>
      <AnimatePresence initial={false}>
        {opened ? (
          <motion.article
            className={styles.dedicationCard}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: reduced ? 0.15 : 0.28 }}
          >
            <p className={styles.eyebrow}>PARA TI</p>
            {paragraphs.map((paragraph, index) => (
              <p key={index} className={styles.dedicationCopy}>
                {paragraph}
              </p>
            ))}
            {content.signature ? (
              <p className={styles.letterSignoff}>
                Con cariño,
                <br />
                <strong>{content.signature}</strong>
              </p>
            ) : null}
            <button type="button" className={`${styles.primaryPill} ${styles.celebrateButton}`} onClick={onNext}>
              ¡Celebrar el logro! <Sparkles size={16} aria-hidden="true" />
            </button>
          </motion.article>
        ) : null}
      </AnimatePresence>
      <SceneContinue label="Seguir con la sorpresa" onClick={onNext} />
    </section>
  )
}

function Closing({
  content,
  date,
  coverPhotoUrl,
  onRestart,
}: {
  content: GraduationContent
  date: ReturnType<typeof parseDate>
  coverPhotoUrl?: string | null
  onRestart: () => void
}) {
  return (
    <section className={`${styles.section} ${styles.closingSection}`} aria-labelledby="graduation-closing-title">
      <div className={styles.closingBackdrop} aria-hidden="true">
        {coverPhotoUrl ? (
          <Image src={coverPhotoUrl} alt="" fill sizes="576px" className={styles.closingImg} />
        ) : null}
      </div>
      <div className={styles.confetti} aria-hidden="true">
        {confetti.map((piece, index) => (
          <i
            key={index}
            style={{
              left: piece.left,
              animationDelay: piece.delay,
              animationDuration: piece.duration,
              width: piece.size,
              height: piece.size,
            }}
          />
        ))}
      </div>
      <div className={styles.closingContent}>
        <p className={styles.closingEyebrow}>UN ORGULLO QUE NO CABE EN PALABRAS</p>
        <h2 id="graduation-closing-title" className={styles.closingTitle}>
          Gracias por
          <br />
          dejarme verte
          <br />
          <em>llegar</em>
        </h2>
        {coverPhotoUrl ? (
          <figure className={styles.closingPhoto}>
            <div className={styles.closingPhotoFrame}>
              <Image
                src={coverPhotoUrl}
                alt={`Celebración de ${content.name}`}
                fill
                sizes="(max-width: 640px) 62vw, 240px"
                className={styles.closingImg}
              />
            </div>
            <figcaption>{date?.short ?? content.graduationYear}</figcaption>
          </figure>
        ) : null}
        <p className={styles.closingSignature}>
          HECHO CON CARIÑO <span>✦</span> PARA SIEMPRE
        </p>
        <button
          type="button"
          className={`${styles.sceneContinue} ${styles.sceneContinueDark}`}
          onClick={onRestart}
        >
          Volver a vivirlo <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </section>
  )
}

type Scene = { key: string; name: string; node: ReactNode }

export function GraduationCard({
  content,
  coverPhotoUrl,
  galleryUrls = [],
  videoUrl,
  className = '',
  showBrand = false,
}: GraduationCardProps) {
  const [scene, setScene] = useState(0)
  // Only used to decide whether the graduation day has arrived; resolved after
  // mount so SSR and hydration render the same scene list.
  const [now, setNow] = useState<Date | null>(null)
  const reduced = useReducedMotion()
  const date = useMemo(() => parseDate(content.graduationDate), [content.graduationDate])
  const photos = useMemo(() => galleryUrls.filter(Boolean), [galleryUrls])

  useEffect(() => {
    const id = window.setTimeout(() => setNow(new Date()), 0)
    return () => window.clearTimeout(id)
  }, [])

  const scenes: Scene[] = []
  const goNext = () => setScene((value) => Math.min(scenes.length - 1, value + 1))
  const goRestart = () => setScene(0)

  scenes.push({
    key: 'cover',
    name: 'Portada',
    node: <Cover content={content} date={date} onNext={goNext} />,
  })

  if (coverPhotoUrl) {
    scenes.push({
      key: 'portrait',
      name: 'Retrato',
      node: (
        <Portrait
          content={content}
          date={date}
          coverPhotoUrl={coverPhotoUrl}
          totalPhotos={photos.length + 1}
          onNext={goNext}
        />
      ),
    })
  }

  if (videoUrl) {
    scenes.push({
      key: 'video',
      name: 'El video',
      node: <VideoScene content={content} videoUrl={videoUrl} onNext={goNext} />,
    })
  }

  // A date in the future would show a counter stuck at zero, so the scene only
  // appears once the graduation day has started.
  if (date && now && now >= date.date) {
    scenes.push({
      key: 'time',
      name: 'El tiempo',
      node: <Milestone start={date.date} onNext={goNext} nextLabel={photos.length > 0 ? 'Ver los recuerdos' : 'Leer la carta'} />,
    })
  }

  if (photos.length > 0) {
    scenes.push({
      key: 'memories',
      name: 'Recuerdos',
      node: <Memories content={content} photos={photos} onNext={goNext} />,
    })
  }

  scenes.push({
    key: 'letter',
    name: 'La carta',
    node: <Dedication content={content} onNext={goNext} />,
  })

  scenes.push({
    key: 'closing',
    name: 'El cierre',
    node: <Closing content={content} date={date} coverPhotoUrl={coverPhotoUrl} onRestart={goRestart} />,
  })

  // Renders can shrink the list (a photo is deleted while previewing): clamp.
  const current = Math.min(scene, scenes.length - 1)
  const active = scenes[current]

  const moveTo = (index: number) => setScene(Math.max(0, Math.min(scenes.length - 1, index)))

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      if (
        event.target instanceof HTMLElement &&
        ['BUTTON', 'INPUT', 'TEXTAREA', 'SELECT', 'VIDEO'].includes(event.target.tagName)
      ) {
        return
      }
      if (event.key === 'ArrowRight' || event.key === 'PageDown') {
        event.preventDefault()
        setScene((value) => Math.min(scenes.length - 1, value + 1))
      }
      if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
        event.preventDefault()
        setScene((value) => Math.max(0, value - 1))
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [scenes.length])

  return (
    <div className={`${styles.root} ${className}`}>
      <div className={styles.column}>
        <div className={styles.floatingDetails} aria-hidden="true">
          <span className={styles.floatCap}>
            <GraduationCap size={18} />
          </span>
          <span className={styles.floatSparkle}>✧</span>
          <span className={`${styles.floatSparkle} ${styles.second}`}>✦</span>
        </div>
        <p className={styles.visuallyHidden} aria-live="polite" aria-atomic="true">
          {`Escena ${current + 1} de ${scenes.length}: ${active.name}`}
        </p>
        <div className={styles.stage}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active.key}
              className={styles.scene}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.99 }}
              transition={{ duration: reduced ? 0.12 : 0.42, ease: EASE }}
            >
              {current > 0 ? (
                <button
                  type="button"
                  className={styles.sceneBack}
                  onClick={() => moveTo(current - 1)}
                  aria-label="Escena anterior"
                >
                  <ArrowLeft size={18} aria-hidden="true" />
                </button>
              ) : null}
              {active.node}
            </motion.div>
          </AnimatePresence>
        </div>
        {showBrand ? (
          <Link href="/" className={styles.brand}>
            DetalleQR
          </Link>
        ) : null}
      </div>
    </div>
  )
}
