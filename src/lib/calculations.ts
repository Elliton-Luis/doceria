import type {
  BusinessSettings,
  GoalMixItem,
  Ingredient,
  PackageUnit,
  ProductionOrderItem,
  Recipe,
  RecipeIngredientItem,
  RecipeUnit,
} from '../types'

export type BaseUnit = 'g' | 'ml' | 'un'

export function getBaseUnit(unit: PackageUnit): BaseUnit {
  if (unit === 'kg' || unit === 'g') return 'g'
  if (unit === 'l' || unit === 'ml') return 'ml'
  return 'un'
}

export function getPackageBaseSize(ingredient: Ingredient): number {
  if (ingredient.packageUnit === 'kg' || ingredient.packageUnit === 'l') {
    return ingredient.packageSize * 1000
  }
  return ingredient.packageSize
}

export function getCompatibleRecipeUnits(packageUnit: PackageUnit): RecipeUnit[] {
  const base = getBaseUnit(packageUnit)
  if (base === 'g') {
    return ['embalagem', 'g', 'kg', 'colher_sopa', 'xicara']
  }
  if (base === 'ml') {
    return ['embalagem', 'ml', 'l', 'colher_sopa', 'xicara']
  }
  return ['un', 'embalagem']
}

export function convertRecipeQuantityToBase(
  quantity: number,
  unit: RecipeUnit,
  ingredient: Ingredient,
): number {
  if (!Number.isFinite(quantity) || quantity <= 0) return 0
  const packageBase = getPackageBaseSize(ingredient)

  switch (unit) {
    case 'embalagem':
      return quantity * packageBase
    case 'kg':
    case 'l':
      return quantity * 1000
    case 'colher_sopa':
      // Padrão culinário aproximado: 15g ou 15ml
      return quantity * 15
    case 'xicara':
      // Padrão aproximado de xícara de chá: 200g ou 200ml
      return quantity * 200
    case 'g':
    case 'ml':
    case 'un':
    default:
      return quantity
  }
}

export function calculateIngredientItemCost(
  item: RecipeIngredientItem,
  ingredient: Ingredient | undefined,
): number {
  if (!ingredient) return 0
  const packageBase = getPackageBaseSize(ingredient)
  if (packageBase <= 0) return 0
  const usedBase = convertRecipeQuantityToBase(item.quantity, item.unit, ingredient)
  return (usedBase / packageBase) * ingredient.packagePrice
}

export interface RecipeMetrics {
  ingredientsCost: number
  gasEnergyCost: number
  packagingCostTotal: number
  laborCostTotal: number
  directCostTotal: number // sem mão de obra
  totalCost: number // respeitando recipe.includeLabor
  unitCost: number
  feeAmountPerUnit: number
  netProfitPerUnit: number
  profitMarginPercent: number // lucro líquido / preço de venda
  markupPercent: number // (preço - custo) / custo
  totalRecipeProfit: number
  suggestedPriceSafe: number // margem líquida ~45% (markup ~100%)
  suggestedPricePremium: number // margem líquida ~60%
  ifoodPriceSameProfit: number // preço no iFood (23%) para manter o mesmo lucro R$
  cardPriceSameProfit: number // preço no Cartão (4%) para manter o mesmo lucro R$
  health: 'loss' | 'tight' | 'healthy' | 'great'
}

export function calculatePriceForSameProfit(
  unitCost: number,
  targetProfitReais: number,
  feePercent: number,
): number {
  const denom = 1 - feePercent / 100
  if (denom <= 0.05) return unitCost + targetProfitReais
  return (unitCost + Math.max(0, targetProfitReais)) / denom
}

export function calculatePriceForTargetMargin(
  unitCost: number,
  targetMarginPercent: number,
  feePercent: number,
): number {
  const denom = 1 - targetMarginPercent / 100 - feePercent / 100
  if (denom <= 0.05) return unitCost * 3
  return unitCost / denom
}

