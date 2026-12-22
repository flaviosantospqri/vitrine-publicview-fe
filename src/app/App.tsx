import { useEffect, useState } from 'react'
import StoreAdminPage from '../features/store-admin/StoreAdminPage'
import StorefrontPage from '../features/storefront/StorefrontPage'
import type { Store } from '../features/storefront/model'
import { demo } from '../features/storefront/model'
import { acceptInvitation, captureStoreEvent, currentIdentity, loadPublicStore, login, logout, saveTenantStore, tenantAdminContext } from '../features/storefront/apiRepository'
import { resolveRoute } from './resolveRoute'
import { field, primary, wrap } from '../shared/ui/Interface'

const emptyStore: Store = { produtos: [], config: { abertura: '', fechamento: '', entrega: 0, whatsapp: '' }, theme: { primaryColor: '#762b38', secondaryColor: '#293628', accentColor: '#f3cfb1' }, banners: [] }
type AdminState = 'loading' | 'signed-out' | 'ready' | 'denied'

function cachedStore(slug: string): Store | null {
  try {
    const value = localStorage.getItem(`vitrine-public-store:${slug}`)
    if (!value) return null
    const store = JSON.parse(value) as Store
    return store.tenantSlug === slug && !store.isDemo ? store : null
  } catch { return null }
}

async function findAdminStore(slug: string) {
  const identity = await currentIdentity()
  const contexts = await Promise.all(identity.memberships.map(async membership => {
    try { return await tenantAdminContext(membership.tenantId) } catch { return null }
  }))
  return contexts.find((context): context is Store => context !== null && context.tenantSlug === slug) ?? null
}

export default function App() {
  const route = resolveRoute(window.location.pathname, window.location.search)
  const tenantSlug = 'tenantSlug' in route ? route.tenantSlug : ''
  const [store, setStore] = useState<Store>(() => route.page === 'storefront' ? cachedStore(route.tenantSlug) ?? emptyStore : emptyStore)
  const [publicLoading, setPublicLoading] = useState(() => route.page === 'storefront' && !cachedStore(route.tenantSlug))
  const [publicError, setPublicError] = useState('')
  const [adminState, setAdminState] = useState<AdminState>('loading')
  const [adminError, setAdminError] = useState('')
  const [identityName, setIdentityName] = useState('')

  useEffect(() => {
    if (route.page === 'storefront' || route.page === 'store-admin') {
      const name = store.tenantName?.trim()
      document.title = name ? `${name} | Cardápio digital` : 'Vitrine | Cardápio digital'
    } else if (route.page === 'invitation') document.title = 'Ative seu acesso | Vitrine'
    else document.title = 'Página não encontrada | Vitrine'
  }, [route.page, store.tenantName])

  useEffect(() => {
    let active = true
    if (route.page === 'storefront') {
      setPublicError('')
      const cached = cachedStore(route.tenantSlug)
      if (cached) { setStore(cached); setPublicLoading(false) }
      else { setStore(emptyStore); setPublicLoading(true) }
      loadPublicStore(route.tenantSlug).then(result => {
        if (!active) return
        setStore(result)
        try { localStorage.setItem(`vitrine-public-store:${route.tenantSlug}`, JSON.stringify(result)) } catch { /* Cache improves later loads when browser storage is available. */ }
      }).catch(error => {
        if (!active) return
        if (import.meta.env.DEV && route.tenantSlug === 'padaria-modelo') { setStore(demo); return }
        setPublicError(error instanceof Error ? error.message : 'Não foi possível carregar esta vitrine.')
      }).finally(() => { if (active) setPublicLoading(false) })
    } else if (route.page === 'store-admin') {
      setAdminState('loading')
      findAdminStore(route.tenantSlug).then(result => {
        if (!active) return
        if (!result) { setAdminState('denied'); setAdminError('Sua conta não tem acesso a esta área.'); return }
        setStore(result); setAdminState('ready')
      }).catch(() => { if (active) setAdminState('signed-out') })
    }
    return () => { active = false }
  }, [route.page, tenantSlug])

  if (route.page === 'not-found') return <main className={`${wrap} py-20`}><h1 className="font-display text-3xl font-bold">Página não encontrada</h1><p className="mt-3 text-casca">Confira o endereço da vitrine.</p><a className="mt-5 inline-block underline" href="/">Voltar ao início</a></main>
  if (route.page === 'invitation') return <InvitationPage token={route.token} />

  const storePath = `/${tenantSlug}`
  if (route.page === 'store-admin') {
    const adminSlug = tenantSlug
    async function authenticate(email: string, password: string) {
      try {
        await login(email, password)
        const next = await findAdminStore(adminSlug)
        if (!next) { await logout(); throw new Error('Esta conta não tem acesso a esta área.') }
        const identity = await currentIdentity()
        setIdentityName(identity.name); setStore(next); setAdminError(''); setAdminState('ready')
      } catch (error) { setAdminState('signed-out'); setAdminError(error instanceof Error ? error.message : 'Não foi possível entrar.') }
    }
    async function signOut() { try { await logout() } finally { setAdminState('signed-out'); setStore(emptyStore) } }
    async function save(next: Store) {
      if (!store.tenantId) return false
      try { setStore(await saveTenantStore(store.tenantId, store, next)); return true }
      catch (error) { setAdminError(error instanceof Error ? error.message : 'Não foi possível salvar.'); return false }
    }
    return <StoreAdminPage store={store} storePath={storePath} state={adminState} error={adminError} identityName={identityName} login={authenticate} logout={signOut} save={save} />
  }

  if (publicLoading) return <main className="grid min-h-screen place-items-center bg-salvia px-5 text-cafe"><div role="status" className="flex flex-col items-center gap-4"><span className="h-9 w-9 animate-spin rounded-full border-[3px] border-cafe/15 border-t-vinho"/><span className="font-display text-xl font-bold">Abrindo sua vitrine…</span></div></main>
  if (publicError) return <main className={`${wrap} grid min-h-[70vh] content-center py-12`}><h1 className="font-display text-3xl font-bold">Vitrine indisponível</h1><p className="mt-3 max-w-xl text-casca">{publicError}</p></main>
  return <StorefrontPage store={store} storePath={storePath} track={(type, productId) => { if (!store.isDemo) void captureStoreEvent(tenantSlug, type, productId).catch(() => undefined) }} />
}

