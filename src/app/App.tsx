import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import StoreAdminPage from '../features/store-admin/StoreAdminPage'
import StorefrontPage from '../features/storefront/StorefrontPage'
import type { Store } from '../features/storefront/model'
import { demo } from '../features/storefront/model'
import serviceDemo from '../features/storefront/serviceDemo'
import miniShopDemo from '../features/storefront/miniShopDemo'
import { acceptInvitation, captureStoreEvent, currentIdentity, invitationDetails, loadPublicStore, login, logout, saveTenantStore, tenantAdminContext } from '../features/storefront/apiRepository'
import { resolveRoute } from './resolveRoute'
import { field, primary, wrap } from '../shared/ui/Interface'

const emptyStore: Store = { produtos: [], config: { abertura: '', fechamento: '', entrega: 0, whatsapp: '' }, theme: { primaryColor: '#34404a', secondaryColor: '#34404a', accentColor: '#d7a95b' }, banners: [] }
type AdminState = 'loading' | 'signed-out' | 'ready' | 'denied'

function cachedStore(slug: string): Store | null {
  try {
    const value = localStorage.getItem(`vitrine-public-store:${slug}`)
    if (!value) return null
    const store = JSON.parse(value) as Store
    return store.tenantSlug === slug && !store.isDemo ? store : null
  } catch { return null }
}

