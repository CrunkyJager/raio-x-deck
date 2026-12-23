// src/analise/banco.ts — T44: o que cada carta FAZ, lido do banco próprio (banco/cartas/*.json), não do texto em inglês.
// Monta um perfil por carta: as funções do Raio-X (ramp, compra, remoção, limpa-mesa, proteção, contramágica, recursão,
// tutor, fichas…) e os detalhes que pesam na efetividade (repete? na hora? quantas cartas? só um lado da mesa? o oponente
// pode pagar?). A análise usa o perfil quando a carta está no banco; a regex e as etiquetas do Scryfall ficam de reserva
// para carta sem dado e para as frases que o banco ainda marca em `falta`.
import { bancoProprio } from '../dados/cartas';
import type { Carta as CartaB, RxFx, RxFiltro, RxAlvo, RxKw } from '../tipos/carta';

type F = RxFiltro;
/** Onde o efeito está: mágica ao resolver, gatilho, ativada, estática. */
interface Ctx { onde: 'mag' | 'gat' | 'atv' | 'est'; rep: boolean; alvos: RxAlvo[]; fase: boolean; atvMana: number; atvPede: boolean; modal: boolean }

export interface Perfil {
  /** funções (as chaves de ROLES) */
  f: Set<string>;
  /** funções que a carta faz mais de uma vez (gatilho que não é o dela entrar, ativada que não se sacrifica, estática) */
  rep: Set<string>;
  /** instantânea ou com lampejo */
  inst: boolean;
  /** o banco ainda não sabe todas as frases dela (cai na reserva) */
  falta: boolean;
  /** ramp: pedra, dork, terreno, tesouro, ritual, condicional, reduz (redutor de custo), altar */
  ramp: string | null;
  /** redutor de custo das suas mágicas, lido do `est` (reduzCusto com filtro, ou custoAlternativo de graça): quanto tira, de quais, e se é de graça */
  reduz: { qtd: number; afeta: RxFiltro; gratis: boolean } | null;
  draw: { n: number; loot: boolean; todos: boolean; rec: boolean; fase: boolean; atv: boolean; atvMana: number; atvPede: boolean; topo: boolean;
    /** quantas cartas de cada vez, só quando o número é fixo (Skullclamp: 2), e o equipar que se paga antes */
    fixo: number; equipar: number };
  removal: { alcance: '' | 'permanente' | 'criaturaMais' | 'criatura' | 'artenc' | 'outro'; cor: string; restrito: boolean; soMao: boolean; edito: boolean; todosSacrificam: boolean; compensa: boolean; dano: number;
    /** a remoção vem do gatilho da criatura equipada (Sword of Fire and Ice): custo de equipar que se paga antes de remover */
    equipar: number;
    /** a remoção só vem de habilidade ativada: a mana da mais barata (Venat: 7); 0 quando há outra fonte (mágica, gatilho) ou é de graça */
    ativar: number;
    /** o dano é contado pela sua mesa (Kabira Takedown: 1 por criatura sua) */
    danoConta: boolean };
  wipe: { lado: boolean; dano: number; sobrecarga: boolean; naoSub: string[] };
  counter: { pagavel: boolean; restrito: boolean };
  protect: { todas: boolean; fica: boolean };
  /** paga por qualquer tribo: conta "tipo em comum" (Coat of Arms, Shared Animosity) ou age no tipo escolhido (Vanquisher's Banner) */
  triboQualquer: boolean;
  /** dano ou perda de vida em cada oponente que se repete (ativada sem se sacrificar, gatilho, lealdade +): fecha o jogo sozinha */
  fim: boolean;
  /** T32: o que a carta faz com a MESA (não só com você), lido da estrutura do banco */
  marcas: Marcas;
}

