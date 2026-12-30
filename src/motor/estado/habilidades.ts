// src/motor/estado/habilidades.ts — parte de estado.ts (dividido em 01/12/2026; ver MAPA.md).
import { M, type Atacante, type Ativada, type Ctx, type Dado, type Estado, type Estatica, type Obj, type PalavraChave } from '../nucleo';
type Aberto = { [campo: string]: any };   // o.anim e os níveis da Classe ainda sem tipo próprio
import { NADA, TRAVA, afeta } from './base'; import { fichaEternizar, kwCemDada } from '../pilha/flash-dado';
import { camadas, fontesCont, fontesFora, lendoCamada, perdeu } from './dados';
import { equiparDe } from './jogo'; import { comEquipDado } from './equipar-dado'; import { daGatEv } from './gat-ev';

/** palavras-chave do objeto: as da carta (ou face/ficha) e as dadas pelas camadas (CR 613.1f) */
// CR 122.1b: marcador de palavra-chave dá a palavra-chave (Luminous Broodmoth põe "flying"; sem isso a que voltou voltava de novo)
const MARC_KW: Record<string, string> = { flying: 'voar', 'first strike': 'primeiroAtaque', 'double strike': 'golpeDuplo', deathtouch: 'toqueMortifero', haste: 'pressa', hexproof: 'antimagia',
  indestructible: 'indestrutivel', lifelink: 'vinculoVida', menace: 'ameaca', reach: 'alcance', trample: 'atropelar', vigilance: 'vigilancia' };
M.MARC_KW = MARC_KW;
// perda com tipo: "perde caminhada no pântano" (Urborg) tira só {k:'caminhadaTerreno',tipo:'Swamp'}; sem tipo tira todas (Hammerheim)
M.kwTira = (x: PalavraChave) => (x.tipo ? x.k + ':' + x.tipo : x.k);
M.kwTirada = (k: string, x: PalavraChave) => k === x.k || k === x.k + ':' + x.tipo;
// Camada 6 em ordem de timestamp (CR 613.7, 613.1f): "perde X" só tira o X dado antes dele (impresso, estática de fonte
// mais velha, efeito de resolução anterior); o X dado depois (Heroic Intervention depois da Shadowspear) fica.
// Perdas: estática tiraKw (ts da fonte, Colossus Hammer) e o.anim.tiraKw (tE da resolução, Shadowspear).
// TRAVA.KW_PARC: palavras-chave de o enquanto a camada 6 decide quem um filtro com kw afeta (613.8a, Sephara)
M.kwDe = (e, o) => {
  if (TRAVA.KW_PARC && TRAVA.KW_PARC.o === o) return TRAVA.KW_PARC.kw;
  const d = M.dadoDe(e, o); let b = d.kw || []; const C: any = camadas(e, o, undefined, true), c = C.kw;
  const tiras: [string, number][] = (C.tira || []).map((k: string, i: number) => [k, C.tiraTs[i]]);
  const anim = o.anim && o.zona === 'campo' ? o.anim.filter((a: Aberto) => a.ts === o.ts) : [];
  for (const a of anim) if (a.tiraKw) for (const k of a.tiraKw) tiras.push([k, a.tE || 0]);
  if (tiras.length) {
    const tsAnim = new Map<any, number>(); for (const a of anim) if (a.kw && !a.semHab) for (const x of a.kw) tsAnim.set(x, a.tE || 0);
    const vive = (x: PalavraChave, t: number) => !tiras.some(([k, T]) => M.kwTirada(k, x) && t < T);
    b = b.filter((x: PalavraChave) => vive(x, tsAnim.get(x) || 0)).concat(c.filter((x: PalavraChave, i: number) => vive(x, C.kts[i] || 0)));
  } else if (c.length) b = b.concat(c);
  // marcador de palavra-chave (122.1b): perdeu tudo, o marcador fica e a palavra-chave não; a perda de uma palavra-chave
  // não tira a do marcador (o momento em que o marcador foi posto não é guardado)
  if (o.zona === 'campo' && o.marc && !perdeu(e, o)) for (const m in o.marc) if (o.marc[m] > 0 && MARC_KW[m]) b = b.concat([{ k: MARC_KW[m] }]);
  b = M.barrarKw(b, tiras); for (const a of anim) if (a.barraKw) b = b.filter((x: PalavraChave) => !a.tiraKw.some((k: string) => M.kwTirada(k, x)));   // "can't have or gain" (Arcane Lighthouse)
  return M.comSuspeita(e, o, o.zona === 'pilha' && !o.hab ? b.concat(M.kwDadasNaPilha(e, o)) : b); };   // fx/extra.ts; pilha: pilha/kw-dadas.ts
