import type { IngredientCategory, PackageUnit, RecipeUnit } from '../types'

export function formatBRL(value: number): string {
  if (!Number.isFinite(value)) return 'R$ 0,00'
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

export function formatNumber(value: number, maxDecimals = 1): string {
  if (!Number.isFinite(value)) return '0'
  return new Intl.NumberFormat('pt-BR', {
    maximumFractionDigits: maxDecimals,
  }).format(value)
}

export function formatPercent(value: number): string {
  if (!Number.isFinite(value)) return '0%'
  return `${Math.round(value)}%`
}

export function formatBaseQuantity(amount: number, baseUnit: 'g' | 'ml' | 'un'): string {
  if (baseUnit === 'g' && amount >= 1000) {
    return `${formatNumber(amount / 1000, 2)} kg`
  }
  if (baseUnit === 'ml' && amount >= 1000) {
    return `${formatNumber(amount / 1000, 2)} L`
  }
  if (baseUnit === 'un') {
    return `${formatNumber(amount, 1)} un`
  }
  return `${formatNumber(amount, 0)} ${baseUnit}`
}

export const PACKAGE_UNIT_LABELS: Record<PackageUnit, string> = {
  g: 'g (gramas)',
  kg: 'kg (quilos)',
  ml: 'ml (mililitros)',
  l: 'L (litros)',
  un: 'un (unidades)',
}

export const RECIPE_UNIT_LABELS: Record<RecipeUnit, string> = {
  embalagem: 'embalagem inteira',
  g: 'g',
  kg: 'kg',
  ml: 'ml',
  l: 'L',
  un: 'un',
  colher_sopa: 'colher(es) de sopa',
  xicara: 'xícara(s)',
}

export const CATEGORY_LABELS: Record<IngredientCategory, { label: string; emoji: string }> = {
  laticinios: { label: 'Laticínios', emoji: '🥛' },
  chocolates: { label: 'Chocolates & Coberturas', emoji: '🍫' },
  secos: { label: 'Farinhas & Secos', emoji: '🌾' },
  frutas: { label: 'Frutas & Recheios', emoji: '🍓' },
  embalagens: { label: 'Embalagens', emoji: '📦' },
  outros: { label: 'Outros', emoji: '✨' },
}
