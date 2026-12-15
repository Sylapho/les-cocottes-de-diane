import { cx } from '@/lib/cx'
import type { ReactNode } from 'react'

type SectionIntroProps = {
  eyebrow: string
  title: ReactNode
  description?: ReactNode
  /** h1 for the page title, h2 for sections below it. */
  level?: 'h1' | 'h2'
  tone?: 'default' | 'inverted'
  aside?: ReactNode
  className?: string
}

export default function SectionIntro({
  eyebrow,
  title,
  description,
  level = 'h2',
  tone = 'default',
  aside,
  className,
}: SectionIntroProps) {
  const Heading = level

  return (
    <div className={cx('flex flex-col gap-8', className)}>
      <p
        className={cx(
          'text-eyebrow font-bold uppercase',
          tone === 'inverted' ? 'text-cream' : 'text-raspberry',
        )}
      >
        {eyebrow}
      </p>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <Heading className="font-serif text-h2 lg:text-h1">{title}</Heading>
        {aside}
      </div>
      {description ? (
        <p className={cx('text-body', tone === 'inverted' ? 'text-cream' : 'text-muted')}>
          {description}
        </p>
      ) : null}
    </div>
  )
}
