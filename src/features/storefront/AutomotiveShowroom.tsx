import { useState } from 'react'
import { Icon, Modal, Photo, wrap } from '../../shared/ui/Interface'
import { brl, type Product, type StoreBanner, type StoreTheme, type TemplateField } from './model'

const defaults = { background: '#0f1115', surface: '#181b22', secondary: '#0f1115', muted: '#222631', text: '#f4f4f5', accent: '#d4af37', primary: '#d4af37', border: '#2b303c' }

function luminance(color: string) {
  const hex = color.replace('#', '')
  if (!/^[\da-f]{6}$/i.test(hex)) return 1
  const channels = [0, 2, 4].map(index => parseInt(hex.slice(index, index + 2), 16) / 255).map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4)
  return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722
}
function readableColor(background: string, preferred?: string) {
  const contrast = (foreground: string) => { const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a); return (light + .05) / (dark + .05) }
  if (preferred && contrast(preferred) >= 4.5) return preferred
  return contrast('#17212b') >= contrast('#ffffff') ? '#17212b' : '#ffffff'
}
function createPalette(theme?: StoreTheme) {
  const background = theme?.backgroundColor || defaults.background
  const surface = theme?.surfaceColor || defaults.surface
  const secondary = theme?.secondaryColor || defaults.secondary
  const primary = theme?.primaryColor || defaults.primary
  const accent = theme?.accentColor || defaults.accent
  const text = readableColor(surface, theme?.textColor || defaults.text)
  const onSecondary = readableColor(secondary, theme?.textColor || defaults.text)
  return {
    background, surface, secondary, primary, accent, text, onSecondary,
    muted: `color-mix(in srgb, ${background} 58%, ${surface})`,
    secondaryText: `color-mix(in srgb, ${text} 72%, ${surface})`,
    border: `color-mix(in srgb, ${text} 20%, ${background})`,
    primaryText: readableColor(primary), accentText: readableColor(accent),
  }
}

export function automotiveThemeStyle(theme?: StoreTheme): React.CSSProperties {
  const palette = createPalette(theme)
  return { backgroundColor: palette.background, color: palette.text, '--auto-background': palette.background, '--auto-surface': palette.surface, '--auto-secondary': palette.secondary, '--auto-muted': palette.muted, '--auto-text': palette.text, '--auto-secondary-text': palette.secondaryText, '--auto-accent': palette.accent, '--auto-primary': palette.primary, '--auto-primary-text': palette.primaryText, '--auto-border': palette.border, '--store-secondary': palette.secondary, '--store-secondary-text': palette.onSecondary, '--store-accent': palette.accent } as React.CSSProperties
}

const defaultHero = 'https://lh3.googleusercontent.com/aida/ALJJyrCKyH4w4NTU7nSf2rcW_bMWgyV3Pth5c5p4x9HQl7LJ9NAygm0UYmQ8cUriyrCDb3el217srz8ttO2-1ejtU2A5TrihPtxuMTlLEnLOMIQ75HRFBLg-xhKNXajf4S8ZlcnCWe_Nn9fgNHBKO48xHMhgUmB2WqB8j8FajDGfBNDb2_fnsjyYwZruejbiJEIbgzcxLfETVQqWgITMNFS8qgQX0wWwzY6fkMphmzRo6lRO64jp'

function itemAttributes(product: Product, fields: TemplateField[]) {
  const entries = Object.entries(product.atributos)
    .filter(([, value]) => value !== '' && value !== null && value !== undefined)
    .map(([key, value]) => {
      const definition = fields.find(field => field.key === key)
      const display = definition?.type === 'boolean' ? (value === true || value === 'true' ? 'Verified' : 'Not verified') : String(value)
      return [definition?.label || key.replaceAll('_', ' '), display] as const
    })
    .slice(0, 3)
  if (product.categoria) entries.unshift(['Category', product.categoria])
  return entries.slice(0, 4)
}

