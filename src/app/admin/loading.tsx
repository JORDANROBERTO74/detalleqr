import { CardListSkeleton } from '@/components/cards/card-list-skeleton'

export default function AdminLoading() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <div className="h-9 w-48 animate-pulse rounded bg-muted" />
        <div className="mt-3 h-4 w-80 animate-pulse rounded bg-muted" />
      </div>
      <CardListSkeleton />
    </div>
  )
}
