import { ArrowRight, RotateCcw, Send, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import {
  type BotAction,
  type BotContext,
  getBrigadeirinhoReply,
  getWelcomeReply,
} from '../lib/brigadeirinhoBot'
import type { AppTab } from '../types'
import { BrigadeirinhoIcon } from './BrigadeirinhoIcon'

interface ChatMessage {
  id: string
  sender: 'bot' | 'user'
  text: string
  suggestions?: string[]
  action?: BotAction
}

interface HelpChatProps {
  context: BotContext
  onNavigate: (tab: AppTab) => void
  onOpenBackup: () => void
}

export function HelpChat({ context, onNavigate, onOpenBackup }: HelpChatProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const welcome = getWelcomeReply(context)
    return [
      {
        id: 'welcome',
        sender: 'bot',
        text: welcome.text,
        suggestions: welcome.suggestions,
      },
    ]
  })

  const scrollRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    if (!isOpen) return
    const el = scrollRef.current
    if (el) {
      el.scrollTop = el.scrollHeight
    }
  }, [messages, isTyping, isOpen])

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const sendMessage = (rawText: string) => {
    const text = rawText.trim()
    if (!text || isTyping) return

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
    }

    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setIsTyping(true)

    const delay = 420 + Math.min(300, text.length * 6)
    timerRef.current = window.setTimeout(() => {
      const reply = getBrigadeirinhoReply(text, context)
      const botMsg: ChatMessage = {
        id: `b-${Date.now()}`,
        sender: 'bot',
        text: reply.text,
        suggestions: reply.suggestions,
        action: reply.action,
      }
      setMessages((prev) => [...prev, botMsg])
      setIsTyping(false)
    }, delay)
  }

  const handleReset = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    setIsTyping(false)
    const welcome = getWelcomeReply(context)
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: 'bot',
        text: welcome.text,
        suggestions: welcome.suggestions,
      },
    ])
  }

  const handleAction = (action: BotAction) => {
    if (action.tab) onNavigate(action.tab)
    if (action.openBackup) onOpenBackup()
    if (window.innerWidth < 640) {
      setIsOpen(false)
    }
  }

  const lastMessage = messages[messages.length - 1]
  const activeSuggestions =
    !isTyping && lastMessage?.sender === 'bot' ? (lastMessage.suggestions ?? []) : []

  return (
    <div className="fixed bottom-20 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end">
      {/* Chat Window */}
      {isOpen && (
        <div className="mb-3 w-[min(360px,calc(100vw-2rem))] h-[min(510px,70vh)] bg-white rounded-3xl border border-[#EEEAE5] shadow-[0_12px_32px_rgba(63,53,50,0.12)] flex flex-col overflow-hidden origin-bottom-right animate-scale-in">
          {/* Header */}
          <div className="px-4 py-3 bg-[#FDF2F4] border-b border-[#F3DCE2] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-2xl bg-white border border-[#F3DCE2] flex items-center justify-center shrink-0">
                <BrigadeirinhoIcon className="w-7 h-7" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#3F3532] leading-tight">Brigadeirinho</p>
                <p className="text-[11px] text-[#8E4A59] flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#6DA07D] inline-block" />
                  Guia do DoceEscala
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                className="p-1.5 rounded-xl text-[#8E4A59] hover:bg-white/70 transition-colors cursor-pointer"
                title="Recomeçar conversa"
                aria-label="Recomeçar conversa"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-xl text-[#8E4A59] hover:bg-white/70 transition-colors cursor-pointer"
                title="Fechar ajuda"
                aria-label="Fechar ajuda"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[#FAF8F6]">
            {messages.map((msg) => {
              const isUser = msg.sender === 'user'
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col animate-fade-up ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-line ${
                      isUser
                        ? 'bg-[#FDF2F4] border border-[#F3DCE2] text-[#3F3532] rounded-br-md'
                        : 'bg-white border border-[#EEEAE5] text-[#3F3532] rounded-bl-md'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {msg.action && (
                    <button
                      type="button"
                      onClick={() => handleAction(msg.action!)}
                      className="mt-1.5 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#EBF5EE] hover:bg-[#DDF0E3] text-[#4F7D5E] text-[11px] font-semibold transition-colors cursor-pointer"
                    >
                      {msg.action.label}
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              )
            })}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex items-start">
                <div className="px-3.5 py-2.5 rounded-2xl rounded-bl-md bg-white border border-[#EEEAE5] flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D47A8E] animate-bounce [animation-delay:0ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D47A8E] animate-bounce [animation-delay:150ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D47A8E] animate-bounce [animation-delay:300ms]" />
                </div>
              </div>
            )}

            {/* Quick Reply Chips */}
            {activeSuggestions.length > 0 && (
              <div className="pt-1 flex flex-wrap gap-1.5">
                {activeSuggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => sendMessage(suggestion)}
                    className="px-3 py-1.5 rounded-full bg-white hover:bg-[#FDF2F4] border border-[#E9E3DD] hover:border-[#E5C6CE] text-[11px] font-medium text-[#3F3532] transition-colors cursor-pointer text-left"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              sendMessage(input)
            }}
            className="p-2.5 bg-white border-t border-[#EEEAE5] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pergunte ao Brigadeirinho..."
              className="flex-1 px-3 py-2 rounded-xl bg-[#FAF8F6] border border-[#EEEAE5] text-xs text-[#3F3532] placeholder:text-[#A69C97] focus:outline-none focus:border-[#D47A8E]"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="p-2 rounded-xl bg-[#D47A8E] hover:bg-[#C2657A] disabled:opacity-40 text-white transition-colors cursor-pointer shrink-0"
              aria-label="Enviar mensagem"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Mascot Button */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="group flex items-center gap-2 pl-2 pr-3.5 py-2 rounded-full bg-white hover:bg-[#FDF2F4] border border-[#E5C6CE] shadow-[0_6px_20px_rgba(63,53,50,0.12)] transition-all cursor-pointer"
        aria-label={isOpen ? 'Fechar ajuda' : 'Abrir ajuda com Brigadeirinho'}
      >
        <BrigadeirinhoIcon className="w-8 h-8 transition-transform group-hover:scale-105" />
        <span className="text-xs font-semibold text-[#8E4A59]">
          {isOpen ? 'Fechar' : 'Ajuda'}
        </span>
      </button>
    </div>
  )
}
