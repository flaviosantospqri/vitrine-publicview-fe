import { useState } from 'react'
import { Icon, Modal, Photo, wrap } from '../../shared/ui/Interface'
import { brl, wa, type Product, type StoreBanner, type StoreTheme, type TemplateField } from './model'

const defaultHero = 'https://lh3.googleusercontent.com/aida/ALJJyrCMMtlzX93mGoRcvPhZCcWYAL90WKce_zQ4XTlJs-1uCfgul7k-aYeQ8atLeUKfGW_eRhC6WC2i13TUfesz9mK1YvMk-frXOYFA_aQSDcJVKo-cp2lF1Nne50R-fo3VnmKWdgR-iNbn3f4UTcPhrLUX0pDThomxdAPoGDVFd97oXfP15dpSPnUq1K-GTm1phajo9Y4mzxKgjj0hDCfBCCbhUTZhe_Mo14ijGHQZAOb_XICaNcoveg'
const proofImages = [
  'https://lh3.googleusercontent.com/aida/ALJJyrBxQmxgeMJlmNLcCyF8uhWBBLWe3KdvkASMe4W506uw2SEAVQhktKdk3TfUzXyRdBxppqLq4_IT1bccUK1gPYT3MvPK3fyiYoMsgjXOmWuZs8dSSYCpvuAPmWMf08xl8xawV9SPh6Ak8xHGnmTLIMFqEsH4ccoN7FVQ30t6D_gH63sPEMJf38iepq_65pXfBHalpTB7gKqa5CHg3Ir1eG6w6mgtk4-AN0rNwDYw3vvF7ZZmuRJp_CvIMA',
  'https://lh3.googleusercontent.com/aida/ALJJyrCn16fi-vBgCfmYdpTmA-1_QxEm3mGINFd7y_3QbNnWnrF6EbmcbYzL2e7bInXEGy6AU13mbWuj8yQOZuLfqFaZo7SN422Qebe63sbFt0eSyS2rDz6CsBg5MM0fCEudX5RKetiid86uOqR2twtxzNxFCgeKFKp5un6PxVCA0oquFm_T9w9GgWGfs8qgCcYXAYyjzmHKpwSxs54VcpI0-LCO61rlPVlcU91VnEjhh87eIiGRjYIJl-3H',
]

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
  return contrast('#17212b') >= contrast('#ffffff') ? '#17212b' : '#ffffff'
}

function configured(presentation: Record<string, unknown>, key: string, fallback: string) {
  const value = presentation[key]
  return typeof value === 'string' && value.trim() ? value.trim() : fallback
}

function fieldValue(product: Product, fields: TemplateField[]) {
  return Object.entries(product.atributos)
    .filter(([, value]) => value !== '' && value !== null && value !== undefined)
    .map(([key, value]) => {
      const definition = fields.find(field => field.key === key)
      const display = definition?.type === 'boolean' ? (value === true || value === 'true' ? 'Sim' : 'Não') : String(value)
      return { label: definition?.label || key.replaceAll('_', ' '), value: display }
    })
}

function Feature({ label, value, accent, mutedText }: { label: string; value: string; accent: string; mutedText: string }) {
  return <li className="flex items-start gap-2.5 text-sm leading-relaxed">
    <span aria-hidden="true" className="mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-full" style={{ color: accent }}>
      <svg viewBox="0 0 20 20" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10" cy="10" r="8"/><path d="m6.5 10 2.3 2.3 4.8-5"/></svg>
    </span>
    <span><span className="font-semibold">{label}</span>{value ? <span className="ml-1.5" style={{ color: mutedText }}>{value}</span> : null}</span>
  </li>
}