// a palavra-chave k pode vir das camadas (estática contínua do campo ou de fora, efeito "neste turno", efeito de
// resolução em e.temp)? Se não pode, o kwDe de um objeto só a tem se o dado dele já tem (as camadas só somam a de lá
// e tiram; marcador só dá as de MARC_KW). Por lista de fontes (I.l) a resposta é guardada.
const KWP = new WeakMap<object, Map<string, boolean>>();
const kwEm = (l: PalavraChave[] | undefined, k: string) => { if (l) for (const x of l) if (x.k === k) return true; return false; };
M.kwCamadaPode = (e: Estado, k: string) => {
  const l = fontesCont(e).l; let m = KWP.get(l); if (!m) KWP.set(l, m = new Map());
  let v = m.get(k); if (v === undefined) m.set(k, v = l.some(([, s]) => kwEm(s.kw, k)));
  if (v) return true;
  for (const [, s] of fontesFora(e)) if (kwEm(s.kw, k)) return true;
  if (e.efTemp) for (const t of e.efTemp) for (const s of t.est) if (s.modo === 'continuo' && kwEm(s.kw, k)) return true;
  if (e.temp) return kwTemp(e.temp).has(k);
  return false;
};
// palavras-chave que o e.temp dá (como o somaTemp: o e.temp só cresce no turno, o índice só acrescenta); antes cada
// kwCamadaPode lia o e.temp inteiro (um "+1/+0 até o fim do turno" por Goblin atacante = O(n²) no combate)
const KW_T = new WeakMap<any[], { n: number; s: Set<string> }>();
function kwTemp(temp: any[]) {
  let I = KW_T.get(temp);
  if (!I || I.n > temp.length) KW_T.set(temp, I = { n: 0, s: new Set() });
  for (; I.n < temp.length; I.n++) for (const x of temp[I.n].kw || []) I.s.add(x.k);
  return I.s;
}
const KW_MARC = new Set(Object.values(MARC_KW)); M.kwMarcPode = (k: string) => KW_MARC.has(k);
// "cada card de Sliver na sua mão tem ciclo de Sliver {3}" (Homing Sliver; ninjutsu: Satoru Umezawa): as camadas só olham o campo,
// então a palavra-chave dada à mão (afeta.zona 'mao') vira a ativada aqui, só para os cards do controlador da fonte
const ehNaMao = (x: PalavraChave) => ehCiclo(x) || x.k === 'ninjutsu' && !!x.custo;
const cicloNaMao = (e: Estado, o: Obj) => { const r: any[] = [];
  for (const [id, s] of fontesCont(e).l) {
    if (!s.afeta || typeof s.afeta !== 'object' || s.afeta.zona !== 'mao' || !(s.kw || []).some(ehNaMao)) continue;
    const F = e.objs[id]; if (!F || F.ctrl !== o.dono || !M.bate(e, o, s.afeta, { voce: F.ctrl, este: id })) continue;
    for (const x of s.kw) if (ehCiclo(x)) r.push(cicloDe(x)); else if (ehNaMao(x)) r.push(ninjutsuDe(x)[0]);
  }
  return r;
};
/** habilidades ativadas: as da carta, as de equipar (palavra-chave) e as dadas pelas camadas, nessa ordem (k estável) */
const ATV_CARTA = new WeakMap<object, any[]>();   // atv da carta + equipar, por dado (não muda na partida)
// ciclar N (CR 702.29a): "[custo], descarte esta carta: compre um card", ativada da mão. O descarte dispara 'descarta'.
const CICLAR = new WeakMap<object, any>();
const ciclarDe = (kw: PalavraChave) => {
  let a = CICLAR.get(kw);
  if (!a) CICLAR.set(kw, (a = { custo: { mana: kw.custo || {}, descartarEste: true }, zona: 'mao', _ciclar: true, fx: [{ op: 'comprar', quem: 'voce', qtd: 1 }] }));
  return a;
};
// ciclo de tipo (CR 702.29e/f): "[custo], descarte esta carta: procure no grimório um card [tipo], revele, ponha na mão,
// embaralhe". É ciclar (dispara 'cicla'). tipo é tipo de card (Creature…) ou subtipo (Plains, Wizard, Sliver).
const TIPO_DE_CARD = new Set(['Creature', 'Artifact', 'Enchantment', 'Land', 'Planeswalker', 'Battle', 'Instant', 'Sorcery']);
const cicloTipoDe = (kw: PalavraChave) => {
  let a = CICLAR.get(kw);
  if (!a) CICLAR.set(kw, (a = { custo: { mana: kw.custo || {}, descartarEste: true }, zona: 'mao', _ciclar: true,
    fx: [{ op: 'buscar', f: TIPO_DE_CARD.has(kw.tipo) ? { tipo: [kw.tipo] } : kw.tipo === 'Basic' ? { tipo: ['Land'], super: ['Basic'] } : { sub: [kw.tipo] }, qtd: 1, para: 'mao', revelar: true }, { op: 'embaralhar', quem: 'voce' }] }));
  return a;
};
// tripular N (CR 702.122a): "vire criaturas desviradas que você controla com poder total N ou mais: este Veículo vira
// criatura artefato até o fim do turno" (velocidade de instantâneo)
const TRIP = new WeakMap<object, any>();
const tripularDe = (kw: PalavraChave) => {
  let a = TRIP.get(kw);
  if (!a) TRIP.set(kw, (a = { custo: { virarOutros: { f: { tipo: ['Creature'] }, poder: kw.n, tripular: true } }, _tripular: true, fx: [{ op: 'animar', em: 'este', tipos: ['Artifact', 'Creature'], dura: 'fimDoTurno' }, { op: 'tripulada' }] }));   // 702.122c: fica tripulado ao resolver
  return a;
};
// selar N (CR 702.171a): "vire outras criaturas desviradas suas com poder total N ou mais: esta Montaria fica selada até o
// fim do turno. Só como feitiço." (o.selada {ts, t}: mudou de zona ou passou o turno, não está mais)
const SELA = new WeakMap<object, any>();
const selarDe = (kw: PalavraChave) => { let a = SELA.get(kw);
  if (!a) SELA.set(kw, (a = { custo: { virarOutros: { f: { tipo: ['Creature'] }, poder: kw.n, selar: true } }, vel: 'feitico',
    _selar: true, fx: [{ op: 'selar' }] }));
  return a;
};
// estação (CR 702.184a): "vire outra criatura desvirada sua: ponha neste marcadores de carga iguais ao poder da virada.
// Só como feitiço." Os símbolos 'N+' (722.2a: com N ou mais marcadores de carga, tem as habilidades) são atv/est com
// se {conta: {q: {conta: {de:'este', o:'marcadores', marc:'charge'}}, min: N}}; 'N+' com P/R (722.2b, Spacecraft) = est continuo
// afeta 'este' tipo ['Creature'] com o mesmo se (o P/R é o pt da carta, como no Veículo: Wedgelight Rammer).
const ESTACAO = { custo: { virarOutros: { f: { tipo: ['Creature'] }, qtd: 1 } }, vel: 'feitico', _estacao: true,
  fx: [{ op: 'marcador', em: 'este', tipoMarc: 'charge', qtd: { conta: { de: 'viradas', o: 'poder', junta: 'soma' } } }] };
