import { expect, test } from '@playwright/test'

const mockApiBaseUrl = `http://127.0.0.1:${
  process.env.PLAYWRIGHT_MOCK_API_PORT ?? 4010
}`

test.beforeEach(async ({ request }) => {
  await request.post(`${mockApiBaseUrl}/__mock/reset`)
})

test('product page shows the article details and adds the chosen quantity', async ({
  page,
}) => {
  await page.goto('/articles/1-terrine-de-volaille')

  await expect(
    page.getByRole('heading', { level: 1, name: 'Terrine de volaille' }),
  ).toBeVisible()
  await expect(
    page.getByRole('navigation', { name: "Fil d'Ariane" }).getByRole('link', { name: 'Boutique' }),
  ).toHaveAttribute('href', '/boutique')
  await expect(page.getByText('Disponible', { exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Ingrédients' })).toBeVisible()
  await expect(page.getByText('Volaille, sel, poivre')).toBeVisible()
  // Empty fields get no section.
  await expect(page.getByRole('heading', { name: 'Allergènes' })).toHaveCount(0)

  await page
    .getByRole('button', { name: 'Augmenter la quantité de Terrine de volaille' })
    .click()
  await page.getByRole('button', { name: 'Ajouter au panier' }).click()

  await expect(page.getByRole('status').filter({ hasText: 'C’est ajouté : 2 × Terrine de volaille' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Panier (2)' })).toBeVisible()

  await page.getByRole('link', { name: 'Voir mon panier' }).click()
  await expect(page).toHaveURL(/\/panier$/)
  await expect(
    page.getByRole('heading', { level: 1, name: 'Bientôt à votre table.' }),
  ).toBeVisible()
})

test('cart page updates quantities, totals and empties the cart', async ({ page }) => {
  await page.goto('/boutique')
  await page.getByRole('button', { name: 'Ajouter Terrine de volaille au panier' }).click()
  await expect(page.getByRole('button', { name: 'Panier (1)' })).toBeVisible()

  await page.goto('/panier')

  const lines = page.getByRole('list', { name: 'Produits du panier' })
  const summary = page.getByRole('region', { name: 'Votre récapitulatif' })

  await expect(lines.getByText('Terrine de volaille')).toBeVisible()
  await expect(summary.getByText(/^6,50\s€$/).first()).toBeVisible()

  await page
    .getByRole('button', { name: 'Augmenter la quantité de Terrine de volaille' })
    .click()
  await expect(summary.getByText(/^13,00\s€$/).first()).toBeVisible()
  await expect(page.getByRole('button', { name: 'Panier (2)' })).toBeVisible()

  await expect(page.getByRole('link', { name: 'Choisir mon retrait' })).toHaveAttribute(
    'href',
    '/checkout',
  )

  await page.getByRole('button', { name: 'Supprimer Terrine de volaille du panier' }).click()
  await expect(page.getByText('Votre panier est vide.')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Panier (0)' })).toBeVisible()
})