function ServiceCard({ product, fields, featured, ctaLabel, colors, onBook }: {
  product: Product
  fields: TemplateField[]
  featured: boolean
  ctaLabel: string
  colors: { primary: string; primaryText: string; accent: string; text: string; mutedText: string; border: string; surface: string }
  onBook: (product: Product) => void
}) {
  const allDetails = fieldValue(product, fields)
  const period = allDetails.find(detail => /per[ií]odo|mensal|ciclo|frequ[eê]ncia|prazo/i.test(detail.label))
  const badge = typeof product.atributos.badge === 'string' ? product.atributos.badge : featured ? 'Destaque' : product.categoria
  const meta = typeof product.atributos.meta === 'string' ? product.atributos.meta : ''
  const actionLabel = typeof product.atributos.ctaLabel === 'string' ? product.atributos.ctaLabel : ctaLabel
  const details = allDetails.filter(detail => detail !== period && !/etiqueta|badge|selo|bot[aã]o|cta/i.test(detail.label)).slice(0, 3)
  return <article className="group flex h-full min-w-0 flex-col rounded-[19px] border p-5 shadow-[0_8px_24px_#17223808] transition duration-200 hover:-translate-y-1 hover:shadow-[0_16px_34px_#17223812] sm:p-6" style={{ backgroundColor: colors.surface, borderColor: featured ? colors.primary : colors.border, borderWidth: featured ? 2 : 1 }}>
    <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
      <span className="rounded-full px-3 py-1.5 text-[11px] font-bold tracking-wide uppercase" style={{ backgroundColor: featured ? colors.primary : `${colors.primary}10`, color: featured ? colors.primaryText : colors.primary }}>{badge}</span>
      {meta && <span className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: colors.accent }}><Icon name="clock" className="size-4" />{meta}</span>}
    </div>
    <h3 className="font-display text-[25px] font-semibold leading-tight tracking-tight" style={{ color: colors.text }}>{product.nome}</h3>
    <p className="mt-2 min-h-[42px] text-sm leading-relaxed" style={{ color: colors.mutedText }}>{product.descricao || 'Converse com nossa equipe para conhecer os detalhes deste serviço.'}</p>
    <p className="mt-5 flex flex-wrap items-baseline gap-1.5 border-b pb-4" style={{ borderColor: colors.border }}>
      <strong className="font-display text-[34px] leading-none tracking-tight" style={{ color: colors.text }}>{product.preco === undefined ? 'Sob consulta' : brl(product.preco)}</strong>
      {product.preco !== undefined && period && <span className="text-sm" style={{ color: colors.mutedText }}>/ {period.value}</span>}
    </p>
    {details.length > 0 && <ul className="my-5 grid gap-3">
      {details.map(detail => <Feature key={detail.label} label={detail.label} value={detail.value} accent={colors.accent} mutedText={colors.mutedText} />)}
    </ul>}
    {details.length === 0 && <div className="my-5 flex-1" />}
      <button type="button" disabled={product.esgotado} onClick={() => onBook(product)} className="mt-auto inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50" style={{ backgroundColor: featured ? colors.primary : `${colors.primary}08`, color: featured ? colors.primaryText : colors.text, border: featured ? 'none' : `1px solid ${colors.border}` }}>
      <Icon name="plus" className="size-4" />{product.esgotado ? 'Indisponível no momento' : actionLabel}
    </button>
  </article>
}

