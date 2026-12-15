'use client'

import { useCart } from '@/components/cart/cart-provider'
import { Button } from '@/components/ui/button'
import type { ShopArticle } from '@/lib/api'
import { getArticleCategory } from '@/lib/article-categories'
import { formatCurrency, MAX_CART_QUANTITY } from '@/lib/cart'
import { isArticleAvailable } from '@/lib/catalogue'
import { getImageUrl } from '@/lib/image-url'
import { getArticlePath } from '@/lib/seo'
import { Check, CookingPot, Plus } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

const ADDED_FEEDBACK_MS = 2000

type ProductCardProps = {
  article: ShopArticle
  onAdded?: (article: ShopArticle) => void
}

export default function ProductCard({ article, onAdded }: ProductCardProps) {
  const { cart, changeQuantity } = useCart()
  const [justAdded, setJustAdded] = useState(false)
  const timeoutRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current)
    }
  }, [])

  const href = getArticlePath(article)
  const imageUrl = getImageUrl(article.imageUrl)
  const available = isArticleAvailable(article)
  const quantity = cart[article.id] ?? 0

  function handleAdd() {
    changeQuantity(article.id, 1)
    onAdded?.(article)
    setJustAdded(true)

    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current)
    timeoutRef.current = window.setTimeout(() => setJustAdded(false), ADDED_FEEDBACK_MS)
  }

  return (
    <article className="flex h-full flex-col gap-3 lg:gap-4">
      {/* Duplicate of the title link, hidden from assistive tech and the tab order. */}
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className="group relative flex aspect-171/164 items-center justify-center overflow-hidden rounded-lg bg-sand lg:aspect-288/246"
      >
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt=""
            fill
            sizes="(min-width: 1024px) 288px, 50vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <CookingPot aria-hidden="true" className="size-10 text-ink lg:size-12" strokeWidth={1.25} />
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-2">
        <h3 className="text-body text-ink lg:font-serif lg:text-h3">
          <Link href={href} className="underline-offset-4 hover:underline">
            {article.nom}
          </Link>
        </h3>
        <p className="hidden text-small text-muted lg:block">
          {getArticleCategory(article.category).name}
        </p>

        <div className="mt-auto flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-4">
          <p className="text-price font-bold text-ink tabular-nums lg:w-22 lg:shrink-0">
            {formatCurrency(article.prixCents)}
          </p>

          {available ? (
            <Button
              onClick={handleAdd}
              disabled={quantity >= MAX_CART_QUANTITY}
              className="w-full lg:flex-1"
            >
              {justAdded ? (
                <>
                  <Check aria-hidden="true" className="size-4" />
                  Ajouté<span className="sr-only"> : {article.nom}</span>
                </>
              ) : (
                <>
                  Ajouter<span className="sr-only"> {article.nom} au panier</span>
                  <Plus aria-hidden="true" className="size-4" />
                </>
              )}
            </Button>
          ) : (
            <Button disabled className="w-full lg:flex-1">
              Indisponible<span className="sr-only"> : {article.nom}</span>
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}
