export type PackageUnit = 'g' | 'kg' | 'ml' | 'l' | 'un'

export type RecipeUnit =
  | 'g'
  | 'kg'
  | 'ml'
  | 'l'
  | 'un'
  | 'embalagem'
  | 'colher_sopa'
  | 'xicara'

export type IngredientCategory =
  | 'laticinios'
  | 'chocolates'
  | 'secos'
  | 'frutas'
  | 'embalagens'
  | 'outros'

export interface Ingredient {
  id: string
  name: string
  category: IngredientCategory
  packagePrice: number // R$ pago na embalagem
  packageSize: number // quantidade da embalagem (ex: 395)
  packageUnit: PackageUnit // g, kg, ml, l, un
  updatedAt: string
}

export interface RecipeIngredientItem {
  ingredientId: string
  quantity: number
  unit: RecipeUnit
}

export interface Recipe {
  id: string
  name: string
  emoji: string
  yieldUnits: number // quantas unidades a receita rende (ex: 30 brigadeiros)
  unitLabel: string // ex: "brigadeiro", "pote", "fatia", "brownie"
  items: RecipeIngredientItem[]
  gasEnergyPercent: number // % sobre ingredientes para gás/energia/água (ex: 10)
  packagingCostPerUnit: number // R$ de embalagem por unidade vendida
  prepTimeMinutes: number // tempo aproximado de preparo da receita toda
  includeLabor: boolean // incluir mão de obra no custo
  sellingPrice: number // preço de venda escolhido (Pix/Dinheiro)
  defaultFeePercent: number // taxa padrão do canal principal (0 = Pix, 4 = Cartão, 12/23 = iFood)
  comboSize?: number // tamanho sugerido de caixa/combo (ex: 4 ou 6)
}

export interface BusinessSettings {
  shopName: string
  hourlyRate: number // R$/hora da confeiteira
  monthlyFixedCosts: number // aluguel, MEI, internet, luz fixa
  targetMonthlyProfit: number // meta de lucro líquido mensal
  workDaysPerWeek: number // dias trabalhados por semana (1-7)
}

export interface GoalMixItem {
  recipeId: string
  weightPercent: number // 0 a 100
}

export interface ProductionOrderItem {
  recipeId: string
  targetUnits: number
}

export type AppTab = 'home' | 'ingredients' | 'recipes' | 'goals' | 'shopping'

export interface AppState {
  ingredients: Ingredient[]
  recipes: Recipe[]
  settings: BusinessSettings
  goalMix: GoalMixItem[]
  shoppingPlan: ProductionOrderItem[]
  checkedShoppingIds: string[]
}
