import { useState, type FormEvent } from 'react'
import { Brand, Icon, Modal, Photo, field, outline, primary, wrap } from '../../shared/ui/Interface'
import { brl, type Product, type Settings, type Store } from '../storefront/model'

const blank: Product = { id: 0, nome: '', descricao: '', categoria: 'Geral', atributos: {}, foto: '', naVitrine: true, esgotado: false, destaque: false }
const switches = [['naVitrine', 'Na vitrine'], ['esgotado', 'Esgotado hoje'], ['destaque', 'Destaque']] as const

function ProductEditor({ initial, categories, fields, close, commit }: { initial: Product; categories: string[]; fields: NonNullable<Store['template']>['fields']; close: () => void; commit: (product: Product) => Promise<boolean> }) {
  const [product, setProduct] = useState(initial)
  const [price, setPrice] = useState(initial.preco === undefined ? '' : String(initial.preco))
  const [feedback, setFeedback] = useState('')
  const [busy, setBusy] = useState(false)
  function update<K extends keyof Product>(key: K, value: Product[K]) { setProduct(prev => ({ ...prev, [key]: value })) }
  async function submit(event: FormEvent) {
    event.preventDefault(); setFeedback(''); setBusy(true)
    try { if (await commit({ ...product, nome: product.nome.trim(), descricao: product.descricao.trim(), preco: price === '' ? undefined : Number(price) })) close(); else setFeedback('Não foi possível salvar as alterações.') }
    finally { setBusy(false) }
  }
  return <Modal title={initial.id ? 'Editar item' : 'Adicionar item'} onClose={close}>
    <form className="grid gap-4 p-5" onSubmit={submit}>
      <div className="grid gap-2"><div className="h-32 overflow-hidden rounded-lg"><Photo src={product.foto} alt={product.nome || 'Produto'} /></div><label className="grid gap-1 font-bold">URL da foto<input className={field} type="url" value={product.foto} onChange={event => update('foto', event.target.value)} placeholder="https://…" /></label></div>
      <label className="grid gap-1 font-bold">Nome<input required className={field} maxLength={85} value={product.nome} onChange={event => update('nome', event.target.value)} /></label>
      <label className="grid gap-1 font-bold">Descrição<textarea required className={field} rows={2} maxLength={240} value={product.descricao} onChange={event => update('descricao', event.target.value)} /></label>
      <label className="grid gap-1 font-bold">Categoria<select className={field} value={product.categoria} onChange={event => update('categoria', event.target.value)}>{categories.map(category => <option key={category}>{category}</option>)}</select></label>
      <div className="grid grid-cols-2 gap-3"><label className="grid gap-1 font-bold">Preço (opcional)<input className={field} type="number" min="0" max="99999999" step="0.01" value={price} onChange={event => setPrice(event.target.value)} /></label><label className="grid gap-1 font-bold">Unidade (opcional)<input className={field} value={product.unidade || ''} onChange={event => update('unidade', event.target.value)} placeholder="unidade, kg, ano…" /></label></div>
      {fields.map(definition => <label key={definition.key} className="grid gap-1 font-bold">{definition.label}{definition.type === 'boolean' ? <select className={field} value={String(product.atributos[definition.key] ?? false)} onChange={event => update('atributos', { ...product.atributos, [definition.key]: event.target.value === 'true' })}><option value="false">Não</option><option value="true">Sim</option></select> : definition.type === 'select' ? <select required={definition.required} className={field} value={String(product.atributos[definition.key] ?? '')} onChange={event => update('atributos', { ...product.atributos, [definition.key]: event.target.value })}><option value="">Selecione</option>{(definition.options || []).map(option => <option key={option}>{option}</option>)}</select> : <input required={definition.required} className={field} type={definition.type === 'number' ? 'number' : 'text'} value={String(product.atributos[definition.key] ?? '')} onChange={event => update('atributos', { ...product.atributos, [definition.key]: definition.type === 'number' && event.target.value !== '' ? Number(event.target.value) : event.target.value })} />}</label>)}
      <div className="flex flex-wrap gap-2">{switches.map(([key, label]) => <label key={key} className="flex min-h-11 items-center gap-2 rounded-lg border border-linha bg-white px-3 text-sm font-bold"><input type="checkbox" checked={product[key]} onChange={event => update(key, event.target.checked)} />{label}</label>)}</div>
      {feedback && <p role="alert" className="text-sm font-bold text-vinho">{feedback}</p>}
      <button disabled={busy} className={`${primary} disabled:opacity-60`}>{busy ? 'Salvando…' : 'Salvar item'}</button>
    </form>
  </Modal>
}

