// src/motor/pilha/custos.ts — parte de pilha.ts (dividido em 01/12/2026; ver MAPA.md).
import { M, type Custo, type Estado, type Estatica, type Filtro, type Obj, type PlanoPago, type ZonaJog } from '../nucleo';
import { vidaPhy } from './pagar-vida';
import { ordemConvocar } from './convocar'; import { planoAgua } from './dobrar-agua';
import { exilaDe, candExila, planoExila } from './exilar-paga';   // delve e cia.
export { vidaPhy };
export type Id = number | null | undefined; type Ids = number[] | null | undefined; type Para = Obj | null | undefined;   // fonte, excluir, a mágica
const CUSTO_OK = new Set(['mana', 'virar', 'exercer', 'desvirar', 'sacrificar', 'descartar', 'vida', 'exilarEste', 'descartarEste', 'descartarMao', 'tirarMarcador', 'devolver', 'virarOutros', 'porMarcador', 'revelar', 'exilarDe', 'fundoEste', 'desvirarOutros', 'descartarF', 'energia', 'desanexar', 'tirarMarcadores', 'moer']);
M.custoSuportado = (c: Custo) => {
  for (const k in c || {}) if (!CUSTO_OK.has(k)) return false; if (c && ![undefined, true].includes(c.descartarMao)) return false;
  if (c && c.vida !== undefined && typeof c.vida !== 'number' && !(c.vida && typeof c.vida === 'object' && M.qtdEstOk(c.vida))) return false;   // contagem: lida ao pagar (War Room)
  // "Put a -1/-1 counter on this creature" como custo (Devoted Druid, CR 118.3/602.2b): {tipo, qtd} na própria fonte
  if (c && c.porMarcador !== undefined && !(c.porMarcador && typeof c.porMarcador.tipo === 'string' && (c.porMarcador.qtd === undefined || Number.isInteger(c.porMarcador.qtd))
    && Object.keys(c.porMarcador).every(k => k === 'tipo' || k === 'qtd'))) return false;
  if (c && c.sacrificar && c.sacrificar !== 'este' && !M.filtroOk(c.sacrificar.f || {})) return false;
  if (c && c.sacrificar && c.sacrificar.e !== undefined && !(Array.isArray(c.sacrificar.e) && c.sacrificar.e.length > 0 && c.sacrificar.e.every((f: Filtro) => M.filtroOk(f)) && Object.keys(c.sacrificar).every(k => k === 'e'))) return false;
  if (c && c.revelar !== undefined && !(c.revelar && typeof c.revelar === 'object' && M.filtroOk(c.revelar.f || {}) && Object.keys(c.revelar).every(k => k === 'f' || k === 'qtd') && (c.revelar.qtd === undefined || Number.isInteger(c.revelar.qtd)))) return false;   // "reveal a Dinosaur card from your hand" (601.2f): só mostra
  if (c && c.descartarF !== undefined && !(c.descartar && c.descartarF && typeof c.descartarF === 'object' && M.filtroOk(c.descartarF))) return false;
  if (c && c.devolver !== undefined && c.devolver !== 'este' && !(c.devolver && typeof c.devolver === 'object' && M.filtroOk(c.devolver.f || {})
    && (c.devolver.qtd === undefined || Number.isInteger(c.devolver.qtd)) && Object.keys(c.devolver).every(k => k === 'f' || k === 'qtd'))) return false;
  // "vire uma criatura lendária desvirada que você controla" (Dungeon Descent): {f, qtd}; não é o {T} dela, enjoo não importa (302.6)
  // "Untap N tapped creatures you control" como custo (Halo Fountain): {f, qtd}
  if (c && c.desvirarOutros !== undefined && !(c.desvirarOutros && typeof c.desvirarOutros === 'object' && M.filtroOk(c.desvirarOutros.f || {})
    && (c.desvirarOutros.qtd === undefined || Number.isInteger(c.desvirarOutros.qtd)) && Object.keys(c.desvirarOutros).every(k => k === 'f' || k === 'qtd'))) return false;
  if (c && c.virarOutros !== undefined && !(c.virarOutros && typeof c.virarOutros === 'object' && M.filtroOk(c.virarOutros.f || {})
    && (c.virarOutros.qtd === undefined || Number.isInteger(c.virarOutros.qtd) || c.virarOutros.qtd === 'X') && (c.virarOutros.poder === undefined || (Number.isInteger(c.virarOutros.poder) && c.virarOutros.qtd === undefined)) && (c.virarOutros.comEste === undefined || (c.virarOutros.comEste === true && !c.virar)) && ['tripular', 'selar'].every(k => c.virarOutros[k] === undefined || (c.virarOutros[k] === true && c.virarOutros.poder !== undefined)) && Object.keys(c.virarOutros).every(k => k === 'f' || k === 'qtd' || k === 'poder' || k === 'comEste' || k === 'tripular' || k === 'selar'))) return false;
  // "revele uma carta de Dinossauro da sua mão" (Thunderherd Migration): {f, qtd}; revelar não muda zona (701.20)
  if (c && c.revelar !== undefined && !(c.revelar && typeof c.revelar === 'object' && M.filtroOk({ ...(c.revelar.f || {}), zona: undefined })
    && (c.revelar.qtd === undefined || Number.isInteger(c.revelar.qtd)) && Object.keys(c.revelar).every(k => k === 'f' || k === 'qtd'))) return false;
  if (c && c.mana !== undefined && !(c.mana && typeof c.mana === 'object')) return false;
  if (c && ((c.desanexar !== undefined && !M.desanOk(c.desanexar)) || !M.tirarMarcsOk(c.tirarMarcadores))) return false;   // desanexar.ts, tirar-marcadores.ts
  // "exile três cartas de criatura do seu cemitério" (Drivnod) / "exile uma carta azul da sua mão" (Force of Will): {zona, f, qtd}
  if (c && c.exilarDe !== undefined && !(c.exilarDe && typeof c.exilarDe === 'object' && ['cemiterio', 'mao', 'campo'].includes(c.exilarDe.zona) && M.filtroOk(c.exilarDe.f || {})
    && (c.exilarDe.qtd === undefined || Number.isInteger(c.exilarDe.qtd)) && (c.exilarDe.comCampo === undefined || (c.exilarDe.comCampo === true && c.exilarDe.zona === 'cemiterio')) && M.minExiOk(c.exilarDe) && Object.keys(c.exilarDe).every(k => ['f', 'qtd', 'zona', 'comCampo', 'min'].includes(k)))) return false;
  return true;
};
// candidatos a sacrificar/descartar de um custo
// "players can't pay life or sacrifice creatures to cast spells or activate abilities" (est custoProibido, Angel of Jubilation)
M.custoProibido = (e: Estado, k: string) => M.memo ? (M.memo['cp' + k] ??= custoProibido0(e, k)) : custoProibido0(e, k);   // T50: uma vez por lista de opções
const custoProibido0 = (e: Estado, k: string) =>
  e.campo.some(id => (M.dadoDe(e, e.objs[id]).est || []).some((s: Estatica) => s.modo === 'custoProibido' && (s.proibe || []).includes(k)));