/** T32 (planejamento/t32-plano.md): marcas para group hug, stax e caos, derivadas de op/modo/quem, sem etiqueta à mão. */
export interface Marcas {
  /** força criaturas dos oponentes a atacar (incitar, deveAtacar/incitado nelas) */
  goad: boolean;
  /** controle: '' não; temporario = toma até o fim do turno (Insurrection); permanente = toma de vez (Captivating Vampire);
   *  doa = dá permanente sua a outro (Zedruu, Humble Defector); troca = toma e dá (Gilded Drake, Oko) */
  controle: '' | 'temporario' | 'permanente' | 'doa' | 'troca';
  /** resultado ao acaso: dado, descarte ou modo ao acaso (ordem aleatória no fundo do grimório não conta) */
  aleatorio: boolean;
  /** efeitos que valem para TODOS os jogadores (ops: comprar, descartar, sacrificar…) */
  simetrico: string[];
  /** restrições aos outros (modos da estática) e quem sofre: só oponentes ou todos (você também) */
  trava: { modos: string[]; quem: '' | 'oponentes' | 'todos'; tipos: string[] };
  /** dá carta/ficha/vida/mana a um oponente (Ms. Bumbleflower, Phelddagrif): group hug */
  daOponente: boolean;
  /** ganha quando o oponente compra ou descarta (Nekusar, Xyris, Smothering Tithe, Megrim): compra simétrica vira arma */
  puneCompra: boolean;
  /** faz oponente comprar (Fevered Visions, Howling Mine, Wheel and Deal): com quem pune compra, é munição */
  opCompra: boolean;
  /** roda (wheel): troca a mão de oponentes por cartas novas (Windfall, Winds of Change, Wheel and Deal) */
  roda: boolean;
  /** faz oponente (ou todos) descartar (Mind Rot, Wheel of Fortune, Liliana of the Veil): munição para "sempre que um oponente descarta" (Waste Not, Megrim) */
  opDescarta: boolean;
  /** cemitério (Teval, Muldrotha): tira carta sua do cemitério (reanima, recursão, flashback, delve, fuga, joga do cemitério) */
  tiraCemit: boolean;
  /** paga quando carta sai do seu cemitério ou entra/é conjurada de lá (Kishla Skimmer, River Kelpie) */
  pagaCemit: boolean;
  /** enche o próprio cemitério: moe a si mesmo, cava jogando o resto no cemitério, busca para o cemitério (Entomb) */
  encheCemit: boolean;
}
/** simétrico que DÁ algo a todos (group hug); o resto (descartar, sacrificar, dano…) tira de todos */
export const SIMETRICO_BOM = new Set(['comprar', 'mana', 'ficha', 'ganharVida', 'buscar', 'jogar']);
const TRAVAS = new Set(['naoPodeConjurar', 'naoPodeEntrar', 'aumentaCusto', 'ataqueCusta', 'bloqueioCusta', 'naoPodeAtivar', 'naoPodeAtacar', 'maxAtacantes', 'naoGanhaVida', 'naoDispara', 'custoProibido', 'oponentesNaoProcuram', 'maoMax', 'maxDesvirar', 'maxCompras']);
const SIMETRICOS = new Set(['comprar', 'mana', 'ficha', 'ganharVida', 'buscar', 'jogar', 'descartar', 'sacrificar', 'perderVida', 'dano', 'destruir', 'exilar', 'moer', 'marcador', 'mover']);
/** em quem a restrição pega: 'eu' (só você/esta carta), 'oponentes', 'todos' */
function alvoTrava(s: any): '' | 'eu' | 'oponentes' | 'todos' {
  if (s.aoMirar) return 'eu';                                             // Kopala, Terror of the Peaks: protege as suas
  if (s.modo === 'oponentesNaoProcuram' || s.modo === 'bloqueioCusta') return 'oponentes';   // bloqueio contra as suas atacantes (Archangel of Tithes)
  if (s.modo === 'maoMax' && typeof s.qtd !== 'number') return 'eu';                          // tirar o limite (Folio of Fancies) não trava ninguém
  const afeta = s.afeta;
  if (afeta !== 'este' && s.contra && (s.contra.jog === 'voce' || s.contra === 'voce')) return 'oponentes';   // não atacam você: Ghostly Prison, Vow of Duty (Aura no bicho do outro)
  if (afeta === 'cadaOponente' || afeta === 'oponente') return 'oponentes';
  if (afeta === 'cadaJogador') return 'todos';
  if (afeta === 'voce' || afeta === 'este' || afeta === 'equipada') return 'eu';
  if (afeta && typeof afeta === 'object') return afeta.ctrl === 'oponente' ? 'oponentes' : afeta.ctrl === 'voce' || afeta.este || afeta.equipada ? 'eu' : 'todos';
  return '';
}
function marcasDe(c: CartaB): Marcas {
  const res: Marcas = { goad: false, controle: '', aleatorio: false, simetrico: [], trava: { modos: [], quem: '', tipos: [] }, daOponente: false, puneCompra: false, opCompra: false, roda: false, opDescarta: false, tiraCemit: false, pagaCemit: false, encheCemit: false };
  let tiraMao = false;
  const simet = new Set<string>(), modos = new Set<string>(), tipos = new Set<string>();
  let toma: '' | 'temporario' | 'permanente' = '', doa = false;
  // atual = quem é 'cadaAtual'/'doEvento' aqui dentro: repetirCada cadaJogador/cadaOponente (Molten Psyche) ou gatilho na vez do oponente (Fevered Visions)
  // cemitério: alvos do objeto que estão no seu cemitério (Reanimate, Victimize); vale para os fx do mesmo objeto
  const doCemit = (f: any) => f && typeof f === 'object' && f.zona === 'cemiterio' && f.dono !== 'oponente' && f.ctrl !== 'oponente';
  const miraJogador = JSON.stringify(c).includes('"f":"jogador"');   // Hedron Crab: o alvo pode ser você
  const KW_CEMIT = new Set(['flashback', 'harmonizar', 'saltoInicial', 'delve', 'fuga', 'eternizar', 'dragar']);
  if ((c.kw || []).some(k => KW_CEMIT.has(k.k))) res.tiraCemit = true;
  const anda = (o: any, todos: boolean, atual = '', alvosCemit: Set<number> = new Set()): void => {
    if (Array.isArray(o)) {
      // você faz X e depois cada oponente faz X = todos fazem X (Kynaios and Tiro: cada um pode pôr um terreno)
      const meus = new Set(o.filter(x => x && x.op && SIMETRICOS.has(x.op) && x.quem === 'voce').map(x => x.op));
      for (const x of o) if (x && x.op === 'repetirCada' && x.cada === 'cadaOponente') for (const y of x.fx || []) if (y && y.quem === 'cadaAtual' && !y.se && meus.has(y.op)) simet.add(y.op);
      for (const x of o) anda(x, todos, atual, alvosCemit); return;
    }
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o.alvos)) alvosCemit = new Set(o.alvos.map((a: any, i: number) => doCemit(a && a.f) ? i : -1).filter((i: number) => i >= 0));
    if (o.op === 'mover' && o.para !== 'cemiterio' && (o.de === 'cemiterio' && !(o.f && (o.f.dono === 'oponente' || o.f.ctrl === 'oponente')) || doCemit(o.f) || (o.em && (alvosCemit.has(o.em.alvo) || doCemit(o.em.todos))))) res.tiraCemit = true;
    if (o.modo === 'podeJogar' && o.de === 'cemiterio') res.tiraCemit = true;
    if ((o.ev === 'saiCemiterio' && !(o.quem && o.quem.dono === 'oponente')) || ((o.ev === 'entra' || o.ev === 'conjura') && o.de === 'cemiterio')) res.pagaCemit = true;
    if ((o.op === 'moer' && (o.quem == null || o.quem === 'voce' || (o.quem === 'alvoJogador' && miraJogador))) || (o.op === 'cavar' && o.resto === 'cemiterio') || (o.op === 'buscar' && o.para === 'cemiterio') || (o.op === 'descartar' && (o.quem == null || o.quem === 'voce'))) res.encheCemit = true;
    if (o.op === 'repetirCada' && (o.cada === 'cadaJogador' || o.cada === 'cadaOponente')) atual = o.cada;
    else if (o.ev && (o.deQuem === 'oponente' || o.deQuem === 'cadaOponente' || o.jog === 'oponente' || o.jog === 'cadaOponente')) atual = 'cadaOponente';
    else if (o.ev && (o.deQuem === 'cadaJogador' || o.jog === 'cadaJogador')) atual = 'cadaJogador';
    const deTodos = todos || o.deQuem === 'cadaJogador' || o.jog === 'cadaJogador' || atual === 'cadaJogador';
    const quemAtual = o.quem === 'cadaAtual' || o.quem === 'doEvento' ? atual : '';
    if (o.op === 'incitar') res.goad = true;
    if ((o.modo === 'incitado' && o.afeta !== 'este') || (o.modo === 'deveAtacar' && alvoTrava(o) === 'oponentes')) res.goad = true;   // Ghoulish Impetus incita a encantada
    if (o.op === 'ganharControle') { if (o.trocaCom) { doa = true; toma = 'permanente'; } else if (o.quem && o.quem !== 'voce') doa = true; else if (o.dura === 'fimDoTurno') toma ||= 'temporario'; else toma = 'permanente'; }
    if (o.dado !== undefined || o.op === 'rolarDado' || (o.aleatorio && o.op && o.op !== 'cavar')) res.aleatorio = true;   // rolarDado: Mr. House   // cavar ao acaso = só a ordem no fundo
    // pune a mão: compra/descarte do oponente (Smothering Tithe, Megrim) ou de qualquer jogador com dano/perda de vida (Phyrexian Tyranny)
    if ((o.ev === 'compra' || o.ev === 'descarta') && (o.jog === 'oponente' || o.jog === 'cadaOponente' || (o.jog === 'cadaJogador' && JSON.stringify(o.fx || []).match(/"op":"(dano|perderVida)","quem":"doEvento"/)))) res.puneCompra = true;
    const quemOponente = o.quem === 'oponente' || o.quem === 'cadaOponente' || o.quem === 'alvoJogador' || (o.quem && typeof o.quem === 'object' && 'alvo' in o.quem);
    if (o.op && SIMETRICO_BOM.has(o.op) && (quemOponente || quemAtual === 'cadaOponente')) res.daOponente = true;
    if (o.op && SIMETRICOS.has(o.op) && (o.quem === 'cadaJogador' || (deTodos && (o.quem === 'doEvento' || o.quem === 'cadaAtual')))) simet.add(o.op);
    if (o.op === 'comprar' && (o.quem === 'cadaJogador' || quemOponente || quemAtual)) res.opCompra = true;
    if (o.op === 'descartar' && (o.quem === 'cadaJogador' || quemOponente || quemAtual)) res.opDescarta = true;
    if ((o.op === 'descartar' && o.qtd === 'maoInteira') || (o.op === 'mover' && o.em && o.em.todos && o.em.todos.zona === 'mao' && o.para !== 'campo')) tiraMao = true;
    if (o.modo && TRAVAS.has(o.modo)) {
      const quem = alvoTrava(o);
      if (quem === 'oponentes' || quem === 'todos') {
        modos.add(o.modo); if (quem === 'todos' || !res.trava.quem) res.trava.quem = quem;
        for (const filtro of [o.afeta, o.causa, o.f]) if (filtro && typeof filtro === 'object') for (const tipo of filtro.tipo || []) tipos.add(tipo);   // em que tipo pega (Null Rod: Artifact)
      }
    }
    for (const [k, v] of Object.entries(o)) if (k !== 'rev' && k !== 'falta') anda(v, deTodos, atual, alvosCemit);
  };
  anda(c, false);
  res.roda = res.opCompra && tiraMao;
  res.controle = doa ? (toma ? 'troca' : 'doa') : toma;
  res.simetrico = [...simet]; res.trava.modos = [...modos]; res.trava.tipos = [...tipos];
  return res;
}

const NUM = (q: unknown, x = 3): number => typeof q === 'number' ? q : q === 'X' ? x : q == null ? 1 : 2;
const filtroDe = (em: unknown, alvos: RxAlvo[]): F | string | null => {
  if (em && typeof em === 'object') {
    if ('alvo' in (em as any)) { const a = alvos[(em as any).alvo]; return a ? a.f : null; }
    if ('todos' in (em as any)) return (em as any).todos;
  }
  return typeof em === 'string' ? em : null;
};
const tipos = (f: F | string | null) => (f && typeof f === 'object' ? f.tipo || [] : []);
const deMim = (f: F | string | null) => f === 'este' || f === 'equipada' || (!!f && typeof f === 'object' && (f.ctrl === 'voce' || f.este || f.equipada || f.dono === 'voce'));
const noCemiterio = (f: F | string | null) => !!f && typeof f === 'object' && f.zona === 'cemiterio';
const PROT = new Set(['antimagia', 'indestrutivel', 'manto', 'protecao', 'resguardo']);
const COMBATE = new Set(['atropelar', 'voar', 'ameaca', 'golpeDuplo', 'pressa', 'intimidar', 'caminhadaTerreno']);
const temKw = (kw: RxKw[] | undefined, s: Set<string>) => (kw || []).some(k => s.has(k.k));
const LAND = (f: F | undefined) => !!f && ((f.tipo || []).includes('Land') || (f.sub || []).some(s => /^(Forest|Plains|Island|Swamp|Mountain)$/.test(s)));

