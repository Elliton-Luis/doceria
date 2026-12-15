import { Check, Plus, Search, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PACKAGE_UNIT_LABELS } from '../lib/format'
import type { Ingredient, PackageUnit } from '../types'

interface IngredientsViewProps {
  ingredients: Ingredient[]
  onAdd: (data: Omit<Ingredient, 'id' | 'updatedAt'>) => void
  onUpdate: (id: string, patch: Partial<Omit<Ingredient, 'id'>>) => void
  onDelete: (id: string) => void
}

export function IngredientsView({
  ingredients,
  onAdd,
  onUpdate,
  onDelete,
}: IngredientsViewProps) {
  const [search, setSearch] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [justUpdatedId, setJustUpdatedId] = useState<string | null>(null)

  const [name, setName] = useState('')
  const [packagePrice, setPackagePrice] = useState('')
  const [packageSize, setPackageSize] = useState('395')
  const [packageUnit, setPackageUnit] = useState<PackageUnit>('g')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return ingredients
    return ingredients.filter((ing) => ing.name.toLowerCase().includes(q))
  }, [ingredients, search])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const priceNum = Number(packagePrice.replace(',', '.'))
    const sizeNum = Number(packageSize.replace(',', '.'))
    if (
      !name.trim() ||
      !Number.isFinite(priceNum) ||
      priceNum <= 0 ||
      !Number.isFinite(sizeNum) ||
      sizeNum <= 0
    ) {
      return
    }
    onAdd({
      name: name.trim(),
      category: 'outros',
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
    }, 1200)
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold">Preços do Mercado</h2>
          <p className="text-xs text-[#8C7068]">
            Altere o preço pago e todas as receitas atualizam sozinhas.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#D94668] hover:bg-[#B82D52] text-white font-bold text-xs cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Novo
        </button>
      </div>

      {/* Minimal 3-field Add Form */}
      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="p-4 rounded-3xl bg-white border-2 border-[#FCE7EE] space-y-3"
        >
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nome do ingrediente (ex: Leite Condensado)"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D8CC] bg-[#FFFBF7] text-sm font-medium focus:outline-none focus:border-[#D94668]"
          />

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold text-[#8C7068] mb-1">
                Preço pago (R$)
              </label>
              <input
                type="number"
                required
                min={0.01}
                step={0.01}
                value={packagePrice}
                onChange={(e) => setPackagePrice(e.target.value)}
                placeholder="6,90"
                className="w-full px-3 py-2 rounded-xl border border-[#E5D8CC] bg-[#FFFBF7] text-sm font-bold focus:outline-none focus:border-[#D94668]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#8C7068] mb-1">
                Embalagem
              </label>
              <div className="flex gap-1.5">
                <input
                  type="number"
                  required
                  min={0.1}
                  step="any"
                  value={packageSize}
                  onChange={(e) => setPackageSize(e.target.value)}
                  className="w-1/2 px-2.5 py-2 rounded-xl border border-[#E5D8CC] bg-[#FFFBF7] text-sm font-bold"
                />
                <select
                  value={packageUnit}
                  onChange={(e) => setPackageUnit(e.target.value as PackageUnit)}
                  className="w-1/2 px-2 py-2 rounded-xl border border-[#E5D8CC] bg-[#FFFBF7] text-xs font-semibold"
                >
                  {(Object.keys(PACKAGE_UNIT_LABELS) as PackageUnit[]).map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-[#8C7068] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#D94668] text-white text-xs font-bold cursor-pointer"
            >
              Salvar
            </button>
          </div>
        </form>
      )}

      {/* Search (only if helpful) */}
      {ingredients.length > 6 && (
        <div className="relative">
          <Search className="w-4 h-4 text-[#9B827A] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar ingrediente..."
            className="w-full pl-9 pr-4 py-2 rounded-2xl bg-white border border-[#EFE5DC] text-xs focus:outline-none focus:border-[#D94668]"
          />
        </div>
      )}

      {/* Clean List */}
      <div className="rounded-3xl bg-white border border-[#EFE5DC] divide-y divide-[#F6EFE9] overflow-hidden">
        {filtered.map((ing) => {
          const isUpdated = justUpdatedId === ing.id
          return (
            <div
              key={ing.id}
              className="px-4 py-3 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="font-semibold text-sm text-[#2D1B18] truncate">{ing.name}</p>
                <p className="text-[11px] text-[#8C7068]">
                  {ing.packageSize} {ing.packageUnit}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-xs font-bold text-[#8C7068]">R$</span>
                <input
                  type="number"
                  min={0}
                  step={0.1}
                  aria-label={`Preço de ${ing.name}`}
                  value={ing.packagePrice}
                  onChange={(e) => handleQuickPriceChange(ing.id, e.target.value)}
                  className={`w-20 px-2.5 py-1.5 rounded-xl border text-sm font-extrabold text-right focus:outline-none ${
                    isUpdated
                      ? 'border-[#15803D] bg-[#DCFCE7]/50 text-[#15803D]'
                      : 'border-[#E5D8CC] bg-[#FFFBF7] text-[#2D1B18] focus:border-[#D94668]'
                  }`}
                />
                {isUpdated ? (
                  <Check className="w-4 h-4 text-[#15803D]" />
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Excluir "${ing.name}"?`)) onDelete(ing.id)
                    }}
                    className="p-1 text-[#D0BEB6] hover:text-red-600 cursor-pointer"
                    aria-label="Excluir ingrediente"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