export const candSac = (e: Estado, j: number, c: Custo, fonte: Id, f?: Filtro) => { const l = M.objetosQue(e, { ...(f || c.sacrificar.f || {}), ctrl: 'voce', zona: 'campo' }, { voce: j, este: fonte }).filter(o => !M.naoSacrificavel(e, o) && (!c.sacrificar.comEste || o.id !== fonte)); return M.custoProibido(e, 'sacrificarCriatura') ? l.filter(o => !M.temTipo(e, o, 'Creature')) : l; };
// as que ainda dá para sacrificar além das já escolhidas; nomesDiferentes: "Sacrifice three artifact tokens with different names" (Transmutation Font)
M.sacLivres = (e: Estado, j: number, c: Custo, fonte: Id, ja: number[]) => candSac(e, j, c, fonte)
  .filter(o => !ja.includes(o.id) && !(c.sacrificar.nomesDiferentes && ja.some(id => e.objs[id].n === o.n)));
const nomesSac = (e: Estado, j: number, c: Custo, o: Obj | null) => new Set(candSac(e, j, c, o && o.id).map(x => x.n)).size;
// "Sacrifice a Swamp and a Forest" (Jarad): sacrificar.e = um filtro por permanente; dá para pagar se há uma distinta para cada (busca pequena)
export const sacE = (e: Estado, j: number, c: Custo, fonte: Id, usados: number[] = [], k = 0): boolean => k >= c.sacrificar.e.length || candSac(e, j, c, fonte, c.sacrificar.e[k]).some((o: Obj) => !usados.includes(o.id) && sacE(e, j, c, fonte, [...usados, o.id], k + 1));
export const candDev = (e: Estado, j: number, c: Custo, fonte: Id) => M.objetosQue(e, { ...(c.devolver.f || {}), ctrl: 'voce', zona: 'campo' }, { voce: j, este: fonte });   // devolver à mão como custo (Master Transmuter)
export const candVir = (e: Estado, j: number, c: Custo, fonte: Id) => M.objetosQue(e, { ...(c.virarOutros.f || {}), ctrl: 'voce', zona: 'campo' }, { voce: j, este: fonte }).filter(o => !o.virada && (o.id !== fonte || c.virarOutros.comEste === true));   // comEste: Cryptbreaker
M.candVir = candVir;
export const candDesv = (e: Estado, j: number, c: Custo, fonte: Id) => M.objetosQue(e, { ...(c.desvirarOutros.f || {}), ctrl: 'voce', zona: 'campo' }, { voce: j, este: fonte }).filter(o => o.virada && o.id !== fonte);
export const candRev = (e: Estado, j: number, c: Custo, fora: Id) => M.objetosQue(e, { ...(c.revelar.f || {}), zona: 'mao' }, { voce: j }).filter(o => o.id !== fora && e.jogs[j].zonas.mao.includes(o.id));
export const candExi = (e: Estado, j: number, c: Custo, fora: Id): Obj[] => {
  const de = (zona: string) => M.objetosQue(e, { ...(c.exilarDe.f || {}), zona }, { voce: j }).filter(o => o.id !== fora && (zona === 'campo' ? o.ctrl === j : e.jogs[j].zonas[zona as ZonaJog].includes(o.id)));   // campo: um permanente seu (behold, Champions of the Perfect)
  return c.exilarDe.comCampo ? [...de(c.exilarDe.zona), ...de('campo')] : de(c.exilarDe.zona);   // comCampo: artesanato (702.167a); o cemitério primeiro (a IA pega a 1ª)
};
export const candDesc = (e: Estado, j: number, fora: Id, f?: Filtro) => e.jogs[j].zonas.mao.filter(id => id !== fora && (!f || M.bate(e, e.objs[id], { ...f, zona: 'mao' }, { voce: j })));   // descartarF: "discard a creature card" (Tortured Existence)
// custo fora da mana dá para pagar agora? (antes da mana: o que sai daqui não paga mana)
const nSac = (c: Custo) => c.sacrificar.todos ? 0 : c.sacrificar.qtd === 'X' ? c.sacrificar.xMin || 0 : c.sacrificar.qtd || 1;   // X: o mínimo; todos: pode 0
export function custoFisicoOk(e: Estado, j: number, o: Obj | null, c: Custo, { daMao }: any = {}) {
  if (!c) return true; const J = e.jogs[j]; if (!M.podeTirarMarcs(e, j, c, o)) return false;   // tirar-marcadores.ts
  if ((c.virar || c.desvirar) && o) {                              // CR 302.6: criatura sem pressa não usa {T}/{Q}
    if (c.virar && o.virada) return false; if (c.desvirar && !o.virada) return false;
    if (M.enjooAtv(e, o)) return false;
  }
  const vida = vidaCusto(e, j, o, c);
  if (vida && (J.vida < vida || M.vidaFixa(e, j))) return false;   // CR 119.4, 119.8
  if (c.vida && M.custoProibido(e, 'vida')) return false;
  if (c.sacrificar === 'este' && o && M.temTipo(e, o, 'Creature') && M.custoProibido(e, 'sacrificarCriatura')) return false;
  if (c.descartarEste && (!o || o.zona !== 'mao')) return false;
  if (c.porMarcador && (!o || o.zona !== 'campo')) return false;   // canalizar: só da mão (CR 602.2, a habilidade diz a zona)
  if (c.sacrificar && c.sacrificar.e && !sacE(e, j, c, o && o.id)) return false;
  else if (c.sacrificar && c.sacrificar !== 'este' && !c.sacrificar.e && (M.custoProibido(e, 'sacrificarCriatura') || M.indiceCampo(e).est.some((id: number) => M.naoSacrificavel(e, e.objs[id])) ? candSac(e, j, c, o && o.id).length < nSac(c) : !M.temPeloMenos(e, { ...(c.sacrificar.f || {}), ctrl: 'voce', zona: 'campo' }, { voce: j, este: o && o.id }, nSac(c)))) return false; if (!M.podeTirarMarcs(e, j, c, o)) return false;   // pilha/tirar-marcadores.ts
  if (c.sacrificar && c.sacrificar.nomesDiferentes && nomesSac(e, j, c, o) < nSac(c)) return false;   // um nome por permanente sacrificado
  if (c.descartar && candDesc(e, j, daMao, M.custoSemAlvo(c).descartarF).length < c.descartar) return false;
  if (c.revelar && M.objetosQue(e, { ...(c.revelar.f || {}), dono: 'voce', zona: 'mao' }, { voce: j }).filter(x => x.id !== daMao).length < (c.revelar.qtd || 1)) return false;
  if (c.devolver === 'este' && (!o || o.zona !== 'campo')) return false;
  if (c.fundoEste && (!o || o.zona !== 'campo')) return false; if (c.desanexar && !M.candDesan(e, j, c, o).length) return false;
  if (c.devolver && c.devolver !== 'este' && !M.temPeloMenos(e, { ...(c.devolver.f || {}), ctrl: 'voce', zona: 'campo' }, { voce: j, este: o && o.id }, c.devolver.qtd || 1)) return false;
  if (c.tirarMarcador && (!o || (o.marc[c.tirarMarcador.tipo] || 0) < (c.tirarMarcador.qtd ?? 1))) return false;
  if (c.moer && J.zonas.grimorio.length < c.moer) return false;   // "Mill a card" (Warring Triad), pago em pagar.ts; energia: 107.14, 122.1
  if (c.energia && ((J.marc || {}).energy || 0) < c.energia) return false;   // pagar {E} = tirar marcadores de energia de você (107.14)
  if (c.virarOutros && c.virarOutros.poder === undefined && candVir(e, j, c, o && o.id).length < (c.virarOutros.qtd || 1)) return false;
  if (c.desvirarOutros && candDesv(e, j, c, o && o.id).length < (c.desvirarOutros.qtd || 1)) return false;
  if (c.virarOutros && c.virarOutros.poder !== undefined && candVir(e, j, c, o && o.id).reduce((s, x) => s + Math.max(0, M.poderNoCusto(e, x, c.virarOutros)), 0) < c.virarOutros.poder) return false;   // tripular N (702.122a)
  if (c.revelar && candRev(e, j, c, daMao).length < (c.revelar.qtd || 1)) return false;
  if (c.exilarDe && candExi(e, j, c, daMao || (o && o.id)).length < (c.exilarDe.min || c.exilarDe.qtd || 1)) return false;   // min: "one or more" (artesanato)
  return true;
}
// mana possível de um jogador (limite de cima, rápido): reserva + o máximo de cada fonte de virar
export function manaMax(e: Estado, j: number, excluir: Ids, para: Para) {
  let t = M.somaMana(e.jogs[j].reserva);
  const fs = M.fontesDeMana(e, j, { soVirar: true, para }); t += M.liqFiltros(e, j, para, excluir, fs);   // filtros (Signet): mana-plano.ts
  for (const f of fs) if (!excluir || !excluir.includes(f.id)) t += Math.max(...f.pacotes.map(M.somaMana));
  if (para && M.improvisa(e, j, para)) {                     // os artefatos que não dão mana pagam {1} cada (702.126)
    const ids = new Set(fs.map(f => f.id));
    t += e.campo.filter(id => { const o = e.objs[id]; return o.ctrl === j && !o.virada && !ids.has(id) && (!excluir || !excluir.includes(id)) && M.temTipo(e, o, 'Artifact'); }).length;
  }
  const exi = exilaDe(e, para); if (exi) t += candExila(e, j, excluir, para as Obj, exi).length * exi.vale;   // delve (702.66) e cia.: pilha/exilar-paga.ts
  if (para && M.convoca(e, j, para)) {                       // as criaturas que não dão mana pagam 1 cada (702.51)
    const ids = new Set(fs.map(f => f.id));
    t += e.campo.filter(id => { const o = e.objs[id]; return o.ctrl === j && !o.virada && !ids.has(id) && (!excluir || !excluir.includes(id)) && M.temTipo(e, o, 'Creature'); }).length;
  }
  return t + (para && !para.hab ? M.poderHarmonizar(e, j, para) : 0);
}
const plano0 = (e: Estado, j: number, custo: Custo, x: number, excluir: Ids, para?: Para) =>
  M.planoMana(e, j, custo, { x, vidaDisp: vidaPhy(e, j), excluir, para });
