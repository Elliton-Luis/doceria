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
    setFeedback('Backup baixado!')
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const ok = onImportJson(String(reader.result ?? ''))
      setFeedback(ok ? 'Dados restaurados!' : 'Arquivo inválido.')
    }
    reader.readAsText(file)
  }

  const handleReset = () => {
    if (window.confirm('Restaurar os dados de exemplo? Seus dados atuais serão substituídos.')) {
      onResetDemo()
      setFeedback('Exemplos restaurados!')
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#3F3532]/25 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-3xl w-full max-w-sm border border-[#EEEAE5] overflow-hidden animate-scale-in">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#F4F0EC]">
          <h3 className="text-base font-bold text-[#3F3532]">Configurações</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#857A76] hover:bg-[#F6F2EE] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#857A76] mb-1">
              Nome da doceria
            </label>
            <input
              type="text"
              value={state.settings.shopName}
              onChange={(e) => onUpdateSettings({ shopName: e.target.value })}
              placeholder="Ex: Doces da Maria"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9E3DD] bg-[#FAF8F6] text-sm focus:outline-none focus:border-[#D47A8E]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#857A76] mb-1">
              Valor da sua hora (R$/h)
            </label>
            <input
              type="number"
              min={0}
              step={1}
              value={state.settings.hourlyRate}
              onChange={(e) => onUpdateSettings({ hourlyRate: Number(e.target.value) || 0 })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9E3DD] bg-[#FAF8F6] text-sm font-semibold focus:outline-none focus:border-[#D47A8E]"
            />
          </div>

          <div className="pt-3 border-t border-[#F4F0EC] space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#FDF2F4] text-[#8E4A59] font-semibold text-xs hover:bg-[#F9E4E8] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Salvar Backup
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#F6F2EE] text-[#3F3532] font-semibold text-xs hover:bg-[#EDE7E1] cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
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
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-[#857A76] hover:text-[#8E4A59] text-xs font-medium cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restaurar exemplos iniciais
            </button>
          </div>

          {feedback && (
            <div className="p-2.5 rounded-xl bg-[#EBF5EE] text-[#4F7D5E] text-xs font-semibold text-center">
              {feedback}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
