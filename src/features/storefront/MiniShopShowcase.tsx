import { useState } from 'react'
import { Icon, wrap } from '../../shared/ui/Interface'
import { brl, wa, type Product, type StoreBanner, type StoreTheme, type TemplateField } from './model'

function luminance(color: string) {
  const hex = color.replace('#', '')
  if (!/^[\da-f]{6}$/i.test(hex)) return 1
  const channels = [0, 2, 4].map(index => parseInt(hex.slice(index, index + 2), 16) / 255).map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4)
  return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722
}

function readableColor(background: string, preferred?: string) {
  const contrast = (foreground: string) => {
    const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a)
    return (light + .05) / (dark + .05)
  }
  if (preferred && contrast(preferred) >= 4.5) return preferred
  return contrast('#1f1629') >= contrast('#ffffff') ? '#1f1629' : '#ffffff'
}

function configured(presentation: Record<string, unknown>, key: string, fallback: string) {
  const value = presentation[key]
  return typeof value === 'string' && value.trim() ? value.trim() : fallback
}

function productAttribute(product: Product, fields: TemplateField[], matcher: RegExp) {
  const match = Object.entries(product.atributos).find(([key, value]) => {
    if (value === '' || value === null || value === undefined) return false
    const label = fields.find(field => field.key === key)?.label || key
    return matcher.test(label)
  })
  return match ? String(match[1]) : ''
}

function MiniProductCard({ product, fields, add, ctaLabel, communityLabel, colors }: {
  product: Product
  fields: TemplateField[]
  add: (product: Product) => void
  ctaLabel: string
  communityLabel: string
  colors: { primary: string; primaryText: string; accent: string; accentText: string; text: string; mutedText: string; surface: string; border: string }
}) {
  const customBadge = productAttribute(product, fields, /etiqueta|badge/i)
  const points = productAttribute(product, fields, /ponto|point/i)
  const badge = customBadge || (product.destaque ? 'Bestseller' : product.categoria)
  const warmBadge = /host|seleção|escolha/i.test(badge)
  return <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-[18px] border transition duration-200 hover:-translate-y-1" style={{ backgroundColor: colors.surface, borderColor: colors.border, boxShadow: '0 8px 24px color-mix(in srgb, #1f1629 5%, transparent)' }}>
    <div className="relative h-[220px] overflow-hidden" style={{ backgroundColor: `color-mix(in srgb, ${colors.primary} 8%, ${colors.surface})` }}>
      {product.foto ? <img src={product.foto} alt={product.nome} className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.035]" /> : <div className="grid size-full place-items-center" style={{ color: colors.primary }}><Icon name="wheat" className="size-10" /></div>}
      <span className="absolute top-3 left-3 rounded-full px-3 py-1 text-[11px] font-semibold uppercase" style={{ backgroundColor: warmBadge ? colors.accent : colors.primary, color: warmBadge ? colors.accentText : colors.primaryText }}>{badge}</span>
      {product.preco !== undefined && <span className="absolute right-3 bottom-3 rounded-full px-3.5 py-1.5 font-mono text-sm font-semibold tabular-nums shadow-sm" style={{ backgroundColor: colors.surface, color: colors.text }}>{brl(product.preco)}</span>}
    </div>
    <div className="flex flex-1 flex-col gap-1.5 p-5 sm:p-6">
      <h3 className="font-display text-[21px] font-semibold leading-tight" style={{ color: colors.text }}>{product.nome}</h3>
      <p className="text-sm leading-relaxed" style={{ color: colors.mutedText }}>{product.descricao}</p>
      {points && <p className="mt-1 font-mono text-xs font-medium tabular-nums" style={{ color: colors.accent }}>{points.startsWith('+') ? points : `+${points}`} {communityLabel}</p>}
      <button type="button" disabled={product.esgotado} onClick={() => add(product)} className="mt-auto inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-4 pt-2 text-sm font-semibold transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50" style={{ backgroundColor: colors.primary, color: colors.primaryText }}>
        <Icon name="plus" className="size-4" />{product.esgotado ? 'Indisponível' : ctaLabel}
      </button>
    </div>
  </article>
}

