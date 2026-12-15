import { Check, CheckSquare, Copy, Minus, Plus, Square, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { calculateShoppingList } from '../lib/calculations'
import { formatBaseQuantity, formatBRL, formatNumber } from '../lib/format'
import type { BusinessSettings, Ingredient, ProductionOrderItem, Recipe } from '../types'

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

  const handleAddRecipeToPlan = () => {
    const targetId = selectedAddRecipeId || recipes[0]?.id
    if (!targetId) return
    const rec = recipes.find((r) => r.id === targetId)
    if (!rec) return
    const current = shoppingPlan.find((p) => p.recipeId === targetId)?.targetUnits ?? 0
    handleUpdateUnits(targetId, current + rec.yieldUnits)
  }

  const handleCopyWhatsApp = async () => {
    const prodLines = shoppingPlan
      .map((p) => {
        const rec = recipes.find((r) => r.id === p.recipeId)
        return rec ? `• ${p.targetUnits} ${rec.unitLabel}(s) de ${rec.name}` : ''
      })
      .filter(Boolean)

    const itemLines = summary.items.map(
      (item) =>
        `${checkedIds.includes(item.ingredient.id) ? '✅' : '⬜'} ${item.packagesToBuy}x ${
          item.ingredient.name
        } (${item.ingredient.packageSize}${item.ingredient.packageUnit}) — ${formatBRL(
          item.estimatedMarketCost,
        )}`,
    )

    const text = [
      `🛒 *Lista de Compras — ${settings.shopName || 'DoceEscala'}*`,
      '',
      '📦 *Produção planejada:*',
      ...prodLines,
      '',
      '🧾 *Comprar no mercado:*',
      ...itemLines,
      '',
      `💰 *Total estimado no mercado:* ${formatBRL(summary.totalMarketCost)}`,
    ].join('\n')

    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback ignored
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold">Lista de Compras Automática</h2>
          <p className="text-sm text-[#6B524C]">
            Informe quantos doces vai produzir e descubra quantas embalagens comprar no mercado.
          </p>
        </div>

        {summary.items.length > 0 && (
          <button
            type="button"
            onClick={handleCopyWhatsApp}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-[#15803D] hover:bg-[#166534] text-white font-bold text-xs shadow-xs cursor-pointer shrink-0"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copiado para o WhatsApp!' : 'Copiar para WhatsApp'}
          </button>
        )}
      </div>

      {/* Production Selector */}
      <section className="p-5 rounded-3xl bg-white border border-[#EFE5DC] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-bold text-base">O que você vai produzir?</h3>
          {recipes.length > 0 && (
            <div className="flex gap-2">
              <select
                value={selectedAddRecipeId || recipes[0]?.id || ''}
                onChange={(e) => setSelectedAddRecipeId(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[#E5D8CC] bg-[#FFFBF7] text-xs font-semibold max-w-[200px]"
              >
                {recipes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.emoji} {r.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAddRecipeToPlan}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#D94668] hover:bg-[#B82D52] text-white text-xs font-bold cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Adicionar
              </button>
            </div>
          )}
        </div>

        {shoppingPlan.length === 0 ? (
          <p className="text-sm text-[#8C7068] py-4 text-center">
            Adicione uma receita acima (ex: 100 brigadeiros) para gerar sua lista de compras.
          </p>
        ) : (
          <div className="space-y-2.5">
            {shoppingPlan.map((order) => {
              const rec = recipes.find((r) => r.id === order.recipeId)
              if (!rec) return null
              const batches = order.targetUnits / Math.max(1, rec.yieldUnits)
              return (
                <div
                  key={order.recipeId}
                  className="p-3.5 rounded-2xl bg-[#FAF5F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-2xl">{rec.emoji}</span>
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-[#2D1B18] truncate">{rec.name}</p>
                      <p className="text-xs text-[#8C7068]">
                        Equivale a <strong>{formatNumber(batches, 1)} receita(s)</strong> (rende{' '}
                        {rec.yieldUnits} cada)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateUnits(rec.id, Math.max(0, order.targetUnits - rec.yieldUnits))
                      }
                      className="p-2 rounded-xl bg-white border border-[#EAE0D7] text-[#6B524C] hover:text-[#D94668] cursor-pointer"
                      title={`-${rec.yieldUnits} (1 receita)`}
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>

                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        min={1}
                        step={1}
                        value={order.targetUnits}
                        onChange={(e) => handleUpdateUnits(rec.id, Number(e.target.value) || 0)}
                        className="w-20 px-2.5 py-1.5 rounded-xl bg-white border border-[#E5D8CC] text-sm font-extrabold text-center focus:outline-none focus:border-[#D94668]"
                      />
                      <span className="text-xs font-semibold text-[#6B524C]">
                        {rec.unitLabel}(s)
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleUpdateUnits(rec.id, order.targetUnits + rec.yieldUnits)
                      }
                      className="p-2 rounded-xl bg-white border border-[#EAE0D7] text-[#6B524C] hover:text-[#15803D] cursor-pointer"
                      title={`+${rec.yieldUnits} (1 receita)`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleUpdateUnits(rec.id, 0)}
                      className="p-2 rounded-xl text-[#9B827A] hover:text-red-600 cursor-pointer ml-1"
                      title="Remover"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Financial Summary for this Batch */}
      {summary.items.length > 0 && (
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl bg-[#2D1B18] text-white">
            <p className="text-xs text-[#FFD4E0] font-semibold">Levar para o mercado</p>
            <p className="font-display text-2xl font-bold mt-1">
              {formatBRL(summary.totalMarketCost)}
            </p>
            <p className="text-[11px] text-white/70 mt-0.5">
              Comprando embalagens fechadas
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-[#EFE5DC]">
            <p className="text-xs text-[#6B524C] font-semibold">Custo real usado no lote</p>
            <p className="font-display text-2xl font-bold mt-1 text-[#2D1B18]">
              {formatBRL(summary.totalConsumedCost)}
            </p>
            <p className="text-[11px] text-[#8C7068] mt-0.5">
              + {formatBRL(summary.totalPackagingCost)} em embalagens · sobra fica no estoque
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#DCFCE7]/55 border border-[#bbf7d0]">
            <p className="text-xs text-[#15803D] font-bold">Lucro previsto desse lote</p>
            <p className="font-display text-2xl font-bold mt-1 text-[#15803D]">
              {formatBRL(summary.estimatedProfit)}
            </p>
            <p className="text-[11px] text-[#166534] mt-0.5">
              Faturamento: {formatBRL(summary.estimatedRevenue)}
            </p>
          </div>
        </section>
      )}

      {/* Shopping Checklist */}
      {summary.items.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold">
              Itens para comprar ({checkedIds.length}/{summary.items.length} no carrinho)
            </h3>
          </div>

          <div className="space-y-2">
            {summary.items.map((item) => {
              const isChecked = checkedIds.includes(item.ingredient.id)
              return (
                <button
                  key={item.ingredient.id}
                  type="button"
                  onClick={() => onToggleChecked(item.ingredient.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                    isChecked
                      ? 'bg-[#F7F3EF] border-[#EAE0D7] opacity-65'
                      : 'bg-white border-[#EFE5DC] hover:border-[#D94668]/40'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {isChecked ? (
                      <CheckSquare className="w-5 h-5 text-[#15803D] shrink-0" />
                    ) : (
                      <Square className="w-5 h-5 text-[#B6A199] shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p
                        className={`font-bold text-sm truncate ${
                          isChecked ? 'line-through text-[#8C7068]' : 'text-[#2D1B18]'
                        }`}
                      >
                        <span className="text-[#D94668] font-extrabold mr-1.5">
                          {item.packagesToBuy}x
                        </span>
                        {item.ingredient.name}{' '}
                        <span className="font-normal text-[#8C7068]">
                          ({item.ingredient.packageSize}
                          {item.ingredient.packageUnit})
                        </span>
                      </p>
                      <p className="text-xs text-[#8C7068]">
                        Receita usa {formatBaseQuantity(item.totalBaseNeeded, item.baseUnit)}
                        {item.leftoverBase > 1 &&
                          ` · Sobra ${formatBaseQuantity(item.leftoverBase, item.baseUnit)} no estoque`}
                      </p>
                    </div>
                  </div>

                  <span className="font-extrabold text-sm text-[#2D1B18] shrink-0">
                    {formatBRL(item.estimatedMarketCost)}
                  </span>
                </button>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
