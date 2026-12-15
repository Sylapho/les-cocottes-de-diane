import CartPageClient from '@/components/cart/cart-page-client'
import SectionIntro from '@/components/layout/section-intro'
import { getShopArticles } from '@/lib/api'
import type { Metadata } from 'next'

// Prices are read from the live catalogue on every visit.
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Votre panier',
  robots: {
    index: false,
    follow: false,
  },
}

export default async function CartPage() {
  const articles = await getShopArticles()

  return (
    <main className="mx-auto flex w-full max-w-360 flex-1 flex-col gap-8 px-5 py-10 lg:p-20">
      <SectionIntro
        level="h1"
        eyebrow="Votre panier"
        title="Bientôt à votre table."
        description="Vérifiez vos produits avant de choisir votre retrait."
      />
      <CartPageClient articles={articles} />
    </main>
  )
}
