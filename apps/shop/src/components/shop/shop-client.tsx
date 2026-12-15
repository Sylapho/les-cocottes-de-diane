'use client'

import { CategoryChip } from '@/components/ui/category-chip'
import { Feedback } from '@/components/ui/feedback'
import { Field } from '@/components/ui/field'
import type { ShopArticle } from '@/lib/api'
import type { CategoryFilter } from '@/lib/article-categories'
import { filterCatalogue, getCatalogueCategories } from '@/lib/catalogue'
import { useMemo, useState } from 'react'
import ProductCard from './product-card'

const PREVIEW_LIMIT = 4

type ShopClientProps = {
  articles: ShopArticle[]
  /** `preview` shows the category filter and the first products only (home page). */
  variant?: 'full' | 'preview'
}

export default function ShopClient({ articles, variant = 'full' }: ShopClientProps) {
  const [category, setCategory] = useState<CategoryFilter>('ALL')
  const [search, setSearch] = useState('')
  const [announcement, setAnnouncement] = useState('')
  const isFull = variant === 'full'

  const categories = useMemo(() => getCatalogueCategories(articles), [articles])
  const filteredArticles = useMemo(
    () => filterCatalogue(articles, { category, search: isFull ? search : '' }),
    [articles, category, search, isFull],
  )
  const visibleArticles = isFull
    ? filteredArticles
    : filteredArticles.slice(0, PREVIEW_LIMIT)
  const selectedCategoryName =
    category === 'ALL'
      ? 'Toutes les catégories'
      : (categories.find((item) => item.slug === category)?.name ?? '')
  const productCount = filteredArticles.length

  return (
    <div className="flex flex-col gap-8">
      {isFull ? (
        <Field
          label="Rechercher un produit"
          type="search"
          placeholder="Nom, ingrédient, allergène…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="w-full max-w-150"
        />
      ) : null}

      {categories.length > 0 ? (
        <div
          role="group"
          aria-label="Filtrer par catégorie"
          className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:flex-wrap lg:px-0"
        >
          <CategoryChip selected={category === 'ALL'} onClick={() => setCategory('ALL')}>
            Toutes
          </CategoryChip>
          {categories.map((item) => (
            <CategoryChip
              key={item.slug}
              selected={category === item.slug}
              onClick={() => setCategory(item.slug)}
            >
              {item.name}
            </CategoryChip>
          ))}
        </div>
      ) : null}

      {isFull ? (
        <p className="text-label font-bold text-ink">
          {selectedCategoryName}
          <span className="font-normal text-muted">
            {' '}
            · {productCount} produit{productCount > 1 ? 's' : ''}
          </span>
        </p>
      ) : null}

      {articles.length === 0 ? (
        <Feedback>Aucun produit n’est disponible pour le moment.</Feedback>
      ) : visibleArticles.length === 0 ? (
        <Feedback>Aucun produit ne correspond à votre recherche.</Feedback>
      ) : (
        <ul className="grid grid-cols-2 gap-x-2 gap-y-8 lg:grid-cols-4 lg:gap-x-8">
          {visibleArticles.map((article) => (
            <li key={article.id}>
              <ProductCard
                article={article}
                onAdded={(added) => setAnnouncement(`${added.nom} ajouté à votre panier.`)}
              />
            </li>
          ))}
        </ul>
      )}

      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  )
}
