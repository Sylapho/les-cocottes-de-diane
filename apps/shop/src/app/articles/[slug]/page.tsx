import { notFound, permanentRedirect } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { getShopArticles } from '@/lib/api'
import { formatCurrencyFromCents } from '@/lib/money'
import {
  getAbsoluteShopUrl,
  getArticleIdFromSlug,
  getArticleImageUrl,
  getArticlePath,
  getArticleSeoDescription,
  getArticleSlug,
  getJsonLdScript,
  siteName,
} from '@/lib/seo'
import { getImageUrl } from '@/lib/image-url'
import { getArticleCategory } from '@/lib/article-categories'
import { isArticleAvailable } from '@/lib/catalogue'
import { shopRoutes } from '@/lib/site-nav'
import ProductPurchase from '@/components/shop/product-purchase'
import { ButtonLink } from '@/components/ui/button'
import { AvailabilityBadge } from '@/components/ui/availability-badge'
import { Feedback } from '@/components/ui/feedback'
import { CookingPot } from 'lucide-react'

type ArticlePageProps = {
  params: Promise<{
    slug: string
  }>
}

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params
  const article = await getArticleBySlug(slug)

  if (!article) {
    return {
      title: 'Article introuvable',
      robots: {
        index: false,
        follow: false,
      },
    }
  }

  const description = getArticleSeoDescription(article)
  const canonicalPath = getArticlePath(article)
  const imageUrl = getArticleImageUrl(article)

  return {
    title: article.nom,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: 'website',
      title: article.nom,
      description,
      url: getAbsoluteShopUrl(canonicalPath),
      images: [
        {
          url: imageUrl,
          alt: article.nom,
        },
      ],
    },
  }
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params
  const article = await getArticleBySlug(slug)

  if (!article) {
    notFound()
  }

  const canonicalPath = getArticlePath(article)

  if (slug !== getArticleSlug(article)) {
    permanentRedirect(canonicalPath)
  }

  const description = getArticleSeoDescription(article)
  const imageUrl = getArticleImageUrl(article)
  const displayImageUrl = getImageUrl(article.imageUrl)
  const category = getArticleCategory(article.category)
  const available = isArticleAvailable(article)
  const details = [
    { id: 'product-description', title: 'Description', content: article.description },
    { id: 'product-ingredients', title: 'Ingrédients', content: article.ingredients },
    { id: 'product-allergens', title: 'Allergènes', content: article.allergenes },
  ].filter((detail): detail is typeof detail & { content: string } =>
    Boolean(detail.content?.trim()),
  )
  const articleUrl = getAbsoluteShopUrl(canonicalPath)
  const availability =
    available
      ? 'https://schema.org/InStock'
      : 'https://schema.org/OutOfStock'
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: article.nom,
    description,
    image: imageUrl,
    sku: String(article.id),
    brand: {
      '@type': 'Brand',
      name: siteName,
    },
    offers: {
      '@type': 'Offer',
      url: articleUrl,
      priceCurrency: 'EUR',
      price: (article.prixCents / 100).toFixed(2),
      availability,
      itemCondition: 'https://schema.org/NewCondition',
      seller: {
        '@type': 'LocalBusiness',
        name: siteName,
      },
    },
  }
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Boutique',
        item: getAbsoluteShopUrl(shopRoutes.catalogue),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: article.nom,
        item: articleUrl,
      },
    ],
  }

  return (
    <main className="mx-auto flex w-full max-w-360 flex-1 flex-col gap-8 px-5 py-10 lg:p-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={getJsonLdScript(productJsonLd)}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={getJsonLdScript(breadcrumbJsonLd)}
      />

      <nav aria-label="Fil d'Ariane" className="text-small text-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href={shopRoutes.catalogue} className="underline-offset-4 hover:underline">
              Boutique
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>{category.name}</li>
        </ol>
      </nav>

      <article className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-16">
        <div className="relative flex aspect-square w-full shrink-0 items-center justify-center overflow-hidden rounded-lg bg-sand lg:aspect-640/600 lg:w-1/2">
          {displayImageUrl ? (
            <Image
              src={displayImageUrl}
              alt={article.nom}
              fill
              sizes="(min-width: 1024px) 640px, 100vw"
              className="object-cover"
              priority
            />
          ) : (
            <CookingPot
              aria-hidden="true"
              className="size-20 text-ink"
              strokeWidth={1}
            />
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <p className="text-eyebrow font-bold uppercase text-raspberry">{category.name}</p>
          <h1 className="font-serif text-h2 text-ink lg:text-h1">{article.nom}</h1>
          <div className="flex flex-col gap-2">
            <p className="text-price font-bold text-ink tabular-nums">
              {formatCurrencyFromCents(article.prixCents)}
            </p>
            <p className="text-small text-muted">Prix TTC</p>
          </div>
          <AvailabilityBadge status={available ? 'available' : 'unavailable'} />

          <ProductPurchase
            article={{ id: article.id, nom: article.nom, stock: article.stock }}
          />

          {details.map((detail) => (
            <section
              key={detail.title}
              aria-labelledby={detail.id}
              className="flex flex-col gap-6 border-t border-line pt-6"
            >
              <h2 id={detail.id} className="text-label font-bold text-ink">
                {detail.title}
              </h2>
              <p className="whitespace-pre-line text-body text-muted">{detail.content}</p>
            </section>
          ))}

          <Feedback>Le lieu et la date de retrait sont choisis lors de la commande.</Feedback>
        </div>
      </article>

      <ButtonLink
        href={shopRoutes.catalogue}
        appearance="secondary"
        className="w-full sm:w-70"
      >
        Voir tous les produits
      </ButtonLink>
    </main>
  )
}

async function getArticleBySlug(slug: string) {
  const articleId = getArticleIdFromSlug(slug)

  if (!articleId) return null

  const articles = await getShopArticles()

  return articles.find((article) => article.id === articleId) ?? null
}
