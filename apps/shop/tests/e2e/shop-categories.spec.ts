import { expect, test, type Page } from '@playwright/test'

const mockApiBaseUrl = `http://127.0.0.1:${
  process.env.PLAYWRIGHT_MOCK_API_PORT ?? 4010
}`

function chip(page: Page, name: string) {
  return page
    .getByRole('group', { name: 'Filtrer par catégorie' })
    .getByRole('button', { name, exact: true })
}

function product(page: Page, name: string) {
  return page.getByRole('link', { name, exact: true })
}

test.beforeEach(async ({ request }) => {
  await request.post(`${mockApiBaseUrl}/__mock/reset`)
})

test.describe('catalogue page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/boutique')
    await expect(page.getByRole('heading', { level: 1, name: /À chaque envie/ })).toBeVisible()
  })

  test('shows every product by default', async ({ page }) => {
    await expect(chip(page, 'Toutes')).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByText('Toutes les catégories')).toBeVisible()
    await expect(product(page, 'Terrine de volaille')).toBeVisible()
    await expect(product(page, 'Saucisse de poulet')).toBeVisible()
  })

  test('filters products by category and returns to all categories', async ({ page }) => {
    await chip(page, 'Terrines').click()

    await expect(chip(page, 'Terrines')).toHaveAttribute('aria-pressed', 'true')
    await expect(chip(page, 'Toutes')).toHaveAttribute('aria-pressed', 'false')
    await expect(product(page, 'Terrine de volaille')).toBeVisible()
    await expect(product(page, 'Saucisse de poulet')).toHaveCount(0)

    await chip(page, 'Saucisses').click()

    await expect(product(page, 'Saucisse de poulet')).toBeVisible()
    await expect(product(page, 'Terrine de volaille')).toHaveCount(0)

    await chip(page, 'Toutes').click()

    await expect(product(page, 'Terrine de volaille')).toBeVisible()
    await expect(product(page, 'Saucisse de poulet')).toBeVisible()
  })

  test('category filters work with the keyboard', async ({ page }) => {
    await chip(page, 'Saucisses').focus()
    await page.keyboard.press('Enter')

    await expect(chip(page, 'Saucisses')).toHaveAttribute('aria-pressed', 'true')
    await expect(product(page, 'Terrine de volaille')).toHaveCount(0)

    await chip(page, 'Toutes').focus()
    await page.keyboard.press('Space')

    await expect(chip(page, 'Toutes')).toHaveAttribute('aria-pressed', 'true')
    await expect(product(page, 'Terrine de volaille')).toBeVisible()
  })

  test('search matches ingredients and shows an empty state', async ({ page }) => {
    const search = page.getByLabel('Rechercher un produit')

    await search.fill('volaille')
    await expect(product(page, 'Terrine de volaille')).toBeVisible()
    await expect(product(page, 'Saucisse de poulet')).toHaveCount(0)

    await search.fill('introuvable')
    await expect(page.getByText('Aucun produit ne correspond à votre recherche.')).toBeVisible()
  })

  test('adding a product updates the header cart', async ({ page }) => {
    await page
      .getByRole('button', { name: 'Ajouter Terrine de volaille au panier' })
      .click()

    await expect(page.getByRole('button', { name: /Ajouté : Terrine de volaille/ })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Panier (1)' })).toBeVisible()
  })
})

test('home page previews the catalogue and links to the full shop', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { level: 1, name: /Le goût des/ })).toBeVisible()
  await expect(product(page, 'Terrine de volaille')).toBeVisible()

  await chip(page, 'Saucisses').click()
  await expect(product(page, 'Terrine de volaille')).toHaveCount(0)
  await expect(product(page, 'Saucisse de poulet')).toBeVisible()

  await page.getByRole('link', { name: 'Toute la boutique' }).click()
  await expect(page).toHaveURL(/\/boutique$/)
})
