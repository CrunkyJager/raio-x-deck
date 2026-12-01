// src/analise/estado.ts — T61: o pouco de estado que a tela muda e o cálculo lê (antes eram let soltos no analise.ts).
import type { Conceito } from './tipos';
import type { Analise, Dic } from './tipos';

export const est = {
  /** T44: liga/desliga o banco na leitura das funções (RAIOX.semBanco, para medir a diferença) */
  semBanco: false,
  /** cotação do dólar: a tela busca (AwesomeAPI) e grava aqui; o cálculo converte o preço do MYP por ela */
  usdBrl: 5.56, usdBrlInfo: 'cotação de 11/11/2026',
  /** a ideia do deck da tela Trocas (a tela lê/grava no localStorage) */
  conc: <Conceito>{ text: '', man: {}, mode: 'seguir', lock: '', test: '', br: '', teto: '', tetoCarta: '' },
  /** a página do EDHREC chegou depois das trocas: a tela redesenha se ainda for o mesmo deck */
  aoEdhChegar: (_A: Analise): void => {},
  /** teste de 19/11: faixas das funções pelas metas do Montar; a tela devolve a função quando ligado (raiox:refsMeta) */
  metasDoMontar: (): ((...a: any[]) => Dic<any>) | null => null,
};
