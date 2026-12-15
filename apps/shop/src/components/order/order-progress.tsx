import {
  getOrderProgressIndex,
  getOrderProgressTitle,
  orderProgressSteps,
} from '@/lib/order-status'
import { cx } from '@/lib/cx'
import { Check, Info } from 'lucide-react'

export default function OrderProgress({ status }: { status: string }) {
  const reachedIndex = getOrderProgressIndex(status)

  return (
    <section
      aria-labelledby="order-progress-title"
      className="flex flex-col gap-6 rounded-lg bg-paper p-6 text-ink"
    >
      <h2 id="order-progress-title" className="font-serif text-h3">
        {getOrderProgressTitle(status)}
      </h2>

      {reachedIndex !== null ? (
        <ol className="flex flex-col gap-6">
          {orderProgressSteps.map((step, index) => {
            const reached = index <= reachedIndex
            const Icon = reached ? Check : Info

            return (
              <li
                key={step}
                aria-current={index === reachedIndex ? 'step' : undefined}
                className={cx('flex items-start gap-3 text-body', !reached && 'text-muted')}
              >
                <Icon aria-hidden="true" className="size-6 shrink-0" strokeWidth={1.5} />
                <span>
                  <span aria-hidden="true">{index + 1}&nbsp;&nbsp;</span>
                  {step}
                  <span className="sr-only">{reached ? ' : étape atteinte' : ' : à venir'}</span>
                </span>
              </li>
            )
          })}
        </ol>
      ) : null}
    </section>
  )
}
