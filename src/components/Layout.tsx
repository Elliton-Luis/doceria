import {
  ChefHat,
  Package,
  Settings,
  ShoppingCart,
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
    <div className="min-h-screen bg-[#FAF8F6] text-[#3F3532] flex flex-col">
      {/* Soft Pastel Header */}
      <header className="sticky top-0 z-30 bg-[#FAF8F6]/95 backdrop-blur-sm border-b border-[#EEEAE5]">
        <div className="max-w-xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-base font-bold tracking-tight text-[#3F3532] block leading-none">
              DoceEscala
            </span>
            {shopName && shopName !== 'Minha Doceria' && (
              <span className="text-[11px] text-[#857A76] truncate block mt-0.5">{shopName}</span>
            )}
          </div>

          {/* Desktop nav */}
          <nav className="hidden sm:flex items-center gap-1 bg-[#F2ECE7] p-1 rounded-2xl">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const isActive = activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#8E4A59]'
                      : 'text-[#857A76] hover:text-[#3F3532]'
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
            className="p-2 rounded-xl text-[#857A76] hover:text-[#3F3532] hover:bg-[#F2ECE7] transition-colors cursor-pointer"
            title="Configurações e Backup"
            aria-label="Configurações e Backup"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-24 sm:pb-12">
        <div key={activeTab} className="max-w-xl mx-auto px-4 py-6 animate-fade-up">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#EEEAE5] px-3 py-1.5">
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
                  isActive ? 'text-[#8E4A59] bg-[#FDF2F4]' : 'text-[#857A76]'
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span className="text-[11px] font-semibold leading-tight">{item.label}</span>
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
