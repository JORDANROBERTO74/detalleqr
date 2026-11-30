'use client'

import { useCallback, useEffect, useRef, useState, useTransition } from 'react'
import Link from 'next/link'
import { ArrowLeft, Eye, Loader2 } from 'lucide-react'
import type { CardRow, MediaRow } from '@/lib/supabase/database.types'
import { saveCardAction } from '@/lib/cards/actions'
import { deleteMediaAction } from '@/lib/media/actions'
import { publishBlockers } from '@/lib/cards/can-publish'
import { StatusBadge } from '@/components/cards/status-badge'
import { SaveIndicator, type SaveStatus } from './save-indicator'
import { TemplateFields } from './template-fields'
import { MediaSection } from './media-section'
import { PreviewSheet } from './preview-sheet'
import { PublishBar } from './publish-bar'
import { DeleteDraftButton } from './delete-draft-button'
import { EDITOR_TEMPLATES } from './template-registry'

type Props = {
  card: CardRow
  initialContent: Record<string, unknown>
  initialMedia: MediaRow[]
}

export function CardForm({ card, initialContent, initialMedia }: Props) {
  const template = EDITOR_TEMPLATES[card.template_slug]
  const supportsVideo = template.supportsVideo
  const [content, setContent] = useState<Record<string, unknown>>(initialContent)
  const [media, setMedia] = useState<MediaRow[]>(initialMedia)
  const [status, setStatus] = useState<SaveStatus>('idle')
  const [saveError, setSaveError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [previewOpen, setPreviewOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [isPending, startTransition] = useTransition()

  const dirtyRef = useRef(false)
  const saveChainRef = useRef<Promise<boolean>>(Promise.resolve(true))

  // Saves are serialized: an older response must never overwrite a newer edit,
  // and beforePay() waits for the whole chain before opening Stripe.
  const saveNow = useCallback((data: Record<string, unknown>): Promise<boolean> => {
    const run = saveChainRef.current.then(async () => {
      setStatus('saving')
      setSaveError(null)
      const result = await saveCardAction({ cardId: card.id, data })
      if (result.error) {
        setStatus('error')
        setSaveError(result.error)
        if (result.fieldErrors) setFieldErrors(result.fieldErrors)
        return false
      }
      setFieldErrors({})
      setStatus('saved')
      return true
    })

    saveChainRef.current = run.catch(() => false)
    return run
  }, [card.id])

  useEffect(() => {
    if (!dirtyRef.current) return
    const timer = window.setTimeout(() => {
      dirtyRef.current = false
      void saveNow(content)
    }, 800)
    return () => window.clearTimeout(timer)
  }, [content, saveNow])

  // Autosave debounces 800ms, so closing the tab mid-edit would lose the last
  // keystrokes. Only guard while there is something unsaved and not yet saving.
  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!dirtyRef.current || status === 'saved') return
      event.preventDefault()
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [status])

  const onChange = useCallback((key: string, value: unknown) => {
    dirtyRef.current = true
    setContent((current) => ({ ...current, [key]: value }))
  }, [])

  const handleUploaded = useCallback((item: MediaRow) => {
    setMedia((current) => [...current, item])
    dirtyRef.current = true
    setContent((current) => {
      if (item.kind === 'video') return { ...current, video: item.id }
      if (!current.coverPhoto) return { ...current, coverPhoto: item.id }
      const gallery = Array.isArray(current.gallery) ? (current.gallery as string[]) : []
      return { ...current, gallery: [...gallery, item.id] }
    })
  }, [])

  const handleRemove = useCallback(async (item: MediaRow) => {
    setBusy(true)
    const result = await deleteMediaAction(item.id)
    setBusy(false)
    if (result.error) {
      setSaveError(result.error)
      setStatus('error')
      return
    }

    setMedia((current) => current.filter((entry) => entry.id !== item.id))
    dirtyRef.current = true
    setContent((current) => {
      if (item.kind === 'video') return { ...current, video: '' }

      const gallery = Array.isArray(current.gallery) ? (current.gallery as string[]) : []

      if (current.coverPhoto === item.id) {
        const [nextCover, ...rest] = gallery
        return { ...current, coverPhoto: nextCover ?? '', gallery: rest }
      }
      return { ...current, gallery: gallery.filter((id) => id !== item.id) }
    })
  }, [])

  const handleSetCover = useCallback((mediaId: string) => {
    dirtyRef.current = true
    setContent((current) => {
      const gallery = Array.isArray(current.gallery) ? (current.gallery as string[]) : []
      const remaining = gallery.filter((id) => id !== mediaId)
      const nextGallery = current.coverPhoto ? [...remaining, current.coverPhoto as string] : remaining
      return { ...current, coverPhoto: mediaId, gallery: nextGallery }
    })
  }, [])

  const blockers = publishBlockers({ template, content, media })
  const paid = Boolean(card.paid_at)
  const published = card.status === 'published'

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4">
        <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Mis cartas
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-serif text-3xl tracking-tight">{template.name}</h1>
              <StatusBadge status={card.status} paid={paid} />
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Los cambios se guardan solos. Puedes editar la carta incluso después de publicarla.
            </p>
            {!paid ? (
              <div className="mt-2">
                <DeleteDraftButton cardId={card.id} />
              </div>
            ) : null}
          </div>

          <div className="flex items-center gap-3">
            <SaveIndicator status={status} error={saveError} onRetry={() => void saveNow(content)} />
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-sm font-semibold transition hover:bg-muted"
            >
              <Eye className="size-4" aria-hidden="true" />
              Vista previa
            </button>
            <button
              type="button"
              onClick={() => startTransition(() => void saveNow(content))}
              disabled={isPending || status === 'saving'}
              className="inline-flex items-center gap-1.5 rounded-lg bg-foreground px-3 py-2 text-sm font-semibold text-background transition hover:opacity-90 disabled:opacity-50"
            >
              {isPending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              Guardar
            </button>
          </div>
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex flex-col gap-8">
          <TemplateFields fields={template.fields} content={content} fieldErrors={fieldErrors} onChange={onChange} />
          <MediaSection
            cardId={card.id}
            content={content}
            media={media}
            supportsVideo={supportsVideo}
            disabled={busy}
            onUploaded={handleUploaded}
            onBusyChange={setBusy}
            onRemove={(item) => void handleRemove(item)}
            onSetCover={handleSetCover}
          />
        </div>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <PublishBar
            cardId={card.id}
            slug={card.slug}
            paid={paid}
            published={published}
            blockers={blockers}
            busy={busy}
            beforePay={() => saveNow(content)}
          />
        </aside>
      </div>

      <PreviewSheet
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        templateSlug={card.template_slug}
        content={content}
        media={media}
      />
    </div>
  )
}
