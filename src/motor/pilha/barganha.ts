// src/motor/pilha/barganha.ts — barganha (bargain, CR 702.166): "You may sacrifice an artifact, enchantment, or token as
// you cast this spell." Custo adicional opcional (601.2b/601.2h): anunciado com as opções de conjurar ({barganha: true});
// pago, sacrifica um permanente seu que seja artefato, encantamento ou ficha. "If this spell was bargained" (702.166b)
// = se {conjuradaCom: 'barganha'}: na pilha lê o.pil.opc; no campo, o conjCom guardado ao entrar (estado/zonas.ts).
import { M, type Custo, type Dado, type Estado, type Obj, type OpcConj, type PalavraChave } from '../nucleo';

export const FILTRO_BARGANHA = { ou: [{ tipo: ['Artifact'] }, { tipo: ['Enchantment'] }, { ficha: true }] };
const temBarganha = (d: Dado) => (d.kw || []).some((k: PalavraChave) => k.k === 'barganha');
const candidatas = (e: Estado, j: number, o: Obj) =>
  M.objetosQue(e, { ...FILTRO_BARGANHA, ctrl: 'voce', zona: 'campo' }, { voce: j, este: o.id }).filter((x: Obj) => x.id !== o.id);

// as opções com e sem barganha. Sem o objeto (conta do Raio-X) ou sem o que sacrificar, só a sem barganha.
// O agente básico pega a primeira que fecha: com uma ficha para sacrificar, barganha primeiro; senão, a sem barganha
// primeiro (não sacrifica um artefato ou encantamento de verdade à toa).
M.opcBarganha = (e: Estado, j: number, d: Dado, o: Obj | undefined, l: OpcConj[]) => {
  if (!temBarganha(d) || !o) return l;
  const cs = candidatas(e, j, o); if (!cs.length) return l;
  const fichaPrimeiro = cs.some((x: Obj) => x.ficha);
  return l.flatMap(x => fichaPrimeiro ? [{ ...x, barganha: true }, x] : [x, { ...x, barganha: true }]);
};
// o custo adicional com a barganha somada: sacrificar 1 que bata no filtro (junto de outro sacrifício não sabe: mantém o da carta)
M.cadBarganha = (cad: Custo | null, opc: OpcConj): Custo | null => !opc || !opc.barganha ? cad
  : cad && cad.sacrificar ? cad : { ...(cad || {}), sacrificar: { qtd: 1, f: FILTRO_BARGANHA } };
// pagou o custo opcional? chute (702.33d), barganha (702.166b) ou "escapou" (702.138c: conjurada com fuga; outro jeito de
// conjurar do cemitério não conta): na pilha, a opção anunciada (opc.fuga posto em pilha.ts ao conjurar); no campo, o conjCom
M.pagouOpcional = (op: OpcConj | null, cc: any, k: 'kicker' | 'barganha' | 'fuga' | 'prever') => k === 'kicker'
  ? !!((op && op.chute) || (cc && cc.kicker)) : !!((op && (op as any)[k]) || (cc && cc[k]));
