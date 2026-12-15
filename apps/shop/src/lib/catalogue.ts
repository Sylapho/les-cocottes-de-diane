import type { ShopArticle } from '@/lib/api'
import {
  getArticleCategory,
  type ArticleCategory,
  type CategoryFilter,
} from '@/lib/article-categories'

export function compareArticlesByPrice(first: ShopArticle, second: ShopArticle) {
  const priceDifference = first.prixCents - second.prixCents

  if (priceDifference !== 0) return priceDifference

  const nameDifference = first.nom.localeCompare(second.nom, 'fr', {
    sensitivity: 'base',
  })

  if (nameDifference !== 0) return nameDifference

  return first.id - second.id
}

/** Categories present in the catalogue, in their configured order. */
export function getCatalogueCategories(articles: ShopArticle[]): ArticleCategory[] {
  const categoriesBySlug = new Map(
    articles.map((article) => {
      const category = getArticleCategory(article.category)

      return [category.slug, category] as const
    }),
  )

  return Array.from(categoriesBySlug.values()).sort((first, second) => {
    const orderDifference = first.sortOrder - second.sortOrder

    if (orderDifference !== 0) return orderDifference

    return first.name.localeCompare(second.name, 'fr', { sensitivity: 'base' })
  })
}

export function filterCatalogue(
  articles: ShopArticle[],
  { search = '', category = 'ALL' }: { search?: string; category?: CategoryFilter },
) {
  const searchValue = search.trim().toLocaleLowerCase('fr')

  return articles
    .filter((article) => {
      const matchesSearch = searchValue
        ? [article.nom, article.description, article.ingredients, article.allergenes]
            .filter(Boolean)
            .join(' ')
            .toLocaleLowerCase('fr')
            .includes(searchValue)
        : true

      const matchesCategory =
        category === 'ALL' || getArticleCategory(article.category).slug === category

      return matchesSearch && matchesCategory
    })
    .sort(compareArticlesByPrice)
}

export function isArticleAvailable(article: Pick<ShopArticle, 'stock'>) {
  return article.stock > 0
}
