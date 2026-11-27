import type { ReactNode } from 'react'
import { Sparkles } from 'lucide-react'

type AuthShellProps = {
  title: string
  description: string
  children: ReactNode
  footer?: ReactNode
}

export function AuthShell({ title, description, children, footer }: AuthShellProps) {
  return (
    <section className="flex min-h-[calc(100vh-7rem)] flex-col justify-center py-10">
      <div className="mb-10">
        <div className="flex size-14 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Sparkles className="size-7" />
        </div>
        <h1 className="mt-7 text-4xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-3 max-w-sm text-sm font-medium leading-6 text-muted-foreground">{description}</p>
      </div>
      <div className="rounded-xl border border-border bg-card p-5 shadow-sm">{children}</div>
      {footer}
    </section>
  )
}
