import { useEffect, useState } from 'react'
import { Brand, DemoBadge, Icon, Modal, Photo, btn, field, outline, primary, wrap } from '../../shared/ui/Interface'
import { amount, brl, categories, cents, fllatechWhatsApp, isOpen, step, wa, type OrderLine, type Product, type Settings, type Store, type TemplateField } from './model'
import { storefrontPreset } from './visualPresets'
import AutomotiveShowroom, { automotiveThemeStyle } from './AutomotiveShowroom'
import ServicesShowcase from './ServicesShowcase'
import MiniShopShowcase from './MiniShopShowcase'
import FoodShowcase from './FoodShowcase'

const searchKey = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
let nextLine = 0

function FllatechCredit({ linked = false }: { linked?: boolean }) {
  const mark = <><img src="/fotos/filatech.webp" alt="" width="18" height="18" className="size-[18px] shrink-0 rounded-[4px]" /><span>{linked ? 'Desenvolvido por ' : 'Digital por '}<strong className="font-black">Fllatech</strong></span></>
  return linked
    ? <a href="https://fllatech.com.br" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm text-ouro hover:underline">{mark}</a>
    : <span className="inline-flex items-center gap-2 rounded-full border border-ouro/40 bg-forno/90 px-2.5 py-1.5 text-sm text-[#fff1d8]">{mark}</span>
}

function PriceTag({ product, segment }: { product: Product; segment: string }) {
  if (product.preco === undefined) return null
  if (segment !== 'padaria') return <span className="absolute right-3 bottom-3 rounded-lg bg-papel/95 px-3 py-2 text-sm font-extrabold text-tinta shadow-lg">{brl(product.preco)}{product.unidade ? ` / ${product.unidade}` : ''}</span>
  return <span className="pointer-events-none absolute bottom-3 right-3 flex w-max max-w-[72%] -rotate-3 flex-col items-start rounded-[2px] bg-[#fffefa] px-3 py-2 text-left text-tinta shadow-[0_2px_9px_#21110655]">
    <span className="max-w-full truncate text-xs font-black tracking-[.07em] uppercase">{product.nome}</span>
    <span className="mt-0.5 flex items-baseline gap-1 whitespace-nowrap"><strong className="text-xl leading-none font-black tabular-nums">{brl(product.preco)}</strong><span className="text-sm font-bold">/ {product.unidade}</span></span>
    <span aria-hidden="true" className="mt-1.5 block h-2 w-full bg-[repeating-linear-gradient(90deg,#2a170d_0px,#2a170d_1px,transparent_1px,transparent_3px,#2a170d_3px,#2a170d_5px,transparent_5px,transparent_7px,#2a170d_7px,#2a170d_8px,transparent_8px,transparent_9px)]" />
  </span>
}

function attributeText(value: unknown, field?: TemplateField) { return field?.type === 'boolean' ? value === true || value === 'true' ? 'Sim' : 'Não' : String(value) }
function readableColor(background: string, preferred?: string) { const luminance = (color: string) => { const hex = color.replace('#', ''); if (!/^[\da-f]{6}$/i.test(hex)) return 1; const channels = [0, 2, 4].map(index => parseInt(hex.slice(index, index + 2), 16) / 255).map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4); return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722 }; const contrast = (foreground: string, color: string) => { const [light, dark] = [luminance(foreground), luminance(color)].sort((a, b) => b - a); return (light + .05) / (dark + .05) }; if (preferred && contrast(preferred, background) >= 4.5) return preferred; return contrast('#17212b', background) >= contrast('#ffffff', background) ? '#17212b' : '#ffffff' }