function VehicleCard({ product, position, fields, onShortlist, ctaLabel, colors }: { product: Product; position: number; fields: TemplateField[]; onShortlist: (product: Product) => void; ctaLabel: string; colors: ReturnType<typeof createPalette> }) {
  const specs = itemAttributes(product, fields)
  const badge = product.destaque ? 'FEATURED' : position === 1 ? 'LIMITED' : position === 2 ? 'COLLECTOR' : 'SELECTED'
  return <article className="auto-vehicle-card group flex h-full flex-col overflow-hidden rounded-[18px] border transition-colors duration-150" style={{ background: colors.surface, borderColor: colors.border, color: colors.text }}>
    <div className="relative h-56 overflow-hidden" style={{ background: colors.muted }}>
      <Photo src={product.foto} alt={product.nome} className="transition-transform duration-500 group-hover:scale-[1.035]" />
      <span className="absolute top-4 left-4 rounded-full border px-2.5 py-1 text-xs font-semibold uppercase" style={{ background: `color-mix(in srgb, ${colors.background} 92%, transparent)`, borderColor: colors.border, color: colors.accent }}>{badge}</span>
      <span className="absolute right-4 bottom-4 rounded-xl px-4 py-2 font-mono text-sm font-semibold tabular-nums shadow-lg" style={{ background: `color-mix(in srgb, ${colors.background} 94%, transparent)`, border: `1px solid ${colors.border}`, color: colors.text }}>{product.preco === undefined ? 'Price on request' : brl(product.preco)}</span>
    </div>
    <div className="flex flex-1 flex-col p-5 sm:p-6">
      <header className="mb-4"><h3 className="font-display text-2xl font-semibold leading-tight" style={{ color: colors.text }}>{product.nome}</h3><p className="mt-1.5 text-sm leading-relaxed" style={{ color: colors.secondaryText }}>{product.descricao || `${product.categoria} · Personal consultation available`}</p></header>
      {specs.length > 0 && <div className="mb-5 grid grid-cols-2 gap-2">
        {specs.map(([label, value]) => <div key={label} className="flex min-h-[54px] flex-col justify-center gap-1 rounded-lg border px-2.5 py-2" style={{ background: colors.muted, borderColor: colors.border }}><span className="font-auto-label text-[11px] font-semibold uppercase tracking-wide" style={{ color: colors.secondaryText }}>{label}</span><span className="font-auto-mono text-xs font-medium tabular-nums" style={{ color: colors.text }}>{value}</span></div>)}
      </div>}
      <button type="button" onClick={() => onShortlist(product)} className="auto-inquire mt-auto inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border px-4 text-sm font-semibold transition-colors" style={{ background: colors.muted, borderColor: colors.border, color: colors.text }}><Icon name="plus" className="size-4" /> {ctaLabel}</button>
    </div>
  </article>
}

