import SectionIntro from '@/components/layout/section-intro'
import ShopClient from '@/components/shop/shop-client'
import { ButtonLink } from '@/components/ui/button'
import { getShopArticles } from '@/lib/api'
import {
  defaultSeoDescription,
  defaultSeoTitle,
  getAbsoluteShopUrl,
  getJsonLdScript,
  siteName,
} from '@/lib/seo'
import { shopRoutes } from '@/lib/site-nav'
import { getConfiguredSocialUrls } from '@/lib/social-links'
import { ArrowUpRight, Lock, MapPin, ShoppingBag } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: {
    absolute: defaultSeoTitle,
  },
  description: defaultSeoDescription,
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: defaultSeoTitle,
    description: defaultSeoDescription,
    url: getAbsoluteShopUrl('/'),
  },
}

const services = [
  { label: 'Commande en ligne', Icon: ShoppingBag },
  { label: 'Retrait local', Icon: MapPin },
  { label: 'Paiement sécurisé avec Stripe', Icon: Lock },
]

const orderSteps = [
  {
    title: 'Composez votre panier',
    description: 'Parcourez la boutique et choisissez les produits qui vous font envie.',
  },
  {
    title: 'Choisissez votre retrait',
    description: 'Sélectionnez un lieu et une date parmi les possibilités proposées.',
  },
  {
    title: 'Payez, puis retrouvez-nous',
    description: 'Réglez sur Stripe et consultez votre lien de suivi.',
  },
]

const sectionClassName = 'mx-auto w-full max-w-360 px-5 py-10 lg:p-20'

export default async function Home() {
  const articles = await getShopArticles()
  const socialUrls = getConfiguredSocialUrls()

  const localBusinessJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: siteName,
    url: getAbsoluteShopUrl('/'),
    image: getAbsoluteShopUrl('/logo.svg'),
    email: 'contact@lescocottesdediane.fr',
    telephone: '+33770158302',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '46 Rue de la Muette',
      postalCode: '27490',
      addressLocality: 'Clef Vallee d Eure',
      addressCountry: 'FR',
    },
    areaServed: 'Eure, France',
    ...(socialUrls.length > 0 ? { sameAs: socialUrls } : {}),
    makesOffer: {
      '@type': 'Offer',
      itemOffered: {
        '@type': 'Service',
        name: 'Commande alimentaire en Click & Collect',
      },
    },
  }

  return (
    <main className="flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={getJsonLdScript(localBusinessJsonLd)}
      />

      <section
        aria-labelledby="home-title"
        className={`${sectionClassName} grid gap-8 lg:grid-cols-[minmax(0,600px)_minmax(0,616px)] lg:justify-between lg:gap-16`}
      >
        <div className="flex flex-col items-start gap-6">
          <p className="text-eyebrow font-bold text-raspberry uppercase">
            Les Cocottes de Diane · Eure
          </p>
          <h1 id="home-title" className="font-serif text-h2 lg:text-display">
            Le goût des
            <br />
            choses simples.
          </h1>
          <p className="max-w-120 text-body text-muted">
            Choisissez vos produits en ligne.
            <br />
            Retrouvez-les près de chez vous.
          </p>
          <ButtonLink href={shopRoutes.catalogue} className="w-full sm:w-65">
            Découvrir la boutique
          </ButtonLink>
          <Link
            href={shopRoutes.pickup}
            className="inline-flex items-center gap-2 text-label font-bold text-ink underline-offset-4 hover:underline"
          >
            Comment fonctionne le retrait ?
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>

        <figure className="flex flex-col gap-3">
          <Image
            src="/images/hero-ambiance.jpg"
            alt="Une cocotte mijotée sur une table de cuisine, entourée d’herbes et de pain."
            width={1536}
            height={1024}
            priority
            sizes="(min-width: 1024px) 616px, 100vw"
            className="h-75 w-full rounded-lg object-cover lg:h-130"
          />
          <figcaption className="text-eyebrow font-bold text-muted uppercase">
            Visuel d’ambiance, ne représente pas les produits vendus
          </figcaption>
        </figure>
      </section>

      <section aria-label="Nos services" className="bg-blush">
        <ul className="mx-auto flex w-full max-w-360 flex-col gap-4 p-6 lg:flex-row lg:gap-16 lg:p-10">
          {services.map(({ label, Icon }) => (
            <li key={label} className="flex flex-1 items-center gap-3 text-label font-bold text-ink">
              <Icon aria-hidden="true" className="size-6 shrink-0" strokeWidth={1.5} />
              {label}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="discover-title" className={`${sectionClassName} flex flex-col gap-8`}>
        <SectionIntro
          eyebrow="À découvrir"
          title={<span id="discover-title">À votre table.</span>}
          description="Parcourez les catégories et composez votre panier."
          aside={
            <Link
              href={shopRoutes.catalogue}
              className="inline-flex shrink-0 items-center gap-2 text-label font-bold text-ink underline-offset-4 hover:underline lg:w-62.5"
            >
              Toute la boutique
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </Link>
          }
        />
        <ShopClient articles={articles} variant="preview" />
      </section>

      <section aria-labelledby="editorial-title" className="bg-ink text-cream">
        <div className={`${sectionClassName} grid gap-8 lg:grid-cols-[520px_minmax(0,680px)] lg:justify-between lg:gap-20`}>
          <div className="flex flex-col gap-4">
            <p className="text-eyebrow font-bold uppercase">Un commerce à portée de main</p>
            <h2 id="editorial-title" className="font-serif text-h2 lg:text-h1">
              Le plaisir de choisir.
              <br />
              La simplicité
              <br />
              du retrait.
            </h2>
          </div>
          <ol className="flex flex-col gap-8">
            {orderSteps.map((step, index) => (
              <li key={step.title} className="flex flex-col gap-2">
                <h3 className="font-serif text-h3">
                  {String(index + 1).padStart(2, '0')} / {step.title}
                </h3>
                <p className="text-body">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="local-title" className={`${sectionClassName} flex flex-col items-start gap-8`}>
        <SectionIntro
          eyebrow="Tout simplement, local"
          title={<span id="local-title">On se retrouve bientôt.</span>}
          description="Les Cocottes de Diane, à Clef Vallée d’Eure. Retrouvez les points de retrait disponibles au moment de votre commande."
        />
        <ButtonLink href={shopRoutes.pickup} appearance="secondary" className="w-full sm:w-75">
          Voir les modalités de retrait
        </ButtonLink>
      </section>
    </main>
  )
}
