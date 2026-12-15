'use client'

import { ButtonLink } from '@/components/ui/button'
import { Feedback } from '@/components/ui/feedback'
import type { ShopArticle } from '@/lib/api'
import { buildCartLines, formatCurrency } from '@/lib/cart'
import { shopRoutes } from '@/lib/site-nav'
import { useSyncExternalStore } from 'react'
import CartLine from './cart-line'
import { useCart } from './cart-provider'

const subscribeNoop = () => () => {}

// The cart lives in localStorage: render nothing cart-specific until hydrated,
// so the server-rendered empty cart never flashes for returning customers.
function useIsHydrated() {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  )
}

export default function CartPageClient({ articles }: { articles: ShopArticle[] }) {
  const hydrated = useIsHydrated()
  const { cart, changeQuantity, removeItem } = useCart()

  if (!hydrated) {
    return (
      <p role="status" className="text-body text-muted">
        Chargement de votre panier…
      </p>
    )
  }

  // Stored items may no longer exist in the catalogue (archived articles).
  const lines = buildCartLines(cart, articles)
  const total = lines.reduce((sum, line) => sum + line.totalCents, 0)

  if (lines.length === 0) {
    return (
      <div className="flex max-w-180 flex-col gap-6">
        <Feedback>Votre panier est vide.</Feedback>
        <ButtonLink href={shopRoutes.catalogue} className="w-full sm:w-70">
          Découvrir la boutique
        </ButtonLink>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-16">
      <div className="flex min-w-0 flex-1 flex-col gap-6 lg:max-w-180">
        <ul aria-label="Produits du panier" className="flex flex-col">
          {lines.map((line) => (
            <li key={line.article.id} className="border-b border-line py-6 first:pt-0">
              <CartLine
                layout="responsive"
                article={line.article}
                quantity={line.quantite}
                totalCents={line.totalCents}
                onDecrease={() => changeQuantity(line.article.id, -1)}
                onIncrease={() => changeQuantity(line.article.id, 1)}
                onRemove={() => removeItem(line.article.id)}
              />
            </li>
          ))}
        </ul>
        <p className="text-small text-muted">
          Produits frais ou périssables : prévoyez un transport rapide après le retrait.
        </p>
        <ButtonLink
          href={shopRoutes.catalogue}
          appearance="secondary"
          className="w-full sm:w-70"
        >
          Continuer mes achats
        </ButtonLink>
      </div>

      <section
        aria-labelledby="cart-summary-title"
        className="flex flex-col gap-6 rounded-lg border border-line bg-paper p-6 lg:w-108 lg:shrink-0"
      >
        <h2 id="cart-summary-title" className="font-serif text-h3 text-ink">
          Votre récapitulatif
        </h2>
        <dl className="flex flex-col gap-6 text-ink">
          <div className="flex items-baseline justify-between gap-4 text-body">
            <dt>Sous-total</dt>
            <dd className="tabular-nums">{formatCurrency(total)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 border-t border-line pt-6 font-bold">
            <dt className="text-label">Total TTC</dt>
            <dd className="text-price tabular-nums">{formatCurrency(total)}</dd>
          </div>
        </dl>
        <p className="text-small text-muted">
          Retrait uniquement. Le lieu et la date sont choisis avant le paiement.
        </p>
        <ButtonLink href={shopRoutes.checkout} fullWidth>
          Choisir mon retrait
        </ButtonLink>
      </section>
    </div>
  )
}