M.selada = (e: Estado, o: Obj) => !!o.selada && o.selada.ts === o.ts && o.selada.t === e.turno.n && o.zona === 'campo';
// eternizar (CR 702.129a): "[custo], exile esta carta do cemitério: crie uma ficha cópia dela, exceto que é uma Zombie
// 4/4 preta além dos outros tipos e não tem custo de mana. Ative só como feitiço."
const ETERN = new WeakMap<object, any>();
const eternizarDe = (kw: PalavraChave) => {
  let a = ETERN.get(kw);
  if (!a) ETERN.set(kw, (a = { custo: { mana: kw.custo || {}, exilarEste: true }, zona: 'cemiterio', vel: 'feitico', _eternizar: true,
    fx: [{ op: 'ficha', quem: 'voce', qtd: 1, token: fichaEternizar(kw) }] }));   // embalsamar (702.128a): pilha/flash-dado.ts
  return a; };
const ehCiclo = (x: PalavraChave) => (x.k === 'ciclar' && x.custo && Object.keys(x).length === 2) || (x.k === 'cicloTipo' && x.custo && typeof x.tipo === 'string' && Object.keys(x).length === 3);
const cicloDe = (x: PalavraChave) => x.k === 'ciclar' ? ciclarDe(x) : cicloTipoDe(x);
// subir de nível (CR 716.2a): "[custo]: Nível N" — ativada como feitiço, só com a Classe no nível N−1 (pilha.ts podeAtivar)
const SUBIR = new WeakMap<object, any>();
const subirDe = (l: Aberto) => {
  let a = SUBIR.get(l);
  if (!a) SUBIR.set(l, (a = { custo: { mana: l.custo || {} }, vel: 'feitico', _nivel: l.n, fx: [{ op: 'subirNivel', n: l.n }] }));
  return a;
};
// reconfigurar (702.151a): "[custo]: anexe a uma criatura alvo sua (outra)" e "[custo]: solte; só se anexada" — como feitiço
// atacante não bloqueado (509.1h): só existe depois da declaração de bloqueadores, até o fim do combate
M.naoBloqueada = (e: Estado, o: Obj) => {
  const C = e.turno.combate, p = e.turno.passo;
  if (!C || (p !== 'bloqueadores' && p !== 'dano')) return false;
  return C.atk.some((a: Atacante) => a.id === o.id && a.ts === o.ts && !a.bloqueado);
};
// ninjutsu (702.49a): "[custo], devolva à mão um atacante seu não bloqueado: ponha esta carta da mão no campo virada e atacando"
const NINJA = new WeakMap<object, any>();
const ninjutsuDe = (kw: PalavraChave) => {   // de 'comando': de comandante, também da zona de comando (702.49d; Yuriko)
  let a = NINJA.get(kw);
  if (!a) NINJA.set(kw, (a = (kw.de === 'comando' ? ['mao', 'comando'] : ['mao']).map(zona => ({ zona, custo: { mana: kw.custo || {}, devolver: { f: { tipo: ['Creature'], naoBloqueada: true } } }, _ninjutsu: true, fx: [{ op: 'ninjutsu' }] }))));
  return a;
};
// bis (CR 702.141a): "[custo], exile esta carta do seu cemitério: para cada oponente, uma ficha cópia que ataca esse
// oponente neste turno se puder; ganham ímpeto; sacrifique-as no começo da próxima etapa final" — só como feitiço
const BIS = new WeakMap<object, any>();
const bisDe = (kw: PalavraChave) => {
  let a = BIS.get(kw);
  if (!a) BIS.set(kw, (a = { zona: 'cemiterio', custo: { mana: kw.custo || {}, exilarEste: true }, vel: 'feitico', _bis: true, fx: [{ op: 'bis' }] }));
  return a;
};
const RECONF = new WeakMap<object, any>();
const reconfDe = (kw: PalavraChave) => {
  let a = RECONF.get(kw);
  if (!a) RECONF.set(kw, (a = [
    { custo: { mana: kw.custo || {} }, vel: 'feitico', _equipar: true, alvos: [{ f: { tipo: ['Creature'], ctrl: 'voce', outro: true, zona: 'campo' } }], fx: [{ op: 'anexar', em: 'este', a: { alvo: 0 }, reconf: true }] },
    { custo: { mana: kw.custo || {} }, vel: 'feitico', _soltar: true, fx: [{ op: 'soltar', em: 'este' }] }]));
  return a;
};
const atvCarta = (d: Dado) => {
  let l = ATV_CARTA.get(d);
  if (!l) {
    const rc = (d.kw || []).filter((x: PalavraChave) => x.k === 'reconfigurar' && x.custo).flatMap(reconfDe);
    const nj = (d.kw || []).filter((x: PalavraChave) => x.k === 'ninjutsu' && x.custo).flatMap(ninjutsuDe);
    const eq = (d.kw || []).filter((x: PalavraChave) => x.k === 'equipar'), ci = (d.kw || []).filter(ehCiclo);
    const tp = [...(d.kw || []).filter((x: PalavraChave) => x.k === 'tripular' && Number.isInteger(x.n)).map(tripularDe), ...(d.kw || []).filter((x: PalavraChave) => (x.k === 'eternizar' || x.k === 'embalsamar') && x.custo).map(eternizarDe), ...(d.kw || []).filter((x: PalavraChave) => x.k === 'bis' && x.custo).map(bisDe), ...(d.kw || []).filter((x: PalavraChave) => x.k === 'selar' && Number.isInteger(x.n)).map(selarDe), ...(d.kw || []).filter((x: PalavraChave) => x.k === 'estacao').map(() => ESTACAO)];
    const nv = M.ehClasse(d) && Array.isArray(d.niveis) ? d.niveis.filter((x: Aberto) => Number.isInteger(x.n) && x.n >= 2) : [];
    ATV_CARTA.set(d, (l = eq.length || ci.length || nv.length || rc.length || nj.length || tp.length ? [...(d.atv || []), ...eq.map(equiparDe), ...ci.map(cicloDe), ...nv.map(subirDe), ...rc, ...nj, ...tp] : d.atv || NADA.atv));
  }
  return l as any[];
};
// ganhas por efeito de resolução enquanto no campo (o.ganhos.atv: Urza's Saga) vêm logo depois das da carta: só crescem, k estável
// darBis (Sliver Gravemother): "each [card] in your graveyard has encore {X}, where X is its mana value" — atv de bis com {vm}
const BIS_VM = new Map<number, any>();
const bisDado = (e: Estado, o: Obj) => {
  if (o.zona !== 'cemiterio') return null;
  for (const id of M.indiceCampo(e).est) { const F = e.objs[id]; if (F.ctrl !== o.dono) continue;
    for (const s of M.dadoDe(e, F).est || []) if (s.modo === 'darBis' && s.afeta && M.bate(e, o, { ...s.afeta, zona: 'cemiterio' }, { voce: F.ctrl, este: F.id })) {
      const vm = M.dadoDe(e, o).vm || 0; let k = BIS_VM.get(vm); if (!k) BIS_VM.set(vm, (k = { k: 'bis', custo: { g: vm } })); return bisDe(k);
    } }
  return null;
};
// Drana and Linvala (609.4b): a habilidade ganha com _qualquerCor paga cor com qualquer mana (M.custoAtv); cópia guardada (k estável)
const QQ_COR = new WeakMap<any, any>();
const qualquerCorDe = (a: Ativada) => { let c = QQ_COR.get(a); if (!c) QQ_COR.set(a, (c = { ...a, _qualquerCor: true })); return c; };
// T50: na lista de opções (M.memo, estado parado) a lista de cada objeto é lida uma vez (ativar, mana com escolha,
// fontes de mana liam a mesma); a face entra na chave (podeConjurar troca o.face enquanto confere)
M.atvDe = (e, o) => {
  const m = M.memo; if (!m) return atvDe0(e, o);
  const A: Map<any, any[]> = m.atvM || (m.atvM = new Map());
  const c = A.get(o); if (c && c[0] === o.face && c[1] === o.zona) return c[2];
  const l = atvDe0(e, o); A.set(o, [o.face, o.zona, l]); return l;
};
const atvDe0 = (e: Estado, o: Obj) => {
  let b = atvCarta(M.dadoDe(e, o));
  if (o.zona === 'cemiterio') { const x = bisDado(e, o); if (x && !b.some(a => a._bis)) b = b.concat([x]); }
  const kc = o.zona === 'cemiterio' && kwCemDada(e, o); if (kc) b = b.concat([eternizarDe(kc)]);   // Cursecloth Wrappings
  const sem = !!o.ganhos && perdeu(e, o);   // perdeu tudo: o ganho por resolução (sem timestamp) conta como mais velho
  if (o.ganhos && !sem) b = b.concat(M.ganhosAtv(e, o), o.ganhos.atvT || []);   // atvT: até o fim do turno (Quicksilver Elemental)
  const h = M.temHabil(e) && atvCamadaPode(e, o) ? camadas(e, o).atv : NADA.atv;   // T50: só quem alguma fonte de habil.atv pode afetar
  if (o.zona === 'mao') b = b.concat(cicloNaMao(e, o)); else if (o.zona === 'campo') b = b.concat(M.ativadasDadas(e, o, atvCarta));   // caldeirao.ts
  if (o.zona === 'campo') for (const s of M.dadoDe(e, o).est || []) if (s.modo === 'ganhaAtivadas' && s.afeta === 'este' && s.f)   // "has all activated abilities of all creatures your opponents control" (Drana and Linvala): as impressas (sem as ganhas, 613.8 sem laço)
    for (const x of M.objetosQue(e, { zona: 'campo', ...s.f }, { voce: o.ctrl, este: o.id })) if (x.id !== o.id) {   // soLealdade: Nicol Bolas, Dragon-God
      const l = M.ganhaAjuste(s, atvCarta(M.dadoDe(e, x))); b = b.concat(s.qualquerCor ? l.map(qualquerCorDe) : l); }   // caldeirao.ts
  return comEquipDado(e, o, h.length ? b.concat(h) : b);   // + equipar dado por camada (Puresteel Paladin)
};
/** alguém no campo (ou emblema/efeito temporário: Liliana −6) dá habilidade (habil)? sem isso gatDe/atvDe são só os da carta */
M.temHabil = (e: Estado) => fontesCont(e).hab || !!e.efTemp && e.efTemp.some(t => t.est.some((s: Estatica) => s.modo === 'continuo' && !!s.habil));
/** habilidades desencadeadas: as da carta e as dadas pelas camadas; quantas são da carta = (dadoDe.gat || []).length.
 *  lote: só os que saíram do campo E dão habilidade (M.loteHabil) — o lote inteiro aqui ficava O(n²) num Blasphemous Act */
