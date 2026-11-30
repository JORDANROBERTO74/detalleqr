import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPublicCardBySlug } from '@/lib/cards/queries'
import { resolveMediaUrls } from '@/lib/media/urls'
import { mediaUrl } from '@/lib/media/url'
import { siteUrl } from '@/lib/email/links'

type Params = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const data = await getPublicCardBySlug(slug)

  if (!data) {
    return { title: 'Carta no encontrada', robots: { index: false, follow: false } }
  }

  const meta = data.template.metadata(data.content, data.media)
  const cover = data.media.find((item) => item.id === meta.coverPhotoId)

  return {
    title: meta.title,
    description: meta.description,
    robots: { index: false, follow: false },
    openGraph: {
      title: meta.title,
      description: meta.description,
      url: `${siteUrl()}/c/${slug}`,
      images: cover ? [{ url: mediaUrl(cover.object_key) }] : undefined,
    },
  }
}

export default async function PublicCardPage({ params }: Params) {
  const { slug } = await params
  const data = await getPublicCardBySlug(slug)
  if (!data) notFound()

  const { Card } = data.template
  const media = resolveMediaUrls(data.media)
  const coverPhoto = typeof data.content.coverPhoto === 'string' ? data.content.coverPhoto : ''
  const gallery = Array.isArray(data.content.gallery) ? (data.content.gallery as string[]) : []
  const video = typeof data.content.video === 'string' ? data.content.video : ''

  return (
    <main className="h-dvh w-full overflow-hidden">
      <Card
        content={data.content}
        coverPhotoUrl={media.urlOf(coverPhoto)}
        galleryUrls={media.urlsOf(gallery)}
        videoUrl={media.urlOf(video)}
        showBrand
      />
    </main>
  )
}