function novo(c: CartaB): Perfil {
  return {
    f: new Set(), rep: new Set(), falta: !!(c.falta && c.falta.length),
    inst: c.tipos.includes('Instant') || (c.kw || []).some(k => k.k === 'lampejo'), ramp: null, reduz: null,
    draw: { n: 0, loot: false, todos: false, rec: false, fase: false, atv: false, atvMana: 0, atvPede: false, topo: false, fixo: 0, equipar: 0 },
    removal: { alcance: '', cor: '', restrito: false, soMao: false, edito: false, todosSacrificam: false, compensa: false, dano: 0, equipar: 0, ativar: 0, danoConta: false },
    wipe: { lado: false, dano: 0, sobrecarga: (c.kw || []).some(k => k.k === 'sobrecarga'), naoSub: [] },
    counter: { pagavel: false, restrito: false }, protect: { todas: false, fica: false },
    marcas: marcasDe(c),
    triboQualquer: /"tipoEmComum"|"o":"tipoCriatura"|"escolhido"/.test(JSON.stringify(c)),
    fim: false,
  };
}
const manaN = (m: any) => m ? (m.g || 0) + (m.p || []).length : 0;
const RAMP_ORDEM = ['pedra', 'dork', 'terreno', 'reduz', 'tesouro', 'ritual', 'condicional'];
function poeRamp(P: Perfil, t: string) { if ((P as any).terreno) return; P.f.add('ramp'); if (P.ramp == null || RAMP_ORDEM.indexOf(t) < RAMP_ORDEM.indexOf(P.ramp)) P.ramp = t; }
function poe(P: Perfil, k: string, x: Ctx) { P.f.add(k); if (x.rep) P.rep.add(k); }
// cada oponente, ou o oponente que fez o evento (Scrawling Crawler: cada compra de oponente custa 1 vida a ele) — repete com todos
const fimSe = (P: Perfil, e: any, x: Ctx) => { if ((e.quem === 'cadaOponente' || (e.quem === 'doEvento' && (x as any).evOp)) && x.rep) P.fim = true; };

function alcance(f: F | string | null): Perfil['removal']['alcance'] {
  if (f === 'qualquerAlvo') return 'criaturaMais';
  if (!f || typeof f !== 'object') return 'outro';
  const t = f.tipo || [];
  if (t.includes('Permanent') || t.length >= 3) return 'permanente';
  if (t.includes('Creature') && t.length > 1) return 'criaturaMais';
  if (t.includes('Creature')) return 'criatura';
  if (t.every(x => x === 'Artifact' || x === 'Enchantment') && t.length) return 'artenc';
  return 'outro';
}
const restrito = (f: F | string | null) => !!f && typeof f === 'object' && !!(f.vm || f.poder || f.resist || f.virada === true || f.atacando || f.sub || f.kw || f.ficha || f.comMarcador || (f.nao || []).some(x => x !== 'Land' && x !== 'Token'));
const MELHOR: Perfil['removal']['alcance'][] = ['permanente', 'criaturaMais', 'criatura', 'artenc', 'outro', ''];

function remove(P: Perfil, f: F | string | null, x: Ctx, como: 'sai' | 'mao' | 'dano' | 'edito', qtd?: unknown) {
  if (noCemiterio(f)) { poe(P, 'gyhate', x); return; }
  if (deMim(f)) return;
  if (f && typeof f === 'object' && !(f.tipo || []).length && !f.sub && f.zona !== 'campo') return;
  const R = P.removal, a = alcance(f);
  if (MELHOR.indexOf(a) < MELHOR.indexOf(R.alcance)) R.alcance = a;
  if (f && typeof f === 'object' && f.cor) R.cor = String(f.cor);
  if (restrito(f)) R.restrito = true;
  if (como === 'mao') R.soMao = R.soMao || !P.f.has('removal'); else R.soMao = false;
  if (como === 'dano' && typeof qtd === 'number') R.dano = Math.max(R.dano, qtd);
  else if (como === 'dano') { R.dano = 99; if (qtd && typeof qtd === 'object' && (qtd as any).conta) R.danoConta = true; }
  if ((x as any).equipar) R.equipar = Math.max(R.equipar, (x as any).equipar);
  const ativa = x.onde === 'atv' ? x.atvMana : 0; R.ativar = P.f.has('removal') ? Math.min(R.ativar, ativa) : ativa;
  poe(P, 'removal', x);
}
function limpa(P: Perfil, f: F, x: Ctx, qtd?: unknown) {
  if (noCemiterio(f) || f.zona === 'grimorio' || f.zona === 'mao') { if (noCemiterio(f)) poe(P, 'gyhate', x); return; }
  if (deMim(f) || f.nomeDoAlvo !== undefined) return;   // nomeDoAlvo: "e as outras com o mesmo nome" (Maelstrom Pulse) é remoção do alvo, não limpa-mesa
  const t = f.tipo || [];
  if (t.length && !t.some(y => y === 'Creature' || y === 'Permanent' || y === 'Artifact' || y === 'Enchantment' || y === 'Planeswalker')) return;
  if (f.ctrl === 'oponente') P.wipe.lado = true;
  for (const s of f.nao || []) if (!['Land', 'Token', 'Creature', 'Artifact', 'Enchantment', 'Legendary', 'Basic'].includes(s)) P.wipe.naoSub.push(s);
  if (typeof qtd === 'number') P.wipe.dano = P.wipe.dano ? Math.min(P.wipe.dano, qtd) : qtd;
  poe(P, 'wipe', x);
}

