import type { CheckoutSummary } from '@/lib/api'

export type PaymentStatus = CheckoutSummary['paiementStatut']

const paymentStatusLabels: Record<PaymentStatus, string> = {
  confirme: 'Confirmé',
  en_attente: 'En cours',
  a_verifier: 'À vérifier',
  annule: 'Annulé',
}

const orderStatusLabels: Record<string, string> = {
  paiement_en_attente: 'Paiement en attente',
  paiement_a_verifier: 'Paiement à vérifier',
  nouvelle: 'En préparation',
  preparee: 'Prête au retrait',
  traitee: 'Retirée',
  annulee: 'Annulée',
}

export function getPaymentStatusLabel(status: PaymentStatus) {
  return paymentStatusLabels[status]
}

export function getOrderStatusLabel(status: string) {
  return orderStatusLabels[status] ?? 'En cours'
}

// Customer-facing progress, in order. Payment states come before it,
// a cancelled order leaves it entirely.
export const orderProgressSteps = ['En préparation', 'Prête au retrait', 'Retirée'] as const

const progressIndexByStatus: Record<string, number> = {
  nouvelle: 0,
  preparee: 1,
  traitee: 2,
}

/** Index of the reached step, -1 before preparation, null when cancelled. */
export function getOrderProgressIndex(status: string): number | null {
  if (status === 'annulee') return null

  return progressIndexByStatus[status] ?? -1
}

export function getOrderProgressTitle(status: string) {
  switch (status) {
    case 'nouvelle':
      return 'Votre commande est en préparation.'
    case 'preparee':
      return 'Votre commande est prête au retrait.'
    case 'traitee':
      return 'Votre commande a été retirée.'
    case 'annulee':
      return 'Cette commande est annulée.'
    default:
      return 'Votre paiement est en cours de vérification.'
  }
}

export function formatOrderDate(value: string) {
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(value))
}
