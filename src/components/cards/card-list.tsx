import Link from 'next/link'
import { ArrowUpRight, Plus } from 'lucide-react'
import type { CardSummary } from '@/lib/cards/queries'
import { getTemplateOrDefault } from '@/lib/templates'
import { StatusBadge } from './status-badge'

const dateFormat = new Intl.DateTimeFormat('es-BO', { day: 'numeric', month: 'short', year: 'numeric' })

export function CardList({ cards, truncated = false }: { cards: CardSummary[]; truncated?: boolean }) {
  return (
    <div className="flex flex-col gap-3">
      <ul role="list" className="grid gap-4 sm:grid-cols-2">
        {cards.map((card) => (
          <li key={card.id}>
            <Link
              href={`/admin/cards/${card.id}`}
              className="group flex h-full flex-col justify-between rounded-xl border border-border bg-card p-5 transition hover:border-primary/40"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    {getTemplateOrDefault(card.template_slug).name}
                  </p>
                  <StatusBadge status={card.status} paid={Boolean(card.paid_at)} />
                </div>
                <h2 className="mt-3 font-serif text-xl tracking-tight">
                  {card.status === 'published' ? 'Tu carta publicada' : 'Carta sin terminar'}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Creada el {dateFormat.format(new Date(card.created_at))}
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-primary">
                Abrir
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {truncated ? (
        <p className="text-xs text-muted-foreground">Mostrando las 50 cartas más recientes.</p>
      ) : null}
    </div>
  )
}

export function NewCardButton() {
  return (
    <Link
      href="/admin/cards/new"
      className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
    >
      <Plus className="size-4" aria-hidden="true" />
      Crear carta
    </Link>
  )
}