function showcaseDemo(slug: string): Store | null {
  if (!import.meta.env.DEV) return null
  if (slug === serviceDemo.tenantSlug) return serviceDemo
  if (slug === miniShopDemo.tenantSlug) return miniShopDemo
  return null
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
  const [store, setStore] = useState<Store>(() => route.page === 'storefront' ? showcaseDemo(route.tenantSlug) ?? cachedStore(route.tenantSlug) ?? emptyStore : route.page === 'store-admin' ? cachedStore(route.tenantSlug) ?? emptyStore : emptyStore)
  const [publicLoading, setPublicLoading] = useState(() => route.page === 'storefront' && !showcaseDemo(route.tenantSlug) && !cachedStore(route.tenantSlug))
  const [publicError, setPublicError] = useState('')
  const [adminState, setAdminState] = useState<AdminState>('loading')
  const [adminError, setAdminError] = useState('')
  const [identityName, setIdentityName] = useState('')

  useEffect(() => {
    if (route.page === 'storefront' || route.page === 'store-admin') {
      const name = store.tenantName?.trim()
      document.title = name ? `${name} | Vitrine digital` : 'Vitrine digital | Fllatech'
    } else if (route.page === 'invitation') document.title = 'Ative seu acesso | Vitrine'
    else document.title = 'Página não encontrada | Vitrine'
    const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
    if (icon) {
      const iconUrl = (route.page === 'storefront' || route.page === 'store-admin') ? store.theme?.faviconUrl || (store.segment === 'padaria' ? '/fotos/padaria-modelo.svg' : '/fotos/vitrine-mark.svg') : '/fotos/vitrine-mark.svg'
      const extension = new URL(iconUrl, window.location.href).pathname.split('.').pop()?.toLowerCase()
      const iconType: Record<string, string> = { svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', ico: 'image/x-icon' }
      const freshIconUrl = new URL(iconUrl, window.location.href)
      freshIconUrl.searchParams.set('_v', String(Date.now()))
      icon.href = freshIconUrl.href
      if (extension && iconType[extension]) icon.type = iconType[extension]
      else icon.removeAttribute('type')
    }
  }, [route.page, store.tenantName, store.theme?.faviconUrl, store.segment])

  useEffect(() => {
    let active = true
    if (route.page === 'storefront') {
      const preview = showcaseDemo(route.tenantSlug)
      if (preview) {
        setStore(preview)
        setPublicError('')
        setPublicLoading(false)
        return () => { active = false }
      }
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
        setStore(result)
        try { localStorage.setItem(`vitrine-public-store:${route.tenantSlug}`, JSON.stringify(result)) } catch { /* Keeps tenant branding available while the next admin session loads. */ }
        setAdminState('ready')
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
        setIdentityName(identity.name); setStore(next)
        try { localStorage.setItem(`vitrine-public-store:${adminSlug}`, JSON.stringify(next)) } catch { /* Keeps tenant branding available while the next admin session loads. */ }
        setAdminError(''); setAdminState('ready')
      } catch (error) { setAdminState('signed-out'); setAdminError(error instanceof Error ? error.message : 'Não foi possível entrar.') }
    }
    async function signOut() { try { await logout() } finally { setAdminState('signed-out'); setStore(cachedStore(adminSlug) ?? emptyStore) } }
    async function save(next: Store) {
      if (!store.tenantId) return false
      try { setStore(await saveTenantStore(store.tenantId, store, next)); return true }
      catch (error) { setAdminError(error instanceof Error ? error.message : 'Não foi possível salvar.'); return false }
    }
    return <StoreAdminPage store={store} storePath={storePath} state={adminState} error={adminError} identityName={identityName} login={authenticate} logout={signOut} save={save} />
  }

  if (publicLoading) return <main className="grid min-h-screen place-items-center bg-[#f4f6f8] px-5 text-[#34404a]"><div role="status" className="flex flex-col items-center gap-4"><span className="h-9 w-9 animate-spin rounded-full border-[3px] border-[#34404a]/15 border-t-[#34404a]"/><span className="font-display text-xl font-bold">Abrindo sua vitrine…</span></div></main>
  if (publicError) return <main className={`${wrap} grid min-h-[70vh] content-center py-12`}><h1 className="font-display text-3xl font-bold">Vitrine indisponível</h1><p className="mt-3 max-w-xl text-casca">{publicError}</p></main>
  return <StorefrontPage store={store} storePath={storePath} track={(type, productId) => { if (!store.isDemo) void captureStoreEvent(tenantSlug, type, productId).catch(() => undefined) }} />
}

function InvitationPage({ token }: { token: string }) {
  type Values = { name: string; email: string; password: string; confirm: string }
  const [invitation, setInvitation] = useState<{ email: string; name: string; tenantName: string | null; tenantSlug: string | null; segment: string | null } | null>(null)
  const [error, setError] = useState('')
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting, isValid } } = useForm<Values>({ mode: 'onChange', defaultValues: { name: '', email: '', password: '', confirm: '' } })
  const password = watch('password')
  useEffect(() => {
    let active = true
    invitationDetails(token).then(details => { if (active) { setInvitation(details); setValue('name', details.name, { shouldValidate: true }); setValue('email', details.email, { shouldValidate: true }) } }).catch(failure => { if (active) setError(failure instanceof Error ? failure.message : 'Este convite é inválido ou expirou.') })
    return () => { active = false }
  }, [token, setValue])
  useEffect(() => { document.title = invitation?.tenantName ? `Ative seu acesso | ${invitation.tenantName}` : 'Ative seu acesso | Vitrine' }, [invitation?.tenantName])
  async function submit({ name, password: submittedPassword }: Values) {
    setError('')
    try {
      const user = await acceptInvitation(token, name.trim(), submittedPassword)
      await login(user.email, submittedPassword)
      const identity = await currentIdentity()
      const contexts = await Promise.all(identity.memberships.map(async membership => { try { return await tenantAdminContext(membership.tenantId) } catch { return null } }))
      const target = contexts.find((context): context is Store => context !== null && context.tenantSlug === invitation?.tenantSlug) ?? contexts.find((context): context is Store => context !== null)
      if (!target?.tenantSlug) throw new Error('A conta foi ativada, mas não encontrei uma área vinculada a este convite. Peça ajuda ao responsável pela plataforma.')
      window.location.replace(`/${target.tenantSlug}/admin`)
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Não foi possível ativar o acesso.') }
  }
  return <main className="grid min-h-screen place-items-center bg-[#f2f4f7] px-4 py-10 text-[#202833] sm:px-8"><section className="w-full max-w-xl rounded-2xl border border-[#d9dee5] bg-white p-6 shadow-[0_20px_60px_#17212b12] sm:p-9"><div className="mb-7 flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-[#eef1f5] text-lg font-black text-[#354255]">V</span><div><strong className="block text-sm">Vitrine</strong><span className="text-xs text-[#66717f]">Ativação segura da conta</span></div></div>{invitation ? <><span className="text-xs font-extrabold tracking-[.12em] text-[#66717f] uppercase">{invitation.tenantName ? `ACESSO À ${invitation.tenantName}` : 'CONVITE DE ACESSO'}</span><h1 className="mt-2 font-display text-3xl font-bold">Ative seu acesso</h1><p className="mt-2 text-sm text-[#66717f]">Confirme seus dados e crie uma senha para acessar a área restrita.</p><form className="mt-6 grid gap-4" onSubmit={handleSubmit(submit)}><label className="grid gap-1.5 text-sm font-bold">Nome<input autoComplete="name" className={`${field} border-[#cfd5dd] focus-visible:outline-[#64748b]`} {...register('name', { required: 'Informe seu nome.' })}/>{errors.name&&<small className="text-red-700">{errors.name.message}</small>}</label><label className="grid gap-1.5 text-sm font-bold">E-mail<input type="email" readOnly className={`${field} border-[#cfd5dd] bg-[#f6f7f9] text-[#566273]`} {...register('email')}/></label><label className="grid gap-1.5 text-sm font-bold">Senha<input type="password" autoComplete="new-password" className={`${field} border-[#cfd5dd] focus-visible:outline-[#64748b]`} {...register('password', { required: 'Defina uma senha.', minLength: { value: 8, message: 'Use pelo menos 8 caracteres.' } })}/><span className={`text-xs ${password.length >= 8 ? 'text-emerald-700' : 'text-[#66717f]'}`}>{password.length >= 8 ? 'Senha com pelo menos 8 caracteres.' : `Use pelo menos 8 caracteres (${password.length}/8).`}</span>{errors.password&&<small className="text-red-700">{errors.password.message}</small>}</label><label className="grid gap-1.5 text-sm font-bold">Confirme a senha<input type="password" autoComplete="new-password" className={`${field} border-[#cfd5dd] focus-visible:outline-[#64748b]`} {...register('confirm', { required: 'Confirme sua senha.', validate: value => value === password || 'As senhas não coincidem.' })}/>{errors.confirm&&<small className="text-red-700">{errors.confirm.message}</small>}</label>{error&&<p role="alert" className="rounded-lg bg-red-50 p-3 text-sm font-bold text-red-800">{error}</p>}<button disabled={isSubmitting||!isValid} className="mt-1 inline-flex min-h-12 items-center justify-center rounded-lg bg-[#273444] px-5 text-sm font-bold text-white hover:bg-[#1d2733] disabled:opacity-50">{isSubmitting?'Ativando acesso…':'Ativar acesso'}</button></form><p className="mt-5 text-xs text-[#66717f]">Este convite é pessoal, de uso único e expira em sete dias.</p></> : <div className="grid gap-3" role={error?'alert':'status'}><h1 className="font-display text-2xl font-bold">{error?'Convite indisponível':'Carregando convite…'}</h1><p className="text-sm text-[#66717f]">{error||'Estamos verificando o acesso enviado para você.'}</p>{error&&<a href="/" className="mt-2 text-sm font-bold text-[#354255] underline">Voltar à vitrine</a>}</div>}</section></main>
}
