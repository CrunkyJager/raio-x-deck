// src/motor/estado/base.ts — parte de estado.ts (dividido em 01/12/2026; ver MAPA.md).
import { M, type Ctx, type Custo, type Dado, type Estado, type Estatica, type Obj, type PalavraChave } from '../nucleo';
import { equipTipo } from './estaticas';

export const CORES = ['W', 'U', 'B', 'R', 'G']; export const ZONAS_JOG = ['grimorio', 'mao', 'cemiterio', 'exilio', 'comando'];
M.CORES = CORES; M.ZONAS_JOG = ZONAS_JOG;

// ---- base de cartas (fora do estado: o estado guarda só o nome) ----
let DB: Record<string, import('../tipos').Dado> | null = null;
M.usarCartas = db => { DB = db; };
// lista colada do Moxfield/EDHREC traz carta de duas faces/portas como "A // B" (Dazzling Theater // Prop Room, Find // Finality);
// o banco guarda pelo nome da 1ª face (CR 709.3/712: o nome é o da face de cima). Sem isso a partida parava: "carta fora da base".
M.nomeBase = n => !DB || DB[n] || typeof n !== 'string' || !n.includes(' // ') ? n : DB[n.split(' // ')[0]] ? n.split(' // ')[0] : n;
M.carta = n => {
  const c = DB && (DB[n] || DB[M.nomeBase(n)]);
  if (!c) throw new Error('carta fora da base RX: ' + n);
  return c;
};
// ficha leva o próprio dado; carta de mais de uma face devolve a face que está para cima (o.face)
// palavras-chave que só valem na montagem do deck/zona de comando (CR 702.124 parceiro, 'parceiroCom' = parceiro com
// <nome>, 702.124c): na partida não mudam nada. O carregamento do deck aceita os dois comandantes.
// Escolha um Antecedente (702.124k): o comandante e o antecedente (Background lendário) começam os dois no comando
// (702.124b) e cada um tem o próprio imposto (903.8, 702.124d: j.imposto por id) — o novoJogo já faz isso.
M.KW_SO_DECK = new Set(['parceiro', 'parceiroCom', 'escolhaAntecedente']);
// virada para baixo no campo ou na pilha (CR 708.2a): criatura 2/2 sem nome, texto, subtipo nem custo; a de disfarce/ocultar
// tem resguardo {2} (702.168a, 701.58a). o.viradaComo: 'metamorfose' | 'disfarce' | 'manifestar' | 'ocultar'.
const VIRADA = { n: '', tipos: ['Creature'], pt: [2, 2], custo: {}, vm: 0, cores: '', ci: '' };
const VIRADA_RESG = { ...VIRADA, kw: [{ k: 'resguardo', custo: { g: 2 } }] };
M.dadoVirada = o => o.viradaComo === 'disfarce' || o.viradaComo === 'ocultar' ? VIRADA_RESG : VIRADA;
M.viradaBaixo = o => !!o && !!o.faceBaixo && (o.zona === 'campo' || o.zona === 'pilha');
M.dadoBase = (e, o) => o.faceBaixo && (o.zona === 'campo' || o.zona === 'pilha') ? M.dadoVirada(o) : o.ficha ? o.ficha : o.hab && o.hab.ficha ? o.hab.ficha : o.clone ? o.clone : o.face == null ? M.carta(o.n) : o.fundidaCom && o.zona === 'campo' ? dadoFundida(e, o) : M.dadoFace(M.carta(o.n), o.face);
// fundida (meld, 712.8g): o valor de mana é a soma dos das frentes das duas cartas (a face de trás não tem custo)
const FUNDIDA = new Map<string, any>();
const dadoFundida = (e: Estado, o: Obj) => {
  const d = M.dadoFace(M.carta(o.n), o.face), P = e.objs[o.fundidaCom.id]; if (!P) return d;
  const k = o.n + '\u0000' + P.n + '\u0000' + o.face;
  let r = FUNDIDA.get(k); if (!r) FUNDIDA.set(k, (r = { ...d, vm: (M.carta(o.n).vm || 0) + (M.carta(P.n).vm || 0) }));
  return r;
};
// camada 4 (tipo) e 7b (P/R fixado), só no campo: o.anim (op animar, preso ao objeto: mesmo ts) e a estática
// 'continuo' com tipo/sub que afeta 'este' (Ultra Magnus, Arcee, Ratchet: criatura no seu turno). O dado com o
// que muda é guardado por dado base + mudança (WeakMap), então ler continua sem alocar.
const TIPO_ESTE = new WeakMap<object, any[]>();
// (com kw/P/R junto — Skyknight Squire "has flying and is a Knight" — fica só a parte de tipo; o resto vai pelas camadas)
export const tipoEste = (d: Dado): any[] => { let l: any[] | undefined = TIPO_ESTE.get(d); if (!l) TIPO_ESTE.set(d, (l = (d.est || []).filter((s: Estatica) => s.modo === 'continuo' && s.afeta === 'este' && (s.tipo || s.sub || s.tiraTipo))
  .map((s: Estatica) => !s.p && !s.r && !s.kw && !s.habil && s.pBase === undefined ? s : { modo: s.modo, afeta: s.afeta, tipo: s.tipo, sub: s.sub, tiraTipo: s.tiraTipo, se: s.se, ...(Number.isInteger(s.pBase) ? { pt: [s.pBase, s.rBase] } : {}) }))); return l as any[]; };   // pBase/rBase: 7b junto do tipo ("is a 7/7 Dragon God creature", Grand Master of Flowers)