export default function ServicesShowcase({ storeName, storePath, products, fields, banner, presentation, theme, phone, showServices }: {
  storeName: string
  storePath: string
  products: Product[]
  fields: TemplateField[]
  banner?: StoreBanner
  presentation: Record<string, unknown>
  theme?: StoreTheme
  phone: string
  showServices: boolean
}) {
  const [booked, setBooked] = useState<Product[]>([])
  const [showBookings, setShowBookings] = useState(false)
  const primary = theme?.primaryColor || '#1d4ed8'
  const secondary = theme?.secondaryColor || '#0f172a'
  const accent = theme?.accentColor || '#0f766e'
  const background = theme?.backgroundColor || '#f8fafc'
  const surface = theme?.surfaceColor || '#ffffff'
  const text = readableColor(surface, theme?.textColor || '#0f172a')
  const primaryText = readableColor(primary)
  const heroForeground = readableColor(secondary)
  const headerCta = configured(presentation, 'headerCtaLabel', 'Agendar consulta')
  const heroCta = configured(presentation, 'heroCtaLabel', 'Ver serviços')
  const ctaLabel = configured(presentation, 'ctaLabel', 'Agendar conversa')
  const heroTitle = (banner?.title?.trim() || configured(presentation, 'heroTitle', 'Clareza\npara decisões estratégicas')).replaceAll('{storeName}', storeName)
  const titleLines = heroTitle.split('\n')
  const heroSubtitle = (banner?.subtitle?.trim() || configured(presentation, 'heroSubtitle', 'Conheça soluções especializadas e encontre o formato certo para o seu próximo passo.')).replaceAll('{storeName}', storeName)
  const sectionTitle = configured(presentation, 'catalogTitle', 'Planos de serviço')
  const sectionSubtitle = configured(presentation, 'catalogSubtitle', 'Modelos de atendimento para diferentes momentos e necessidades.')
  const segmentLabel = configured(presentation, 'segmentLabel', 'Consultoria estratégica')
  const heroImage = banner?.imageUrl || defaultHero
  const heroLabel = storeName
  const border = `color-mix(in srgb, ${text} 12%, ${surface})`
  const mutedText = `color-mix(in srgb, ${text} 66%, ${surface})`
  const colors = { primary, primaryText, accent, text, mutedText, border, surface }
  const proofCards = [
    { eyebrow: configured(presentation, 'proofOneEyebrow', 'Um processo claro'), title: configured(presentation, 'proofOneTitle', 'Escopo bem definido'), body: configured(presentation, 'proofOneText', 'Conheça as etapas e alinhe expectativas antes de começar.') },
    { eyebrow: configured(presentation, 'proofTwoEyebrow', 'Contato próximo'), title: configured(presentation, 'proofTwoTitle', 'Converse com a equipe'), body: configured(presentation, 'proofTwoText', 'Tire dúvidas e encontre o próximo passo para o seu negócio.') },
  ]
  const bookingMessage = `Olá, ${storeName}! Tenho interesse em conversar sobre ${booked.map(product => product.nome).join(', ')}. Podemos agendar um horário?`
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
    '--store-accent-text': readableColor(accent),
  } as React.CSSProperties

  function addBooking(product: Product) {
    setBooked(current => current.some(item => item.id === product.id) ? current : [...current, product])
  }

  return <div className="services-showcase min-h-screen" data-visual-preset="services" style={themeStyle}>
    <header className="sticky top-0 z-30 border-b backdrop-blur-xl" style={{ borderColor: colors.border, backgroundColor: `color-mix(in srgb, ${surface} 95%, transparent)` }}>
      <div className={`${wrap} flex min-h-[72px] items-center justify-between gap-4`}>
        <a href={storePath} className="flex min-w-0 items-center gap-3" aria-label={`${storeName}, início`}>
          {theme?.logoUrl ? <img src={theme.logoUrl} alt="" className="size-10 rounded-xl object-contain" /> : <span className="grid size-10 shrink-0 place-items-center rounded-xl border" style={{ color: primary, backgroundColor: `${primary}0b`, borderColor: `${primary}20` }}><Icon name="grid" className="size-5" /></span>}
          <span className="min-w-0"><span className="block truncate font-display text-xl font-semibold leading-tight sm:text-[23px]" style={{ color: text }}>{storeName}</span><span className="block text-[10px] font-semibold uppercase tracking-[.13em]" style={{ color: mutedText }}>DIGITAL STOREFRONT</span></span>
        </a>
        <span className="hidden items-center gap-2 text-sm md:flex" style={{ color: mutedText }}><Icon name="grid" className="size-4" />{segmentLabel}</span>
        {phone ? <a href={wa(phone, `Olá, ${storeName}! Gostaria de agendar uma conversa.`)} target="_blank" rel="noreferrer" className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-xl px-4 text-sm font-semibold transition hover:opacity-90" style={{ backgroundColor: primary, color: primaryText }}>{headerCta}</a> : <a href={showServices ? '#servicos' : '#apresentacao'} className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-xl px-4 text-sm font-semibold transition hover:opacity-90" style={{ backgroundColor: primary, color: primaryText }}>{headerCta}</a>}
      </div>
    </header>

    <section className="relative isolate flex min-h-[400px] items-center overflow-hidden sm:min-h-[440px]" style={{ backgroundColor: secondary, color: heroForeground }}>
      <Photo src={heroImage} alt={banner?.title || `Espaço de atendimento da ${storeName}`} className="absolute inset-0 -z-20 object-cover object-center" />
      <div className="absolute inset-0 -z-10" style={{ backgroundImage: `linear-gradient(90deg, color-mix(in srgb, ${secondary} 96%, transparent) 0%, color-mix(in srgb, ${secondary} 88%, transparent) 34%, color-mix(in srgb, ${secondary} 52%, transparent) 66%, color-mix(in srgb, ${secondary} 12%, transparent) 100%)` }} />
      <div className={`${wrap} w-full py-14 sm:py-20`}>
        <div className="max-w-[570px]">
          <p className="mb-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-[.14em]" style={{ color: accent }}><span className="h-px w-7" style={{ backgroundColor: accent }} />{heroLabel}</p>
          <h1 className="font-display text-[clamp(2.8rem,5.8vw,4.7rem)] font-semibold leading-[1.02] tracking-[-.035em]">
            {titleLines.map((line, index) => <span key={`${line}-${index}`} className={`block ${index > 0 ? 'italic' : ''}`}>{line}</span>)}
          </h1>
          <p className="mt-5 max-w-[470px] text-base leading-relaxed sm:text-[17px]" style={{ color: `color-mix(in srgb, ${heroForeground} 85%, transparent)` }}>{heroSubtitle}</p>
          <a href={showServices ? '#servicos' : '#apresentacao'} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl px-5 text-sm font-semibold transition hover:-translate-y-0.5" style={{ backgroundColor: surface, color: readableColor(surface, primary) }}>{heroCta}<Icon name="down" className="size-4" /></a>
        </div>
      </div>
    </section>

    <main className={`${wrap} py-12 sm:py-14`}>
      {showServices && <section id="servicos" className="scroll-mt-24" aria-labelledby="services-title">
        <header className="mb-8 flex flex-col items-center gap-2 text-center sm:mb-10">
          <div className="mb-1 flex items-center gap-4" style={{ color: primary }}><span className="h-px w-8" style={{ backgroundColor: colors.border }} /><Icon name="grid" className="size-5" /><span className="h-px w-8" style={{ backgroundColor: colors.border }} /></div>
          <h2 id="services-title" className="font-display text-[32px] font-semibold leading-tight tracking-tight sm:text-[38px]" style={{ color: text }}>{sectionTitle}</h2>
          <p className="max-w-xl text-sm leading-relaxed sm:text-[15px]" style={{ color: mutedText }}>{sectionSubtitle}</p>
        </header>
        {products.length ? <div className="grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
          {products.map(product => <ServiceCard key={product.id} product={product} fields={fields} featured={product.destaque} ctaLabel={ctaLabel} colors={colors} onBook={addBooking} />)}
        </div> : <div className="rounded-2xl border p-10 text-center" style={{ backgroundColor: surface, borderColor: colors.border }}><h3 className="font-display text-2xl">Os serviços estão sendo preparados</h3><p className="mt-2 text-sm" style={{ color: mutedText }}>Volte em breve para conhecer as opções de atendimento.</p></div>}
      </section>}

      <section id="apresentacao" className="mt-10 scroll-mt-24 grid items-stretch gap-5 md:grid-cols-2 sm:mt-12" aria-label="Como funciona o atendimento">
        {proofCards.map((proof, index) => <article key={proof.title} className="grid overflow-hidden rounded-[18px] border sm:grid-cols-[.95fr_1.05fr]" style={{ backgroundColor: surface, borderColor: colors.border }}>
          <div className="min-h-[190px] overflow-hidden bg-slate-100 sm:min-h-[225px]"><Photo src={proofImages[index]} alt={index === 0 ? 'Mesa de trabalho com computador e caderno' : 'Espaço de reunião com luz natural'} /></div>
          <div className="flex flex-col justify-center p-5 sm:p-6">
            <span className="font-mono text-xs font-semibold tracking-wide" style={{ color: index ? accent : primary }}>{proof.eyebrow}</span>
            <h3 className="mt-2 font-display text-[23px] font-semibold leading-tight" style={{ color: text }}>{proof.title}</h3>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: mutedText }}>{proof.body}</p>
          </div>
        </article>)}
      </section>
    </main>

    <button type="button" onClick={() => setShowBookings(true)} className="fixed right-4 bottom-4 z-30 inline-flex min-h-12 items-center gap-2 rounded-full px-4 text-sm font-semibold shadow-xl transition hover:-translate-y-0.5 sm:right-6 sm:bottom-6" style={{ backgroundColor: secondary, color: readableColor(secondary) }}>
      <Icon name="clock" className="size-4" />Agendamentos <span className="grid size-6 place-items-center rounded-full text-xs font-bold" style={{ backgroundColor: primary, color: primaryText }}>{booked.length}</span>
    </button>
    {showBookings && <Modal title="Serviços para conversar" onClose={() => setShowBookings(false)}>
      <div className="grid gap-4 p-5">
        {booked.length ? <><p className="text-sm" style={{ color: mutedText }}>Você selecionou estes serviços para conversar com a equipe:</p><ul className="grid gap-2">{booked.map(product => <li key={product.id} className="flex items-center justify-between gap-3 rounded-xl border px-3 py-3 text-sm" style={{ borderColor: colors.border }}><span className="font-semibold">{product.nome}</span><button type="button" onClick={() => setBooked(current => current.filter(item => item.id !== product.id))} className="rounded-lg px-2 py-1 text-xs font-bold" style={{ color: primary }}>Remover</button></li>)}</ul>{phone ? <a href={wa(phone, bookingMessage)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-bold" style={{ backgroundColor: primary, color: primaryText }}>Conversar pelo WhatsApp</a> : <p className="rounded-xl border p-3 text-sm" style={{ borderColor: colors.border }}>O WhatsApp deste negócio ainda não foi configurado.</p>}</> : <><p className="text-sm" style={{ color: mutedText }}>Adicione um serviço à lista para preparar sua conversa com a equipe.</p><button type="button" onClick={() => setShowBookings(false)} className="inline-flex min-h-11 items-center justify-center rounded-xl border px-4 text-sm font-bold" style={{ borderColor: colors.border, color: primary }}>Ver serviços</button></>}
      </div>
    </Modal>}
  </div>
}
