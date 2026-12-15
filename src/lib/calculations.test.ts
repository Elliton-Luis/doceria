import { describe, expect, it } from 'vitest'
import { INITIAL_STATE } from '../data/seed'
import {
  calculateGoalPlan,
  calculateIngredientItemCost,
  calculatePriceForSameProfit,
  calculateRecipeMetrics,
  calculateShoppingList,
} from './calculations'

describe('DoceEscala calculation engine', () => {
  const ingMap = new Map(INITIAL_STATE.ingredients.map((i) => [i.id, i]))

  it('converts embalagens, gramas e colheres corretamente', () => {
    const leiteCond = ingMap.get('ing-leite-cond')! // 395g = R$ 6,90
    const chocNobre = ingMap.get('ing-choc-nobre')! // 1kg = R$ 54,00
    const manteiga = ingMap.get('ing-manteiga')! // 200g = R$ 12,50

    // 1 embalagem inteira
    expect(
      calculateIngredientItemCost(
        { ingredientId: leiteCond.id, quantity: 1, unit: 'embalagem' },
        leiteCond,
      ),
    ).toBeCloseTo(6.9, 2)

    // 300g de 1kg
    expect(
      calculateIngredientItemCost(
        { ingredientId: chocNobre.id, quantity: 300, unit: 'g' },
        chocNobre,
      ),
    ).toBeCloseTo(16.2, 2)

    // 1 colher de sopa (15g) de 200g
    expect(
      calculateIngredientItemCost(
        { ingredientId: manteiga.id, quantity: 1, unit: 'colher_sopa' },
        manteiga,
      ),
    ).toBeCloseTo((15 / 200) * 12.5, 4)
  })

  it('calcula custo unitário, lucro e preço equivalente no iFood mantendo o mesmo lucro em R$', () => {
    const brigadeiro = INITIAL_STATE.recipes[0]
    const metrics = calculateRecipeMetrics(brigadeiro, ingMap, INITIAL_STATE.settings)

    expect(metrics.unitCost).toBeGreaterThan(0)
    expect(metrics.netProfitPerUnit).toBeCloseTo(brigadeiro.sellingPrice - metrics.unitCost, 2)

    // Verificar que no preço de iFood (23%), após descontar 23% de taxa e o custo, sobra o mesmo lucro em R$
    const ifoodPrice = calculatePriceForSameProfit(metrics.unitCost, metrics.netProfitPerUnit, 23)
    const profitOnIfood = ifoodPrice * (1 - 0.23) - metrics.unitCost
    expect(profitOnIfood).toBeCloseTo(metrics.netProfitPerUnit, 2)
  })

  it('calcula metas mensais, semanais e diárias para atingir o lucro + custos fixos', () => {
    const plan = calculateGoalPlan(
      INITIAL_STATE.recipes,
      ingMap,
      INITIAL_STATE.settings,
      INITIAL_STATE.goalMix,
    )

    expect(plan.totalContributionNeeded).toBe(
      INITIAL_STATE.settings.targetMonthlyProfit + INITIAL_STATE.settings.monthlyFixedCosts,
    )
    expect(plan.totalProfitPerMonth).toBeGreaterThanOrEqual(plan.totalContributionNeeded)
    expect(plan.totalUnitsPerDay).toBeGreaterThan(0)
    expect(plan.scaleUpPrice15UnitsSavedPerDay).toBeGreaterThan(0)
  })

  it('gera lista de compras arredondando para embalagens fechadas', () => {
    const shopping = calculateShoppingList(
      [{ recipeId: 'rec-brigadeiro', targetUnits: 100 }], // 4 receitas de 25un
      INITIAL_STATE.recipes,
      ingMap,
      INITIAL_STATE.settings,
    )

    // 4 receitas * 1 lata de leite condensado = 4 latas
    const leiteCondItem = shopping.items.find((i) => i.ingredient.id === 'ing-leite-cond')
    expect(leiteCondItem?.packagesToBuy).toBe(4)

    // 4 receitas * 120g granulado = 480g -> 1 pacote de 500g com sobra de 20g
    const granuladoItem = shopping.items.find((i) => i.ingredient.id === 'ing-granulado')
    expect(granuladoItem?.packagesToBuy).toBe(1)
    expect(granuladoItem?.leftoverBase).toBeCloseTo(20, 1)
  })
})