export function calculateRecipeMetrics(
  recipe: Recipe,
  ingredientsMap: Map<string, Ingredient>,
  settings: BusinessSettings,
): RecipeMetrics {
  const ingredientsCost = recipe.items.reduce((sum, item) => {
    return sum + calculateIngredientItemCost(item, ingredientsMap.get(item.ingredientId))
  }, 0)

  const gasEnergyCost = ingredientsCost * (Math.max(0, recipe.gasEnergyPercent) / 100)
  const yieldUnits = Math.max(1, recipe.yieldUnits)
  const packagingCostTotal = Math.max(0, recipe.packagingCostPerUnit) * yieldUnits
  const laborCostTotal = (Math.max(0, recipe.prepTimeMinutes) / 60) * Math.max(0, settings.hourlyRate)

  const directCostTotal = ingredientsCost + gasEnergyCost + packagingCostTotal
  const totalCost = directCostTotal + (recipe.includeLabor ? laborCostTotal : 0)
  const unitCost = totalCost / yieldUnits

  const feePercent = Math.max(0, Math.min(80, recipe.defaultFeePercent))
  const feeAmountPerUnit = recipe.sellingPrice * (feePercent / 100)
  const netProfitPerUnit = recipe.sellingPrice - feeAmountPerUnit - unitCost
  const profitMarginPercent =
    recipe.sellingPrice > 0 ? (netProfitPerUnit / recipe.sellingPrice) * 100 : 0
  const markupPercent = unitCost > 0 ? ((recipe.sellingPrice - unitCost) / unitCost) * 100 : 0
  const totalRecipeProfit = netProfitPerUnit * yieldUnits

  const suggestedPriceSafe = calculatePriceForTargetMargin(unitCost, 45, feePercent)
  const suggestedPricePremium = calculatePriceForTargetMargin(unitCost, 60, feePercent)

  const baseProfit = Math.max(netProfitPerUnit, unitCost * 0.8)
  const ifoodPriceSameProfit = calculatePriceForSameProfit(unitCost, baseProfit, 23)
  const cardPriceSameProfit = calculatePriceForSameProfit(unitCost, baseProfit, 4)

  let health: RecipeMetrics['health'] = 'healthy'
  if (netProfitPerUnit <= 0) health = 'loss'
  else if (profitMarginPercent < 25) health = 'tight'
  else if (profitMarginPercent >= 45) health = 'great'

  return {
    ingredientsCost,
    gasEnergyCost,
    packagingCostTotal,
    laborCostTotal,
    directCostTotal,
    totalCost,
    unitCost,
    feeAmountPerUnit,
    netProfitPerUnit,
    profitMarginPercent,
    markupPercent,
    totalRecipeProfit,
    suggestedPriceSafe,
    suggestedPricePremium,
    ifoodPriceSameProfit,
    cardPriceSameProfit,
    health,
  }
}

export interface GoalRecipeBreakdown {
  recipe: Recipe
  metrics: RecipeMetrics
  weightPercent: number
  unprofitable: boolean
  unitsPerMonth: number
  unitsPerWeek: number
  unitsPerDay: number
  batchesPerMonth: number
  batchesPerWeek: number
  revenuePerMonth: number
  ingredientsCostPerMonth: number
  profitPerMonth: number
  prepHoursPerWeek: number
  combosPerDay: number | null
}

export interface GoalPlan {
  totalContributionNeeded: number
  totalUnitsPerMonth: number
  totalUnitsPerWeek: number
  totalUnitsPerDay: number
  totalRevenuePerMonth: number
  totalIngredientsCostPerMonth: number
  totalProfitPerMonth: number
  totalPrepHoursPerWeek: number
  workDaysPerMonth: number
  breakdown: GoalRecipeBreakdown[]
  scaleUpPrice15UnitsSavedPerDay: number
  hasUnprofitable: boolean
}

