import { expect, test } from '@playwright/test'

test('success page shows a confirmed order with pickup and recap', async ({ page }) => {
  await page.goto('/success?session_id=cs_test_confirmed')

  await expect(page.getByRole('heading', { level: 1, name: /Merci pour/ })).toBeVisible()
  await expect(page.getByRole('main').getByText('Paiement confirmé', { exact: true })).toBeVisible()
  await expect(page.getByRole('main').getByText('Référence : CMD-2026-0042')).toBeVisible()

  const pickup = page.getByRole('region', { name: 'Votre retrait' })
  await expect(pickup.getByText('Marche de Gaillon - Mardi matin, 8h-12h')).toBeVisible()
  await expect(pickup.getByText(/mardi 21 juillet 2026/)).toBeVisible()

  const recap = page.getByRole('region', { name: 'Récapitulatif' })
  await expect(recap.getByText('2 × Terrine de volaille')).toBeVisible()
  await expect(recap.getByText(/Total payé/)).toBeVisible()

  await expect(
    page.getByRole('region', { name: 'Et maintenant ?' }).getByRole('link', { name: 'Suivre ma commande' }),
  ).toHaveAttribute(
    'href',
    '/suivi?token=track-preparing',
  )
})

test('success page does not claim payment before it is confirmed', async ({ page }) => {
  await page.goto('/success?session_id=cs_test_pending')

  await expect(
    page.getByRole('heading', { level: 1, name: 'Commande bien reçue.' }),
  ).toBeVisible()
  await expect(page.getByRole('main').getByText('Paiement en cours', { exact: true })).toBeVisible()
  await expect(page.getByRole('main').getByText(/Total payé/)).toHaveCount(0)
})

test('success page explains an unknown session', async ({ page }) => {
  await page.goto('/success?session_id=cs_test_unknown')

  await expect(
    page.getByRole('heading', { level: 1, name: 'Impossible de retrouver cette commande' }),
  ).toBeVisible()
  await expect(page.getByRole('link', { name: 'Retour au paiement' })).toHaveAttribute(
    'href',
    '/checkout',
  )
})

test('tracking page shows the order progress', async ({ page }) => {
  await page.goto('/suivi?token=track-ready')

  await expect(page.getByRole('heading', { level: 1, name: /On s’occupe/ })).toBeVisible()
  await expect(
    page.getByRole('heading', { name: 'Votre commande est prête au retrait.' }),
  ).toBeVisible()

  const steps = page.getByRole('region', { name: 'Votre commande est prête au retrait.' }).getByRole('listitem')
  await expect(steps).toHaveCount(3)
  await expect(steps.nth(1)).toHaveAttribute('aria-current', 'step')

  await expect(page.getByRole('main').getByText(/Total TTC : 17,80\s€/)).toBeVisible()
  await expect(page.getByRole('link', { name: 'Actualiser le suivi' })).toHaveAttribute(
    'href',
    '/suivi?token=track-ready',
  )
})

test('tracking page shows a cancelled order without progress steps', async ({ page }) => {
  await page.goto('/suivi?token=track-cancelled')

  await expect(page.getByRole('heading', { level: 1, name: 'Commande annulée.' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Cette commande est annulée.' })).toBeVisible()
  await expect(
    page.getByRole('region', { name: 'Cette commande est annulée.' }).getByRole('listitem'),
  ).toHaveCount(0)
})

test('tracking page explains a missing or invalid link', async ({ page }) => {
  await page.goto('/suivi')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Aucune commande à afficher' }),
  ).toBeVisible()

  await page.goto('/suivi?token=unknown')
  await expect(page.getByRole('heading', { level: 1, name: 'Lien de suivi invalide' })).toBeVisible()
})

test('cancel page offers to resume the payment', async ({ page }) => {
  await page.goto('/cancel')

  await expect(
    page.getByRole('heading', { level: 1, name: 'Votre commande n’est pas finalisée.' }),
  ).toBeVisible()
  await expect(page.getByRole('link', { name: 'Reprendre le paiement' })).toHaveAttribute(
    'href',
    '/checkout',
  )
})
