import type { CheckoutSummary } from '@/lib/api'
import { formatCurrencyFromCents } from '@/lib/money'

type OrderLinesProps = {
  lines: CheckoutSummary['lignes']
  emptyMessage: string
}

export default function OrderLines({ lines, emptyMessage }: OrderLinesProps) {
  if (lines.length === 0) {
    return <p className="text-body text-muted">{emptyMessage}</p>
  }

  return (
    <ul className="flex flex-col gap-4">
      {lines.map((line) => (
        <li
          key={`${line.nom}-${line.quantite}-${line.prixUnitCents}`}
          className="flex items-start justify-between gap-4"
        >
          <div className="flex min-w-0 flex-col gap-1">
            <p className="text-body text-ink">
              {line.quantite} × {line.nom}
            </p>
            <p className="text-small text-muted">
              Prix unitaire : {formatCurrencyFromCents(line.prixUnitCents)}
            </p>
          </div>
          <p className="shrink-0 text-body font-bold text-ink tabular-nums">
            {formatCurrencyFromCents(line.totalCents)}
          </p>
        </li>
      ))}
    </ul>
  )
}
