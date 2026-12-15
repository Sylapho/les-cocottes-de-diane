'use client'

import { useCart } from '@/components/cart/cart-provider'
import SectionIntro from '@/components/layout/section-intro'
import { Button, ButtonLink } from '@/components/ui/button'
import { Feedback } from '@/components/ui/feedback'
import { Field } from '@/components/ui/field'
import { Select } from '@/components/ui/select'
import type { CreateCommandePayload, PickupPoint, ShopArticle } from '@/lib/api'
import { getCheckoutAnalyticsIdentifiers } from '@/lib/analytics'
import { buildCartLines, formatCurrency } from '@/lib/cart'
import { cx } from '@/lib/cx'
import {
  findPickupPoint,
  formatPickupDateLabel,
  formatPickupPoint,
  getAllowedPickupWeekdays,
  getNextPickupDates,
  isNextDayOrderingAllowed,
  isOrderDateAllowed,
} from '@/lib/pickup-points'
import { shopRoutes } from '@/lib/site-nav'
import { useIsHydrated } from '@/lib/use-is-hydrated'
import Link from 'next/link'
import type * as React from 'react'
import { useEffect, useMemo, useState } from 'react'

type CheckoutClientProps = {
  articles: ShopArticle[]
  apiUrl: string
  initialNow: string
  pickupPoints: PickupPoint[]
}

type CheckoutError = {
  title: string
  message: string
  details?: string[]
  actionHref?: string
  actionLabel?: string
}

type StockIssue = {
  nom?: string
  requested?: number
  sellableStock?: number
}

type ApiErrorPayload = {
  statusCode?: number
  message?:
    | string
    | string[]
    | {
        message?: string
        insufficientStock?: StockIssue[]
      }
  error?: string
  insufficientStock?: StockIssue[]
}

const inlineLinkClassName = 'font-bold text-ink underline underline-offset-4'