const TIPO_EQUIP = new WeakMap<object, any[]>();   // a parte de tipo/P-R base das estáticas da 'equipada' (estaticas.ts equipTipo)
export const tipoEquip = (d: Dado): any[] => { let l: any[] | undefined = TIPO_EQUIP.get(d); if (!l) TIPO_EQUIP.set(d, (l = (d.est || []).flatMap((s: Estatica) => M.estTipoEquipOk(s) ? [equipTipo(s)] : morfoEquip(s)))); return l as any[]; };
// "equipped creature is all creature types" (Stalactite Dagger, 205.3m): o metamorfo vale já na camada 4, senão o Lord of Atlantis não o vê
const MORFO_EQ = new WeakMap<object, any>(); const morfoEquip = (s: Estatica) => { if (s.modo !== 'continuo' || s.afeta !== 'equipada' || !(s.kw || []).some((k: PalavraChave) => k.k === 'metamorfo') || (s.se && !M.seOk(s.se))) return []; let r = MORFO_EQ.get(s); if (!r) MORFO_EQ.set(s, (r = { kw: [{ k: 'metamorfo' }], ...(s.se ? { se: s.se } : {}) })); return [r]; };
const SUB_TERRA = new Set(['Plains', 'Island', 'Swamp', 'Mountain', 'Forest', 'Desert', 'Gate', 'Lair', 'Locus', 'Mine', 'Power-Plant', 'Tower', "Urza's", 'Cave', 'Sphere', 'Town']);   // CR 205.3i
const SUB_NAO_CRIATURA = new Set(['Equipment', 'Aura', 'Vehicle', 'Saga', 'Class', 'Shrine', 'Cartouche', 'Curse', 'Role', 'Fortification']);
// subtipos que não são de criatura (205.3g-j: terreno, artefato, mágica): metamorfo não os tem
export const SUB_NAO_CRIAT_TODOS = new Set([...SUB_NAO_CRIATURA, 'Plains', 'Island', 'Swamp', 'Mountain', 'Forest', 'Gate', 'Desert', 'Cave', 'Town', 'Sphere', 'Lair', 'Locus', 'Mine', 'Tower', 'Power-Plant', "Urza's",
  'Food', 'Treasure', 'Clue', 'Blood', 'Map', 'Gold', 'Incubator', 'Powerstone', 'Junk', 'Attraction', 'Contraption', 'Bobblehead', 'Arcane', 'Trap', 'Lesson', 'Adventure', 'Omen', 'Room', 'Case', 'Background']);