M.loteHabil = (e: Estado, lote?: Obj[]) => (lote || []).filter((S: Obj) => (M.dadoDe(e, S).est || []).some((s: Estatica) => s.modo === 'continuo' && s.habil));
// T49 p4: fontes do campo que dão gatilho (habil.gat), por lista I.l. gatCamadaPode = alguma fonte (do campo, de fora
// ou "neste turno") pode dar gatilho a o — o mesmo que as camadas olham (sem a condição: na dúvida, sim)
const GATF = new WeakMap<object, [any, any][]>();
const daGat = (s: Estatica) => !!(s.habil && s.habil.gat && s.habil.gat.length);
const gatFontes = (e: Estado) => { const FC = fontesCont(e); let l = GATF.get(FC.l); if (!l) GATF.set(FC.l, l = FC.l.filter(([, s]) => daGat(s))); return l; };
/** a quem as habilidades dadas que são gatilho (habil.gat) podem chegar: [{id, ts}] quando todas as fontes são 'este' ou
 *  'equipada' (Thornbite Staff), null quando alguma pode chegar a qualquer um (filtro, fora do campo, efeito temporário).
 *  Fora dessa lista o gatCamadaPode é falso e o gatDe é só o da carta, que o índice já tem: a varredura de gatilhos de cada
 *  evento não precisa ler o campo inteiro (milhares de Goblins do Krenko com um Thornbite Staff = O(n²) na partida) */
