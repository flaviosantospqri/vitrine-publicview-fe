import type { StoreTheme } from './model'

export type StorefrontPreset = {
  id: 'bakery' | 'automotive' | 'services' | 'beauty' | 'editorial'
  keywords: string[]
  descriptor: string
  categories: string[]
  itemSingular: string
  itemPlural: string
  catalogTitle: string
  ctaLabel: string
  theme: Required<Pick<StoreTheme, 'primaryColor' | 'secondaryColor' | 'accentColor' | 'backgroundColor' | 'surfaceColor' | 'textColor'>>
}

const presets: StorefrontPreset[] = [
  { id: 'automotive', keywords: ['veicul', 'vehicle', 'automot', 'concession', 'carro', 'moto'], descriptor: 'DIGITAL SHOWROOM', categories: ['SUV', 'Sedan', 'Hatch', 'Picape', 'Moto'], itemSingular: 'veículo', itemPlural: 'veículos', catalogTitle: 'Estoque selecionado', ctaLabel: 'Consultar veículo', theme: { primaryColor: '#d6ad36', secondaryColor: '#101318', accentColor: '#e2bb40', backgroundColor: '#101318', surfaceColor: '#191d24', textColor: '#f3f5f7' } },
  { id: 'services', keywords: ['servic', 'service', 'consult', 'agencia', 'agency', 'clínica', 'clinica', 'salao', 'salão'], descriptor: 'DIGITAL STOREFRONT', categories: ['Consultoria', 'Planos', 'Treinamentos'], itemSingular: 'serviço', itemPlural: 'serviços', catalogTitle: 'Serviços e planos', ctaLabel: 'Agendar conversa', theme: { primaryColor: '#244bdb', secondaryColor: '#172238', accentColor: '#138678', backgroundColor: '#f3f6fb', surfaceColor: '#ffffff', textColor: '#182033' } },
  { id: 'beauty', keywords: ['mini shop', 'minishop', 'mini-shop', 'cosmet', 'beauty', 'beleza', 'natura', 'botanic', 'skincare', 'perfum'], descriptor: 'COMMUNITY VITRINE', categories: ['Cuidados com a pele', 'Maquiagem', 'Fragrâncias', 'Bem-estar'], itemSingular: 'produto', itemPlural: 'produtos', catalogTitle: 'Coleção da marca', ctaLabel: 'Adicionar à sacola', theme: { primaryColor: '#be185d', secondaryColor: '#1f1629', accentColor: '#c2410c', backgroundColor: '#fffbf7', surfaceColor: '#ffffff', textColor: '#1f1629' } },
  { id: 'bakery', keywords: ['padaria', 'pizzaria', 'lanchonete', 'restaurante', 'restaurant', 'bakery', 'food', 'menu', 'alimento', 'comida'], descriptor: 'CARDÁPIO DIGITAL', categories: ['Pães', 'Biscoitos', 'Doces', 'Salgados', 'Bolos'], itemSingular: 'produto', itemPlural: 'produtos', catalogTitle: 'Nossos favoritos', ctaLabel: 'Pedir agora', theme: { primaryColor: '#b42318', secondaryColor: '#2a1b16', accentColor: '#e5b33f', backgroundColor: '#f8f4ec', surfaceColor: '#fffdf8', textColor: '#271b14' } },
]

const fallback: StorefrontPreset = { id: 'editorial', keywords: [], descriptor: 'DIGITAL STOREFRONT', categories: ['Geral'], itemSingular: 'item', itemPlural: 'itens', catalogTitle: 'Catálogo', ctaLabel: 'Consultar', theme: { primaryColor: '#34404a', secondaryColor: '#172238', accentColor: '#d6ad36', backgroundColor: '#f3f6f9', surfaceColor: '#ffffff', textColor: '#17212b' } }

function normalize(value: string) { return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase() }
export function storefrontPreset(segment = ''): StorefrontPreset {
  const value = normalize(segment)
  return presets.find(preset => preset.keywords.some(keyword => value.includes(normalize(keyword)))) || fallback
}
