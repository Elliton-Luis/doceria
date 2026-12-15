import {
  AlertTriangle,
  ArrowRight,
  ChefHat,
  Package,
  ShoppingCart,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react'
import { calculateGoalPlan, calculateRecipeMetrics } from '../lib/calculations'
import { formatBRL, formatPercent } from '../lib/format'
import type { AppState, AppTab, Ingredient } from '../types'

interface HomeViewProps {
  state: AppState
  ingredientsMap: Map<string, Ingredient>
  onNavigate: (tab: AppTab) => void
  onOpenRecipe: (recipeId: string) => void
}

const HEALTH_BADGE = {
  loss: { label: 'Prejuízo', cls: 'bg-red-100 text-red-700' },
  tight: { label: 'Margem apertada', cls: 'bg-amber-100 text-amber-800' },
  healthy: { label: 'Saudável', cls: 'bg-emerald-100 text-emerald-800' },
  great: { label: 'Lucro excelente', cls: 'bg-[#DCFCE7] text-[#15803D]' },
} as const

export function HomeView({ state, ingredientsMap, onNavigate, onOpenRecipe }: HomeViewProps) {
  const goalPlan = calculateGoalPlan(
    state.recipes,
    ingredientsMap,
    state.settings,
    state.goalMix,
  )

  const recipeCards = state.recipes.map((recipe) => ({
    recipe,
    metrics: calculateRecipeMetrics(recipe, ingredientsMap, state.settings),
  }))

  const recipesWithWarning = recipeCards.filter(
    (r) => r.metrics.health === 'loss' || r.metrics.health === 'tight',
  )

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#D94668]">
            Resumo em 1 minuto
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2D1B18]">
            Olá, {state.settings.shopName || 'Doceira'}!
          </h2>
        </div>
        <p className="text-sm text-[#6B524C]">
          Atualize o preço de um ingrediente e tudo se recalcula sozinho.
        </p>
      </div>

      {/* Hero Goal Card */}
      <section className="rounded-3xl bg-gradient-to-br from-[#2D1B18] via-[#3E2420] to-[#562B2A] text-white p-5 sm:p-7 shadow-lg relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-44 h-44 rounded-full bg-[#D94668]/20 blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-white/12 text-[#FFD4E0]">
              <Target className="w-3.5 h-3.5" />
              Sua meta de lucro mensal
            </span>
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="font-display text-3xl sm:text-4xl font-bold">
                {formatBRL(state.settings.targetMonthlyProfit)}
              </span>
              <span className="text-sm text-white/75">
                limpos no bolso (+ {formatBRL(state.settings.monthlyFixedCosts)} fixos)
              </span>
            </div>
            <p className="text-sm text-white/80 max-w-xl">
              Para chegar lá trabalhando {state.settings.workDaysPerWeek} dias por semana, você
              precisa vender cerca de{' '}
              <strong className="text-[#FFD4E0]">{goalPlan.totalUnitsPerDay} doces por dia</strong>{' '}
              (faturamento estimado de {formatBRL(goalPlan.totalRevenuePerMonth)}/mês).
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('goals')}
            className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[#D94668] hover:bg-[#E15576] text-white font-bold text-sm transition-colors cursor-pointer shadow-md"
          >
            Simular como escalar
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {goalPlan.scaleUpPrice15UnitsSavedPerDay > 0 && (
          <div className="relative z-10 mt-5 pt-4 border-t border-white/10 flex items-center gap-2.5 text-xs sm:text-sm text-[#FFE4EC]">
            <Sparkles className="w-4 h-4 text-[#FBBF24] shrink-0" />
            <span>
              <strong>Dica de escala:</strong> se você melhorar sua embalagem e reajustar os preços
              em +15%, precisa vender{' '}
              <strong>{goalPlan.scaleUpPrice15UnitsSavedPerDay} doces a menos por dia</strong> para
              ganhar o mesmo dinheiro!
            </span>
          </div>
        )}
      </section>

      {/* Quick Actions */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => onNavigate('ingredients')}
          className="group text-left p-4 rounded-2xl bg-white border border-[#EFE5DC] hover:border-[#D94668]/50 transition-all shadow-2xs cursor-pointer"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-xl bg-[#FCE7EE] text-[#D94668] flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-[#B6A199] group-hover:text-[#D94668] transition-colors" />
          </div>
          <p className="font-bold text-sm text-[#2D1B18]">1. Preço dos Ingredientes</p>
          <p className="text-xs text-[#6B524C] mt-0.5">
            {state.ingredients.length} itens cadastrados. Atualize em 1 toque.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('recipes')}
          className="group text-left p-4 rounded-2xl bg-white border border-[#EFE5DC] hover:border-[#D94668]/50 transition-all shadow-2xs cursor-pointer"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center">
              <ChefHat className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-[#B6A199] group-hover:text-[#D94668] transition-colors" />
          </div>
          <p className="font-bold text-sm text-[#2D1B18]">2. Receitas & Preço Certo</p>
          <p className="text-xs text-[#6B524C] mt-0.5">
            {state.recipes.length} receitas com custo, margem e preço no iFood.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('shopping')}
          className="group text-left p-4 rounded-2xl bg-white border border-[#EFE5DC] hover:border-[#D94668]/50 transition-all shadow-2xs cursor-pointer"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center">
              <ShoppingCart className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-[#B6A199] group-hover:text-[#D94668] transition-colors" />
          </div>
          <p className="font-bold text-sm text-[#2D1B18]">3. Lista de Compras</p>
          <p className="text-xs text-[#6B524C] mt-0.5">
            Digite quantos doces vai fazer e veja quantas embalagens comprar.
          </p>
        </button>
      </section>

      {/* Margin Warning Alert if any */}
      {recipesWithWarning.length > 0 && (
        <div className="p-4 rounded-2xl bg-[#FEF3C7] border border-[#FDE68A] flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-bold text-[#92400E]">
              Atenção: {recipesWithWarning.length} receita(s) com margem baixa ou prejuízo
            </p>
            <p className="text-xs text-[#92400E]/90 mt-0.5">
              Clique em {recipesWithWarning.map((r) => r.recipe.name).join(', ')} abaixo para
              ajustar o preço de venda.
            </p>
          </div>
        </div>
      )}

      {/* Recipe Profitability Radar */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#D94668]" />
            Raio-X do seu cardápio
          </h3>
          <button
            type="button"
            onClick={() => onNavigate('recipes')}
            className="text-xs font-bold text-[#D94668] hover:underline cursor-pointer"
          >
            Ver todas →
          </button>
        </div>

        {recipeCards.length === 0 ? (
          <div className="p-8 rounded-3xl bg-white border border-dashed border-[#DFD1C5] text-center space-y-2">
            <p className="font-bold text-sm">Você ainda não cadastrou nenhuma receita</p>
            <button
              type="button"
              onClick={() => onNavigate('recipes')}
              className="px-4 py-2 rounded-xl bg-[#D94668] text-white text-xs font-bold cursor-pointer"
            >
              Criar minha primeira receita
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recipeCards.map(({ recipe, metrics }) => {
              const badge = HEALTH_BADGE[metrics.health]
              return (
                <button
                  key={recipe.id}
                  type="button"
                  onClick={() => onOpenRecipe(recipe.id)}
                  className="text-left p-5 rounded-3xl bg-white border border-[#EFE5DC] hover:border-[#D94668]/50 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-2xl leading-none">{recipe.emoji}</span>
                        <div className="min-w-0">
                          <h4 className="font-bold text-sm text-[#2D1B18] truncate">
                            {recipe.name}
                          </h4>
                          <p className="text-xs text-[#8C7068]">
                            Rende {recipe.yieldUnits} {recipe.unitLabel}(s)
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-2 pt-3 border-t border-[#F6EFE9]">
                      <div>
                        <p className="text-[11px] text-[#8C7068]">Custo</p>
                        <p className="font-bold text-sm text-[#2D1B18]">
                          {formatBRL(metrics.unitCost)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-[#8C7068]">Venda</p>
                        <p className="font-bold text-sm text-[#2D1B18]">
                          {formatBRL(recipe.sellingPrice)}
                        </p>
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
                  </div>

                  <div className="flex items-center justify-between text-xs bg-[#FAF5F0] px-3 py-2 rounded-xl">
                    <span className="text-[#6B524C]">
                      Margem: <strong>{formatPercent(metrics.profitMarginPercent)}</strong>
                    </span>
                    <span className="text-[#6B524C]">
                      iFood: <strong>{formatBRL(metrics.ifoodPriceSameProfit)}</strong>
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
