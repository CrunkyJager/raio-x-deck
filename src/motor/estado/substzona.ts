// src/motor/estado/substzona.ts — substituições ao mudar de zona (T19, 02/12/2026; saiu de estado/zonas.ts).
// CR 614.1a: "se iria morrer / ir ao cemitério, em vez disso…" — a fonte no campo (ou a própria carta, de qualquer zona:
// Blightsteel). Várias que valem: quem controla o objeto afetado (o dono, fora do campo) escolhe UMA (616.1); com ela
// aplicada o objeto já não vai ao cemitério, então as outras não valem mais (616.1e). Sem quem decida (opc.ask), a primeira.
// talvez ("you may put it on top… instead", Library of Leng): só com quem decide e só em descarte por EFEITO (custo e
// limpeza não são efeito; ruling de Leng). Quem diz sim ou não é o controlador da fonte; se diz não, sai da lista.
// Retorna {zona, marc?, vida?, exPor?, embaralhar?}.
import { M, type Estado, type Obj, type Subst } from '../nucleo';

type Cand = { F: Obj, sb: Subst, voce: number };
function candidatas(e: Estado, o: Obj, opc: any): Cand[] {
  const fontes = M.indiceCampo(e).sb.map((i: number) => e.objs[i]);
  if (o.zona !== 'campo' && (M.dadoDe(e, o).subst || []).length) fontes.push(o);
  const r: Cand[] = [];
  for (const F of fontes) for (const sb of M.dadoDe(e, F).subst || []) {
    if (sb.ev !== 'vaiCemiterio' && !(sb.ev === 'morre' && o.zona === 'campo' && M.temTipo(e, o, 'Creature'))) continue;
    if (!M.substOk(sb)) continue;
    const ctx = { voce: F.ctrl ?? F.dono, este: F.id };
    if (sb.quem && (sb.quem.este ? o.id !== F.id : !M.bate(e, o, sb.quem, ctx))) continue;
    if (sb.se) { let ok = false; try { ok = M.condicao(e, sb.se, ctx); } catch (_) { ok = false; } if (!ok) continue; }
    if (sb.talvez && (!opc.ask || !opc.efeito)) continue;
    r.push({ F, sb, voce: ctx.voce });
  }
  // efeitoTemporario com "if a card would be put into your graveyard from anywhere this turn, exile it instead" (Yawgmoth's
  // Will, Forgotten Cellar; 611.2b: vale mesmo sem a fonte): o "você" é quem resolveu o efeito
  for (const t of M.efTempVivos(e)) for (const sb of t.subst || []) {
    if (sb.ev !== 'vaiCemiterio' || !M.substOk(sb)) continue;
    const ctx = { voce: t.ctrl, este: -1 };
    if (sb.quem && !M.bate(e, o, sb.quem, ctx)) continue;
    r.push({ F: { id: -1, ts: -1, ctrl: t.ctrl, dono: t.ctrl, n: t.n } as any, sb, voce: t.ctrl });
  }
  return r;
}
const resultado = ({ F, sb, voce }: Cand) => {
  if (sb.muda) return { zona: sb.muda.para, n: F.n };
  const [a, b] = sb.emVez;
  if (a.op !== 'exilar') return { zona: 'grimorio', embaralhar: true, n: F.n };
  const marc = b && b.op === 'marcador' ? { [b.tipoMarc]: b.qtd } : null, vida = b && b.op === 'ganharVida' ? { j: voce, q: b.qtd } : null;
  return { zona: 'exilio', marc, vida, n: F.n, ...(a.comEste ? { exPor: { id: F.id, ts: F.ts } } : {}) };   // comEste: "exiled with Valgavoth" (607.2a)
};
export function substCemiterio(e: Estado, o: Obj, opc: any = {}): any {
  const X = (o as any).exilaSeMorrer;   // "would die this turn, exile it instead" (dano com seMorrerExila, fx/dano-turno.ts)
  if (X && o.zona === 'campo' && X.t === e.turno.n && X.ts === o.ts) return { zona: 'exilio', n: o.n };
  const lista = candidatas(e, o, opc);
  while (lista.length) {
    let k = 0;
    if (lista.length > 1 && opc.ask) {                                  // 616.1: o afetado escolhe (o agente básico: a primeira)
      const ops = lista.map((c, i) => ({ a: 'subst', i, fonte: c.F.id, para: resultado(c).zona }));
      k = opc.ask(o.zona === 'campo' ? o.ctrl : o.dono, 'ordemSubst', ops, { id: o.id }).i ?? 0;
    }
    const c = lista[k];
    const pq = { op: 'subst', fonte: c.F.id, id: o.id, para: c.sb.muda && c.sb.muda.para };
    if (c.sb.talvez && opc.ask(c.voce, 'talvez', [{ a: 'sim' }, { a: 'nao' }], pq).a === 'nao') {
      lista.splice(k, 1); continue;
    }
    return resultado(c);
  }
  return null;
}
// CR 903.9b: o comandante que iria para a mão ou o grimório pode ir para a zona de comando — escolha do dono. Sem quem
// decida (ask), vai ao comando; o agente básico também manda (a 1ª opção), como antes da T19.
// Já na zona de comando (Command Beacon, Netherborn Altar: "into your hand from the command zone") não há o que substituir.
export function cmdVaiAoComando(e: Estado, o: Obj, zona: string, ask: any) {
  if (o.zona === 'comando') return false;
  if (!ask) return true;
  return ask(o.dono, 'cmdMao', [{ a: 'comando' }, { a: 'irPara', para: zona }], { id: o.id }).a === 'comando';
}

// "counter that spell. If that spell is countered this way, exile it instead of putting it into its owner's graveyard"
// (Force of Negation, 614.1a; op anular para 'exilio'): a mágica nunca passa pelo cemitério (o.exPerm, tirarDaPilha).
// Se não pôde ser anulada, volta como estava.
M.anularPara = (e: Estado, o: Obj, para?: string) => {
  const exA = para === 'exilio' && !o.hab && !o.exPerm;
  const grA = (para === 'topo' || para === 'fundo') && !o.hab;   // topo/fundo: Memory Lapse (o.anulaGrim)
  if (exA) o.exPerm = true; if (grA) o.anulaGrim = para;
  const foi = M.anular(e, o.id);
  if (exA && !foi) delete o.exPerm; if (grA && !foi) delete o.anulaGrim;
  return foi;
};
M.perdeFonteOk = (p: any) => p === undefined || (!!p && Object.keys(p).every(k => k === 'f') && M.filtroOk(p.f || {}));   // anular (fx/conjurar.ts)
// a mágica que sai da pilha sem resolver em permanente vai para outra zona em vez do cemitério (tirarDaPilha, pilha.ts):
// exPerm = exílio ("If a spell cast this way would be put into your graveyard, exile it instead", Kess);
// anulaGrim = topo/fundo do grimório do dono ("If that spell is countered this way, put it on top of its owner's library", Memory Lapse).
M.desviarDaPilha = (e: Estado, o: Obj, resolveu: boolean) => {
  if (o.exPerm && !(resolveu && M.ehPermanente(e, o))) {
    delete o.exPerm; o.pil = null; M.mover(e, o.id, 'exilio'); M.log(e, o.n, 'vai para o exílio (conjurada assim)'); return true;
  }
  if (!o.anulaGrim || resolveu) return false;
  const topo = o.anulaGrim === 'topo'; delete o.anulaGrim; o.pil = null;
  M.mover(e, o.id, 'grimorio', { topo }); M.log(e, o.n, topo ? 'vai para o topo do grimório' : 'vai para o fundo do grimório'); return true;
};