/** o exilado volta ao campo no próximo passo final, sem condição (a Parting Gust só devolve se o presente não foi prometido) */
const voltaNoFim = (lista: RxFx[]) => lista.some(e => { const q = (e as any).quando; return e.op === 'gatilhoAtrasado' && !(e as any).se && q && q.ev === 'fase' && q.passo === 'final' && (q.fx || []).some((y: any) => y.op === 'mover' && y.de === 'exilio' && y.para === 'campo'); });
function fxs(P: Perfil, lista: RxFx[] | undefined, x: Ctx, c: CartaB) {
  if (!lista) return;
  const ops = lista.map(e => e.op);
  // compra e descarta o mesmo tanto (ou mais): só filtra a mão
  const nC = lista.filter(e => e.op === 'comprar' && (e.quem == null || e.quem === 'voce')).reduce((s, e) => s + NUM(e.qtd), 0);
  const nD = lista.filter(e => e.op === 'descartar' && (e.quem == null || e.quem === 'voce')).reduce((s, e) => s + NUM(e.qtd, 1), 0);
  if (nC && nD) { poe(P, 'cardflow', x); if (nD >= nC) P.draw.loot = true; }
  // exilar e devolver ao campo na mesma resolução: blink
  if (ops.includes('exilar') && lista.some(e => e.op === 'mover' && e.para === 'campo' && (e.de === 'exilio' || e.em === 'anterior' || !e.de))) {
    const ex = lista.find(e => e.op === 'exilar')!, fl = filtroDe(ex.em, x.alvos);
    if (deMim(fl) || fl === 'este' || (fl && typeof fl === 'object' && fl.ctrl !== 'oponente')) poe(P, 'blink', x);
  }
  for (const e of lista) {
    const fl = e.em === 'doEvento' && (x as any).evQuem ? (x as any).evQuem : filtroDe(e.em, x.alvos);
    const quemEu = e.quem == null || e.quem === 'voce' || e.quem === 'controlador' && x.onde !== 'mag';
    const bom = quemEu || filtroDe(e.quem, x.alvos) === 'jogador';   // "jogador-alvo compra/cria": quem joga escolhe a si mesmo
    switch (e.op) {
      case 'mana': {
        if (c.tipos.includes('Land')) break;
        if (x.onde === 'mag') { poeRamp(P, 'ritual'); break; }
        if (x.onde === 'atv' && x.atvPede) { P.f.add('sac'); break; }   // altar: peça de combo, não acelera
        if (x.onde === 'gat' && !x.fase && !(x as any).aoVirar) { poeRamp(P, 'condicional'); break; }
        poeRamp(P, c.tipos.includes('Creature') ? 'dork' : 'pedra'); break;
      }
      case 'ficha': {
        const nome = e.token && (e.token as any).nome;
        if (e.quem === 'controlador' && x.onde === 'mag') { P.removal.compensa = true; break; }
        if (nome === 'Treasure' && bom) poeRamp(P, x.onde === 'gat' && !x.fase ? 'condicional' : 'tesouro');
        else if (nome === 'Powerstone' && bom) poeRamp(P, 'condicional');
        // fichas nomeadas: a habilidade está no nome (Clue {2}: compra; Food {2}: 3 de vida; Blood {1}: descarta e compra)
        if (bom && nome === 'Clue') { poe(P, 'draw', x); P.draw.n = Math.max(P.draw.n, 1); P.draw.atv = true; P.draw.atvMana = Math.max(P.draw.atvMana || 0, 2); }
        if (bom && nome === 'Food') poe(P, 'lifegain', x);
        if (bom && nome === 'Blood') poe(P, 'cardflow', x);
        if (bom) poe(P, 'tokens', x);
        if (e.token && (e.token as any).copiaDe) poe(P, 'copy', x);
        break;
      }
      case 'buscar': {
        if (e.quem === 'controlador' || e.quem === 'dono' || e.quem === 'cadaJogador') break;   // Path to Exile: o terreno é do outro
        const para = e.para || (e.destinos && e.destinos.some(d => d.para === 'campo') ? 'campo' : e.destinos?.[0]?.para);
        if (LAND(e.f)) { if (para === 'campo') poeRamp(P, x.onde === 'gat' && !x.fase && !(x as any).etb ? 'condicional' : 'terreno'); }
        else poe(P, 'tutor', x);
        break;
      }
      case 'comprar': {
        if (e.quem === 'cadaJogador' || (e.quem === 'doEvento' && (x as any).todosJog)) P.draw.todos = true;   // Howling Mine: o jogador da vez
        else if (!bom) break;
        const n = NUM(e.qtd); P.draw.n = Math.max(P.draw.n, n); if (typeof e.qtd === 'number') P.draw.fixo = Math.max(P.draw.fixo, e.qtd);
        if ((x as any).equipar) P.draw.equipar = Math.max(P.draw.equipar, (x as any).equipar);
        if (x.fase) P.draw.fase = true; if (x.onde === 'atv') { P.draw.atv = true; P.draw.atvMana = x.atvMana; P.draw.atvPede = P.draw.atvPede || x.atvPede; }
        poe(P, 'draw', x);
        if (e.quem === 'cadaJogador' && lista.some(y => y.op === 'descartar' && (y.qtd === 'tudo' || (y as any).todos))) P.f.add('cardflow');
        break;
      }
      case 'cavar': case 'revelarTopo': {
        if (!bom && e.quem !== 'voce') { if (e.quem === 'dono' && e.para === 'campo') P.removal.compensa = true; break; }
        const vai = e.para || (e.destinos || []).map(d => d.para).find(Boolean);
        if (vai === 'mao' && (e as any).ateAchar && ((e as any).ateAchar.f || {}).nome === 'escolhido') { poe(P, 'tutor', x); break; }   // "until you reveal a card with the chosen name" (Demonic Consultation): tutor
        if (vai === 'mao' || (vai === 'exilio' && ops.includes('jogar')) || ops.includes('jogar')) {
          P.draw.n = Math.max(P.draw.n, e.pega === 'tudo' && typeof e.olha === 'number' ? e.olha : NUM(e.pega, 1)); P.draw.topo = true; if (x.fase) P.draw.fase = true; if (x.onde === 'atv' && !(x as any).umaVez) P.draw.atv = true; poe(P, 'draw', x);
        } else if (vai === 'campo') { if (LAND(e.f)) poeRamp(P, 'terreno'); else poe(P, 'speed', x); }
        break;
      }
      case 'mover': {
        if (!e.em && e.f) {   // escolhe da zona pelo filtro (Brainstorm devolve da mão; Whitemane Lion devolve a sua; Growth Spiral põe terreno da mão)
          const ff = e.f as F, de = ff.zona;
          if (de === 'mao' || de === 'grimorio') { if (e.para === 'campo') { if (LAND(ff)) poeRamp(P, x.onde === 'gat' && !x.fase && !(x as any).etb ? 'condicional' : 'terreno'); else poe(P, 'speed', x); } break; }
          if (deMim(ff) || ff.ctrl == null && ff.dono == null && de !== 'campo') { if (de === 'cemiterio' && e.para === 'mao') { poe(P, 'recursion', x); poe(P, 'draw', x); P.draw.rec = true; P.draw.n = Math.max(P.draw.n, NUM(e.qtd, 1)); } else if (de === 'cemiterio' && e.para === 'campo') poe(P, 'recursion', x); break; }
        }
        // escolhe do cemitério pelo filtro, de qualquer dono (Cemetery Prowler: "exile a card from a graveyard"): olha o filtro, não o alvo
        const fz = !e.em && e.f && typeof e.f === 'object' ? e.f as F : fl;
        const de = e.de || (fz && typeof fz === 'object' ? fz.zona : undefined), para = e.para;
        if (de === 'cemiterio') {
          const meu = !fz || typeof fz !== 'object' || fz.dono === 'voce' || fz.ctrl === 'voce' || (fz.dono == null && fz.ctrl == null && para !== 'grimorio');
          if (para === 'exilio' || (para === 'grimorio' && !meu)) { poe(P, 'gyhate', x); break; }
          if (para === 'mao' && meu) { poe(P, 'recursion', x); poe(P, 'draw', x); P.draw.rec = true; P.draw.n = Math.max(P.draw.n, NUM(e.qtd, 1)); }
          else if (para === 'campo') poe(P, 'recursion', x);
          break;
        }
        if (de === 'grimorio' || de === 'mao' || de === 'exilio') { if (para === 'campo' && de !== 'exilio') { if (fl && typeof fl === 'object' && LAND(fl)) poeRamp(P, 'terreno'); else poe(P, 'speed', x); } break; }
        if (fl === 'este' || fl === 'anterior' || fl === 'criadas' || fl === 'doEvento' && x.onde === 'gat') break;
        if (para === 'mao') { e.em && typeof e.em === 'object' && 'todos' in e.em ? limpa(P, fl as F, x) : remove(P, fl, x, 'mao'); }
        else if (para === 'grimorio' || para === 'exilio') { e.em && typeof e.em === 'object' && 'todos' in e.em ? limpa(P, fl as F, x) : remove(P, fl, x, 'sai'); }
        break;
      }
      case 'destruir': case 'exilar': {
        if (fl === 'este' || fl === 'anterior' || fl === 'criadas' || fl === 'escolhida' && x.onde !== 'mag') break;
        // só as permanentes de quem levou dano de combate desta criatura (Steel Hellkite): remoção cara, não limpa-mesa
        // exila e devolve no fim do turno (Phelia, Flickerwisp): não tira nada da mesa
        if (e.op === 'exilar' && voltaNoFim(lista)) { if (!(fl && typeof fl === 'object' && fl.ctrl === 'oponente')) poe(P, 'blink', x); break; }
        if (e.em && typeof e.em === 'object' && 'todos' in e.em && !(fl as any).ctrlFeridoEmCombatePorEste) limpa(P, fl as F, x); else remove(P, fl, x, 'sai');
        break;
      }
      case 'dano': {
        if (e.quem === 'cadaOponente' || e.quem === 'atacado' || e.quem === 'alvoJogador' || (e.quem && typeof e.quem === 'object')) { poe(P, 'drain', x); fimSe(P, e, x); break; }
        if (e.quem) break;
        if (fl === 'qualquerAlvo') poe(P, 'drain', x);
        const al = e.em && typeof e.em === 'object' && 'alvo' in e.em ? x.alvos[(e.em as any).alvo] : null;
        if (al && al.jog) poe(P, 'drain', x);
        if (fl && typeof fl === 'object' && fl.tipo && fl.tipo.length === 1 && fl.tipo[0] === 'Planeswalker') break;   // Boros Charm: jogador ou planeswalker
        if (e.em && typeof e.em === 'object' && 'todos' in e.em) limpa(P, fl as F, x, typeof e.qtd === 'number' ? e.qtd : undefined); else if (fl && fl !== 'jogador' && fl !== 'oponente') remove(P, fl, x, 'dano', e.qtd);
        break;
      }
      case 'perderVida': {
        if (e.quem !== 'voce' && e.quem !== 'controlador') { poe(P, 'drain', x); fimSe(P, e, x); } break;
      }
      case 'ganharVida': { if (bom) poe(P, 'lifegain', x); break; }
      case 'sacrificar': {
        const q = e.quem;
        if (q === 'voce' || q == null) break;
        const todos = !!(e.exceto || (e.em && typeof e.em === 'object' && 'todos' in e.em) || e.qtd === 'tudo');
        if (todos) limpa(P, (fl && typeof fl === 'object' ? fl : (e.f || {})) as F, x);
        else { const ff = (e.f || (fl && typeof fl === 'object' ? fl : null)) as F | null; remove(P, ff || { tipo: ['Creature'], zona: 'campo' }, x, 'edito'); P.removal.edito = true; if (q === 'cadaJogador') P.removal.todosSacrificam = true; poe(P, 'sac', x); }
        break;
      }
      case 'modificar': {
        const neg = (q: unknown) => typeof q === 'number' ? q < 0 : !!q && typeof q === 'object' && (q as any).mult < 0;
        if (neg(e.r)) { if (e.em && typeof e.em === 'object' && 'todos' in e.em) limpa(P, fl as F, x); else remove(P, fl, x, 'sai'); break; }
        if (deMim(fl) || fl === 'este' || (fl && typeof fl === 'object' && !fl.ctrl && x.alvos.length)) {
          const todas = e.em && typeof e.em === 'object' && 'todos' in e.em;
          if (temKw(e.kw, PROT)) { poe(P, 'protect', x); if (todas) P.protect.todas = true; if (e.dura && e.dura !== 'fimDoTurno') P.protect.fica = true; }
          if (todas && ((typeof e.p === 'number' && e.p > 0) || temKw(e.kw, COMBATE))) poe(P, 'combat', x);
          else if (temKw(e.kw, COMBATE) && !temKw(e.kw, PROT)) poe(P, 'combat', x);
        }
        break;
      }
      case 'efeitoTemporario': {
        for (const s of e.est || []) est(P, s as any, x, c, true);
        for (const g of e.gat || []) gat(P, g as any, { ...x, rep: true }, c);
        break;
      }
      case 'trocarAlvos': poe(P, 'protect', x); break;   // T70: muda o alvo da remoção que vinha no seu comandante (Deflecting Swat, Bolt Bend)
      case 'fasear': case 'regenerar': { if (deMim(fl) || fl === 'este' || fl === 'equipada' || x.alvos.length && fl && typeof fl === 'object' && !fl.ctrl) { poe(P, 'protect', x); if (e.em && typeof e.em === 'object' && 'todos' in e.em) P.protect.todas = true; } break; }
      case 'anular': {
        const f0 = fl; poe(P, 'counter', x);
        if (e.aMenosQue) P.counter.pagavel = true;
        if (f0 && f0 !== 'magica' && typeof f0 === 'object' && ((f0.tipo || []).length || f0.nao || f0.vm)) P.counter.restrito = true;
        break;
      }
      case 'ganharControle': poe(P, 'steal', x); break;
      case 'copiarPermanente': case 'copiarMagica': case 'copiarHabilidade': poe(P, 'copy', x); break;
      case 'faseExtra': case 'turnoExtra': poe(P, 'extra', x); break;
      case 'virarMonarca': case 'incitar': poe(P, 'politics', x); break;
      case 'marcador': if (!e.tirar && e.tipoMarc === '+1/+1') poe(P, 'counters', x); break;
      case 'proliferar': case 'dobrarMarcadores': poe(P, 'counters', x); break;
      case 'animar': poe(P, 'animate', x); break;
      case 'lutar': remove(P, filtroDe(e.com, x.alvos) || fl, x, 'dano'); break;
      case 'ganharJogo': P.f.add('wincon'); break;
      case 'perderJogo': if (e.quem !== 'voce') P.f.add('wincon'); break;
      case 'desvirar': if (e.em && typeof e.em === 'object' && 'todos' in e.em && deMim(fl)) poe(P, 'amplify', x); break;
      case 'jogar': {
        if (e.gratis) poe(P, 'speed', x);
        if (fl && typeof fl === 'object' && fl.zona === 'cemiterio') poe(P, 'recursion', x);
        break;
      }
      case 'descartar': if (e.quem && e.quem !== 'voce' && e.quem !== 'cadaJogador') P.f.add('stax'); break;
    }
    if (e.op === 'modal') for (const m of e.modos || []) fxs(P, m, { ...x, modal: true }, c);
    else if (e.fx) fxs(P, e.fx, x, c);
    if (e.op === 'gatilhoAtrasado' && e.quando) gat(P, e.quando as any, x, c);
    // reflexo ("when you do", 603.12): acontece junto com a habilidade que o cria; vale no contexto dela, com os alvos dele (Minsc & Boo −2, Sorin +1)
    if (e.op === 'reflexo' && e.quando) fxs(P, (e.quando as any).fx, { ...x, alvos: (e.quando as any).alvos || [] }, c);
  }
}
function est(P: Perfil, s: any, x: Ctx, c: CartaB, temporario = false) {
  const af = s.afeta, xx: Ctx = { ...x, onde: 'est', rep: !temporario };
  switch (s.modo) {
    case 'continuo': {
      const meu = af === 'equipada' || af === 'este' || deMim(af);
      if (meu && temKw(s.kw, PROT)) { poe(P, 'protect', xx); if (af !== 'este' && af !== 'equipada') P.protect.todas = true; if (!temporario) P.protect.fica = true; }
      if (meu && af !== 'este' && ((typeof s.p === 'number' && s.p > 0 && af !== 'equipada' || (s.p && typeof s.p === 'object')) || temKw(s.kw, COMBATE))) poe(P, 'combat', xx);
      if (af && typeof af === 'object' && af.ctrl === 'oponente' && typeof s.r === 'number' && s.r < 0) limpa(P, af, xx);
      // dá habilidade de mana às suas (Cryptolith Rite, Insidious Roots): ramp
      if (meu && af !== 'este' && s.habil && (s.habil.atv || []).some((a: any) => (a.fx || []).some((f: any) => f.op === 'mana'))) poeRamp(P, 'dork');
      break;
    }
    case 'reduzCusto': if (!s.deHabil && s.afeta !== 'este' && (s.quem == null || s.quem === 'voce')) poeRamp(P, 'reduz'); break;   // barateia só a si (Hagra Mauling, Blasphemous Act): não é ramp
    case 'terraExtra': P.f.add('ramp'); if (P.ramp == null) P.ramp = 'condicional'; break;
    case 'aumentaCusto': case 'naoPodeConjurar': case 'naoPodeAtacar': case 'maoMax': if (s.quem !== 'voce') P.f.add('stax'); break;
    case 'dobraGatilhoEntrar': P.f.add('amplify'); break;
    case 'protecaoJogador': case 'vidaNaoMuda': case 'naoPerdeVida': case 'naoPerdeJogo': poe(P, 'protect', xx); break;
    case 'conjurarComLampejo': case 'custoAlternativo': P.f.add('speed'); break;
    case 'naoPodeSerBloqueada': if (af !== 'este') P.f.add('combat'); break;
    case 'podeJogar': {
      if (s.de === 'grimorio' || (s.f && s.f.topo)) { P.f.add('draw'); P.rep.add('draw'); P.draw.topo = true; P.draw.n = Math.max(P.draw.n, 1); }
      if (s.de === 'cemiterio') { P.f.add('recursion'); P.rep.add('recursion'); }
      break;
    }
  }
}
function gat(P: Perfil, g: any, x: Ctx, c: CartaB) {
  const proprio = g.quem && g.quem.este && !g.quem.ouEste;
  const unico = (proprio && ['entra', 'morre', 'sai', 'conjura', 'vaiCemiterio'].includes(g.ev)) || g.ev === 'capitulo';
  const xx: Ctx = { ...x, onde: 'gat', rep: !unico, alvos: g.alvos || x.alvos, fase: g.ev === 'fase' && (g.deQuem == null || g.deQuem === 'voce' || g.deQuem === 'cadaJogador') };
  (xx as any).etb = proprio && g.ev === 'entra';
  // mana a mais quando você vira o terreno (Fertile Ground, Wild Growth, Utopia Sprawl): sai toda vez que se vira, é mana garantida
  (xx as any).aoVirar = g.ev === 'viraParaMana' && !!g.quem && typeof g.quem === 'object' && (g.quem.ctrl === 'voce' || g.quem.equipada === true || g.quem.este === true);   // a simétrica (Mana Flare) dá aos outros também: segue condicional
  (xx as any).todosJog = g.ev === 'fase' && g.deQuem === 'cadaJogador';
  // gatilho da criatura equipada: só rende depois de pagar o equipar (Sword of Fire and Ice: 3 + 2)
  if (g.quem && typeof g.quem === 'object' && g.quem.equipada === true) { const eq = ((c as any).kw || []).find((k: any) => k.k === 'equipar'); if (eq && eq.custo) (xx as any).equipar = (eq.custo.g || 0) + (eq.custo.p || []).length; }
  (xx as any).evQuem = g.quem && typeof g.quem === 'object' && !g.quem.este ? g.quem : null;   // 'doEvento' = o objeto do evento (Marauding Raptor: a SUA criatura que entra)
  (xx as any).evOp = (g.jog === 'oponente' || g.quem === 'oponente' || g.deQuem === 'oponente') && !g.alvos;   // o evento é de um oponente qualquer
  fxs(P, g.fx, xx, c);
}