function Card({ product, select, featured = false, ctaLabel = 'Pedir', layout = 'catalog', fields = [], segment = 'padaria' }: { product: Product; select: (p: Product) => void; featured?: boolean; ctaLabel?: string; layout?: string; fields?: TemplateField[]; segment?: string }) {
  const visualPreset = storefrontPreset(segment)
  return <article className={`storefront-item-card flex min-w-0 flex-col overflow-hidden rounded-xl border border-linha bg-papel shadow-sm ${visualPreset.id === 'automotive' ? 'storefront-item-card-automotive' : ''} ${visualPreset.id === 'beauty' ? 'storefront-item-card-beauty' : ''} ${layout === 'services' ? 'sm:flex-row' : ''}`}>
    <button onClick={() => select(product)} aria-label={`Ver ${product.nome}`} className={`relative block w-full overflow-hidden bg-cafe text-left focus-visible:-outline-offset-4 focus-visible:outline-white ${layout === 'gallery' ? 'aspect-[1.2]' : 'aspect-[1.72]'} ${layout === 'services' ? 'sm:aspect-auto sm:min-h-48 sm:w-64' : ''}`}>
      <Photo src={product.foto} alt={product.nome} className="object-center" />
      {(featured || product.esgotado) && <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-vinho px-3 py-1.5 text-xs font-extrabold tracking-[.065em] text-white uppercase">{product.esgotado ? 'Esgotado hoje' : <><Icon name="flame" className="size-4 text-ouro" /> Destaque</>}</span>}
      <PriceTag product={product} segment={segment} />
    </button>
    <div className="flex flex-1 flex-col px-4 py-4 sm:px-5">
      <h3 className="font-display text-[21px] leading-tight font-bold">{product.nome}</h3>
      <p className="mt-1.5 mb-3 flex-1 text-sm leading-relaxed text-casca">{product.descricao}</p>
      {Object.entries(product.atributos).filter(([, value]) => value !== '' && value !== null && value !== undefined).slice(0, 3).map(([key, value]) => { const definition = fields.find(field => field.key === key); return <p key={key} className="mb-1 text-xs text-casca">{definition?.label || key.replaceAll('_', ' ')}: {attributeText(value, definition)}</p> })}
      <button onClick={() => select(product)} className={`${featured ? outline : primary} self-start`}><Icon name={product.esgotado ? 'arrow' : 'plus'} className="size-4" /> {product.esgotado ? 'Ver item' : ctaLabel}</button>
    </div>
  </article>
}

function Quantity({ product, quantity, setQuantity }: { product: Product; quantity: number; setQuantity: (n: number) => void }) {
  const interval = step(product)
  return <div className="inline-flex shrink-0 items-center rounded-lg border border-linha bg-white">
    <button type="button" className="grid size-11 place-items-center text-vinho disabled:cursor-not-allowed disabled:text-casca" disabled={quantity <= interval} aria-label={`Diminuir quantidade de ${product.nome}`} onClick={() => setQuantity(quantity - interval)}><Icon name="minus" className="size-4" /></button>
    <output aria-live="polite" className="min-w-[60px] px-1 text-center text-sm font-extrabold whitespace-nowrap">{amount(product, quantity)}</output>
    <button type="button" className="grid size-11 place-items-center text-vinho" aria-label={`Aumentar quantidade de ${product.nome}`} onClick={() => setQuantity(quantity + interval)}><Icon name="plus" className="size-4" /></button>
  </div>
}

type CustomerName = { name: string; setName: (value: string) => void }

function NameField({ name, setName }: CustomerName) {
  return <label className="grid gap-1.5 font-bold">
    <span>Seu nome<span className="ml-2 text-sm font-normal text-casca">(opcional)</span></span>
    <input className={field} maxLength={90} autoComplete="name" value={name} onChange={e => setName(e.target.value)} placeholder="Como podemos chamar você?" />
  </label>
}

function ProductPanel({ product, close, add, name, setName, phone, demo, ctaLabel, allowOrder, fields, segment }: CustomerName & { product: Product; close: () => void; add: (item: OrderLine) => void; phone: string; demo: boolean; ctaLabel: string; allowOrder: boolean; fields: TemplateField[]; segment: string }) {
  const [quantity, setQuantity] = useState(step(product))
  const [note, setNote] = useState('')
  const item = { key: nextLine, product, quantity, note: note.trim() }
  const message = allowOrder ? `Olá! Quero pedir ${product.nome} (${amount(product, quantity)}).${note.trim() ? ` Observação: ${note.trim()}` : ''}` : `Olá! Tenho interesse em ${product.nome}.`
  return <Modal title={product.nome} onClose={close} demo={demo}>
    <div className="relative h-48 overflow-hidden sm:h-56"><Photo src={product.foto} alt={product.nome} /><PriceTag product={product} segment={segment} /></div>
    <div className="grid gap-4 p-5">
      <p className="text-casca">{product.descricao}</p>
      {Object.entries(product.atributos).filter(([, value]) => value !== '' && value !== null && value !== undefined).map(([key, value]) => { const definition = fields.find(field => field.key === key); return <p key={key} className="text-sm"><strong>{definition?.label || key.replaceAll('_', ' ')}:</strong> {attributeText(value, definition)}</p> })}
      {product.esgotado ? <p className="rounded-lg bg-white p-4 font-bold text-vinho">Indisponível no momento. Confira outros itens da vitrine.</p> : <>
        {product.preco !== undefined && <p className="font-bold">{brl(product.preco)}{product.unidade ? ` / ${product.unidade}` : ''}</p>}
        {allowOrder && product.preco !== undefined && <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-bold">Quantidade</span><Quantity {...{ product, quantity, setQuantity }} /></div>}
        {allowOrder && product.preco !== undefined && <NameField name={name} setName={setName} />}
        {allowOrder && product.preco !== undefined && <label className="grid gap-1.5 font-bold">Observação <textarea className={field} rows={2} value={note} onChange={e => setNote(e.target.value)} maxLength={300} placeholder="Detalhes adicionais" /></label>}
        {allowOrder && product.preco !== undefined && <div className="rounded-lg bg-salvia-forte p-3"><div className="flex justify-between gap-2 font-extrabold">Valor estimado <strong>{brl(cents(item) / 100)}</strong></div>{product.unidade === 'kg' && <p className="mt-1 text-sm text-casca">O valor final é confirmado na pesagem.</p>}</div>}
        <div className="grid gap-2">
          {phone ? <a className={`${primary} w-full`} href={wa(phone, message)} target="_blank" rel="noreferrer"><Icon name="whatsapp" /> {ctaLabel}</a> : <p className="text-sm text-casca">Configure um contato para receber mensagens sobre este item.</p>}
          {allowOrder && product.preco !== undefined && <button className={`${outline} w-full`} onClick={() => add({ ...item, key: nextLine++ })}><Icon name="bag" /> Adicionar à sacola</button>}
        </div>
      </>}
    </div>
  </Modal>
}

function Basket({ items, change, remove, config, close, name, setName, phone, demo, segment }: CustomerName & { items: OrderLine[]; change: (key: number, quantity: number) => void; remove: (key: number) => void; config: Settings; close: () => void; phone: string; demo: boolean; segment: string }) {
  const [mode, setMode] = useState<'Retirada' | 'Entrega'>('Retirada')
  const [note, setNote] = useState('')
  const fee = mode === 'Entrega' ? config.entrega : 0
  const total = items.reduce((sum, item) => sum + cents(item), 0) / 100 + fee
  const orderMessage = `Olá! Quero fazer um pedido para ${name.trim() || 'cliente'}.\n${items.map(item => `• ${item.product.nome} — ${amount(item.product, item.quantity)} (${brl(cents(item) / 100)})${item.note ? ` — ${item.note}` : ''}`).join('\n')}\n${mode === 'Entrega' ? `Entrega: ${brl(fee)}\n` : ''}Total estimado: ${brl(total)}${note.trim() ? `\nObservação: ${note.trim()}` : ''}`
  return <Modal title="Sua sacola" onClose={close} demo={demo}>
    {items.length === 0 ? <div className="grid gap-4 p-6"><p>{segment === 'padaria' ? 'Sua sacola está vazia. Escolha algo gostoso no cardápio!' : 'Sua sacola está vazia. Adicione produtos da vitrine.'}</p><button className={primary} onClick={close}>{segment === 'padaria' ? 'Voltar ao cardápio' : 'Voltar à vitrine'}</button></div> :
      <div className="grid gap-4 p-5">
        <ul className="divide-y divide-linha rounded-lg border border-linha bg-papel">
          {items.map(item => <li className="grid gap-1 p-3" key={item.key}>
            <div className="flex justify-between gap-3 font-extrabold"><span>{item.product.nome}</span><span className="shrink-0">{brl(cents(item) / 100)}</span></div>
            {item.note && <p className="text-sm text-casca">{item.note}</p>}
            <div className="mt-1 flex flex-wrap items-center justify-between gap-1"><Quantity product={item.product} quantity={item.quantity} setQuantity={q => change(item.key, q)} /><button type="button" className="min-h-11 px-2 text-sm font-bold text-vinho underline" aria-label={`Remover ${item.product.nome}`} onClick={() => remove(item.key)}>Remover</button></div>
          </li>)}
        </ul>
        <fieldset className="grid grid-cols-2 gap-2"><legend className="mb-1.5 font-bold">Como você quer receber?</legend>{(['Retirada', 'Entrega'] as const).map(option => <label key={option} className="flex min-h-11 items-center gap-2 rounded-lg border border-linha bg-white px-3 text-sm font-bold has-checked:border-vinho"><input type="radio" name="recebimento" className="accent-vinho" checked={mode === option} onChange={() => setMode(option)} />{option}</label>)}</fieldset>
        <NameField name={name} setName={setName} />
        <label className="grid gap-1.5 font-bold">Observação <textarea className={field} rows={2} value={note} onChange={e => setNote(e.target.value)} maxLength={300} placeholder={mode === 'Entrega' ? 'Se quiser, informe um endereço fictício' : 'Algo mais sobre o pedido?'} /></label>
        <div className="grid gap-1 rounded-lg bg-salvia-forte p-3">
          {mode === 'Entrega' && <div className="flex justify-between gap-2 text-sm">Taxa de entrega <span>{brl(fee)}</span></div>}
          <div className="flex justify-between gap-2 font-extrabold">Total estimado <span>{brl(total)}</span></div>
          {items.some(item => item.product.unidade === 'kg') && <p className="text-sm text-casca">O valor final dos itens por kg é confirmado na pesagem.</p>}
        </div>
        {phone ? <a className={primary} href={wa(phone, orderMessage)} target="_blank" rel="noreferrer"><Icon name="whatsapp" /> Enviar pedido pelo WhatsApp</a> : <p className="text-sm text-casca">O WhatsApp deste negócio ainda não foi configurado.</p>}
      </div>}
  </Modal>
}

function Footer({ config, storePath, storeName, demo, phone, descriptor, itemPlural, logoUrl, className }: { config: Settings; storePath: string; storeName: string; demo: boolean; phone: string; descriptor: string; itemPlural: string; logoUrl: string; className?: string }) {
  return <footer id="contato" className={className || 'bg-cafe'} style={className === 'automotive-footer' ? undefined : { color: 'var(--store-secondary-text)' }}>
    <div className={`${wrap} grid gap-8 pt-10 pb-8 sm:grid-cols-2 lg:grid-cols-[1.05fr_1.3fr_1fr]`}>
      <div><Brand href={storePath} name={storeName} descriptor={descriptor} logoSrc={logoUrl} /><p className="mt-4 max-w-xs text-sm opacity-80">{demo ? 'Um exemplo de vitrine digital. Itens, preços e horários são ilustrativos.' : `Confira ${itemPlural} e fale diretamente com ${storeName}.`}</p></div>
      <div>
          <h2 className="mb-3 font-display text-xl font-bold">{demo ? 'Quer uma vitrine para seu negócio?' : `Fale com ${storeName}`}</h2>
        <p className="max-w-xs text-sm leading-relaxed">{demo ? 'Fale com a Fllatech para adaptar a vitrine à sua marca e ao seu catálogo.' : `Tire dúvidas diretamente com ${storeName}.`}</p>
        {demo ? <a href={`https://wa.me/${fllatechWhatsApp}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-extrabold text-ouro"><Icon name="whatsapp" /> Fale com a Fllatech</a> : phone && <a href={wa(phone)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-extrabold text-ouro"><Icon name="whatsapp" /> Entrar em contato</a>}
      </div>
      <div>
        <h2 className="mb-3 font-display text-xl font-bold">{demo ? 'Dados da demonstração' : 'Informações da loja'}</h2>
        <ul className="text-sm leading-relaxed">
          {config.abertura && config.fechamento && <li className="flex items-start gap-2"><Icon name="clock" className="text-ouro" /><span>Todos os dias, <span className="whitespace-nowrap">{config.abertura} às {config.fechamento}</span></span></li>}
          {phone && <li><a href={wa(phone)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap hover:underline"><Icon name="whatsapp" className="text-ouro" /> {phone}</a></li>}
        </ul>
      </div>
    </div>
    <div className={`${wrap} flex flex-wrap items-center gap-x-6 border-t border-white/20 pb-20 text-sm opacity-90 sm:pb-5`}><span className="py-3">{demo ? `${storeName} · Versão de demonstração` : storeName}</span><a className="inline-flex min-h-11 items-center underline" href={`${storePath}/admin`}>Área restrita</a><FllatechCredit linked /></div>
  </footer>
}

export default function StorefrontPage({ store, storePath, track }: { store: Store; storePath: string; track: (type: 'page_view' | 'cta_click' | 'add_to_cart', productId?: string | number) => void }) {
  const { produtos, config } = store
  const demo = Boolean(store.isDemo)
  const storeName = store.tenantName || 'Vitrine'
  const segment = store.segment || 'padaria'
  const preset = storefrontPreset(segment)
  const phone = (config.whatsapp || '').replace(/\D/g, '')
  const banner = store.banners?.[0]
  const presentation = store.template?.presentation || {}
  const layout = String(presentation.layout || (preset.id === 'services' ? 'services' : preset.id === 'beauty' ? 'gallery' : 'catalog'))
  const itemPlural = String(presentation.itemPlural || preset.itemPlural)
  const catalogTitle = String(presentation.catalogTitle || preset.catalogTitle)
  const ctaLabel = String(presentation.ctaLabel || (preset.id === 'automotive' ? 'Inquire Now' : preset.ctaLabel))
  const ctaMode = String(presentation.ctaMode || 'whatsapp')
  const sections = Array.isArray(presentation.sections) ? [...new Set(['featured', ...(presentation.sections as string[])])] : ['featured', 'catalog', 'contact']
  const templateFields = store.template?.fields || []
  const defaultHeroTitle = preset.id === 'automotive' ? `Seleção especial de ${storeName}` : preset.id === 'services' ? 'Soluções para crescer com clareza' : preset.id === 'beauty' ? `Uma coleção feita para você` : preset.id === 'bakery' ? 'Feito com cuidado, todos os dias' : `Conheça ${storeName}`
  const defaultHeroSubtitle = preset.id === 'automotive' ? 'Veículos selecionados com detalhes, procedência e atendimento personalizado.' : preset.id === 'services' ? 'Conheça nossos serviços e encontre o formato certo para o seu próximo passo.' : preset.id === 'beauty' ? 'Descubra produtos e combinações escolhidos pela nossa comunidade.' : preset.id === 'bakery' ? `Conheça ${itemPlural} preparados pela equipe ${storeName}.` : `Conheça ${itemPlural} e fale com ${storeName}.`
  const heroTitle = String(banner?.title || presentation.heroTitle || (demo ? 'Uma vitrine para o seu negócio' : defaultHeroTitle)).replaceAll('{storeName}', storeName)
  const heroSubtitle = String(banner?.subtitle || presentation.heroSubtitle || (demo ? 'Conheça uma vitrine digital feita para apresentar seu negócio.' : defaultHeroSubtitle)).replaceAll('{storeName}', storeName)
  const segmentLabel = String(presentation.segmentLabel || ({ automotive: 'Showroom de veículos', services: 'Serviços especializados', beauty: 'Coleção da marca', bakery: 'Padarias', editorial: 'Vitrine digital' } as const)[preset.id])
  const selectProduct = (product: Product) => { track('cta_click', product.id); setSelected(product) }
  const [now, setNow] = useState(() => new Date())
  const [category, setCategory] = useState('Todos')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Product | null>(null)
  const [basket, setBasket] = useState(false)
  const [items, setItems] = useState<OrderLine[]>([])
  const [name, setName] = useState('')
  const [notice, setNotice] = useState('')
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15000)
    return () => window.clearInterval(timer)
  }, [])
  useEffect(() => { if (store.tenantId && !demo) track('page_view') }, [store.tenantId, demo])
  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 2600)
    return () => window.clearTimeout(timer)
  }, [notice])
  const visible = produtos.filter(p => p.naVitrine)
  const featured = visible.filter(p => p.destaque)
  const configuredCategories = store.template?.categories?.length ? store.template.categories : demo ? categories : preset.categories
  const active = configuredCategories.filter(c => visible.some(p => p.categoria === c))
  const current = active.some(c => c === category) ? category : 'Todos'
  const filtered = visible.filter(p => (current === 'Todos' || p.categoria === current) && searchKey(p.nome).includes(searchKey(query)))
  const open = isOpen(config, now)
  const secondaryColor = store.theme?.secondaryColor || (segment === 'padaria' ? '#293628' : '#34404a')
  const accentColor = store.theme?.accentColor || '#f3cfb1'
  const primaryColor = store.theme?.primaryColor || '#762b38'
  const backgroundColor = store.theme?.backgroundColor || (segment === 'padaria' ? '#faf6ed' : '#f2f4f7')
  const surfaceColor = store.theme?.surfaceColor || '#ffffff'
  const textColor = readableColor(surfaceColor, store.theme?.textColor)
  const backgroundTextColor = readableColor(backgroundColor, store.theme?.textColor)
  const logoUrl = store.theme?.logoUrl || (segment === 'padaria' ? '/fotos/padaria-modelo.svg' : '/fotos/vitrine-mark.svg')
  const heroImage = banner?.imageUrl || (preset.id === 'bakery' ? '/fotos/vitrine.webp' : visible[0]?.foto || '')
  const heroBackdrop = preset.id === 'automotive'
    ? 'radial-gradient(ellipse at 79% 44%, color-mix(in srgb, var(--store-accent) 24%, transparent), transparent 42%), linear-gradient(115deg, var(--store-secondary), color-mix(in srgb, var(--store-secondary) 66%, var(--store-primary)))'
    : preset.id === 'services'
      ? 'radial-gradient(ellipse at 82% 26%, color-mix(in srgb, var(--store-primary) 60%, white), transparent 46%), linear-gradient(115deg, var(--store-secondary), color-mix(in srgb, var(--store-primary) 76%, var(--store-secondary)))'
      : preset.id === 'beauty'
        ? 'radial-gradient(ellipse at 76% 34%, color-mix(in srgb, var(--store-accent) 38%, transparent), transparent 40%), linear-gradient(115deg, var(--store-secondary), var(--store-primary))'
        : 'linear-gradient(115deg, var(--store-secondary), color-mix(in srgb, var(--store-secondary) 72%, var(--store-primary)))'
  const featuredTitle = preset.id === 'automotive' ? 'Destaques da coleção' : preset.id === 'services' ? 'Serviços em destaque' : preset.id === 'beauty' ? 'Escolhas da comunidade' : preset.id === 'bakery' ? 'Favoritos da casa' : 'Destaques'
  const catalogEyebrow = preset.id === 'automotive' ? 'SELEÇÃO EXCLUSIVA' : preset.id === 'services' ? 'ENCONTRE SEU PRÓXIMO PASSO' : preset.id === 'beauty' ? 'DESCUBRA A COLEÇÃO' : preset.id === 'bakery' ? 'FEITOS PARA VOCÊ' : 'EXPLORE'
  if (preset.id === 'automotive') return <div className="auto-showroom" style={automotiveThemeStyle(store.theme)}>
    <AutomotiveShowroom storeName={storeName} storePath={storePath} products={visible} fields={templateFields} banner={banner} presentation={presentation} theme={store.theme} onSelect={selectProduct} />
    <Footer className="automotive-footer" config={config} storePath={storePath} storeName={storeName} demo={demo} phone={phone} descriptor={preset.descriptor} itemPlural={itemPlural} logoUrl={logoUrl} />
    {selected && <ProductPanel key={selected.id} product={selected} name={name} setName={setName} phone={phone} demo={demo} ctaLabel={ctaLabel} allowOrder={false} fields={templateFields} segment={segment} close={() => setSelected(null)} add={() => undefined} />}
  </div>
  if (preset.id === 'services') return <div className="storefront-theme min-h-screen" data-segment={segment} data-visual-preset={preset.id} style={{ '--color-vinho': primaryColor, '--color-cafe': secondaryColor, '--color-forno': secondaryColor, '--color-ouro': accentColor, '--color-creme': surfaceColor, '--color-papel': surfaceColor, '--color-salvia': backgroundColor, '--color-salvia-forte': `color-mix(in srgb, ${backgroundColor} 82%, ${secondaryColor})`, '--color-tinta': textColor, '--color-casca': `color-mix(in srgb, ${textColor} 68%, ${surfaceColor})`, '--color-linha': `color-mix(in srgb, ${textColor} 18%, ${surfaceColor})`, '--store-primary': primaryColor, '--store-primary-text': readableColor(primaryColor), '--store-secondary': secondaryColor, '--store-secondary-text': readableColor(secondaryColor), '--store-accent': accentColor, '--store-accent-text': readableColor(accentColor) } as React.CSSProperties}>
    <ServicesShowcase storeName={storeName} storePath={storePath} products={visible} fields={templateFields} banner={banner} presentation={presentation} theme={store.theme} phone={phone} showServices={sections.includes('catalog')} />
    {sections.includes('contact') && <Footer className="services-footer" config={config} storePath={storePath} storeName={storeName} demo={demo} phone={phone} descriptor={preset.descriptor} itemPlural={itemPlural} logoUrl={logoUrl} />}
    {selected && <ProductPanel key={selected.id} product={selected} name={name} setName={setName} phone={phone} demo={demo} ctaLabel={ctaLabel} allowOrder={false} fields={templateFields} segment={segment} close={() => setSelected(null)} add={() => undefined} />}
  </div>
  if (preset.id === 'beauty') return <div className="storefront-theme min-h-screen" data-segment={segment} data-visual-preset={preset.id} style={{ backgroundColor, color: backgroundTextColor, '--color-vinho': primaryColor, '--color-cafe': secondaryColor, '--color-forno': secondaryColor, '--color-ouro': accentColor, '--color-creme': surfaceColor, '--color-papel': surfaceColor, '--color-salvia': backgroundColor, '--color-salvia-forte': `color-mix(in srgb, ${backgroundColor} 82%, ${secondaryColor})`, '--color-tinta': textColor, '--color-casca': `color-mix(in srgb, ${textColor} 67%, ${surfaceColor})`, '--color-linha': `color-mix(in srgb, ${primaryColor} 12%, ${surfaceColor})`, '--store-primary': primaryColor, '--store-primary-text': readableColor(primaryColor), '--store-secondary': secondaryColor, '--store-secondary-text': readableColor(secondaryColor), '--store-accent': accentColor, '--store-accent-text': readableColor(accentColor) } as React.CSSProperties}>
    <MiniShopShowcase storeName={storeName} storePath={storePath} products={visible} fields={templateFields} banner={banner} presentation={presentation} theme={store.theme} phone={phone} cartCount={items.length} notice={notice} showCatalog={sections.includes('catalog')} onAddToBag={product => { setItems(previous => [...previous, { key: nextLine++, product, quantity: step(product), note: '' }]); track('add_to_cart', product.id); setNotice(`${product.nome} foi adicionado à sacola.`) }} onOpenBag={() => { setBasket(true); setNotice('') }} />
    {sections.includes('contact') && <Footer className="beauty-footer" config={config} storePath={storePath} storeName={storeName} demo={demo} phone={phone} descriptor={preset.descriptor} itemPlural={itemPlural} logoUrl={logoUrl} />}
    {basket && <Basket items={items} name={name} setName={setName} config={config} phone={phone} demo={demo} segment={segment} close={() => setBasket(false)} change={(key, quantity) => setItems(previous => previous.map(item => item.key === key ? { ...item, quantity } : item))} remove={key => setItems(previous => previous.filter(item => item.key !== key))} />}
  </div>
  if (layout === 'food') return <div className="storefront-theme min-h-screen" data-segment={segment} data-visual-preset="food" style={{ backgroundColor, color: backgroundTextColor, '--store-primary': primaryColor, '--store-primary-text': readableColor(primaryColor), '--store-secondary': secondaryColor, '--store-secondary-text': readableColor(secondaryColor), '--store-accent': accentColor, '--store-accent-text': readableColor(accentColor), '--color-vinho': primaryColor, '--color-cafe': secondaryColor, '--color-forno': secondaryColor, '--color-ouro': accentColor, '--color-creme': surfaceColor, '--color-papel': surfaceColor, '--color-salvia': backgroundColor, '--color-salvia-forte': `color-mix(in srgb, ${backgroundColor} 82%, ${secondaryColor})`, '--color-tinta': textColor, '--color-casca': `color-mix(in srgb, ${textColor} 68%, ${surfaceColor})`, '--color-linha': `color-mix(in srgb, ${textColor} 14%, ${surfaceColor})` } as React.CSSProperties}>
    <FoodShowcase storeName={storeName} storePath={storePath} products={visible} banner={banner} presentation={presentation} theme={store.theme} showFeatured={sections.includes('featured')} showCatalog={sections.includes('catalog')} cartCount={items.length} notice={notice} onAddToBag={product => { setItems(previous => [...previous, { key: nextLine++, product, quantity: step(product), note: '' }]); track('add_to_cart', product.id); setNotice(`${product.nome} foi adicionado ao pedido.`) }} onOpenBag={() => { setBasket(true); setNotice('') }} />
    {sections.includes('contact') && <Footer className="food-footer" config={config} storePath={storePath} storeName={storeName} demo={demo} phone={phone} descriptor={preset.descriptor} itemPlural={itemPlural} logoUrl={logoUrl} />}
    {basket && <Basket items={items} name={name} setName={setName} config={config} phone={phone} demo={demo} segment={segment} close={() => setBasket(false)} change={(key, quantity) => setItems(previous => previous.map(item => item.key === key ? { ...item, quantity } : item))} remove={key => setItems(previous => previous.filter(item => item.key !== key))} />}
  </div>
  return <div className="storefront-theme min-h-screen" data-segment={segment} data-visual-preset={preset.id} style={{ backgroundColor, color: backgroundTextColor, '--store-primary': primaryColor, '--store-primary-text': readableColor(primaryColor), '--store-secondary': secondaryColor, '--store-secondary-text': readableColor(secondaryColor), '--store-accent': accentColor, '--store-accent-text': readableColor(accentColor), '--color-vinho': primaryColor, '--color-cafe': secondaryColor, '--color-forno': secondaryColor, '--color-ouro': accentColor, '--color-creme': surfaceColor, '--color-papel': surfaceColor, '--color-salvia': `color-mix(in srgb, ${backgroundColor} 88%, ${surfaceColor})`, '--color-salvia-forte': `color-mix(in srgb, ${surfaceColor} 82%, ${secondaryColor})`, '--color-tinta': textColor, '--color-casca': `color-mix(in srgb, ${textColor} 68%, ${surfaceColor})`, '--color-linha': `color-mix(in srgb, ${textColor} 18%, ${surfaceColor})` } as React.CSSProperties}>
    <header className="sticky top-0 z-30 border-b border-linha/70 bg-papel/90 text-tinta shadow-[0_3px_18px_#1d281b0d] backdrop-blur-xl">
      <div className={`${wrap} flex min-h-[64px] items-center justify-between gap-1 max-sm:!px-3 sm:min-h-[68px] sm:gap-4`}>
        <Brand href={storePath} name={storeName} light descriptor={preset.descriptor} logoSrc={logoUrl} />
        <div className="hidden items-center gap-2 text-sm font-bold text-casca md:flex"><Icon name="grid" className="size-4" /> Vitrine digital para {segmentLabel}</div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {config.abertura && config.fechamento && <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-cafe/15 bg-white/65 px-2 py-1.5 text-xs font-bold text-cafe shadow-sm sm:gap-1.5 sm:px-3 sm:text-sm"><span className={`size-2 rounded-full ${open ? 'bg-[#5b9b57]' : 'bg-[#cc795d]'}`} />{open ? 'Aberto agora' : 'Fechado'}</span>}
          {phone && <a href={wa(phone)} target="_blank" rel="noreferrer" aria-label={`Falar com ${storeName} no WhatsApp`} className={`${btn} min-w-11 bg-ouro !px-2.5 text-tinta hover:opacity-90 sm:!px-4`}><Icon name="whatsapp" className="size-5" /><span className="hidden sm:inline">WhatsApp</span></a>}
        </div>
      </div>
    </header>
    <main>
      <section className="relative isolate flex min-h-[438px] items-end overflow-hidden bg-forno sm:min-h-[462px] sm:items-center" style={{ color: readableColor(secondaryColor), ...(!heroImage ? { backgroundImage: heroBackdrop } : {}) }}>
        {heroImage && <img src={heroImage} alt={banner?.title || `Vitrine da ${storeName}`} className="absolute inset-0 -z-20 size-full object-cover object-[66%_center] sm:object-[center_48%]" />}
        {heroImage && <div className="absolute inset-0 -z-10 bg-linear-to-t from-forno via-forno/80 to-forno/5 sm:bg-linear-to-r sm:from-forno sm:via-forno/75 sm:to-transparent" />}
        <div className={`${wrap} py-9 sm:py-14`}>
          <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <p className="flex items-center gap-3 text-sm font-black tracking-[.18em] text-ouro uppercase"><span className="h-px w-7 shrink-0 bg-ouro" /> {storeName}</p>
            {demo && <DemoBadge dark />}
          </div>
          <h1 className="max-w-[740px] font-display text-[clamp(2.45rem,5.15vw,4.35rem)] leading-[1.04] font-bold tracking-[-.035em]">{heroTitle}</h1>
          <p className="mt-5 max-w-[410px] text-base leading-relaxed opacity-90 sm:text-lg">{heroSubtitle}</p>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-2">
            {(sections.includes('catalog') || sections.includes('contact')) && <a href={sections.includes('catalog') ? '#cardapio' : '#contato'} className={`${btn} min-h-12 bg-ouro !px-5 text-tinta hover:opacity-90`}>Ver {itemPlural} <Icon name="down" className="size-4" /></a>}
            {demo && <span className="ml-auto"><FllatechCredit /></span>}
          </div>
        </div>
      </section>
      {sections.includes('featured') && featured.length > 0 && <section className={`${wrap} pt-9 pb-10 sm:pt-12 sm:pb-15`} aria-labelledby="destaques">
        <div className="mb-6 text-center sm:mb-8">
          <div className="mb-2 flex items-center justify-center gap-3 text-vinho"><span className="h-px w-8 bg-ouro" /><Icon name={segment === 'padaria' ? 'flame' : 'grid'} className="size-6" /><span className="h-px w-8 bg-ouro" /></div>
          <h2 id="destaques" className="font-display text-4xl font-bold tracking-tight sm:text-[45px]">{featuredTitle}</h2>
          <p className="mt-2 text-base text-casca">Itens em destaque nesta vitrine.</p>
        </div>
        {featured.length ? <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 sm:gap-6">{featured.map(product => <Card key={product.id} product={product} select={selectProduct} featured ctaLabel={ctaLabel} fields={templateFields} segment={segment} />)}</div> : <div className="mx-auto grid min-h-40 max-w-3xl place-content-center gap-2 rounded-2xl border border-linha bg-papel px-6 py-8 text-center shadow-sm"><span className="text-xs font-extrabold tracking-[.18em] text-vinho">{preset.descriptor}</span><h3 className="font-display text-2xl font-bold">Uma seleção especial está a caminho</h3><p className="mx-auto max-w-lg text-sm text-casca">Novos destaques de {storeName} serão apresentados aqui.</p></div>}
      </section>}
      {sections.includes('catalog') && <section id="cardapio" className="border-t border-linha bg-salvia pb-14" aria-labelledby="titulo-cardapio">
        <div className={`${wrap} pt-9 pb-5 sm:pt-12`}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="mb-1 flex flex-wrap items-center gap-x-3 gap-y-2"><p className="text-sm font-black tracking-[.17em] text-vinho uppercase">{String(presentation.catalogEyebrow || catalogEyebrow)}</p>{demo && <DemoBadge />}</div>
          <h2 id="titulo-cardapio" className="font-display text-4xl font-bold tracking-tight sm:text-[45px]">{catalogTitle}</h2>
            </div>
          <label className="relative w-full sm:w-80"><span className="sr-only">Buscar {itemPlural} por nome</span><Icon name="search" className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-vinho" /><input type="search" className={`${field} !pl-10`} placeholder={String(presentation.searchPlaceholder || `Buscar ${itemPlural}`)} value={query} onChange={e => setQuery(e.target.value)} /></label>
          </div>
        </div>
        <nav aria-label={`Categorias de ${itemPlural}`} className="sticky top-16 z-10 border-y border-linha bg-salvia sm:top-[68px]">
          <div className={`${wrap} flex flex-wrap gap-2 py-2`}>{['Todos', ...active].map(c => <button key={c} type="button" aria-pressed={current === c} onClick={() => setCategory(c)} className={`${btn} ${current === c ? 'bg-cafe text-white' : 'bg-papel text-cafe hover:bg-salvia-forte'}`}>{c === 'Todos' && <Icon name="grid" className="size-4" />}{c}</button>)}</div>
        </nav>
        <div className={`${wrap} pt-6`}>
          <p aria-live="polite" className="mb-4 text-sm font-bold text-casca">{filtered.length} {filtered.length === 1 ? String(presentation.itemSingular || 'item') : itemPlural}</p>
          {filtered.length ? <div className={`grid gap-5 sm:gap-6 ${layout === 'services' ? 'grid-cols-1' : layout === 'gallery' ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2 md:grid-cols-3'}`}>{filtered.map(product => <Card key={product.id} product={product} select={selectProduct} ctaLabel={ctaLabel} layout={layout} fields={templateFields} segment={segment} />)}</div> : <div className="rounded-xl border border-linha bg-creme p-6"><h3 className="font-display text-xl font-bold">Nenhum item encontrado</h3><p className="mt-2 text-casca">Tente outro nome ou escolha outra categoria.</p><button className={`${outline} mt-4`} onClick={() => { setQuery(''); setCategory('Todos') }}>Limpar filtros</button></div>}
        </div>
      </section>}
    </main>
    {sections.includes('contact') && <Footer config={config} storePath={storePath} storeName={storeName} demo={demo} phone={phone} descriptor={preset.descriptor} itemPlural={itemPlural} logoUrl={logoUrl} />}
    <div className="fixed right-4 bottom-4 z-20 flex flex-col items-end gap-2 sm:right-7 sm:bottom-6">
      <div role="status" className={notice ? 'rounded-lg bg-cafe px-4 py-2 text-sm font-bold text-white shadow-lg' : 'sr-only'}>{notice}</div>
      {ctaMode === 'whatsapp' && visible.some(product => product.preco !== undefined) && <button onClick={() => { setBasket(true); setNotice('') }} className={`${primary} min-h-12 !rounded-full border border-white/40 !px-4 shadow-[0_5px_20px_#3b20134d]`}><Icon name="bag" /> Sacola <span className="grid min-h-6 min-w-6 place-items-center rounded-full bg-ouro px-1 text-xs font-black text-tinta">{items.length}</span></button>}
    </div>
    {selected && <ProductPanel key={selected.id} product={selected} name={name} setName={setName} phone={phone} demo={demo} ctaLabel={ctaLabel} allowOrder={ctaMode === 'whatsapp'} fields={templateFields} segment={segment} close={() => setSelected(null)} add={item => { track('add_to_cart', item.product.id); setItems(prev => [...prev, item]); setSelected(null); setNotice('Item adicionado à sacola.') }} />}
    {basket && <Basket items={items} name={name} setName={setName} config={config} phone={phone} demo={demo} segment={segment} close={() => setBasket(false)} change={(key, quantity) => setItems(prev => prev.map(item => item.key === key ? { ...item, quantity } : item))} remove={key => setItems(prev => prev.filter(item => item.key !== key))} />}
  </div>
}

