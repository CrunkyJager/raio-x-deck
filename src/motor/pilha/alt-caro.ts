// src/motor/pilha/alt-caro.ts — custo alternativo só de mana que NÃO sai mais barato que o impresso (118.9: é escolha de quem
// conjura). O altInfo (conjurar.ts) só usa o alternativo mais barato; este vira opção {alt: i} de conjurar (opcoes.ts altFis, M.altOpc),
// como o alternativo físico: paga a mana dele e se.conjuradaCom 'alternativo' vale (evoke {5}{W} do Reveillark).
import { M, type Dado, type Estatica } from '../nucleo';
import { estAltManaOk } from './opcoes';

const altCaro = (s: Estatica, d: Dado) => s.afeta === 'este' && estAltManaOk(s) && !!s.pagar?.mana && M.vmDe(s.pagar.mana) >= M.vmDe(d.custo || {});
// opção {alt: i}: o alternativo físico (estAltOk sem ser o só de mana; Force of Will) ou o só de mana que custa mais
M.altOpc = (s: Estatica, d: Dado) => (M.estAltOk(s) && !estAltManaOk(s) && s.afeta === 'este') || altCaro(s, d);
