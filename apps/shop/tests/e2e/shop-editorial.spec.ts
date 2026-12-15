import { expect, test } from '@playwright/test'

test('pickup page explains the steps and lists the pickup points', async ({ page }) => {
  await page.goto('/click-and-collect')

  await expect(page.getByRole('heading', { level: 1, name: /Votre panier/ })).toBeVisible()
  await expect(page.getByRole('heading', { level: 2, name: '3. Payez en ligne' })).toBeVisible()

  const points = page.getByRole('region', { name: 'Points de retrait' })
  await expect(points.getByText('Marche de Gaillon')).toBeVisible()
  await expect(points.getByText('Mardi matin, 8h-12h')).toBeVisible()

  await expect(
    page.getByRole('main').getByRole('link', { name: 'contact@lescocottesdediane.fr' }),
  ).toHaveAttribute('href', 'mailto:contact@lescocottesdediane.fr')
  await expect(page.getByText('[EMAIL CONTACT]')).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Découvrir les produits' })).toHaveAttribute(
    'href',
    '/boutique',
  )
})

test('legal pages share the reading layout and mark the current page', async ({ page }) => {
  await page.goto('/mentions-legales')

  await expect(page.getByRole('heading', { level: 1, name: 'Mentions légales' })).toBeVisible()
  await expect(page.getByRole('heading', { level: 2, name: 'Éditeur du site' })).toBeVisible()

  const legalNav = page.getByRole('navigation', { name: 'Informations pratiques' })
  await expect(legalNav.getByRole('link', { name: 'Mentions légales' })).toHaveAttribute(
    'aria-current',
    'page',
  )

  await legalNav.getByRole('link', { name: 'CGV' }).click()
  await expect(page).toHaveURL(/\/cgv$/)
  await expect(legalNav.getByRole('link', { name: 'CGV' })).toHaveAttribute('aria-current', 'page')
})
