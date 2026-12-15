import SectionIntro from '@/components/layout/section-intro'
import { Feedback } from '@/components/ui/feedback'
import type { ReactNode } from 'react'

type OrderNoticeProps = {
  eyebrow: string
  title: ReactNode
  message: ReactNode
  actions: ReactNode
}

// Shared layout for order pages that have nothing to show (missing link,
// unknown order, temporary API error, cancelled payment).
export default function OrderNotice({ eyebrow, title, message, actions }: OrderNoticeProps) {
  return (
    <main className="mx-auto flex w-full max-w-360 flex-1 flex-col gap-8 px-5 py-10 lg:p-20">
      <SectionIntro level="h1" eyebrow={eyebrow} title={title} />
      <Feedback className="max-w-180">{message}</Feedback>
      <div className="flex w-full flex-col gap-4 sm:w-75">{actions}</div>
    </main>
  )
}
