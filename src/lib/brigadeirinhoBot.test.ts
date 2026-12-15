import { describe, expect, it } from 'vitest'
import { getBrigadeirinhoReply, getWelcomeReply } from './brigadeirinhoBot'

const CTX = { activeTab: 'recipes' as const, recipesCount: 3, ingredientsCount: 11 }

describe('Brigadeirinho assistant rules', () => {
  it('welcomes user with current counts and suggestions', () => {
    const welcome = getWelcomeReply(CTX)
    expect(welcome.text).toContain('3 receita(s)')
    expect(welcome.suggestions.length).toBeGreaterThan(0)
  })

  it('matches iFood and fees regardless of accents or casing', () => {
    const reply = getBrigadeirinhoReply('Como funciona a taxa do IFOOD e cartão?', CTX)
    expect(reply.text.toLowerCase()).toContain('ifood')
    expect(reply.action?.tab).toBe('recipes')
  })

  it('matches goals and scaling questions', () => {
    const reply = getBrigadeirinhoReply('Quero saber como escalar e bater minha meta do mês', CTX)
    expect(reply.text.toLowerCase()).toContain('meta')
    expect(reply.action?.tab).toBe('goals')
  })

  it('matches shopping list questions', () => {
    const reply = getBrigadeirinhoReply('como faço lista de compras pro whatsapp?', CTX)
    expect(reply.text.toLowerCase()).toContain('whatsapp')
    expect(reply.action?.tab).toBe('shopping')
  })

  it('returns helpful fallback for unknown questions', () => {
    const reply = getBrigadeirinhoReply('qual a previsão do tempo em marte?', CTX)
    expect(reply.suggestions.length).toBeGreaterThan(0)
  })
})