function perfilDe(c: CartaB): Perfil {
  const P = novo(c); (P as any).terreno = c.tipos.includes('Land');   // terreno que busca terreno (Evolving Wilds) não é ramp
  const base: Ctx = { onde: 'mag', rep: false, alvos: c.alvos || [], fase: false, atvMana: 0, atvPede: false, modal: false };
  const um = (cc: CartaB) => {
    fxs(P, cc.fx, { ...base, alvos: cc.alvos || [] }, c);
    for (const g of cc.gat || []) gat(P, g, base, c);
    for (const a of cc.atv || []) {
      const ct: any = a.custo || {}, soEste = ct.sacrificar === 'este' || ct.exilarEste || ct.descartarEste;
      const pede = !!(ct.sacrificar && ct.sacrificar !== 'este') || !!ct.descartar || !!ct.exilarDe || !!ct.devolver;
      // custo em energia sem fonte que se repete na própria carta = uma ativação só (Unstable Amulet entra com 2 e gasta 2)
      const umaVez = !!ct.energia && !(cc.gat || []).some((g: any) => !(g.ev === 'entra' && g.quem && g.quem.este) && JSON.stringify(g.fx || '').includes('"energy"'));
      fxs(P, a.fx, { ...base, onde: 'atv', rep: !soEste && !umaVez && !((a as any).lealdade < 0), alvos: a.alvos || [], atvMana: manaN(ct.mana), atvPede: pede, umaVez } as Ctx, c);
      if (pede && ct.sacrificar && a.deMana !== true) P.f.add('sac');
    }
    for (const s of cc.est || []) est(P, s, base, c);
    for (const s of cc.subst || []) {
      const m: any = s.muda || {};
      if ((s.ev === 'ficha' || s.ev === 'marcador' || s.ev === 'dano') && (m.mult >= 2 || m.maisQtd || (Array.isArray(m.trocaPor) && m.trocaPor.length >= 2))) P.f.add('amplify');   // Academy Manufactor: uma ficha vira três
      if (s.ev === 'ficha') P.f.add('tokens');
      if (s.ev === 'marcador' && m.marcadores && '+1/+1' in m.marcadores) P.f.add('counters');
      if (s.ev === 'entra' && m.marcadores && '+1/+1' in m.marcadores && !(s.quem && (s.quem as any).este)) P.f.add('counters');
      if (s.ev === 'ganhaVida') P.f.add('lifegain');
      if ((s.ev === 'morre' || s.ev === 'vaiCemiterio' as any) && m.para === 'exilio') P.f.add('gyhate');
      if (s.ev === 'dano' && (m.prevenir || m.impedir) && s.quem && deMim(s.quem as any)) { P.f.add('protect'); P.rep.add('protect'); P.protect.fica = true; }
    }
    for (const k of cc.kw || []) {
      if (k.k === 'ciclar' || k.k === 'cicloTipo') P.f.add('cardflow');
      if (k.k === 'flashback' || k.k === 'harmonizar' || k.k === 'saltoInicial' || k.k === 'eternizar' || k.k === 'persistir' || k.k === 'mayhem') P.f.add('recursion');
    }
  };
  um(c);
  // carta fundida (Mishra, Claimed by Gix → Mishra, Lost to Phyrexia) só existe com a outra metade atacando junto: a face não entra no perfil
  const faces = (c as any).forma === 'fundir' ? [] : c.faces || [];
  for (const fc of faces) um(fc as any);
  // redutor das suas mágicas (Dragonspeaker Shaman: Dragões custam {2} a menos) e custo alternativo de graça por tipo
  // (Dracogenesis: Dragões sem pagar o custo): o efRamp mede quanto rende pelo que o filtro pega no deck
  for (const cc of [c, ...faces] as any[]) for (const s of cc.est || []) {
    const af = s.afeta; if (!af || typeof af !== 'object' || s.deHabil || s.aoMirar || s.se || (af.ctrl && af.ctrl !== 'voce') || (af.dono && af.dono !== 'voce')) continue;
    if (s.modo === 'reduzCusto' && (s.quem == null || s.quem === 'voce')) { const q = typeof s.qtd === 'number' ? s.qtd : 1; if (!P.reduz || (!P.reduz.gratis && q > P.reduz.qtd)) P.reduz = { qtd: q, afeta: af, gratis: false }; }
    if (s.modo === 'custoAlternativo' && s.gratis && !s.pagar) { P.reduz = { qtd: 0, afeta: af, gratis: true }; poeRamp(P, 'reduz'); }
  }
  // sobrecarga: o mesmo efeito em todas (Cyclonic Rift); o banco escreve a versão de um alvo e marca a palavra-chave
  if (P.wipe.sobrecarga && P.f.has('removal')) { P.f.add('wipe'); const a = (c.alvos || [])[0]; if (a && typeof a.f === 'object' && a.f.ctrl === 'oponente') P.wipe.lado = true; }
  if (P.f.has('wipe')) P.f.delete('removal');   // como no rolesOf de antes: limpa-mesa não conta também como pontual
  // T32: travar e política saem das marcas (antes eram só regex no inglês, SEMPRE_RESERVA)
  if (P.marcas.trava.quem) P.f.add('stax');
  if (P.marcas.goad || P.marcas.controle === 'doa') P.f.add('politics');
  return P;
}

