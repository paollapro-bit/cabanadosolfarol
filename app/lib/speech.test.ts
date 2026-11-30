import { describe, expect, it } from 'vitest'
import { getCategory, getItem } from '../data/catalog'
import {
  composeCategoryIntro,
  composeItemSpeech,
  normalizeForSpeech,
  numberToWords,
  priceToWords,
  SpeechQueue,
  type SpeakHandlers,
  type SpeechEngine,
} from './speech'

describe('numberToWords', () => {
  it.each([
    [0, 'zero'],
    [1, 'um'],
    [16, 'dezesseis'],
    [21, 'vinte e um'],
    [100, 'cem'],
    [105, 'cento e cinco'],
    [127, 'cento e vinte e sete'],
    [260, 'duzentos e sessenta'],
    [1000, 'mil'],
    [1050, 'mil e cinquenta'],
    [1200, 'mil e duzentos'],
    [1250, 'mil duzentos e cinquenta'],
    [2000, 'dois mil'],
  ])('%i → %s', (n, words) => expect(numberToWords(n)).toBe(words))
})

describe('priceToWords', () => {
  it.each([
    [12750, 'cento e vinte e sete reais e cinquenta centavos'],
    [1590, 'quinze reais e noventa centavos'],
    [9900, 'noventa e nove reais'],
    [10000, 'cem reais'],
    [100, 'um real'],
    [101, 'um real e um centavo'],
    [50, 'cinquenta centavos'],
    [26000, 'duzentos e sessenta reais'],
  ])('%i centavos → %s', (cents, words) => expect(priceToWords(cents)).toBe(words))

  it('rejeita valores que não são centavos inteiros', () => {
    expect(() => priceToWords(12.5)).toThrow()
  })
})

describe('normalizeForSpeech', () => {
  it('expande unidades e horários', () => {
    expect(normalizeForSpeech('Monster 473ml')).toBe('Monster 473 mililitros')
    expect(normalizeForSpeech('Blend 120g')).toBe('Blend 120 gramas')
    expect(normalizeForSpeech('Das 7h às 9h30')).toBe('Das 7 horas às 9 e 30')
    expect(normalizeForSpeech('Arte Marselan & Malbec')).toBe('Arte Marselan e Malbec')
    expect(normalizeForSpeech('Salinas / Seleta')).toBe('Salinas ou Seleta')
  })
})

describe('composeItemSpeech', () => {
  it('lê categoria, nome, descrição, unidades e preço nessa ordem', () => {
    const item = getItem('entradas--pasteis')!
    expect(composeItemSpeech(item, { category: getCategory('entradas') })).toBe(
      'Entradas. Pastéis. Pastéis fritos de carne e queijo. Nove unidades. Sessenta e cinco reais.',
    )
  })

  it('inclui tipo de serviço e opções', () => {
    const item = getItem('soft-drinks--suco-de-fruta-da-polpa')!
    expect(composeItemSpeech(item)).toBe(
      'Suco de fruta da polpa. Sabores: goiaba, cupuaçu, bacuri, caju e acerola. Vinte e cinco reais.',
    )
    const dose = getItem('doses--red-label')!
    expect(composeItemSpeech(dose)).toBe('Red Label. Dose. Trinta e um reais.')
  })

  it('anuncia a posição na leitura sequencial', () => {
    const item = getItem('aves--galetinho-assado')!
    expect(composeItemSpeech(item, { position: 2, total: 2 })).toBe(
      'Item dois de dois. Galetinho assado. Acompanha vinagrete e farofa. Oitenta e sete reais.',
    )
  })

  it('usa o texto falado personalizado quando existe', () => {
    const item = getItem('soft-drinks--h2oh')!
    expect(composeItemSpeech(item, { category: getCategory('soft-drinks') })).toBe(item.spokenText)
  })
})

describe('composeCategoryIntro', () => {
  it('diz o nome e a quantidade de itens', () => {
    expect(composeCategoryIntro(getCategory('aves')!, 2)).toBe('Aves. Dois itens.')
    expect(composeCategoryIntro(getCategory('aves')!, 1)).toBe('Aves. Um item.')
  })
})

describe('SpeechQueue', () => {
  function fakeEngine() {
    const spoken: string[] = []
    let current: SpeakHandlers | undefined
    const engine: SpeechEngine = {
      speak(text, _rate, handlers) {
        spoken.push(text)
        current = handlers
      },
      cancel() {
        // Navegadores disparam erro "interrupted" na fala cancelada.
        const h = current
        current = undefined
        h?.onError('interrupted')
      },
    }
    return { engine, spoken, finish: () => current?.onEnd(), fail: (r: string) => current?.onError(r) }
  }
  const segs = ['a', 'b', 'c'].map((t) => ({ key: t, label: t, text: t }))

  it('lê os trechos em sequência e termina ocioso', () => {
    const f = fakeEngine()
    const q = new SpeechQueue(f.engine)
    q.play('Teste', segs)
    f.finish()
    f.finish()
    expect(q.getState().index).toBe(2)
    f.finish()
    expect(f.spoken).toEqual(['a', 'b', 'c'])
    expect(q.getState().status).toBe('idle')
  })

  it('pausa, continua do mesmo trecho, repete, avança e volta', () => {
    const f = fakeEngine()
    const q = new SpeechQueue(f.engine)
    q.play('Teste', segs)
    q.pause()
    expect(q.getState().status).toBe('paused')
    f.finish() // evento atrasado de fala cancelada é ignorado
    expect(q.getState().index).toBe(0)
    q.resume()
    q.next()
    q.repeat()
    q.previous()
    q.previous()
    expect(f.spoken).toEqual(['a', 'a', 'b', 'b', 'a', 'a'])
    q.stop()
    expect(q.getState().status).toBe('idle')
  })

  it('avisa e para quando o motor falha', () => {
    const f = fakeEngine()
    const errors: string[] = []
    const q = new SpeechQueue(f.engine, (r) => errors.push(r))
    q.play('Teste', segs)
    f.fail('not-allowed')
    expect(errors).toEqual(['not-allowed'])
    expect(q.getState().status).toBe('idle')
  })
})