// a parte de tipo das estáticas que dão tipo/sub a quem bate um filtro (Ashaya: "nontoken creatures you control are
// Forest lands"; Dryad: "lands you control are every basic land type", CR 613.1d, 305.7 "in addition")
const TIPO_FILTRO = new WeakMap<object, any[]>();
export const tipoFiltro = (d: Dado): any[] => { let l: any[] | undefined = TIPO_FILTRO.get(d); if (!l) TIPO_FILTRO.set(d, (l = (d.est || []).flatMap((s: Estatica) => M.estTipoFiltroOk(s) ? [s] : M.morfoFiltro(s) || []))); return l as any[]; };
// tipo básico de terreno ganho (CR 305.6): "{T}: Add [cor]" intrínseca; objetos fixos para o cache de atv
const MANA_BASICA = { Plains: 'W', Island: 'U', Swamp: 'B', Mountain: 'R', Forest: 'G' };
const ATV_BASICA = Object.fromEntries(Object.entries(MANA_BASICA).map(([t, c]) => [t, { custo: { virar: true }, deMana: true, fx: [{ op: 'mana', prod: [c], qtd: 1 }] }]));
// 'escolhido' no sub da estática de tipo (Metallic Mimic, Roaming Throne): o tipo escolhido ao entrar (o.escolha.tipo)
const ESCOLHIDO = new WeakMap<object, Map<string, any>>();
export const comEscolhido = (s: Estatica, t: string) => { let c = ESCOLHIDO.get(s); if (!c) ESCOLHIDO.set(s, (c = new Map())); let r = c.get(t); if (!r) c.set(t, (r = { ...s, sub: s.sub.map((x: string) => x === 'escolhido' ? t : x) })); return r; };
const KW_ESC = new WeakMap<object, Map<string, any>>();
export const kwEscolhido = (k: PalavraChave, v: string) => { let c = KW_ESC.get(k); if (!c) KW_ESC.set(k, (c = new Map())); let r = c.get(v); if (!r) c.set(v, (r = { ...k, de: v })); return r; };
// camada 5 (cor, CR 613.1e): estática 'continuo' com cores ("é preto", Nim Deathmantle; "são de todas as cores",
// Leyline of the Guildpact) e camadas 4/7b com filtro (Bello: "cada artefato … é uma criatura 4/4"). Lidas no M.dadoDe
// pelo índice I.cor; quem ela afeta é decidido com os tipos da camada 4 já postos (613.8, PARCIAL no M.dadoDe).
const COR_EST = new WeakMap<object, any[]>();
export const corEst = (d: Dado): any[] => { let l: any[] | undefined = COR_EST.get(d); if (!l) COR_EST.set(d, (l = (d.est || []).filter((s: Estatica) => s.modo === 'continuo' && (typeof s.cores === 'string' || (estTipoFiltro(s) && !M.estTipoFiltroOk(s))) && M.estContOk(s)))); return l as any[]; };
const COR_M = new WeakMap<object, any>();
export const corM = (s: Estatica) => { let m = COR_M.get(s); if (!m) COR_M.set(s, (m = estTipoFiltro(s) ? { tipo: s.tipo, sub: s.sub, pt: s.pt, cores: s.cores } : { cores: s.cores })); return m; };
export const estTipoFiltro = (s: Estatica) => !!s && !!s.afeta && typeof s.afeta === 'object' && !!(s.tipo || s.sub || s.pt);
// protótipo (CR 702.160b): custo, cor e P/R do protótipo valem como os valores copiáveis da permanente
const PROTO = new WeakMap<object, any>();
M.prototipoDe = (d: Dado) => (d.kw || []).find((x: PalavraChave) => x.k === 'prototipo' && x.custo && Array.isArray(x.pt));
export const comProto = (d: Dado) => { let r = PROTO.get(d); if (r) return r; const k = M.prototipoDe(d); if (!k) return d;
  const c = k.custo, vm = (c.g || 0) + (c.p || []).length;
  PROTO.set(d, (r = { ...d, custo: c, vm, pt: k.pt, cores: k.cores ?? (c.p || []).filter((x: string) => /^[WUBRG]$/.test(x)).filter((x: string, i: number, a: string[]) => a.indexOf(x) === i).join('') })); return r; };