function ConfigEditor({ store, commit }: { store: Store; commit: (store: Store) => Promise<boolean> }) {
  const [config, setConfig] = useState<Settings>(store.config)
  const [color, setColor] = useState(store.theme?.primaryColor || '#762b38')
  const [secondaryColor, setSecondaryColor] = useState(store.theme?.secondaryColor || '#293628')
  const [accentColor, setAccentColor] = useState(store.theme?.accentColor || '#f3cfb1')
  const [bannerUrl, setBannerUrl] = useState(store.banners?.[0]?.imageUrl || '')
  const [bannerTitle, setBannerTitle] = useState(store.banners?.[0]?.title || '')
  const [bannerSubtitle, setBannerSubtitle] = useState(store.banners?.[0]?.subtitle || '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event: FormEvent) {
    event.preventDefault(); setError('')
    if (config.abertura && config.abertura === config.fechamento) { setError('Os horários de abertura e fechamento devem ser diferentes.'); return }
    setBusy(true)
    try {
      const next = { ...store, config, theme: { primaryColor: color, secondaryColor, accentColor }, banners: bannerUrl.trim() ? [{ imageUrl: bannerUrl.trim(), title: bannerTitle.trim(), subtitle: bannerSubtitle.trim() }] : [] }
      if (!await commit(next)) setError('Não foi possível salvar as configurações.')
    } finally { setBusy(false) }
  }
  return <form className="grid max-w-xl gap-4 rounded-xl border border-linha bg-[#fffaf1] p-5" onSubmit={event => void submit(event)}>
    <h2 className="font-display text-2xl font-bold">Configurações do negócio</h2>
    <p className="text-sm text-casca">Personalize a vitrine e os contatos do seu negócio.</p>
    {store.segment === 'padaria' && <><div className="grid grid-cols-2 gap-3"><label className="grid min-w-0 gap-1 font-bold">Abertura<input type="time" className={field} value={config.abertura} onChange={event => setConfig({ ...config, abertura: event.target.value })} /></label><label className="grid min-w-0 gap-1 font-bold">Fechamento<input type="time" className={field} value={config.fechamento} onChange={event => setConfig({ ...config, fechamento: event.target.value })} /></label></div>
    <label className="grid gap-1 font-bold">Taxa de entrega (R$)<input className={field} type="number" min="0" max="9999" step="0.01" value={config.entrega} onChange={event => setConfig({ ...config, entrega: Number(event.target.value) })} /></label></>}
    <label className="grid gap-1 font-bold">WhatsApp de contato<input className={field} inputMode="tel" value={config.whatsapp || ''} onChange={event => setConfig({ ...config, whatsapp: event.target.value })} placeholder="5532999999999" /></label>
    <div className="grid grid-cols-3 gap-3"><label className="grid gap-1 font-bold">Cor primária<input className={`${field} h-14`} type="color" value={color} onChange={event => setColor(event.target.value)} /></label><label className="grid gap-1 font-bold">Cor secundária<input className={`${field} h-14`} type="color" value={secondaryColor} onChange={event => setSecondaryColor(event.target.value)} /></label><label className="grid gap-1 font-bold">Cor de destaque<input className={`${field} h-14`} type="color" value={accentColor} onChange={event => setAccentColor(event.target.value)} /></label></div>
    <div className="grid gap-3 rounded-lg border border-linha bg-white p-3"><h3 className="font-bold">Banner principal</h3><label className="grid gap-1 font-bold">URL da imagem<input className={field} type="url" value={bannerUrl} onChange={event => setBannerUrl(event.target.value)} placeholder="https://…" /></label><label className="grid gap-1 font-bold">Título<input className={field} maxLength={120} value={bannerTitle} onChange={event => setBannerTitle(event.target.value)} /></label><label className="grid gap-1 font-bold">Subtítulo<input className={field} maxLength={180} value={bannerSubtitle} onChange={event => setBannerSubtitle(event.target.value)} /></label></div>
    {error && <p role="alert" className="text-sm font-bold text-vinho">{error}</p>}
    <button disabled={busy} className={`${primary} justify-self-start disabled:opacity-60`}>{busy ? 'Salvando…' : 'Salvar configurações'}</button>
  </form>
}

