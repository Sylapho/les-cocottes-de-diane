---
name: "Les Cocottes de Diane — Boutique"
description: "Une épicerie éditoriale, chaleureuse et directe : choisir en ligne, retirer près de chez soi."
source: "Figma « Les Cocottes de Diane — Front Office Redesign » (pages Creative Direction et Design System)"
colors:
  ink: "#49263c"
  muted: "#735e6b"
  raspberry: "#d8166a"
  raspberry-dark: "#af1055"
  blush: "#fbe2ed"
  sand: "#f3e8ee"
  cream: "#fff7fb"
  paper: "#ffffff"
  line: "#dcc6d1"
  error: "#9c2b24"
typography:
  display:
    fontFamily: "DM Serif Display"
    fontSize: "5rem"
    fontWeight: 400
    lineHeight: "5.25rem"
  h1:
    fontFamily: "DM Serif Display"
    fontSize: "3.5rem"
    fontWeight: 400
    lineHeight: "3.875rem"
  h2:
    fontFamily: "DM Serif Display"
    fontSize: "2.5rem"
    fontWeight: 400
    lineHeight: "2.875rem"
  h3:
    fontFamily: "DM Serif Display"
    fontSize: "1.75rem"
    fontWeight: 400
    lineHeight: "2.125rem"
  price:
    fontFamily: "DM Sans"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: "1.875rem"
  eyebrow:
    fontFamily: "DM Sans"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: "1.125rem"
  body:
    fontFamily: "DM Sans"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: "1.5625rem"
  small:
    fontFamily: "DM Sans"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: "1.3125rem"
  label:
    fontFamily: "DM Sans"
    fontSize: "0.875rem"
    fontWeight: 700
    lineHeight: "1.25rem"
rounded:
  badge: "4px"
  control: "8px"
  card: "8px"
  chip: "9999px"
spacing:
  scale: [4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96]
components:
  button-primary:
    backgroundColor: "{colors.raspberry}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "16px"
    height: "52px"
  button-primary-hover:
    backgroundColor: "{colors.raspberry-dark}"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    border: "1px {colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
  button-tertiary:
    textColor: "{colors.ink}"
    typography: "{typography.label}"
  button-disabled:
    backgroundColor: "{colors.sand}"
    textColor: "{colors.muted}"
  field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    border: "1px {colors.muted}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "16px"
  chip:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.chip}"
    padding: "12px 24px"
  chip-selected:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  feedback:
    backgroundColor: "{colors.blush}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "16px"
---

# Design System: Les Cocottes de Diane — Boutique

## Overview

**Direction : « Le goût des choses simples. »**

Une boutique de proximité avec un vrai goût du détail : une épicerie éditoriale, chaleureuse et expressive, ancrée dans le rose framboise du logo de Diane. Le blanc rosé, le rose poudré et le prune sombre équilibrent la personnalité de la marque et la lisibilité.

Le mode reste avant tout fonctionnel : choisir, payer, retirer. Les titres en serif portent la voix ; les prix, dates et informations pratiques restent en sans-serif et se lisent sans effort. Le site parle directement des besoins du client, jamais de l'interface (« expérience courte, élégante » est à proscrire).

La source de vérité visuelle est le fichier Figma « Front Office Redesign ». Les tokens sont déclarés dans `src/app/globals.css` (`@theme`) et les composants de base vivent dans `src/components/ui/`.

**Key Characteristics:**

- Titres DM Serif Display, texte DM Sans.
- Une seule couleur d'action : le framboise.
- Surfaces plates, rayons de 8px, aucune ombre décorative.
- Photographies réelles des produits comme preuve principale.
- Aucune règle métier inventée : retrait uniquement, pas de compte client, paiement Stripe externe.

## Colors

Les valeurs normatives figurent dans le frontmatter et dans `@theme` (`bg-ink`, `text-muted`, `bg-raspberry`…).

