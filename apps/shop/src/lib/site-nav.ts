// Central storefront routes. The cart entry moves to /panier with redesign lot 3.
export const shopRoutes = {
  home: '/',
  catalogue: '/boutique',
  cart: '/boutique',
  checkout: '/checkout',
  pickup: '/click-and-collect',
  tracking: '/suivi',
} as const

export const contactEmail = 'contact@lescocottesdediane.fr'

export const mainNavigation = [
  { href: shopRoutes.catalogue, label: 'La boutique', match: shopRoutes.catalogue },
  { href: shopRoutes.pickup, label: 'Comment retirer ?', match: shopRoutes.pickup },
  { href: shopRoutes.tracking, label: 'Suivre ma commande', match: shopRoutes.tracking },
] as const