export default function AutomotiveShowroom({ storeName, storePath, products, fields, banner, presentation, theme, onSelect }: { storeName: string; storePath: string; products: Product[]; fields: TemplateField[]; banner?: StoreBanner; presentation: Record<string, unknown>; theme?: StoreTheme; onSelect: (product: Product) => void }) {
  const [shortlist, setShortlist] = useState<Product[]>([])
  const [showShortlist, setShowShortlist] = useState(false)
  function addToShortlist(product: Product) {
    setShortlist(current => current.some(item => item.id === product.id) ? current : [...current, product])
  }
  const configured = (key: string, fallback: string) => typeof presentation[key] === 'string' && (presentation[key] as string).trim() ? (presentation[key] as string).trim() : fallback
  const heroTitle = configured('heroTitle', banner?.title?.trim() || 'Curated Grand Tourers').replaceAll('{storeName}', storeName)
  const heroSubtitle = configured('heroSubtitle', banner?.subtitle?.trim() || 'Hand-selected flagship coupes and performance SUVs with full provenance, telemetry certification, and private concierge delivery.')
  const inventoryTitle = configured('catalogTitle', 'Featured Vehicles')
  const inventorySubtitle = configured('catalogSubtitle', 'Inspected 180-point collector inventory ready for immediate allocation.')
  const inventoryButton = configured('heroCtaLabel', 'Explore Inventory')
  const headerButton = configured('headerCtaLabel', 'Private Viewing')
  const inquireButton = configured('ctaLabel', 'Inquire Now')
  const colors = createPalette(theme)
  return <div className="auto-showroom min-h-screen" style={automotiveThemeStyle(theme)}>
    <header className="sticky top-0 z-30 border-b" style={{ background: colors.secondary, borderColor: colors.border, color: colors.onSecondary }}>
      <div className={`${wrap} flex min-h-[72px] items-center justify-between gap-4 py-3`}>
        <a href={storePath} className="flex min-w-0 items-center gap-3" aria-label={`${storeName}, home`}>
          {theme?.logoUrl ? <img src={theme.logoUrl} alt="" className="size-9 rounded-lg border object-contain p-0.5" style={{ background: colors.surface, borderColor: colors.border }} /> : <span className="grid size-9 place-items-center rounded-lg border" style={{ background: colors.muted, borderColor: colors.border, color: colors.accent }}><Icon name="car" className="size-5" /></span>}
          <span className="min-w-0"><span className="block truncate font-display text-xl font-semibold leading-tight sm:text-2xl">{storeName}</span><span className="font-auto-label block text-[11px] font-semibold uppercase tracking-[.14em]" style={{ color: colors.secondaryText }}>DIGITAL SHOWROOM</span></span>
        </a>
        <div className="hidden items-center gap-2 text-sm" style={{ color: colors.secondaryText }}><Icon name="grid" className="size-4" /><span>Private Automotive Collection</span></div>
        <a href="#inventory" className="auto-inquire rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors" style={{ background: colors.surface, borderColor: colors.border, color: colors.text }}>{headerButton}</a>
      </div>
    </header>

    <section className="relative isolate flex min-h-[440px] items-center overflow-hidden border-b sm:min-h-[500px]" style={{ borderColor: colors.border, background: colors.secondary, color: colors.onSecondary }}>
      <img src={banner?.imageUrl || defaultHero} alt="Luxury performance vehicle in a dark architectural showroom" className="absolute inset-0 -z-20 size-full object-cover object-[62%_center]" />
      <div className="absolute inset-0 -z-10" style={{ backgroundImage: `linear-gradient(90deg, ${colors.secondary} 0%, color-mix(in srgb, ${colors.secondary} 91%, transparent) 35%, color-mix(in srgb, ${colors.secondary} 52%, transparent) 68%, transparent 100%)` }} />
      <div className={`${wrap} w-full py-16 sm:py-20`}>
        <div className="max-w-[560px]">
          <p className="mb-5 flex items-center gap-3 font-auto-label text-xs font-semibold uppercase tracking-[.14em]" style={{ color: colors.accent }}><span className="h-px w-7" style={{ background: colors.accent }} />{storeName}</p>
          <h1 className="font-display text-[32px] font-bold leading-[1.12] tracking-[-.02em] sm:text-[52px]">{heroTitle === 'Curated Grand Tourers' ? <>Curated<br /><span className="font-semibold italic">Grand Tourers</span></> : heroTitle}</h1>
          <p className="mt-5 max-w-[440px] text-[15px] leading-[1.55] sm:text-base" style={{ color: `color-mix(in srgb, ${colors.onSecondary} 78%, transparent)` }}>{heroSubtitle}</p>
          <a href="#inventory" className="mt-6 inline-flex min-h-11 items-center justify-center gap-3 rounded-xl px-5 text-sm font-semibold transition-opacity hover:opacity-90" style={{ background: colors.primary, color: colors.primaryText }}>{inventoryButton} <Icon name="down" className="size-4" /></a>
        </div>
      </div>
    </section>

    <main id="inventory" className={`${wrap} flex flex-col gap-9 py-12 sm:gap-10 sm:py-14`}>
      <header className="flex flex-col items-center gap-2 text-center">
        <div className="mb-1 flex items-center gap-4" style={{ color: colors.accent }}><span className="h-px w-8" style={{ background: colors.border }} /><Icon name="grid" className="size-5" /><span className="h-px w-8" style={{ background: colors.border }} /></div>
        <h2 className="font-display text-[28px] font-semibold leading-tight sm:text-4xl">{inventoryTitle}</h2>
        <p className="max-w-md text-sm leading-relaxed sm:text-[15px]" style={{ color: colors.secondaryText }}>{inventorySubtitle}</p>
      </header>
      {products.length ? <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-3 md:gap-6">{products.map((product, index) => <VehicleCard key={product.id} product={product} position={index} fields={fields} onShortlist={addToShortlist} ctaLabel={inquireButton} colors={colors} />)}</div> : <div className="rounded-[18px] border p-8 text-center" style={{ borderColor: colors.border, background: colors.surface }}><h3 className="font-display text-2xl">A new collection is being prepared</h3><p className="mt-2 text-sm" style={{ color: colors.secondaryText }}>Check back soon to explore the latest arrivals from {storeName}.</p></div>}
    </main>

    <button type="button" onClick={() => setShowShortlist(true)} className="auto-inquire fixed right-5 bottom-5 z-20 inline-flex min-h-12 items-center gap-2 rounded-full border px-4 text-sm font-semibold shadow-xl sm:right-7 sm:bottom-6" style={{ background: colors.background, borderColor: colors.accent, color: colors.text }}><Icon name="bag" className="size-4" /> Shortlist <span className="grid size-6 place-items-center rounded-full text-xs font-bold" style={{ background: colors.accent, color: colors.accentText }}>{shortlist.length}</span></button>
    {showShortlist && <Modal title="Your shortlist" onClose={() => setShowShortlist(false)}><div className="grid gap-3 p-5" style={{ background: colors.background, color: colors.text }}>{shortlist.length ? shortlist.map(product => <div key={product.id} className="flex items-center gap-3 rounded-xl border p-3" style={{ borderColor: colors.border, background: colors.surface }}><div className="size-14 shrink-0 overflow-hidden rounded-lg"><Photo src={product.foto} alt={product.nome} /></div><div className="min-w-0 flex-1"><p className="truncate font-display text-lg">{product.nome}</p><p className="text-sm" style={{ color: colors.secondaryText }}>{product.preco === undefined ? 'Price on request' : brl(product.preco)}</p></div><button type="button" className="rounded-lg px-3 py-2 text-sm font-semibold" style={{ background: colors.primary, color: colors.primaryText }} onClick={() => { setShowShortlist(false); onSelect(product) }}>Inquire</button></div>) : <p className="rounded-xl border border-dashed p-5 text-sm" style={{ borderColor: colors.border, color: colors.secondaryText }}>Your shortlist is empty. Add a vehicle to keep it here.</p>}</div></Modal>}
  </div>
}
