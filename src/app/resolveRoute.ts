export const demoTenantSlug = 'padaria-modelo'

export type AppRoute =
  | { page: 'storefront'; tenantSlug: string }
  | { page: 'store-admin'; tenantSlug: string }
  | { page: 'invitation'; token: string }
  | { page: 'not-found' }

export function resolveRoute(pathname: string, search = ''): AppRoute {
  const parts = pathname.split('/').filter(Boolean)

  if (parts.length === 1 && parts[0] === 'convite') {
    const token = new URLSearchParams(search).get('token')
    return token ? { page: 'invitation', token } : { page: 'not-found' }
  }

  if (parts.length === 0) return { page: 'storefront', tenantSlug: demoTenantSlug }
  if (parts.length === 1 && parts[0] === 'admin') {
    return { page: 'store-admin', tenantSlug: demoTenantSlug }
  }

  const [tenantSlug, section] = parts
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(tenantSlug)) return { page: 'not-found' }
  if (parts.length === 1) return { page: 'storefront', tenantSlug }
  if (parts.length === 2 && section === 'admin') return { page: 'store-admin', tenantSlug }

  return { page: 'not-found' }
}
