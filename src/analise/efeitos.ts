// src/analise/efeitos.ts — T61: efetividade de cada carta por função, plano do comandante, ramp e terrenos. Saiu do analise.ts sem mudar o código.
import type { Carta, Analise, Dic } from './tipos';
import { C, subtypes, rolesOf, fmtD, isLand, isMdfcLand, fmt, isTutor, listPt } from './cartas';
import { perfilBanco, cmdAnima, cmdCopiaDoCemiterio, cmdUsaPressa, cmdDobrado, cmdBusca, cmdConta, cmdGastaMana, marcasBanco, pagaEntrada, barateiaASi, SIMETRICO_BOM, type Marcas } from './banco';
import { est } from './estado';
import { PLANOS, FRASE, compararPlanos, planoPorK, COMBOS, planosDaIdeia, pelosComandantes } from './planos';
import { comandanteBanco, estaticas as estaticasBanco, ehTipo as ehTipoBanco, ehSeu as ehSeuBanco } from './planos-banco';
import { bancoProprio } from '../dados/cartas';

const KWV = [['double strike', 2.5, 'golpe duplo'], ["can't be blocked except", 1.5, 'quase imbloqueável'], ["can't be blocked by more than one", 0.8, 'só um bloqueia'], ["can't be blocked", 2, 'imbloqueável'], ['flying', 1.5, 'voar'], ['trample', 1.2, 'atropelar'], ['menace', 1.2, 'ameaçar'], ['first strike', 0.6, 'iniciativa'], ['hexproof', 2, 'resistência a magia'], ["can't be the target of spells or abilities your opponents", 2, 'resistência a magia'], ['shroud', 1.6, 'manto'], ['indestructible', 1.6, 'indestrutível'], ['ward', 1, 'proteção (ward)'], ['protection from', 1.4, 'proteção contra cor'], ['lifelink', 0.5, 'vínculo com a vida'], ['vigilance', 0.3, 'vigilância']];
const EFX: Dic = {};
const custoN = (m: string) => (m.match(/\{[^}]+\}/g) || []).reduce((s, x) => s + (/^\{\d+\}$/.test(x) ? +x.slice(1, -1) : /X/.test(x) ? 0 : 1), 0);
export function efeitos(c: Carta) {
  if (EFX[c.name]) return EFX[c.name];
  const o = c.o.split('\n//\n')[0], t = c.t.split(' // ')[0];
  const aura = /Aura/.test(t) && /Enchant (creature|permanent|modified creature|creature you control)/.test(o), equip = /Equipment/.test(t);
  const eqM = o.match(/\bEquip(?: [^{\n]*)? ((?:\{[^}]+\})+)/); const eq = eqM ? custoN(eqM[1]) : 0;
  const ln = o.split('\n').filter(l => /(Enchanted|Equipped) (creature|permanent)|attached to it|enchanted creature/i.test(l)).join('\n');
  const e: Dic = { aura, equip, anexo: aura || equip, eq, boost: 0, kv: 0, diz: [] as any[], haste: false, draw: false, volta: false, engine: false, reduz: false };
  const b = ln.match(/gets \+(\d+|X)\/\+(\d+|X)/); if (b) { const n = b[1] === 'X' ? 2 : +b[1], m = b[2] === 'X' ? 2 : +b[2]; e.boost = (n + m) / 2 * (/for each land you control/.test(ln) ? 5 : /for each|where X/.test(ln) ? 2.5 : 1); e.diz.push(/for each|where X/.test(ln) ? 'força que cresce com o que está preso' : `+${b[1]}/+${b[2]}`); }
  else { const b0 = ln.match(/gets \+(\d+)\/\+0/); if (b0) { e.boost = +b0[1] / 2; e.diz.push(`+${b0[1]}/+0`); } }
  if (/\+1\/\+1 counter on (it|enchanted|equipped)/.test(ln)) { e.boost += 1; e.diz.push('marcadores ao atacar'); }
  const lnl = ln.toLowerCase(); const vistos = new Set();
  // @ts-ignore T43 (c): KWV é lista de [texto, peso, nome]: v é número
  for (const [k, v, n] of KWV) if (lnl.includes(k) && !vistos.has(n) && !(k === "can't be blocked" && /can't be blocked (except|by more)/.test(lnl))) { e.kv += v; vistos.add(n); e.diz.push(n); }
  if (/Umbra armor|Totem armor/.test(o)) { e.kv += 1.6; e.diz.push('salva a criatura de ser destruída'); }
  e.haste = /\bhaste\b/i.test(ln) || /creatures you control (have|gain) haste|creature spells you cast [^.]*haste|creatures you control [^.]*haste/i.test(o) || (/target creature (you control )?gains? haste/i.test(o) && c.v <= 1);
  if (e.haste && e.anexo) e.diz.push('ímpeto');
  e.draw = /draw (a|two|X) cards?/i.test(o); if (e.anexo && e.draw) e.diz.push('compra uma carta');
  e.volta = /return (it|this card) to its owner's hand/.test(o) && e.anexo;
  // efeitos de anexo que não são força nem palavra-chave
  if (e.anexo && /When(ever)? (enchanted|equipped) creature (or another [^,]*)?dies/.test(o)) { e.kv += 1.5; e.diz.push('devolve valor se a criatura morrer'); }
  if (e.anexo && /(enchanted|equipped) creature deals damage equal to its power|it deals damage equal to its power|deals that much damage to each opponent/i.test(o)) { e.kv += 1.6; e.diz.push('dano extra com a força da criatura'); }
  if (e.anexo && /untap all lands you control|create a Treasure|search your library for [^.]*land/.test(o)) { e.kv += 0.6; e.diz.push('gera mana'); }
  e.extra = /additional combat phase|extra combat/i.test(o);
  e.engine = !e.anexo && /Constellation|Whenever (an|another) (Aura|enchantment|Equipment)[^.]*(enters|you control)|Whenever you cast an? (Aura|enchantment|Equipment)|becomes attached|Whenever an? (Aura|Equipment) you control/i.test(o) && /draw|create|counter|Add |double [^.]*power|gets \+\d/.test(o); // Nylea's Colossus dobra a força
  e.reduz = /(Aura|Enchantment|Equipment)[^.]{0,30} spells?[^.]{0,30} cost \{\d\} less|Equip abilities[^.]* cost \{\d\} less|equip costs?[^.]* less/i.test(o);
  return (EFX[c.name] = e);
}
/** T27: o plano sai do catálogo src/analise/planos.ts. T28: a ideia manda. Ordem: (1) a ideia escrita (A.ideia) nomeia
 *  um ou mais planos → só eles; (2) senão, o palpite pelo comandante (texto e banco dele); (3) senão, nenhum plano e o
 *  quadro pede a ideia. O próprio deck nunca liga o plano: o que as cartas sugerem vai só para P.pistas. */
export function planoDe(A: Analise) {
  const o = A.cmds.map((c: Carta) => c.o.split('\n//\n')[0]).join('\n');
  const nome = A.cmds.map((c: Carta) => c.name.split(',')[0]).join(' + ') || 'o comandante';
  const mv = A.cmds.length ? Math.max(...A.cmds.map((c: Carta) => c.v)) : 0;
  const nAnexo = A.uniq.filter((c: Carta) => efeitos(c).anexo).length;
  const pb = est.semBanco ? [] : A.cmds.map((c: Carta) => perfilBanco(c.name)).filter((p): p is NonNullable<typeof p> => !!p);
  const ativos = new Set<string>(), fracos = new Set<string>(), valor: Dic<boolean | string> = {}, quer: string[] = [];
  const daIdeia = planosDaIdeia(A.ideia || '', A.tribe ? A.tribe[0] : null);
  let fonte: 'ideia' | 'comandante' | 'nenhum' = 'nenhum';
  if (daIdeia.length) { fonte = 'ideia'; for (const x of daIdeia) { ativos.add(x.k); valor[x.k] = x.valor; } }
  else {
    // T29 (c): o banco próprio de cada comandante; null = fora do banco ou com falta (esse vai para a regex de reserva)
    const banco = A.cmds.map((c: Carta) => est.semBanco ? null : comandanteBanco(c.name));
    const comFalta = A.cmds.map((c: Carta) => est.semBanco ? null : comandanteBanco(c.name, true));
    for (const pl of PLANOS) { const v = pelosComandantes(pl, { A, o, nome, mv, nAnexo, ativos, pb }, banco, comFalta); if (v) { ativos.add(pl.k); valor[pl.k] = v; } }
    if (ativos.size) fonte = 'comandante';
    // T30: o comandante que serve a um plano de lado (o gatilho é de outro plano, o efeito é deste) liga esse plano com meia força
    for (const pl of PLANOS) if (!ativos.has(pl.k) && pl.peloBancoFraco && banco.some(b => b && pl.peloBancoFraco!(b, { A, o, nome, mv, nAnexo, ativos, pb }))) fracos.add(pl.k);
    // sem plano inteiro, o de lado é o plano (Frodo: só conta a vida ganha, e a vida é o plano dele)
    if (!ativos.size && fracos.size) { for (const k of fracos) ativos.add(k); fracos.clear(); fonte = 'comandante'; }
  }
  // pistas: o que as cartas sugerem e ainda não está ligado (só texto do quadro)
  const pelasCartas = new Set<string>(), pistas: string[] = [];
  for (const pl of PLANOS) if (pl.pelasCartas({ A, o, nome, mv, nAnexo, ativos: pelasCartas, pb })) { pelasCartas.add(pl.k); if (!ativos.has(pl.k) && !fracos.has(pl.k)) pistas.push(pl.k); }
  // T30: o peso de cada plano na mistura (força pelo comandante × quanto do deck serve a ele)
  const mistura = misturar(A, { nome, mv, tribo: (valor.tribo as string) || null, nAnexo }, ativos, fracos);
  const fator = (k: string) => mistura.find(m => m.k === k)?.fator || 0;
  for (const pl of PLANOS) {
    if (ativos.has(pl.k)) quer.push(...pl.quer(nome, valor[pl.k]));
    // ramp para o comandante caro não é plano: entra depois do ataque, como antes
    if (pl.k === 'ataque' && mv >= 3) quer.push(`ramp de até ${Math.max(1, mv - 2)} mana${mv - 2 > 1 ? 's' : ''}, que põe ${nome} na mesa um turno antes`);
  }
  for (const k of fracos) quer.push(`de lado (${planoPorK(k)!.n.toLowerCase()}): ${planoPorK(k)!.quer(nome, true).join('; ')}`);
  // a frase é a do plano principal: o que mais pesa; no empate, o mais raro entre os comandantes (T65)
  const frase = FRASE.filter(k => ativos.has(k)).sort(compararPlanos(fator))[0];
  // os planos olham 'ativos'; atk/voltron/goad/tribo/ativo ficam como atalho para quem lê o plano de fora (trocas, tela, montar)
  const P: Dic = { nome, mv, atk: ativos.has('ataque'), voltron: ativos.has('voltron'), goad: ativos.has('goad'), ativo: PLANOS.some(p => p.ataca && ativos.has(p.k)), aceitaCaro: PLANOS.some(p => p.aceitaCaro && ativos.has(p.k)), nAnexo, tribo: (valor.tribo as string) || null, ativos: [...ativos], fracos: [...fracos], mistura, frase: frase ? planoPorK(frase)!.frase!(nome) : null, quer, fonte, ideiaLida: daIdeia.map(x => x.leu.trim()), pistas };
  return P;
}
/** T30: força com que o comandante (ou a ideia) liga o plano: inteira, ou meia quando ele serve ao plano de lado */
const FORCA_FRACO = 0.5;
/** com quantas cartas do deck servindo ao plano ele chega ao peso cheio */
export const ALVO_DECK = 10;
interface Mistura { k: string; forca: number; nDeck: number; pct: number; fator: number }
/** T30: a mistura de planos do deck. Peso de cada plano = força × (½ + ½ × cobertura no deck); pct soma 100 (o que a tela
 *  mostra) e fator = peso ÷ o maior (quanto o peso das cartas neste plano conta em valorPlano: o plano mais forte conta inteiro).
 *  Deck vazio (só o comandante): a cobertura é 0 e só a força decide. */
export function misturar(A: Analise, P: Dic, ativos: Set<string>, fracos: Set<string>): Mistura[] {
  const todos = new Set<string>([...ativos, ...fracos]); if (!todos.size) return [];
  const cartas = (A.uniq || []).filter((c: Carta) => !isLand(c) && !(A.cmds || []).includes(c));
  const linhas = [...todos].map(k => {
    const pl = planoPorK(k)!; let nDeck = 0;
    if (pl.pesa) for (const c of cartas) {
      let v = 0; const soma = (x: number) => { v += x; };
      pl.pesa({ A, c, P, ativos: todos, e: efeitos(c), rl: rolesOf(c), o: semLembrete(c), t: c.t.split(' // ')[0], par: () => comboPar(A, c), soma });
      if (v > 0) nDeck++;
    }
    const forca = fracos.has(k) ? FORCA_FRACO : 1;
    return { k, forca, nDeck, bruto: forca * (0.5 + 0.5 * Math.min(1, nDeck / (pl.alvo ?? ALVO_DECK))) };
  });
  const total = linhas.reduce((s, l) => s + l.bruto, 0), maior = Math.max(...linhas.map(l => l.bruto));
  const mistura = linhas.map(l => ({ k: l.k, forca: l.forca, nDeck: l.nDeck, pct: l.bruto / total, fator: l.bruto / maior }));
  const fatorDe = (k: string) => mistura.find(m => m.k === k)!.fator;
  return mistura.sort((a, b) => compararPlanos(fatorDe)(a.k, b.k));   // T65: a mesma ordem do principal
}
// que tipo de ramp a carta é, pelo texto (a etiqueta "ramp" do Scryfall junta Path to Exile, rituais, Ragavan…)
// pedra/dork/terreno: mana a mais todo turno, desde cedo; tesouro: mana guardada de uma vez; ritual: só no turno;
// condicional: depende de causar dano, de o oponente fazer algo etc.; null: não é ramp
export const TIPO_RAMP: Dic = {};
export const RAMP_N: Dic<string> = { pedra: 'pedra de mana', dork: 'criatura de mana', terreno: 'busca terreno', tesouro: 'tesouros de uma vez', ritual: 'mana só no turno', condicional: 'mana só se algo acontecer' };
export function tipoRamp(c: Carta) {
  if (!c || isLand(c)) return null;
  if (c.name in TIPO_RAMP) return TIPO_RAMP[c.name];
  const pb = est.semBanco ? null : perfilBanco(c.name);
  if (pb && !pb.falta && pb.f.has('ramp')) return (TIPO_RAMP[c.name] = pb.ramp === 'reduz' ? null : pb.ramp);
  const o = c.o.split('\n//\n')[0].replace(/\([^)]*\)/g, ''), t = c.t.split(' // ')[0], tg = c.tags; // sem o texto de lembrete (o do tesouro tem "{T}: Add")
  const tapAdd = /(^|\n)[^\n]*\{T\}[^:\n]*: Add /.test(o) && !/\{T\}, Sacrifice (this|~|it)[^:\n]*: Add/.test(o);
  const cond = /\b(Whenever|When) [^\n]*?(deals (combat )?damage|attacks|dies|an opponent|a player|you cast|you copy)[^\n]*(Treasure|Add \{|search your library for [^.]*land)/.test(o);
  let r: string | null = null;
  const pede = /(^|\n)[^\n:]*(Collect evidence|Remove (an?|one|two|three|\w+) [^:\n]*counters?|Exert|Tap an untapped|Tap (two|three|\w+) untapped)[^:\n]*: Add/i.test(o) || /: Add [^\n]*Activate only if/i.test(o);
  if (pede || /sacrifice this Aura[^\n]*\n[^\n]*When you sacrifice this Aura, search/i.test(o)) r = 'condicional'; // Ordeal of Nylea: só depois de 3 ataques
  else if (/Whenever enchanted (land|Forest|[A-Z][a-z]+) is tapped for mana, its controller adds an additional/i.test(o)) r = 'pedra'; // Wild Growth, Utopia Sprawl: mana a mais todo turno
  else if (tg.includes('ritual')) r = 'ritual';
  else if (/Sacrifice (an?|another) (creature|artifact|permanent|[A-Z][a-z]+)\b[^:\n]*: Add/.test(o)) r = null; // altar: é peça de combo, não acelera
  else if (/Sacrifice (this|~|it)[^:\n]*: Add/.test(o) && !tapAdd) r = 'tesouro';
  else if (tg.includes('land-ramp') && /Its controller may search|that player may search|each player/i.test(o)) r = null; // Path to Exile: o terreno vai para o outro
  else if ((tg.includes('mana-rock') || (/Artifact/.test(t) && !/Creature/.test(t) && tapAdd)) && !cond) r = 'pedra';
  else if ((tg.includes('mana-dork') || (/Creature/.test(t) && tapAdd)) && !cond) r = 'dork';
  else if (tg.includes('land-ramp') && /(search your library for [^.]*(land|Forest|Plains|Island|Swamp|Mountain)[^.]*(put|onto the battlefield)|put (a|up to \w+|any number of) [^.]*land cards? [^.]*onto the battlefield)/i.test(o) && !cond) r = 'terreno';
  else if (/Enchantment/.test(t) && tapAdd) r = 'pedra';
  else if (tg.includes('ramp') || tg.includes('mana-doubler') || /Treasure|Add \{/.test(o)) {
    if (cond || /Whenever|At the beginning|unless/.test(o) && !/^When [^\n]*enters/m.test(o)) r = 'condicional';
    else if (/create (a|two|three|four|X|\w+) Treasure/i.test(o)) r = 'tesouro';
    else if (tg.includes('ramp')) r = 'condicional';
  }
  return (TIPO_RAMP[c.name] = r);
}
// custo real de um ramp (19/11/2026): Everflowing Chalice custa {0}, mas cada marcador custa {2}; X (Astral Cornucopia) idem;
// Mox Diamond custa 0, mas troca um terreno da mão: adianta uma vez, não soma um terreno — conta como ramp de 2
export function custoRamp(c: Carta) {
  if (!c) return 99;
  const o = c.o.split('\n//\n')[0].replace(/\([^)]*\)/g, ''), m = c.m.split(' // ')[0]; // sem lembrete (o do tesouro tem "{T}, Sacrifice")
  const mk = o.match(/Multikicker \{(\d+)\}/); if (mk) return c.v + +mk[1];
  if (/\{X\}/.test(m)) return Math.max(2, c.v + (m.match(/\{X\}/g) || []).length); // Astral Cornucopia: X=1 custa 3
  if (trocaTerreno(c)) return Math.max(2, c.v);
  const sp = c.v === 0 && o.match(/Suspend (\d+)/); if (sp) return +sp[1] + 1;   // Sol Talisman: suspensa, só chega turnos depois
  // a mana vem de uma ativação que custa mana (Dungeoneer's Pack: {2}, {T}, sacrifica: um tesouro) ou a carta entra virada: soma no custo
  const lm = o.split('\n').find(l => /:/.test(l) && /Add \{|Treasure|Powerstone|mana of any|land card[^.]*onto the battlefield/i.test(l.split(':').slice(1).join(':')));
  const ca = lm ? custoN(lm.split(':')[0].replace(/\{[TQ]\}/g, '')) : 0;
  return c.v + ca + (/(artifact|this|~) enters tapped/i.test(o) && /Artifact/.test(c.t.split(' // ')[0]) ? 1 : 0);
}
const trocaTerreno = (c: Carta) => /discard a land card|return a land you control to its owner's hand/i.test(c.o.split('\n//\n')[0]);
// fórmula de terrenos do Frank Karsten (ChannelFireball, 2022), a que o amigo do usuário mandou:
// terrenos = 31,42 + 3,13 × custo médio das não-terrenos − 0,28 × (compra + ramp de custo ≤ 2)
// Ajustada (pedido do usuário, 19/11/2026): +1 com comandante de 6 ou mais (a fórmula só olha as 99) e
// carta de dupla face com terreno no verso vale meio terreno (na pura conta inteira).
// terrenos pelos decks médios do EDHREC (382 decks, ferramentas/calibra): só o custo médio das mágicas explica (erro médio 1,2;
// o Karsten erra 2,0 e dá ~1 a mais). Gerado por gera_meta.py.
export const TERR_EDH = { a: 31.53, b: 1.28 };
/** a carta entra no "compra + ramp de custo ≤ 2" do Karsten? (cada uma tira 0,28 terreno da conta) */
export function baratoTerreno(c: Carta): 'ramp' | 'compra' | null {
  if (isLand(c)) return null;
  if (['pedra', 'dork', 'terreno', 'tesouro'].includes(tipoRamp(c)) && custoRamp(c) <= 2 && !trocaTerreno(c)) return 'ramp';
  return c.v <= 2 && rolesOf(c).has('draw') ? 'compra' : null;
}
export const KARSTEN_BARATO = 0.28;
/** T77: custa 0, a mana vem sem pagar nada e a carta fica no campo (Mox Opal, Chrome Mox; Lotus Petal se sacrifica e não conta) */
/** T77: Mox ou Mox Diamond (troca um terreno da mão por ele): a conta de terrenos já o conta como terreno, não sai por terreno */
export const ocupaTerreno = (c: Carta) => ehMox(c) || (c.v === 0 && trocaTerreno(c) && tipoRamp(c) === 'pedra');
export const ehMox = (c: Carta) => c.v === 0 && !/\{X\}/.test(c.m) && tipoRamp(c) === 'pedra' && custoRamp(c) === 0 && !/Sacrifice/i.test(c.o.split('\n//\n')[0].replace(/\([^)]*\)/g, ''));
export function terrenosFormula(cards: Carta[], cmds: Carta[]) {
  const nonland = cards.filter((c: Carta) => !isLand(c));
  const soma = nonland.reduce((s, c: Carta) => s + c.v, 0), n = nonland.length, media = n ? soma / n : 3;
  const ramp2: any[] = [], compra2: string[] = [];
  for (const c of nonland) { const b = baratoTerreno(c); if (b === 'ramp') ramp2.push(c); else if (b === 'compra') compra2.push(c.name); }
  // T77: mana de graça que fica no campo (Mox Opal, Chrome Mox, Mox Amber) faz as vezes de um terreno inteiro, não de 0,28:
  // sem isso o Sisay (27 terrenos + 3 Moxes + Sol Ring, Mana Vault e elfos) trocava Delighted Halfling por terreno
  // Mox Diamond troca um terreno da mão por ele: não é ramp, mas ocupa a vaga de um terreno do mesmo jeito
  const mox = nonland.filter(ocupaTerreno);
  const barato = ramp2.length + compra2.length;
  const moxDesc = (1 - KARSTEN_BARATO) * ramp2.filter((c: Carta) => ehMox(c)).length + mox.filter((c: Carta) => !ramp2.includes(c)).length;
  const pura = 31.42 + 3.13 * media - KARSTEN_BARATO * barato - moxDesc;
  const cmdMV = Math.max(0, ...cmds.map((c: Carta) => c.v));
  const ajustes: any[] = [];
  if (cmdMV >= 6) ajustes.push({ v: 1, t: `comandante de ${cmdMV} manas: +1 (a fórmula só olha as 99 cartas)` });
  const ajust = pura + ajustes.reduce((s, a) => s + a.v, 0);
  const lands = cards.filter(isLand).length, mdfc = cards.filter(isMdfcLand).length;
  const edh = TERR_EDH.a + TERR_EDH.b * media;
  return { soma, n, media, ramp2: ramp2.map((c: Carta) => c.name), mox: mox.map((c: Carta) => c.name), moxDesc, compra2, barato, pura, ajust, edh, ajustes, cmdMV, lands, mdfc, temPura: lands + mdfc, temAjust: lands + mdfc * 0.5 };
}
// ---------- EDHREC: a LÓGICA da sinergia, aplicada à ideia de quem monta (19/11/2026) ----------
// No EDHREC, sinergia = % dos decks de um grupo que jogam a carta MENOS % dos decks das mesmas cores em geral.
// Usamos as páginas de TEMA por cor (json.edhrec.com/pages/tags/<tema>/<cores>.json, CORS liberado): o grupo é
/** T68: o comandante transforma a carta em criatura (Bello: artefato/encantamento 4+ vira 4/4 com pressa), lido do banco */
export const animaCmd = (A: Analise, c: Carta) => !est.semBanco && A.cmds.some(k => cmdAnima(k.name, c.name));
/** T27: quanto a carta vale para o plano do deck. O que é de um plano só está no catálogo (pesa em planos.ts); aqui fica o
 *  que vale para qualquer plano: a carta que o comandante anima, o ramp que adianta o comandante, o tutor barato, o
 *  limpa-mesa de um lado só e a carta cara num deck que quer atacar cedo. */
export function valorPlano(A: Analise, c: Carta) {
  const P = A.plano; if (!P || !c || isLand(c)) return { v: 0, why: [] as any[], peca: 0 };
  const cache = (A._vp = A._vp || {}); if (cache[c.name]) return cache[c.name];
  const e = efeitos(c), why: string[] = [], rl = rolesOf(c), o = semLembrete(c); let v = 0, peca = 0;
  const soma = (x: number, w?: string) => { v += x; if (w) why.push(w); };
  // o comandante transforma a carta em criatura (Bello: artefato/encantamento 4+ vira 4/4 com pressa): é ameaça do plano dele
  const anima = animaCmd(A, c);
  if (anima) { soma(2, `${P.nome} a transforma em criatura: além da função, ela ataca`); peca += 2; }   // T68: é peça do plano do comandante (Bello: Chimil saía por Enchantress's Presence)
  else if (!est.semBanco && A.cmds.some(k => cmdCopiaDoCemiterio(k.name, c.name))) { soma(1, `${P.nome} a traz do cemitério como criatura`); peca += 1; }   // T68: Anikthea
  // T69: o comandante faz o oponente comprar a cada mágica (Ms. Bumbleflower) e a carta paga você quando o oponente compra (Smothering Tithe): é peça
  else if (!est.semBanco && marcasBanco(c.name)?.puneCompra && A.cmds.some((k: Carta) => marcasBanco(k.name)?.opCompra)) { soma(2, `${P.nome} faz o oponente comprar, e cada carta comprada paga você`); peca += 2; }
  // T69: dá pressa ao comandante que vira para usar a habilidade (Lightning Greaves no Rin and Seri): ele age no turno em que entra
  else if (!est.semBanco && A.cmds.some(k => cmdUsaPressa(k.name, c.name))) { soma(1, `dá pressa a ${P.nome}: ele vira para usar a habilidade no turno em que entra`); peca += 1; }
  // T72: faz o gatilho do comandante disparar mais uma vez (Harmonic Prodigy no Nekusar: Prodigy → Marjhan −4,0 nos pares)
  if (!est.semBanco && A.cmds.some(k => cmdBusca(k.name, c.name))) { soma(1, `${P.nome} a busca direto para o campo: é uma das peças dele`); peca += 1; }   // T75: Sisay e as lendárias
  else if (!est.semBanco && A.cmds.some(k => cmdConta(k.name, c.name))) { soma(1, `${P.nome} conta cada uma delas: é uma das peças dele`); peca += 1; }   // T76: Unluckiest e as Auras
  if (!anima && !est.semBanco && A.cmds.some(k => cmdDobrado(k.name, c.name))) { soma(2, `${P.nome} dispara duas vezes com ela`); peca += 2; }
  if (rl.has('ramp') && P.mv >= 3 && !e.anexo) {
    const tr = tipoRamp(c), cv = custoRamp(c);
    const so = o.match(/Spend this mana only to cast (an? )?(\w+)/i);
    if ((/Powerstone/.test(o) && !/Artifact/.test(A.cmds.map(x => x.t).join(' '))) || (so && !/creature|commander/i.test(so[2]) && !A.cmds.some(x => x.t.includes(so[2])))) why.push(`a mana ${so ? 'tem restrição e' : 'de Powerstone'} não paga ${P.nome}`);
    else if (cv <= P.mv - 2 && (tr === 'condicional' || tr === 'ritual')) why.push(`a mana dele ${tr === 'ritual' ? 'some no fim do turno' : 'só vem se algo acontecer antes'}: não garante ${P.nome} um turno antes`);
    else if (cv <= P.mv - 2 && tr) soma(P.ativo ? 2 : 1, `ramp de ${cv} mana${cv > 1 ? 's' : ''}${cv !== c.v ? ' na prática' : ''}: põe ${P.nome} (custo ${P.mv}) na mesa um turno antes`);
    // tesouro que se repete com a mesa (Smothering Tithe, Monologue Tax): não acelera o comandante, mas rende todo turno (Mesa, Teysa: Tithe → Sejiri −3 ±1,4)
    else if (c.v >= P.mv && !/Creature/.test(c.t) && !anima && !est.semBanco && (perfilBanco(c.name)?.rep.has('tokens') && tr === 'condicional')) why.push(`chega junto com ${P.nome}, mas faz tesouro de novo a cada turno`);
    else if (c.v >= P.mv && !/Creature/.test(c.t) && !anima && !est.semBanco && A.cmds.some(k => cmdGastaMana(k.name) >= 3)) why.push(`chega junto com ${P.nome}, mas paga a habilidade dele (${Math.max(...A.cmds.map(k => cmdGastaMana(k.name)))} manas) todo turno`);
    else if (c.v >= P.mv && !/Creature/.test(c.t) && !anima) soma(-1.5, `ramp de ${c.v} manas chega junto com ${P.nome} e não o acelera`);
  }
  if (isTutor(c) && c.v <= 3) soma(1.5, `tutor barato: busca a peça que ${P.nome} precisa na hora certa`);
  if (rl.has('wipe') && (/\bnon-?(Vampire|Elf|Goblin|Zombie|[A-Z][a-z]+) creatures?|creatures your opponents control|each creature you don't control/.test(c.o) || (P.tribo && new RegExp('non-?' + P.tribo, 'i').test(c.o)))) soma(2, 'limpa-mesa de um lado só: tira as criaturas dos outros e poupa as suas');
  // o que cada plano ligado quer (catálogo)
  // T30: cada plano da mistura pesa na proporção dele (o mais forte inteiro); sem mistura (plano montado à mão), todos inteiros
  const ativos = new Set<string>([...P.ativos, ...(P.fracos || [])]), t = c.t.split(' // ')[0];
  const fatorDe = (k: string) => P.mistura ? (P.mistura.find((m: Mistura) => m.k === k)?.fator ?? 0) : 1;
  for (const pl of PLANOS) if (pl.pesa && ativos.has(pl.k)) {
    const f = fatorDe(pl.k); if (!f) continue;
    pl.pesa({ A, c, P, ativos, e, rl, o, t, par: () => comboPar(A, c), soma: (x: number, w?: string) => { if (pl.k !== 'tribo') peca += x * f; soma(x * f, w); } });
  }
  if (!est.semBanco) soma(pesarMarcas(A, c, P, why));   // T32: o que a carta faz com a mesa (trava, simétrico, controle)
  if (P.ativo && !P.aceitaCaro && !anima && c.v >= 5 && !(e.anexo && !est.semBanco && barateiaASi(c.name)) && !rl.has('wipe') && !e.engine && !e.extra && !(!est.semBanco && pagaEntrada(c.name)) && !(ativos.has('combates') && /untap all/i.test(c.o)) && !OVERRUN.test(o)) soma(-0.6 * (c.v - 4), `custa ${c.v}: chega tarde para um deck que quer atacar cedo`);
  // peca: só o que o pesa dos planos ligados deu (a peça do plano em si, sem ramp/tutor/marcas): é o que a troca guarda.
  // A tribo fica de fora: ser do tipo não faz da carta uma peça (na Giada todo Angel ficava guardado e a Avacyn de 8 não saía)
  return (cache[c.name] = { v, why, peca });
}

// ---------- T32: marcas da carta pesando no plano (planejamento/t32-plano.md, pedaço 5) ----------
// Pesos pequenos (±0,5), na faixa do goad; quem decide é o banco de 30, não os 4 exemplos.
const SIMETRICO_TIRA = new Set(['sacrificar', 'destruir', 'exilar']);
const NOME_TIPO: Dic<string> = { Artifact: 'artefatos', Creature: 'criaturas', Enchantment: 'encantamentos' };
/** quanto o PRÓPRIO deck sofre com uma trava que pega todos (0 = nada, 1 = mais que os outros) e o porquê */
function sofrerTrava(A: Analise, P: Dic, trava: Marcas['trava']): [number, string] {
  const semTerreno = A.cards.filter((x: Carta) => !isLand(x)), total = semTerreno.length || 1;
  const parte = (tipo: string) => semTerreno.filter((x: Carta) => x.t.split(' // ')[0].includes(tipo)).length / total;
  if (trava.modos.includes('maxAtacantes') || trava.modos.includes('naoPodeAtacar')) return P.atk ? [0.9, 'segura o seu ataque também'] : [0.2, 'segura o ataque, e este deck não vive de atacar'];
  const tipos = trava.tipos.filter(tipo => tipo !== 'Permanent');
  if (!tipos.length) return [0.5, 'pega todos por igual'];
  const maior = Math.max(...tipos.map(parte));
  return [Math.min(1, 2 * maior), `pega ${tipos.map(tipo => NOME_TIPO[tipo] || tipo).join('/')}: ${Math.round(100 * maior)}% do seu deck`];
}
function pesarMarcas(A: Analise, c: Carta, P: Dic, why: string[]): number {
  const marcas = marcasBanco(c.name); if (!marcas) return 0;
  let delta = 0;
  if (marcas.trava.quem === 'oponentes') { delta += 0.5; why.push('trava só os oponentes'); }
  else if (marcas.trava.quem === 'todos') {
    const [sofre, motivo] = sofrerTrava(A, P, marcas.trava), ajuste = Math.round(10 * (0.5 - sofre)) / 10;
    delta += ajuste; if (ajuste) why.push(`trava todos e ${ajuste > 0 ? 'você sofre menos' : 'você sofre mais'} (${motivo})`);
  }
  const bons = marcas.simetrico.filter(k => SIMETRICO_BOM.has(k)), tiram = marcas.simetrico.filter(k => SIMETRICO_TIRA.has(k));
  if (bons.length && !marcas.simetrico.includes('descartar')) {   // roda (Wheel) troca a mão de todos: neutra
    const doComandante = A.cmds.map((x: Carta) => marcasBanco(x.name)).filter(Boolean) as Marcas[];
    if (bons.includes('comprar') && doComandante.some(m => m.puneCompra)) { if (!(P.ativos || []).includes('mao')) { delta += 0.5; why.push(`cada carta que os oponentes compram paga ${P.nome}`); } }   // com o plano Punir mão, ele pesa (planos.ts)
    else if (P.goad || doComandante.some(m => m.daOponente)) { delta += 0.5; why.push(`dá a todos: ${P.goad ? 'agrada a mesa enquanto os outros brigam' : `combina com ${P.nome}, que já dá aos oponentes`}`); }
    else { delta -= 0.5; why.push('dá também a cada oponente'); }
  }
  if (tiram.length) {
    const perfil = perfilDeck(A), ajuste = perfil.fichas >= 0.5 ? 0.5 : perfil.cri > 0.4 ? -0.5 : 0;
    delta += ajuste; if (ajuste) why.push(ajuste > 0 ? 'todos perdem, e as suas fichas pagam a conta' : 'todos perdem, e você perde criatura de verdade');
  }
  if (marcas.controle === 'temporario' && P.atk) { delta += 0.5; why.push(`toma um bloqueador e ataca com ele ao lado de ${P.nome}`); }
  return delta;
}

// ---------- efetividade por função e trocas por triangulação (20/11/2026, pedido do usuário) ----------
// Sem dados de fora: a nota de cada carta em cada função sai do texto (custo, se repete ou é uma vez, se fica na mesa,
// velocidade, alcance, se é simétrica, se tem desvantagem) e a CONDIÇÃO é medida contra o deck
// (Ragavan num deck que bate cedo com ímpeto vale muito; num deck lento, pouco). Popularidade não entra.
export const EF_K = ['ramp', 'draw', 'removal', 'wipe', 'protect', 'counter'];
export const HINO = /(creatures|tokens|other [A-Z][a-z]+s?|[A-Z][a-z]+s) you control (get|have) \+|each (other )?creature (you control )?gets \+|shares a creature type|counter on each (other )?(attacking )?(creature|[A-Z][a-z]+) you control/i;
const OVERRUN_RX = /[^.\n]*creatures you control (gain [^.]*and )?get \+(X|\d)\/\+(X|\d)[^.\n]*/i;
// finalizador de mesa larga (Craterhoof, Overrun): +N/+N até o fim do turno COM atropelar, ou +X/+X pelo número de criaturas/da tribo.
// +2/+2 ou +3/+3 sem atropelar (Invasion Tactics, Rydia's Return) e X por Food/artefato não fecham o jogo.
export const OVERRUN = { test(o: string) {
  const o2 = o.split('\n').filter(l => !/^\s*[+−-]?\d+:|^\s*[+−-]X:/.test(l)).join('\n'); // habilidade de lealdade (ultimate de planeswalker) não conta
  const m = o2.match(OVERRUN_RX); if (!m || !/until end of turn/i.test(m[0] + o2)) return false; const f = m[0], pw = m[2];
  if (/trample/i.test(f)) return pw === 'X' || +pw >= 3; const x = f.match(/X is the number of (\w+) you control/i) || o2.match(/where X is the number of (\w+) you control/i);
  return pw === 'X' && !!x && !/^(Foods?|Clues?|Treasures?|artifacts?|lands?|enchantments?|permanents?|Forests?)$/i.test(x[1]); } };
export const semLembrete = (c: Carta) => c.o.split('\n//\n')[0].replace(/\([^)]*\)/g, '');
export function perfilDeck(A: Analise) {
  if (A._perfil) return A._perfil;
  const nl = A.cards.filter((c: Carta) => !isLand(c)), n = nl.length || 1;
  const front = (c: Carta) => c.t.split(' // ')[0];
  const cri = nl.filter((c: Carta) => /Creature/.test(front(c)));
  const cedo = cri.filter((c: Carta) => c.v <= 2).length, haste = nl.filter((c: Carta) => efeitos(c).haste).length;
  const evas = cri.filter((c: Carta) => /\b(Flying|Menace|Trample|Shadow|Horsemanship)\b|can't be blocked/i.test(c.o)).length;
  const P: Dic = {
    n, cri: cri.length / n,
    bate: Math.min(1, (cedo + 1.5 * haste + 0.4 * evas) / 16 + (A.plano && A.plano.atk ? 0.15 : 0)),
    feit: nl.filter((c: Carta) => /Instant|Sorcery/.test(front(c))).length / n,
    naoCri: (n - cri.length) / n,
    morre: Math.min(1, nl.filter((c: Carta) => /[Ss]acrifice (a|another) creature/.test(c.o)).length / 6 + cri.length / n * 0.5),
    fichas: Math.min(1, nl.filter((c: Carta) => /create[^.]*tokens?/i.test(c.o)).length / 12),
    nCri: cri.length,
    tri: A.tribe ? nl.filter((c: Carta) => subtypes(c).includes(A.tribe![0]) || /Changeling/.test(c.o)).length / n : 0,
  };
  P.txt = `${cri.length} criaturas, ${cedo} de até 2 manas, ${haste} fontes de ímpeto`;
  return (A._perfil = P);
}
// a condição de um gatilho, medida contra o deck: [multiplicador, porquê]
/** @returns {[number, string]} */
/** todo oponente dispara só de jogar, sem filtro nem limite por turno (Smothering Tithe, Rhystic Study, Consecrated Sphinx) */
const TODO_OPONENTE = /Whenever an opponent (draws a card|casts a spell),/i;
function condDeck(A: Analise, c: Carta, o: string): [number, string] {
  const P = perfilDeck(A), pc = (x: number) => Math.round(100 * x) + '%';
  const proprio = /\b(Haste|Dash|Flying|Menace|Trample)\b|can't be blocked/i.test(o);
  // gatilho de um tipo de criatura (Invasion Tactics: "one or more Allies"): mede quanto do deck é desse tipo
  const tp = o.match(/Whenever (?:a|an|another|one or more) (?:other )?(?:nontoken )?([A-Z][a-z]+)(?: creatures?)? you control/);
  if (tp && !/^(Creatures?|Tokens?|Artifacts?|Lands?|Equipment|Auras?|Enchantments?|Permanents?|Vehicles?)$/.test(tp[1])) {
    const w0 = tp[1], cand = [w0, w0.replace(/ies$/, 'y'), w0.replace(/ves$/, 'f'), w0.replace(/s$/, '')];
    const nl = A.cards.filter(x => !isLand(x)), f = nl.filter(x => cand.some(k => subtypes(x).includes(k)) || /Changeling/.test(x.o)).length / (nl.length || 1);
    if (!(A.tribe && cand.includes(A.tribe![0]))) return [Math.min(1, 0.1 + 1.5 * f), `só rende com ${w0}: ${pc(f)} do deck`];
  }
  if (/Equipped creature gets \+\d\/-1/.test(o) && /equipped creature dies/i.test(o)) return [1.1, 'ela mesma mata as criaturas de resistência 1'];
  if (/deals (combat )?damage to (a player|an opponent|one or more)|Whenever [^.\n]*attacks/i.test(o)) {
    const m = Math.min(1.1, 0.3 + 0.75 * P.bate + (proprio ? 0.15 : 0));
    return [m, `só rende atacando; o deck ${P.bate >= 0.6 ? 'bate cedo' : P.bate >= 0.35 ? 'bate às vezes' : 'demora a atacar'} (${P.txt})${proprio ? ' e ela mesma tem como chegar' : ''}`];
  }
  // descarte do oponente não acontece sozinho: rende com o que o próprio deck faz descartar (Waste Not, Megrim, Tinybones)
  if (/Whenever an opponent discards|opponents? discards?/i.test(o)) {
    const k = A.cards.filter((x: Carta) => x.name !== c.name && marcasBanco(x.name)?.opDescarta).length;
    return [Math.min(1, 0.15 + 0.12 * k), k ? `só rende quando um oponente descarta; o deck faz descartar com ${k} carta${k > 1 ? 's' : ''}` : 'só rende quando um oponente descarta, e o deck não faz ninguém descartar'];
  }
  if (TODO_OPONENTE.test(o)) return [1.1, 'três oponentes por rodada: rende mais de uma vez antes do seu próximo turno'];
  if (/Whenever an opponent|each opponent|opponents? (casts?|draws?)/i.test(o)) return [0.85, 'depende dos oponentes, que jogam todo turno: rende quase sempre'];
  if (/Whenever you cast (an? )?(instant|sorcery|noncreature)/i.test(o)) { const s = /noncreature/i.test(o) ? P.naoCri : P.feit; return [Math.min(1.1, 0.25 + 1.6 * s), `rende com ${/noncreature/i.test(o) ? 'mágicas que não são criatura' : 'instantâneas e feitiços'}: ${pc(s)} do deck`]; }
  if (/Whenever you cast (a|an) creature spell|Whenever (a|another) (nontoken )?creature (you control )?enters/i.test(o)) return [Math.min(1.1, 0.25 + 1.2 * P.cri), `rende com criaturas: ${pc(P.cri)} do deck`];
  if (/Whenever (a|another) creature (you control )?dies|Whenever you sacrifice/i.test(o)) return [Math.min(1.1, 0.25 + 0.9 * P.morre), `rende quando criatura morre; o deck ${P.morre >= 0.5 ? 'tem como sacrificar' : 'tem pouco sacrifício'}`];
  if (/Whenever (one or more )?tokens?|create one or more tokens/i.test(o)) return [Math.min(1.1, 0.25 + 0.9 * P.fichas), `rende com fichas; o deck ${P.fichas >= 0.5 ? 'faz muitas' : 'faz poucas'}`];
  if (A.tribe && new RegExp('Whenever (a|another) ' + A.tribe![0], 'i').test(o)) return [1, `rende com ${A.tribe![0]}, a tribo do deck`];
  return [0.6, 'depende de algo acontecer antes'];
}
// ---------- nota do ramp pelo modelo geral (19/11/2026, aprovado pelo usuário) ----------
// MEX = mana a mais × peso do turno (mana no T2 vale mais que no T6); permanente rende do turno seguinte até o T6;
// mana de uma vez só = melhor turno; × confiabilidade (criatura 0,85, ritual 0,9, condicional medida contra o deck).
// Nota = 1,15 × MEX / 2,6 (Arcane Signet = 1,15); acima de 1,3 cresce em raiz. +0,3 se põe o comandante um turno antes.
const RW = [0, 1.0, 1.0, 0.9, 0.75, 0.55, 0.4];
const rSoma = (de: number) => { let s = 0; for (let t = Math.max(1, de); t <= 6; t++) s += RW[t]; return s; };
const pT = (t: number) => RW[Math.max(1, Math.min(6, t))];
function manaDada(A: Analise, c: Carta, o: string) {
  const linha = o.split('\n').find(l => /:\s*Add/.test(l)) || '';
  const add = linha.match(/Add ((\{[^}]+\})+)/) || o.match(/Add ((\{[^}]+\})+)/);
  let g = add ? (add[1].match(/\{/g) || []).length : 0, w: string | null = null;
  if (/Add one mana/i.test(o)) g = 1; if (/Add two/i.test(o)) g = 2; if (/Add three/i.test(o)) g = 3;
  if (/adds an additional/i.test(o)) g = 1; // Wild Growth, Utopia Sprawl: o terreno dá uma a mais
  const fe = o.match(/Add [^\n]*for each ([A-Z][a-z]+|creature|artifact)/i);
  if (/for each charge counter/i.test(o)) { g = 1; w = 'um marcador de carga (pagando o reforço uma vez)'; }
  else if (fe) { const tri = A.tribe && fe[1].toLowerCase().startsWith(A.tribe![0].toLowerCase()); g = tri || /creature/i.test(fe[1]) ? 3 : 2; w = `a mana cresce com o que está na mesa (conta ${g})`; }
  else if (/Add an amount of|Add [^\n]*equal to|Add X mana/i.test(o)) { g = 2; w = 'a mana cresce com o tempo (conta 2)'; }
  const ca = linha ? custoN(linha.split(':')[0].replace(/\{[TQ]\}/g, '')) : 0;
  return { g, net: Math.max(0, g - ca), ca, w };
}
function mexRamp(A: Analise, c: Carta, tr: string | null, o: string) {
  const cv = c.v, cr = custoRamp(c), w = [`${RAMP_N[tr!]} de ${cr}${cr !== cv ? ' na prática' : ''}`];
  const cmd = (A.cmds || [])[0], C = cmd ? cmd.v : 0;
  const D = manaDada(A, c, o); if (D.w) w.push(D.w);
  let entra = Math.max(1, cv, /Multikicker/.test(o) || /\{X\}/.test(c.m) || tr === 'terreno' || tr === 'tesouro' ? cr : 0), mex = 0, conf = 1, g = 0, vez = false;
  const lAdd = o.split('\n').find(l => /:\s*Add/.test(l)) || '';
  if (/enters tapped/i.test(o) && /Artifact/.test(c.t)) entra += 1;
  const sp = cv === 0 && o.match(/Suspend (\d+)/); if (sp) entra = +sp[1] + 1;
  if (trocaTerreno(c)) { entra = Math.max(1, cr); w.push('troca um terreno da mão'); }
  if (tr === 'pedra' || tr === 'dork') {
    g = D.net; if (D.ca) w.push(`ativar custa ${D.ca}`);
    if (tr === 'dork') { conf = 0.85; w.push('é criatura: morre no primeiro limpa-mesa (×0,85)'); }
    if (trocaTerreno(c)) { g = Math.min(g, 1); vez = true; mex = pT(entra) * 1; }
    else if (/Sacrifice (this|~)/i.test(lAdd)) { g = D.g; vez = true; mex = g * pT(entra + 1); w.push('sacrifica para dar a mana: uma vez só'); }
    else if (/doesn't untap during your untap step/i.test(o)) { g = D.g; vez = true; mex = g * pT(entra) + 0.2 * g * rSoma(entra + 2); w.push('não desvira sozinha: é uma rajada de mana, desvirar custa caro'); }
    else mex = g * rSoma(entra + 1);
    if (/Discard your hand/i.test(lAdd)) { conf *= 0.35; w.push('descarta a mão inteira (×0,35)'); }
  } else if (tr === 'terreno') {
    const bf = /(two|up to two)[^.]*basic land cards?[^.]*(put them|onto the battlefield)|up to two[^.]*onto the battlefield/i.test(o) && !/put one onto the battlefield/i.test(o) ? 2 : 1;
    const mao = /into your hand/i.test(o) ? 1 : 0; g = bf;
    mex = bf * rSoma(entra + 1) + 0.5 * mao * rSoma(entra + 2); if (mao) w.push('+1 terreno na mão (vale meio)'); if (bf === 2) w.push('dois terrenos');
  } else if (tr === 'tesouro') {
    const m = o.match(/create (a|an|one|two|three|four|X|\d+)[^.]*Treasure/i);
    g = !m ? 1 : ({ a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, x: 2 })[m[1].toLowerCase()] || +m[1] || 1; vez = true;
    mex = g * pT(entra + 1); w.push('a mana vem uma vez só');
  } else if (tr === 'ritual') {
    g = Math.max(0, D.g - cv); vez = true; conf = 0.9; mex = g * pT(Math.max(cv, C - g)); w.push('a mana some no fim do turno: conta só o melhor turno');
  } else { // condicional: a condição medida contra o deck
    const [m, ww] = condDeck(A, c, o); conf = Math.min(0.85, m); w.push(ww); // nunca mais firme que criatura de mana
    g = Math.max(1, D.net || (/two basic land/i.test(o) || TODO_OPONENTE.test(o) ? 2 : 1));   // três compram por rodada; um costuma pagar
    if (/three or more [^.]*counters|sacrifice this Aura/i.test(o)) { entra += 3; w.push('a mana só chega depois de alguns turnos'); }
    mex = g * rSoma(entra + 1);
  }
  mex *= conf;
  let nota = 1.15 * mex / 2.6; if (nota > 1.3) nota = 1.3 + 0.25 * Math.sqrt(nota - 1.3);
  w.push(`rende ${fmtD(mex, 1)} manas pesadas até o T6`);
  let bonus = 0, bonusW = '';
  if (C >= 3 && g > 0 && tr !== 'condicional' && !/Powerstone|Spend this mana only/i.test(o)) {
    const t = vez ? Math.max(entra, C - g) : Math.max(entra + 1, C - g);
    if (t < C) { const P = A.plano; bonus = P && P.ativo ? 0.3 : 0.2; bonusW = `põe ${cmd.name.split(',')[0]} na mesa um turno antes (+${fmtD(bonus, 1)})`; }
  }
  return { nota, mex, bonus, bonusW, w };
}
export const EF: Dic = {};
/** o que a leitura de uma carta divide entre as funções (T61 parte 2: antes eram variáveis soltas do efetividade) */
interface Leitura {
  A: Analise; c: Carta; o: string; t: string; rl: Set<string>; cv: number;
  /** o banco próprio responde pelos detalhes (null = carta sem dado: lê o texto) */
  B: NonNullable<ReturnType<typeof perfilBanco>> | null; inst: boolean; cri: boolean;
  /** perfil do banco mesmo com `falta`: diz ao menos que funções a carta faz */
  pb: NonNullable<ReturnType<typeof perfilBanco>> | null;
  autoSac: (l: string) => boolean; rep: (rx: RegExp, k: string) => boolean; custoAdj: (x: number, d: number, mais?: number) => number;
}
export function efetividade(A: Analise, c: Carta | null): { v: Dic<number>; why: Dic<string> } {
  if (!c || isLand(c)) return { v: {}, why: {} };
  const key = A._efKey || (A._efKey = Math.random()); const cache = EF[key] || (EF[key] = {}); if (cache[c.name]) return cache[c.name];
  const L = lerCarta(A, c), v: Dic<number> = {}, why: Dic<string> = {};
  for (const [k, ler] of POR_FUNCAO) if (L.rl.has(k)) [v[k], why[k]] = ler(L);
  conferirTexto(L, v, why);
  descontarSecundarias(L, v);
  return (cache[c.name] = { v, why });
}
const POR_FUNCAO: [string, (L: Leitura) => [number, string]][] = [['ramp', efRamp], ['draw', efCompra], ['removal', efRemocao], ['wipe', efLimpaMesa], ['protect', efProtecao], ['counter', efContramagica]];
/** o X que se paga: a leitura conta "X cartas" e "X de dano" como 3, então o X custa 3 (2 cada, com dois ou mais). Sem isso a
 *  Blaze custava 1 e a Illuminate comprava 3 por 1 mana (18/12). O ramp tem conta própria (custoRamp) */
const custoX = (c: Carta) => { const n = (c.m.split(' // ')[0].match(/\{X\}/g) || []).length; return n > 1 ? 2 * n : 3 * n; };
/** custo do reforço (Kicker) quando a função só existe com ele pago: toda frase que faz aquilo fala em "kicked" */
function custoReforco(o: string, faz: RegExp) {
  const fr = o.split(/[.\n]/).filter(f => faz.test(f)); if (!fr.length || fr.some(f => !/kicked/i.test(f))) return 0;
  const m = fr[0].match(/with its ((?:\{[^}]+\})+) kicker/i) || o.match(/Kicker ((?:\{[^}]+\})+)/); return m ? custoN(m[1]) : 0;
}
function lerCarta(A: Analise, c: Carta): Leitura {
  const o = semLembrete(c), t = c.t.split(' // ')[0], rl = rolesOf(c), cv = c.v + custoX(c);
  const pb = est.semBanco ? null : perfilBanco(c.name), B = pb && !pb.falta ? pb : null;   // B: o banco responde pelos detalhes
  const inst = B ? B.inst : /Instant/.test(t) || /\bFlash\b/.test(o), cri = /Creature/.test(t);
  const autoSac = (l: string) => new RegExp('Sacrifice (this|~|' + c.name.split(',')[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'i').test(l);
  // pagar com a própria carta (Gideon's Memorial: descartar da mão) é uma vez só, como sacrificar
  const repTxt = (rx: RegExp) => o.split('\n').some(l => rx.test(l) && !autoSac(l) && !/(Discard|Exile) this card\b[^:]*:/i.test(l) && /^(Whenever|At the beginning|[^:]*\{T\}[^:]*:|[^:]*\{\d*[WUBRGC]*\}[^:]*:)/.test(l.trim()));
  const rep = (rx: RegExp, k: string) => B ? B.rep.has(k) : repTxt(rx);
  const custoAdj = (x: number, d: number, mais = 0) => x - d * Math.max(0, cv + mais - 2);
  return { A, c, o, t, rl, cv, B, pb, inst, cri, autoSac, rep, custoAdj };
}
/** redutor de custo: que parte das não-terreno do deck ele barateia (tipo escolhido = a tribo; sem tipo = metade) */
function fracReduz(A: Analise, o: string) {
  const tk = (o.match(/(Creature|Enchantment|Artifact|Instant|Sorcery|Aura|Equipment)( and \w+)? spells/i) || [])[1], nl = A.cards.filter(x => !isLand(x));
  return /chosen type/i.test(o) ? perfilDeck(A).tri : tk ? nl.filter(x => new RegExp(tk, 'i').test(x.t.split(' // ')[0])).length / (nl.length || 1) : 0.5;
}
/** redutor que barateia 40%+ do deck: é motor do tema (Etherium Sculptor num deck de artefatos), não ramp que sobra */
export const motorReduz = (A: Analise, c: Carta) => { const p = est.semBanco ? null : perfilBanco(c.name); if (!p || p.falta || p.ramp !== 'reduz') return false; if (p.reduz) return fracBanco(A, p.reduz.afeta) >= 0.4; const o = semLembrete(c); return /cost \{1\} less/i.test(o) && fracReduz(A, o) >= 0.4; };
/** as não-terreno do deck que o filtro do banco pega (tipo, subtipo, "nao"; "Card" = qualquer) */
function pegaBanco(A: Analise, af: any) {
  const lista = (v: any) => (v == null ? [] : Array.isArray(v) ? v : [v]);
  const sub = lista(af.sub), tipo = lista(af.tipo).filter((t: string) => t !== 'Card'), nao = lista(af.nao), cor = lista(af.cor);
  // cor da mágica = a do custo de mana (Nightscape Familiar: azuis e vermelhas; o resto do deck não barateia)
  const temCor = (x: Carta) => { const m = (x.m || '').split(' // ')[0]; return cor.some((k: string) => new RegExp('\\{[^}]*' + k + '[^}]*\\}').test(m)); };
  return A.cards.filter(x => !isLand(x)).filter(x => { const t = x.t.split(' // ')[0]; return (!tipo.length || tipo.some((k: string) => t.includes(k))) && (!sub.length || sub.some((k: string) => t.includes(k))) && !nao.some((k: string) => t.includes(k)) && (!cor.length || temCor(x)); });
}
/** que parte das não-terreno do deck o filtro pega (subtipo escolhido = a tribo) */
function fracBanco(A: Analise, af: any) {
  if ((Array.isArray(af.sub) ? af.sub : [af.sub]).includes('escolhido')) return perfilDeck(A).tri;
  return pegaBanco(A, af).length / (A.cards.filter(x => !isLand(x)).length || 1);
}
/** mana média que o custo alternativo de graça poupa: o valor de mana médio das que o filtro pega (até 4) */
function poupaGratis(A: Analise, af: any) { const pega = pegaBanco(A, af); return pega.length ? Math.min(4, pega.reduce((s, x) => s + (x.v || 0), 0) / pega.length) : 0; }
/** ramp: quanta mana pesada rende até o T6 (reduz custo, mana restrita, passa de dono, comandante um turno antes) */
function efRamp(L: Leitura): [number, string] {
  const { A, c, o } = L;
  const v: Dic<number> = {}, tr = tipoRamp(c), cr = custoRamp(c), w: string[] = [];
  const pr = !tr && !est.semBanco ? perfilBanco(c.name) : null, rz = pr && !pr.falta ? pr.reduz : null;
  if (rz) {
    // pelo banco: quanto tira por mágica (custo alternativo de graça = a mana média das que ele pega) × que parte do deck ele pega;
    // redutor caro chega tarde (Dracogenesis custa 8: rende pouco até o T6)
    const d = fracBanco(A, rz.afeta), q = rz.gratis ? poupaGratis(A, rz.afeta) : rz.qtd, tarde = c.v >= 4 ? Math.max(0.25, (7 - c.v) / 4) : 1;
    const sub = (Array.isArray(rz.afeta.sub) ? rz.afeta.sub : rz.afeta.sub ? [rz.afeta.sub] : []).map((x: string) => x === 'escolhido' ? (A.tribe ? A.tribe[0] : 'um tipo escolhido') : x), quais = sub.length ? sub.join('/') + ' (' + Math.round(100 * d) + '% do deck)' : Math.round(100 * d) + '% do deck';
    v.ramp = (0.2 + 0.8 * d * Math.min(3, q)) * tarde;
    w.push(rz.gratis ? `conjura de graça ${quais}, que custam ${fmtD(q)} em média` : `reduz em ${q} o custo de ${quais}`);
    if (tarde < 1) w.push(`custa ${c.v}: chega tarde (×${fmtD(tarde)})`);
    // o redutor que encolhe as suas criaturas (Heartless Summoning: -1/-1) mata as de resistência baixa: a fração que morre tira o ganho
    const bc = comandanteBanco(c.name), enc = bc ? estaticasBanco(bc).find(e => e.modo === 'continuo' && ehTipoBanco(e.afeta, 'Creature') && ehSeuBanco(e.afeta) && Number(e.r) < 0) : null;
    if (enc) {
      const B = bancoProprio(), cri = A.cards.filter(x => !isLand(x) && /Creature/.test(x.t.split(' // ')[0]) && x.name !== c.name);
      const morre = cri.filter(x => { const pt = (B[x.name] || B[x.name.split(' // ')[0]] as any)?.pt; return pt && Number(pt[1]) + Number(enc.r) <= 0; }).length / (cri.length || 1);
      if (morre > 0) { v.ramp *= Math.max(0, 1 - 2 * morre); w.push(`dá ${enc.r}/${enc.r} às suas criaturas: ${Math.round(100 * morre)}% das do deck morrem ao entrar`); }
    }
  }
  else if (!tr && /spells? you cast [^.]*cost \{1\} less/i.test(o)) { const tipo = /chosen type/i.test(o), d = fracReduz(A, o);
    v.ramp = 0.2 + 0.8 * d; w.push(`reduz em 1 o custo de ${tipo ? (A.tribe ? A.tribe![0] + ' (' + Math.round(100 * d) + '% do deck)' : 'um tipo escolhido, e o deck não é de tribo') : Math.round(100 * d) + '% do deck'}`); }
  else if (!tr) { v.ramp = 0.1; w.push('não dá mana de verdade (a etiqueta de ramp engana)'); }
  else {
    const M = mexRamp(A, c, tr, o); let x = M.nota; w.push(...M.w);
    if (/Powerstone/.test(o)) { x *= 0.5; w.push('Powerstone: a mana só paga artefato'); }
    const so = o.match(/Spend this mana only to cast (an? )?(\w+)/i); if (so && !/creature/i.test(so[2]) && !(A.tribe && so[2].startsWith(A.tribe![0]))) { x *= 0.3; w.push(`a mana só paga ${so[2]}`); }
    if (/gains control of this (artifact|permanent)/i.test(o)) { x *= 0.5; w.push('passa para outro jogador depois de usar'); }
    if (M.bonus) { x += M.bonus; w.push(M.bonusW); }
    v.ramp = x;
  }
  return [v.ramp, w.join('; ')];

}
/** quanto da carta ainda conta no plano, pela nota dela na função básica: tudo até 0,3, nada a partir de 0,9, e entre os dois cai aos poucos.
 *  Era um degrau em 0,6: a carta que perdia um pouco de nota passava a contar cheio no plano e entrava MAIS por ser pior (Glimmer Lens, 18/12) */
export const partePlano = (ef: number) => Math.max(0, Math.min(1, (0.9 - ef) / 0.6));
/** compra: quantas cartas, quantas vezes (todo turno, ativação, topo do grimório), recursão, quem mais compra */
function efCompra(L: Leitura): [number, string] {
  const { A, c, o, B, inst, rep, custoAdj } = L;
  const w: any[] = [], ref = custoReforco(o, /\bdraws? /i); let x;
  const NUM: Dic<number> = { a: 1, an: 1, one: 1, another: 1, two: 2, three: 3, four: 4, five: 5, seven: 7, x: 3 };
  const nM = o.match(/draws? (two|three|four|five|seven|X|\d+) cards/i), N0 = B ? Math.max(1, B.draw.n) : nM ? NUM[nM[1].toLowerCase()] || +nM[1] || 3 : 1;
  // recursão (devolve do cemitério para a mão) conta como compra: é carta a mais na mão
  const recT = !/draws? /i.test(o) && o.match(/[Rr]eturn (up to )?(a|an|one|another|two|three|X|\d+)? ?(other )?target [^.]*cards? from your graveyard to your hand/);
  const rec = B ? B.draw.rec && !B.draw.fase && !B.draw.atv && !B.draw.topo && !B.rep.has('draw') : !!recT;
  const N = B ? N0 : recT ? NUM[(recT[2] || 'one').toLowerCase()] || +recT[2] || 1 : N0;
  // o topo do grimório que vira carta na mão ou mágica (Twilight Prophet, Herald's Horn, Realmwalker)
  const topo = B ? B.draw.topo : /(reveal|look at) the top card[^\n]*into your hand|cast [^.]*from the top of your library/i.test(o);
  const loot = B ? B.draw.loot : /draws? (a|one) card,? then (discard|exile|put) a card/i.test(o) && N === 1;
  if (loot) { x = rep(/draw/i, 'draw') ? 0.45 : 0.2; w.push('compra e descarta: só filtra, não dá carta a mais'); }
  else if (rep(/draw|exile the top|look at the top|reveal the top/i, 'draw') || (topo && (B ? B.rep.has('draw') : /from the top of your library/i.test(o)))) {
    const lDraw = o.split('\n').filter(l => /draw|the top card|from the top of your library/i.test(l));
    const up = B ? B.draw.fase : lDraw.some(l => /^At the beginning of (your|each)/i.test(l.trim())), tap = B ? B.draw.atv : lDraw.some(l => /^[^:\n]*(\{[^}]+\}|Pay \d+ life)[^:\n]*:/.test(l.trim()));
    const estat = !up && !tap && (B ? B.draw.topo : /from the top of your library/i.test(o));
    x = up || tap || estat ? 1.25 : 1.1; w.push(up ? 'compra todo turno' : tap ? 'compra toda vez que você ativa' : estat ? 'joga do topo do grimório o tempo todo' : 'compra mais de uma vez');
    if (/chosen type/i.test(o)) { const P = perfilDeck(A), m = Math.min(1.05, 0.2 + 1.5 * P.tri); x *= m; w.push(A.tribe ? `só pega ${A.tribe![0]}: ${Math.round(100 * P.tri)}% do deck` : 'só pega o tipo escolhido, e o deck não é de tribo'); }
    else if (/creature card/i.test(o) && topo) { const P = perfilDeck(A), m = Math.min(1, 0.2 + 1.2 * P.cri); x *= m; w.push(`só pega criatura: ${Math.round(100 * P.cri)}% do deck`); }
    if (/city's blessing/i.test(o)) { x *= 0.75; w.push('só com 10 permanentes na mesa (bênção da cidade)'); }
    const at = o.split('\n').find(l => /:/.test(l) && /draw/i.test(l.split(':').slice(1).join(':')));
    if (B && tap) { const ca = B.draw.atvMana; if (ca >= 2) { x -= 0.15 * (ca - 1); w.push(`cada ativação custa ${ca}`); } if (B.draw.atvPede) { x -= 0.25; w.push('a ativação pede algo em troca'); } }
    else if (tap && at) { const ca = custoN(at.split(':')[0]); if (ca >= 2) { x -= 0.15 * (ca - 1); w.push(`cada ativação custa ${ca}`); } if (/Activate only|discard|Sacrifice an?/i.test(at)) { x -= 0.25; w.push('a ativação pede algo em troca'); } }
    if (!up && !tap && !estat) { const [m, ww] = condDeck(A, c, o); x *= m; w.push(ww); }
    if (B && B.draw.fixo >= 2) { x += 0.1 * Math.min(2, B.draw.fixo - 1); w.push(`${B.draw.fixo} cartas de cada vez`); }
    if (B && B.draw.equipar >= 2) { x -= 0.08 * (B.draw.equipar - 1); w.push(`custa ${B.draw.equipar} para equipar`); }
    x = custoAdj(x, 0.08, ref);
  } else {
    x = custoAdj(N === 1 ? 0.4 : Math.min(1.3, 0.25 + 0.3 * N), 0.07, ref); w.push(rec ? `devolve ${N > 1 ? N + ' cartas' : 'uma carta'} do cemitério para a mão` : N > 1 ? `compra ${N} de uma vez` : 'compra uma (troca a si mesma, não dá vantagem)');
    if (rec && /When [^\n]*dies/i.test(o)) { x *= 0.8; w.push('só quando ela morre'); }
    if (inst) { x += 0.1; w.push('instantânea'); }
    if (SO_MIRA_MEU.test(o)) { x *= 0.5; w.push('só compra se anular algo que mira o que é seu'); }   // Teferi's Response
  }
  if (ref) w.push(`só compra pagando mais ${ref}`);
  if (B ? B.draw.todos : /each player draws|Each player draws/.test(o)) {
    // comandante que ganha quando o oponente compra (Xyris: ficha a cada compra extra; Ms. Bumbleflower) faz da compra para todos uma peça do plano
    if (A.cmds.some(k => CMD_OP_COMPRA.test(k.o || ''))) { x *= 1.1; w.push('os oponentes compram também, e o comandante ganha com isso'); }
    else { x *= 0.6; w.push('os oponentes compram também'); }
  }
  if (/you lose \d+ life|pay \d+ life/i.test(o) && !/Whenever/.test(o)) w.push('custa vida');
  return [Math.max(0.1, x), w.join('; ')];

}
/** o comandante ganha quando um oponente compra (Xyris, Ms. Bumbleflower, Kydele não: só 'you draw') */
const CMD_OP_COMPRA = /Whenever (an opponent|a player|each opponent) draws|target opponent draws|each opponent draws/i;
/** remoção pontual: velocidade, custo, alcance (qualquer permanente × só artefato), restrições, repetição */
function efRemocao(L: Leitura): [number, string] {
  const { A, c, o, t, cv, B, inst, cri, autoSac, rep } = L;
  const w: any[] = []; let x = 1;
  if (inst) { x += 0.2; w.push('instantânea'); } else if (!cri && !/Enchantment|Artifact/.test(t)) { x -= 0.1; w.push('só no seu turno'); }
  const ativar = B && B.removal.ativar || 0, ref = custoReforco(o, /destroy|exile target|damage to|gets -|owner's hand|sacrifices/i), cvR = cv + (B && B.removal.equipar || 0) + ativar + ref;   // equipamento: só remove depois de equipar; habilidade ativada: depois de pagar a ativação
  x += cvR <= 1 ? 0.25 : cvR === 2 ? 0.15 : cvR >= 5 ? -0.3 : cvR === 4 ? -0.15 : 0; w.push(cvR !== cv ? `custa ${cv} + ${cvR - cv} para ${ativar ? 'ativar' : ref ? 'reforçar' : 'equipar'}` : `custa ${cv}`);
  // o alcance vem só das frases que removem de fato (não de "untap target permanent" num modo ao lado)
  const rem = (o.match(/[^.;\n•—]*(destroy|exile|damage to|gets -\d|-\d+\/-\d+|owner's hand|sacrifices?|fights?|shuffles it into)[^.;\n•—]*/gi) || []).join(' | ');
  const R = B && B.removal, COR: Dic<string> = { W: 'branco', U: 'azul', B: 'preto', R: 'vermelho', G: 'verde', white: 'branco', blue: 'azul', black: 'preto', red: 'vermelho', green: 'verde' };
  const cor = R ? (R.cor ? [R.cor, R.cor, R.cor[0]] : null) : rem.match(/if (it's|it is) (white|blue|black|red|green)|target (white|blue|black|red|green) (permanent|creature)/i);
  if (cor) { x -= 0.6; w.push(`só pega ${R ? COR[R.cor[0]] || R.cor : COR[(cor[2] || cor[3]).toLowerCase()]}`); }
  else if (R ? R.alcance === 'permanente' : /target (nonland )?permanent(?! with)/i.test(rem)) { x += 0.25; w.push('pega qualquer permanente'); }
  else if (R ? R.alcance === 'criaturaMais' : /target (creature or planeswalker|artifact, creature|creature, artifact|artifact or creature|creature or artifact)/i.test(rem)) x += 0.1;
  else if (R ? R.alcance === 'artenc' : !/target (\w+ )?creature|any target|each creature/i.test(rem) && /target (non-?\w+ )?(artifact|enchantment)/i.test(rem)) { x -= 0.55; w.push('só artefato ou encantamento'); }
  if (R && R.danoConta) { x -= 0.1; w.push('o dano depende da sua mesa'); }
  if (R ? R.compensa : /(its controller|its owner|they) [^\n]*reveal[^\n]*onto the battlefield/i.test(o)) { x -= 0.35; w.push('o dono pode ganhar outra permanente no lugar'); }
  const sacL = o.split('\n').find(l => autoSac(l) && /destroy|exile|damage/i.test(l)); if (sacL && /:/.test(sacL)) { const ca = custoN(sacL.split(':')[0]); if (ca + cv >= 4) { x -= 0.15; w.push(`no total custa ${ca + cv}`); } }
  if (R ? R.restrito : /with (power|mana value|toughness) \d+ or (less|greater)|tapped creature|attacking (creature|or blocking)|blocking creature|target non(black|white|artifact|Elf|[A-Z][a-z]+) creature/i.test(o)) { x -= 0.3; w.push('só pega alguns alvos'); }
  const dn = R ? (R.dano && R.dano < 99 ? [String(R.dano), String(R.dano)] : null) : o.match(/deals (\d+) damage to (any )?target/i); if (dn && (R || !/X damage/.test(o))) { const f = +dn[1] <= 1 ? 0.5 : +dn[1] === 2 ? 0.75 : +dn[1] === 3 ? 0.9 : 1; if (f < 1) { x *= f; w.push(`só ${dn[1]} de dano`); } }
  if (/if (another|a) [^.]*with the same name/i.test(o)) { x -= 1; w.push('só funciona com outra de mesmo nome na mesa (quase nunca)'); }
  if (R ? R.soMao : /[Rr]eturn target [^.]*to its owner's hand/.test(o) && !/[Dd]estroy|[Ee]xile target/.test(o)) { x -= 0.35; w.push('só devolve para a mão'); }
  if (R ? R.edito : /(each|target|that) (opponent|player) sacrifices/i.test(o) && !/target (creature|permanent)/i.test(o)) { x -= 0.25; w.push('o oponente escolhe o que perde'); }
  if (R ? R.todosSacrificam : /each player's upkeep|each player sacrifices/i.test(o)) { const nt = o.match(/sacrifices an? non-?(\w+) creature/i), poupa = nt && A.tribe && nt[1].toLowerCase().startsWith(A.tribe![0].toLowerCase().slice(0, 3));
    if (poupa) w.push(`só os oponentes perdem: o deck é ${A.tribe![0]}, a tribo poupada`); else { x -= 0.4; w.push('você também sacrifica'); } }
  const bl = /\bblights? \d/i.test(o); if (bl) w.push('põe −1/−1 numa criatura que o oponente escolhe');
  if (ativar < 5 && rep(/destroy|exile|damage|-\d+\/-\d+|sacrifices/i, 'removal') && (B || !/^When [^\n]*enters/m.test(o))) { x += 0.3; w.push('remove mais de uma vez'); }
  else if (cri && /When [^\n]*enters/.test(o)) { x += 0.1; w.push('deixa um corpo na mesa'); }
  const linR = o.split('\n').find(l => /destroy|exile target|damage to (any )?target/i.test(l)) || ''; if (/^Whenever/.test(linR.trim())) { const [m, ww] = condDeck(A, c, linR); x *= Math.min(1, m); w.push(ww); }   // condição nunca deixa a remoção melhor que a sem condição
  if (bl) x = Math.min(x, 0.7);
  return [Math.max(0.2, Math.min(1.6, x)), w.join('; ')];

}
/** limpa-mesa: só de um lado, poupa a tribo, dano baixo, sobrecarga; o simétrico pesa pelas suas criaturas */
function efLimpaMesa(L: Leitura): [number, string] {
  const { A, o, cv, B, inst } = L;
  const w: any[] = []; let x = 1; const P = perfilDeck(A);
  const fr = (o.match(/[^.\n]*(destroy all|exile all|damage to each|each creature|all creatures|sacrifices? (a|all|each)|-\d+\/-\d+|-X\/-X)[^.\n]*/i) || [o])[0];
  const lado = B ? B.wipe.lado || !!(A.tribe && B.wipe.naoSub.some(s => s.toLowerCase().startsWith(A.tribe![0].toLowerCase().slice(0, 4)))) : /(creatures?|nonland permanents|permanents) your opponents control|each creature you don't control|non-?(Vampire|Elf|Goblin|Zombie|Human|Dragon|Angel|[A-Z][a-z]+) creatures|each opponent sacrifices/i.test(fr) || (A.tribe && new RegExp('non-?' + A.tribe![0], 'i').test(fr));
  const ov = o.match(/Overload ((\{[^}]+\})+)/), cvW = ov ? custoN(ov[1]) : cv;
  if (ov) { x += 0.15; w.push(`com sobrecarga custa ${cvW} e pega todas; sem ela é remoção pontual de ${cv}`); }
  const tribo = /aren't of the chosen type|isn't of the chosen type/i.test(fr);
  if (tribo && A.tribe) { x += 0.5; w.push(`você escolhe ${A.tribe![0]}: poupa a sua tribo`); }
  const dano = B ? (B.wipe.dano ? [String(B.wipe.dano), String(B.wipe.dano)] : null) : fr.match(/deals (\d+) damage to each/i); if (dano && +dano[1] <= 2) { x *= 0.55; w.push(`só ${dano[1]} de dano: mata as pequenas`); }
  if (lado) { x += 0.5; w.push('só de um lado: poupa as suas'); }
  else if (!(tribo && A.tribe) && (ov || tribo || B || /all creatures|each creature|all nonland permanents|all permanents|each player sacrifices/i.test(fr))) { x *= Math.max(0.35, 1.25 - 1.1 * P.cri); w.push(`simétrico: leva junto as suas ${P.nCri} criaturas`); }
  x += cvW <= 4 ? 0.1 : cvW >= 6 ? -0.2 : 0; if (inst) { x += 0.15; w.push('instantânea'); }
  return [Math.max(0.2, x), w.join('; ')];

}
/** proteção: instantânea, barata, protege todas, fica na mesa */
function efProtecao(L: Leitura): [number, string] {
  const { o, t, cv, B, inst, c } = L;
  const w: any[] = []; let x = 0.9;
  if (inst) { x += 0.15; w.push('responde na hora'); }
  // T70: de graça quando o seu comandante está na mesa (Deflecting Swat, Fierce Guardianship): conta como custo 0
  const gratisComCmd = !!B && ((bancoProprio()[c.name] as any)?.est || []).some((e: any) => e.modo === 'custoAlternativo' && e.gratis && !e.pagar && JSON.stringify(e.se || {}).includes('"comandante":true'));
  if (gratisComCmd) { x += 0.2; w.push('de graça com o seu comandante na mesa'); }
  else x += cv <= 1 ? 0.2 : cv >= 4 ? -0.2 : 0;
  if (B ? B.protect.todas : /(creatures|permanents) you control (gain|have|get)|each creature you control/i.test(o)) { x += 0.25; w.push('protege todas as suas'); }
  const vira = viraAnula(o);
  if (vira) { x -= 0.5; w.push('protege uma vez só, ao virar para cima'); }   // Voidmage Apprentice
  else if (B ? B.protect.fica || (/Equipment/.test(t)) : /Equipment/.test(t) || (!/Instant|Sorcery/.test(t) && !/until end of turn/.test(o))) { x += 0.25; w.push('fica na mesa e protege sempre'); }
  if (/Counter target [^.]*that targets a land you control/i.test(o)) { x -= 0.6; w.push('só protege terreno'); }   // Teferi's Response
  return [Math.max(0.2, x), w.join('; ') || 'proteção de uma vez'];

}
/** só anula ao virar para cima: devolve o custo de verdade, 3 para baixar mais a metamorfose (Voidmage Apprentice: 7); 0 = não é o caso */
const viraAnula = (o: string) => { const m = /turned face up, counter target/i.test(o) && o.match(/Morph ((?:\{[^}]+\})+)/); return m ? 3 + custoN(m[1]) : 0; };
/** anula só o que mira algo seu */
const SO_MIRA_MEU = /Counter target [^.]*that targets/i;
/** contramágica: custo, se o oponente pode pagar, só alguns tipos, de graça */
function efContramagica(L: Leitura): [number, string] {
  const { o, B } = L;
  const vira = viraAnula(o), cv = vira || L.cv;
  const w: any[] = []; let x = vira ? 0.8 : 1;
  // T71: faixa de custo (a de 1 deixa mana para o resto do turno; a de 3 já trava o turno de quem segura)
  x += cv <= 1 ? 0.35 : cv === 2 ? 0.2 : cv === 3 ? 0 : -0.25; w.push(`custa ${cv}`);
  if (B ? B.counter.pagavel : /unless its controller pays/i.test(o)) { x -= 0.35; w.push('o oponente pode pagar'); }
  if (B ? B.counter.restrito : /Counter target (noncreature|creature|instant|sorcery|artifact|enchantment|activated|triggered)/i.test(o)) { x -= 0.2; w.push('só alguns tipos'); }
  if (SO_MIRA_MEU.test(o)) { x -= 0.5; w.push('só anula o que mira algo seu'); }   // Teferi's Response, Keep Safe
  if (/rather than pay|without paying/i.test(o)) { x += 0.2; w.push('pode sair de graça'); }
  return [Math.max(0.2, x), w.join('; ')];

}
/** o texto tem que fazer a função de verdade (as etiquetas juntam muito engano); só para carta sem banco */
function conferirTexto(L: Leitura, v: Dic<number>, why: Dic<string>) {
  const { o, B, pb } = L;
  const FAZ: Dic<RegExp> = { ramp: /Add \{|Add an amount of|adds an additional|Add (one|two|three|X|that much) mana|mana of any|Treasure|Powerstone|search your library for [^.]*(land|Forest|Plains|Island|Swamp|Mountain)|lands? cards? [^.]*onto the battlefield|costs? \{\d\} less|play an additional land/i, draw: /draws? (a|an|two|three|four|five|seven|X|\d+) cards?|draw cards|exile the top [^.]*(you may (play|cast))|put (it|that card|them) into your hand|cast [^.]*from the top of your library|[Rr]eturn [^.]*from your graveyard to your hand/i, removal: /destroy target|exile target|shuffles it into|on the (top|bottom) of (its owner's|their) library|damage to (any )?target|damage to (each|up to)|target [^.]*gets -\d|fights?|return target [^.]*owner's hand|sacrifices? (a|an) (non-?[\w-]+ )?(creature|permanent)|counters? on target|\bblights? \d/i, protect: /hexproof|indestructible|shroud|protection from|phases? out|[Pp]revent all (combat )?damage|[Cc]ounter target|[Rr]egenerate|\bward\b|can't be the target/i, counter: /[Cc]ounter target/ };
  // o banco com `falta` ainda sabe a função (Galvanic Discharge: dano igual à energia). Ramp não (T76): mana em carta com falta é
  // verso de terreno ou condicional (Tarrian's Journal entrava como ramp e derrubava Teysa 5,0 → 2,0 e Wilhelt 6,0 → 3,5)
  for (const k in FAZ) if (!B && v[k] != null && !(pb && k !== 'ramp' && pb.f.has(k)) && !FAZ[k].test(o))
    { v[k] = 0.15; why[k] = 'a etiqueta diz que faz, mas o texto não mostra o efeito'; }
}
/** a função principal vale cheia; as outras valem 60% (ou nada, se a carta é modal: faz uma OU outra) */
function descontarSecundarias(L: Leitura, v: Dic<number>) {
  const { o, autoSac } = L;
  const ks = Object.keys(v).sort((a, b) => v[b] - v[a]);
  const modal = /Choose one|choose one —/i.test(o) || o.split('\n').filter(l => autoSac(l) && /:/.test(l)).length >= 2;
  ks.slice(1).forEach(k => { v[k] = modal ? 0 : v[k] * 0.6; });
}
export const efMax = (A: Analise, c: Carta) => Math.max(0, ...Object.values<number>(efetividade(A, c).v));
// quanto vale a i-ésima carta de uma função (0 = a melhor): cheia até o mínimo da faixa, cai até 0,25 no máximo, quase nada acima
export function precisa(r: { lo: number; hi: number }, i: number) { if (i < r.lo) return 1; if (i < r.hi) return 1 - 0.75 * (i - r.lo + 1) / (r.hi - r.lo + 1); return 0.08; }
export const PESO_K: Dic<number> = { ramp: 1, draw: 1, removal: 1, wipe: 0.8, protect: 0.8, counter: 0.7, lands: 1.2, plano: 1, corpos: 0.8 };
// deck que ganha atacando precisa de criaturas na mesa: abaixo de 20 cada corpo pesa cheio
export const USA_CORPOS = false;
export const REF_CORPOS = { k: 'corpos', n: 'Criaturas (o deck ganha atacando)', lo: 20, hi: 28 };
// pares que fecham laço, lidos do texto: ganhar vida → oponente perde, e oponente perde → você ganha (Sanguine Bond + Exquisite Blood)
const COMBO_RX = [[/Whenever you gain life[^.]*(opponent|each opponent)[^.]*loses?/i, /Whenever an opponent loses life[^.]*you gain|Whenever an opponent loses life, you gain/i]];
export function comboPar(A: Analise, c: Carta) {
  for (const [a, b] of COMBOS) { const outro = c.name === a ? b : c.name === b ? a : null; if (outro && A.uniq.concat(A.cmds).some(x => x.name === outro)) return outro; }   // T27 #34: par conhecido, por nome
  const o = semLembrete(c);
  for (const [a, b] of COMBO_RX) { const outro = a.test(o) ? b : b.test(o) ? a : null; if (!outro) continue; const p = A.uniq.concat(A.cmds).find(x => x.name !== c.name && !isLand(x) && outro.test(semLembrete(x))); if (p) return p.name; }
  return null;
}
/** o banco diz que a carta fecha o jogo sozinha: dano/perda de vida em cada oponente que se repete (Tezzeret, Master of the Bridge) */
export const fechaJogo = (c: Carta) => { const p = est.semBanco ? null : perfilBanco(c.name); return !!(p && !p.falta && p.fim); };
// 'plano' = as vagas que sobram para o que faz o deck ganhar: ameaças, peças que o comandante usa, cartas do plano.
// Toda não-terreno entra nessa fila com a nota dela no plano; as 25 melhores contam cheio.
export function efPlano(A: Analise, c: Carta) {
  if (!c || isLand(c)) return 0; const rl = rolesOf(c), vp = valorPlano(A, c).v;
  let x = 0.35 + 0.3 * vp + (A.cmdSupport.includes(c.name) ? 0.35 : 0) + (rl.has('wincon') ? 0.4 : rl.has('threat') ? (/Planeswalker/.test(c.t.split(' // ')[0]) ? 0.15 : 0.4) : 0) + (A.plano && A.plano.voltron && efeitos(c).anexo ? 0.3 : 0);
  const par = comboPar(A, c); if (par) x += 1.1; // metade de um laço que ganha o jogo (lido do texto das duas)
  if (isTutor(c)) x += c.v <= 2 ? 0.7 : 0.4; // tutor: vira a peça que falta
  // pagamento: o gatilho bate com o que o deck faz (fichas, criaturas entrando, ataques) e o efeito fecha o jogo
  const o = semLembrete(c);
  const hino = HINO.test(o);
  const dreno = /Whenever[^\n]*(damage to (each opponent|the player|that player|target opponent|any target|defending player)|loses? \d+ life|each opponent loses)|double the damage|deals that much damage/i.test(o);
  // motor ou fim de jogo (o dreno lido do texto já paga abaixo: não conta duas vezes)
  if (['amplify', 'extra', 'wincon', 'copy'].some(k => rl.has(k)) || (rl.has('drain') && !dreno && !hino)) x += 0.3;
  const fimB = fechaJogo(c); if (fimB && !dreno && !hino) x += 0.6;   // dreno em cada oponente que se repete (lealdade +, ativada): o banco lê
  if (hino || dreno) { const [m] = hino && !/Whenever/i.test(o) ? [Math.min(1, 0.4 + 1.2 * perfilDeck(A).cri)] : condDeck(A, c, o); x += 0.6 * Math.min(1, m); }
  if (A.noRole.includes(c.name) || A.bodyOnly.includes(c.name)) x -= 0.3;
  // deck de tribo: criatura de fora da tribo que não conversa com o comandante é só um corpo
  // (finalizador e quem dá força a todas, como Craterhoof, ficam fora do corte)
  const fim = fimB || ['wincon', 'amplify', 'extra'].some(k => rl.has(k)) || OVERRUN.test(o);
  if (OVERRUN.test(o)) x += 0.4 + 0.6 * Math.min(1, perfilDeck(A).cri * 2); // fecha o jogo com a mesa larga
  if (A.tribe && /Creature/.test(c.t.split(' // ')[0]) && !subtypes(c).includes(A.tribe![0]) && !/Changeling/.test(c.o || '') && vp < 0.5 && !A.cmdSupport.includes(c.name) && !fim) x *= 0.45;
  // planeswalker que não conversa com o deck: rende pouco numa mesa de criaturas
  // voltron: o deck ganha com o comandante armado; criatura que não arma, não protege nem conversa com ele é só mais um corpo
  if (A.plano && A.plano.voltron && /Creature/.test(c.t.split(' // ')[0]) && vp < 0.5 && !A.cmdSupport.includes(c.name) && !fim && !efeitos(c).anexo) x *= 0.6;
  if (/Planeswalker/.test(c.t.split(' // ')[0]) && vp < 0.5 && !A.cmdSupport.includes(c.name) && !fim) x *= 0.6;
  const motorR = motorReduz(A, c); if (motorR) x += 0.3;   // barateia boa parte do deck: peça do tema
  if (!fimB && !motorR) x *= 0.4 + 0.6 * partePlano(efMax(A, c)); // o valor desta já conta na função básica (menos a que fecha o jogo: isso a função básica não mede)
  return Math.max(0, Math.min(1.6, x));
}
// ---------- sinergia com o tema (20/11/2026) ----------
// Sem comandante: só o TEMA do deck (a ideia escolhida; sem ideia, o tema que o próprio deck mostra).
// sinergia-db.js (gerada do banco próprio por ferramentas/sinergia/do_banco.py) diz o que cada carta ALIMENTA e CONSOME; a fórmula é uma só para todo tema.
// nota numa função = mín(efetividade; TETO_EF) + S_tema + S_deck. Acima do teto, ser mais rápida não soma (Signet = Sol Ring),
// então a carta que conversa com o tema ganha da pedra genérica. PORTA_EF: abaixo disso a carta não entra só pela sinergia.
