import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPublicCardBySlug } from '@/lib/cards/queries'
import { GraduationCard } from '@/lib/templates/graduation/card'
import { mediaUrl } from '@/lib/media/url'
import { siteUrl } from '@/lib/email/links'

type Params = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const data = await getPublicCardBySlug(slug)

  if (!data) {
    return { title: 'Carta no encontrada', robots: { index: false, follow: false } }
  }

  const title = `${data.content.name} · Graduación ${data.content.graduationYear}`
  const description = data.content.tagline || 'Una carta con recuerdos de graduación.'

  return {
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: {
      title,
      description,
      url: `${siteUrl()}/c/${slug}`,
      images: data.content.coverPhoto
        ? [{ url: mediaUrl(data.media.find((item) => item.id === data.content.coverPhoto)?.object_key ?? '') }]
        : undefined,
    },
  }
}

export default async function PublicCardPage({ params }: Params) {
  const { slug } = await params
  const data = await getPublicCardBySlug(slug)
  if (!data) notFound()

  const byId = new Map(data.media.map((item) => [item.id, item]))
  const urlOf = (id: string) => {
    const item = byId.get(id)
    return item ? mediaUrl(item.object_key) : null
  }

  return (
    <main className="min-h-screen bg-background px-4 py-8">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
        <GraduationCard
          content={data.content}
          coverPhotoUrl={urlOf(data.content.coverPhoto)}
          galleryUrls={data.content.gallery.map(urlOf).filter((url): url is string => Boolean(url))}
          videoUrl={urlOf(data.content.video)}
        />

        <footer className="pb-8 text-center text-xs text-muted-foreground">
          Hecho con{' '}
          <Link href="/" className="font-semibold underline underline-offset-4">
            DetalleQR
          </Link>
        </footer>
      </div>
    </main>
  )
}