M.gatAlvos = (e: Estado, ev?: string) => {
  if (fontesFora(e).some(([, s]) => daGatEv(s, ev))) return null;
  if (e.efTemp && e.efTemp.some(t => t.est.some((s: Estatica) => s.modo === 'continuo' && daGatEv(s, ev)))) return null;
  const r: { id: number; ts: number }[] = [];
  for (const [x, s] of gatFontes(e)) {
    if ((s.tiraTudo && !s.habil) || !daGatEv(s, ev)) continue;
    const F = typeof x === 'object' ? x : e.objs[x];
    if (s.afeta === 'este') r.push({ id: F.id, ts: F.ts });
    else if (s.afeta === 'equipada') { if (F.anexo) r.push({ id: F.anexo.id, ts: F.anexo.ts }); }
    else return null;
  }
  return r;
};
// T50: o mesmo para habilidade ativada dada (habil.atv): sem fonte que a dê e afete o, as camadas dariam atv vazio
const ATVF = new WeakMap<object, [any, any][]>();
const daAtv = (s: Estatica) => !!(s.habil && s.habil.atv && s.habil.atv.length);
function atvCamadaPode(e: Estado, o: Obj) {
  if (o.zona !== 'campo' || lendoCamada) return false;                // as camadas dariam NADA
  const FC = fontesCont(e); let l = ATVF.get(FC.l); if (!l) ATVF.set(FC.l, l = FC.l.filter(([, s]) => daAtv(s)));
  for (const [, s] of fontesFora(e)) if (daAtv(s)) return true;
  if (e.efTemp) for (const t of e.efTemp) for (const s of t.est) if (s.modo === 'continuo' && daAtv(s)) return true;
  for (const [x, s] of l) {
    if (s.tiraTudo && !s.habil) continue;
    if (s.afeta && typeof s.afeta === 'object' && s.afeta.kw) return true;
    const F = typeof x === 'object' ? x : e.objs[x];
    try { if (afeta(e, F, s, o, { voce: F.ctrl, este: F.id })) return true; } catch (_) { return true; }
  }
  return false;
}
function gatCamadaPode(e: Estado, o: Obj) {
  if (o.zona !== 'campo' || lendoCamada) return false;                // as camadas dariam NADA
  const l = gatFontes(e);
  for (const [, s] of fontesFora(e)) if (daGat(s)) return true;
  if (e.efTemp) for (const t of e.efTemp) for (const s of t.est) if (s.modo === 'continuo' && daGat(s)) return true;
  for (const [x, s] of l) {
    if (s.tiraTudo && !s.habil) continue;
    if (s.afeta && typeof s.afeta === 'object' && s.afeta.kw) return true;
    const F = typeof x === 'object' ? x : e.objs[x];
    try { if (afeta(e, F, s, o, { voce: F.ctrl, este: F.id })) return true; } catch (_) { return true; }
  }
  return false;
}
M.gatDe = (e: Estado, o: Obj, lote?: Obj[]) => {
  let b = M.dadoDe(e, o).gat || [];
  const sem = (!!o.ganhos || (!!e.jogs[o.ctrl] && !!e.jogs[o.ctrl].anel)) && perdeu(e, o);   // perdeu tudo: ganhos e o Anel contam como mais velhos
  if (o.ganhos && o.ganhos.gatS && !sem) b = b.concat(o.ganhos.gatS);
  if (o.zona === 'campo' && e.jogs[o.ctrl] && e.jogs[o.ctrl].anel && !sem) { const ga = M.gatAnel(e, o); if (ga.length) b = b.concat(ga); }   // ganho sem prazo (Rivaz): antes do de fim de turno, que sai na limpeza
  if (o.ganhos && o.ganhos.gat && !sem) b = b.concat(o.ganhos.gat);   // ganho por resolução até o fim do turno (Demonic Gifts); o mover zera
  if (!M.temHabil(e) && !(lote && lote.length)) return b;
  if (!(lote && lote.length) && !gatCamadaPode(e, o)) return b;   // nenhuma fonte que dá gatilho afeta o: as camadas não dariam nenhum
  const h = camadas(e, o, lote, true).gat;   // só os gatilhos: sem somar P/R (SO_KW)
  return h.length ? b.concat(h) : b;
};

// ---- filtro RX (campos somam em E; listas dentro de um campo são OU) — o que ainda não existe falha alto ----
