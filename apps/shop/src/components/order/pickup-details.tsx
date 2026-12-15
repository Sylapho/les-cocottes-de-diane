import { formatOrderDate } from '@/lib/order-status'
import { MapPin } from 'lucide-react'

type PickupDetailsProps = {
  /** Stored pickup point, already including its schedule. */
  lieu: string
  dateRetrait: string | null
}

export default function PickupDetails({ lieu, dateRetrait }: PickupDetailsProps) {
  return (
    <section
      aria-labelledby="pickup-details-title"
      className="flex flex-col gap-4 rounded-lg bg-blush p-6 text-ink"
    >
      <MapPin aria-hidden="true" className="size-6" strokeWidth={1.5} />
      <h2 id="pickup-details-title" className="font-serif text-h3">
        Votre retrait
      </h2>
      <p className="text-label font-bold">{lieu}</p>
      <p className="text-body">
        {dateRetrait ? formatOrderDate(dateRetrait) : 'Date à confirmer'}
      </p>
      <p className="text-small text-muted">
        Les informations exactes sont celles de votre commande.
      </p>
    </section>
  )
}
