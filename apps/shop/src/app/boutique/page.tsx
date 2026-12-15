import SectionIntro from '@/components/layout/section-intro'
import ShopClient from '@/components/shop/shop-client'
import { getShopArticles } from '@/lib/api'
import { getAbsoluteShopUrl } from '@/lib/seo'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

const title = 'La boutique'
const description =
  'Les produits des Cocottes de Diane à commander en ligne et à retirer près de chez vous, dans l’Eure.'

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: '/boutique',
  },
  openGraph: {
    title,
    description,
    url: getAbsoluteShopUrl('/boutique'),
  },
}

export default async function BoutiquePage() {
  const articles = await getShopArticles()

  return (
    <main className="mx-auto flex w-full max-w-360 flex-1 flex-col gap-8 px-5 py-10 lg:p-20">
      <SectionIntro
        level="h1"
        eyebrow="La boutique"
        title={
          <>
            À chaque envie,
            <br />
            son panier.
          </>
        }
        description="Découvrez les produits proposés et choisissez votre retrait à la commande."
      />
      <section id="produits" aria-label="Produits">
        <ShopClient articles={articles} />
      </section>
    </main>
  )
}
