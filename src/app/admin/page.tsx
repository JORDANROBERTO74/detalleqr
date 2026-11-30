import { Suspense } from 'react'
import { FileText } from 'lucide-react'
import { requireUser } from '@/lib/supabase/server'
import { getUserCards, MAX_CARDS_LISTED } from '@/lib/cards/queries'
import { CardList, NewCardButton } from '@/components/cards/card-list'
import { CardListSkeleton } from '@/components/cards/card-list-skeleton'
import { EmptyState } from '@/components/app/empty-state'

async function Cards() {
  const { user } = await requireUser()
  const cards = await getUserCards(user.id)

  if (cards.length === 0) {
    return (
      <EmptyState
        icon={<FileText className="size-8" aria-hidden="true" />}
        title="Todavía no has creado ninguna carta"
        description="Elige una plantilla y empieza: fotos, dedicatoria y, si quieres, un video."
        headingLevel="h2"
        action={<NewCardButton />}
      />
    )
  }

  return <CardList cards={cards} truncated={cards.length >= MAX_CARDS_LISTED} />
}

export default function AdminPage() {
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl tracking-tight sm:text-4xl">Mis cartas</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Crea una carta, edítala cuando quieras y compártela con su enlace.
          </p>
        </div>
        <NewCardButton />
      </header>

      <Suspense fallback={<CardListSkeleton />}>
        <Cards />
      </Suspense>
    </div>
  )
}
