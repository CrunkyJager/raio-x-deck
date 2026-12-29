// src/motor/combate-bloqueio.ts — quem pode bloquear quem (CR 509.1b) e quem é obrigado a bloquear (509.1c). Saiu de combate.ts
// em 18/12 (teto de tamanho). A declaração em si (M.PROC.bloquear) continua em combate.ts, que carrega depois deste.
import { M, type Combate, type Estado, type Obj } from './nucleo';

const kw = (e: Estado, o: Obj, k: string) => M.temKw(e, o, k);

function podeBloquear(e: Estado, b: Obj, d: number) {
  return b.ctrl === d && M.temTipo(e, b, 'Creature') && !b.virada && !kw(e, b, 'decaida')
    && !M.estEste(e, b, 'naoPodeBloquear', true) && !M.bloqueioProibido(e, b);
}
function bloqueiaEste(e: Estado, b: Obj, at: Obj) {                                                          // 509.1b: restrições do atacante
  for (const s of M.dadoDe(e, at).est || []) {                                             // "não pode ser bloqueada (por X)"
    if (s.modo !== 'naoPodeSerBloqueada' || s.afeta !== 'este') continue;
    let vale = !s.se;   // ev.def: "as long as defending player…" (Nightkin)
    if (s.se) try { vale = M.condicao(e, s.se, { voce: at.ctrl, este: at.id, ev: { def: b.ctrl } }); } catch (_) { vale = false; }
    if (vale && (!s.por || (M.filtroOk(s.por) && M.bate(e, b, s.por, { voce: at.ctrl, este: at.id })))) return false;
  }
  for (const [F, s] of M.estDaEquipada(e, at, 'naoPodeSerBloqueada')) {                   // Equipamento/Aura (Brotherhood Regalia)
    const c = { voce: F.ctrl, este: F.id, ev: { def: b.ctrl } };   // ev.def: "defending player controls…" (Trailblazer's Boots)
    let vale = !s.se; if (s.se) try { vale = M.condicao(e, s.se, c); } catch (_) { vale = false; }
    if (vale && (!s.por || (M.filtroOk(s.por) && M.bate(e, b, s.por, c)))) return false;
  }
  for (const s of M.dadoDe(e, b).est || [])                                               // "can't block non-Spirit creatures" (ficha do Hei Bai)
    if (s.modo === 'naoPodeBloquear' && s.afeta === 'este' && s.por && !s.se && M.filtroOk(s.por)
      && M.bate(e, at, s.por, { voce: b.ctrl, este: b.id })) return false;
  if (M.tempNoObj(e, at, 'naoPodeSerBloqueada', b)) return false;                         // efeitoTemporario (Rogue's Passage; por: Skrelv)
  if (kw(e, at, 'voar') && !kw(e, b, 'voar') && !kw(e, b, 'alcance')) return false;      // 702.9b, 702.17b
  const menor = M.ehPortador(e, at) || kw(e, at, 'furtividade');                         // 701.54c Portador, 702.118b skulk
  if ((menor && M.poder(e, b) > M.poder(e, at)) || M.sombraImpede(e, at, b)) return false;   // 702.28b sombra
  if ((kw(e, at, 'intimidar') || kw(e, at, 'medo')) && !M.temTipo(e, b, 'Artifact')) {   // 702.13b: artefato ou divide cor; medo (702.36b): artefato ou preta
    const ca = M.dadoDe(e, at).cores || '', cb = M.dadoDe(e, b).cores || '';
    if ((kw(e, at, 'intimidar') && ![...ca].some(c => cb.includes(c))) || (kw(e, at, 'medo') && !cb.includes('B'))) return false;
  }
  // caminhada de terreno (702.14c): não pode ser bloqueada enquanto o defensor controla terreno daquele tipo
  for (const x of M.kwDe(e, at)) if (x.k === 'caminhadaTerreno' && typeof x.tipo === 'string'
    && M.loteMemo('cam' + b.ctrl + x.tipo, () => M.temPeloMenos(e, { tipo: ['Land'], sub: [x.tipo], ctrl: 'voce' }, { voce: b.ctrl }, 1))) return false;
  if (M.protegeDe(e, at, M.dadoDe(e, b), b)) return false;                                     // 702.16b
  return true;
}
M.podeBloquear = podeBloquear; M.bloqueiaEste = bloqueiaEste;
// est bloqueiaMais {afeta 'este' ou filtro, qtd}: "can block an additional creature each combat" (509.1b; Brave the Sands, Foriysian Totem); somam
M.bloqueiaMais = (e: Estado, b: Obj): number => {
  let n = 0;
  for (const id of e.campo) { const F = e.objs[id];
    for (const s of M.dadoDe(e, F).est || []) if (s.modo === 'bloqueiaMais') {
      const c = { voce: F.ctrl, este: F.id };
      if (s.afeta === 'este' ? F.id !== b.id : !M.bate(e, b, s.afeta, c)) continue;
      if (s.se) try { if (!M.condicao(e, s.se, c)) continue; } catch (_) { continue; }
      n += s.qtd || 1;
    } }
  return n;
};
// 509.1c: requisitos de bloqueio ("bloqueia neste turno se puder", "bloqueia aquela criatura se puder"). Fontes: est
// deveBloquear afeta 'este' da carta e as do modificar até o fim do turno (e.temp: atk = o atacante preso na resolução).
// Devolve null (sem requisito), 'qualquer' ou a lista de atacantes (índices em meus) que cumprem.
// Ameaça (702.110b + 509.1c, máximo de requisitos sem violar restrição): bloquear o atacante com ameaça sozinho é ilegal,
// mas se outra candidata pode bloqueá-lo junto (livre ou já nele), o requisito vale — a declaração tem que levar as duas.
// Sem cands/bl (chamada de fora) o atacante com ameaça não força. Simplificação: a ajudante pode ir para outro atacante
// (aí o requisito cai), em vez de escolher a declaração com mais requisitos cumpridos.
function ajudaAmeaca(e: Estado, b: Obj, i: number, C: Combate, cands: number[], bl: Record<string, number>) {
  const at = e.objs[C.atk[i].id], d = C.atk[i].def, lim = M.limBloqueio(e, C, d), min = M.minBloq(e, at);
  if (lim !== undefined && Object.keys(bl).filter(k => +k !== b.id && bl[k] !== i).length + min > lim) return false;
  return cands.filter(c => c !== b.id && (bl[c] === undefined || bl[c] === i) && bloqueiaEste(e, e.objs[c], at)).length >= min - 1;
}
function requisitoBloqueio(e: Estado, b: Obj, meus: number[], C: Combate, cands?: number[], bl?: Record<string, number>) {
  let geral = M.estEste(e, b, 'deveBloquear', false);
  const atks: any[] = [];
  for (const t of e.temp || []) {
    if (!t.est || !M.tempTem(t, b)) continue;
    for (const s of t.est) if (s.modo === 'deveBloquear') { if (s.atk) atks.push(s.atk); else geral = true; }
  }
  if (!geral && !atks.length) return null;
  const pode = (i: number) => {
    const at = e.objs[C.atk[i].id];
    return bloqueiaEste(e, b, at) && (M.minBloq(e, at) < 2 || (!!cands && ajudaAmeaca(e, b, i, C, cands, bl!)));
  };
  const esp = meus.filter(i => atks.some(a => a.id === C.atk[i].id && a.ts === C.atk[i].ts) && pode(i));
  if (esp.length) return esp;                                      // aquele atacante, se der; senão o "se puder" geral
  if (geral && meus.some(pode)) return 'qualquer';
  return null;
}
M.requisitoBloqueio = requisitoBloqueio; M.ajudaAmeaca = ajudaAmeaca;
/** b já bloqueia e não aguenta mais este atacante: o dano de todos juntos a mata (IA básica, bloqueiaMais); bl = [bloqueador, atacante] */
M.demaisParaBloquear = (e: Estado, b: Obj, at: Obj, bl: number[][]): boolean => {
  const outros = bl.filter(x => x[0] === b.id).map(x => e.objs[x[1]]);
  if (!outros.length) return false;
  const todos = [at, ...outros], dano = todos.reduce((s, x) => s + Math.max(0, M.poder(e, x)), 0);
  return dano >= M.resistencia(e, b) || todos.some(x => M.poder(e, x) > 0 && kw(e, x, 'toqueMortifero'));
};
