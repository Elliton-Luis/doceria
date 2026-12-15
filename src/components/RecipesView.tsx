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

  // Clean Pastel List View
  if (!activeRecipe) {
    return (
      <div key="recipe-list" className="space-y-4 animate-fade-up">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#3F3532]">Suas Receitas</h2>
            <p className="text-xs text-[#857A76]">Toque em um doce para ver custo e lucro.</p>
          </div>
          <button
            type="button"
            onClick={handleCreateRecipe}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-[#D47A8E] hover:bg-[#C2657A] text-white font-semibold text-xs transition-colors cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            Novo doce
          </button>
        </div>

        {recipes.length === 0 ? (
          <div className="p-8 rounded-3xl bg-white border border-[#EEEAE5] text-center space-y-3">
            <p className="text-sm font-semibold text-[#857A76]">Nenhum doce cadastrado ainda</p>
            <button
              type="button"
              onClick={handleCreateRecipe}
              className="px-4 py-2 rounded-xl bg-[#D47A8E] text-white text-xs font-semibold cursor-pointer"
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
                  className="w-full text-left p-4 rounded-2xl bg-white border border-[#EEEAE5] hover:border-[#E5C6CE] transition-colors cursor-pointer flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-[#FAF8F6] flex items-center justify-center text-xl shrink-0">
                      {recipe.emoji}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-sm text-[#3F3532] truncate">
                        {recipe.name}
                      </h3>
                      <p className="text-xs text-[#857A76]">
                        Custo {formatBRL(metrics.unitCost)} · Venda {formatBRL(recipe.sellingPrice)}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`inline-block px-2.5 py-1 rounded-xl text-xs font-bold ${
                        isLoss
                          ? 'bg-[#FCEAEA] text-[#B85C5C]'
                          : 'bg-[#EBF5EE] text-[#4F7D5E]'
                      }`}
                    >
                      {isLoss ? 'Prejuízo' : `+${formatBRL(metrics.netProfitPerUnit)}`}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>
    )
  }

  // Focused Pastel Calculator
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
    <div key={activeRecipe.id} className="space-y-4 animate-fade-up">
      <button
        type="button"
        onClick={() => {
          setShowAddIngredient(false)
          onSelectRecipe(null)
        }}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#857A76] hover:text-[#3F3532] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Todas as receitas
      </button>

      {/* 1. Core Result Card */}
      <section className="p-5 rounded-3xl bg-white border border-[#EEEAE5] space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="text-xl">{activeRecipe.emoji}</span>
          <input
            type="text"
            value={activeRecipe.name}
            onChange={(e) => onUpdateRecipe(activeRecipe.id, { name: e.target.value })}
            aria-label="Nome do doce"
            className="flex-1 min-w-0 text-lg font-bold text-[#3F3532] bg-transparent border-b border-transparent focus:border-[#D47A8E] focus:outline-none py-0.5"
          />
          <div className="flex items-center gap-1.5 shrink-0 bg-[#FAF8F6] px-2.5 py-1.5 rounded-xl border border-[#EEEAE5]">
            <span className="text-[11px] text-[#857A76]">Rende</span>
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
              className="w-10 text-center font-bold text-xs bg-white rounded-lg py-0.5 border border-[#E9E3DD] focus:outline-none focus:border-[#D47A8E]"
            />
          </div>
        </div>

        {/* 3 Key Numbers */}
        <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#F4F0EC] items-center">
          <div>
            <p className="text-[11px] text-[#857A76]">Custo / un</p>
            <p className="text-lg font-bold text-[#3F3532]">{formatBRL(metrics.unitCost)}</p>
          </div>

          <div>
            <p className="text-[11px] font-semibold text-[#8E4A59]">Seu preço</p>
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
              className="w-full px-2.5 py-1 rounded-xl border border-[#E5C6CE] bg-[#FDF2F4] text-lg font-bold text-[#3F3532] focus:outline-none focus:border-[#D47A8E]"
            />
          </div>

          <div className="text-right">
            <p className="text-[11px] text-[#857A76]">Lucro / un</p>
            <p
              className={`text-lg font-bold ${
                metrics.netProfitPerUnit > 0 ? 'text-[#4F7D5E]' : 'text-[#B85C5C]'
              }`}
            >
              {formatBRL(metrics.netProfitPerUnit)}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 text-xs bg-[#FAF8F6] px-3.5 py-2.5 rounded-xl">
          <span className="text-[#857A76]">
            Receita lucra{' '}
            <strong
              className={metrics.totalRecipeProfit > 0 ? 'text-[#4F7D5E]' : 'text-[#B85C5C]'}
            >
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
            className="text-[#8E4A59] font-semibold hover:underline cursor-pointer shrink-0"
          >
            Sugestão: {formatBRL(metrics.suggestedPriceSafe)}
          </button>
        </div>
      </section>

      {/* 2. Ingredients */}
      <section className="p-4 rounded-2xl bg-white border border-[#EEEAE5] space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm text-[#3F3532]">Ingredientes</h3>
          <span className="text-xs font-semibold text-[#857A76]">
            {formatBRL(metrics.ingredientsCost)}
          </span>
        </div>

        <div className="divide-y divide-[#F4F0EC]">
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
                <span className="text-xs font-medium text-[#3F3532] truncate flex-1">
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
                    className="w-13 px-1.5 py-1 rounded-lg border border-[#E9E3DD] bg-[#FAF8F6] text-xs font-semibold text-center"
                  />
                  <select
                    value={item.unit}
                    onChange={(e) =>
                      handleUpdateItem(idx, { unit: e.target.value as RecipeUnit })
                    }
                    className="px-1.5 py-1 rounded-lg border border-[#E9E3DD] bg-[#FAF8F6] text-[11px] max-w-[115px]"
                  >
                    {units.map((u) => (
                      <option key={u} value={u}>
                        {RECIPE_UNIT_LABELS[u]}
                      </option>
                    ))}
                  </select>
                  <span className="text-xs font-semibold text-[#857A76] w-14 text-right">
                    {formatBRL(itemCost)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(idx)}
                    className="p-1 text-[#C8BFBA] hover:text-[#B85C5C] cursor-pointer"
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
          <div className="pt-2 border-t border-[#F4F0EC] space-y-2">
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
              className="w-full px-3 py-2 rounded-xl border border-[#E9E3DD] bg-[#FAF8F6] text-xs"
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
                className="w-18 px-2.5 py-2 rounded-xl border border-[#E9E3DD] bg-[#FAF8F6] text-xs font-semibold text-center"
              />
              <select
                value={availableNewUnits.includes(newUnit) ? newUnit : availableNewUnits[0]}
                onChange={(e) => setNewUnit(e.target.value as RecipeUnit)}
                className="flex-1 px-2.5 py-2 rounded-xl border border-[#E9E3DD] bg-[#FAF8F6] text-xs"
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
                className="px-4 py-2 rounded-xl bg-[#D47A8E] text-white text-xs font-semibold cursor-pointer"
              >
                Incluir
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowAddIngredient(true)}
            className="w-full py-2 rounded-xl border border-dashed border-[#E2DAD3] text-xs font-semibold text-[#857A76] hover:border-[#D47A8E] hover:text-[#8E4A59] transition-colors cursor-pointer"
          >
            + Adicionar ingrediente
          </button>
        )}
      </section>

      {/* 3. Hidden Extra Costs */}
      <Disclosure
        title="Embalagem, gás e mão de obra"
        summary={`+${formatBRL(extrasPerUnit)}/un`}
      >
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-[#857A76] mb-1">
              Embalagem / un (R$)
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
              className="w-full px-3 py-2 rounded-xl border border-[#E9E3DD] bg-[#FAF8F6] text-xs font-semibold"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#857A76] mb-1">
              Gás e luz (%)
            </label>
            <div className="flex gap-1">
              {[5, 10, 15].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => onUpdateRecipe(activeRecipe.id, { gasEnergyPercent: pct })}
                  className={`flex-1 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                    activeRecipe.gasEnergyPercent === pct
                      ? 'bg-[#FDF2F4] text-[#8E4A59] border border-[#E5C6CE]'
                      : 'bg-[#FAF8F6] text-[#857A76]'
                  }`}
                >
                  {pct}%
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F4F0EC]">
          <label className="inline-flex items-center gap-2 text-xs text-[#3F3532] cursor-pointer">
            <input
              type="checkbox"
              checked={activeRecipe.includeLabor}
              onChange={(e) =>
                onUpdateRecipe(activeRecipe.id, { includeLabor: e.target.checked })
              }
              className="w-4 h-4 accent-[#D47A8E]"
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
              className="w-16 px-2 py-1 rounded-lg border border-[#E9E3DD] text-xs font-semibold text-center"
            />
          )}
        </div>
      </Disclosure>

      {/* 4. Hidden Card & iFood */}
      <Disclosure
        title="Taxas de Cartão e iFood"
        summary={`iFood: ${formatBRL(metrics.ifoodPriceSameProfit)}`}
      >
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-3 rounded-xl bg-[#FAF8F6]">
            <span className="text-[#857A76] block">No Cartão (4%)</span>
            <strong className="text-sm text-[#3F3532]">
              {formatBRL(metrics.cardPriceSameProfit)}
            </strong>
          </div>
          <div className="p-3 rounded-xl bg-[#FAF8F6]">
            <span className="text-[#857A76] block">No iFood (23%)</span>
            <strong className="text-sm text-[#3F3532]">
              {formatBRL(metrics.ifoodPriceSameProfit)}
            </strong>
          </div>
        </div>

        <div>
          <p className="text-[11px] text-[#857A76] mb-1.5">Descontar taxa do cálculo principal:</p>
          <div className="grid grid-cols-4 gap-1">
            {FEE_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => onUpdateRecipe(activeRecipe.id, { defaultFeePercent: p.value })}
                className={`py-1.5 rounded-lg text-[11px] font-semibold cursor-pointer ${
                  activeRecipe.defaultFeePercent === p.value
                    ? 'bg-[#FDF2F4] text-[#8E4A59] border border-[#E5C6CE]'
                    : 'bg-[#FAF8F6] text-[#857A76]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </Disclosure>

      {/* 5. Hidden Options */}
      <Disclosure title="Mais opções">
        <div className="flex items-center gap-1.5 flex-wrap">
          {EMOJI_OPTIONS.map((em) => (
            <button
              key={em}
              type="button"
              onClick={() => onUpdateRecipe(activeRecipe.id, { emoji: em })}
              className={`w-8 h-8 rounded-lg text-base flex items-center justify-center cursor-pointer ${
                activeRecipe.emoji === em
                  ? 'bg-[#FDF2F4] border border-[#E5C6CE]'
                  : 'bg-[#FAF8F6]'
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
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EBF5EE] text-[#4F7D5E] text-xs font-semibold cursor-pointer"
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
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F6F2EE] text-[#3F3532] text-xs font-semibold cursor-pointer"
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
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FCEAEA] text-[#B85C5C] text-xs font-semibold cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Excluir
          </button>
        </div>
      </Disclosure>
    </div>
  )
}
