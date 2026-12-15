import type { AppTab } from '../types'

export interface BotAction {
  label: string
  tab?: AppTab
  openBackup?: boolean
}

export interface BotReply {
  text: string
  suggestions: string[]
  action?: BotAction
}

export interface BotContext {
  activeTab: AppTab
  recipesCount: number
  ingredientsCount: number
}

function normalize(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
}

function hasAny(text: string, keywords: string[]): boolean {
  return keywords.some((kw) => text.includes(kw))
}

export const INITIAL_SUGGESTIONS = [
  'Como começar em 2 min?',
  'Como cadastrar ingredientes?',
  'Como precificar uma receita?',
  'Como funciona a Meta?',
  'Como calcular iFood e cartão?',
  'Como gerar lista de compras?',
]

export function getWelcomeReply(ctx: BotContext): BotReply {
  return {
    text: `Oi! Eu sou o Brigadeirinho 🍫\n\nTô aqui para te ensinar tudo sobre o DoceEscala de um jeito bem simples. Você já tem ${ctx.recipesCount} receita(s) e ${ctx.ingredientsCount} ingrediente(s) prontos para testar.\n\nO que você quer aprender agora?`,
    suggestions: INITIAL_SUGGESTIONS.slice(0, 4),
  }
}

export function getBrigadeirinhoReply(userInput: string, ctx: BotContext): BotReply {
  const q = normalize(userInput)

  // Saudações
  if (
    hasAny(q, ['oi', 'ola', 'bom dia', 'boa tarde', 'boa noite', 'tudo bem', 'e ai']) &&
    q.length < 25
  ) {
    return {
      text: 'Oi! Tudo docinho por aqui 😊 Pode me perguntar qualquer coisa sobre preços, receitas, metas, iFood ou lista de compras!',
      suggestions: INITIAL_SUGGESTIONS.slice(0, 4),
    }
  }

  // Agradecimento / despedida
  if (hasAny(q, ['obrigad', 'valeu', 'brigado', 'tchau', 'ate mais', 'perfeito', 'entendi'])) {
    return {
      text: 'Imagina! Qualquer dúvida é só me chamar aqui no cantinho. Boas vendas e muito lucro! 🍫✨',
      suggestions: ['Como começar em 2 min?', 'Como escalar meu negócio?'],
    }
  }

  // Tour / Como começar / O que é o sistema
  if (
    hasAny(q, [
      'comecar',
      '2 min',
      'dois min',
      'tutorial',
      'funciona o sistema',
      'para que serve',
      'passo a passo',
      'ajuda',
      'aprender',
      'inicio',
    ])
  ) {
    return {
      text:
        'Usar o DoceEscala leva só 3 passinhos:\n\n' +
        '1️⃣ Em Preços: confira quanto você paga nos ingredientes do mercado.\n' +
        '2️⃣ Em Receitas: escolha um doce (ou crie o seu), coloque as quantidades aproximadas e veja o custo e lucro na hora.\n' +
        '3️⃣ Em Meta: digite quanto quer lucrar no mês para saber quantos doces vender por dia!\n\n' +
        'Quer ver algum desses passos em detalhe?',
      suggestions: [
        'Como cadastrar ingredientes?',
        'Como precificar uma receita?',
        'Como funciona a Meta?',
        'Como gerar lista de compras?',
      ],
      action: ctx.activeTab !== 'recipes' ? { label: 'Ir para Receitas', tab: 'recipes' } : undefined,
    }
  }

  // Ingredientes e Preços
  if (
    hasAny(q, [
      'ingrediente',
      'mercado',
      'preco pago',
      'atualizar preco',
      'embalagem',
      'grama',
      'quilo',
      'leite condensado',
      'aba precos',
    ])
  ) {
    return {
      text:
        'Na aba Preços você coloca quanto pagou no mercado e o tamanho da embalagem (ex: 395g, 1kg, 12un).\n\n' +
        '✨ O melhor: se o preço do leite condensado subir amanhã, é só digitar o novo valor direto na lista — todas as suas receitas, metas e lista de compras se recalculam sozinhas na hora!',
      suggestions: [
        'Como precificar uma receita?',
        'Como funcionam colheres e xícaras?',
        'Como gerar lista de compras?',
      ],
      action: { label: 'Abrir aba Preços', tab: 'ingredients' },
    }
  }

  // Medidas aproximadas (colher, xícara, embalagem inteira)
  if (hasAny(q, ['colher', 'xicara', 'medida', 'aproximad', 'lata', 'unidade', 'converter'])) {
    return {
      text:
        'Você não precisa fazer nenhuma conta de conversão!\n\n' +
        'Na receita você pode escolher:\n' +
        '• Embalagem inteira (ex: 1 lata ou 0,5 lata)\n' +
        '• Colher de sopa (calculo ~15g ou 15ml)\n' +
        '• Xícara (calculo ~200g ou 200ml)\n' +
        '• Ou gramas/ml/unidades exatas.\n\n' +
        'Eu faço toda a regra de três pra você automaticamente.',
      suggestions: [
        'Como incluir embalagem e gás?',
        'Como calcular iFood e cartão?',
        'Como funciona a Meta?',
      ],
      action: { label: 'Testar numa Receita', tab: 'recipes' },
    }
  }

  // iFood, cartão, taxas
  if (hasAny(q, ['ifood', 'cartao', 'taxa', 'maquininha', 'delivery', 'aplicativo', 'pix'])) {
    return {
      text:
        'Muita doceira perde dinheiro no iFood porque só soma 23% no preço — mas a taxa é cobrada sobre o valor final!\n\n' +
        'Dentro de qualquer receita, toque em "Taxas de Cartão e iFood". Eu te mostro exatamente por quanto vender no Cartão (4%) e no iFood (23%) para continuar colocando o MESMO lucro em reais no seu bolso.',
      suggestions: [
        'Como incluir embalagem e gás?',
        'Como precificar uma receita?',
        'Como escalar meu negócio?',
      ],
      action: { label: 'Ver nas Receitas', tab: 'recipes' },
    }
  }

  // Custos extras: embalagem, gás, luz, mão de obra, tempo, hora
  if (
    hasAny(q, [
      'gas',
      'energia',
      'luz',
      'agua',
      'mao de obra',
      'hora',
      'tempo',
      'custo extra',
      'caixinha',
      'forminha',
    ])
  ) {
    return {
      text:
        'Para deixar a tela limpinha, os custos extras ficam guardados dentro de cada receita em "Embalagem, gás e mão de obra".\n\n' +
        'Lá você pode ajustar:\n' +
        '• Embalagem por unidade (forminha/pote/caixa)\n' +
        '• Gás e luz (normalmente 10% dos ingredientes)\n' +
        '• Seu tempo na cozinha (você define quanto vale sua hora no ícone ⚙️ lá em cima).',
      suggestions: [
        'Como calcular iFood e cartão?',
        'Onde fica o backup e minha hora?',
        'Como funciona a Meta?',
      ],
      action: { label: 'Abrir Receitas', tab: 'recipes' },
    }
  }

  // Receitas e precificação / margem / prejuízo
  if (
    hasAny(q, [
      'receita',
      'precific',
      'preco de venda',
      'margem',
      'lucro',
      'custo',
      'prejuizo',
      'rende',
      'rendimento',
      'sugestao',
    ])
  ) {
    return {
      text:
        'Na aba Receitas, toque em um doce (ou em "+ Novo doce"):\n\n' +
        '1. Coloque quantas unidades a receita rende ("Rende").\n' +
        '2. Adicione os ingredientes com medidas aproximadas.\n' +
        '3. Veja seu Custo/un, digite seu preço de venda (ou clique em "Sugestão") e veja o lucro limpo na hora!\n\n' +
        'Se quiser detalhes de embalagem, gás ou iFood, basta abrir as opções logo abaixo.',
      suggestions: [
        'Como funcionam colheres e xícaras?',
        'Como incluir embalagem e gás?',
        'Como calcular iFood e cartão?',
      ],
      action: { label: 'Ir para Receitas', tab: 'recipes' },
    }
  }

  // Meta e Escala
  if (
    hasAny(q, [
      'meta',
      'escalar',
      'escala',
      'salario',
      'quanto vender',
      'por dia',
      'mes',
      'fixo',
      'mei',
      'aluguel',
      'mix',
    ])
  ) {
    return {
      text:
        'A aba Meta é onde você planeja como escalar sua doceria!\n\n' +
        'Digite quanto quer colocar limpo no bolso por mês e eu te digo quantos doces precisa vender por dia.\n\n' +
        'Nas opções recolhidas abaixo da resposta você pode:\n' +
        '• Escolher quais doces entram na meta\n' +
        '• Somar custos fixos (MEI, internet, aluguel) e dias trabalhados\n' +
        '• Ver quantos doces a menos precisa vender se reajustar o preço em +15%!',
      suggestions: [
        'Como gerar lista de compras?',
        'Como calcular iFood e cartão?',
        'Como precificar uma receita?',
      ],
      action: { label: 'Abrir aba Meta', tab: 'goals' },
    }
  }

  // Lista de Compras e WhatsApp
  if (hasAny(q, ['compra', 'lista', 'supermercado', 'whatsapp', 'encomenda', 'lote', 'sobra'])) {
    return {
      text:
        'Na aba Compras você coloca quantos doces vai produzir (ex: 100 brigadeiros e 16 bolos no pote).\n\n' +
        'Eu somo todos os ingredientes, arredondo para embalagens fechadas do mercado, calculo quanto você vai gastar e ainda deixo um botão "WhatsApp" para copiar a lista prontinha!\n\n' +
        'Dica: você também pode gerar a lista de 1 semana inteira direto lá na aba Meta.',
      suggestions: [
        'Como funciona a Meta?',
        'Como cadastrar ingredientes?',
        'Meus dados ficam salvos?',
      ],
      action: { label: 'Ir para Compras', tab: 'shopping' },
    }
  }

  // Backup, login, salvar dados, celular
  if (
    hasAny(q, [
      'backup',
      'salvar',
      'salvo',
      'login',
      'conta',
      'perder',
      'celular',
      'restaurar',
      'configurac',
      'nome da doceria',
    ])
  ) {
    return {
      text:
        'Tudo que você digita fica salvo automaticamente neste aparelho, sem precisar de login ou senha!\n\n' +
        'Se quiser mudar o nome da sua doceria, ajustar o valor da sua hora ou baixar uma cópia de segurança (Backup) para levar para outro celular, basta clicar na engrenagem ⚙️ no canto superior direito.',
      suggestions: ['Como começar em 2 min?', 'Como funciona a Meta?'],
      action: { label: 'Abrir Configurações ⚙️', openBackup: true },
    }
  }

  // Fallback simpático
  return {
    text:
      'Hmm, ainda estou aprendendo essa pergunta 🤔 Mas posso te explicar tudo sobre como usar o DoceEscala! Escolha um dos temas abaixo ou me pergunte usando palavras como "iFood", "meta", "ingredientes", "compras" ou "backup":',
    suggestions: [
      'Como começar em 2 min?',
      'Como precificar uma receita?',
      'Como funciona a Meta?',
      'Como calcular iFood e cartão?',
    ],
  }
}
