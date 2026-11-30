import type { ReactNode } from 'react'
import Link from 'next/link'

type AuthShellProps = {
  title: string
  description: string
  children: ReactNode
  footer?: ReactNode
}

/**
 * One axis for the whole column: title, description and card share the same
 * left edge and the same max width. Previously the card sat in a wider
 * container than the copy, which pushed the form off-centre.
 */
export function AuthShell({ title, description, children, footer }: AuthShellProps) {
  return (
    <section className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-4 py-12">
      <Link href="/" className="mb-10 text-sm font-semibold tracking-[0.18em] transition-opacity hover:opacity-80">
        DETALLEQR
      </Link>

      <div>
        <h1 className="font-serif text-3xl leading-tight tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">{description}</p>
      </div>

      <div className="mt-8 rounded-xl border border-border bg-card p-5 shadow-sm">{children}</div>
      {footer ? <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div> : null}
    </section>
  )
}
