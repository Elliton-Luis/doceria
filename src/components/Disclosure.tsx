import { ChevronDown } from 'lucide-react'
import { type ReactNode, useState } from 'react'

interface DisclosureProps {
  title: string
  summary?: string
  defaultOpen?: boolean
  children: ReactNode
}

export function Disclosure({ title, summary, defaultOpen = false, children }: DisclosureProps) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className="rounded-2xl bg-white border border-[#EFE5DC] overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#FAF6F2] transition-colors cursor-pointer"
      >
        <span className="font-bold text-sm text-[#2D1B18]">{title}</span>
        <span className="flex items-center gap-2 shrink-0">
          {summary && <span className="text-xs font-semibold text-[#8C7068]">{summary}</span>}
          <ChevronDown
            className={`w-4 h-4 text-[#8C7068] transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </span>
      </button>
      {open && <div className="px-4 pb-4 pt-2 border-t border-[#F6EFE9] space-y-3">{children}</div>}
    </div>
  )
}