| Token | Nom Figma affiché | Variable Figma | Usage |
| --- | --- | --- | --- |
| `ink` | Prune | `color-ink` | Titres, texte principal, bordures de bouton secondaire, chip sélectionné, focus |
| `muted` | — | `color-muted` | Texte secondaire, bordure de champ, libellés désactivés |
| `raspberry` | Framboise | `color-red` | Action principale uniquement |
| `raspberry-dark` | — | `color-redDark` | Survol de l'action principale |
| `blush` | Rose poudré | `color-sage` | Bandeaux de service, feedback info/succès, badge disponible |
| `sand` | — | `color-sand` | Fond désactivé, badge indisponible/en attente, placeholders photo |
| `cream` | Blanc rosé | `color-cream` | Fond de page, chip au repos, feedback d'erreur |
| `paper` | Blanc | `color-paper` | Champs, panneaux, cartes |
| `line` | — | `color-line` | Bordures décoratives (contrôle de quantité, listes) |
| `error` | — | `color-error` | Messages et bordures d'erreur |

Les noms de variables Figma (`red`, `sage`, `cream`…) sont hérités d'une ancienne palette ; le code utilise les noms de la colonne « Token ».

**The One Action Color Rule.** Le framboise porte l'action principale. Ne pas l'utiliser pour du texte courant ni introduire une autre couleur vive de même priorité.

**The Status Is More Than Color Rule.** Une rupture, une erreur ou une confirmation conserve toujours un libellé explicite et, si nécessaire, une icône.

### Contrastes mesurés (Figma)

- Texte prune / blanc rosé : 12.27:1
- Texte secondaire / blanc rosé : 5.63:1
- Texte blanc / framboise : 4.95:1
- Texte prune / rose poudré : 10.58:1
- Bordure fonctionnelle / blanc : 5.93:1

## Typography

**Display Font:** DM Serif Display (400), chargée via `next/font` (`--font-dm-serif`, utilitaire `font-serif`)
**Body Font:** DM Sans, chargée via `next/font` (`--font-dm-sans`, utilitaire `font-sans`, police par défaut)

### Hierarchy

- **Display** (`text-display`, 80/84, serif) : code d'erreur (404, 500) uniquement.
- **H1** (`text-h1`, 56/62, serif) : titre de page desktop. Sur mobile, les titres de page passent à 40/46 (`text-h2`).
- **H2** (`text-h2`, 40/46, serif) : titres de section, titre du tiroir panier.
- **H3** (`text-h3`, 28/34, serif) : sous-titres, nom de marque, liens du menu mobile.
- **Price** (`text-price`, 24/30, bold) : totaux et montants de ligne.
- **Body** (`text-body`, 16/25) : texte courant, prix, informations métier.
- **Small** (`text-small`, 14/21) : texte secondaire, badges, aides.
- **Label** (`text-label`, 14/20, bold) : libellés de champs, boutons, chips.
- **Eyebrow** (`text-eyebrow`, 12/18, bold) : label en capitales, framboise, au-dessus d'un titre de page.

**The Clarity Before Flourish Rule.** Les prix, dates, stocks et libellés d'action n'utilisent jamais la serif.

## Layout

- **Desktop 1440** : marges 80px, contenu 1280px, grille 12 colonnes, gouttières 24–32px.
- **Mobile 390** : marges 20px, contenu 350px, grille 4 colonnes ; cartes produit en 2 colonnes de 171px avec gouttière 8px.
- **Espacements** : 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96.
- Les catégories défilent horizontalement sur mobile.
- Pages de commande : formulaire + récapitulatif latéral (432px) sur desktop, empilés sur mobile.

**The Conversion Path Rule.** Sur petit écran, le prix, l'ajout, la quantité, le total et l'accès au panier ne sont jamais relégués derrière une information décorative.

## Elevation & Depth

Pas d'ombre décorative. La hiérarchie passe par le contraste de surface (blanc rosé / blanc / rose poudré / prune) et des bordures de 1px. Seules les couches qui survolent réellement la page (tiroir panier, menu mobile) peuvent porter une ombre.

## Shapes