const CACHE = new Map<string, Perfil | null>();
/** marcas da carta quando o banco a conhece por inteiro (sem `falta`); null = use a reserva (regex) */
/** paga por cada criatura SUA que entra (Cathars' Crusade, Impact Tremors): motor de deck que enche a mesa, mesmo caro */
export function pagaEntrada(nome: string): boolean {
  const B = bancoProprio(), c = B[nome] || B[nome.split(' // ')[0]]; if (!c) return false;
  return (c.gat || []).some((g: any) => g.ev === 'entra' && g.quem && typeof g.quem === 'object' && !g.quem.este && g.quem.ctrl === 'voce'
    && (!g.quem.tipo || g.quem.tipo.includes('Creature')));
}
/** T67: metamorfo (changeling) pelo banco: tem todos os tipos de criatura (Taurean Mauler, Mirror Entity) */
export function ehMetamorfo(nome: string): boolean {
  const B = bancoProprio(), c = (B[nome] || B[nome.split(' // ')[0]]) as (CartaB & { kw?: RxKw[] }) | undefined;
  return !!c && (c.kw || []).some(k => k.k === 'metamorfo');
}
export function marcasBanco(nome: string): Marcas | null { const perfil = perfilBanco(nome); return perfil && !perfil.falta ? perfil.marcas : null; }
const NOME_SIMETRICO: Record<string, string> = { comprar: 'carta', mana: 'mana', ficha: 'ficha', ganharVida: 'vida', buscar: 'terreno', jogar: 'jogada', mover: 'terreno', descartar: 'descarte', sacrificar: 'sacrifício', destruir: 'destruição', exilar: 'exílio', perderVida: 'perda de vida', dano: 'dano', moer: 'moer', marcador: 'marcador' };
const NOME_CONTROLE = { temporario: 'toma até o fim do turno', permanente: 'toma o controle', doa: 'dá o controle', troca: 'troca o controle' };
/** T32: as marcas em palavras, para a tela (detalhe da carta) */
export function nomesMarcas(nome: string): string[] {
  const marcas = marcasBanco(nome); if (!marcas) return [];
  const nomes: string[] = [];
  if (marcas.goad) nomes.push('força a atacar (goad)');
  if (marcas.controle) nomes.push(NOME_CONTROLE[marcas.controle]);
  if (marcas.trava.quem) nomes.push(marcas.trava.quem === 'oponentes' ? 'trava os oponentes' : 'trava todos (você também)');
  if (marcas.simetrico.length) nomes.push('para todos: ' + [...new Set(marcas.simetrico.map(k => NOME_SIMETRICO[k] || k))].join(', '));
  if (marcas.aleatorio) nomes.push('ao acaso');
  return nomes;
}
/** Perfil da carta pelo nome (o da análise: "Frente // Trás" ou só a frente); null se o banco não tem a carta. */
export function perfilBanco(nome: string): Perfil | null {
  if (CACHE.has(nome)) return CACHE.get(nome)!;
  const B = bancoProprio(), c = B[nome] || B[nome.split(' // ')[0]];
  const p = c ? perfilDe(c) : null;
  CACHE.set(nome, p);
  return p;
}

