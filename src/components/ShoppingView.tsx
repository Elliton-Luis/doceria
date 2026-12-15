import { Check, CheckSquare, Copy, Minus, Plus, Square, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { calculateShoppingList } from '../lib/calculations'
import { formatBaseQuantity, formatBRL } from '../lib/format'
import type { BusinessSettings, Ingredient, ProductionOrderItem, Recipe } from '../types'
import { Disclosure } from './Disclosure'

interface ShoppingViewProps {
  recipes: Recipe[]
  ingredientsMap: Map<string, Ingredient>
  settings: BusinessSettings
  shoppingPlan: ProductionOrderItem[]
  checkedIds: string[]
  onSetShoppingPlan: (plan: ProductionOrderItem[]) => void
  onToggleChecked: (ingredientId: string) => void
}

export function ShoppingView({
  recipes,
  ingredientsMap,
  settings,
  shoppingPlan,
  checkedIds,
  onSetShoppingPlan,
  onToggleChecked,
}: ShoppingViewProps) {
  const [showAdd, setShowAdd] = useState(false)
  const [selectedAddRecipeId, setSelectedAddRecipeId] = useState<string>(recipes[0]?.id ?? '')
  const [copied, setCopied] = useState(false)

  const summary = calculateShoppingList(shoppingPlan, recipes, ingredientsMap, settings)

  const handleUpdateUnits = (recipeId: string, units: number) => {
    const clean = Math.max(0, Math.round(units))
    if (clean === 0) {
      onSetShoppingPlan(shoppingPlan.filter((p) => p.recipeId !== recipeId))
      return
    }
    const exists = shoppingPlan.some((p) => p.recipeId === recipeId)
    if (exists) {
      onSetShoppingPlan(
        shoppingPlan.map((p) => (p.recipeId === recipeId ? { ...p, targetUnits: clean } : p)),
      )
    } else {
      onSetShoppingPlan([...shoppingPlan, { recipeId, targetUnits: clean }])
    }
  }

  const handleAddRecipe = () => {
    const targetId = selectedAddRecipeId || recipes[0]?.id
    if (!targetId) return
    const rec = recipes.find((r) => r.id === targetId)
    if (!rec) return
    const current = shoppingPlan.find((p) => p.recipeId === targetId)?.targetUnits ?? 0
    handleUpdateUnits(targetId, current + rec.yieldUnits)
    setShowAdd(false)
  }

  const handleCopyWhatsApp = async () => {
    const itemLines = summary.items.map(
      (item) =>
        `${checkedIds.includes(item.ingredient.id) ? '✅' : '⬜'} ${item.packagesToBuy}x ${
          item.ingredient.name
        } (${item.ingredient.packageSize}${item.ingredient.packageUnit}) — ${formatBRL(
          item.estimatedMarketCost,
        )}`,
    )
    const text = [
      `🛒 *Lista de Compras*`,
      '',
      ...itemLines,
      '',
      `💰 *Total estimado:* ${formatBRL(summary.totalMarketCost)}`,
    ].join('\n')

    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // ignore
    }
  }

  return (
    <div className="space-y-4">
      {/* 1. What to produce */}
      <section className="p-4 rounded-3xl bg-white border border-[#EEEAE5] space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-sm text-[#3F3532]">Quanto você vai fazer?</h2>
          {recipes.length > 0 && (
            <button
              type="button"
              onClick={() => setShowAdd((v) => !v)}
              className="text-xs font-semibold text-[#8E4A59] cursor-pointer"
            >
              {showAdd ? 'Fechar' : '+ Adicionar doce'}
            </button>
          )}
        </div>

        {showAdd && (
          <div className="flex gap-2 pt-1 animate-fade-up">
            <select
              value={selectedAddRecipeId || recipes[0]?.id || ''}
              onChange={(e) => setSelectedAddRecipeId(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl border border-[#E9E3DD] bg-[#FAF8F6] text-xs"
            >
              {recipes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.emoji} {r.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleAddRecipe}
              className="px-4 py-2 rounded-xl bg-[#D47A8E] text-white text-xs font-semibold cursor-pointer"
            >
              Incluir
            </button>
          </div>
        )}

        {shoppingPlan.length === 0 ? (
          <p className="text-xs text-[#857A76] py-3 text-center">
            Toque em "+ Adicionar doce" para montar sua lista.
          </p>
        ) : (
          <div className="divide-y divide-[#F4F0EC]">
            {shoppingPlan.map((order) => {
              const rec = recipes.find((r) => r.id === order.recipeId)
              if (!rec) return null
              return (
                <div
                  key={order.recipeId}
                  className="py-2.5 flex items-center justify-between gap-2"
                >
                  <span className="text-sm font-medium text-[#3F3532] truncate">
                    {rec.emoji} {rec.name}
                  </span>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateUnits(rec.id, Math.max(0, order.targetUnits - rec.yieldUnits))
                      }
                      className="p-1.5 rounded-lg bg-[#FAF8F6] text-[#857A76] cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <input
                      type="number"
                      min={1}
                      value={order.targetUnits}
                      onChange={(e) => handleUpdateUnits(rec.id, Number(e.target.value) || 0)}
                      className="w-15 py-1 rounded-lg border border-[#E9E3DD] bg-[#FAF8F6] text-xs font-bold text-center"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateUnits(rec.id, order.targetUnits + rec.yieldUnits)
                      }
                      className="p-1.5 rounded-lg bg-[#FAF8F6] text-[#857A76] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleUpdateUnits(rec.id, 0)}
                      className="p-1 text-[#C8BFBA] hover:text-[#B85C5C] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* 2. Clean Market Checklist */}
      {summary.items.length > 0 && (
        <section className="p-4 rounded-3xl bg-white border border-[#EEEAE5] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-semibold text-sm text-[#3F3532]">Comprar no mercado</h3>
              <p className="text-xs text-[#857A76]">
                Total estimado:{' '}
                <strong className="text-[#3F3532]">{formatBRL(summary.totalMarketCost)}</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyWhatsApp}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EBF5EE] hover:bg-[#DDF0E3] text-[#4F7D5E] font-semibold text-xs cursor-pointer shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copiado!' : 'WhatsApp'}
            </button>
          </div>

          <div className="divide-y divide-[#F4F0EC]">
            {summary.items.map((item) => {
              const isChecked = checkedIds.includes(item.ingredient.id)
              return (
                <button
                  key={item.ingredient.id}
                  type="button"
                  onClick={() => onToggleChecked(item.ingredient.id)}
                  className={`w-full text-left py-3 flex items-center justify-between gap-3 cursor-pointer ${
                    isChecked ? 'opacity-45' : ''
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isChecked ? (
                      <CheckSquare className="w-4 h-4 text-[#4F7D5E] shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-[#C8BFBA] shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium truncate ${
                          isChecked ? 'line-through text-[#857A76]' : 'text-[#3F3532]'
                        }`}
                      >
                        <strong className="text-[#8E4A59] mr-1">{item.packagesToBuy}x</strong>
                        {item.ingredient.name}
                      </p>
                      <p className="text-[11px] text-[#857A76]">
                        Emb. {item.ingredient.packageSize}
                        {item.ingredient.packageUnit} · usa{' '}
                        {formatBaseQuantity(item.totalBaseNeeded, item.baseUnit)}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#3F3532] shrink-0">
                    {formatBRL(item.estimatedMarketCost)}
                  </span>
                </button>
              )
            })}
          </div>
        </section>
      )}

      {/* 3. Hidden Financial Summary */}
      {summary.items.length > 0 && (
        <Disclosure
          title="Ver lucro previsto deste lote"
          summary={formatBRL(summary.estimatedProfit)}
        >
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="p-2.5 rounded-xl bg-[#FAF8F6]">
              <span className="text-[#857A76] block">Gasto real</span>
              <strong>{formatBRL(summary.totalConsumedCost + summary.totalPackagingCost)}</strong>
            </div>
            <div className="p-2.5 rounded-xl bg-[#FAF8F6]">
              <span className="text-[#857A76] block">Vendas</span>
              <strong>{formatBRL(summary.estimatedRevenue)}</strong>
            </div>
            <div className="p-2.5 rounded-xl bg-[#EBF5EE]">
              <span className="text-[#4F7D5E] block">Lucro</span>
              <strong className="text-[#4F7D5E]">{formatBRL(summary.estimatedProfit)}</strong>
            </div>
          </div>
        </Disclosure>
      )}
    </div>
  )
}
