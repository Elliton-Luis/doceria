import {
  AlertTriangle,
  Calendar,
  Clock,
  ShoppingCart,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react'
import { calculateGoalPlan, calculateRecipeMetrics } from '../lib/calculations'
import { formatBRL, formatNumber } from '../lib/format'
import type {
  BusinessSettings,
  GoalMixItem,
  Ingredient,
  ProductionOrderItem,
  Recipe,
} from '../types'

interface GoalsViewProps {
  recipes: Recipe[]
  ingredientsMap: Map<string, Ingredient>
  settings: BusinessSettings
  goalMix: GoalMixItem[]
  onUpdateSettings: (patch: Partial<BusinessSettings>) => void
  onSetGoalMix: (mix: GoalMixItem[]) => void
  onApplyToShopping: (plan: ProductionOrderItem[]) => void
}

const PROFIT_PRESETS = [1500, 3000, 5000, 8000, 12000]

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

  const handleSplitEqually = () => {
    if (recipes.length === 0) return
    const each = Math.round(100 / recipes.length)
    onSetGoalMix(recipes.map((r) => ({ recipeId: r.id, weightPercent: each })))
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

  const isHeavyWorkload = plan.totalPrepHoursPerWeek > 35

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold">Simulador de Metas & Escala</h2>
        <p className="text-sm text-[#6B524C]">
          Descubra exatamente quantos doces você precisa vender por dia para atingir o salário que
          deseja.
        </p>
      </div>

      {/* Goal Controls */}
      <section className="p-5 sm:p-6 rounded-3xl bg-white border border-[#EFE5DC] space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Target Profit */}
          <div className="md:col-span-2 space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wide text-[#6B524C]">
              Quanto você quer lucrar limpo por mês? (seu salário + lucro)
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
                className="w-full px-4 py-3 rounded-2xl border-2 border-[#D94668]/40 bg-[#FFFBF7] font-display text-2xl font-bold focus:outline-none focus:border-[#D94668]"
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
                      : 'bg-[#FAF3EC] text-[#6B524C] hover:bg-[#FCE7EE]'
                  }`}
                >
                  {formatBRL(val)}
                </button>
              ))}
            </div>
          </div>

          {/* Fixed Costs & Work Days */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-[#6B524C] mb-1">
                Custos fixos do mês (MEI, luz, internet...)
              </label>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-[#8C7068]">R$</span>
                <input
                  type="number"
                  min={0}
                  step={50}
                  value={settings.monthlyFixedCosts}
                  onChange={(e) =>
                    onUpdateSettings({
                      monthlyFixedCosts: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#E5D8CC] bg-[#FFFBF7] text-sm font-bold focus:outline-none focus:border-[#D94668]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#6B524C] mb-1">
                Dias de trabalho por semana
              </label>
              <div className="grid grid-cols-5 gap-1">
                {[3, 4, 5, 6, 7].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => onUpdateSettings({ workDaysPerWeek: d })}
                    className={`py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                      settings.workDaysPerWeek === d
                        ? 'bg-[#2D1B18] text-white'
                        : 'bg-[#FAF3EC] text-[#6B524C]'
                    }`}
                  >
                    {d}d
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Mix de Produtos */}
        <div className="pt-4 border-t border-[#F3EBE3] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-bold text-sm text-[#2D1B18]">
                Quais doces você vai vender para bater essa meta?
              </h3>
              <p className="text-xs text-[#8C7068]">
                Arraste o peso de cada doce no seu foco de vendas.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleSplitEqually}
                className="px-3 py-1.5 rounded-xl bg-[#FAF3EC] hover:bg-[#F1E4D8] text-xs font-bold text-[#6B524C] cursor-pointer"
              >
                Dividir igual
              </button>
              <button
                type="button"
                onClick={handleFocusMostProfitable}
                className="px-3 py-1.5 rounded-xl bg-[#FCE7EE] hover:bg-[#FAD6E3] text-xs font-bold text-[#B82D52] cursor-pointer"
              >
                Focar no + lucrativo
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {recipes.map((recipe) => {
              const weight = getWeight(recipe.id)
              const metrics = calculateRecipeMetrics(recipe, ingredientsMap, settings)
              return (
                <div
                  key={recipe.id}
                  className={`p-3.5 rounded-2xl border transition-colors ${
                    weight > 0
                      ? 'bg-[#FFFBF7] border-[#D94668]/40'
                      : 'bg-[#FAF7F4] border-[#EFE5DC] opacity-75'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-bold text-xs truncate">
                      {recipe.emoji} {recipe.name}
                    </span>
                    <span className="text-xs font-extrabold text-[#15803D] shrink-0">
                      +{formatBRL(metrics.netProfitPerUnit)}/un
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
                  <div className="flex justify-between text-[11px] text-[#8C7068] mt-0.5">
                    <span>{weight === 0 ? 'Fora da meta' : 'Na meta'}</span>
                    <span className="font-bold text-[#2D1B18]">Peso: {weight}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Results KPI Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-[#2D1B18] text-white">
          <div className="flex items-center gap-1.5 text-xs text-[#FFD4E0] font-semibold">
            <Target className="w-4 h-4" />
            Vender por dia
          </div>
          <p className="font-display text-2xl sm:text-3xl font-bold mt-1">
            {plan.totalUnitsPerDay}{' '}
            <span className="text-sm font-sans font-normal text-white/75">doces</span>
          </p>
          <p className="text-[11px] text-white/65 mt-1">
            {plan.totalUnitsPerWeek}/sem · {plan.totalUnitsPerMonth}/mês
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#EFE5DC]">
          <div className="flex items-center gap-1.5 text-xs text-[#6B524C] font-semibold">
            <TrendingUp className="w-4 h-4 text-[#15803D]" />
            Faturamento/mês
          </div>
          <p className="font-display text-xl sm:text-2xl font-bold mt-1 text-[#2D1B18]">
            {formatBRL(plan.totalRevenuePerMonth)}
          </p>
          <p className="text-[11px] text-[#15803D] font-semibold mt-1">
            Lucro + fixos: {formatBRL(plan.totalProfitPerMonth)}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#EFE5DC]">
          <div className="flex items-center gap-1.5 text-xs text-[#6B524C] font-semibold">
            <Calendar className="w-4 h-4 text-[#D94668]" />
            Gasto ingredientes
          </div>
          <p className="font-display text-xl sm:text-2xl font-bold mt-1 text-[#2D1B18]">
            {formatBRL(plan.totalIngredientsCostPerMonth)}
          </p>
          <p className="text-[11px] text-[#8C7068] mt-1">
            ~{formatBRL(plan.totalIngredientsCostPerMonth / 4)} por semana
          </p>
        </div>

        <div
          className={`p-4 rounded-2xl border ${
            isHeavyWorkload
              ? 'bg-[#FEF3C7] border-[#FDE68A]'
              : 'bg-white border-[#EFE5DC]'
          }`}
        >
          <div className="flex items-center gap-1.5 text-xs text-[#6B524C] font-semibold">
            <Clock className="w-4 h-4 text-[#D97706]" />
            Cozinha/semana
          </div>
          <p className="font-display text-xl sm:text-2xl font-bold mt-1 text-[#2D1B18]">
            {formatNumber(plan.totalPrepHoursPerWeek, 1)}h
          </p>
          <p className="text-[11px] text-[#8C7068] mt-1">
            {isHeavyWorkload ? 'Carga alta! Veja a dica abaixo' : 'Ritmo saudável'}
          </p>
        </div>
      </section>

      {/* Scale Insights Banner */}
      {(isHeavyWorkload || plan.scaleUpPrice15UnitsSavedPerDay > 0) && (
        <section className="p-5 rounded-3xl bg-gradient-to-r from-[#FFF0F5] to-[#FEF7EC] border border-[#F8DCE6] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white shadow-2xs flex items-center justify-center shrink-0">
              {isHeavyWorkload ? (
                <AlertTriangle className="w-5 h-5 text-[#D97706]" />
              ) : (
                <Sparkles className="w-5 h-5 text-[#D94668]" />
              )}
            </div>
            <div className="space-y-1">
              <h4 className="font-bold text-sm text-[#2D1B18]">
                Como escalar trabalhando menos horas?
              </h4>
              <p className="text-xs text-[#6B524C] leading-relaxed">
                Se você elevar a percepção de valor (embalagem presenteável ou combos) e reajustar
                seus preços em <strong>+15%</strong>, você bate a mesma meta vendendo{' '}
                <strong className="text-[#B82D52]">
                  {plan.scaleUpPrice15UnitsSavedPerDay} doces a menos por dia
                </strong>
                . Escalar não é só produzir mais — é lucrar melhor em cada pedido!
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Breakdown per Recipe */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-display text-lg font-bold">Plano detalhado por doce</h3>
          {plan.breakdown.some((b) => !b.unprofitable && b.unitsPerWeek > 0) && (
            <button
              type="button"
              onClick={handleSendWeeklyToShopping}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold cursor-pointer shadow-xs"
            >
              <ShoppingCart className="w-4 h-4" />
              Gerar Lista de Compras (1 semana da meta)
            </button>
          )}
        </div>

        {plan.breakdown.length === 0 ? (
          <div className="p-8 rounded-3xl bg-white border border-dashed border-[#DFD1C5] text-center text-sm text-[#8C7068]">
            Selecione pelo menos um doce acima para calcular sua meta.
          </div>
        ) : (
          <div className="space-y-3">
            {plan.breakdown.map((b) => (
              <div
                key={b.recipe.id}
                className="p-4 sm:p-5 rounded-3xl bg-white border border-[#EFE5DC] flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-3xl leading-none">{b.recipe.emoji}</span>
                  <div className="min-w-0">
                    <h4 className="font-bold text-base text-[#2D1B18] truncate">{b.recipe.name}</h4>
                    {b.unprofitable ? (
                      <p className="text-xs font-bold text-red-600">
                        Esta receita está dando prejuízo! Aumente o preço de venda na aba Receitas.
                      </p>
                    ) : (
                      <p className="text-xs text-[#6B524C]">
                        {b.batchesPerWeek} receita(s)/semana · ~
                        {formatNumber(b.prepHoursPerWeek, 1)}h na cozinha/sem
                      </p>
                    )}
                  </div>
                </div>

                {!b.unprofitable && (
                  <div className="grid grid-cols-3 gap-3 sm:gap-5 bg-[#FAF5F0] px-4 py-3 rounded-2xl">
                    <div>
                      <p className="text-[11px] text-[#8C7068]">Por dia</p>
                      <p className="font-extrabold text-base text-[#D94668]">
                        {b.unitsPerDay} {b.recipe.unitLabel}(s)
                      </p>
                      {b.combosPerDay !== null && (
                        <p className="text-[10px] text-[#6B524C]">
                          ou {b.combosPerDay} cx c/ {b.recipe.comboSize}
                        </p>
                      )}
                    </div>
                    <div>
                      <p className="text-[11px] text-[#8C7068]">Por semana</p>
                      <p className="font-bold text-sm text-[#2D1B18]">{b.unitsPerWeek} un</p>
                      <p className="text-[10px] text-[#8C7068]">{b.unitsPerMonth}/mês</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#8C7068]">Lucro/mês</p>
                      <p className="font-extrabold text-sm text-[#15803D]">
                        {formatBRL(b.profitPerMonth)}
                      </p>
                      <p className="text-[10px] text-[#8C7068]">
                        Fat: {formatBRL(b.revenuePerMonth)}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
