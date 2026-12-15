import { useState } from 'react'
import { BackupModal } from './components/BackupModal'
import { GoalsView } from './components/GoalsView'
import { HelpChat } from './components/HelpChat'
import { IngredientsView } from './components/IngredientsView'
import { Layout } from './components/Layout'
import { RecipesView } from './components/RecipesView'
import { ShoppingView } from './components/ShoppingView'
import { useStore } from './hooks/useStore'
import type { AppTab, ProductionOrderItem } from './types'

export function App() {
  const store = useStore()
  const [activeTab, setActiveTab] = useState<AppTab>('recipes')
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null)
  const [backupOpen, setBackupOpen] = useState(false)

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
      >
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

        {activeTab === 'ingredients' && (
          <IngredientsView
            ingredients={store.state.ingredients}
            onAdd={store.addIngredient}
            onUpdate={store.updateIngredient}
            onDelete={store.deleteIngredient}
          />
        )}
      </Layout>

      <HelpChat
        context={{
          activeTab,
          recipesCount: store.state.recipes.length,
          ingredientsCount: store.state.ingredients.length,
        }}
        onNavigate={(tab) => {
          setActiveTab(tab)
          if (tab !== 'recipes') setSelectedRecipeId(null)
        }}
        onOpenBackup={() => setBackupOpen(true)}
      />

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