const MISTO = new WeakMap<object, Map<any, any>>();
export const misto = (d: Dado, m: Estatica) => {
  let c = MISTO.get(d); if (!c) MISTO.set(d, (c = new Map()));
  let r = c.get(m); if (r) return r;
  const un = (a?: string[], b?: string[]) => b && b.length ? [...new Set([...(a || []), ...b])] : a;
  r = { ...d, tipos: un(d.tipos, m.tipos || m.tipo), sub: m.trocaSub ? [...(d.sub || []).filter((x: string) => SUB_NAO_CRIATURA.has(x)), ...(m.sub || [])] : un(d.sub, m.sub) };   // animar escreve tipos; a estática, tipo
  // trocaSub: "is a black Zombie" (Nim Deathmantle, 205.1b): os tipos de criatura viram só estes (os de outro tipo ficam)
  // tiraTipo (camada 4): "isn't a creature" (deuses de Theros com pouca devoção). Sem o tipo Criatura, perde os
  // subtipos de criatura (205.1b; fica o de Equipamento/Aura etc. que é de outro tipo) e o P/R
  if (m.soSub) r.sub = [...(d.sub || []).filter((x: string) => SUB_NAO_CRIATURA.has(x)), ...m.sub];   // "loses its other creature types" (205.1b; The Master, Transcendent)
  if (m.tiraTipo) { r.tipos = (r.tipos || []).filter((t: string) => !m.tiraTipo.includes(t)); if (m.tiraTipo.includes('Creature')) { r.sub = (r.sub || []).filter((x: string) => SUB_NAO_CRIATURA.has(x)); r.pt = undefined; } }
  if (m.super) r.super = un(d.super, m.super);
  if (m.tiraTudo && m.sub) {   // "Nonbasic lands are Mountains" (Blood Moon, CR 305.7): o subtipo de terreno vira só o básico dado;
    // perde as habilidades do texto e ganha só a de mana de cada tipo básico novo (os tipos de carta e outros subtipos ficam)
    r.sub = [...(r.sub || []).filter((x: string) => !SUB_TERRA.has(x)), ...m.sub];   // r: já sem os de criatura se tiraTipo (Song of the Dryads)
    for (const k of ['kw', 'est', 'gat', 'atv', 'subst', 'niveis']) delete r[k];
    r.atv = m.sub.filter((t: string) => ATV_BASICA[t]).map((t: string) => ATV_BASICA[t]);
    c.set(m, r);
    return r;
  }
  const novas: string[] = (m.sub || []).filter((t: string) => ATV_BASICA[t] && !(d.sub || []).includes(t));
  if (novas.length && (r.tipos || []).includes('Land')) r.atv = [...(d.atv || []), ...novas.map(t => ATV_BASICA[t])];
  if (m.pt) r.pt = m.pt === 'vm' ? [d.vm || 0, d.vm || 0] : m.pt;   // 'vm': P/R base = o valor de mana dele (Starfield of Nyx)
  if (m.kw && m.kw.length) r.kw = [...(d.kw || []), ...m.kw]; if (m.est) r.est = [...(d.est || []), ...m.est];   // est: animar (Creeping Tar Pit)
  if (m.cores !== undefined) r.cores = m.cores;
  if (m.maisCores) r.cores = [...new Set([...(r.cores || ''), ...m.maisCores])].join('');   // "in addition to its other colors" (105.3)
  c.set(m, r);
  return r;
};
// TRAVA: travas de leitura que mais de um arquivo de estado/ liga e desliga (import de let é só leitura). KW_PARC: ver M.kwDe
export const TRAVA: { lendoTipo: number; KW_PARC: { o: any; kw: any[] } | null } = { lendoTipo: 0, KW_PARC: null };
// Classe (CR 716): no campo, o dado soma as habilidades dos níveis atingidos (716.2b/c; niveis[] do banco, n ≥ 2).
// Guardado por dado + nível: ler continua sem alocar.
const NIVEL = new WeakMap<object, Map<number, any>>();
export const comNivel = (d: Dado, nv: number) => {
  let m = NIVEL.get(d); if (!m) NIVEL.set(d, (m = new Map()));
  let r = m.get(nv); if (r) return r;
  r = { ...d };
  for (const l of d.niveis) if (l.n <= nv) for (const k of ['gat', 'est', 'atv', 'subst']) if (l[k] && l[k].length) r[k] = [...(r[k] || []), ...l[k]];
  m.set(nv, r);
  return r;
};
// O Anel te tenta (CR 701.54): J.anel = {n: vezes (o emblema tem as habilidades 1..min(n,4)), p: {id, ts} do Portador}
export const ANEL_LEND = { super: ['Legendary'] };
M.ehPortador = (e, o) => { const A = e.jogs[o.ctrl] && e.jogs[o.ctrl].anel; return !!A && !!A.p && A.p.id === o.id && A.p.ts === o.ts && o.zona === 'campo'; };
// 2: "sempre que atacar, compre e depois descarte"; 4: "sempre que causar dano de combate a um jogador, cada oponente perde 3"
// (3: "quando for bloqueado por uma criatura, o controlador dela a sacrifica no fim do combate" ainda não)
const ANEL_GAT = [
  { ev: 'ataca', quem: { este: true }, fx: [{ op: 'comprar', quem: 'voce', qtd: 1 }, { op: 'descartar', quem: 'voce', qtd: 1 }], _anel: 2 },
  { ev: 'dano', combate: true, aJogador: true, quem: { este: true }, fx: [{ op: 'perderVida', quem: 'cadaOponente', qtd: 3 }], _anel: 4 }];
