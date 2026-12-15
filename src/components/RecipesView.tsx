import { ArrowLeft, Copy, Plus, ShoppingCart, Trash2 } from 'lucide-react'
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
import { Disclosure } from './Disclosure'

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
  { label: 'Pix (0%)', value: 0 },
  { label: 'Cartão (4%)', value: 4 },
  { label: 'iFood (12%)', value: 12 },
  { label: 'iFood (23%)', value: 23 },
]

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
  const [showAddIngredient, setShowAddIngredient] = useState(false)
  const [newIngId, setNewIngId] = useState<string>(ingredients[0]?.id ?? '')
  const [newQty, setNewQty] = useState<string>('1')
  const [newUnit, setNewUnit] = useState<RecipeUnit>('embalagem')

  const activeRecipe = recipes.find((r) => r.id === selectedRecipeId) ?? null

  const handleCreateRecipe = () => {
    const firstIng = ingredients[0]
    const created = onAddRecipe({
      name: 'Novo Doce',
      emoji: '🧁',
      yieldUnits: 20,
      unitLabel: 'un',
      items: firstIng ? [{ ingredientId: firstIng.id, quantity: 1, unit: 'embalagem' }] : [],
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

  // Clean List View
  if (!activeRecipe) {
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold">Suas Receitas</h2>
            <p className="text-xs text-[#8C7068]">Toque em um doce para calcular preço e lucro.</p>
          </div>
          <button
            type="button"
            onClick={handleCreateRecipe}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#D94668] hover:bg-[#B82D52] text-white font-bold text-xs shadow-xs cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            Novo doce
          </button>
        </div>

        {recipes.length === 0 ? (
          <div className="p-8 rounded-3xl bg-white border border-dashed border-[#DFD1C5] text-center space-y-3">
            <p className="font-bold text-sm">Nenhum doce cadastrado ainda</p>
            <button
              type="button"
              onClick={handleCreateRecipe}
              className="px-4 py-2.5 rounded-xl bg-[#D94668] text-white text-xs font-bold cursor-pointer"
            >
              + Criar primeiro doce
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {recipes.map((recipe) => {
              const metrics = calculateRecipeMetrics(recipe, ingredientsMap, settings)
              const isLoss = metrics.netProfitPerUnit <= 0
              return (
                <button
                  key={recipe.id}
                  type="button"
                  onClick={() => onSelectRecipe(recipe.id)}
                  className="w-full text-left p-4 rounded-2xl bg-white border border-[#EFE5DC] hover:border-[#D94668]/50 transition-all cursor-pointer flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-2xl leading-none">{recipe.emoji}</span>
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm text-[#2D1B18] truncate">{recipe.name}</h3>
                      <p className="text-xs text-[#8C7068]">
                        Custo {formatBRL(metrics.unitCost)} · Venda {formatBRL(recipe.sellingPrice)}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p
                      className={`font-extrabold text-sm ${
                        isLoss ? 'text-red-600' : 'text-[#15803D]'
                      }`}
                    >
                      {isLoss ? 'Prejuízo' : `+${formatBRL(metrics.netProfitPerUnit)}`}
                    </p>
                    <p className="text-[11px] text-[#8C7068]">
                      {formatPercent(metrics.profitMarginPercent)} lucro
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>
    )
  }

  // Focused Recipe Calculator
  const metrics = calculateRecipeMetrics(activeRecipe, ingredientsMap, settings)
  const selectedNewIng = ingredientsMap.get(newIngId) ?? ingredients[0]
  const availableNewUnits = selectedNewIng
    ? getCompatibleRecipeUnits(selectedNewIng.packageUnit)
    : (['g'] as RecipeUnit[])

  const extrasPerUnit =
    (metrics.gasEnergyCost +
      metrics.packagingCostTotal +
      (activeRecipe.includeLabor ? metrics.laborCostTotal : 0)) /
    Math.max(1, activeRecipe.yieldUnits)

  const handleAddItem = () => {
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
    setShowAddIngredient(false)
  }

  const handleUpdateItem = (index: number, patch: Partial<RecipeIngredientItem>) => {
    onUpdateRecipe(activeRecipe.id, {
      items: activeRecipe.items.map((item, idx) => (idx === index ? { ...item, ...patch } : item)),
    })
  }

  const handleRemoveItem = (index: number) => {
    onUpdateRecipe(activeRecipe.id, {
      items: activeRecipe.items.filter((_, idx) => idx !== index),
    })
  }

  return (
    <div className="space-y-4">
      {/* Minimal Back Header */}
      <button
        type="button"
        onClick={() => {
          setShowAddIngredient(false)
          onSelectRecipe(null)
        }}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8C7068] hover:text-[#2D1B18] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Todas as receitas
      </button>

      {/* 1. Core Result Card (Cost -> Price -> Profit) */}
      <section className="p-5 rounded-3xl bg-white border-2 border-[#EFE5DC] space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="text-2xl">{activeRecipe.emoji}</span>
          <input
            type="text"
            value={activeRecipe.name}
            onChange={(e) => onUpdateRecipe(activeRecipe.id, { name: e.target.value })}
            aria-label="Nome do doce"
            className="flex-1 min-w-0 font-display text-xl font-bold bg-transparent border-b border-transparent focus:border-[#D94668] focus:outline-none py-0.5"
          />
          <div className="flex items-center gap-1 shrink-0 bg-[#FAF5F0] px-2.5 py-1.5 rounded-xl">
            <span className="text-[11px] text-[#8C7068]">Rende</span>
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
              aria-label="Rendimento"
              className="w-11 text-center font-extrabold text-sm bg-white rounded-lg py-0.5 border border-[#E5D8CC] focus:outline-none focus:border-[#D94668]"
            />
          </div>
        </div>

        {/* 3 Key Numbers */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#F5EDE6] items-center">
          <div>
            <p className="text-[11px] font-semibold text-[#8C7068]">Custo / un</p>
            <p className="font-display text-xl font-bold text-[#2D1B18]">
              {formatBRL(metrics.unitCost)}
            </p>
          </div>

          <div>
            <p className="text-[11px] font-semibold text-[#D94668]">Seu preço (R$)</p>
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
              className="w-full px-2.5 py-1 rounded-xl border-2 border-[#D94668]/40 bg-[#FFFBF7] font-display text-xl font-bold text-[#2D1B18] focus:outline-none focus:border-[#D94668]"
            />
          </div>

          <div className="text-right">
            <p className="text-[11px] font-semibold text-[#8C7068]">Lucro / un</p>
            <p
              className={`font-display text-xl font-bold ${
                metrics.netProfitPerUnit > 0 ? 'text-[#15803D]' : 'text-red-600'
              }`}
            >
              {formatBRL(metrics.netProfitPerUnit)}
            </p>
          </div>
        </div>

        {/* Simple 1-line helper */}
        <div className="flex items-center justify-between gap-2 text-xs bg-[#FAF5F0] px-3.5 py-2.5 rounded-xl">
          <span className="text-[#6B524C]">
            Receita toda lucra{' '}
            <strong className={metrics.totalRecipeProfit > 0 ? 'text-[#15803D]' : 'text-red-600'}>
              {formatBRL(metrics.totalRecipeProfit)}
            </strong>{' '}
            ({formatPercent(metrics.profitMarginPercent)})
          </span>
          <button
            type="button"
            onClick={() =>
              onUpdateRecipe(activeRecipe.id, {
                sellingPrice: Number(metrics.suggestedPriceSafe.toFixed(2)),
              })
            }
            className="text-[#B82D52] font-bold hover:underline cursor-pointer shrink-0"
          >
            Usar {formatBRL(metrics.suggestedPriceSafe)}
          </button>
        </div>
      </section>

      {/* 2. Ingredients (Essential, clean list) */}
      <section className="p-4 rounded-2xl bg-white border border-[#EFE5DC] space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm">Ingredientes</h3>
          <span className="text-xs font-bold text-[#8C7068]">
            {formatBRL(metrics.ingredientsCost)}
          </span>
        </div>

        <div className="divide-y divide-[#F6EFE9]">
          {activeRecipe.items.map((item, idx) => {
            const ing = ingredientsMap.get(item.ingredientId)
            if (!ing) return null
            const units = getCompatibleRecipeUnits(ing.packageUnit)
            const itemCost = calculateIngredientItemCost(item, ing)
            return (
              <div
                key={`${item.ingredientId}-${idx}`}
                className="py-2.5 flex items-center justify-between gap-2"
              >
                <span className="text-xs font-semibold text-[#2D1B18] truncate flex-1">
                  {ing.name}
                </span>

                <div className="flex items-center gap-1.5 shrink-0">
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={item.quantity}
                    onChange={(e) =>
                      handleUpdateItem(idx, { quantity: Number(e.target.value) || 0 })
                    }
                    className="w-14 px-1.5 py-1 rounded-lg border border-[#E5D8CC] bg-[#FFFBF7] text-xs font-bold text-center"
                  />
                  <select
                    value={item.unit}
                    onChange={(e) =>
                      handleUpdateItem(idx, { unit: e.target.value as RecipeUnit })
                    }
                    className="px-1.5 py-1 rounded-lg border border-[#E5D8CC] bg-[#FFFBF7] text-[11px] font-semibold max-w-[115px]"
                  >
                    {units.map((u) => (
                      <option key={u} value={u}>
                        {RECIPE_UNIT_LABELS[u]}
                      </option>
                    ))}
                  </select>
                  <span className="text-xs font-bold text-[#6B524C] w-14 text-right">
                    {formatBRL(itemCost)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(idx)}
                    className="p-1 text-[#C4B0A8] hover:text-red-600 cursor-pointer"
                    aria-label="Remover ingrediente"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        {showAddIngredient ? (
          <div className="pt-2 border-t border-[#F3EBE3] space-y-2">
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
              className="w-full px-3 py-2 rounded-xl border border-[#E5D8CC] bg-[#FFFBF7] text-xs font-semibold"
            >
              {ingredients.map((ing) => (
                <option key={ing.id} value={ing.id}>
                  {ing.name} ({formatBRL(ing.packagePrice)})
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              <input
                type="number"
                min={0.1}
                step="any"
                value={newQty}
                onChange={(e) => setNewQty(e.target.value)}
                className="w-20 px-2.5 py-2 rounded-xl border border-[#E5D8CC] bg-[#FFFBF7] text-xs font-bold text-center"
              />
              <select
                value={availableNewUnits.includes(newUnit) ? newUnit : availableNewUnits[0]}
                onChange={(e) => setNewUnit(e.target.value as RecipeUnit)}
                className="flex-1 px-2.5 py-2 rounded-xl border border-[#E5D8CC] bg-[#FFFBF7] text-xs font-semibold"
              >
                {availableNewUnits.map((u) => (
                  <option key={u} value={u}>
                    {RECIPE_UNIT_LABELS[u]}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAddItem}
                className="px-4 py-2 rounded-xl bg-[#D94668] text-white text-xs font-bold cursor-pointer"
              >
                Incluir
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowAddIngredient(true)}
            className="w-full py-2 rounded-xl border border-dashed border-[#DFD1C5] text-xs font-bold text-[#6B524C] hover:border-[#D94668] hover:text-[#D94668] transition-colors cursor-pointer"
          >
            + Adicionar ingrediente
          </button>
        )}
      </section>

      {/* 3. Progressive Disclosure: Extra Costs (hidden by default) */}
      <Disclosure
        title="Embalagem, gás e mão de obra"
        summary={`+${formatBRL(extrasPerUnit)}/un`}
      >
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-[#6B524C] mb-1">
              Embalagem por unidade (R$)
            </label>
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
              className="w-full px-3 py-2 rounded-xl border border-[#E5D8CC] bg-[#FFFBF7] text-xs font-bold"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#6B524C] mb-1">
              Gás e luz (% dos ingredientes)
            </label>
            <div className="flex gap-1">
              {[5, 10, 15].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => onUpdateRecipe(activeRecipe.id, { gasEnergyPercent: pct })}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                    activeRecipe.gasEnergyPercent === pct
                      ? 'bg-[#2D1B18] text-white'
                      : 'bg-[#FAF5F0] text-[#6B524C]'
                  }`}
                >
                  {pct}%
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F6EFE9]">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#2D1B18] cursor-pointer">
            <input
              type="checkbox"
              checked={activeRecipe.includeLabor}
              onChange={(e) =>
                onUpdateRecipe(activeRecipe.id, { includeLabor: e.target.checked })
              }
              className="w-4 h-4 accent-[#D94668]"
            />
            Incluir meu tempo ({activeRecipe.prepTimeMinutes} min)
          </label>
          {activeRecipe.includeLabor && (
            <input
              type="number"
              min={5}
              step={5}
              value={activeRecipe.prepTimeMinutes}
              onChange={(e) =>
                onUpdateRecipe(activeRecipe.id, {
                  prepTimeMinutes: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="w-16 px-2 py-1 rounded-lg border border-[#E5D8CC] text-xs font-bold text-center"
            />
          )}
        </div>
      </Disclosure>

      {/* 4. Progressive Disclosure: Card & iFood Prices (hidden by default) */}
      <Disclosure
        title="Taxas de Cartão e iFood"
        summary={`iFood: ${formatBRL(metrics.ifoodPriceSameProfit)}`}
      >
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-3 rounded-xl bg-[#FAF5F0]">
            <span className="text-[#8C7068] block">No Cartão (4%)</span>
            <strong className="text-sm">{formatBRL(metrics.cardPriceSameProfit)}</strong>
          </div>
          <div className="p-3 rounded-xl bg-[#FAF5F0]">
            <span className="text-[#8C7068] block">No iFood (23%)</span>
            <strong className="text-sm">{formatBRL(metrics.ifoodPriceSameProfit)}</strong>
          </div>
        </div>

        <div>
          <p className="text-[11px] font-bold text-[#8C7068] mb-1.5">
            Descontar taxa do cálculo principal:
          </p>
          <div className="grid grid-cols-4 gap-1">
            {FEE_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => onUpdateRecipe(activeRecipe.id, { defaultFeePercent: p.value })}
                className={`py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                  activeRecipe.defaultFeePercent === p.value
                    ? 'bg-[#2D1B18] text-white'
                    : 'bg-[#FAF5F0] text-[#6B524C]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </Disclosure>

      {/* 5. Progressive Disclosure: Actions & Customization (hidden by default) */}
      <Disclosure title="Mais opções">
        <div className="flex items-center gap-1.5 flex-wrap">
          {EMOJI_OPTIONS.map((em) => (
            <button
              key={em}
              type="button"
              onClick={() => onUpdateRecipe(activeRecipe.id, { emoji: em })}
              className={`w-8 h-8 rounded-lg text-base flex items-center justify-center cursor-pointer ${
                activeRecipe.emoji === em ? 'bg-[#FCE7EE] ring-1 ring-[#D94668]' : 'bg-[#FAF5F0]'
              }`}
            >
              {em}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => onSendToShopping(activeRecipe.id, activeRecipe.yieldUnits * 2)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#DCFCE7] text-[#15803D] text-xs font-bold cursor-pointer"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            Lista de compras
          </button>
          <button
            type="button"
            onClick={() => {
              const dup = onDuplicateRecipe(activeRecipe.id)
              if (dup) onSelectRecipe(dup.id)
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF5F0] text-[#2D1B18] text-xs font-bold cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            Duplicar
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm(`Excluir "${activeRecipe.name}"?`)) {
                onDeleteRecipe(activeRecipe.id)
                onSelectRecipe(null)
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 text-red-600 text-xs font-bold cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Excluir
          </button>
        </div>
      </Disclosure>
    </div>
  )
}
