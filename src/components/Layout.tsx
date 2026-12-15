import {
  ChefHat,
  Package,
  Settings,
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
  children: ReactNode
}

const NAV_ITEMS: Array<{
  id: AppTab
  label: string
  icon: typeof ChefHat
}> = [
  { id: 'recipes', label: 'Receitas', icon: ChefHat },
  { id: 'goals', label: 'Meta', icon: Target },
  { id: 'shopping', label: 'Compras', icon: ShoppingCart },
  { id: 'ingredients', label: 'Preços', icon: Package },
]

export function Layout({
  activeTab,
  onTabChange,
  shopName,
  onOpenBackup,
  children,
}: LayoutProps) {
  return (
    <div className="min-h-screen bg-[#FFFBF7] text-[#2D1B18] flex flex-col">
      {/* Clean Top Bar */}
      <header className="sticky top-0 z-30 bg-[#FFFBF7]/95 backdrop-blur-md border-b border-[#EFE5DC]">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#D94668] flex items-center justify-center text-white shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="font-display text-lg font-bold text-[#2D1B18] block leading-none">
                DoceEscala
              </span>
              {shopName && shopName !== 'Minha Doceria' && (
                <span className="text-[11px] text-[#8C7068] truncate block mt-0.5">
                  {shopName}
                </span>
              )}
            </div>
          </div>

          {/* Desktop inline nav */}
          <nav className="hidden sm:flex items-center gap-1 bg-[#F5EDE5] p-1 rounded-2xl">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const isActive = activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#D94668] shadow-2xs'
                      : 'text-[#6B524C] hover:text-[#2D1B18]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              )
            })}
          </nav>

          <button
            type="button"
            onClick={onOpenBackup}
            className="p-2 rounded-xl text-[#8C7068] hover:text-[#2D1B18] hover:bg-[#F5EDE5] transition-colors cursor-pointer"
            title="Configurações e Backup"
            aria-label="Configurações e Backup"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Focused Single-Column Content */}
      <main className="flex-1 pb-24 sm:pb-12">
        <div className="max-w-2xl mx-auto px-4 py-6">{children}</div>
      </main>

      {/* Mobile Bottom Navigation (4 clean tabs) */}
      <nav className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#EFE5DC] px-3 py-1.5 shadow-[0_-4px_20px_rgba(45,27,24,0.05)]">
        <div className="grid grid-cols-4 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
                  isActive ? 'text-[#D94668] bg-[#FCE7EE]/60' : 'text-[#8C7068]'
                }`}
              >
                <Icon className="w-5 h-5 mb-0.5" />
                <span className="text-[11px] font-bold leading-tight">{item.label}</span>
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
