// src/motor/pilha/unir.ts — emendar (splice, CR 702.47): "Splice onto Arcane {G}" (Kodama's Might, Desperate Ritual).
// Ao conjurar uma mágica do subtipo (kw unir, tipo 'Arcane'), revela da mão as cartas com unir e paga o custo de emendar
// delas (601.2b/601.2f, custo adicional); os efeitos e alvos delas se somam aos da mágica (702.47a), e a carta fica na mão
// (702.47c). Uma opção de conjurar (pilha/opcoes): opc.unir = os nomes; uniA/uniFx = alvos e efeitos já renumerados
// (o alvo 0 da emendada vira o alvo N da mágica); uniC = os custos. Tudo ou nada: o agente pega a 1ª opção que fecha.
import { M, type Alvo, type Dado, type Efeito, type Estado, type Obj, type OpcConj, type PalavraChave } from '../nucleo';

// renumera os índices de alvo ({alvo: N}, diferenteDe: N) da carta emendada
const indice = (k: string, x: unknown) => (k === 'alvo' || k === 'diferenteDe') && Number.isInteger(x);
const desloca = (v: any, n: number): any => Array.isArray(v) ? v.map(x => desloca(x, n)) : !v || typeof v !== 'object' ? v
  : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, indice(k, x) ? (x as number) + n : desloca(x, n)]));
const unirDe = (d: Dado) => (d.kw || []).find((k: PalavraChave) => k.k === 'unir' && k.custo && typeof k.tipo === 'string');

/** acrescenta às opções de conjurar a de emendar todas as cartas da mão que podem (702.47b: cada carta uma vez só) */
M.uniOpc = (e: Estado, j: number, d: Dado, o: Obj, l: OpcConj[]) => {
  if (!(d.sub || []).length) return l;
  const nomes: string[] = [], uniA: Alvo[] = [], uniFx: Efeito[] = [], uniC: any[] = [], base = (d.alvos || []).length;
  for (const id of e.jogs[j].zonas.mao) {
    const c = id === o.id ? null : M.dadoDe(e, e.objs[id]), k = c && unirDe(c);
    if (!c || !k || !(d.sub || []).includes(k.tipo) || nomes.includes(c.n) || !(c.fx || []).length || !M.fxSuportado(c.fx)) continue;
    const n = base + uniA.length;
    nomes.push(c.n); uniA.push(...desloca(c.alvos || [], n)); uniFx.push(...desloca(c.fx, n)); uniC.push(k.custo);
  }
  return nomes.length ? l.flatMap(x => x.sobrecarga ? [x] : [{ ...x, unir: nomes, uniA, uniFx, uniC }, x]) : l;
};
/** o dado da mágica com os alvos das emendadas; o fx com os efeitos delas depois dos da mágica (702.47a) */
M.unirD = (d: Dado, opc?: OpcConj) => opc && opc.uniA && opc.uniA.length ? { ...d, alvos: [...(d.alvos || []), ...opc.uniA] } : d;
M.unirFx = (fx: Efeito[], opc?: OpcConj) => opc && opc.uniFx ? [...fx, ...opc.uniFx] : fx;
