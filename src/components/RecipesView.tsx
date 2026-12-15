import {
  ArrowLeft,
  Clock,
  Copy,
  Flame,
  Package,
  Plus,
  ShoppingCart,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { useState } from 'react'
import {
  calculateIngredientItemCost,
  calculateRecipeMetrics,
  getCompatibleRecipeUnits,
} from '../lib/calculations'
import { formatBRL, formatPercent, RECIPE_UNIT_LABELS } from '../lib/format'
import type {
  BusinessSettings,
  Ingredient,
  Recipe,
  RecipeIngredientItem,
  RecipeUnit,
} from '../types'

interface RecipesViewProps {
  recipes: Recipe[]
  ingredients: Ingredient[]
  ingredientsMap: Map<string, Ingredient>
  settings: BusinessSettings
  selectedRecipeId: string | null
  onSelectRecipe: (id: string | null) => void
  onAddRecipe: (data: Omit<Recipe, 'id'>) => Recipe
  onUpdateRecipe: (id: string, patch: Partial<Omit<Recipe, 'id'>>) => void
  onDuplicateRecipe: (id: string) => Recipe | undefined
  onDeleteRecipe: (id: string) => void
  onSendToShopping: (recipeId: string, units: number) => void
}

const EMOJI_OPTIONS = ['🍫', '🍓', '🧁', '🍰', '🍪', '🍮', '🍩', '🍬']

const FEE_PRESETS = [
  { label: 'Pix / Dinheiro (0%)', value: 0 },
  { label: 'Cartão (4%)', value: 4 },
  { label: 'iFood Próprio (12%)', value: 12 },
  { label: 'iFood Entrega (23%)', value: 23 },
]

const HEALTH_STYLE = {
  loss: { label: 'Prejuízo! Aumente o preço', cls: 'bg-red-100 text-red-700 border-red-200' },
  tight: {
    label: 'Margem apertada (< 25%)',
    cls: 'bg-amber-100 text-amber-800 border-amber-200',
  },
  healthy: {
    label: 'Margem saudável',
    cls: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
  great: {
    label: 'Lucro excelente!',
    cls: 'bg-[#DCFCE7] text-[#15803D] border-emerald-200',
  },
} as const

export function RecipesView({
  recipes,
  ingredients,
  ingredientsMap,
  settings,
  selectedRecipeId,
  onSelectRecipe,
  onAddRecipe,
  onUpdateRecipe,
  onDuplicateRecipe,
  onDeleteRecipe,
  onSendToShopping,
}: RecipesViewProps) {
  const [newIngId, setNewIngId] = useState<string>(ingredients[0]?.id ?? '')
  const [newQty, setNewQty] = useState<string>('1')
  const [newUnit, setNewUnit] = useState<RecipeUnit>('embalagem')

  const activeRecipe = recipes.find((r) => r.id === selectedRecipeId) ?? null

  const handleCreateRecipe = () => {
    const firstIng = ingredients[0]
    const created = onAddRecipe({
      name: 'Nova Receita',
      emoji: '🧁',
      yieldUnits: 20,
      unitLabel: 'unidade',
      items: firstIng
        ? [{ ingredientId: firstIng.id, quantity: 1, unit: 'embalagem' }]
        : [],
      gasEnergyPercent: 10,
      packagingCostPerUnit: 0.5,
      prepTimeMinutes: 45,
      includeLabor: false,
      sellingPrice: 5.0,
      defaultFeePercent: 0,
      comboSize: 4,
    })
    onSelectRecipe(created.id)
  }

  // List view when no recipe is selected
  if (!activeRecipe) {
    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold">Receitas & Preço Certo</h2>
            <p className="text-sm text-[#6B524C]">
              Toque em uma receita para ajustar ingredientes, custos extras e ver o lucro real.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCreateRecipe}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#D94668] hover:bg-[#B82D52] text-white font-bold text-sm shadow-sm cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            Nova Receita
          </button>
        </div>

        {recipes.length === 0 ? (
          <div className="p-10 rounded-3xl bg-white border border-dashed border-[#DFD1C5] text-center space-y-3">
            <p className="font-bold text-base">Nenhuma receita cadastrada ainda</p>
            <p className="text-sm text-[#6B524C]">
              Crie sua primeira receita em menos de 2 minutos e descubra o preço ideal.
            </p>
            <button
              type="button"
              onClick={handleCreateRecipe}
              className="px-5 py-2.5 rounded-xl bg-[#D94668] text-white text-sm font-bold cursor-pointer"
            >
              + Criar primeira receita
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recipes.map((recipe) => {
              const metrics = calculateRecipeMetrics(recipe, ingredientsMap, settings)
              const health = HEALTH_STYLE[metrics.health]
              return (
                <div
                  key={recipe.id}
                  onClick={() => onSelectRecipe(recipe.id)}
                  className="p-5 rounded-3xl bg-white border border-[#EFE5DC] hover:border-[#D94668]/50 hover:shadow-md transition-all cursor-pointer space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-3xl leading-none">{recipe.emoji}</span>
                      <div className="min-w-0">
                        <h3 className="font-bold text-base text-[#2D1B18] truncate">
                          {recipe.name}
                        </h3>
                        <p className="text-xs text-[#8C7068]">
                          Rende {recipe.yieldUnits} {recipe.unitLabel}(s) · {recipe.items.length}{' '}
                          ingredientes
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-full border shrink-0 ${health.cls}`}
                    >
                      {formatPercent(metrics.profitMarginPercent)} lucro
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 bg-[#FAF5F0] p-3 rounded-2xl">
                    <div>
                      <p className="text-[11px] text-[#8C7068]">Custo/un</p>
                      <p className="font-bold text-sm">{formatBRL(metrics.unitCost)}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#8C7068]">Preço venda</p>
                      <p className="font-bold text-sm">{formatBRL(recipe.sellingPrice)}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#8C7068]">Lucro/un</p>
                      <p
                        className={`font-extrabold text-sm ${
                          metrics.netProfitPerUnit > 0 ? 'text-[#15803D]' : 'text-red-600'
                        }`}
                      >
                        {formatBRL(metrics.netProfitPerUnit)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#6B524C]">
                    <span>
                      Lucro da receita toda:{' '}
                      <strong className="text-[#15803D]">
                        {formatBRL(metrics.totalRecipeProfit)}
                      </strong>
                    </span>
                    <span className="font-bold text-[#D94668]">Abrir calculadora →</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    )
  }

  // Editor & Live Pricing View
  const metrics = calculateRecipeMetrics(activeRecipe, ingredientsMap, settings)
  const health = HEALTH_STYLE[metrics.health]

  const selectedNewIng = ingredientsMap.get(newIngId) ?? ingredients[0]
  const availableNewUnits = selectedNewIng
    ? getCompatibleRecipeUnits(selectedNewIng.packageUnit)
    : (['g'] as RecipeUnit[])

  const handleAddItemToRecipe = () => {
    if (!selectedNewIng) return
    const qty = Number(newQty.replace(',', '.'))
    if (!Number.isFinite(qty) || qty <= 0) return
    const unitToUse = availableNewUnits.includes(newUnit) ? newUnit : availableNewUnits[0]
    onUpdateRecipe(activeRecipe.id, {
      items: [
        ...activeRecipe.items,
        { ingredientId: selectedNewIng.id, quantity: qty, unit: unitToUse },
      ],
    })
    setNewQty('1')
  }

  const handleUpdateItem = (index: number, patch: Partial<RecipeIngredientItem>) => {
    const next = activeRecipe.items.map((item, idx) =>
      idx === index ? { ...item, ...patch } : item,
    )
    onUpdateRecipe(activeRecipe.id, { items: next })
  }

  const handleRemoveItem = (index: number) => {
    onUpdateRecipe(activeRecipe.id, {
      items: activeRecipe.items.filter((_, idx) => idx !== index),
    })
  }

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onSelectRecipe(null)}
          className="inline-flex items-center gap-2 text-sm font-bold text-[#6B524C] hover:text-[#2D1B18] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para receitas
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onSendToShopping(activeRecipe.id, activeRecipe.yieldUnits * 2)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#DCFCE7] text-[#15803D] text-xs font-bold hover:bg-[#bbf7d0] cursor-pointer"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            Gerar Compras
          </button>
          <button
            type="button"
            onClick={() => {
              const dup = onDuplicateRecipe(activeRecipe.id)
              if (dup) onSelectRecipe(dup.id)
            }}
            className="p-2 rounded-xl bg-white border border-[#EFE5DC] text-[#6B524C] hover:text-[#2D1B18] cursor-pointer"
            title="Duplicar receita"
          >
            <Copy className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm(`Excluir a receita "${activeRecipe.name}"?`)) {
                onDeleteRecipe(activeRecipe.id)
                onSelectRecipe(null)
              }
            }}
            className="p-2 rounded-xl bg-white border border-[#EFE5DC] text-[#B6A199] hover:text-red-600 cursor-pointer"
            title="Excluir receita"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left column: Recipe inputs */}
        <div className="lg:col-span-7 space-y-5">
          {/* Basic Info Card */}
          <section className="p-5 rounded-3xl bg-white border border-[#EFE5DC] space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
              {EMOJI_OPTIONS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => onUpdateRecipe(activeRecipe.id, { emoji: em })}
                  className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center cursor-pointer transition-all ${
                    activeRecipe.emoji === em
                      ? 'bg-[#FCE7EE] ring-2 ring-[#D94668]'
                      : 'bg-[#FAF5F0] hover:bg-[#F3E8DE]'
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#6B524C] mb-1">
                  Nome do doce / receita
                </label>
                <input
                  type="text"
                  value={activeRecipe.name}
                  onChange={(e) => onUpdateRecipe(activeRecipe.id, { name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D8CC] bg-[#FFFBF7] text-base font-bold focus:outline-none focus:border-[#D94668]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B524C] mb-1">
                  Rendimento (quantas unidades dá?)
                </label>
                <input
                  type="number"
                  min={1}
                  step={1}
                  value={activeRecipe.yieldUnits}
                  onChange={(e) =>
                    onUpdateRecipe(activeRecipe.id, {
                      yieldUnits: Math.max(1, Number(e.target.value) || 1),
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D8CC] bg-[#FFFBF7] text-sm font-extrabold focus:outline-none focus:border-[#D94668]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B524C] mb-1">
                  Nome da unidade (ex: pote, fatia)
                </label>
                <input
                  type="text"
                  value={activeRecipe.unitLabel}
                  onChange={(e) => onUpdateRecipe(activeRecipe.id, { unitLabel: e.target.value })}
                  placeholder="unidade"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D8CC] bg-[#FFFBF7] text-sm font-medium focus:outline-none focus:border-[#D94668]"
                />
              </div>
            </div>
          </section>

          {/* Ingredients in Recipe */}
          <section className="p-5 rounded-3xl bg-white border border-[#EFE5DC] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">Ingredientes usados na receita</h3>
                <p className="text-xs text-[#8C7068]">
                  Use medidas aproximadas: embalagem inteira, colheres, xícaras ou gramas.
                </p>
              </div>
              <span className="text-sm font-extrabold text-[#D94668]">
                {formatBRL(metrics.ingredientsCost)}
              </span>
            </div>

            <div className="space-y-2.5">
              {activeRecipe.items.map((item, idx) => {
                const ing = ingredientsMap.get(item.ingredientId)
                if (!ing) return null
                const units = getCompatibleRecipeUnits(ing.packageUnit)
                const itemCost = calculateIngredientItemCost(item, ing)
                return (
                  <div
                    key={`${item.ingredientId}-${idx}`}
                    className="p-3 rounded-2xl bg-[#FAF5F0] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-[#2D1B18] truncate">{ing.name}</p>
                      <p className="text-[11px] text-[#8C7068]">
                        Emb. {ing.packageSize}
                        {ing.packageUnit} ({formatBRL(ing.packagePrice)})
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={item.quantity}
                        onChange={(e) =>
                          handleUpdateItem(idx, { quantity: Number(e.target.value) || 0 })
                        }
                        className="w-18 px-2.5 py-1.5 rounded-xl border border-[#E5D8CC] bg-white text-sm font-bold text-center focus:outline-none focus:border-[#D94668]"
                      />
                      <select
                        value={item.unit}
                        onChange={(e) =>
                          handleUpdateItem(idx, { unit: e.target.value as RecipeUnit })
                        }
                        className="px-2.5 py-1.5 rounded-xl border border-[#E5D8CC] bg-white text-xs font-semibold focus:outline-none focus:border-[#D94668]"
                      >
                        {units.map((u) => (
                          <option key={u} value={u}>
                            {RECIPE_UNIT_LABELS[u]}
                          </option>
                        ))}
                      </select>
                      <span className="text-xs font-extrabold text-[#2D1B18] w-16 text-right">
                        {formatBRL(itemCost)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(idx)}
                        className="p-1.5 text-[#9B827A] hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Add Ingredient Row */}
            {ingredients.length > 0 && (
              <div className="pt-3 border-t border-[#F3EBE3] space-y-2">
                <p className="text-xs font-bold text-[#6B524C]">+ Adicionar ingrediente</p>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <select
                    value={selectedNewIng?.id ?? ''}
                    onChange={(e) => {
                      const nextId = e.target.value
                      setNewIngId(nextId)
                      const nextIng = ingredientsMap.get(nextId)
                      if (nextIng) {
                        const compat = getCompatibleRecipeUnits(nextIng.packageUnit)
                        if (!compat.includes(newUnit)) setNewUnit(compat[0])
                      }
                    }}
                    className="sm:col-span-5 px-3 py-2 rounded-xl border border-[#E5D8CC] bg-[#FFFBF7] text-xs font-semibold"
                  >
                    {ingredients.map((ing) => (
                      <option key={ing.id} value={ing.id}>
                        {ing.name} ({formatBRL(ing.packagePrice)})
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={0.1}
                    step="any"
                    value={newQty}
                    onChange={(e) => setNewQty(e.target.value)}
                    placeholder="Qtd"
                    className="sm:col-span-2 px-3 py-2 rounded-xl border border-[#E5D8CC] bg-[#FFFBF7] text-xs font-bold text-center"
                  />
                  <select
                    value={
                      availableNewUnits.includes(newUnit) ? newUnit : availableNewUnits[0]
                    }
                    onChange={(e) => setNewUnit(e.target.value as RecipeUnit)}
                    className="sm:col-span-3 px-2.5 py-2 rounded-xl border border-[#E5D8CC] bg-[#FFFBF7] text-xs font-semibold"
                  >
                    {availableNewUnits.map((u) => (
                      <option key={u} value={u}>
                        {RECIPE_UNIT_LABELS[u]}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleAddItemToRecipe}
                    className="sm:col-span-2 px-3 py-2 rounded-xl bg-[#2D1B18] hover:bg-[#462B26] text-white text-xs font-bold cursor-pointer"
                  >
                    Incluir
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Simplified Extra Costs */}
          <section className="p-5 rounded-3xl bg-white border border-[#EFE5DC] space-y-4">
            <h3 className="font-bold text-base">Custos extras (sem complicação)</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Gas & Energy */}
              <div className="p-3.5 rounded-2xl bg-[#FAF5F0] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#6B524C] flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-[#D97706]" />
                    Gás, Luz e Água
                  </span>
                  <span className="text-xs font-extrabold">
                    {formatBRL(metrics.gasEnergyCost)}
                  </span>
                </div>
                <div className="flex gap-1.5">
                  {[5, 10, 15, 20].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => onUpdateRecipe(activeRecipe.id, { gasEnergyPercent: pct })}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                        activeRecipe.gasEnergyPercent === pct
                          ? 'bg-[#D97706] text-white'
                          : 'bg-white text-[#6B524C] border border-[#EAE0D7]'
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>

              {/* Packaging per unit */}
              <div className="p-3.5 rounded-2xl bg-[#FAF5F0] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#6B524C] flex items-center gap-1.5">
                    <Package className="w-4 h-4 text-[#D94668]" />
                    Embalagem por unidade
                  </span>
                  <span className="text-xs font-extrabold">
                    {formatBRL(metrics.packagingCostTotal)} total
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#8C7068]">R$</span>
                  <input
                    type="number"
                    min={0}
                    step={0.05}
                    value={activeRecipe.packagingCostPerUnit}
                    onChange={(e) =>
                      onUpdateRecipe(activeRecipe.id, {
                        packagingCostPerUnit: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full px-3 py-1.5 rounded-xl bg-white border border-[#EAE0D7] text-sm font-bold focus:outline-none focus:border-[#D94668]"
                  />
                </div>
              </div>

              {/* Prep time & Labor */}
              <div className="sm:col-span-2 p-3.5 rounded-2xl bg-[#FAF5F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-[#6B524C] shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-[#2D1B18]">Tempo de preparo da receita</p>
                    <p className="text-[11px] text-[#8C7068]">
                      Mão de obra estimada: {formatBRL(metrics.laborCostTotal)} (a{' '}
                      {formatBRL(settings.hourlyRate)}/h)
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={0}
                      step={5}
                      value={activeRecipe.prepTimeMinutes}
                      onChange={(e) =>
                        onUpdateRecipe(activeRecipe.id, {
                          prepTimeMinutes: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-18 px-2.5 py-1.5 rounded-xl bg-white border border-[#EAE0D7] text-sm font-bold text-center"
                    />
                    <span className="text-xs font-semibold text-[#6B524C]">min</span>
                  </div>
                  <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-[#2D1B18]">
                    <input
                      type="checkbox"
                      checked={activeRecipe.includeLabor}
                      onChange={(e) =>
                        onUpdateRecipe(activeRecipe.id, { includeLabor: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#D94668] rounded"
                    />
                    Incluir no custo
                  </label>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right column: Live Pricing & Profit Result */}
        <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-6">
          <section className="p-5 sm:p-6 rounded-3xl bg-white border-2 border-[#EFE5DC] shadow-sm space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold">Resultado & Preço</h3>
              <span className={`text-xs font-bold px-3 py-1 rounded-full border ${health.cls}`}>
                {health.label}
              </span>
            </div>

            {/* Cost Summary */}
            <div className="p-4 rounded-2xl bg-[#FAF5F0] space-y-2">
              <div className="flex justify-between text-xs text-[#6B524C]">
                <span>Custo total da receita ({activeRecipe.yieldUnits} un)</span>
                <span className="font-bold text-[#2D1B18]">{formatBRL(metrics.totalCost)}</span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-[#EADFD5]">
                <span className="text-sm font-bold text-[#2D1B18]">Custo de cada {activeRecipe.unitLabel}</span>
                <span className="font-display text-2xl font-bold text-[#2D1B18]">
                  {formatBRL(metrics.unitCost)}
                </span>
              </div>
            </div>

            {/* Selling Price Input + Quick Suggestions */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold uppercase tracking-wide text-[#6B524C]">
                Por quanto você vai vender? (R$)
              </label>
              <div className="flex items-center gap-2">
                <span className="font-display text-xl font-bold text-[#8C7068]">R$</span>
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  value={activeRecipe.sellingPrice}
                  onChange={(e) =>
                    onUpdateRecipe(activeRecipe.id, {
                      sellingPrice: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full px-4 py-3 rounded-2xl border-2 border-[#D94668]/40 bg-[#FFFBF7] font-display text-2xl font-bold text-[#2D1B18] focus:outline-none focus:border-[#D94668]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateRecipe(activeRecipe.id, {
                      sellingPrice: Number(metrics.suggestedPriceSafe.toFixed(2)),
                    })
                  }
                  className="p-2.5 rounded-xl bg-[#FAF3EC] hover:bg-[#FCE7EE] text-left transition-colors cursor-pointer"
                >
                  <span className="block text-[10px] font-bold uppercase text-[#8C7068]">
                    Sugestão Segura (45%)
                  </span>
                  <span className="font-extrabold text-sm text-[#B82D52]">
                    {formatBRL(metrics.suggestedPriceSafe)}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateRecipe(activeRecipe.id, {
                      sellingPrice: Number(metrics.suggestedPricePremium.toFixed(2)),
                    })
                  }
                  className="p-2.5 rounded-xl bg-[#FAF3EC] hover:bg-[#FCE7EE] text-left transition-colors cursor-pointer"
                >
                  <span className="block text-[10px] font-bold uppercase text-[#8C7068]">
                    Sugestão Gourmet (60%)
                  </span>
                  <span className="font-extrabold text-sm text-[#B82D52]">
                    {formatBRL(metrics.suggestedPricePremium)}
                  </span>
                </button>
              </div>
            </div>

            {/* Channel Fee Selector */}
            <div className="space-y-1.5">
              <p className="text-xs font-bold text-[#6B524C]">Taxa de venda (Maquininha / App)</p>
              <div className="grid grid-cols-2 gap-1.5">
                {FEE_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      onUpdateRecipe(activeRecipe.id, { defaultFeePercent: preset.value })
                    }
                    className={`px-2.5 py-2 rounded-xl text-[11px] font-bold cursor-pointer transition-colors ${
                      activeRecipe.defaultFeePercent === preset.value
                        ? 'bg-[#2D1B18] text-white'
                        : 'bg-[#FAF5F0] text-[#6B524C] hover:bg-[#F1E6DC]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Net Profit Highlight */}
            <div
              className={`p-4 rounded-2xl border ${
                metrics.netProfitPerUnit > 0
                  ? 'bg-[#DCFCE7]/55 border-[#bbf7d0]'
                  : 'bg-red-50 border-red-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#2D1B18]">Lucro limpo por unidade</span>
                <span
                  className={`font-display text-2xl font-bold ${
                    metrics.netProfitPerUnit > 0 ? 'text-[#15803D]' : 'text-red-600'
                  }`}
                >
                  {formatBRL(metrics.netProfitPerUnit)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs mt-1.5 text-[#4A3732]">
                <span>Lucro da receita inteira ({activeRecipe.yieldUnits} un)</span>
                <strong className="text-[#15803D]">{formatBRL(metrics.totalRecipeProfit)}</strong>
              </div>
              <div className="flex items-center justify-between text-xs mt-1 text-[#4A3732]">
                <span>Margem líquida real</span>
                <strong>{formatPercent(metrics.profitMarginPercent)}</strong>
              </div>
            </div>

            {/* Equivalent Channel Prices */}
            <div className="p-4 rounded-2xl bg-[#FFF7FA] border border-[#FCE7EE] space-y-2">
              <p className="text-xs font-bold text-[#B82D52] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Preço em outros canais (mantendo seu lucro)
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-white p-2.5 rounded-xl border border-[#F8DCE6]">
                  <span className="text-[#8C7068] block">No Cartão (4%)</span>
                  <strong className="text-sm text-[#2D1B18]">
                    {formatBRL(metrics.cardPriceSameProfit)}
                  </strong>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-[#F8DCE6]">
                  <span className="text-[#8C7068] block">No iFood (23%)</span>
                  <strong className="text-sm text-[#2D1B18]">
                    {formatBRL(metrics.ifoodPriceSameProfit)}
                  </strong>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
