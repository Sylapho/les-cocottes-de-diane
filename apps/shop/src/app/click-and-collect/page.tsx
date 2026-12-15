import SectionIntro from '@/components/layout/section-intro'
import { ButtonLink } from '@/components/ui/button'
import { Feedback } from '@/components/ui/feedback'
import { getPickupPoints } from '@/lib/api'
import type { PickupPoint } from '@/lib/pickup-points'
import { contactEmail, shopRoutes } from '@/lib/site-nav'
import { MapPin } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Click & Collect',
  description:
    'Fonctionnement du Click & Collect pour commander les produits de Les cocottes de Diane en ligne.',
  alternates: {
    canonical: '/click-and-collect',
  },
}

const steps = [
  {
    title: 'Composez votre panier',
    text: 'Choisissez vos produits dans la boutique.',
  },
  {
    title: 'Choisissez votre retrait',
    text: 'Les lieux et dates proposés dépendent des disponibilités au moment de votre commande.',
  },
  {
    title: 'Payez en ligne',
    text: 'Le paiement est sécurisé via Stripe Checkout.',
  },
  {
    title: 'Suivez votre commande',
    text: 'Utilisez votre lien de suivi pour consulter la préparation et les informations de retrait.',
  },
]

// The page explains how pickup works: it stays available when the API is down.
async function loadPickupPoints(): Promise<PickupPoint[] | null> {
  try {
    return await getPickupPoints()
  } catch {
    return null
  }
}

export default async function ClickAndCollectPage() {
  const pickupPoints = await loadPickupPoints()

  return (
    <main className="mx-auto flex w-full max-w-360 flex-1 flex-col gap-8 px-5 py-10 lg:p-20">
      <SectionIntro
        level="h1"
        eyebrow="Commande & retrait"
        title={
          <>
            Votre panier,
            <br />
            près de chez vous.
          </>
        }
        description="Commandez en ligne puis retirez vos produits au point choisi."
      />

      <ol className="flex flex-col gap-8">
        {steps.map((step, index) => (
          <li key={step.title} className="flex flex-col gap-4">
            <h2 className="font-serif text-h3">
              {index + 1}. {step.title}
            </h2>
            <p className="text-body text-muted">{step.text}</p>
          </li>
        ))}
      </ol>

      <Feedback>Aucune livraison à domicile. Retrait uniquement au point sélectionné.</Feedback>

      <section aria-labelledby="pickup-points-title" className="flex flex-col gap-8">
        <h2 id="pickup-points-title" className="font-serif text-h2">
          Points de retrait
        </h2>
        {pickupPoints && pickupPoints.length > 0 ? (
          <>
            <p className="text-body text-muted">
              Les points de retrait disponibles sont proposés automatiquement au moment du
              paiement selon les jours ouverts.
            </p>
            <ul className="grid gap-6 md:grid-cols-2">
              {pickupPoints.map((point) => (
                <li key={point.value} className="flex flex-col gap-4 rounded-lg bg-blush p-6">
                  <MapPin aria-hidden="true" className="size-6" strokeWidth={1.75} />
                  <p className="text-label font-bold">{point.label}</p>
                  <p className="text-body">{point.schedule}</p>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="text-body text-muted">
            Les points et dates de retrait disponibles vous sont proposés au moment du
            paiement.
          </p>
        )}
      </section>

      <section aria-labelledby="fresh-products-title" className="flex max-w-210 flex-col gap-4">
        <h2 id="fresh-products-title" className="font-serif text-h3">
          Produits frais et périssables
        </h2>
        <p className="text-body text-muted">
          Si votre commande contient des produits frais ou périssables, merci de respecter
          le créneau ou la date de retrait choisi. Après retrait, prévoyez un transport
          rapide et conservez les produits selon les indications communiquées.
        </p>
        <p className="text-body text-muted">
          Certains produits doivent être placés au frais dès que possible après le retrait.
          En cas de doute, demandez conseil à notre équipe lors de la remise de la
          commande.
        </p>
      </section>

      <section aria-labelledby="late-pickup-title" className="flex max-w-210 flex-col gap-4">
        <h2 id="late-pickup-title" className="font-serif text-h3">
          Retard ou impossibilité de retrait
        </h2>
        <p className="text-body text-muted">
          Si vous ne pouvez pas venir retirer votre commande, contactez-nous le plus
          rapidement possible à l’adresse{' '}
          <a href={`mailto:${contactEmail}`} className="text-ink underline underline-offset-4">
            {contactEmail}
          </a>
          .
        </p>
        <p className="text-body text-muted">
          Pour les produits frais ou périssables déjà préparés, un retrait tardif peut
          empêcher leur conservation ou leur remise en vente pour des raisons sanitaires.
        </p>
      </section>

      <ButtonLink href={shopRoutes.catalogue} className="w-full sm:w-75">
        Découvrir les produits
      </ButtonLink>
    </main>
  )
}
