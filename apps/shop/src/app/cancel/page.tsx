import OrderNotice from '@/components/order/order-notice'
import { ButtonLink } from '@/components/ui/button'
import { shopRoutes } from '@/lib/site-nav'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Paiement annulé',
  robots: {
    index: false,
    follow: false,
  },
}

// No dedicated Figma frame: reuses the order notice layout.
export default function CancelPage() {
  return (
    <OrderNotice
      eyebrow="Paiement annulé"
      title="Votre commande n’est pas finalisée."
      message={
        <div className="flex flex-col gap-2">
          <p>
            Aucun paiement n’a été confirmé. Votre panier reste disponible si vous
            revenez sur le même appareil et vous pouvez reprendre le parcours quand
            vous le souhaitez.
          </p>
          <p>La commande ne part en préparation qu’après validation du paiement.</p>
        </div>
      }
      actions={
        <>
          <ButtonLink href={shopRoutes.checkout} fullWidth>
            Reprendre le paiement
          </ButtonLink>
          <ButtonLink href={shopRoutes.catalogue} appearance="secondary" fullWidth>
            Retour à la boutique
          </ButtonLink>
        </>
      }
    />
  )
}