/** a carta (do banco) passa no filtro? só o que a análise precisa: tipo, nao, sub, vm */
function bate(c: CartaB, f: RxFiltro): boolean {
  const tudo = [...c.tipos, ...(c.sub || []), ...(c.super || [])], cmp = (f as any).vm, vm = c.vm ?? 0;
  if (f.tipo && f.tipo.length && !f.tipo.some(t => t === 'Permanent' ? !c.tipos.some(x => /Instant|Sorcery/.test(x)) : t === 'Spell' ? !(c.tipos as string[]).includes('Land') : (c.tipos as string[]).includes(t))) return false;
  if (f.nao && f.nao.some(t => tudo.includes(t))) return false;
  if ((f as any).super && (f as any).super.length && !(f as any).super.some((x: string) => (c.super as string[] || []).includes(x))) return false;
  if (f.sub && f.sub.length && !f.sub.some(s => (c.sub || []).includes(s))) return false;
  if (cmp && typeof cmp === 'object') { if (cmp.min != null && vm < cmp.min) return false; if (cmp.max != null && vm > cmp.max) return false; }
  return true;
}
/** o comandante transforma em criatura o que não é criatura (Bello: artefato/encantamento seu de valor 4+ vira 4/4 com pressa):
 *  a carta que ele anima é peça do plano dele, mesmo que a função dela seja outra (Thran Dynamo no Bello é ramp E ameaça). */
export function cmdAnima(cmd: string, carta: string): boolean {
  const B = bancoProprio(), k = B[cmd] || B[cmd.split(' // ')[0]], c = B[carta] || B[carta.split(' // ')[0]];
  if (!k || !c || c.tipos.includes('Creature')) return false;
  return ((k as any).est || []).some((e: any) => { const f = e.afeta;
    return f && typeof f === 'object' && f.ctrl === 'voce' && !f.este && (e.tipo || []).includes('Creature') && !(f.tipo || []).includes('Creature') && bate(c, f); });
}
/** T69: o comandante é criatura com habilidade de virar (Rin and Seri: {R}{G}{W}, vire: dano por Dog) e a carta dá pressa a quem
 *  ela equipa ou encanta (Lightning Greaves): ele usa a habilidade no turno em que entra, e de novo cada vez que volta. */
export function cmdUsaPressa(cmd: string, carta: string): boolean {
  const B = bancoProprio(), k = B[cmd] || B[cmd.split(' // ')[0]], c = B[carta] || B[carta.split(' // ')[0]];
  if (!k || !c || !k.tipos.includes('Creature') || !((k as any).atv || []).some((a: any) => a.custo?.virar)) return false;
  return ((c as any).est || []).some((e: any) => (e.afeta === 'equipada' || e.afeta === 'encantada') && (e.kw || []).some((w: any) => w.k === 'pressa'));
}
/** 18/12: quem arma sem pagar o equipar. `sozinha`: o equipamento se prende a uma criatura sua quando entra (Hammer of Nazahn,
 *  Embercleave) ou quando o comandante entra (Hero's Blade); o que se prende à ficha que ele mesmo cria (Nettlecyst) não conta,
 *  o comandante ainda paga. `outras`: prende os outros equipamentos, e de novo a cada vez (Sigarda's Aid, Forge Anew, Ardenn);
 *  o que prende uma vez só, ao entrar (Yuffie), não conta. */
export function equipaGratis(carta: string, cmds: string[]): { sozinha: boolean; outras: boolean } {
  const B = bancoProprio(), de = (n: string) => B[n] || B[n.split(' // ')[0]], c = de(carta) as any, res = { sozinha: false, outras: false };
  if (!c) return res;
  const ehEquip = (f: any) => !!f && typeof f === 'object' && (f.sub || []).includes('Equipment'), suaCriatura = (f: any) => !!f && (f.tipo || []).includes('Creature') && f.ctrl !== 'oponente';
  /** o que o `anexar` prende é um equipamento? (alvo, todos, ou o próprio que disparou) */
  const prende = (fx: any, dono: any) => ehEquip(fx.em?.todos) || (typeof fx.em?.alvo === 'number' && ehEquip(dono.alvos?.[fx.em.alvo]?.f)) || (fx.em === 'doEvento' && ehEquip(dono.quem));
  for (const g of c.gat || []) for (const fx of g.fx || []) if (fx.op === 'anexar') {
    const q = g.quem || {}, emSua = typeof fx.a?.alvo === 'number' && suaCriatura(g.alvos?.[fx.a.alvo]?.f);
    if (ehEquip(c) && g.ev === 'entra' && (((q.este || q.ouEste) && emSua) || (fx.em === 'este' && fx.a === 'doEvento' && !q.este && cmds.some(n => { const k = de(n); return !!k && bate(k, q); })))) res.sozinha = true;
    if (!q.este && prende(fx, g)) res.outras = true;
  }
  if ((c.atv || []).some((a: any) => a.custo?.virar && !a.custo.mana && !a.custo.sacrificar && (a.fx || []).some((fx: any) => fx.op === 'anexar' && prende(fx, a)))) res.outras = true;
  if ((c.est || []).some((e: any) => e.modo === 'primeiroEquiparGratis')) res.outras = true;
  return res;
}
/** 18/12: a mágica barateia a si mesma (Excalibur custa 12 menos o valor das históricas, Embercleave 6 menos um por atacante) */
export function barateiaASi(carta: string): boolean {
  const B = bancoProprio(), c = (B[carta] || B[carta.split(' // ')[0]]) as any;
  return !!c && (c.est || []).some((e: any) => e.modo === 'reduzCusto' && e.afeta === 'este' && !e.deHabil);
}
/** T72: a carta faz o gatilho do comandante disparar mais uma vez (Harmonic Prodigy: Shaman/Wizard; Nekusar é Wizard;
 *  Roaming Throne: o tipo escolhido; Solphim dobra o dano do Nekusar): o filtro do dobraGatilho pega o comandante e ele tem gatilho do evento que ela dobra. */
export function cmdDobrado(cmd: string, carta: string): boolean {
  const B = bancoProprio(), k = B[cmd] || B[cmd.split(' // ')[0]], c = B[carta] || B[carta.split(' // ')[0]];
  if (!k || !c || k === c) return false;
  const gat = ((k as any).gat || []) as any[]; if (!gat.length) return false;
  // dobra o dano que você causa fora de combate (Solphim) e o gatilho do comandante causa dano (Nekusar: 1 a cada compra)
  const danoCmd = gat.some(g => (g.fx || []).some((fx: any) => fx.op === 'dano'));
  if (danoCmd && ((c as any).subst || []).some((x: any) => x.ev === 'dano' && x.combate === false && x.por?.ctrl === 'voce' && (x.muda?.mult || 0) >= 2)) return true;
  return ((c as any).est || []).some((e: any) => { const f = e.afeta;
    if (e.modo !== 'dobraGatilho' || !f || typeof f !== 'object' || f.este || (f.ctrl && f.ctrl !== 'voce')) return false;
    const filtro = (f.sub || []).includes('escolhido') ? { ...f, sub: undefined } : f;
    return bate(k, filtro) && gat.some(g => !(e.evs || []).length || e.evs.includes(g.ev)); });
}
/** T75: o comandante busca a carta no grimório com habilidade que se repete (Sisay: permanente lendária): ela é peça do plano.
 *  Só filtro que escolhe (lendária, subtipo ou tipo que não seja só terreno); busca de terreno fica com o ramp. */
export function cmdBusca(cmd: string, carta: string): boolean {
  const B = bancoProprio(), k = B[cmd] || B[cmd.split(' // ')[0]], c = B[carta] || B[carta.split(' // ')[0]];
  if (!k || !c || k === c || c.tipos.includes('Land')) return false;
  return ((k as any).atv || []).some((a: any) => a.lealdade == null && !(a.custo?.sacrificar === 'este') && (a.fx || []).some((fx: any) => fx.op === 'buscar' && fx.f && typeof fx.f === 'object'
    && !LAND(fx.f) && ((fx.f.super || []).length || (fx.f.sub || []).length || (fx.f.tipo || []).some((t: string) => t !== 'Card')) && bate(c, fx.f)));
}
/** T76: o comandante conta as suas permanentes de um tipo escolhido (The Unluckiest Planeswalker: "draw two cards for each Aura you
 *  control"): cada uma que bate é peça do plano. Só filtro que escolhe (subtipo ou super); tipo largo, criatura e terreno não. */
