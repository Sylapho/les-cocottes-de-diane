import { expect, test } from '@playwright/test'

test('shop renders catalog data from the real API and PostgreSQL', async ({
  page,
}) => {
  await page.goto('/boutique')

  await expect(
    page.getByRole('heading', { level: 1, name: /À chaque envie/ }),
  ).toBeVisible()

  const bocauxFilter = page
    .getByRole('group', { name: 'Filtrer par catégorie' })
    .getByRole('button', { name: 'Bocaux', exact: true })

  await expect(bocauxFilter).toBeVisible()

  await bocauxFilter.click()

  await expect(bocauxFilter).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByText(/^Bocaux · \d+ produits?$/)).toBeVisible()

  await expect(
    page.getByRole('link', {
      name: 'Terrine de poulet normande',
      exact: true,
    }),
  ).toBeVisible()
})
