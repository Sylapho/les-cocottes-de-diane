import ClearCartOnMount from '@/components/cart/clear-cart-on-mount'
import OrderLines from '@/components/order/order-lines'
import OrderNotice from '@/components/order/order-notice'
import PickupDetails from '@/components/order/pickup-details'
import { ButtonLink } from '@/components/ui/button'
import { getCheckoutSummary, type CheckoutSummary } from '@/lib/api'
import { formatCurrencyFromCents } from '@/lib/money'
import { getPaymentStatusLabel } from '@/lib/order-status'
import { shopRoutes } from '@/lib/site-nav'
import { Check } from 'lucide-react'
import type { Metadata } from 'next'

type SuccessPageProps = {
  searchParams?: Promise<{
    session_id?: string | string[]
  }>
}

type SuccessPageState =
  | {
      kind: 'confirmed'
      summary: CheckoutSummary
    }
  | {
      kind: 'missing-session' | 'not-found' | 'api-error'
    }

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Confirmation de commande',
  robots: {
    index: false,
    follow: false,
  },
}

export default async function SuccessPage({ searchParams }: SuccessPageProps) {
  const params = searchParams ? await searchParams : {}
  const sessionId = Array.isArray(params.session_id)
    ? params.session_id[0]
    : params.session_id

  const state = await getSuccessPageState(sessionId)
  // Stripe only redirects here after checkout, so clear the cart once the order
  // is found, or when its details are temporarily unavailable.
  const clearCart = state.kind === 'confirmed' || state.kind === 'api-error'

  if (state.kind !== 'confirmed') {
    const content = getFallbackContent(state.kind)

    return (
      <>
        {clearCart ? <ClearCartOnMount /> : null}
        <OrderNotice
          eyebrow={content.eyebrow}
          title={content.title}
          message={content.message}
          actions={
            <>
              <ButtonLink href={shopRoutes.catalogue} fullWidth>
                Retour à la boutique
              </ButtonLink>
              <ButtonLink href={shopRoutes.checkout} appearance="secondary" fullWidth>
                Retour au paiement
              </ButtonLink>
            </>
          }
        />
      </>
    )
  }

  return (
    <>
      <ClearCartOnMount />
      <ConfirmedOrder summary={state.summary} />
    </>
  )
}

async function getSuccessPageState(
  sessionId: string | undefined,
): Promise<SuccessPageState> {
  if (!sessionId) {
    return { kind: 'missing-session' }
  }

  try {
    const summary = await getCheckoutSummary(sessionId)

    return summary ? { kind: 'confirmed', summary } : { kind: 'not-found' }
  } catch {
    return { kind: 'api-error' }
  }
}

function ConfirmedOrder({ summary }: { summary: CheckoutSummary }) {
  const isPaymentConfirmed = summary.paiementStatut === 'confirme'
  const trackingHref = `${shopRoutes.tracking}?token=${encodeURIComponent(summary.trackingToken)}`

  return (
    <main className="mx-auto flex w-full max-w-360 flex-1 flex-col gap-8 px-5 py-10 lg:p-20">
      {isPaymentConfirmed ? (
        <div aria-hidden="true" className="flex size-16 items-center justify-center rounded-full bg-blush text-ink">
          <Check className="size-8" strokeWidth={1.5} />
        </div>
      ) : null}

      <div className="flex flex-col gap-8">
        <p className="text-eyebrow font-bold uppercase text-raspberry">
          Paiement {getPaymentStatusLabel(summary.paiementStatut).toLowerCase()}
        </p>
        <h1 className="font-serif text-h2 text-ink lg:text-h1">
          {isPaymentConfirmed ? (
            <>
              Merci pour
              <br />
              votre commande.
            </>
          ) : (
            'Commande bien reçue.'
          )}
        </h1>
        <p className="text-body text-muted">
          Vous pouvez retrouver le détail de votre commande et suivre sa préparation.
        </p>
        <p className="text-label font-bold text-ink">Référence : {summary.reference}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
        <PickupDetails lieu={summary.lieu} dateRetrait={summary.dateRetrait} />

        <section
          aria-labelledby="order-recap-title"
          className="flex flex-col gap-6 rounded-lg bg-paper p-6 text-ink"
        >
          <h2 id="order-recap-title" className="font-serif text-h3">
            Récapitulatif
          </h2>
          <OrderLines
            lines={summary.lignes}
            emptyMessage="Le détail des produits n’est pas disponible, mais votre paiement a bien été pris en compte."
          />
          <p className="flex items-baseline justify-between gap-4 border-t border-line pt-6 text-price font-bold">
            <span>{isPaymentConfirmed ? 'Total payé' : 'Total TTC'}</span>
            <span className="tabular-nums">{formatCurrencyFromCents(summary.totalTtcCents)}</span>
          </p>
        </section>
      </div>

      <section aria-labelledby="next-steps-title" className="flex flex-col gap-8">
        <h2 id="next-steps-title" className="font-serif text-h3 text-ink">
          Et maintenant ?
        </h2>
        <div className="flex flex-col gap-2 text-body text-muted">
          <p>{getEmailStepText(summary)}</p>
          <p>
            Consultez votre suivi pour connaître le statut de préparation. Retrouvez le
            lieu et la date choisis dans votre récapitulatif.
          </p>
        </div>
        <div className="flex w-full flex-col gap-4 sm:w-75">
          <ButtonLink href={trackingHref} fullWidth>
            Suivre ma commande
          </ButtonLink>
          <ButtonLink href={shopRoutes.catalogue} appearance="secondary" fullWidth>
            Retour à la boutique
          </ButtonLink>
        </div>
      </section>
    </main>
  )
}

function getEmailStepText(summary: CheckoutSummary) {
  if (summary.paiementStatut === 'confirme') {
    return 'Un email de confirmation est envoyé à l’adresse renseignée lors du paiement.'
  }

  return 'La confirmation finale sera envoyée dès que le paiement sera validé.'
}

function getFallbackContent(
  kind: Exclude<SuccessPageState['kind'], 'confirmed'>,
) {
  if (kind === 'not-found') {
    return {
      eyebrow: 'Commande introuvable',
      title: 'Impossible de retrouver cette commande',
      message:
        'Le lien de confirmation ne correspond à aucune commande connue. Si le paiement vient d’être validé, patientez quelques instants puis revenez depuis l’email de confirmation.',
    }
  }

  if (kind === 'api-error') {
    return {
      eyebrow: 'Détails indisponibles',
      title: 'Votre confirmation est en cours',
      message:
        'Nous ne pouvons pas afficher le récapitulatif pour le moment. Si le paiement a été validé, la boutique reçoit tout de même la commande et la confirmation suit par email.',
    }
  }

  return {
    eyebrow: 'Confirmation',
    title: 'Aucune commande à afficher',
    message:
      'Cette page s’ouvre normalement après un paiement validé. Pour finaliser une commande, retournez au panier puis relancez le paiement.',
  }
}
