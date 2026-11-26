import Image from 'next/image'
import type { GraduationContent } from '@/lib/templates/graduation/schema'

export type GraduationCardProps = {
  content: GraduationContent
  coverPhotoUrl?: string | null
  galleryUrls?: string[]
  videoUrl?: string | null
  className?: string
}

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

/**
 * Presentational only: no data access, no client hooks. Server-rendered pages
 * and the client preview must keep using this same component.
 */
export function GraduationCard({
  content,
  coverPhotoUrl,
  galleryUrls = [],
  videoUrl,
  className = '',
}: GraduationCardProps) {
  const { name, degree, university, graduationYear, tagline, message, signature } = content

  return (
    <article className={`overflow-hidden rounded-xl bg-[#fbf8f3] text-[#1f2937] ${className}`}>
      <div className="px-6 pb-10 pt-10 text-center sm:px-10 sm:pt-14">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9a3412]">
          Graduación {graduationYear}
        </p>
        <h1 className="mt-4 font-serif text-4xl leading-[1.05] tracking-tight sm:text-5xl">{name}</h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-[#5b5349]">
          {degree}
          {university ? ` · ${university}` : ''}
        </p>
        {tagline ? (
          <p className="mx-auto mt-6 max-w-sm font-serif text-lg italic leading-7 text-[#7c2d12]">{tagline}</p>
        ) : null}
      </div>

      <div className="relative mx-6 aspect-[4/5] overflow-hidden rounded-lg bg-[#efe6d9] sm:mx-10">
        {coverPhotoUrl ? (
          <Image
            src={coverPhotoUrl}
            alt={`Foto de ${name}`}
            fill
            sizes="(max-width: 640px) 90vw, 640px"
            className="object-cover"
            priority
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <span className="font-serif text-6xl text-[#c8b8a3]">{initials(name) || '·'}</span>
          </div>
        )}
      </div>

      {galleryUrls.length > 0 ? (
        <div className="mx-6 mt-3 grid grid-cols-3 gap-2 sm:mx-10">
          {galleryUrls.map((url) => (
            <div key={url} className="relative aspect-square overflow-hidden rounded-md bg-[#efe6d9]">
              <Image src={url} alt="" fill sizes="(max-width: 640px) 30vw, 200px" className="object-cover" />
            </div>
          ))}
        </div>
      ) : null}

      {videoUrl ? (
        <div className="mx-6 mt-6 overflow-hidden rounded-lg bg-black sm:mx-10">
          <video src={videoUrl} controls playsInline preload="metadata" className="aspect-video w-full">
            Tu navegador no puede reproducir este video.
          </video>
        </div>
      ) : null}

      <div className="px-6 pb-12 pt-10 sm:px-10">
        <p className="whitespace-pre-line font-serif text-lg leading-8 text-[#2f2a24]">{message}</p>
        {signature ? <p className="mt-8 text-sm font-medium text-[#5b5349]">{signature}</p> : null}
      </div>
    </article>
  )
}