export default function CheckoutClient({
  articles,
  apiUrl,
  initialNow,
  pickupPoints,
}: CheckoutClientProps) {
  const firstPickupPoint = pickupPoints[0]
  const [availabilityNow, setAvailabilityNow] = useState(
    () => new Date(initialNow),
  )
  // The cart lives in localStorage: wait for hydration before rendering it.
  const cartReady = useIsHydrated()
  const { cart } = useCart()

  const [nom, setNom] = useState('')
  const [email, setEmail] = useState('')
  const [tel, setTel] = useState('')

  const [lieu, setLieu] = useState(
    firstPickupPoint ? formatPickupPoint(firstPickupPoint) : '',
  )
  const [dateRetrait, setDateRetrait] = useState(
    firstPickupPoint
      ? (getNextPickupDates(firstPickupPoint, 1, availabilityNow)[0] ?? '')
      : '',
  )

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<CheckoutError | null>(null)

  const lines = useMemo(() => buildCartLines(cart, articles), [cart, articles])
  const total = lines.reduce((sum, line) => sum + line.totalCents, 0)

  const selectedPickupPoint =
    findPickupPoint(pickupPoints, lieu) ?? firstPickupPoint

  const pickupDateOptions = useMemo(
    () =>
      selectedPickupPoint
        ? getNextPickupDates(selectedPickupPoint, 8, availabilityNow)
        : [],
    [availabilityNow, selectedPickupPoint],
  )

  const selectedDateRetrait = pickupDateOptions.includes(dateRetrait)
    ? dateRetrait
    : (pickupDateOptions[0] ?? '')

  const nextDayOrderingAllowed = isNextDayOrderingAllowed(availabilityNow)

  useEffect(() => {
    let timeoutId: number

    const refreshAvailability = () => {
      const current = new Date()
      setAvailabilityNow(current)
      timeoutId = window.setTimeout(
        refreshAvailability,
        60_000 - (current.getTime() % 60_000) + 50,
      )
    }

    const current = new Date()
    timeoutId = window.setTimeout(
      refreshAvailability,
      60_000 - (current.getTime() % 60_000) + 50,
    )

    return () => window.clearTimeout(timeoutId)
  }, [])

  function handlePickupPointChange(value: string) {
    const nextPickupPoint = findPickupPoint(pickupPoints, value)

    setLieu(value)
    setDateRetrait(
      nextPickupPoint
        ? (getNextPickupDates(nextPickupPoint, 1, availabilityNow)[0] ?? '')
        : '',
    )
  }

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (lines.length === 0) {
      setError({
        title: 'Panier vide',
        message: 'Ajoutez au moins un produit avant de passer au paiement.',
        actionHref: '/boutique',
        actionLabel: 'Voir les produits',
      })
      return
    }

    if (!selectedPickupPoint) {
      setError({
        title: 'Point de retrait indisponible',
        message:
          'Aucun point de retrait ne peut être proposé pour le moment. Réessayez plus tard.',
      })
      return
    }

    const submissionNow = new Date()
    const currentPickupDateOptions = getNextPickupDates(
      selectedPickupPoint,
      8,
      submissionNow,
    )

    if (!currentPickupDateOptions.includes(dateRetrait)) {
      setAvailabilityNow(submissionNow)
      setDateRetrait(currentPickupDateOptions[0] ?? '')
      setError({
        title: 'Date de retrait à modifier',
        message: isOrderDateAllowed(dateRetrait, submissionNow)
          ? 'La date choisie ne correspond plus au lieu de retrait sélectionné.'
          : 'Il est désormais trop tard pour commander pour demain. Veuillez choisir une autre date.',
      })
      return
    }

    setLoading(true)

    try {
      const analyticsIdentifiers = getCheckoutAnalyticsIdentifiers()
      const payload: CreateCommandePayload = {
        nom,
        email,
        tel: tel || undefined,
        lieu: formatPickupPoint(selectedPickupPoint),
        dateRetrait: selectedDateRetrait,
        analyticsVisitorId: analyticsIdentifiers?.visitorId,
        analyticsSessionId: analyticsIdentifiers?.sessionId,
        lignes: lines.map((line) => ({
          articleId: line.article.id,
          quantite: line.quantite,
        })),
      }

      const response = await fetch(`${apiUrl}/commandes/checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        setError(await readCheckoutError(response))
        return
      }

      const checkout = (await response.json()) as {
        url: string
      }

      if (!checkout.url) {
        setError({
          title: 'Paiement indisponible',
          message:
            'Le paiement ne peut pas être préparé pour le moment. Réessayez dans quelques minutes.',
        })
        return
      }

      // Keep the cart until the payment succeeds: it is cleared on /success,
      // so a cancelled Stripe payment brings the customer back to their cart.
      window.location.assign(checkout.url)
    } catch (err) {
      setError(getNetworkCheckoutError(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-360 flex-1 flex-col gap-8 px-5 py-10 lg:p-20">
      <SectionIntro
        level="h1"
        eyebrow="Panier / Retrait / Paiement"
        title={
          <>
            Votre commande,
            <br />
            tout simplement.
          </>
        }
        description="Choisissez votre retrait puis renseignez vos coordonnées."
      />

      {!cartReady ? (
        <p role="status" className="text-body text-muted">
          Chargement du panier…
        </p>
      ) : lines.length === 0 ? (
        <section
          aria-labelledby="checkout-empty-title"
          className="flex max-w-180 flex-col gap-6"
        >
          <h2 id="checkout-empty-title" className="font-serif text-h3 text-ink">
            Votre panier est vide
          </h2>
          <p className="text-body text-muted">
            Ajoutez au moins un produit avant de passer au paiement.
          </p>
          <ButtonLink href={shopRoutes.catalogue} className="w-full sm:w-70">
            Voir les produits
          </ButtonLink>
        </section>
      ) : (
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-16">
          <form
            id="checkout-form"
            onSubmit={handleSubmit}
            className="flex min-w-0 flex-1 flex-col gap-8 lg:max-w-180"
          >
            <section aria-labelledby="checkout-step-pickup" className="flex flex-col gap-8">
              <StepHeading id="checkout-step-pickup" step="01">
                Votre retrait
              </StepHeading>
              <p className="text-body text-muted">
                Seuls les points et les dates disponibles sont proposés.
              </p>

              {pickupPoints.length > 0 ? (
                <Select
                  id="lieu"
                  label="Point de retrait"
                  value={lieu}
                  onChange={(event) => handlePickupPointChange(event.target.value)}
                  hint={selectedPickupPoint?.schedule}
                  required
                >
                  {pickupPoints.map((point) => {
                    const value = formatPickupPoint(point)

                    return (
                      <option key={value} value={value}>
                        {point.label}
                      </option>
                    )
                  })}
                </Select>
              ) : (
                <Feedback tone="error">
                  Aucun point de retrait n’est disponible pour le moment.
                </Feedback>
              )}

              <div className="flex flex-col gap-4">
                <Select
                  id="dateRetrait"
                  label="Date de retrait *"
                  value={selectedDateRetrait}
                  onChange={(event) => setDateRetrait(event.target.value)}
                  hint={`Dates proposées uniquement le ${getAllowedPickupWeekdays(selectedPickupPoint)} pour ce point de retrait.`}
                  required
                >
                  {pickupDateOptions.map((date) => (
                    <option key={date} value={date}>
                      {formatPickupDateLabel(date)}
                    </option>
                  ))}
                </Select>

                <p
                  aria-live="polite"
                  className={cx(
                    'text-small',
                    nextDayOrderingAllowed
                      ? 'text-muted'
                      : 'rounded-lg bg-blush p-4 text-ink',
                  )}
                >
                  {nextDayOrderingAllowed
                    ? 'Les commandes pour le lendemain sont possibles jusqu’à 14 h, heure de Paris.'
                    : 'Il est désormais trop tard pour commander pour demain. La première date compatible suivante a été sélectionnée.'}
                </p>
              </div>
            </section>

            <section
              aria-labelledby="checkout-step-contact"
              className="flex flex-col gap-8 border-t border-line pt-8"
            >
              <StepHeading id="checkout-step-contact" step="02">
                Vos coordonnées
              </StepHeading>

              <Field
                id="nom"
                label="Nom complet *"
                value={nom}
                onChange={(event) => setNom(event.target.value)}
                autoComplete="name"
                placeholder="Votre nom et prénom"
                required
              />
              <Field
                id="email"
                type="email"
                label="Adresse e-mail *"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                placeholder="vous@exemple.fr"
                hint="Pour recevoir la confirmation de commande."
                required
              />
              <Field
                id="tel"
                type="tel"
                label="Téléphone (facultatif)"
                value={tel}
                onChange={(event) => setTel(event.target.value)}
                autoComplete="tel"
                placeholder="Votre numéro de téléphone"
                hint="Utile uniquement en cas de problème sur le retrait."
              />

              <p className="text-small text-muted">
                Ces informations servent à traiter votre commande et à vous
                contacter si nécessaire. Consultez notre{' '}
                <Link href="/confidentialite" className={inlineLinkClassName}>
                  politique de confidentialité
                </Link>
                .
              </p>
            </section>

            <section
              aria-labelledby="checkout-step-validation"
              className="flex flex-col gap-8 border-t border-line pt-8"
            >
              <StepHeading id="checkout-step-validation" step="03">
                Validation et paiement
              </StepHeading>
              <p className="text-small text-muted">
                En continuant, vous acceptez les{' '}
                <Link href="/cgv" className={inlineLinkClassName}>
                  CGV
                </Link>{' '}
                et la{' '}
                <Link href="/confidentialite" className={inlineLinkClassName}>
                  politique de confidentialité
                </Link>
                , et confirmez le retrait au point sélectionné.
              </p>
              <Feedback>
                Respectez la date de retrait choisie et conservez vos produits
                selon les indications communiquées.
              </Feedback>
            </section>

            {error ? <CheckoutErrorNotice error={error} /> : null}
          </form>

          <aside
            aria-labelledby="checkout-summary-title"
            className="flex flex-col gap-6 rounded-lg border border-line bg-paper p-6 lg:sticky lg:top-32 lg:w-108 lg:shrink-0"
          >
            <h2 id="checkout-summary-title" className="font-serif text-h3 text-ink">
              Votre récapitulatif
            </h2>

            <dl className="flex flex-col gap-6 text-ink">
              <div className="flex items-baseline justify-between gap-4 text-body">
                <dt>Sous-total</dt>
                <dd className="tabular-nums">{formatCurrency(total)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-t border-line pt-6 font-bold">
                <dt className="text-label">Total TTC</dt>
                <dd className="text-price tabular-nums">{formatCurrency(total)}</dd>
              </div>
            </dl>

            <div className="flex flex-col gap-2 text-small">
              <p className="text-label font-bold text-ink">Votre retrait</p>
              <p className="text-ink">{selectedPickupPoint?.label ?? 'Non disponible'}</p>
              <p className="text-muted">
                {selectedDateRetrait ? formatPickupDateLabel(selectedDateRetrait) : '-'}
                {selectedPickupPoint ? ` · ${selectedPickupPoint.schedule}` : ''}
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <p className="text-label font-bold text-ink">Votre panier</p>
              <ul className="flex flex-col gap-2 text-small">
                {lines.map((line) => (
                  <li key={line.article.id} className="flex justify-between gap-4">
                    <span className="text-ink">
                      {line.quantite} × {line.article.nom}
                    </span>
                    <span className="shrink-0 text-muted tabular-nums">
                      {formatCurrency(line.totalCents)}
                    </span>
                  </li>
                ))}
              </ul>
              <Link href={shopRoutes.cart} className={cx(inlineLinkClassName, 'w-fit text-small')}>
                Modifier mon panier
              </Link>
            </div>

            <Button
              type="submit"
              form="checkout-form"
              fullWidth
              loading={loading}
              loadingLabel="Préparation du paiement…"
              disabled={!selectedDateRetrait}
            >
              Payer et confirmer mon retrait
            </Button>
            <p className="text-small text-muted">
              Vous allez être redirigé vers Stripe, notre prestataire de paiement
              sécurisé. Votre commande sera confirmée après validation du paiement.
            </p>
          </aside>
        </div>
      )}
    </main>
  )
}

async function readCheckoutError(response: Response): Promise<CheckoutError> {
  const payload = await readApiErrorPayload(response)
  const stockIssues = extractStockIssues(payload)

  if (stockIssues.length > 0) {
    return {
      title: 'Stock insuffisant',
      message:
        'Certains produits ne sont plus disponibles dans les quantités demandées.',
      details: stockIssues.map(formatStockIssue),
      actionHref: '/boutique',
      actionLabel: 'Ajuster mon panier',
    }
  }

  if (response.status === 429) {
    return {
      title: 'Trop de tentatives',
      message:
        'Veuillez patienter un instant avant de relancer la préparation du paiement.',
    }
  }

  if (response.status >= 500) {
    return {
      title: 'Paiement indisponible',
      message:
        'Le paiement est temporairement indisponible. Réessayez dans quelques minutes.',
    }
  }

  const messages = extractApiMessages(payload)
  const normalizedMessage = messages.join(' ').toLowerCase()

  if (
    normalizedMessage.includes('stripe') ||
    normalizedMessage.includes('paiement')
  ) {
    return {
      title: 'Paiement indisponible',
      message:
        'Le paiement ne peut pas être préparé pour le moment. Réessayez dans quelques minutes.',
    }
  }

  if (normalizedMessage.includes('lieu de retrait')) {
    return {
      title: 'Point de retrait invalide',
      message:
        'Le point de retrait sélectionné n’est plus valide. Choisissez un autre retrait puis réessayez.',
    }
  }

  if (normalizedMessage.includes('avant 14 h')) {
    return {
      title: 'Date de retrait à modifier',
      message:
        'Il est désormais trop tard pour commander pour demain. Veuillez choisir une autre date.',
    }
  }

  if (normalizedMessage.includes('date de retrait')) {
    return {
      title: 'Date de retrait invalide',
      message:
        'La date de retrait ne correspond plus au point choisi. Sélectionnez une autre date.',
    }
  }

  if (
    normalizedMessage.includes('introuvable') ||
    normalizedMessage.includes('indisponible')
  ) {
    return {
      title: 'Panier à mettre à jour',
      message:
        'Un produit de votre panier n’est plus disponible à la commande.',
      actionHref: '/boutique',
      actionLabel: 'Modifier mon panier',
    }
  }

  if (messages.length > 0) {
    return {
      title: 'Informations à corriger',
      message: 'Vérifiez les champs du formulaire avant de continuer.',
      details: unique(messages.map(formatValidationMessage)),
    }
  }

  return {
    title: 'Paiement impossible',
    message:
      'La commande n’a pas pu être préparée. Vérifiez votre panier puis réessayez.',
  }
}

async function readApiErrorPayload(
  response: Response,
): Promise<ApiErrorPayload | null> {
  const contentType = response.headers.get('content-type') ?? ''

  try {
    if (contentType.includes('application/json')) {
      return (await response.json()) as ApiErrorPayload
    }

    const text = await response.text()

    if (!text) {
      return null
    }

    try {
      return JSON.parse(text) as ApiErrorPayload
    } catch {
      return { message: text }
    }
  } catch {
    return null
  }
}

function extractStockIssues(payload: ApiErrorPayload | null): StockIssue[] {
  if (!payload) {
    return []
  }

  if (Array.isArray(payload.insufficientStock)) {
    return payload.insufficientStock
  }

  if (
    payload.message &&
    typeof payload.message === 'object' &&
    !Array.isArray(payload.message) &&
    Array.isArray(payload.message.insufficientStock)
  ) {
    return payload.message.insufficientStock
  }

  return []
}

function extractApiMessages(payload: ApiErrorPayload | null): string[] {
  if (!payload) {
    return []
  }

  if (Array.isArray(payload.message)) {
    return payload.message
  }

  if (typeof payload.message === 'string') {
    return [payload.message]
  }

  if (
    payload.message &&
    typeof payload.message === 'object' &&
    typeof payload.message.message === 'string'
  ) {
    return [payload.message.message]
  }

  return typeof payload.error === 'string' ? [payload.error] : []
}

function formatStockIssue(issue: StockIssue) {
  const name = issue.nom ?? 'Produit'
  const requested = issue.requested ?? 0
  const available = Math.max(0, issue.sellableStock ?? 0)

  if (requested > 0) {
    return `${name} : ${requested} demandé${requested > 1 ? 's' : ''}, ${available} disponible${available > 1 ? 's' : ''}`
  }

  return `${name} : ${available} disponible${available > 1 ? 's' : ''}`
}

function formatValidationMessage(message: string) {
  const normalizedMessage = message.toLowerCase()

  if (normalizedMessage.includes('email')) {
    return 'L’adresse email n’est pas valide.'
  }

  if (normalizedMessage.includes('nom')) {
    return 'Le nom est obligatoire et doit rester raisonnablement court.'
  }

  if (normalizedMessage.includes('tel')) {
    return 'Le téléphone contient des caractères non autorisés.'
  }

  if (normalizedMessage.includes('dateretrait')) {
    return 'La date de retrait est invalide.'
  }

  if (normalizedMessage.includes('lieu')) {
    return 'Le point de retrait est invalide.'
  }

  if (normalizedMessage.includes('quantite')) {
    return 'Une quantité du panier est invalide.'
  }

  if (normalizedMessage.includes('lignes')) {
    return 'Le panier contient une ligne invalide.'
  }

  return 'Une information du formulaire est invalide.'
}

function getNetworkCheckoutError(error: unknown): CheckoutError {
  if (error instanceof TypeError) {
    return {
      title: 'Connexion impossible',
      message:
        'Impossible de joindre le service de commande. Vérifiez votre connexion puis réessayez.',
    }
  }

  return {
    title: 'Paiement impossible',
    message:
      error instanceof Error
        ? error.message
        : 'La commande n’a pas pu être préparée. Réessayez dans quelques instants.',
  }
}

function unique(values: string[]) {
  return Array.from(new Set(values))
}

function CheckoutErrorNotice({ error }: { error: CheckoutError }) {
  return (
    <Feedback tone="error" live>
      <div className="flex flex-col gap-3">
        <p className="font-bold">{error.title}</p>
        <p>{error.message}</p>

        {error.details?.length ? (
          <ul className="flex list-disc flex-col gap-1 pl-5 text-small">
            {error.details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        ) : null}

        {error.actionHref && error.actionLabel ? (
          <Link href={error.actionHref} className="w-fit font-bold underline underline-offset-4">
            {error.actionLabel}
          </Link>
        ) : null}
      </div>
    </Feedback>
  )
}

function StepHeading({
  id,
  step,
  children,
}: {
  id: string
  step: string
  children: React.ReactNode
}) {
  return (
    <h2 id={id} className="flex gap-3 font-serif text-h3 text-ink">
      <span aria-hidden="true">{step}</span>
      {children}
    </h2>
  )
}
