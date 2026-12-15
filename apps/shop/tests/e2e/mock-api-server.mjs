import http from 'node:http'

const port = Number(process.env.PLAYWRIGHT_MOCK_API_PORT ?? 4010)

const terrinesCategory = {
  id: 1,
  name: 'Terrines',
  slug: 'terrines',
  description: null,
  sortOrder: 1,
  isActive: true,
}

const sausagesCategory = {
  id: 2,
  name: 'Saucisses',
  slug: 'saucisses',
  description: null,
  sortOrder: 2,
  isActive: true,
}

const articles = [
  {
    id: 1,
    nom: 'Terrine de volaille',
    categoryId: terrinesCategory.id,
    category: terrinesCategory,
    prixCents: 650,
    tvaBps: 550,
    stock: 4,
    online: true,
    imageUrl: null,
    description: 'Terrine artisanale pour un retrait local.',
    ingredients: 'Volaille, sel, poivre',
    allergenes: null,
  },
  {
    id: 2,
    nom: 'Saucisse de poulet',
    categoryId: sausagesCategory.id,
    category: sausagesCategory,
    prixCents: 480,
    tvaBps: 550,
    stock: 8,
    online: true,
    imageUrl: null,
    description: 'Preparation maison.',
    ingredients: 'Poulet',
    allergenes: null,
  },
]

const pickupPoints = [
  {
    label: 'Marche de Gaillon',
    schedule: 'Mardi matin, 8h-12h',
    allowedWeekdays: [2],
    value: 'Marche de Gaillon - Mardi matin, 8h-12h',
  },
]

function orderSummary(overrides) {
  return {
    trackingToken: 'track-preparing',
    reference: 'CMD-2026-0042',
    totalTtcCents: 1780,
    lieu: 'Marche de Gaillon - Mardi matin, 8h-12h',
    dateRetrait: '2026-07-21T00:00:00.000Z',
    statut: 'nouvelle',
    paiementStatut: 'confirme',
    createdAt: '2026-07-18T09:00:00.000Z',
    lignes: [
      { nom: 'Terrine de volaille', quantite: 2, prixUnitCents: 650, totalCents: 1300 },
      { nom: 'Saucisse de poulet', quantite: 1, prixUnitCents: 480, totalCents: 480 },
    ],
    ...overrides,
  }
}

// Order summaries keyed by Stripe session id and by tracking token.
const checkoutSessions = {
  cs_test_confirmed: orderSummary(),
  cs_test_pending: orderSummary({
    statut: 'paiement_en_attente',
    paiementStatut: 'en_attente',
  }),
}

const trackedOrders = {
  'track-preparing': orderSummary(),
  'track-ready': orderSummary({ trackingToken: 'track-ready', statut: 'preparee' }),
  'track-cancelled': orderSummary({
    trackingToken: 'track-cancelled',
    statut: 'annulee',
    paiementStatut: 'annule',
  }),
}

let lastCheckoutPayload = null

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Content-Type': 'application/json',
  })
  response.end(JSON.stringify(payload))
}

function sendText(response, statusCode, payload) {
  response.writeHead(statusCode, {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Content-Type': 'text/plain; charset=utf-8',
  })
  response.end(payload)
}

async function readJsonBody(request) {
  const chunks = []

  for await (const chunk of request) {
    chunks.push(chunk)
  }

  const rawBody = Buffer.concat(chunks).toString('utf8')

  return rawBody ? JSON.parse(rawBody) : null
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url ?? '/', `http://127.0.0.1:${port}`)

  if (request.method === 'OPTIONS') {
    sendText(response, 204, '')
    return
  }

  if (request.method === 'GET' && url.pathname === '/__mock/health') {
    sendJson(response, 200, { ok: true })
    return
  }

  if (request.method === 'POST' && url.pathname === '/__mock/reset') {
    lastCheckoutPayload = null
    sendJson(response, 200, { ok: true })
    return
  }

  if (request.method === 'GET' && url.pathname === '/__mock/last-checkout') {
    sendJson(response, 200, { payload: lastCheckoutPayload })
    return
  }

  if (request.method === 'GET' && url.pathname === '/api/boutique/articles') {
    sendJson(response, 200, articles)
    return
  }

  if (
    request.method === 'GET' &&
    url.pathname === '/api/commandes/pickup-points'
  ) {
    sendJson(response, 200, pickupPoints)
    return
  }

  if (request.method === 'POST' && url.pathname === '/api/commandes/checkout') {
    lastCheckoutPayload = await readJsonBody(request)
    sendJson(response, 201, {
      url: `http://127.0.0.1:${port}/stripe/checkout-session`,
    })
    return
  }

  const checkoutSessionMatch = url.pathname.match(
    /^\/api\/commandes\/checkout-session\/([^/]+)$/,
  )

  if (request.method === 'GET' && checkoutSessionMatch) {
    const summary = checkoutSessions[decodeURIComponent(checkoutSessionMatch[1])]
    sendJson(response, summary ? 200 : 404, summary ?? { message: 'Not found' })
    return
  }

  const trackingMatch = url.pathname.match(/^\/api\/commandes\/suivi\/([^/]+)$/)

  if (request.method === 'GET' && trackingMatch) {
    const summary = trackedOrders[decodeURIComponent(trackingMatch[1])]
    sendJson(response, summary ? 200 : 404, summary ?? { message: 'Not found' })
    return
  }

  if (request.method === 'GET' && url.pathname === '/stripe/checkout-session') {
    sendText(response, 200, 'Stripe checkout mock')
    return
  }

  sendJson(response, 404, { message: 'Not found' })
})

server.listen(port, '127.0.0.1')
