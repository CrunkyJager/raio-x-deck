// T63 pedaço 5: o window deixou de aceitar qualquer nome. O estado da página mora em src/pagina.ts (com tipo);
// no window ficam só os espelhos que ferramentas de fora leem, os pesos que a calibração troca e o window.claude do artifact.
// Sem import aqui: o tsconfig.js.json (não estrito) confere este arquivo e puxaria a análise inteira junto.
export {};
declare global {
  interface Window {
    /** espelho de pagina.raioX para ferramentas/partida.mjs, calibra/banco_mesa.py, coleta.py (o src lê de pagina) */
    RAIOX?: unknown;
    /** espelho de pagina.teste (resultado do "Testar trocas") */
    RAIOX_TESTE?: unknown;
    /** pesos da sinergia (analise/sinergia.ts) que a calibração pode trocar de fora antes de carregar */
    RAIOX_TETO?: number;
    RAIOX_PORTA?: number;
    RAIOX_PSIN?: number;
    /** só dentro do artifact do Claude: libera o botão "Pedir a leitura do Claude" */
    claude?: { use?: (nome: string) => Promise<unknown> };
  }
}