- 8px pour les contrôles, champs, boutons, cartes et panneaux.
- 4px pour les badges de disponibilité.
- Pilule complète pour les chips de catégorie uniquement.
- Bordure 1px.

## Components

Composants de base dans `src/components/ui/` :

- **`Button` / `ButtonLink`** : `appearance` `primary` | `secondary` | `tertiary`, hauteur minimale 48px (52px rendu). `loading` garde les couleurs normales et affiche « Chargement… ». Désactivé : fond sable, texte atténué.
- **`Field`** : libellé permanent au-dessus, bordure atténuée, focus prune, erreur textuelle liée par `aria-describedby`.
- **`Select`** : `<select>` natif stylé comme `Field`, chevron décoratif. La liste ouverte reste celle du navigateur.
- **`CategoryChip`** : bouton `aria-pressed`, prune quand sélectionné, focus framboise.
- **`AvailabilityBadge`** : `available` (rose poudré), `unavailable` et `pending` (sable).
- **`QuantityControl`** : trois zones de 48px, bordure `line`, boutons désactivables aux bornes.
- **`Feedback`** : `info` / `success` sur rose poudré, `error` en texte erreur sur blanc rosé ; `live` pour l'annoncer aux lecteurs d'écran.

Icônes : `lucide-react`, trait fin, toujours `aria-hidden` lorsqu'un texte accompagne l'icône.

Structure commune (rendue par le layout racine) :

- **`SiteHeader`** (`src/components/layout/`) : logotype, navigation, bouton panier. Sous `lg`, icônes panier et menu (`MobileMenu`, `<dialog>` plein écran). Sur `/checkout`, variante « commande » : cadenas, « Votre commande en toute simplicité », retour au panier.
- **`ShopFooter`** : fond prune, logo, liens pratiques, liens légaux, préférences de mesure d'audience, réseaux sociaux.
- **`CartProvider` / `CartDrawer` / `CartLine`** (`src/components/cart/`) : panier partagé (localStorage via `useSyncExternalStore`) et tiroir `<dialog>` à droite (480px max). Les prix sont rechargés depuis l'API à chaque ouverture.
- **`ErrorState`** : gabarit des pages 404 (`not-found.tsx`) et 500 (`error.tsx`).

Les routes de navigation sont centralisées dans `src/lib/site-nav.ts`.

Catalogue :

- **`SectionIntro`** (`src/components/layout/`) : eyebrow framboise, titre serif (`h1` de page ou `h2` de section), description atténuée, contenu optionnel à droite.
- **`ProductCard`** (`src/components/shop/`) : photo ou icône cocotte sur fond sable, nom (serif sur desktop), catégorie (desktop), prix, bouton « Ajouter + » → « ✓ Ajouté » pendant 2 s, « Indisponible » si le stock est nul. Le nom et la photo mènent à la fiche produit.
- **`ShopClient`** : grille 2 colonnes (mobile) / 4 colonnes (desktop), chips de catégories défilantes, recherche (nom, description, ingrédients, allergènes) en variante `full` ; variante `preview` (accueil) limitée à 4 produits. Logique de tri et de filtre dans `src/lib/catalogue.ts`.

Pages : `/` accueil éditorial (hero, bandeau de services, aperçu du catalogue, étapes de commande, retrait), `/boutique` catalogue complet.

Le visuel du hero (`public/images/hero-ambiance.jpg`) est généré par IA et provisoire ; sa légende indique qu'il ne représente pas les produits vendus.

Fiche produit et panier :

- **Fiche produit** (`/articles/[slug]`) : fil d'Ariane « Boutique / catégorie », photo ou icône cocotte sur fond sable (carrée sur mobile, 640×600 sur desktop), catégorie, nom, prix TTC, badge de disponibilité, puis sections Description, Ingrédients et Allergènes séparées par un filet (une section vide n'est pas affichée).
- **`ProductPurchase`** (`src/components/shop/`) : quantité + « Ajouter au panier », plafonnée par ce qu'il reste avant la limite du panier ; confirmation « C'est ajouté » annoncée avec un lien « Voir mon panier ». Bouton « Indisponible » si le stock est nul.
- **Page panier** (`/panier`, non indexée) : lignes `CartLine` en variante `responsive` (une ligne par produit sur desktop, empilée sur mobile), mention produits frais, « Continuer mes achats », récapitulatif (sous-total, total TTC, « Choisir mon retrait »). Les prix viennent du catalogue chargé côté serveur ; le contenu du panier n'est rendu qu'après hydratation.

