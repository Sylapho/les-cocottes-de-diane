import assert from 'node:assert/strict'
import test from 'node:test'
import type { ShopArticle } from './api'
import {
  filterCatalogue,
  getCatalogueCategories,
  isArticleAvailable,
} from './catalogue'

const terrines = { id: 1, name: 'Terrines', slug: 'terrines', sortOrder: 1, isActive: true }
const bocaux = { id: 2, name: 'Bocaux', slug: 'bocaux', sortOrder: 2, isActive: true }

function article(overrides: Partial<ShopArticle> & Pick<ShopArticle, 'id' | 'nom'>): ShopArticle {
  return {
    prixCents: 500,
    tvaBps: 550,
    stock: 3,
    online: true,
    ...overrides,
  }
}

const articles: ShopArticle[] = [
  article({ id: 1, nom: 'Terrine de volaille', prixCents: 650, category: terrines, ingredients: 'Volaille, sel' }),
  article({ id: 2, nom: 'Rillettes', prixCents: 450, category: bocaux, allergenes: 'Moutarde' }),
  article({ id: 3, nom: 'Pâté', prixCents: 450, category: null }),
]

test('getCatalogueCategories returns each category once, in configured order', () => {
  assert.deepEqual(
    getCatalogueCategories(articles).map((category) => category.slug),
    ['terrines', 'bocaux', 'autres'],
  )
})

test('filterCatalogue sorts by price then name', () => {
  assert.deepEqual(
    filterCatalogue(articles, {}).map((item) => item.id),
    [3, 2, 1],
  )
})

test('filterCatalogue filters by category slug', () => {
  assert.deepEqual(
    filterCatalogue(articles, { category: 'bocaux' }).map((item) => item.id),
    [2],
  )
  assert.deepEqual(
    filterCatalogue(articles, { category: 'autres' }).map((item) => item.id),
    [3],
  )
})

test('filterCatalogue searches name, ingredients and allergens, ignoring case', () => {
  assert.deepEqual(filterCatalogue(articles, { search: 'VOLAILLE' }).map((item) => item.id), [1])
  assert.deepEqual(filterCatalogue(articles, { search: 'moutarde' }).map((item) => item.id), [2])
  assert.deepEqual(filterCatalogue(articles, { search: '  ' }).length, 3)
  assert.deepEqual(filterCatalogue(articles, { search: 'introuvable' }), [])
})

test('isArticleAvailable requires a positive stock', () => {
  assert.equal(isArticleAvailable({ stock: 1 }), true)
  assert.equal(isArticleAvailable({ stock: 0 }), false)
})
