import {
  ChefHat,
  Download,
  Home,
  Package,
  ShoppingCart,
  Sparkles,
  Target,
} from 'lucide-react'
import type { ReactNode } from 'react'
import type { AppTab } from '../types'

interface LayoutProps {
  activeTab: AppTab
  onTabChange: (tab: AppTab) => void
  shopName: string
  onOpenBackup: () => void
  counts: {
    ingredients: number
    recipes: number
    shoppingItems: number
  }
  children: ReactNode
}

const NAV_ITEMS: Array<{
  id: AppTab
  label: string
  shortLabel: string
  icon: typeof Home
}> = [
  { id: 'home', label: 'Início', shortLabel: 'Início', icon: Home },
  { id: 'ingredients', label: 'Ingredientes', shortLabel: 'Preços', icon: Package },
  { id: 'recipes', label: 'Receitas & Preço', shortLabel: 'Receitas', icon: ChefHat },
  { id: 'goals', label: 'Metas & Escala', shortLabel: 'Metas', icon: Target },
  { id: 'shopping', label: 'Lista de Compras', shortLabel: 'Compras', icon: ShoppingCart },
]

export function Layout({
  activeTab,
  onTabChange,
  shopName,
  onOpenBackup,
  counts,
  children,
}: LayoutProps) {
  return (
    <div className="min-h-screen bg-[#FFFBF7] text-[#2D1B18] flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 lg:w-72 md:flex-col md:fixed md:inset-y-0 bg-white border-r border-[#EFE5DC] z-30">
        <div className="p-6 border-b border-[#F3EBE3]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#D94668] to-[#B82D52] flex items-center justify-center text-white shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-xl font-bold leading-tight text-[#2D1B18] truncate">
                DoceEscala
              </h1>
              <p className="text-xs text-[#6B524C] truncate">{shopName || 'Minha Doceria'}</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            const badge =
              item.id === 'ingredients'
                ? counts.ingredients
                : item.id === 'recipes'
                  ? counts.recipes
                  : item.id === 'shopping' && counts.shoppingItems > 0
                    ? counts.shoppingItems
                    : null

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#FCE7EE] text-[#B82D52] shadow-xs'
                    : 'text-[#6B524C] hover:bg-[#FAF3EC] hover:text-[#2D1B18]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 ${isActive ? 'text-[#D94668]' : 'text-[#8C7068]'}`} />
                  {item.label}
                </span>
                {badge !== null && (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                      isActive ? 'bg-[#D94668] text-white' : 'bg-[#F3EBE3] text-[#6B524C]'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="p-4 border-t border-[#F3EBE3]">
          <button
            type="button"
            onClick={onOpenBackup}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold text-[#6B524C] bg-[#FAF3EC] hover:bg-[#F3E6DA] transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Backup & Configurações
          </button>
          <p className="text-[11px] text-center text-[#9B827A] mt-2">
            Salvo automaticamente neste aparelho
          </p>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden sticky top-0 z-30 bg-[#FFFBF7]/95 backdrop-blur-md border-b border-[#EFE5DC] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#D94668] to-[#B82D52] flex items-center justify-center text-white shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <span className="font-display text-lg font-bold text-[#2D1B18] block leading-none">
              DoceEscala
            </span>
            <span className="text-[11px] text-[#6B524C] truncate block mt-0.5">
              {shopName || 'Minha Doceria'}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenBackup}
          className="px-3 py-1.5 rounded-xl bg-white border border-[#EAE0D7] text-xs font-semibold text-[#6B524C] flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" />
          Backup
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 md:pl-64 lg:pl-72 pb-24 md:pb-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8">{children}</div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#EFE5DC] px-2 py-1.5 shadow-[0_-4px_20px_rgba(45,27,24,0.06)]">
        <div className="grid grid-cols-5 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
                  isActive ? 'text-[#D94668] bg-[#FCE7EE]/70' : 'text-[#8C7068]'
                }`}
              >
                <Icon className="w-5 h-5 mb-0.5" />
                <span className="text-[10px] font-bold leading-tight">{item.shortLabel}</span>
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
