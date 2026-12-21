import { demo, type Store } from './model'

export type StoreRepository = {
  key(tenantSlug: string): string
  load(tenantSlug: string): Store
  save(tenantSlug: string, store: Store): boolean
}

// Temporary adapter for the Figma demo. Replace with API-backed data once the API is ready.
export const demoStoreRepository: StoreRepository = {
  key: tenantSlug => `vitrine-store-v1:${tenantSlug}`,
  load(tenantSlug) {
    try {
      const saved = localStorage.getItem(this.key(tenantSlug))
      return saved ? JSON.parse(saved) as Store : demo
    } catch {
      return demo
    }
  },
  save(tenantSlug, store) {
    try {
      localStorage.setItem(this.key(tenantSlug), JSON.stringify(store))
      return true
    } catch {
      return false
    }
  },
}
