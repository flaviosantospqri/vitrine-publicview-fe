import { useEffect, useRef, useState, type ReactNode } from 'react'

const paths = {
  bag: 'M5 8h14l2 13H3L5 8Zm4 2V6a3 3 0 1 1 6 0v4',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  down: 'M12 4v15m-6-6 6 6 6-6',
  pin: 'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0ZM12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  flame: 'M12 22c-4 0-7-3-7-7 0-3 2-5 4-7 0 3 1 4 2 4 2-2 3-5 2-10 5 4 6 8 6 12 0 5-3 8-7 8Zm0 0c-2 0-4-2-4-4 0-1 1-2 2-3 0 2 2 2 2 2 1-1 2-2 2-4 2 2 2 3 2 5 0 2-2 4-4 4Z',
  close: 'm6 6 12 12M6 18 18 6',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  search: 'M15.5 15.5 21 21m-3.5-10.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
  clock: 'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  phone: 'M5 4h4l2 5-2 2c1 2 2 3 4 4l2-2 5 2v4c0 1-1 2-2 2C10 20 4 14 3 6c0-1 1-2 2-2Z',
  instagram: 'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm9 9a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm2-5h.01',
  whatsapp: 'M20.5 11.8a8.5 8.5 0 0 1-12.6 7.5L4 20.5l1.2-3.8A8.5 8.5 0 1 1 20.5 11.8ZM9 8c-.6 0-1 1-1 1.8 0 2.2 3 5.2 5.3 5.7.9.2 2-.3 2.3-1 .1-.3.1-.6-.2-.7l-2-1c-.2-.1-.4 0-.6.3l-.5.6c-1-.4-2.2-1.5-2.6-2.4l.5-.6c.2-.2.2-.4.1-.6l-.8-1.8C9.4 8 9.2 8 9 8Z',
  wheat: 'm4 21 15-15m-2 2c-1-3 0-5 4-5 0 4-2 5-4 5Zm-5 5c-3 0-5-2-4-6 3 1 4 3 4 6Zm-4 4c-3 0-5-2-4-6 3 1 4 3 4 6Zm4-4c3-1 5 0 6 3-4 1-6-1-6-3Zm-4 4c3-1 5 0 6 3-4 1-6-1-6-3Z',
  grid: 'M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z',
  car: 'm5 11 1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11m-15 0h16a1 1 0 0 1 1 1v5H3v-5a1 1 0 0 1 1-1Zm2 6v2m12-2v2M6 14h.01M18 14h.01M5 11l-2 2m16-2 2 2',
} as const

export function Icon({ name, className = '' }: { name: keyof typeof paths; className?: string }) {
  return <svg aria-hidden="true" width="20" height="20" className={`shrink-0 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}

export const btn = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-extrabold'
export const primary = `${btn} bg-vinho text-white hover:opacity-90`
export const outline = `${btn} border border-linha bg-papel text-vinho hover:border-vinho`
export const field = 'min-h-11 w-full rounded-lg border border-linha bg-papel px-3 py-2 text-base text-tinta'
export const wrap = 'mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12'

export function Photo({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState('')
  return src && failed !== src
    ? <img src={src} alt={alt} onError={() => setFailed(src)} className={`block h-full w-full object-cover ${className}`} />
    : <div role="img" aria-label={`Foto indisponível: ${alt}`} className="grid h-full w-full place-items-center bg-salvia-forte text-casca"><Icon name="grid" className="size-10" /></div>
}

export function Brand({ href = '/', name = 'Vitrine', light = false, descriptor = 'VITRINE DIGITAL', logoSrc = '/fotos/vitrine-mark.svg' }: { href?: string; name?: string; light?: boolean; descriptor?: string; logoSrc?: string }) {
  return <a href={href} className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-left sm:gap-2.5" style={{ color: light ? 'var(--color-tinta)' : 'var(--store-secondary-text, #fff1d8)' }} aria-label={`${name}, início`}>
    <img src={logoSrc} width="48" height="48" alt="" className="size-9 shrink-0 rounded-xl sm:size-12" />
    <span><span className="block font-display text-[16px] leading-tight sm:text-[23px]">{name}</span><span className={`hidden text-xs font-bold tracking-[.14em] sm:block ${light ? 'text-casca' : 'text-ouro'}`}>{descriptor}</span></span>
  </a>
}

export function DemoBadge({ dark = false }: { dark?: boolean }) {
  return <span className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs leading-tight font-extrabold ${dark ? 'border-[#7a826b] bg-forno text-ouro' : 'border-linha bg-papel text-casca'}`}><span aria-hidden="true" className={`size-1.5 rounded-full ${dark ? 'bg-ouro' : 'bg-vinho'}`} />Versão de demonstração</span>
}

export function Modal({ title, onClose, children, demo = false }: { title: string; onClose: () => void; children: ReactNode; demo?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current
    const prev = document.activeElement instanceof HTMLElement ? document.activeElement : null
    el?.showModal()
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { el?.close(); document.body.style.overflow = old; prev?.focus() }
  }, [])
  return <dialog ref={ref} aria-labelledby="painel-titulo" onCancel={event => { event.preventDefault(); onClose() }} onClick={event => { if (event.target === event.currentTarget) onClose() }} className="fixed inset-x-0 bottom-0 top-auto m-0 mx-auto max-h-[92dvh] w-full max-w-[520px] overflow-y-auto rounded-t-2xl bg-creme text-tinta shadow-2xl backdrop:bg-black/60 sm:inset-0 sm:m-auto sm:rounded-2xl">
    <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-linha bg-creme px-5 py-2">
      <div className={demo ? 'grid gap-1.5 py-1' : ''}>
        <h2 id="painel-titulo" className="font-display text-2xl leading-tight font-bold">{title}</h2>
        {demo && <DemoBadge />}
      </div>
      <button autoFocus type="button" aria-label="Fechar painel" onClick={onClose} className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-vinho"><Icon name="close" /></button>
    </div>
    {children}
  </dialog>
}
