'use client'

import { useId, useRef, useState } from 'react'
import { ImagePlus, Loader2, Upload, Video } from 'lucide-react'
import type { MediaRow } from '@/lib/supabase/database.types'
import { compressImage, readImageSize, readVideoMeta } from '@/lib/media/compress'
import { maxBytesFor, validateMedia } from '@/lib/media/limits'

type Props = {
  cardId: string
  kind: 'image' | 'video'
  disabled?: boolean
  onUploaded: (media: MediaRow) => void
  onBusyChange?: (busy: boolean) => void
}

type Job = { id: number; name: string; progress: number; error?: string }

function uploadWithProgress(url: string, file: File, onProgress: (value: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('PUT', url)
    xhr.setRequestHeader('Content-Type', file.type)
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100))
    }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve()
      else reject(new Error(`La subida falló (${xhr.status}).`))
    }
    xhr.onerror = () => reject(new Error('No se pudo conectar con el almacenamiento.'))
    xhr.send(file)
  })
}

export function MediaUploader({ cardId, kind, disabled, onUploaded, onBusyChange }: Props) {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [jobs, setJobs] = useState<Job[]>([])
  const [error, setError] = useState<string | null>(null)

  const isImage = kind === 'image'

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return
    setError(null)
    onBusyChange?.(true)

    for (const original of Array.from(files)) {
      const jobId = Date.now() + Math.random()
      setJobs((current) => [...current, { id: jobId, name: original.name, progress: 0 }])

      try {
        const file = isImage ? await compressImage(original) : original
        const invalid = validateMedia(kind, file.type, file.size)
        if (invalid) throw new Error(invalid)

        let width = 0
        let height = 0
        if (isImage) {
          const size = await readImageSize(file)
          width = size.width
          height = size.height
        } else {
          const meta = await readVideoMeta(file)
          if (meta.duration > 30) throw new Error('El video no puede durar más de 30 segundos.')
          width = meta.width
          height = meta.height
        }

        const presign = await fetch('/api/uploads/presign', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cardId, kind, mime: file.type, bytes: file.size }),
        })
        const presignBody = (await presign.json()) as {
          mediaId?: string
          objectKey?: string
          signedUrl?: string
          error?: string
        }
        if (!presign.ok || !presignBody.signedUrl || !presignBody.mediaId || !presignBody.objectKey) {
          throw new Error(presignBody.error ?? 'No se pudo preparar la subida.')
        }

        await uploadWithProgress(presignBody.signedUrl, file, (progress) => {
          setJobs((current) => current.map((job) => (job.id === jobId ? { ...job, progress } : job)))
        })

        const register = await fetch('/api/media', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            cardId,
            mediaId: presignBody.mediaId,
            kind,
            objectKey: presignBody.objectKey,
            width: width || undefined,
            height: height || undefined,
            bytes: file.size,
          }),
        })
        const registerBody = (await register.json()) as { media?: MediaRow; error?: string }
        if (!register.ok || !registerBody.media) throw new Error(registerBody.error ?? 'No se pudo guardar el archivo.')

        onUploaded(registerBody.media)
        setJobs((current) => current.filter((job) => job.id !== jobId))
      } catch (uploadError) {
        const message = uploadError instanceof Error ? uploadError.message : 'No se pudo subir el archivo.'
        setJobs((current) => current.map((job) => (job.id === jobId ? { ...job, error: message } : job)))
        setError(message)
      }
    }

    if (inputRef.current) inputRef.current.value = ''
    onBusyChange?.(false)
  }

  const limitMb = Math.round(maxBytesFor(kind) / (1024 * 1024))

  return (
    <div>
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={isImage ? 'image/jpeg,image/png,image/webp' : 'video/mp4,video/webm'}
        multiple={isImage}
        disabled={disabled}
        onChange={(event) => void handleFiles(event.target.files)}
        className="sr-only"
      />
      <label
        htmlFor={inputId}
        aria-disabled={disabled}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-card px-4 py-8 text-center transition hover:border-primary/50 ${
          disabled ? 'pointer-events-none opacity-50' : ''
        }`}
      >
        {isImage ? <ImagePlus className="size-5 text-muted-foreground" /> : <Video className="size-5 text-muted-foreground" />}
        <span className="text-sm font-semibold">{isImage ? 'Añadir fotos' : 'Añadir un video'}</span>
        <span className="text-xs text-muted-foreground">
          {isImage ? `JPG, PNG o WEBP · hasta ${limitMb} MB` : `${limitMb} MB y 30 segundos como máximo`}
        </span>
      </label>

      {jobs.length > 0 ? (
        <ul className="mt-3 space-y-2" aria-live="polite">
          {jobs.map((job) => (
            <li key={job.id} className="rounded-lg border border-border bg-card px-3 py-2 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="truncate font-medium">{job.name}</span>
                {job.error ? (
                  <span className="text-destructive">{job.error}</span>
                ) : (
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Loader2 className="size-3 animate-spin" aria-hidden="true" />
                    {job.progress}%
                  </span>
                )}
              </div>
              {!job.error ? (
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full bg-primary transition-[width] duration-200"
                    style={{ width: `${job.progress}%` }}
                  />
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}

      {error ? (
        <p role="alert" className="mt-2 flex items-center gap-1 text-xs text-destructive">
          <Upload className="size-3" aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </div>
  )
}
