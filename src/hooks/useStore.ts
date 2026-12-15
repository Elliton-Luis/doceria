import { useEffect, useMemo, useState } from 'react'
import { INITIAL_STATE } from '../data/seed'
import type {
  AppState,
  BusinessSettings,
  GoalMixItem,
  Ingredient,
  ProductionOrderItem,
  Recipe,
} from '../types'

const STORAGE_KEY = 'doceescala_state_v1'

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return INITIAL_STATE
    const parsed = JSON.parse(raw) as Partial<AppState>
    return {
      ingredients: Array.isArray(parsed.ingredients)
        ? parsed.ingredients
        : INITIAL_STATE.ingredients,
      recipes: Array.isArray(parsed.recipes) ? parsed.recipes : INITIAL_STATE.recipes,
      settings: { ...INITIAL_STATE.settings, ...(parsed.settings ?? {}) },
      goalMix: Array.isArray(parsed.goalMix) ? parsed.goalMix : INITIAL_STATE.goalMix,
      shoppingPlan: Array.isArray(parsed.shoppingPlan)
        ? parsed.shoppingPlan
        : INITIAL_STATE.shoppingPlan,
      checkedShoppingIds: Array.isArray(parsed.checkedShoppingIds)
        ? parsed.checkedShoppingIds
        : [],
    }
  } catch {
    return INITIAL_STATE
  }
}

export function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

export function useStore() {
  const [state, setState] = useState<AppState>(loadState)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // ignore storage quota errors
    }
  }, [state])

  const ingredientsMap = useMemo(() => {
    const map = new Map<string, Ingredient>()
    for (const ing of state.ingredients) {
      map.set(ing.id, ing)
    }
    return map
  }, [state.ingredients])

  const addIngredient = (data: Omit<Ingredient, 'id' | 'updatedAt'>) => {
    const item: Ingredient = {
      ...data,
      id: createId('ing'),
      updatedAt: new Date().toISOString(),
    }
    setState((prev) => ({
      ...prev,
      ingredients: [item, ...prev.ingredients],
    }))
    return item
  }

  const updateIngredient = (id: string, patch: Partial<Omit<Ingredient, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      ingredients: prev.ingredients.map((ing) =>
        ing.id === id ? { ...ing, ...patch, updatedAt: new Date().toISOString() } : ing,
      ),
    }))
  }

  const deleteIngredient = (id: string) => {
    setState((prev) => ({
      ...prev,
      ingredients: prev.ingredients.filter((ing) => ing.id !== id),
      recipes: prev.recipes.map((rec) => ({
        ...rec,
        items: rec.items.filter((i) => i.ingredientId !== id),
      })),
    }))
  }

  const addRecipe = (data: Omit<Recipe, 'id'>) => {
    const rec: Recipe = { ...data, id: createId('rec') }
    setState((prev) => {
      const hasMix = prev.goalMix.some((m) => m.weightPercent > 0)
      return {
        ...prev,
        recipes: [rec, ...prev.recipes],
        goalMix: hasMix
          ? [...prev.goalMix, { recipeId: rec.id, weightPercent: 0 }]
          : [{ recipeId: rec.id, weightPercent: 100 }],
      }
    })
    return rec
  }

  const updateRecipe = (id: string, patch: Partial<Omit<Recipe, 'id'>>) => {
    setState((prev) => ({
      ...prev,
      recipes: prev.recipes.map((rec) => (rec.id === id ? { ...rec, ...patch } : rec)),
    }))
  }

  const duplicateRecipe = (id: string) => {
    const original = state.recipes.find((r) => r.id === id)
    if (!original) return
    const copy: Recipe = {
      ...original,
      id: createId('rec'),
      name: `${original.name} (Cópia)`,
      items: original.items.map((i) => ({ ...i })),
    }
    setState((prev) => ({
      ...prev,
      recipes: [copy, ...prev.recipes],
    }))
    return copy
  }

  const deleteRecipe = (id: string) => {
    setState((prev) => ({
      ...prev,
      recipes: prev.recipes.filter((r) => r.id !== id),
      goalMix: prev.goalMix.filter((m) => m.recipeId !== id),
      shoppingPlan: prev.shoppingPlan.filter((s) => s.recipeId !== id),
    }))
  }

  const updateSettings = (patch: Partial<BusinessSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }))
  }

  const setGoalMix = (mix: GoalMixItem[]) => {
    setState((prev) => ({ ...prev, goalMix: mix }))
  }

  const setShoppingPlan = (plan: ProductionOrderItem[]) => {
    setState((prev) => ({
      ...prev,
      shoppingPlan: plan,
      checkedShoppingIds: [],
    }))
  }

  const toggleShoppingChecked = (ingredientId: string) => {
    setState((prev) => {
      const exists = prev.checkedShoppingIds.includes(ingredientId)
      return {
        ...prev,
        checkedShoppingIds: exists
          ? prev.checkedShoppingIds.filter((id) => id !== ingredientId)
          : [...prev.checkedShoppingIds, ingredientId],
      }
    })
  }

  const resetDemoData = () => {
    setState(INITIAL_STATE)
  }

  const importStateJson = (json: string): boolean => {
    try {
      const parsed = JSON.parse(json) as Partial<AppState>
      if (!Array.isArray(parsed.ingredients) || !Array.isArray(parsed.recipes)) {
        return false
      }
      setState({
        ingredients: parsed.ingredients,
        recipes: parsed.recipes,
        settings: { ...INITIAL_STATE.settings, ...(parsed.settings ?? {}) },
        goalMix: Array.isArray(parsed.goalMix) ? parsed.goalMix : [],
        shoppingPlan: Array.isArray(parsed.shoppingPlan) ? parsed.shoppingPlan : [],
        checkedShoppingIds: [],
      })
      return true
    } catch {
      return false
    }
  }

  return {
    state,
    ingredientsMap,
    addIngredient,
    updateIngredient,
    deleteIngredient,
    addRecipe,
    updateRecipe,
    duplicateRecipe,
    deleteRecipe,
    updateSettings,
    setGoalMix,
    setShoppingPlan,
    toggleShoppingChecked,
    resetDemoData,
    importStateJson,
  }
}
