// T43 (c): os módulos que vieram dos scripts clássicos ainda conversam pelo window (RAIOX, CARD_DB, RAIOX_TESTE…)
// e usam funções globais do motor/engine.js (script clássico do Grimório Arena). Até as telas virarem Svelte (passo d),
// o window aceita qualquer nome; cada um ganha tipo quando sair do window.
export {};
declare global {
  interface Window { [nome: string]: any }
  // T49 passo 4: o motor/engine.js saiu; norm, parseLista, modelo e monta estão em src/mesa/modelo.ts.
}
