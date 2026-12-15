import SectionIntro from '@/components/layout/section-intro'
import LegalNav from '@/components/shop/legal-nav'
import { cx } from '@/lib/cx'
import { Info } from 'lucide-react'
import type { ReactNode } from 'react'

type LegalPageProps = {
  title: string
  description: string
  children: ReactNode
}

export default function LegalPage({
  title,
  description,
  children,
}: LegalPageProps) {
  return (
    <main className="mx-auto flex w-full max-w-360 flex-1 flex-col gap-8 px-5 py-10 lg:p-20">
      <div className="flex flex-col gap-4">
        <SectionIntro
          level="h1"
          eyebrow="Informations pratiques"
          title={title}
          description={description}
        />
        <p className="text-small text-muted">Dernière mise à jour : 4 juin 2026.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[280px_minmax(0,840px)] lg:items-start lg:gap-20">
        <aside className="lg:sticky lg:top-28">
          <LegalNav />
        </aside>

        <div className="flex min-w-0 flex-col gap-8 text-body text-muted [&_a]:underline [&_a]:underline-offset-4 [&_strong]:text-ink">
          {children}
        </div>
      </div>
    </main>
  )
}

export function LegalSection({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <section className="flex flex-col gap-4 border-b border-line pb-8">
      <h2 className="font-serif text-h3 text-ink">{title}</h2>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  )
}

export function LegalNotice({
  title,
  children,
  variant = 'info',
}: {
  title: string
  children: ReactNode
  variant?: 'info' | 'warning' | 'success' | 'danger'
}) {
  return (
    <div
      className={cx(
        'flex items-start gap-3 rounded-lg p-4',
        variant === 'danger' ? 'bg-cream text-error' : 'bg-blush text-ink',
      )}
    >
      <Info aria-hidden="true" className="mt-px size-6 shrink-0" strokeWidth={1.75} />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <p className="font-bold">{title}</p>
        {children}
      </div>
    </div>
  )
}

export function ToComplete({ children }: { children: ReactNode }) {
  return (
    <span className="rounded bg-amber-50 px-1.5 py-0.5 font-bold text-amber-800">
      {children}
    </span>
  )
}