export function cmdConta(cmd: string, carta: string): boolean {
  const B = bancoProprio(), k = B[cmd] || B[cmd.split(' // ')[0]], c = B[carta] || B[carta.split(' // ')[0]];
  if (!k || !c || k === c || c.tipos.includes('Land')) return false;
  const filtros: any[] = [];
  const anda = (x: any): void => { if (!x || typeof x !== 'object') return; if (Array.isArray(x)) { x.forEach(anda); return; }
    if (x.conta && x.conta.de && typeof x.conta.de === 'object' && x.conta.de.f) filtros.push(x.conta.de.f);
    for (const v of Object.values(x)) anda(v); };
  anda([(k as any).atv, (k as any).gat, (k as any).est]);
  return filtros.some(f => f && typeof f === 'object' && f.ctrl === 'voce' && (!f.zona || f.zona === 'campo')
    && ((f.sub || []).length || (f.super || []).length)   // "cada artefato" (Urza) já é o plano de artefatos: não vira peça de novo
    && !(f.tipo || []).some((t: string) => t === 'Creature' || t === 'Land') && bate(c, f));
}
/** T75: a habilidade ativada que se repete mais cara do comandante, em manas (Sisay: WUBRG = 5). Mana que chega depois dele ainda paga isso. */
export function cmdGastaMana(cmd: string): number {
  const B = bancoProprio(), k = B[cmd] || B[cmd.split(' // ')[0]]; if (!k) return 0;
  return Math.max(0, ...((k as any).atv || []).filter((a: any) => a.lealdade == null && !(a.custo?.sacrificar === 'este')).map((a: any) => { const m = a.custo?.mana; return m ? (typeof m.g === 'number' ? m.g : 0) + (m.p || []).length : 0; }));
}
/** T68: o comandante tira a carta do seu cemitério e cria uma cópia dela que é criatura (Anikthea: encantamento sem Aura vira
 *  ficha 3/3): a carta é peça do plano dele, mais fraca que no Bello porque antes precisa ir para o cemitério. */
export function cmdCopiaDoCemiterio(cmd: string, carta: string): boolean {
  const B = bancoProprio(), k = B[cmd] || B[cmd.split(' // ')[0]], c = B[carta] || B[carta.split(' // ')[0]];
  if (!k || !c || c.tipos.includes('Creature')) return false;
  return ((k as any).gat || []).some((g: any) => (g.fx || []).some((fx: any) => fx.op === 'ficha' && fx.token?.copiaDe && (fx.token.maisTipos || fx.token.tipos || []).includes('Creature'))
    && (g.alvos || []).some((al: any) => al.f && al.f.zona === 'cemiterio' && al.f.dono === 'voce' && bate(c, al.f)));
}
/** T73: quanto a carta faz terreno SEU entrar no campo (plano landfall, lido do banco; null = carta sem banco, use a reserva).
 *  Terreno extra por turno e jogar terreno do cemitério 1,5; terreno em massa para o campo (Scapeshift, Splendid Reclamation) 1,5;
 *  um terreno para o campo (fetch, Risen Reef, Kodama of the East Tree) 1; suas criaturas viram terreno (Ashaya) 1,5;
 *  terreno que devolve terreno para a mão (Boros Garrison: joga de novo, dispara duas vezes) 1. */
export function terrenoNoCampo(nome: string): { n: number; por: string } | null {
  const B = bancoProprio(), c = B[nome] || B[nome.split(' // ')[0]]; if (!c || (c as any).falta) return null;
  let n = 0, por = '';
  const poe = (x: number, w: string) => { if (x > n) { n = x; por = w; } };
  const terreno = (f: any) => !!f && typeof f === 'object' && (LAND(f) || ((f.tipo || []).includes('Permanent') && f.zona === 'mao')) && f.ctrl !== 'oponente' && f.dono !== 'oponente';
  const massa = (q: any) => q === 'qualquer' || (!!q && typeof q === 'object' && (q.ate === 'qualquer' || (q.ate && typeof q.ate === 'object') || q.conta)) || (typeof q === 'number' && q >= 2);
  const proCampo = (o: any) => o.para === 'campo' || (o.destinos || []).some((d: any) => d.para === 'campo');
  const anda = (o: any): void => {
    if (Array.isArray(o)) { o.forEach(anda); return; }
    if (!o || typeof o !== 'object') return;
    if (o.modo === 'terraExtra' && (o.afeta == null || o.afeta === 'voce')) poe(1.5, 'terreno extra por turno: dispara o landfall de novo');
    if (o.modo === 'podeJogar' && o.de === 'cemiterio' && LAND(o.afeta)) poe(1.5, 'joga terreno do cemitério: cada um dispara o landfall');
    if (o.modo === 'continuo' && (o.tipo || []).includes('Land') && o.afeta && typeof o.afeta === 'object' && o.afeta.ctrl === 'voce') poe(1.5, 'suas criaturas viram terreno: cada uma que entra dispara o landfall');
    if ((o.op === 'mover' || o.op === 'buscar' || o.op === 'cavar') && proCampo(o)) {
      const f = o.f || (o.em && o.em.todos);
      if (terreno(f)) { if ((o.em && o.em.todos) || massa(o.qtd)) poe(1.5, 'põe vários terrenos no campo de uma vez: um landfall para cada'); else poe(1, 'põe terreno no campo: ramp que também dispara o landfall'); }
    }
    if (o.op === 'mover' && o.para === 'mao' && LAND(o.f) && o.f.ctrl === 'voce' && o.f.zona === 'campo' && c.tipos.includes('Land')) poe(1, 'devolve um terreno para a mão: você joga de novo e dispara o landfall duas vezes');
    for (const [k, v] of Object.entries(o)) if (k !== 'rev' && k !== 'oracle') anda(v);
  };
  anda(c);
  return { n, por };
}
/** T78: Rulebreaker — o comandante muda a regra de montagem (banco `montagem`) e deixa a carta entrar fora da identidade de cor:
 *  The Unluckiest Planeswalker (Auras de qualquer cor e qualquer básico), Grizzlegom (qualquer terreno), Tolabow (instantânea e
 *  feitiço com uma cor a mais, a mesma no deck todo). `extra` = as cores a mais já usadas por cartas do corExtra (Tolabow). */
export function montagemPermite(cmds: string[], carta: string, ehBasico: boolean, ehTerreno: boolean, ciCarta: string, ident: Set<string>, extra?: Set<string>): boolean {
  const B = bancoProprio(), c = B[carta] || B[carta.split(' // ')[0]];
  for (const n of cmds) {
    const k = B[n] || B[n.split(' // ')[0]], m = (k as any)?.montagem; if (!m) continue;
    if (m.terrenosLivres && ehTerreno) return true;
    if (m.basicosLivres && ehBasico) return true;
    if (m.identidadeLivre && c && bate(c, m.identidadeLivre)) return true;
    if (m.corExtra && c && bate(c, m.corExtra.f)) {
      const fora = ciCarta.split('').filter(x => x && !ident.has(x));
      const usadas = new Set([...(extra || []), ...fora]);
      if (usadas.size <= m.corExtra.qtd) { fora.forEach(x => extra?.add(x)); return true; }
    }
  }
  return false;
}
/** T78: Rulebreaker sem número máximo de cartas (Whtz, the Bibliophile) */
export const montagemSemMaximo = (cmds: string[]) => { const B = bancoProprio(); return cmds.some(n => !!((B[n] || B[n.split(' // ')[0]]) as any)?.montagem?.semMaximo); };
/** campo `copias` do banco: até N cópias com este nome (Nazgûl 9) ou 'qualquer'; undefined = regra normal (ou carta fora do banco) */
export const bancoCopias = (nome: string): number | 'qualquer' | undefined => { const B = bancoProprio(); return ((B[nome] || B[nome.split(' // ')[0]]) as any)?.copias; };
export const temBanco = (nome: string) => { const B = bancoProprio(); return !!(B[nome] || B[nome.split(' // ')[0]]); };
/** quantas cópias da carta o deck pode ter: básico sem limite; a do banco pelo campo `copias` (Nazgûl 9); sem banco, o Oracle de reserva */
export function limiteCopias(c: { name: string; t: string; o?: string }): number {
  if (/Basic Land/.test(c.t)) return Infinity;
  const b = bancoCopias(c.name); if (b !== undefined) return b === 'qualquer' ? Infinity : b;
  if (temBanco(c.name)) return 1;
  const m = /A deck can have up to (\w+) cards named/.exec(c.o || ''); if (m) return ({ two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 } as Record<string, number>)[m[1]] || Infinity;
  return /A deck can have any number of cards named/.test(c.o || '') ? Infinity : 1;
}
