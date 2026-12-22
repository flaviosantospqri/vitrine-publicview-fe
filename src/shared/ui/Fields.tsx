import * as Popover from '@radix-ui/react-popover'
import * as Select from '@radix-ui/react-select'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { DayPicker } from 'react-day-picker'
import { Check, ChevronDown, ChevronLeft, ChevronRight, ImagePlus, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

type Option = { value: string; label: string; disabled?: boolean }

export function SelectField({ value, onChange, options, placeholder = 'Selecione uma opção', disabled = false, required = false, className = '', 'aria-label': ariaLabel }: { value: string; onChange: (value: string) => void; options: Option[]; placeholder?: string; disabled?: boolean; required?: boolean; className?: string; 'aria-label'?: string }) {
  const triggerRef = useRef<HTMLButtonElement>(null)
  const portalContainer = () => triggerRef.current?.closest<HTMLElement>('.storefront-theme') ?? undefined
  return <Select.Root value={value} onValueChange={onChange} disabled={disabled} required={required}>
    <Select.Trigger ref={triggerRef} className={`field-select-trigger ${className}`} aria-label={ariaLabel}>
      <Select.Value placeholder={placeholder} />
      <Select.Icon className="field-select-icon"><ChevronDown size={17} strokeWidth={1.8} /></Select.Icon>
    </Select.Trigger>
    <Select.Portal container={portalContainer()}><Select.Content className="field-select-content" position="popper" sideOffset={6}>
      <Select.Viewport className="field-select-viewport">{options.map(option => <Select.Item key={option.value} value={option.value} disabled={option.disabled} className="field-select-item">
        <Select.ItemText>{option.label}</Select.ItemText><Select.ItemIndicator className="field-select-check"><Check size={15} /></Select.ItemIndicator>
      </Select.Item>)}</Select.Viewport>
    </Select.Content></Select.Portal>
  </Select.Root>
}

function localDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined
  const parsed = parseISO(`${value}T12:00:00`)
  return Number.isNaN(parsed.getTime()) ? undefined : parsed
}

export function DatePickerField({ value, onChange, min, placeholder = 'Selecione uma data', disabled = false, className = '' }: { value: string; onChange: (value: string) => void; min?: string; placeholder?: string; disabled?: boolean; className?: string }) {
  const selected = localDate(value)
  const minDate = min ? localDate(min) : undefined
  const triggerRef = useRef<HTMLButtonElement>(null)
  const portalContainer = () => triggerRef.current?.closest<HTMLElement>('.storefront-theme') ?? undefined
  return <Popover.Root>
    <Popover.Trigger asChild><button ref={triggerRef} type="button" disabled={disabled} className={`field-date-trigger ${className}`} aria-label={selected ? `Data selecionada: ${format(selected, 'd MMMM yyyy', { locale: ptBR })}` : placeholder}>
      <span className={selected ? '' : 'field-date-placeholder'}>{selected ? format(selected, 'dd/MM/yyyy') : placeholder}</span><span className="field-date-icon">▦</span>
    </button></Popover.Trigger>
    <Popover.Portal container={portalContainer()}><Popover.Content className="field-date-popover" sideOffset={7} align="start">
      <DayPicker mode="single" selected={selected} defaultMonth={selected || minDate} disabled={minDate ? { before: minDate } : undefined} onSelect={day => onChange(day ? format(day, 'yyyy-MM-dd') : '')} locale={ptBR} showOutsideDays fixedWeeks className="vitrine-calendar" components={{ Chevron: ({ orientation }) => orientation === 'left' ? <ChevronLeft size={17} /> : <ChevronRight size={17} /> }} />
    </Popover.Content></Popover.Portal>
  </Popover.Root>
}

export function ImageDropzone({ label, value, accept = 'image/png,image/jpeg,image/webp', hint = 'PNG, JPG ou WebP · até 5 MB', disabled = false, onFile, onClear, compact = false }: { label: string; value?: string; accept?: string; hint?: string; disabled?: boolean; onFile: (file: File) => void; onClear?: () => void; compact?: boolean }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [preview, setPreview] = useState('')
  useEffect(() => { if (!preview) return; return () => URL.revokeObjectURL(preview) }, [preview])
  function select(file?: File) {
    if (!file) return
    setPreview(URL.createObjectURL(file))
    onFile(file)
  }
  const image = preview || value
  return <div className={`image-dropzone ${compact ? 'image-dropzone-compact' : ''} ${dragging ? 'is-dragging' : ''}`} onDragOver={event => { event.preventDefault(); if (!disabled) setDragging(true) }} onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setDragging(false) }} onDrop={event => { event.preventDefault(); setDragging(false); if (!disabled) select(event.dataTransfer.files[0]) }}>
    <input ref={inputRef} className="image-dropzone-input" type="file" accept={accept} disabled={disabled} aria-label={`Escolher ${label}`} onChange={event => { select(event.target.files?.[0]); event.currentTarget.value = '' }} />
    {image ? <div className="image-dropzone-preview"><img src={image} alt={`Prévia: ${label}`} /><div className="image-dropzone-overlay"><button type="button" disabled={disabled} onClick={() => inputRef.current?.click()}><ImagePlus size={16} /> Trocar</button>{onClear && <button type="button" disabled={disabled} aria-label={`Remover ${label}`} onClick={() => { setPreview(''); onClear() }}><X size={16} /> Remover</button>}</div></div> : <button type="button" className="image-dropzone-empty" disabled={disabled} onClick={() => inputRef.current?.click()}><span className="image-dropzone-symbol"><ImagePlus size={21} strokeWidth={1.7} /></span><span className="image-dropzone-copy"><strong>Adicionar {label.toLocaleLowerCase()}</strong><small>{dragging ? 'Solte a imagem aqui' : 'Clique para escolher ou arraste o arquivo'}</small><small>{hint}</small></span></button>}
  </div>
}
