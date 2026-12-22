import type { CSSProperties } from 'react'
import { Brand, Icon, Photo, btn, wrap } from '../../shared/ui/Interface'
import { brl, type Product, type StoreBanner, type StoreTheme } from './model'

type Props = {
  storeName: string
  storePath: string
  products: Product[]
  banner?: StoreBanner
  presentation: Record<string, unknown>
  theme?: StoreTheme
  showFeatured: boolean
  showCatalog: boolean
  cartCount: number
  notice: string
  onAddToBag: (product: Product) => void
  onOpenBag: () => void
}

const copy = (value: unknown, fallback: string) => typeof value === 'string' && value.trim() ? value : fallback

export default function FoodShowcase({ storeName, storePath, products, banner, presentation, theme, showFeatured, showCatalog, cartCount, notice, onAddToBag, onOpenBag }: Props) {
  const title = copy(banner?.title || presentation.heroTitle, "Fresh\nChef's Specials").replaceAll('{storeName}', storeName)
  const subtitle = copy(banner?.subtitle || presentation.heroSubtitle, 'Pães artesanais, massas feitas à mão e pratos preparados na hora.').replaceAll('{storeName}', storeName)
  const heroEyebrow = copy(presentation.heroEyebrow, storeName)
  const catalogTitle = copy(presentation.catalogTitle, 'House Favorites')
  const catalogSubtitle = copy(presentation.catalogSubtitle, 'Tap Quick Order on any dish to build your table order.')
  const fullMenuTitle = copy(presentation.fullMenuTitle, 'Full Menu')
  const fullMenuSubtitle = copy(presentation.fullMenuSubtitle, 'Explore the complete menu.')
  const headerAction = copy(presentation.headerCtaLabel, 'Ready in 20 min')
  const heroAction = copy(presentation.heroCtaLabel, 'Browse Menu')
  const cardAction = copy(presentation.ctaLabel, 'Quick Order')
  const background = theme?.backgroundColor || '#fbf6ef'
  const surface = theme?.surfaceColor || '#fffdf9'
  const text = theme?.textColor || '#281b15'
  const primary = theme?.primaryColor || '#bd1e18'
  const secondary = theme?.secondaryColor || '#28150f'
  const accent = theme?.accentColor || '#c91e18'
  const style = {
    '--food-background': background,
    '--food-surface': surface,
    '--food-text': text,
    '--food-primary': primary,
    '--food-secondary': secondary,
    '--food-accent': accent,
  } as CSSProperties
  const titleLines = title.split('\n').filter(Boolean)
  const featuredProducts = products.filter(product => product.destaque)
  const catalogProducts = showFeatured && featuredProducts.length ? products.filter(product => !product.destaque) : products
  const renderCards = (items: Product[]) => items.map(product => {
    const badge = copy(product.atributos.badge, product.destaque ? 'Featured' : '')
    const details = copy(product.atributos.meta, [product.atributos.tempo, product.atributos.tipo].filter(value => typeof value === 'string' && value.trim()).join(' · '))
    return <article key={product.id} className="group overflow-hidden rounded-2xl border border-[color:var(--food-primary)]/10 bg-[color:var(--food-surface)] shadow-[0_8px_26px_#3b20130c] transition duration-200 hover:-translate-y-1 hover:shadow-[0_18px_42px_#3b20131b]">
      <div className="relative aspect-[1.42] overflow-hidden bg-[color:var(--food-secondary)]/10">
        <Photo src={product.foto} alt={product.nome} className="transition duration-500 group-hover:scale-[1.035]" />
        {badge && <span className="absolute top-3 left-3 rounded-full bg-[color:var(--food-primary)] px-3 py-1.5 text-[10px] font-extrabold tracking-wide text-white uppercase shadow">{badge}</span>}
        {product.preco !== undefined && <span className="absolute right-3 bottom-3 rounded-xl bg-white px-3 py-2 text-sm font-extrabold text-[color:var(--food-text)] shadow-lg">{brl(product.preco)}</span>}
      </div>
      <div className="flex min-h-[190px] flex-col p-4 sm:p-5">
        <h3 className="font-display text-xl leading-tight font-bold sm:text-[22px]">{product.nome}</h3>
        <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[color:var(--food-text)]/65">{product.descricao}</p>
        {details && <p className="mt-2 text-xs font-bold tracking-wide text-[color:var(--food-primary)]">{details}</p>}
        <button type="button" disabled={product.esgotado} onClick={() => onAddToBag(product)} className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-[color:var(--food-primary)] px-4 text-sm font-extrabold text-white transition hover:brightness-90 disabled:cursor-not-allowed disabled:opacity-50">
          <Icon name="plus" className="size-4" />{product.esgotado ? 'Indisponível' : cardAction}
        </button>
      </div>
    </article>
  })

  return <div className="food-showcase min-h-screen" style={style}>
    <header className="sticky top-0 z-30 border-b border-black/10 bg-[color:var(--food-surface)]/95 text-[color:var(--food-text)] shadow-sm backdrop-blur-xl">
      <div className={`${wrap} flex min-h-[58px] items-center justify-between gap-4 sm:min-h-[72px]`}>
        <Brand href={storePath} name={storeName} light descriptor={copy(presentation.segmentLabel, 'DIGITAL MENU')} logoSrc={theme?.logoUrl || '/fotos/padaria-modelo.svg'} />
        <p className="hidden items-center gap-2 text-sm text-[color:var(--food-secondary)]/75 md:flex"><Icon name="grid" className="size-4" />{copy(presentation.segmentLabel, 'Wood-Fired Kitchen · Pickup & Delivery')}</p>
        <span className="shrink-0 rounded-full bg-[color:var(--food-primary)] px-3 py-2 text-xs font-extrabold text-white sm:px-4 sm:text-sm">{headerAction}</span>
      </div>
    </header>

    <main>
      <section className="relative isolate flex min-h-[320px] items-center overflow-hidden bg-[color:var(--food-secondary)] text-white sm:min-h-[390px] lg:min-h-[440px]">
        {banner?.imageUrl && <Photo src={banner.imageUrl} alt={title.replaceAll('\n', ' ')} className="absolute inset-0 -z-20 object-cover object-center" />}
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#21150ff0_0%,#21150fc9_32%,#21150f57_67%,#21150f20_100%)]" />
        <div className={`${wrap} w-full py-14 sm:py-18 lg:py-20`}>
          <p className="mb-5 flex items-center gap-3 text-xs font-extrabold tracking-[.16em] text-white uppercase"><span className="h-px w-7 bg-[color:var(--food-accent)]" />{heroEyebrow}</p>
          <h1 className="max-w-3xl font-display text-[clamp(2.6rem,6vw,5rem)] leading-[.99] font-bold tracking-[-.035em]">
            {titleLines.map((line, index) => <span key={`${line}-${index}`} className={`block ${index > 0 ? 'italic' : ''}`}>{line}</span>)}
          </h1>
          <p className="mt-5 max-w-lg text-sm leading-relaxed text-white/85 sm:text-base">{subtitle}</p>
          <a href={showCatalog && catalogProducts.length ? '#food-menu' : '#food-featured'} className={`${btn} mt-6 min-h-11 rounded-xl bg-white px-5 text-sm font-bold text-[color:var(--food-primary)] shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl`}>
            {heroAction}<Icon name="down" className="size-4" />
          </a>
        </div>
      </section>

      {showFeatured && <section id="food-featured" className="min-h-[420px] bg-[color:var(--food-background)] px-4 py-12 text-[color:var(--food-text)] sm:px-8 sm:py-16 lg:px-12" aria-labelledby="food-featured-title">
        <div className="mx-auto w-full max-w-[1320px]">
          <div className="mb-8 text-center sm:mb-10">
            <div className="mb-3 flex items-center justify-center gap-3 text-[color:var(--food-primary)]"><span className="h-px w-8 bg-[color:var(--food-primary)]/20"/><Icon name="grid" className="size-4"/><span className="h-px w-8 bg-[color:var(--food-primary)]/20"/></div>
            <h2 id="food-featured-title" className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{catalogTitle}</h2>
            <p className="mt-2 text-sm text-[color:var(--food-text)]/65 sm:text-base">{catalogSubtitle}</p>
          </div>
          {featuredProducts.length ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6">{renderCards(featuredProducts)}</div> : <div className="grid min-h-40 place-content-center rounded-2xl border border-dashed border-[color:var(--food-primary)]/20 bg-[color:var(--food-surface)] px-6 text-center"><h3 className="font-display text-2xl font-bold">{copy(presentation.emptyTitle, 'Novidades saindo do forno')}</h3><p className="mt-2 text-sm text-[color:var(--food-text)]/65">{copy(presentation.emptyText, `${storeName} está preparando o cardápio.`)}</p></div>}
        </div>
      </section>}
      {showCatalog && catalogProducts.length > 0 && <section id="food-menu" className="border-t border-[color:var(--food-primary)]/10 bg-[color:var(--food-background)] px-4 py-12 text-[color:var(--food-text)] sm:px-8 sm:py-16 lg:px-12" aria-labelledby="food-menu-title">
        <div className="mx-auto w-full max-w-[1320px]">
          <div className="mb-8 text-center sm:mb-10"><p className="mb-2 text-xs font-extrabold tracking-[.16em] text-[color:var(--food-primary)] uppercase">{copy(presentation.menuEyebrow, 'EXPLORE')}</p><h2 id="food-menu-title" className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{fullMenuTitle}</h2><p className="mt-2 text-sm text-[color:var(--food-text)]/65 sm:text-base">{fullMenuSubtitle}</p></div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6">{renderCards(catalogProducts)}</div>
        </div>
      </section>}
    </main>

    <div className="fixed right-4 bottom-4 z-20 flex flex-col items-end gap-2 sm:right-7 sm:bottom-6">
      {notice && <div role="status" className="rounded-xl bg-[color:var(--food-secondary)] px-4 py-2 text-sm font-bold text-white shadow-lg">{notice}</div>}
      <button type="button" onClick={onOpenBag} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[color:var(--food-secondary)] px-4 text-sm font-bold text-white shadow-[0_6px_24px_#2c160f45]">
        <Icon name="bag" className="size-4" />{copy(presentation.cartLabel, 'Order')}<span className="grid min-h-6 min-w-6 place-items-center rounded-full bg-[color:var(--food-primary)] px-1 text-xs font-black text-white">{cartCount}</span>
      </button>
    </div>
  </div>
}
