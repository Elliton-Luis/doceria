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
    <div className="rounded-2xl bg-white border border-[#EEEAE5] overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#FAF8F6] cursor-pointer"
      >
        <span className="font-semibold text-sm text-[#3F3532]">{title}</span>
        <span className="flex items-center gap-2 shrink-0">
          {summary && <span className="text-xs text-[#857A76]">{summary}</span>}
          <ChevronDown
            className={`w-4 h-4 text-[#A69C97] transition-transform duration-300 ease-out ${
              open ? 'rotate-180' : ''
            }`}
          />
        </span>
      </button>

      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className="px-4 pb-4 pt-2 border-t border-[#F4F0EC] space-y-3">{children}</div>
        </div>
      </div>
    </div>
  )
}