function InvitationPage({ token }: { token: string }) {
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setError('')
    if (password !== confirm) { setError('As senhas não coincidem.'); return }
    setBusy(true)
    try {
      const user = await acceptInvitation(token, name.trim(), password)
      await login(user.email, password)
      const identity = await currentIdentity()
      const contexts = await Promise.all(identity.memberships.map(async membership => { try { return await tenantAdminContext(membership.tenantId) } catch { return null } }))
      const firstStore = contexts.find((context): context is Store => context !== null)
      if (!firstStore?.tenantSlug) throw new Error('A conta foi ativada, mas não encontrei um cliente vinculado. Peça um novo convite à plataforma.')
      window.location.replace(`/${firstStore.tenantSlug}/admin`)
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Não foi possível ativar o acesso.'); setBusy(false) }
  }
  return <main className={`${wrap} grid min-h-screen content-center py-10`}><section className="mx-auto w-full max-w-md rounded-xl border border-linha bg-[#fffaf1] p-5 sm:p-7"><h1 className="font-display text-3xl font-bold">Ative o acesso ao seu ambiente</h1><p className="mt-2 text-sm text-casca">Crie sua senha para acessar e configurar sua vitrine.</p><form className="mt-5 grid gap-4" onSubmit={submit}><label className="grid gap-1 font-bold">Nome<input required autoComplete="name" className={field} value={name} onChange={event => setName(event.target.value)} /></label><label className="grid gap-1 font-bold">Senha<input required minLength={12} type="password" autoComplete="new-password" className={field} value={password} onChange={event => setPassword(event.target.value)} /></label><label className="grid gap-1 font-bold">Confirme a senha<input required minLength={12} type="password" autoComplete="new-password" className={field} value={confirm} onChange={event => setConfirm(event.target.value)} /></label>{error && <p role="alert" className="text-sm font-bold text-vinho">{error}</p>}<button disabled={busy} className={`${primary} disabled:opacity-60`}>{busy ? 'Ativando acesso…' : 'Ativar acesso'}</button></form><p className="mt-4 text-xs text-casca">Este convite é pessoal, de uso único e expira em sete dias.</p></section></main>
}
