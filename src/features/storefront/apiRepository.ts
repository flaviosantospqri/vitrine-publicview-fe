const apiBase = (import.meta.env.VITE_API_URL || 'https://vitrine-fllatech-backend.onrender.com').replace(/\/$/, '')
import type { Product, Store } from './model'
import { storefrontPreset } from './visualPresets'

export type ApiIdentity = { userId: string; email: string; name: string; platformRole: string | null; memberships: Array<{ tenantId: string; role: string }> }
type ApiProduct = { id: string; name: string; category: string; description: string; priceCents: number | null; unit: string; attributes?: Record<string, unknown>; photoUrl: string; visible: boolean; soldOut: boolean; featured: boolean }
type ApiConfig = { tenantId: string; settings: Record<string, unknown>; theme: Record<string, unknown>; banners: unknown[] }
type ApiStore = { id: string; slug: string; name: string; segment?: string; isShowcase?: boolean; configuration: ApiConfig | null; products: ApiProduct[] }
type ApiTenantContext = ApiStore & { status: string }

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${apiBase}/api/v1${path}`, { ...init, credentials: 'include', headers: { ...(init.body && !(init.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}), ...init.headers } })
  const body = response.status === 204 ? null : await response.json().catch(() => null)
  if (!response.ok) {
    const message = typeof body?.message === 'string' ? body.message : Array.isArray(body?.message) ? body.message.join(' ') : `A API respondeu com erro (${response.status}).`
    throw new Error(message)
  }
  return body as T
}

const validCategories = ['Pães', 'Biscoitos', 'Doces', 'Salgados', 'Bolos', 'Restaurante', 'Encomendas'] as const
const validUnits = ['kg', 'unidade', 'pacote'] as const
function mapProduct(product: ApiProduct, supportsUnit: boolean): Product {
  return { id: product.id, nome: product.name, categoria: product.category || 'Geral', descricao: product.description || '', ...(product.priceCents !== null ? { preco: product.priceCents / 100 } : {}), unidade: supportsUnit ? product.unit || '' : '', atributos: product.attributes || {}, foto: product.photoUrl || '', naVitrine: product.visible, esgotado: product.soldOut, destaque: product.featured }
}
function mapStore(source: ApiStore): Store {
  const settings = source.configuration?.settings ?? {}
  const segment = source.segment || 'padaria'
  const preset = storefrontPreset(segment)
  const presetTheme = preset.theme
  const storedPrimary = typeof source.configuration?.theme?.primaryColor === 'string' ? source.configuration.theme.primaryColor : undefined
  const storedSecondary = typeof source.configuration?.theme?.secondaryColor === 'string' ? source.configuration.theme.secondaryColor : undefined
  const storedAccent = typeof source.configuration?.theme?.accentColor === 'string' ? source.configuration.theme.accentColor : undefined
  const legacy = (...values: string[]) => values.map(value => value.toLowerCase())
  const choose = (value: unknown, fallback: string, oldDefaults: string[] = []) => typeof value === 'string' && value && !legacy(...oldDefaults).includes(value.toLowerCase()) ? value : fallback
  return {
    tenantId: source.id,
    tenantName: source.name,
    tenantSlug: source.slug,
    segment,
    isDemo: source.isShowcase === true || settings.isDemo === true,
    produtos: source.products.map(product => mapProduct(product, preset.id === 'bakery')),
    config: { abertura: typeof settings.abertura === 'string' ? settings.abertura : '', fechamento: typeof settings.fechamento === 'string' ? settings.fechamento : '', entrega: typeof settings.entrega === 'number' ? settings.entrega : 0, whatsapp: typeof settings.whatsapp === 'string' ? settings.whatsapp : '' },
    theme: { primaryColor: choose(storedPrimary, presetTheme.primaryColor, ['#34404a', ...(segment === 'padaria' ? [] : ['#762b38'])]), secondaryColor: choose(storedSecondary, presetTheme.secondaryColor, ['#34404a', '#293628']), accentColor: choose(storedAccent, presetTheme.accentColor, ['#d7a95b', '#f3cfb1']), backgroundColor: choose(source.configuration?.theme?.backgroundColor, presetTheme.backgroundColor, ['#f2f4f7', '#faf6ed']), surfaceColor: choose(source.configuration?.theme?.surfaceColor, presetTheme.surfaceColor, ['#ffffff']), textColor: choose(source.configuration?.theme?.textColor, presetTheme.textColor, ['#26313c']), logoUrl: typeof source.configuration?.theme?.logoUrl === 'string' ? source.configuration.theme.logoUrl : undefined, faviconUrl: typeof source.configuration?.theme?.faviconUrl === 'string' ? source.configuration.theme.faviconUrl : undefined },
    template: (settings.templateSnapshot && typeof settings.templateSnapshot === 'object' ? settings.templateSnapshot : undefined) as Store['template'],
    banners: (source.configuration?.banners ?? []).filter((banner): banner is { imageUrl: string; title?: string; subtitle?: string } => typeof banner === 'object' && banner !== null && 'imageUrl' in banner && typeof banner.imageUrl === 'string'),
  }
}
export async function loadPublicStore(slug: string) { return mapStore(await apiRequest<ApiStore>(`/public/tenants/${encodeURIComponent(slug)}/storefront`)) }
export async function tenantAdminContext(tenantId: string) { return mapStore(await apiRequest<ApiTenantContext>(`/tenants/${encodeURIComponent(tenantId)}/admin/context`)) }
export async function currentIdentity() { return apiRequest<ApiIdentity>('/auth/me') }
export async function invitationDetails(token: string) { return apiRequest<{ email: string; name: string; tenantName: string | null; tenantSlug: string | null; segment: string | null }>(`/auth/invitation?token=${encodeURIComponent(token)}`) }
export async function login(email: string, password: string) { return apiRequest('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }) }
export async function logout() { return apiRequest('/auth/logout', { method: 'POST' }) }
export async function acceptInvitation(token: string, name: string, password: string) { return apiRequest<{ id: string; email: string; name: string }>('/auth/accept-invitation', { method: 'POST', body: JSON.stringify({ token, name, password }) }) }

export async function saveTenantStore(tenantId: string, previous: ReturnType<typeof mapStore>, next: ReturnType<typeof mapStore>) {
  const prevById = new Map(previous.produtos.filter(product => product.id).map(product => [String(product.id), product]))
  const nextById = new Map(next.produtos.filter(product => product.id).map(product => [String(product.id), product]))
  for (const [id] of prevById) if (!nextById.has(id)) await apiRequest(`/tenants/${tenantId}/admin/products/${encodeURIComponent(id)}`, { method: 'DELETE' })
  for (const product of next.produtos) {
    const payload = { name: product.nome, category: product.categoria, description: product.descricao, priceCents: product.preco === undefined ? null : Math.round(product.preco * 100), unit: product.unidade || '', attributes: product.atributos || {}, photoUrl: product.foto, visible: product.naVitrine, soldOut: product.esgotado, featured: product.destaque }
    if (typeof product.id === 'string' && prevById.has(product.id)) await apiRequest(`/tenants/${tenantId}/admin/products/${encodeURIComponent(product.id)}`, { method: 'PATCH', body: JSON.stringify(payload) })
    else await apiRequest(`/tenants/${tenantId}/admin/products`, { method: 'POST', body: JSON.stringify(payload) })
  }
  if (JSON.stringify(previous.config) !== JSON.stringify(next.config) || JSON.stringify(previous.template) !== JSON.stringify(next.template) || JSON.stringify(previous.theme) !== JSON.stringify(next.theme) || JSON.stringify(previous.banners) !== JSON.stringify(next.banners)) await apiRequest(`/tenants/${tenantId}/admin/configuration`, { method: 'PATCH', body: JSON.stringify({ settings: { ...next.config, templateSnapshot: next.template ?? {} }, theme: next.theme ?? {}, banners: next.banners ?? [] }) })
  return tenantAdminContext(tenantId)
}

export async function uploadTenantAsset(tenantId: string, file: File) {
  const form = new FormData()
  form.set('file', file)
  return apiRequest<{ url: string }>(`/tenants/${encodeURIComponent(tenantId)}/admin/assets`, { method: 'POST', body: form })
}

export function captureStoreEvent(slug: string, type: 'page_view' | 'cta_click' | 'add_to_cart', productId?: string | number) {
  return apiRequest(`/public/tenants/${encodeURIComponent(slug)}/events`, { method: 'POST', body: JSON.stringify({ eventId: crypto.randomUUID(), type, occurredAt: new Date().toISOString(), ...(productId ? { metadata: { productId: String(productId) } } : {}) }) })
}