export function calculateGoalPlan(
  recipes: Recipe[],
  ingredientsMap: Map<string, Ingredient>,
  settings: BusinessSettings,
  goalMix: GoalMixItem[],
): GoalPlan {
  const workDaysPerWeek = Math.max(1, Math.min(7, settings.workDaysPerWeek))
  const workDaysPerMonth = workDaysPerWeek * 4 // 4 semanas comerciais = conta intuitiva
  const totalContributionNeeded =
    Math.max(0, settings.targetMonthlyProfit) + Math.max(0, settings.monthlyFixedCosts)

  const activeMix = goalMix.filter(
    (m) => m.weightPercent > 0 && recipes.some((r) => r.id === m.recipeId),
  )
  const totalWeight = activeMix.reduce((s, m) => s + m.weightPercent, 0)

  const breakdown: GoalRecipeBreakdown[] = activeMix.map((mixItem) => {
    const recipe = recipes.find((r) => r.id === mixItem.recipeId)!
    const metrics = calculateRecipeMetrics(recipe, ingredientsMap, settings)
    const normalizedWeight = totalWeight > 0 ? (mixItem.weightPercent / totalWeight) * 100 : 0
    const targetContribution = totalContributionNeeded * (normalizedWeight / 100)

    if (metrics.netProfitPerUnit <= 0) {
      return {
        recipe,
        metrics,
        weightPercent: normalizedWeight,
        unprofitable: true,
        unitsPerMonth: 0,
        unitsPerWeek: 0,
        unitsPerDay: 0,
        batchesPerMonth: 0,
        batchesPerWeek: 0,
        revenuePerMonth: 0,
        ingredientsCostPerMonth: 0,
        profitPerMonth: 0,
        prepHoursPerWeek: 0,
        combosPerDay: null,
      }
    }

    const unitsPerMonth = Math.ceil(targetContribution / metrics.netProfitPerUnit)
    const unitsPerWeek = Math.ceil(unitsPerMonth / 4)
    const unitsPerDay = Math.ceil(unitsPerMonth / workDaysPerMonth)
    const yieldUnits = Math.max(1, recipe.yieldUnits)
    const batchesPerMonth = Math.ceil(unitsPerMonth / yieldUnits)
    const batchesPerWeek = Math.ceil(unitsPerWeek / yieldUnits)
    const revenuePerMonth = unitsPerMonth * recipe.sellingPrice
    const ingredientsCostPerMonth = (unitsPerMonth / yieldUnits) * metrics.ingredientsCost
    const profitPerMonth = unitsPerMonth * metrics.netProfitPerUnit
    const prepHoursPerWeek = ((unitsPerWeek / yieldUnits) * recipe.prepTimeMinutes) / 60
    const combosPerDay =
      recipe.comboSize && recipe.comboSize > 1 ? Math.ceil(unitsPerDay / recipe.comboSize) : null

    return {
      recipe,
      metrics,
      weightPercent: normalizedWeight,
      unprofitable: false,
      unitsPerMonth,
      unitsPerWeek,
      unitsPerDay,
      batchesPerMonth,
      batchesPerWeek,
      revenuePerMonth,
      ingredientsCostPerMonth,
      profitPerMonth,
      prepHoursPerWeek,
      combosPerDay,
    }
  })

  const totalUnitsPerMonth = breakdown.reduce((s, b) => s + b.unitsPerMonth, 0)
  const totalUnitsPerWeek = breakdown.reduce((s, b) => s + b.unitsPerWeek, 0)
  const totalUnitsPerDay = breakdown.reduce((s, b) => s + b.unitsPerDay, 0)
  const totalRevenuePerMonth = breakdown.reduce((s, b) => s + b.revenuePerMonth, 0)
  const totalIngredientsCostPerMonth = breakdown.reduce((s, b) => s + b.ingredientsCostPerMonth, 0)
  const totalProfitPerMonth = breakdown.reduce((s, b) => s + b.profitPerMonth, 0)
  const totalPrepHoursPerWeek = breakdown.reduce((s, b) => s + b.prepHoursPerWeek, 0)
  const hasUnprofitable = breakdown.some((b) => b.unprofitable)

  // Cenário de escala: e se aumentar o preço em +15%?
  const unitsPerDayWithPlus15 = breakdown.reduce((sum, b) => {
    if (b.unprofitable) return sum
    const boostedPrice = b.recipe.sellingPrice * 1.15
    const fee = boostedPrice * (b.recipe.defaultFeePercent / 100)
    const boostedProfit = boostedPrice - fee - b.metrics.unitCost
    if (boostedProfit <= 0) return sum + b.unitsPerDay
    const targetContribution = totalContributionNeeded * (b.weightPercent / 100)
    const boostedMonth = Math.ceil(targetContribution / boostedProfit)
    return sum + Math.ceil(boostedMonth / workDaysPerMonth)
  }, 0)

  const scaleUpPrice15UnitsSavedPerDay = Math.max(0, totalUnitsPerDay - unitsPerDayWithPlus15)

  return {
    totalContributionNeeded,
    totalUnitsPerMonth,
    totalUnitsPerWeek,
    totalUnitsPerDay,
    totalRevenuePerMonth,
    totalIngredientsCostPerMonth,
    totalProfitPerMonth,
    totalPrepHoursPerWeek,
    workDaysPerMonth,
    breakdown,
    scaleUpPrice15UnitsSavedPerDay,
    hasUnprofitable,
  }
}

