import { useState } from 'react'
import { BackupModal } from './components/BackupModal'
import { GoalsView } from './components/GoalsView'
import { HomeView } from './components/HomeView'
import { IngredientsView } from './components/IngredientsView'
import { Layout } from './components/Layout'
import { RecipesView } from './components/RecipesView'
import { ShoppingView } from './components/ShoppingView'
import { useStore } from './hooks/useStore'
import { calculateShoppingList } from './lib/calculations'
import type { AppTab, ProductionOrderItem } from './types'

export function App() {
  const store = useStore()
  const [activeTab, setActiveTab] = useState<AppTab>('home')
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null)
  const [backupOpen, setBackupOpen] = useState(false)

  const shoppingSummary = calculateShoppingList(
    store.state.shoppingPlan,
    store.state.recipes,
    store.ingredientsMap,
    store.state.settings,
  )

  const handleOpenRecipe = (recipeId: string) => {
    setSelectedRecipeId(recipeId)
    setActiveTab('recipes')
  }

  const handleSendRecipeToShopping = (recipeId: string, units: number) => {
    store.setShoppingPlan([{ recipeId, targetUnits: units }])
    setActiveTab('shopping')
  }

  const handleApplyGoalToShopping = (plan: ProductionOrderItem[]) => {
    store.setShoppingPlan(plan)
    setActiveTab('shopping')
  }

  return (
    <>
      <Layout
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab)
          if (tab !== 'recipes') setSelectedRecipeId(null)
        }}
        shopName={store.state.settings.shopName}
        onOpenBackup={() => setBackupOpen(true)}
        counts={{
          ingredients: store.state.ingredients.length,
          recipes: store.state.recipes.length,
          shoppingItems: shoppingSummary.items.length,
        }}
      >
        {activeTab === 'home' && (
          <HomeView
            state={store.state}
            ingredientsMap={store.ingredientsMap}
            onNavigate={setActiveTab}
            onOpenRecipe={handleOpenRecipe}
          />
        )}

        {activeTab === 'ingredients' && (
          <IngredientsView
            ingredients={store.state.ingredients}
            onAdd={store.addIngredient}
            onUpdate={store.updateIngredient}
            onDelete={store.deleteIngredient}
          />
        )}

        {activeTab === 'recipes' && (
          <RecipesView
            recipes={store.state.recipes}
            ingredients={store.state.ingredients}
            ingredientsMap={store.ingredientsMap}
            settings={store.state.settings}
            selectedRecipeId={selectedRecipeId}
            onSelectRecipe={setSelectedRecipeId}
            onAddRecipe={store.addRecipe}
            onUpdateRecipe={store.updateRecipe}
            onDuplicateRecipe={store.duplicateRecipe}
            onDeleteRecipe={store.deleteRecipe}
            onSendToShopping={handleSendRecipeToShopping}
          />
        )}

        {activeTab === 'goals' && (
          <GoalsView
            recipes={store.state.recipes}
            ingredientsMap={store.ingredientsMap}
            settings={store.state.settings}
            goalMix={store.state.goalMix}
            onUpdateSettings={store.updateSettings}
            onSetGoalMix={store.setGoalMix}
            onApplyToShopping={handleApplyGoalToShopping}
          />
        )}

        {activeTab === 'shopping' && (
          <ShoppingView
            recipes={store.state.recipes}
            ingredientsMap={store.ingredientsMap}
            settings={store.state.settings}
            shoppingPlan={store.state.shoppingPlan}
            checkedIds={store.state.checkedShoppingIds}
            onSetShoppingPlan={store.setShoppingPlan}
            onToggleChecked={store.toggleShoppingChecked}
          />
        )}
      </Layout>

      <BackupModal
        isOpen={backupOpen}
        onClose={() => setBackupOpen(false)}
        state={store.state}
        onUpdateSettings={store.updateSettings}
        onImportJson={store.importStateJson}
        onResetDemo={store.resetDemoData}
      />
    </>
  )
}

export default App
