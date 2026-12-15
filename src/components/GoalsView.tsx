import { ShoppingCart, Sparkles } from 'lucide-react'
import { calculateGoalPlan, calculateRecipeMetrics } from '../lib/calculations'
import { formatBRL, formatNumber } from '../lib/format'
import type {
  BusinessSettings,
  GoalMixItem,
  Ingredient,
  ProductionOrderItem,
  Recipe,
} from '../types'
import { Disclosure } from './Disclosure'

interface GoalsViewProps {
  recipes: Recipe[]
  ingredientsMap: Map<string, Ingredient>
  settings: BusinessSettings
  goalMix: GoalMixItem[]
  onUpdateSettings: (patch: Partial<BusinessSettings>) => void
  onSetGoalMix: (mix: GoalMixItem[]) => void
  onApplyToShopping: (plan: ProductionOrderItem[]) => void
}

const PROFIT_PRESETS = [2000, 3000, 5000, 8000]

export function GoalsView({
  recipes,
  ingredientsMap,
  settings,
  goalMix,
  onUpdateSettings,
  onSetGoalMix,
  onApplyToShopping,
}: GoalsViewProps) {
  const plan = calculateGoalPlan(recipes, ingredientsMap, settings, goalMix)

  const getWeight = (recipeId: string) =>
    goalMix.find((m) => m.recipeId === recipeId)?.weightPercent ?? 0

  const handleWeightChange = (recipeId: string, weight: number) => {
    const exists = goalMix.some((m) => m.recipeId === recipeId)
    if (exists) {
      onSetGoalMix(
        goalMix.map((m) => (m.recipeId === recipeId ? { ...m, weightPercent: weight } : m)),
      )
    } else {
      onSetGoalMix([...goalMix, { recipeId, weightPercent: weight }])
    }
  }

  const handleFocusMostProfitable = () => {
    if (recipes.length === 0) return
    let bestId = recipes[0].id
    let bestProfit = -Infinity
    for (const r of recipes) {
      const m = calculateRecipeMetrics(r, ingredientsMap, settings)
      if (m.netProfitPerUnit > bestProfit) {
        bestProfit = m.netProfitPerUnit
        bestId = r.id
      }
    }
    onSetGoalMix(
      recipes.map((r) => ({ recipeId: r.id, weightPercent: r.id === bestId ? 100 : 0 })),
    )
  }

  const handleSendWeeklyToShopping = () => {
    const orders: ProductionOrderItem[] = plan.breakdown
      .filter((b) => !b.unprofitable && b.unitsPerWeek > 0)
      .map((b) => ({
        recipeId: b.recipe.id,
        targetUnits: b.unitsPerWeek,
      }))
    if (orders.length > 0) {
      onApplyToShopping(orders)
    }
  }

  return (
    <div className="space-y-4">
      {/* 1. Single Main Question */}
      <section className="p-5 rounded-3xl bg-white border border-[#EFE5DC] space-y-3">
        <label className="block text-xs font-bold text-[#6B524C]">
          Quanto você quer lucrar limpo por mês?
        </label>
        <div className="flex items-center gap-2">
          <span className="font-display text-2xl font-bold text-[#8C7068]">R$</span>
          <input
            type="number"
            min={0}
            step={250}
            value={settings.targetMonthlyProfit}
            onChange={(e) =>
              onUpdateSettings({ targetMonthlyProfit: Math.max(0, Number(e.target.value) || 0) })
            }
            className="w-full px-3.5 py-2.5 rounded-2xl border-2 border-[#D94668]/40 bg-[#FFFBF7] font-display text-2xl font-bold focus:outline-none focus:border-[#D94668]"
          />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {PROFIT_PRESETS.map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => onUpdateSettings({ targetMonthlyProfit: val })}
              className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer transition-colors ${
                settings.targetMonthlyProfit === val
                  ? 'bg-[#D94668] text-white'
                  : 'bg-[#FAF3EC] text-[#6B524C]'
              }`}
            >
              {formatBRL(val)}
            </button>
          ))}
        </div>
      </section>

      {/* 2. Single Clear Answer */}
      <section className="p-5 rounded-3xl bg-[#2D1B18] text-white space-y-4">
        <div>
          <p className="text-xs text-[#FFD4E0] font-semibold">Para bater essa meta, venda:</p>
          <p className="font-display text-3xl sm:text-4xl font-bold mt-1">
            {plan.totalUnitsPerDay}{' '}
            <span className="text-base font-sans font-normal text-white/75">doces por dia</span>
          </p>
          <p className="text-xs text-white/70 mt-1">
            {settings.workDaysPerWeek} dias/semana · Faturamento de{' '}
            {formatBRL(plan.totalRevenuePerMonth)}/mês
          </p>
        </div>

        {/* Simple per-sweet daily target */}
        {plan.breakdown.length > 0 && (
          <div className="pt-3 border-t border-white/10 space-y-2">
            {plan.breakdown.map((b) => (
              <div
                key={b.recipe.id}
                className="flex items-center justify-between text-xs sm:text-sm"
              >
                <span className="truncate text-white/90">
                  {b.recipe.emoji} {b.recipe.name}
                </span>
                {b.unprofitable ? (
                  <span className="text-amber-300 font-bold shrink-0">Ajuste o preço</span>
                ) : (
                  <span className="font-bold text-[#FFD4E0] shrink-0">
                    {b.unitsPerDay}/dia{' '}
                    <span className="text-white/55 font-normal">({b.batchesPerWeek} rec/sem)</span>
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. Progressive Disclosures (hidden until needed) */}
      <Disclosure
        title="Escolher quais doces entram na meta"
        summary={`${plan.breakdown.length} ativo(s)`}
      >
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleFocusMostProfitable}
            className="text-xs font-bold text-[#B82D52] hover:underline cursor-pointer"
          >
            Focar só no mais lucrativo
          </button>
        </div>
        <div className="space-y-3">
          {recipes.map((recipe) => {
            const weight = getWeight(recipe.id)
            return (
              <div key={recipe.id} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold">
                    {recipe.emoji} {recipe.name}
                  </span>
                  <span className="text-[#8C7068] font-bold">
                    {weight === 0 ? 'Fora' : `Peso ${weight}`}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={10}
                  value={weight}
                  onChange={(e) => handleWeightChange(recipe.id, Number(e.target.value))}
                  className="w-full accent-[#D94668] cursor-pointer"
                />
              </div>
            )
          })}
        </div>
      </Disclosure>

      <Disclosure
        title="Custos fixos e dias de trabalho"
        summary={`${formatBRL(settings.monthlyFixedCosts)} · ${settings.workDaysPerWeek}d/sem`}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-[#6B524C] mb-1">
              Custos fixos/mês (MEI, luz, aluguel)
            </label>
            <input
              type="number"
              min={0}
              step={50}
              value={settings.monthlyFixedCosts}
              onChange={(e) =>
                onUpdateSettings({ monthlyFixedCosts: Math.max(0, Number(e.target.value) || 0) })
              }
              className="w-full px-3 py-2 rounded-xl border border-[#E5D8CC] bg-[#FFFBF7] text-xs font-bold"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[#6B524C] mb-1">
              Dias trabalhados por semana
            </label>
            <div className="grid grid-cols-5 gap-1">
              {[3, 4, 5, 6, 7].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => onUpdateSettings({ workDaysPerWeek: d })}
                  className={`py-2 rounded-xl text-xs font-bold cursor-pointer ${
                    settings.workDaysPerWeek === d
                      ? 'bg-[#2D1B18] text-white'
                      : 'bg-[#FAF5F0] text-[#6B524C]'
                  }`}
                >
                  {d}d
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-xs text-[#8C7068]">
          Tempo estimado na cozinha: <strong>{formatNumber(plan.totalPrepHoursPerWeek, 1)}h/semana</strong>{' '}
          · Ingredientes: <strong>{formatBRL(plan.totalIngredientsCostPerMonth)}/mês</strong>
        </p>
      </Disclosure>

      <Disclosure title="Como escalar mais rápido & Compras">
        {plan.scaleUpPrice15UnitsSavedPerDay > 0 && (
          <div className="p-3 rounded-xl bg-[#FFF0F5] text-xs text-[#6B524C] flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-[#D94668] shrink-0 mt-0.5" />
            <span>
              Reajustando seus preços em <strong>+15%</strong>, você bate a mesma meta vendendo{' '}
              <strong className="text-[#B82D52]">
                {plan.scaleUpPrice15UnitsSavedPerDay} doces a menos por dia
              </strong>
              .
            </span>
          </div>
        )}

        {plan.breakdown.some((b) => !b.unprofitable && b.unitsPerWeek > 0) && (
          <button
            type="button"
            onClick={handleSendWeeklyToShopping}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4" />
            Gerar Lista de Compras para 1 semana dessa meta
          </button>
        )}
      </Disclosure>
    </div>
  )
}