export interface ShoppingListItem {
  ingredient: Ingredient
  baseUnit: BaseUnit
  totalBaseNeeded: number
  packagesToBuy: number
  estimatedMarketCost: number // custo comprando embalagens fechadas
  exactConsumedCost: number // custo exato usado na produção
  leftoverBase: number
}

export interface ShoppingListSummary {
  items: ShoppingListItem[]
  totalMarketCost: number
  totalConsumedCost: number
  totalPackagingCost: number
  estimatedRevenue: number
  estimatedProfit: number
}

export function calculateShoppingList(
  orders: ProductionOrderItem[],
  recipes: Recipe[],
  ingredientsMap: Map<string, Ingredient>,
  settings: BusinessSettings,
): ShoppingListSummary {
  const neededByIngredient = new Map<string, number>()
  let totalPackagingCost = 0
  let estimatedRevenue = 0
  let estimatedProfit = 0

  for (const order of orders) {
    if (order.targetUnits <= 0) continue
    const recipe = recipes.find((r) => r.id === order.recipeId)
    if (!recipe) continue

    const multiplier = order.targetUnits / Math.max(1, recipe.yieldUnits)
    const metrics = calculateRecipeMetrics(recipe, ingredientsMap, settings)

    totalPackagingCost += recipe.packagingCostPerUnit * order.targetUnits
    estimatedRevenue += recipe.sellingPrice * order.targetUnits
    estimatedProfit += metrics.netProfitPerUnit * order.targetUnits

    for (const item of recipe.items) {
      const ing = ingredientsMap.get(item.ingredientId)
      if (!ing) continue
      const baseNeeded = convertRecipeQuantityToBase(item.quantity, item.unit, ing) * multiplier
      neededByIngredient.set(
        ing.id,
        (neededByIngredient.get(ing.id) ?? 0) + baseNeeded,
      )
    }
  }

  const items: ShoppingListItem[] = []
  for (const [ingredientId, totalBaseNeeded] of neededByIngredient.entries()) {
    const ingredient = ingredientsMap.get(ingredientId)
    if (!ingredient || totalBaseNeeded <= 0) continue
    const packageBase = Math.max(1, getPackageBaseSize(ingredient))
    const packagesToBuy = Math.ceil(totalBaseNeeded / packageBase)
    const estimatedMarketCost = packagesToBuy * ingredient.packagePrice
    const exactConsumedCost = (totalBaseNeeded / packageBase) * ingredient.packagePrice
    const leftoverBase = Math.max(0, packagesToBuy * packageBase - totalBaseNeeded)

    items.push({
      ingredient,
      baseUnit: getBaseUnit(ingredient.packageUnit),
      totalBaseNeeded,
      packagesToBuy,
      estimatedMarketCost,
      exactConsumedCost,
      leftoverBase,
    })
  }

  items.sort((a, b) => b.estimatedMarketCost - a.estimatedMarketCost)

  return {
    items,
    totalMarketCost: items.reduce((s, i) => s + i.estimatedMarketCost, 0),
    totalConsumedCost: items.reduce((s, i) => s + i.exactConsumedCost, 0),
    totalPackagingCost,
    estimatedRevenue,
    estimatedProfit,
  }
}