const ANEL_GATS = [0, 1, 2, 3, 4].map(n => ANEL_GAT.filter(g => g._anel <= n));
M.gatAnel = (e: Estado, o: Obj) => M.ehPortador(e, o) ? ANEL_GATS[Math.min(4, e.jogs[o.ctrl].anel.n)] : NADA.atv;
M.ehClasse = (d: Dado) => (d.kw || []).some((x: PalavraChave) => x.k === 'classe');
// animar enquantoNoCampo: vale enquanto a fonte (mesmo objeto, ts) está no campo sob o mesmo controlador (611.2b)
export const animFonteOk = (e: Estado, s: Estatica) => { const F = e.objs[s.id]; return !!F && F.zona === 'campo' && F.ts === s.ts && (s.ctrl === undefined || F.ctrl === s.ctrl) && (!s.marc || (F.marc[s.marc] || 0) > 0); };   // sem ctrl: "enquanto esta permanecer no campo" (Tidebinder)
// troca de texto (CR 612, camada 3 = 613.1c): o.texto [{ts, de, para}] troca a palavra de tipo de criatura em todo o
// dado (linha de tipo e texto: sub, filtros, fichas criadas); o nome não muda. Guardado por dado + troca (WeakMap)
const TEXTO = new WeakMap<object, Map<string, any>>();
const SEM_TROCA = new Set(['n', 'id', 'oracleHash', 'rev', 'falta', 'faces', 'v']);
const trocaFundo = (x: any, de: string, para: string): any => typeof x === 'string' ? (x === de ? para : x)
  : Array.isArray(x) ? x.map(y => trocaFundo(y, de, para))
  : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, trocaFundo(v, de, para)])) : x;