Commande :

- **Checkout** (`/checkout`, `CheckoutClient`) : trois étapes numérotées (01 Votre retrait, 02 Vos coordonnées, 03 Validation et paiement) avec `Select` / `Field`, et récapitulatif collant sur desktop (totaux, retrait choisi, lignes du panier, « Payer et confirmer mon retrait »). Le panier est lu dans le store partagé après hydratation (`useIsHydrated`). La logique de commande (règle des 14 h, revalidation de la date à l'envoi, messages d'erreur de l'API) est indépendante de la mise en page.

- **Confirmation** (`/success`) : pastille de validation (paiement confirmé uniquement), « Merci pour votre commande. », référence, `PickupDetails` + récapitulatif (« Total payé » seulement si le paiement est confirmé, sinon « Total TTC »), « Et maintenant ? » avec « Suivre ma commande ».
- **Suivi** (`/suivi?token=`) : titre selon le statut, `OrderProgress` (En préparation → Prête au retrait → Retirée, étape courante en `aria-current="step"`, pas d'étapes pour une commande annulée), `PickupDetails`, lignes de commande, contact, « Actualiser le suivi » (lien rechargeant la page).
- **Annulation** (`/cancel`) et états de repli (lien manquant, commande introuvable, API indisponible) : gabarit `OrderNotice` (intro, message, actions).

Composants dans `src/components/order/` ; libellés de statut, progression et format de date dans `src/lib/order-status.ts`.

Pages éditoriales :

- **Comment retirer ?** (`/click-and-collect`) : « Votre panier, près de chez vous. », quatre étapes numérotées, rappel « retrait uniquement », cartes des points de retrait (`label` + `schedule` venant de l'API ; texte de repli si l'API est indisponible), produits frais, retard de retrait (e-mail de contact), « Découvrir les produits ».
- **Pages légales** (`/mentions-legales`, `/cgv`, `/confidentialite`, `/cookies`) : gabarit `LegalPage` (`src/components/shop/legal-page.tsx`) avec intro « Informations pratiques », navigation entre pages sur fond blush (`LegalNav`, page courante en `aria-current="page"`) et colonne de lecture de 840 px. `LegalSection` : titre H3 + texte muted, séparées par un filet ; `LegalNotice` : encart blush avec icône info (variante `danger` en texte d'erreur). Le texte juridique vit dans chaque page et ne dépend pas de la mise en page.

## Do's and Don'ts

### Do:

- **Do** montrer les photographies réelles des produits ; les visuels d'ambiance générés restent provisoires et doivent être remplacés.
- **Do** garder un focus visible (contour prune 3px) et des cibles tactiles d'au moins 44px.
- **Do** cacher une section produit (ingrédients, allergènes…) quand la donnée est absente plutôt qu'afficher un texte vide.
- **Do** rappeler le lieu, la date et le total avant de quitter la boutique pour Stripe.
- **Do** contrôler WCAG 2.2 AA / RGAA : ordre de lecture, clavier, messages annoncés, textes alternatifs, reflow à 200 %.

### Don't:

- **Don't** ajouter d'ombres, de dégradés ou d'ornements qui concurrencent les produits.
- **Don't** utiliser la serif pour un prix, une date ou un libellé d'action.
- **Don't** décrire l'interface dans les textes ; parler de ce que le client fait (choisir, payer, retirer).
- **Don't** inventer de statut de commande, de promotion, de livraison ou de compte client.
- **Don't** masquer un prix, une indisponibilité, un allergène ou une erreur derrière une couleur seule.
