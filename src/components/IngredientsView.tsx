import { Check, Plus, Search, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { getBaseUnit, getPackageBaseSize } from '../lib/calculations'
import { CATEGORY_LABELS, formatBRL, PACKAGE_UNIT_LABELS } from '../lib/format'
import type { Ingredient, IngredientCategory, PackageUnit } from '../types'

interface IngredientsViewProps {
  ingredients: Ingredient[]
  onAdd: (data: Omit<Ingredient, 'id' | 'updatedAt'>) => void
  onUpdate: (id: string, patch: Partial<Omit<Ingredient, 'id'>>) => void
  onDelete: (id: string) => void
}

const SIZE_PRESETS: Array<{ label: string; size: number; unit: PackageUnit }> = [
  { label: '200g', size: 200, unit: 'g' },
  { label: '395g (lata)', size: 395, unit: 'g' },
  { label: '500g', size: 500, unit: 'g' },
  { label: '1 kg', size: 1, unit: 'kg' },
  { label: '1 L', size: 1, unit: 'l' },
  { label: '12 un', size: 12, unit: 'un' },
]

export function IngredientsView({
  ingredients,
  onAdd,
  onUpdate,
  onDelete,
}: IngredientsViewProps) {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<IngredientCategory | 'all'>('all')
  const [showAddForm, setShowAddForm] = useState(false)
  const [justUpdatedId, setJustUpdatedId] = useState<string | null>(null)

  // New ingredient form state
  const [name, setName] = useState('')
  const [category, setCategory] = useState<IngredientCategory>('laticinios')
  const [packagePrice, setPackagePrice] = useState('')
  const [packageSize, setPackageSize] = useState('395')
  const [packageUnit, setPackageUnit] = useState<PackageUnit>('g')

  const filtered = useMemo(() => {
    return ingredients.filter((ing) => {
      const matchesCat = selectedCategory === 'all' || ing.category === selectedCategory
      const matchesSearch = ing.name.toLowerCase().includes(search.trim().toLowerCase())
      return matchesCat && matchesSearch
    })
  }, [ingredients, selectedCategory, search])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const priceNum = Number(packagePrice.replace(',', '.'))
    const sizeNum = Number(packageSize.replace(',', '.'))
    if (!name.trim() || !Number.isFinite(priceNum) || priceNum <= 0 || !Number.isFinite(sizeNum) || sizeNum <= 0) {
      return
    }
    onAdd({
      name: name.trim(),
      category,
      packagePrice: priceNum,
      packageSize: sizeNum,
      packageUnit,
    })
    setName('')
    setPackagePrice('')
    setShowAddForm(false)
  }

  const handleQuickPriceChange = (id: string, rawValue: string) => {
    const val = Number(rawValue.replace(',', '.'))
    if (!Number.isFinite(val) || val < 0) return
    onUpdate(id, { packagePrice: val })
    setJustUpdatedId(id)
    window.setTimeout(() => {
      setJustUpdatedId((cur) => (cur === id ? null : cur))
    }, 1400)
  }

  const getUnitPriceLabel = (ing: Ingredient) => {
    const base = getBaseUnit(ing.packageUnit)
    const baseSize = getPackageBaseSize(ing)
    if (baseSize <= 0) return ''
    if (base === 'un') {
      return `${formatBRL(ing.packagePrice / baseSize)} / un`
    }
    return `${formatBRL((ing.packagePrice / baseSize) * 100)} / 100${base}`
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold">Ingredientes & Preços</h2>
          <p className="text-sm text-[#6B524C]">
            Mudou o preço no mercado? Altere aqui e todas as suas receitas atualizam na hora.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#D94668] hover:bg-[#B82D52] text-white font-bold text-sm shadow-sm transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Novo Ingrediente
        </button>
      </div>

      {/* Fast Add Form */}
      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="p-5 sm:p-6 rounded-3xl bg-white border-2 border-[#FCE7EE] shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-[#2D1B18]">Cadastrar ingrediente rápido</h3>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-xs font-semibold text-[#8C7068] hover:text-[#2D1B18] cursor-pointer"
            >
              Cancelar
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-[#6B524C] mb-1">
                Nome do ingrediente
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Leite Condensado Moça"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D8CC] bg-[#FFFBF7] text-sm font-medium focus:outline-none focus:border-[#D94668]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#6B524C] mb-1">Categoria</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as IngredientCategory)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D8CC] bg-[#FFFBF7] text-sm font-medium focus:outline-none focus:border-[#D94668]"
              >
                {(Object.keys(CATEGORY_LABELS) as IngredientCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat].emoji} {CATEGORY_LABELS[cat].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#6B524C] mb-1">
                Quanto você pagou na embalagem? (R$)
              </label>
              <input
                type="number"
                required
                min={0.01}
                step={0.01}
                value={packagePrice}
                onChange={(e) => setPackagePrice(e.target.value)}
                placeholder="Ex: 7.50"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D8CC] bg-[#FFFBF7] text-sm font-bold focus:outline-none focus:border-[#D94668]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#6B524C] mb-1">
                Tamanho da embalagem
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  required
                  min={0.1}
                  step="any"
                  value={packageSize}
                  onChange={(e) => setPackageSize(e.target.value)}
                  className="w-1/2 px-3.5 py-2.5 rounded-xl border border-[#E5D8CC] bg-[#FFFBF7] text-sm font-bold focus:outline-none focus:border-[#D94668]"
                />
                <select
                  value={packageUnit}
                  onChange={(e) => setPackageUnit(e.target.value as PackageUnit)}
                  className="w-1/2 px-3 py-2.5 rounded-xl border border-[#E5D8CC] bg-[#FFFBF7] text-sm font-medium focus:outline-none focus:border-[#D94668]"
                >
                  {(Object.keys(PACKAGE_UNIT_LABELS) as PackageUnit[]).map((u) => (
                    <option key={u} value={u}>
                      {PACKAGE_UNIT_LABELS[u]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Quick size chips */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-semibold text-[#8C7068] mr-1">Atalhos:</span>
            {SIZE_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setPackageSize(String(p.size))
                  setPackageUnit(p.unit)
                }}
                className="px-2.5 py-1 rounded-lg bg-[#FAF3EC] hover:bg-[#FCE7EE] text-xs font-semibold text-[#6B524C] hover:text-[#B82D52] transition-colors cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#D94668] hover:bg-[#B82D52] text-white font-bold text-sm cursor-pointer"
            >
              Salvar Ingrediente
            </button>
          </div>
        </form>
      )}

      {/* Search & Category Filter */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#9B827A] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar ingrediente (ex: leite condensado, chocolate...)"
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-[#EFE5DC] text-sm focus:outline-none focus:border-[#D94668]"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
              selectedCategory === 'all'
                ? 'bg-[#2D1B18] text-white'
                : 'bg-white border border-[#EFE5DC] text-[#6B524C]'
            }`}
          >
            Todos ({ingredients.length})
          </button>
          {(Object.keys(CATEGORY_LABELS) as IngredientCategory[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#2D1B18] text-white'
                  : 'bg-white border border-[#EFE5DC] text-[#6B524C]'
              }`}
            >
              {CATEGORY_LABELS[cat].emoji} {CATEGORY_LABELS[cat].label}
            </button>
          ))}
        </div>
      </div>

      {/* Ingredient List with 1-tap inline price update */}
      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="p-8 rounded-3xl bg-white border border-dashed border-[#DFD1C5] text-center text-sm text-[#8C7068]">
            Nenhum ingrediente encontrado.
          </div>
        ) : (
          filtered.map((ing) => {
            const cat = CATEGORY_LABELS[ing.category]
            const isUpdated = justUpdatedId === ing.id
            return (
              <div
                key={ing.id}
                className="p-4 rounded-2xl bg-white border border-[#EFE5DC] flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[#E2CFC0] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#FAF3EC] flex items-center justify-center text-lg shrink-0">
                    {cat.emoji}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-sm text-[#2D1B18] truncate">{ing.name}</h4>
                    <p className="text-xs text-[#8C7068]">
                      Embalagem de{' '}
                      <strong className="text-[#6B524C]">
                        {ing.packageSize} {ing.packageUnit}
                      </strong>{' '}
                      · {getUnitPriceLabel(ing)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#F6EFE9]">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-[#8C7068]">R$</span>
                    <input
                      type="number"
                      min={0}
                      step={0.1}
                      aria-label={`Preço de ${ing.name}`}
                      value={ing.packagePrice}
                      onChange={(e) => handleQuickPriceChange(ing.id, e.target.value)}
                      className={`w-24 px-3 py-1.5 rounded-xl border text-sm font-extrabold text-right transition-colors focus:outline-none ${
                        isUpdated
                          ? 'border-[#15803D] bg-[#DCFCE7]/50 text-[#15803D]'
                          : 'border-[#E5D8CC] bg-[#FFFBF7] text-[#2D1B18] focus:border-[#D94668]'
                      }`}
                    />
                    {isUpdated && (
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#15803D]">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (
                        window.confirm(
                          `Excluir "${ing.name}"? Ele também será removido das receitas que o usam.`,
                        )
                      ) {
                        onDelete(ing.id)
                      }
                    }}
                    className="p-2 rounded-xl text-[#B6A199] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    title="Excluir ingrediente"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
