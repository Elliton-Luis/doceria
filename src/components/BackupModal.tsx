import { Download, RotateCcw, Upload, X } from 'lucide-react'
import { useRef, useState } from 'react'
import type { AppState, BusinessSettings } from '../types'

interface BackupModalProps {
  isOpen: boolean
  onClose: () => void
  state: AppState
  onUpdateSettings: (patch: Partial<BusinessSettings>) => void
  onImportJson: (json: string) => boolean
  onResetDemo: () => void
}

export function BackupModal({
  isOpen,
  onClose,
  state,
  onUpdateSettings,
  onImportJson,
  onResetDemo,
}: BackupModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  if (!isOpen) return null

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `doceescala-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setFeedback('Backup baixado com sucesso!')
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const ok = onImportJson(String(reader.result ?? ''))
      setFeedback(
        ok ? 'Dados restaurados com sucesso!' : 'Arquivo inválido. Selecione um backup do DoceEscala.',
      )
    }
    reader.readAsText(file)
  }

  const handleReset = () => {
    if (window.confirm('Restaurar os dados de exemplo? Seus dados atuais serão substituídos.')) {
      onResetDemo()
      setFeedback('Dados de exemplo restaurados!')
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#2D1B18]/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-md border border-[#EFE5DC] shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#F3EBE3]">
          <h3 className="font-display text-lg font-bold">Configurações & Backup</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#6B524C] hover:bg-[#FAF3EC] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-[#6B524C] mb-1.5">
              Nome da sua doceria
            </label>
            <input
              type="text"
              value={state.settings.shopName}
              onChange={(e) => onUpdateSettings({ shopName: e.target.value })}
              placeholder="Ex: Doces da Maria"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D8CC] bg-[#FFFBF7] text-sm font-medium focus:outline-none focus:border-[#D94668]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-[#6B524C] mb-1.5">
              Valor da sua hora de trabalho (R$/hora)
            </label>
            <input
              type="number"
              min={0}
              step={1}
              value={state.settings.hourlyRate}
              onChange={(e) => onUpdateSettings({ hourlyRate: Number(e.target.value) || 0 })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5D8CC] bg-[#FFFBF7] text-sm font-semibold focus:outline-none focus:border-[#D94668]"
            />
            <p className="text-xs text-[#8C7068] mt-1">
              Usado quando você ativa "Incluir minha mão de obra" na receita.
            </p>
          </div>

          <div className="pt-2 border-t border-[#F3EBE3] space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wide text-[#6B524C]">
              Seus dados (salvos no navegador)
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleExport}
                className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#FCE7EE] text-[#B82D52] font-bold text-xs hover:bg-[#FAD6E3] cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Salvar Backup
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#FAF3EC] text-[#2D1B18] font-bold text-xs hover:bg-[#F1E4D8] cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                Restaurar
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-[#EFE5DC] text-[#8C7068] hover:text-[#B82D52] text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restaurar exemplos iniciais
            </button>
          </div>

          {feedback && (
            <div className="p-3 rounded-xl bg-[#DCFCE7] text-[#15803D] text-xs font-semibold text-center">
              {feedback}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
