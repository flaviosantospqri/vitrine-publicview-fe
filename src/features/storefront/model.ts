import demoProducts from './demo-products.json'

export const categories = ['Pães', 'Biscoitos', 'Doces', 'Salgados', 'Bolos', 'Restaurante', 'Encomendas'] as const
export const units = ['kg', 'unidade', 'pacote'] as const
export type TemplateField = { key: string; label: string; type: 'text' | 'number' | 'select' | 'boolean'; required: boolean; options?: string[] }
export type StoreTheme = { primaryColor?: string; secondaryColor?: string; accentColor?: string; backgroundColor?: string; surfaceColor?: string; textColor?: string; logoUrl?: string; faviconUrl?: string }
export type StoreTemplateDefinition = { categories: string[]; fields: TemplateField[]; theme?: StoreTheme; banners?: StoreBanner[]; presentation: Record<string, unknown> }
export type Product = {
  id: string | number
  nome: string
  categoria: string
  descricao: string
  preco?: number
  unidade?: string
  atributos: Record<string, unknown>
  foto: string
  naVitrine: boolean
  esgotado: boolean
  destaque: boolean
}
export type Settings = { abertura: string; fechamento: string; entrega: number; whatsapp?: string }
export type StoreBanner = { imageUrl: string; title?: string; subtitle?: string }
export type Store = { produtos: Product[]; config: Settings; tenantId?: string; tenantName?: string; tenantSlug?: string; segment?: string; template?: StoreTemplateDefinition; theme?: StoreTheme; banners?: StoreBanner[]; isDemo?: boolean }
export type OrderLine = { key: number; product: Product; quantity: number; note: string }
export const fllatechWhatsApp = '5532984453185'
export const demo: Store = {
  produtos: demoProducts.map(product => ({ ...product, atributos: {} })) as Product[],
  config: { abertura: '06:00', fechamento: '20:00', entrega: 5, whatsapp: fllatechWhatsApp },
  theme: { primaryColor: '#762b38', secondaryColor: '#293628', accentColor: '#f3cfb1' },
  banners: [{ imageUrl: '/fotos/vitrine.webp', title: 'Da vitrine da padaria', subtitle: 'direto no WhatsApp' }],
  isDemo: true,
}
export const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format
export const cents = (item: OrderLine) => Math.round((item.product.preco ?? 0) * (item.product.unidade === 'kg' ? item.quantity / 1000 : item.quantity) * 100)
export const step = (p: Product) => p.unidade === 'kg' ? 100 : 1
export const amount = (p: Product, q: number) => `${q} ${p.unidade === 'kg' ? 'g' : `${p.unidade || 'unidade'}${q === 1 ? '' : 's'}`}`
export const wa = (number: string, message?: string) => `https://wa.me/${number.replace(/\D/g, '')}${message ? `?text=${encodeURIComponent(message)}` : ''}`
export const interestLink = wa(fllatechWhatsApp, 'Oi, Fllatech! Adorei a vitrine digital para padarias e quero ter a minha. Como funciona?')

export function isOpen(config: Settings, date: Date) {
  const now = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(date)
  const { abertura, fechamento } = config
  return abertura < fechamento ? now >= abertura && now < fechamento : abertura > fechamento && (now >= abertura || now < fechamento)
}
