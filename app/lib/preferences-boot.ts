/** Chave do localStorage das preferências (tema, contraste, letras, voz). */
export const STORAGE_KEY = 'veneza:preferencias'

/**
 * Roda no <head> antes da pintura para aplicar tema, contraste e tamanho do
 * texto sem "piscar" o tema padrão. Arquivo sem JSX para o build da prévia
 * (scripts/build-preview.mjs) também conseguir importá-lo.
 */
export const preferencesBootScript = `try{var p=JSON.parse(localStorage.getItem('${STORAGE_KEY}')||'{}'),d=document.documentElement;if(p.theme==='claro')d.dataset.theme='light';if(p.theme==='escuro')d.dataset.theme='dark';if(p.highContrast)d.dataset.contrast='high';if(p.largeText)d.dataset.text='large'}catch(e){}`