export const comTexto = (d: Dado, de: string, para: string) => {
  let m = TEXTO.get(d); if (!m) TEXTO.set(d, (m = new Map()));
  const k = de + '>' + para; let r = m.get(k); if (r) return r;
  r = {}; for (const [c, v] of Object.entries(d)) r[c] = SEM_TROCA.has(c) ? v : trocaFundo(v, de, para);
  m.set(k, r); return r;
};
/** tipos de criatura que aparecem no texto ou na linha de tipo do objeto (opções do "replacing all instances of one creature type") */
M.tiposNoTexto = (e: Estado, o: Obj) => {
  const tipos = new Set<string>();
  for (const x of Object.values<any>(e.objs)) if (!x.hab && x.zona !== 'fora' && M.temTipo(e, x, 'Creature')) for (const t of M.dadoDe(e, x).sub || []) if (!SUB_NAO_CRIAT_TODOS.has(t)) tipos.add(t);
  const d = M.dadoDe(e, o), achados = new Map<string, number>();
  const anda = (x: unknown, k?: string): void => { if (typeof x === 'string') { if (tipos.has(x) || (k === 'sub' && !SUB_NAO_CRIAT_TODOS.has(x))) achados.set(x, (achados.get(x) || 0) + 1); }
    else if (Array.isArray(x)) x.forEach(y => anda(y, k)); else if (x && typeof x === 'object') for (const [c, v] of Object.entries(x)) if (!SEM_TROCA.has(c)) anda(v, c); };
  anda(d);
  return [...achados.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t);
};
// PARCIAL: enquanto as camadas 4/5 decidem quem um filtro afeta, o objeto em montagem é lido como está até ali (613.8)
// sem palavras-chave, estáticas, gatilhos, ativadas e substituições (a de mana também, 605); tipos, cores e P/R impressos ficam
const SEM_HAB = new WeakMap<object, any>();
export const semHab = (d: Dado) => { let r = SEM_HAB.get(d); if (!r) { r = { ...d }; for (const k of ['kw', 'est', 'gat', 'atv', 'subst', 'niveis']) delete r[k]; SEM_HAB.set(d, r); } return r; };
const COM_KW = new WeakMap<object, Map<any, any>>();
export const comKw = (d: Dado, kw: PalavraChave[]) => { let c = COM_KW.get(d); if (!c) COM_KW.set(d, (c = new Map())); let r = c.get(kw); if (!r) c.set(kw, (r = { ...d, kw: [...(d.kw || []), ...kw] })); return r; };
// reconfigurar (702.151b): enquanto anexada, perde o tipo Criatura e os subtipos de criatura (fica o Equipamento)
const SEM_CRIATURA = new WeakMap<object, any>();
export const semCriatura = (d: Dado) => {
  let r = SEM_CRIATURA.get(d);
  if (!r) SEM_CRIATURA.set(d, (r = { ...d, tipos: (d.tipos || []).filter((t: string) => t !== 'Creature'), sub: (d.sub || []).filter((s: string) => s === 'Equipment'), pt: undefined }));
  return r;
};

// concessão (702.103b): mágica/permanente de Aura com "encantar criatura"; perde o tipo Criatura e os subtipos de criatura
const COMO_AURA = new WeakMap<object, any>();
export const comoAura = (d: Dado) => {
  let r = COMO_AURA.get(d);
  if (!r) COMO_AURA.set(d, (r = { ...d, tipos: (d.tipos || []).filter((t: string) => t !== 'Creature'), sub: ['Aura'], pt: undefined, kw: [...(d.kw || []), { k: 'encantar', f: { tipo: ['Creature'] } }] }));
  return r;
};

