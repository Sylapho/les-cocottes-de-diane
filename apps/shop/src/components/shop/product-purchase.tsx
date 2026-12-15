'use client'

import { useCart } from '@/components/cart/cart-provider'
import { Button } from '@/components/ui/button'
import { Feedback } from '@/components/ui/feedback'
import { QuantityControl } from '@/components/ui/quantity-control'
import type { ShopArticle } from '@/lib/api'
import { MAX_CART_QUANTITY } from '@/lib/cart'
import { isArticleAvailable } from '@/lib/catalogue'
import { shopRoutes } from '@/lib/site-nav'
import Link from 'next/link'
import { useState } from 'react'

type ProductPurchaseProps = {
  article: Pick<ShopArticle, 'id' | 'nom' | 'stock'>
}

export default function ProductPurchase({ article }: ProductPurchaseProps) {
  const { cart, changeQuantity } = useCart()
  const [quantity, setQuantity] = useState(1)
  const [addedQuantity, setAddedQuantity] = useState<number | null>(null)

  if (!isArticleAvailable(article)) {
    return (
      <Button disabled className="w-full sm:w-80">
        Indisponible
      </Button>
    )
  }

  // The cart caps each line; never offer more than what still fits.
  const remaining = Math.max(0, MAX_CART_QUANTITY - (cart[article.id] ?? 0))
  const selected = Math.min(quantity, Math.max(remaining, 1))

  function handleAdd() {
    changeQuantity(article.id, selected)
    setAddedQuantity(selected)
    setQuantity(1)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start gap-4">
        <QuantityControl
          value={selected}
          onDecrease={() => setQuantity(Math.max(1, selected - 1))}
          onIncrease={() => setQuantity(Math.min(remaining, selected + 1))}
          itemLabel={article.nom}
          decreaseDisabled={selected <= 1}
          increaseDisabled={selected >= remaining}
          className="shrink-0"
        />
        <Button
          onClick={handleAdd}
          disabled={remaining === 0}
          className="flex-1 sm:w-80 sm:flex-none"
        >
          Ajouter au panier
        </Button>
      </div>

      {addedQuantity !== null ? (
        <Feedback tone="success" live>
          <p>
            C’est ajouté : {addedQuantity} × {article.nom}.{' '}
            <Link
              href={shopRoutes.cart}
              className="font-bold underline underline-offset-4"
            >
              Voir mon panier
            </Link>
          </p>
        </Feedback>
      ) : null}
    </div>
  )
}