export default function MiniShopShowcase({ storeName, storePath, products, fields, banner, presentation, theme, phone, cartCount, notice, showCatalog, onAddToBag, onOpenBag }: {
  storeName: string
  storePath: string
  products: Product[]
  fields: TemplateField[]
  banner?: StoreBanner
  presentation: Record<string, unknown>
  theme?: StoreTheme
  phone: string
  cartCount: number
  notice: string
  showCatalog: boolean
  onAddToBag: (product: Product) => void
  onOpenBag: () => void
}) {
  const [contactNotice, setContactNotice] = useState('')
  const primary = theme?.primaryColor || '#be185d'
  const secondary = theme?.secondaryColor || '#1f1629'
  const accent = theme?.accentColor || '#c2410c'
  const background = theme?.backgroundColor || '#fffbf7'
  const surface = theme?.surfaceColor || '#ffffff'
  const text = readableColor(surface, theme?.textColor || '#1f1629')
  const primaryText = readableColor(primary)
  const accentText = readableColor(accent)
  const border = `color-mix(in srgb, ${primary} 12%, ${surface})`
  const mutedText = `color-mix(in srgb, ${text} 67%, ${surface})`
  const colors = { primary, primaryText, accent, accentText, text, mutedText, surface, border }
  const heroTitle = (banner?.title?.trim() || configured(presentation, 'heroTitle', 'Radiant\nCommunity Picks')).replaceAll('{storeName}', storeName)
  const titleLines = heroTitle.split('\n')
  const heroSubtitle = (banner?.subtitle?.trim() || configured(presentation, 'heroSubtitle', 'Conheça uma seleção de produtos escolhidos para o seu dia a dia.')).replaceAll('{storeName}', storeName)
  const heroEyebrow = configured(presentation, 'heroEyebrow', storeName)
  const catalogTitle = configured(presentation, 'catalogTitle', 'Favoritos da coleção')
  const catalogSubtitle = configured(presentation, 'catalogSubtitle', 'Uma seleção especial da nossa comunidade.')
  const segmentLabel = configured(presentation, 'segmentLabel', 'Coleção independente de cuidados e bem-estar')
  const headerCtaLabel = configured(presentation, 'headerCtaLabel', 'Conhecer a coleção')
  const heroCtaLabel = configured(presentation, 'heroCtaLabel', 'Ver catálogo')
  const ctaLabel = configured(presentation, 'ctaLabel', 'Adicionar à sacola')
  const communityLabel = configured(presentation, 'communityPointsLabel', 'pontos da comunidade')
  const profileName = configured(presentation, 'profileName', storeName)
  const profileTitle = configured(presentation, 'profileTitle', 'Parceira da marca')
  const profileMeta = configured(presentation, 'profileMeta', '')
  const profileMessage = configured(presentation, 'profileMessage', 'Conheça minha seleção. Se quiser ajuda para escolher, fale comigo.')
  const profileCtaLabel = configured(presentation, 'profileCtaLabel', 'Enviar mensagem')
  const profileImage = configured(presentation, 'profileImageUrl', theme?.logoUrl || '')
  const heroImage = banner?.imageUrl || 'https://lh3.googleusercontent.com/aida/ALJJyrBDHy1jLFvJ0yqGzF2q4Q6DKRbAK5MxWbjQS6aYS6ZJ15T5Q4iq1IF7JgH85WSjIoqO1F9jNENBXfnS0aWGpYs2aJwKhQDU23vRYFSLVBR5PPjV1s4JkKpmp2kYJtVNML0skGhYt9kSeUUVeIw7lXOw_en0M6UkuVsnziGsB_RMMtcbgNQmGpmpDTpynaKYQiw_23pyPOeUnwxojscM6vUVFSnT-NMpsiJqs8nzUYAlzGOA8mE'
  const themeStyle = {
    backgroundColor: background,
    color: text,
    '--color-vinho': primary,
    '--color-cafe': secondary,
    '--color-forno': secondary,
    '--color-ouro': accent,
    '--color-creme': surface,
    '--color-papel': surface,
    '--color-salvia': background,
    '--color-salvia-forte': `color-mix(in srgb, ${background} 82%, ${secondary})`,
    '--color-tinta': text,
    '--color-casca': mutedText,
    '--color-linha': border,
    '--store-primary': primary,
    '--store-primary-text': primaryText,
    '--store-secondary': secondary,
    '--store-secondary-text': readableColor(secondary),
    '--store-accent': accent,
    '--store-accent-text': accentText,
  } as React.CSSProperties

  return <div className="minishop-showcase min-h-screen" style={themeStyle}>
    <header className="sticky top-0 z-30 border-b" style={{ backgroundColor: `color-mix(in srgb, ${surface} 96%, transparent)`, borderColor: border }}>
      <div className={`${wrap} flex min-h-[72px] items-center justify-between gap-4 py-3`}>
        <a href={storePath} className="flex min-w-0 items-center gap-2.5" aria-label={`${storeName}, início`}>
          {theme?.logoUrl ? <img src={theme.logoUrl} alt="" className="size-9 rounded-full border object-contain p-1" style={{ borderColor: border, backgroundColor: `color-mix(in srgb, ${primary} 8%, ${surface})` }} /> : <span className="grid size-9 shrink-0 place-items-center rounded-full border" style={{ borderColor: border, backgroundColor: `color-mix(in srgb, ${primary} 8%, ${surface})`, color: primary }}><Icon name="wheat" className="size-5" /></span>}
          <span className="min-w-0"><span className="block truncate font-display text-lg font-semibold leading-none sm:text-[21px]" style={{ color: text }}>{storeName}</span><span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[.13em]" style={{ color: mutedText }}>{configured(presentation, 'brandDescriptor', 'COMMUNITY VITRINE')}</span></span>
        </a>
        <span className="hidden items-center gap-2 text-sm md:flex" style={{ color: mutedText }}><Icon name="grid" className="size-4" />{segmentLabel}</span>
        <a href="#catalog" className="inline-flex min-h-10 shrink-0 items-center rounded-full px-4 text-sm font-semibold transition hover:opacity-90" style={{ backgroundColor: primary, color: primaryText }}>{headerCtaLabel}</a>
      </div>
    </header>

    <section className="relative isolate flex min-h-[390px] items-center overflow-hidden border-b sm:min-h-[440px]" style={{ backgroundColor: secondary, borderColor: border, color: '#fff' }}>
      <img src={heroImage} alt={banner?.title || `Seleção de produtos de ${storeName}`} className="absolute inset-0 -z-20 size-full object-cover" />
      <div className="absolute inset-0 -z-10" style={{ backgroundImage: `linear-gradient(90deg, color-mix(in srgb, ${secondary} 92%, transparent) 0%, color-mix(in srgb, ${primary} 70%, transparent) 52%, color-mix(in srgb, ${secondary} 16%, transparent) 100%)` }} />
      <div className={`${wrap} w-full py-14 sm:py-20`}>
        <div className="max-w-[560px]">
          <p className="mb-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-[.14em] text-white"><span className="h-px w-6 bg-white/80" />{heroEyebrow}</p>
          <h1 className="font-display text-[clamp(2.5rem,5.5vw,3.35rem)] font-bold leading-[1.08] tracking-tight text-white">
            {titleLines.map((line, index) => <span key={`${line}-${index}`} className={`block ${index > 0 ? 'italic font-semibold' : ''}`}>{line}</span>)}
          </h1>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-white/90 sm:text-base">{heroSubtitle}</p>
          <a href="#catalog" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold transition hover:opacity-90" style={{ color: primary }}>{heroCtaLabel}<Icon name="down" className="size-4" /></a>
        </div>
      </div>
    </section>

    <main id="catalog" className={`${wrap} flex flex-col gap-8 py-8 sm:gap-9 sm:py-10`}>
      <section className="flex flex-col items-start justify-between gap-5 rounded-[18px] border p-5 sm:flex-row sm:items-center sm:p-6" style={{ backgroundColor: surface, borderColor: border }} aria-label="Perfil da consultora">
        <div className="flex min-w-0 items-center gap-4 sm:gap-6">
          {profileImage ? <img src={profileImage} alt={profileName} className="size-16 shrink-0 rounded-full border-2 object-cover sm:size-20" style={{ borderColor: primary }} /> : <span className="grid size-16 shrink-0 place-items-center rounded-full border-2 font-display text-2xl font-semibold sm:size-20" style={{ borderColor: primary, backgroundColor: `color-mix(in srgb, ${primary} 8%, ${surface})`, color: primary }}>{profileName.slice(0, 1).toUpperCase()}</span>}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <h2 className="font-display text-xl font-semibold sm:text-[23px]" style={{ color: text }}>{profileName}</h2>
              <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold" style={{ backgroundColor: `color-mix(in srgb, ${primary} 8%, ${surface})`, color: primary }}><span className="size-2 rounded-full" style={{ backgroundColor: accent }} />{profileTitle}</span>
              {profileMeta && <span className="font-mono text-xs tabular-nums" style={{ color: mutedText }}>{profileMeta}</span>}
            </div>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed" style={{ color: mutedText }}>{profileMessage}</p>
          </div>
        </div>
        {phone ? <a href={wa(phone)} target="_blank" rel="noreferrer" className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition hover:border-current" style={{ backgroundColor: background, borderColor: border, color: text }}><span style={{ color: primary }}><Icon name="whatsapp" className="size-4" /></span>{profileCtaLabel}</a> : <button type="button" onClick={() => setContactNotice('Configure o WhatsApp para receber mensagens nesta vitrine.')} className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition hover:border-current" style={{ backgroundColor: background, borderColor: border, color: text }}><Icon name="whatsapp" className="size-4" />{profileCtaLabel}</button>}
      </section>

      {showCatalog && <section aria-labelledby="minishop-catalog-title">
        <header className="mb-7 flex flex-col items-center gap-2 text-center sm:mb-8">
          <div className="mb-1 flex items-center gap-3" style={{ color: primary }}><span className="h-px w-8" style={{ backgroundColor: border }} /><Icon name="grid" className="size-4" /><span className="h-px w-8" style={{ backgroundColor: border }} /></div>
          <h2 id="minishop-catalog-title" className="font-display text-[30px] font-semibold leading-tight tracking-tight sm:text-[36px]" style={{ color: text }}>{catalogTitle}</h2>
          <p className="max-w-md text-sm leading-relaxed" style={{ color: mutedText }}>{catalogSubtitle}</p>
        </header>
        {products.length ? <div className="grid items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {products.map(product => <MiniProductCard key={product.id} product={product} fields={fields} add={onAddToBag} ctaLabel={ctaLabel} communityLabel={communityLabel} colors={colors} />)}
        </div> : <div className="rounded-[18px] border p-8 text-center" style={{ backgroundColor: surface, borderColor: border }}>A seleção da loja será apresentada aqui em breve.</div>}
      </section>}
    </main>

    <div className="fixed right-4 bottom-4 z-30 flex flex-col items-end gap-2 sm:right-6 sm:bottom-6">
      {(notice || contactNotice) && <p role="status" className="rounded-xl px-4 py-2 text-sm font-semibold shadow-lg" style={{ backgroundColor: surface, color: text }}>{contactNotice || notice}</p>}
      <button type="button" onClick={onOpenBag} className="inline-flex min-h-12 items-center gap-2 rounded-full px-4 text-sm font-semibold shadow-xl transition hover:-translate-y-0.5" style={{ backgroundColor: secondary, color: readableColor(secondary) }}>
        <Icon name="bag" className="size-4" />Sacola<span className="grid size-6 place-items-center rounded-full px-1 text-xs font-bold tabular-nums" style={{ backgroundColor: primary, color: primaryText }}>{cartCount}</span>
      </button>
    </div>
  </div>
}