// ---- faces (CR 709 split, 712 dupla face e modal, 716 aventura) ----
// No banco: os campos de cima são a frente (ou a metade esquerda / a criatura da aventura) e faces[0] é a outra.
// o.face: undefined/null = frente; 0 = faces[0]; na pilha um split pode estar 'esq' (só a metade esquerda, 709.3b)
// ou 'fundida' (as duas, 702.102b). Fora da pilha e do campo a carta tem só a frente (712.6a, 716.4) — o mover zera.
const coresDoCusto = (custo?: Custo) => CORES.filter(c => JSON.stringify((custo && custo.p) || []).includes(c)).join('');
// os alvos da metade direita vêm depois dos da esquerda na mágica fundida: {alvo: N} anda N + deslocamento
const deslocaAlvos = (v: any, d: number): any => Array.isArray(v) ? v.map(x => deslocaAlvos(x, d))
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'alvo' && typeof x === 'number' ? x + d : deslocaAlvos(x, d)])) : v;
const FACES = new WeakMap<object, Map<any, any>>();
M.dadoFace = (c, face) => {
  if (face == null || !c.faces) return c;
  let m = FACES.get(c); if (!m) FACES.set(c, (m = new Map()));
  if (m.has(face)) return m.get(face);
  const { faces, ...frente } = c, f = faces[0] || {};
  let d;
  if (face === 'esq') d = { ...frente, vm: M.vmDe(c.custo || {}), cores: coresDoCusto(c.custo) };   // 709.3b
  else if (face === 'portas') {                                                                     // Room com as duas portas destrancadas (709.5): o texto das duas
    const jun = (k: string) => [...(c[k] || []), ...(f[k] || [])];
    d = { ...frente, custo: M.somaCusto(c.custo || {}, f.custo || {}), vm: M.vmDe(c.custo || {}) + M.vmDe(f.custo || {}), cores: coresDoCusto(M.somaCusto(c.custo || {}, f.custo || {})),
      est: jun('est'), gat: jun('gat'), atv: jun('atv'), subst: jun('subst'), kw: jun('kw') };
    for (const k of ['est', 'gat', 'atv', 'subst', 'kw']) if (!d[k].length) delete d[k];
  } else if (face === 'trancada') {                                                                 // Room com as duas trancadas: sem nome, custo nem texto (709.5); fica o tipo
    const { est, gat, atv, subst, kw, fx, alvos, ...resto } = frente;
    d = { ...resto, custo: {}, vm: 0, cores: '' };
  }
  else if (face === 'fundida') {                                                                   // 702.102b–d
    const n = (c.alvos || []).length;
    d = { ...frente, custo: M.somaCusto(c.custo || {}, f.custo || {}), alvos: [...(c.alvos || []), ...(f.alvos || [])],
      fx: [...(c.fx || []), ...deslocaAlvos(f.fx || [], n)], vm: c.vm };
  } else {
    // 712.6d: dupla face que transforma tem o valor de mana da frente; modal, aventura e split, o da própria face
    const vm = c.forma === 'duplaFace' ? (c.vm || 0) : f.vm ?? (f.custo ? M.vmDe(f.custo) : 0);
    d = { ...f, ci: c.ci, vm, ...(c.forma === 'split' ? { cores: coresDoCusto(f.custo) } : {}) };
  }
  m.set(face, d);
  return d;
};
M.formaDe = (e: Estado, o: Obj) => (o.ficha ? null : M.carta(o.n).forma) || null;
// Room (709.5): carta dividida com uma linha de tipo só (subtipo Room). No campo cada metade (porta) está trancada ou
// destrancada (o.portas {e, d}); a face lida é a das portas destrancadas: 'esq', 0 (direita), 'portas' (as duas) ou 'trancada'.
M.ehRoom = (c?: Dado | null) => !!c && c.forma === 'split' && !!c.faces && (c.sub || []).includes('Room');
M.facePortas = (P: { e?: boolean; d?: boolean }) => P.e && P.d ? 'portas' : P.e ? 'esq' : P.d ? 0 : 'trancada';

// ---- sorteio determinístico (mulberry32; o estado guarda a semente, clone repete a sorte) ----
M.aleat = (e: Estado) => {
  let t = (e.rng = (e.rng + 0x6D2B79F5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const NADA = { p: 0, r: 0, kw: [] as any[], gat: [] as any[], atv: [] as any[] };
export function afeta(e: Estado, F: Obj, s: Estatica, o: Obj, ctx: Ctx) {
  if (s.afeta === 'este') return o.id === F.id && o.ts === F.ts;
  if (s.afeta === 'equipada') return !!F.anexo && F.anexo.id === o.id && F.anexo.ts === o.ts;
  return M.bate(e, o, { zona: 'campo', ...s.afeta }, ctx);
}
