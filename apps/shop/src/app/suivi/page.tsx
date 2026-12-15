import OrderLines from '@/components/order/order-lines'
import OrderNotice from '@/components/order/order-notice'
import OrderProgress from '@/components/order/order-progress'
import PickupDetails from '@/components/order/pickup-details'
import { ButtonLink, buttonClassName } from '@/components/ui/button'
import { getCommandeTracking, type CommandeTrackingSummary } from '@/lib/api'
import { formatCurrencyFromCents } from '@/lib/money'
import { getPaymentStatusLabel } from '@/lib/order-status'
import { contactEmail, shopRoutes } from '@/lib/site-nav'
import type { Metadata } from 'next'

type SuiviPageProps = {
  searchParams?: Promise<{
    token?: string | string[]
  }>
}

type SuiviPageState =
  | {
      kind: 'found'
      summary: CommandeTrackingSummary
    }
  | {
      kind: 'missing-token' | 'not-found' | 'api-error'
    }

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Suivi de commande',
  robots: {
    index: false,
    follow: false,
  },
}

export default async function SuiviPage({ searchParams }: SuiviPageProps) {
  const params = searchParams ? await searchParams : {}
  const token = Array.isArray(params.token) ? params.token[0] : params.token
  const state = await getSuiviPageState(token)

  if (state.kind !== 'found') {
    const content = getFallbackContent(state.kind)

    return (
      <OrderNotice
        eyebrow={content.eyebrow}
        title={content.title}
        message={content.message}
        actions={
          <ButtonLink href={shopRoutes.catalogue} fullWidth>
            Retour à la boutique
          </ButtonLink>
        }
      />
    )
  }

  // token is defined whenever an order was found.
  return <TrackedOrder summary={state.summary} token={token ?? ''} />
}

async function getSuiviPageState(
  token: string | undefined,
): Promise<SuiviPageState> {
  if (!token?.trim()) {
    return { kind: 'missing-token' }
  }

  try {
    const summary = await getCommandeTracking(token)

    return summary ? { kind: 'found', summary } : { kind: 'not-found' }
  } catch {
    return { kind: 'api-error' }
  }
}

function TrackedOrder({
  summary,
  token,
}: {
  summary: CommandeTrackingSummary
  token: string
}) {
  const refreshHref = `${shopRoutes.tracking}?token=${encodeURIComponent(token)}`

  return (
    <main className="mx-auto flex w-full max-w-360 flex-1 flex-col gap-8 px-5 py-10 lg:p-20">
      <div className="flex flex-col gap-8">
        <p className="text-eyebrow font-bold uppercase text-raspberry">Suivi de commande</p>
        <h1 className="font-serif text-h2 text-ink lg:text-h1">{getTrackingTitle(summary.statut)}</h1>
        <p className="text-body text-muted">Référence : {summary.reference}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
        <OrderProgress status={summary.statut} />
        <PickupDetails lieu={summary.lieu} dateRetrait={summary.dateRetrait} />
      </div>

      <section aria-labelledby="tracked-order-title" className="flex max-w-180 flex-col gap-8">
        <h2 id="tracked-order-title" className="font-serif text-h3 text-ink">
          Votre commande
        </h2>
        <OrderLines
          lines={summary.lignes}
          emptyMessage="Le détail des produits n’est pas disponible pour le moment."
        />
        <p className="text-label font-bold text-ink">
          Paiement {getPaymentStatusLabel(summary.paiementStatut).toLowerCase()}
          <span aria-hidden="true">&nbsp;&nbsp;·&nbsp;&nbsp;</span>
          <span className="sr-only">, </span>
          Total TTC : {formatCurrencyFromCents(summary.totalTtcCents)}
        </p>
      </section>

      <p className="text-body text-ink">
        Une question ?{' '}
        <a href={`mailto:${contactEmail}`} className="underline underline-offset-4">
          {contactEmail}
        </a>{' '}
        <span className="text-muted">(précisez la référence {summary.reference})</span>
      </p>

      {/* Plain link: a full reload always fetches the latest order status. */}
      <a href={refreshHref} className={buttonClassName({ appearance: 'secondary', asLink: true, className: 'w-full sm:w-70' })}>
        Actualiser le suivi
      </a>
    </main>
  )
}

function getTrackingTitle(status: string) {
  if (status === 'annulee') return 'Commande annulée.'
  if (status === 'traitee') return 'Commande retirée.'

  return (
    <>
      On s’occupe
      <br />
      de votre panier.
    </>
  )
}

function getFallbackContent(kind: Exclude<SuiviPageState['kind'], 'found'>) {
  if (kind === 'missing-token') {
    return {
      eyebrow: 'Lien manquant',
      title: 'Aucune commande à afficher',
      message:
        'Ouvrez le lien de suivi reçu après votre paiement pour consulter votre commande.',
    }
  }

  if (kind === 'api-error') {
    return {
      eyebrow: 'Suivi indisponible',
      title: 'Impossible de charger le suivi',
      message:
        'Le suivi est temporairement indisponible. Réessayez dans quelques instants.',
    }
  }

  return {
    eyebrow: 'Commande introuvable',
    title: 'Lien de suivi invalide',
    message: 'Commande introuvable ou lien de suivi invalide.',
  }
}
