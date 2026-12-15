import { expect, test } from '@playwright/test'

const mockApiBaseUrl = `http://127.0.0.1:${process.env.PLAYWRIGHT_MOCK_API_PORT ?? 4010}`

test.beforeEach(async ({ request }) => {
  await request.post(`${mockApiBaseUrl}/__mock/reset`)
})

test('checkout displays an empty cart state', async ({ page }) => {
  await page.goto('/checkout')

  await expect(
    page.getByRole('heading', { name: 'Votre panier est vide' }),
  ).toBeVisible()
  await expect(page.getByRole('link', { name: 'Voir les produits' })).toHaveAttribute(
    'href',
    '/boutique',
  )
})

test('checkout removes tomorrow at 14:00 Paris and selects the next valid date', async ({
  page,
}) => {
  // Start a full minute before 13:59 Paris so slow hydration cannot skip it.
  await page.clock.install({
    time: new Date('2026-07-20T11:58:00.000Z'),
  })
  await page.addInitScript(() => {
    window.localStorage.setItem('localco-shop-cart', JSON.stringify({ 1: 1 }))
  })

  await page.goto('/checkout')

  // The stored cart is only read on the client: once it shows, the checkout
  // has hydrated and scheduled its minute-boundary availability refresh.
  await expect(page.getByText('Terrine de volaille')).toBeVisible()

  // Cross the next minute boundary (11:59 UTC, 13:59 Paris) so the checkout
  // switches from the server time to the browser clock.
  const now = await page.evaluate(() => Date.now())
  await page.clock.fastForward(60_000 - (now % 60_000) + 100)

  await page.locator('#dateRetrait').selectOption('2026-07-21')
  await expect(page.locator('#dateRetrait')).toHaveValue('2026-07-21')

  await page.clock.fastForward(60_000)

  await expect(
    page.getByText(
      'Il est désormais trop tard pour commander pour demain. La première date compatible suivante a été sélectionnée.',
    ),
  ).toBeVisible()
  await expect(page.locator('#dateRetrait')).toHaveValue('2026-07-28')
  await expect(
    page.locator('#dateRetrait option[value="2026-07-21"]'),
  ).toHaveCount(0)
})

test('shop user can add a product and create a checkout session', async ({
  page,
  request,
}) => {
  await page.goto('/boutique')

  await expect(
    page.getByRole('heading', { level: 1, name: /À chaque envie/ }),
  ).toBeVisible()

  await page.getByRole('button', { name: 'Terrines', exact: true }).click()

  await expect(
    page.getByRole('link', { name: 'Terrine de volaille', exact: true }),
  ).toBeVisible()

  await page
    .locator('article')
    .filter({ hasText: 'Terrine de volaille' })
    .getByRole('button', { name: 'Ajouter' })
    .click()

  await expect(page.getByRole('button', { name: 'Panier (1)' })).toBeVisible()
  await page.getByRole('button', { name: 'Panier (1)' }).click()
  await expect(
    page.getByRole('heading', { name: 'Votre panier' }),
  ).toBeVisible()

  await page.getByRole('link', { name: 'Choisir mon retrait' }).click()

  await expect(
    page.getByRole('heading', { level: 1, name: /Votre commande/ }),
  ).toBeVisible()
  await expect(page.getByText('Terrine de volaille')).toBeVisible()

  await page.locator('#nom').fill('Marie Dupont')
  await page.locator('#email').fill('marie@example.fr')
  await page.locator('#tel').fill('0612345678')

  await page.locator('button[form="checkout-form"]').click()
  await page.waitForURL(`${mockApiBaseUrl}/stripe/checkout-session`)
  await expect(page.getByText('Stripe checkout mock')).toBeVisible()

  const checkoutResponse = await request.get(
    `${mockApiBaseUrl}/__mock/last-checkout`,
  )
  const checkout = (await checkoutResponse.json()) as {
    payload: {
      nom: string
      email: string
      tel: string
      lieu: string
      dateRetrait: string
      lignes: { articleId: number; quantite: number }[]
    }
  }

  expect(checkout.payload).toMatchObject({
    nom: 'Marie Dupont',
    email: 'marie@example.fr',
    tel: '0612345678',
    lieu: 'Marche de Gaillon - Mardi matin, 8h-12h',
    lignes: [{ articleId: 1, quantite: 1 }],
  })
  expect(checkout.payload.dateRetrait).toMatch(/^\d{4}-\d{2}-\d{2}$/)
})

test('checkout shows stock errors returned by the API', async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem('localco-shop-cart', JSON.stringify({ 1: 5 }))
  })
  await page.route('**/api/commandes/checkout', (route) =>
    route.fulfill({
      status: 409,
      contentType: 'application/json',
      body: JSON.stringify({
        statusCode: 409,
        message: {
          message: 'Stock insuffisant',
          insufficientStock: [{ nom: 'Terrine de volaille', requested: 5, sellableStock: 4 }],
        },
      }),
    }),
  )

  await page.goto('/checkout')
  await expect(page.getByText('5 × Terrine de volaille')).toBeVisible()

  await page.locator('#nom').fill('Marie Dupont')
  await page.locator('#email').fill('marie@example.fr')
  await page.getByRole('button', { name: 'Payer et confirmer mon retrait' }).click()

  const alert = page.getByRole('alert')
  await expect(alert.getByText('Stock insuffisant')).toBeVisible()
  await expect(
    alert.getByText('Terrine de volaille : 5 demandés, 4 disponibles'),
  ).toBeVisible()
  await expect(alert.getByRole('link', { name: 'Ajuster mon panier' })).toHaveAttribute(
    'href',
    '/boutique',
  )
})

test('cart is kept after a cancelled payment and cleared once the order is confirmed', async ({
  page,
}) => {
  await page.goto('/boutique')
  await page.getByRole('button', { name: 'Ajouter Terrine de volaille au panier' }).click()
  await expect(page.getByRole('button', { name: 'Panier (1)' })).toBeVisible()

  await page.goto('/checkout')
  await page.locator('#nom').fill('Marie Dupont')
  await page.locator('#email').fill('marie@example.fr')
  await page.getByRole('button', { name: 'Payer et confirmer mon retrait' }).click()
  await page.waitForURL(`${mockApiBaseUrl}/stripe/checkout-session`)

  // Stripe sends the customer to /cancel when they abandon the payment.
  await page.goto('/panier')
  await expect(
    page.getByRole('list', { name: 'Produits du panier' }).getByText('Terrine de volaille'),
  ).toBeVisible()

  await page.goto('/success?session_id=cs_test_confirmed')
  await expect(page.getByRole('heading', { level: 1, name: /Merci pour/ })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Panier (0)' })).toBeVisible()
  expect(await page.evaluate(() => window.localStorage.getItem('localco-shop-cart'))).toBeNull()
})

test('an unknown confirmation link does not clear the cart', async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem('localco-shop-cart', JSON.stringify({ 1: 1 }))
  })

  await page.goto('/success?session_id=cs_test_unknown')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Impossible de retrouver cette commande' }),
  ).toBeVisible()
  await expect(page.getByRole('button', { name: 'Panier (1)' })).toBeVisible()
})