// improvisar (CR 702.126): cada artefato seu desvirado que você vira paga {1} genérico da mágica. Primeiro os que não
// dão mana (virar um Sol Ring para improvisar perde 1); só se não fechar, os que dão mana, um a um. O plano leva
// improv (os ids a virar) e custo (o que sobra em mana); pagarMana vira e paga só o resto.
// convocar (CR 702.51): cada criatura sua desvirada que você vira paga {1} ou uma mana da cor dela. Mesma ordem do
// improvisar (primeiro as que não dão mana); cada uma paga um símbolo colorido dela que ainda falta, senão {1}.
const planoConvocar = (e: Estado, j: number, custo: Custo, x: number, excluir: Ids, para: Obj) => {
  const fora = new Set(excluir || []);
  const cs = e.campo.map(id => e.objs[id]).filter(o => o.ctrl === j && !o.virada && !fora.has(o.id) && M.temTipo(e, o, 'Creature'));
  const fontes = new Set(M.fontesDeMana(e, j, { soVirar: true, para }).map(f => f.id));
  const ordem = ordemConvocar(e, custo, [...cs.filter(o => !fontes.has(o.id)), ...cs.filter(o => fontes.has(o.id))]);   // pilha/convocar.ts
  for (let n = 0; n <= ordem.length; n++) {
    const c: Custo = { ...custo, p: [...(custo.p || [])] }; let ok = true;
    for (const { cor } of ordem.slice(0, n)) {
      if (cor) c.p.splice(c.p.indexOf(cor), 1);
      else if (c.g > 0) c.g--; else { ok = false; break; }
    }
    if (!ok) break;
    const ids = ordem.slice(0, n).map(x => x.o.id);
    const pl = plano0(e, j, c, x, [...(excluir || []), ...ids], para);
    if (pl) return n ? { ...pl, improv: ids, custo: c } : pl;
  }
  return null;
};
export const plano = (e: Estado, j: number, custo: Custo, x: number, excluir: Ids, para?: Para): PlanoPago | null => {
  if (custo.agua) return planoAgua(e, j, custo, excluir, para, (c, fora) => plano(e, j, c, x, fora, para));
  const exi = exilaDe(e, para);   // delve e "exile any number of … cards from your hand" (March of Swirling Mist): pilha/exilar-paga.ts
  if (exi && (custo.g || (!exi.delve && custo.x && x))) return planoExila(e, j, custo, x, excluir, para as Obj, exi,
    (c, fora) => plano0(e, j, c, x, fora || excluir, para));
  if (para && !para.hab && M.convoca(e, j, para)) return planoConvocar(e, j, custo, x, excluir, para);
  const G = (custo.g || 0) + Math.max(0, (custo.x || 0) * x - (custo.redX || 0)), fora = new Set(excluir || []);   // improvisar paga o {X} (702.126a)
  if (!para || para.hab || !G || !M.improvisa(e, j, para)) return M.planoHarmonizar(e, j, custo, x, excluir, para, plano0);
  const arts = e.campo.map(id => e.objs[id]).filter(o => o.ctrl === j && !o.virada && !fora.has(o.id) && M.temTipo(e, o, 'Artifact'));
  const fontes = new Set(M.fontesDeMana(e, j, { soVirar: true, para }).map(f => f.id));
  const ordem = [...arts.filter(o => !fontes.has(o.id)), ...arts.filter(o => fontes.has(o.id))].map(o => o.id);
  const semFonte = arts.filter(o => !fontes.has(o.id)).length;
  for (let n = Math.min(G, semFonte); n <= Math.min(G, ordem.length); n++) {
    const ids = ordem.slice(0, n), g0 = custo.g || 0, c: Custo = { ...custo, g: Math.max(0, g0 - n) };
    if (n > g0) c.redX = (custo.redX || 0) + n - g0;                // o que passa do {N} abate do X (redX, mana.ts)
    const pl = plano0(e, j, c, x, [...(excluir || []), ...ids], para);
    if (pl) return n ? { ...pl, improv: ids, custo: c } : pl;
  }
  return null;
};
// maior X pagável (CR 107.3): sobe enquanto o plano fecha
export function maxX(e: Estado, j: number, custo: Custo, excluir: Ids, para?: Para, teto = 30) {
  let x = 0; while (x < teto && plano(e, j, custo, x + 1, excluir, para)) x++; return x;
}

// ---------- jogar de outra zona (est podeJogar, CR 601.3/305.1 com permissão): do cemitério e do topo do grimório ----------
// Fontes: permanentes do jogador (Conduit of Worlds: terrenos do cemitério; Courser of Kruphix, Oracle of Mul Daya:
// do topo, s.de 'grimorio' + afeta.topo) e a própria carta no cemitério (Gravecrawler, "as long as you control a
// Zombie" no 'se', lido com a fonte). est podeOlhar ("you may look at the top card any time", 401.5): só informação —
// o dono vê o topo (M.olhaTopo, a Mesa mostra), a IA não usa.
export const vidaCusto = (e: Estado, j: number, o: Obj | null, c: Custo): number =>
  c.vida && typeof c.vida === 'object' ? Math.max(0, M.qtdEst(e, c.vida, { voce: j, este: o && o.id })) : c.vida;