export default function StoreAdminPage({ store, storePath, state, error, identityName, login, logout, save }: { store: Store; storePath: string; state: 'loading' | 'signed-out' | 'ready' | 'denied'; error: string; identityName: string; login: (email: string, password: string) => Promise<void>; logout: () => Promise<void>; save: (store: Store) => Promise<boolean> }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [view, setView] = useState<'Produtos' | 'Configurações'>('Produtos')
  const [editing, setEditing] = useState<Product | null>(null)
  const [confirmation, setConfirmation] = useState<Product | null>(null)
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const itemSingular = String(store.template?.presentation.itemSingular || 'item')
  const itemPlural = String(store.template?.presentation.itemPlural || 'itens')
  const categories = store.template?.categories.length ? store.template.categories : ['Geral']
  const fields = store.template?.fields || []
  const newProduct = { ...blank, categoria: categories[0] || 'Geral' }
  async function commit(next: Store, success: string) {
    setBusy(true)
    try { const ok = await save(next); setNotice(ok ? success : 'Não foi possível salvar as alterações.'); return ok }
    finally { setBusy(false) }
  }
  async function updateProduct(product: Product, success: string) {
    const exists = store.produtos.some(current => current.id === product.id)
    const produtos = exists ? store.produtos.map(current => current.id === product.id ? product : current) : [...store.produtos, product]
    return commit({ ...store, produtos }, success)
  }
  async function submitLogin(event: FormEvent) { event.preventDefault(); setBusy(true); await login(email, password); setBusy(false) }
  return <>
    <header className="bg-cafe text-[#fff1d8]"><div className={`${wrap} flex min-h-[76px] flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2`}><Brand href={storePath} name={store.tenantName || 'Cliente'} /><div className="flex items-center gap-2"><a href={storePath} className="inline-flex min-h-11 items-center px-2 text-sm font-extrabold text-[#f2ca82]">Ver vitrine</a>{state === 'ready' && <><span className="hidden text-xs sm:block">{identityName}</span><button type="button" className="min-h-11 px-2 text-sm font-bold underline" onClick={() => void logout()}>Sair</button></>}</div></div></header>
    <main className={`${wrap} py-8 sm:py-12`}>
      {state === 'loading' ? <p className="rounded-xl border border-linha bg-[#fffaf1] p-5">Verificando a sessão e o acesso a esta padaria…</p> : state === 'denied' ? <section className="max-w-lg rounded-xl border border-linha bg-[#fffaf1] p-5 sm:p-6"><p className="mb-2 text-sm font-extrabold tracking-wide text-vinho">ATIVAÇÃO DO ACESSO</p><h1 className="font-display text-3xl font-bold">Sua padaria já está liberada</h1><p className="mt-3 text-casca">Para acessar e configurar sua vitrine pela primeira vez, conclua o cadastro pelo convite enviado ao seu e-mail. Abra a mensagem e toque em <strong>Ativar meu acesso</strong> para criar sua senha.</p><p className="mt-3 text-sm text-casca">Não encontrou o convite? Confira a caixa de spam. Se não recebeu ou o link expirou, peça ao responsável pela plataforma para reenviar.</p><a href={storePath} className={`${outline} mt-5`}>Voltar à vitrine</a></section> : state === 'signed-out' ? <section className="max-w-md rounded-xl border border-linha bg-[#fffaf1] p-5"><p className="mb-2 text-sm font-extrabold text-vinho">ÁREA RESTRITA</p><h1 className="font-display text-4xl font-bold">Acesse sua padaria</h1><p className="mt-2 text-casca">Entre com o e-mail e a senha ativados pelo convite.</p><form className="mt-5 grid gap-4" onSubmit={event => void submitLogin(event)}><label className="grid gap-1 font-bold">E-mail<input required type="email" autoComplete="username" className={field} value={email} onChange={event => setEmail(event.target.value)} /></label><label className="grid gap-1 font-bold">Senha<input required type="password" autoComplete="current-password" className={field} value={password} onChange={event => setPassword(event.target.value)} /></label>{error && <p role="alert" className="text-sm font-bold text-vinho">{error}</p>}<button disabled={busy} className={`${primary} disabled:opacity-60`}>{busy ? 'Entrando…' : 'Entrar'}</button></form></section> : <>
        <p className="mb-2 text-sm font-extrabold text-vinho">Área de {store.tenantName || 'seu negócio'}</p><h1 className="font-display text-4xl font-bold">Área restrita</h1><p className="mt-2 text-casca">As alterações são salvas na vitrine do seu negócio.</p>
        <nav aria-label="Gerenciamento da padaria" className="mt-6 flex flex-wrap gap-2">{(['Produtos', 'Configurações'] as const).map(item => <button key={item} type="button" aria-pressed={view === item} className={view === item ? primary : outline} onClick={() => { setView(item); setNotice('') }}>{item}</button>)}</nav>
        <p role="status" className={notice ? 'mt-4 rounded-lg border border-linha bg-white px-3 py-2 text-sm font-bold text-vinho' : 'sr-only'}>{notice}</p>
        <div className="mt-5">{view === 'Produtos' ? <><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-2xl font-bold">{itemPlural} cadastrados ({store.produtos.length})</h2><button disabled={busy} className={`${primary} disabled:opacity-60`} onClick={() => setEditing(newProduct)}><Icon name="plus" /> Adicionar {itemSingular}</button></div>{store.produtos.length === 0 && <p className="rounded-lg border border-linha p-4">Nenhum {itemSingular} cadastrado.</p>}<ul className={`grid gap-3 ${store.template?.presentation.layout === 'services' ? '' : 'lg:grid-cols-2'}`}>{store.produtos.map(product => <li key={product.id} className="grid gap-3 rounded-xl border border-linha bg-[#fffaf1] p-4"><div className="flex items-center gap-3"><div className="size-16 shrink-0 overflow-hidden rounded-lg"><Photo src={product.foto} alt={product.nome} /></div><div className="min-w-0"><h3 className="font-display text-xl font-bold">{product.nome}</h3><p className="text-sm text-casca">{product.categoria}{product.preco !== undefined ? ` · ${brl(product.preco)}${product.unidade ? `/${product.unidade}` : ''}` : ''}</p></div></div><div className="flex flex-wrap gap-2">{switches.map(([key, label]) => <label key={key} className="flex min-h-11 items-center gap-2 rounded-lg border border-linha bg-white px-3 text-sm font-bold"><input type="checkbox" checked={product[key]} onChange={event => void updateProduct({ ...product, [key]: event.target.checked }, 'Vitrine atualizada.')} />{label}</label>)}</div><div className="flex flex-wrap gap-2"><button disabled={busy} className={outline} onClick={() => setEditing(product)}>Editar</button><button disabled={busy} className={outline} onClick={() => setConfirmation(product)}>Excluir</button></div></li>)}</ul></> : <ConfigEditor key={`${store.tenantId}:${JSON.stringify(store.config)}:${JSON.stringify(store.theme)}:${JSON.stringify(store.banners)}`} store={store} commit={next => commit(next, 'Configurações salvas.')} />}</div>
      </>}
    </main>
    {state === 'ready' && editing && <ProductEditor initial={editing} categories={categories} fields={fields} close={() => setEditing(null)} commit={product => updateProduct(product, `${itemSingular} salvo.`)} />}
    {state === 'ready' && confirmation && <Modal title="Excluir produto?" onClose={() => setConfirmation(null)}><div className="grid gap-4 p-5"><p>“{confirmation.nome}” será excluído definitivamente desta vitrine.</p><div className="flex flex-wrap gap-2"><button className={outline} onClick={() => setConfirmation(null)}>Cancelar</button><button className={primary} onClick={async () => { if (await commit({ ...store, produtos: store.produtos.filter(product => product.id !== confirmation.id) }, 'Produto excluído.')) setConfirmation(null) }}>Excluir definitivamente</button></div></div></Modal>}
  </>
}
