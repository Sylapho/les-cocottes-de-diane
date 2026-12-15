'use client'

import { cx } from '@/lib/cx'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const legalLinks = [
  { href: '/mentions-legales', label: 'Mentions légales' },
  { href: '/cgv', label: 'CGV' },
  { href: '/confidentialite', label: 'Confidentialité' },
  { href: '/cookies', label: 'Cookies' },
  { href: '/click-and-collect', label: 'Click & Collect' },
]

export default function LegalNav() {
  const pathname = usePathname()

  return (
    <nav aria-labelledby="legal-nav-title" className="flex flex-col gap-4 bg-blush p-6 text-small text-ink">
      <p id="legal-nav-title" className="text-label font-bold">
        Informations pratiques
      </p>
      <ul className="flex flex-col gap-3">
        {legalLinks.map((link) => {
          const current = pathname === link.href

          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={current ? 'page' : undefined}
                className={cx(
                  'underline-offset-4 hover:underline',
                  current && 'font-bold text-raspberry-dark',
                )}
              >
                {link.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
