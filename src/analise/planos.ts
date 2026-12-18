// T27: catálogo dos planos (como o deck ganha). Cada plano declara de uma vez: nome, sinônimos, tag do EDHREC,
// como é detectado pelo comandante, o que quer (vai para o quadro "O plano de…"), faixas que muda e a frase do quadro.
// Parte 1: só os 4 planos que o planoDe já conhecia (goad, ataque, tribo, voltron), com o MESMO resultado de antes.
// Plano novo = uma entrada aqui (ver planejamento/planos.md), não um if espalhado.
import type { Analise, Carta, Dic } from './tipos';
import { rolesOf, isLand, subtypes, isTutor, listPt, fmt, tribosDe, ehDaTribo } from './cartas';
import { perfilBanco, marcasBanco, equipaGratis, barateiaASi, terrenoNoCampo, SIMETRICO_BOM, type Perfil } from './banco';
import { type ComandanteBanco, gatilhos, efeitos, estaticas, filtros, temOp, temKw, custoSacrifica, soEste, ehTipo, ehSeu, fxDe, ehCombate, EVS_COMBATE, feriOponentes, poderAlto, contaMesa, filtrosForaDoCemit, ehDoOponente, comandanteBanco, drenoDe, compraQuando, tiposDoSub } from './planos-banco';
import { est } from './estado';
import RARIDADE from './raridade-planos.json';
// efeitos.ts também lê este arquivo: OVERRUN e HINO só são usados quando o peso é calculado, depois de os dois carregarem
import { OVERRUN, HINO } from './efeitos';
/** o nome da tribo no texto do comandante: inteiro, no singular ou no plural (Elf/Elves, Ally/Allies). Só as 3 primeiras
 *  letras pegavam outras palavras: "Art" de Artificer batia com "artifact" (Breya virava deck de tribo de Artificer) */
/** T67: marcador +1/+1 em todas as suas criaturas (Cathars' Crusade a cada uma que entra, o −2 do Ajani, the Greathearted) */
const marcadorEmTodas = (b: ComandanteBanco) => efeitos(b).some(e => e.op === 'marcador' && e.tipoMarc === '+1/+1' && !!e.em && typeof e.em === 'object' && !!e.em.todos && ehSeu(e.em.todos) && ehTipo(e.em.todos, 'Creature'));
function triboRx(t: string) {
  const pl = /f$/.test(t) ? t.slice(0, -1) + 'ves' : /y$/.test(t) ? t.slice(0, -1) + 'ies' : t + 'e?s';
  return new RegExp(`\\b(${t}|${pl})\\b`, 'i');
}

/** o que a detecção lê do deck */
export interface ContextoPlano {
  A: Analise;
  /** texto Oracle dos comandantes (só a 1ª face) */
  o: string;
  nome: string;
  /** maior custo entre os comandantes */
  mv: number;
  /** cartas do deck que são aura/equipamento */
  nAnexo: number;
  /** planos já detectados antes deste (o voltron usa o ataque) */
  ativos: Set<string>;
  /** perfil do banco próprio de cada comandante (o que já foi escrito do Oracle) */
  pb: Perfil[];
}

export interface Faixa { lo: number; hi: number; why: string }

/** o que o peso de uma carta no plano lê (valorPlano em efeitos.ts monta isto) */
export interface ContextoPeso {
  A: Analise;
  c: Carta;
  /** o plano do deck (planoDe): nome, mv, tribo… */
  P: Dic;
  /** planos ligados no deck */
  ativos: Set<string>;
  /** efeitos(c): anexo, ímpeto, combate extra, redutor… */
  e: Dic;
  /** funções da carta (rolesOf) */
  rl: Set<string>;
  /** texto Oracle da 1ª face sem o lembrete */
  o: string;
  /** tipo da 1ª face */
  t: string;
  /** o par de combo que a carta fecha no deck (só calcula se pedir) */
  par: () => string | null;
  /** soma v ao peso da carta e, se houver, a razão que aparece na tela */
  soma(v: number, why?: string): void;
}

export interface Plano {
  k: string;
  n: string;
  sinonimos: string[];
  /** página de tema do EDHREC (só link e teste offline, decisão 003); tribo: depende da tribo */
  edh: string | null;
  /** 'plano' = como o deck ganha; 'tema' = de que peças é feito (planos.md); a tribo ainda está aqui até a parte 2 */
  tipo: 'plano' | 'tema';
  /** T29 (c): o palpite pelo banco próprio do comandante (gatilhos, efeitos, filtros, marcas da T32). Vale para o comandante
   *  que o banco conhece por inteiro; o que está fora do banco (ou com falta) passa pelo peloComandante (regex de reserva) */
  peloBanco?(b: ComandanteBanco, ctx: ContextoPlano): boolean | string | null;
  /** T30: o comandante serve ao plano de lado (o gatilho é de outro plano, mas o efeito é deste: Nekusar pune a compra
   *  causando dano, e isso também é dreno). Liga o plano com meia força na mistura; só pelo banco, nunca pela regex */
  peloBancoFraco?(b: ComandanteBanco, ctx: ContextoPlano): boolean;
  /** T28: o palpite pelo comandante (texto dele). Com peloBanco, é só a reserva para o comandante sem dado. Só o comandante: o próprio deck nunca prova o plano */
  peloComandante(ctx: ContextoPlano): boolean | string | null;
  /** o que as cartas do deck sugerem. NÃO liga o plano (T28): só aparece no quadro como pista para a pessoa escrever a ideia */
  pelasCartas(ctx: ContextoPlano): boolean | string | null;
  quer(nome: string, valor: boolean | string): string[];
  /** faixas de função que o plano troca (k da função → faixa) */
  faixas?: (nome: string) => Record<string, Faixa>;
  /** frase do quadro; aparece a do principal (compararPlanos) entre os planos com frase */
  frase?: (nome: string) => string;
  /** o que o plano quer, com peso: quanto cada carta vale para ele (vai para valorPlano e daí para as trocas) */
  pesa?: (ctx: ContextoPeso) => void;
  /** T30 parte 2: com quantas cartas do deck servindo ao plano ele chega ao peso cheio na mistura (padrão ALVO_DECK = 10 em
   *  efeitos.ts). Plano estreito (poucas peças existem para ele, como combate extra) chega antes; os valores são provisórios
   *  até a medida no banco de 30 */
  alvo?: number;
  /** o deck quer atacar cedo: carta de 5+ manas pesa contra (salvo se outro plano ligado aceitaCaro) */
  ataca?: boolean;
  /** o plano aceita carta cara (goad joga devagar; stompy e trapaça querem a criatura enorme) */
  aceitaCaro?: boolean;
}

const ATAQUE_RX = /Whenever [^.\n]{0,60}\b(attacks|deals combat damage)|attacking creature/i;
const GOAD_RX = /\bgoad|attacks? each combat if able|can't block|Creatures your opponents control attack/i;
/** T32: marcas da carta pelo banco próprio; null = carta sem dado (ou com falta, ou banco desligado): vale a regex de reserva */
const marcasDe = (c: Carta) => est.semBanco ? null : marcasBanco(c.name);
const ehGoad = (c: Carta) => { const marcas = marcasDe(c); return marcas ? marcas.goad : GOAD_RX.test((c.o || '').split('\n//\n')[0]); };
/** gatilho que já é de outro plano: ganhar vida (vida), conjurar (mágicas), descartar/comprar do oponente (punir mão) */
const EVS_NAO_DRENO = new Set(['ganhaVida', 'conjura', 'compra', 'descarta']);
const VOLTRON_RX = /Aura|Equipment|attached|equipped|enchanted creature/i;

/** na ordem em que são detectados e em que o "quer" aparece no quadro */
export const PLANOS: Plano[] = [
  {
    k: 'goad', n: 'Goad / política', sinonimos: ['goad', 'política', 'politics', 'forçar ataque', 'fazer os outros se atacarem'], edh: 'goad', tipo: 'plano',
    // T27 parte 2 (planos.md #29): também liga com >= 6 cartas de goad no deck (antes só pelo comandante)
    // T32: carta do banco → marca goad; fora do banco (ou com falta) → regex de reserva no texto
    peloBanco: b => b.perfil.marcas.goad || temOp(b, 'votar'),   // votar = política (Tivit)
    peloComandante: ({ A, o }) => A.cmds.length ? A.cmds.some(c => ehGoad(c)) : GOAD_RX.test(o),
    pelasCartas: ({ A }) => A.cmds.some(c => ehGoad(c)) || A.uniq.filter(c => !A.cmds.includes(c) && ehGoad(c)).length >= 6,
    quer: () => ['cartas que forçam os oponentes a se atacarem (goad) e que protegem você do ataque (pillow fort)'],
    frase: nome => `${nome} vence fazendo os oponentes se atacarem enquanto você fica protegido`,
    aceitaCaro: true,
    pesa: ({ c, P, soma }) => {
      const marcas = marcasDe(c);
      const incita = marcas ? marcas.goad : /\bgoad|attacks? each combat if able/i.test(c.o);
      const segura = marcas ? marcas.trava.quem === 'oponentes' && marcas.trava.modos.some(m => m === 'ataqueCusta' || m === 'naoPodeAtacar') : /can't attack you|attacks you, |for each creature they control that's attacking you/i.test(c.o);
      if (incita || segura) soma(1.5, incita ? `força os outros a atacar entre si, como ${P.nome}` : `segura o ataque contra você enquanto os outros brigam`);
    },
  },
  {
    k: 'ataque', n: 'Aggro', sinonimos: ['ataque', 'aggro', 'combate', 'atacar', 'agressivo', 'bater'], edh: 'aggro', tipo: 'plano',
    alvo: 3,   // T30: medido no banco de 30 (cobertura-planos.mjs): mediana 2,5 nos 4 decks em que liga
    peloBanco: b => gatilhos(b).some(g => ehCombate(g) && !soEste(g)) || estaticas(b).some(e => (e.modo === 'dobraGatilho' && (e.evs || []).some((ev: string) => EVS_COMBATE.has(ev))) || (e.modo === 'continuo' && e.afeta !== 'este' && ehSeu(e.afeta) && !e.afeta.este && (e.kw || []).some((k: any) => k.k === 'pressa' || k.k === 'golpeDuplo'))) || b.objs.some(o => o.o === 'atacantes' && o.de !== 'oponentes'),
    peloComandante: ({ o }) => ATAQUE_RX.test(o) || /creature attacking causes/i.test(o),
    pelasCartas: ({ o }) => ATAQUE_RX.test(o),
    quer: () => ['ímpeto (atacar no turno em que entra)'],
    frase: nome => `${nome} vence atacando`,
    ataca: true,
    // ímpeto só antecipa o comandante se a fonte já está na mesa antes dele: planeswalker (habilidade de lealdade,
    // um turno por vez) ou carta mais cara que o comandante chegam depois e valem pouco por isso
    pesa: ({ c, e, P, soma }) => {
      if (e.haste) {
        if (/Planeswalker/.test(c.t.split(' // ')[0]) || c.v > P.mv) soma(1, `dá ímpeto, mas ${/Planeswalker/.test(c.t) ? 'pela lealdade, com o planeswalker já na mesa' : `custa ${c.v}: chega depois de ${P.nome}`}`);
        else soma(3, `dá ímpeto: ${P.nome} ataca no turno em que entra, sem esperar uma rodada`);
      }
      if (e.extra) soma(3, `combate extra: ${P.nome} ataca de novo (e o gatilho de ataque dispara de novo)`);
    },
  },
  {
    // T27 parte 2 (planos.md #2): muitas criaturas/fichas + hino/finalizador. Sinal: >= 15 geradores de ficha (função
    // 'tokens' lida do banco próprio; regex só para carta sem dado) ou tribo grande (>= 25 criaturas do tipo, custo médio <= 3,5).
    k: 'largo', n: 'Ir largo (go-wide)', sinonimos: ['ir largo', 'go-wide', 'go wide', 'fichas', 'tokens', 'mesa larga', 'muitas criaturas', 'ficha'], edh: 'tokens', tipo: 'plano',
    // o comandante escala com fichas ou com o número de criaturas (Krenko, Baylen, Teysa); só fazer uma ficha não basta (Stangg, Urza)
    peloBanco: b => contaMesa(b) || temOp(b, 'popular') || efeitos(b).some(e => e.op === 'modificar' && e.em && e.em.todos && ehTipo(e.em.todos, 'Creature') && e.em.todos.ctrl === 'voce' && typeof e.p === 'number' && e.p > 0) || estaticas(b).some(e => e.modo === 'continuo' && e.afeta !== 'este' && ehSeu(e.afeta) && ehTipo(e.afeta, 'Creature') && typeof e.p === 'number' && e.p > 0) || b.objs.some(o => o.ev === 'ficha' && o.muda && (o.muda.maisFicha || o.muda.mult)),
    peloComandante: ({ o }) => LARGO_CMD_RX.test(o) || (HINO.test(o) && !/Whenever/i.test(o)),
    pelasCartas: ({ A }) => {
      if (A.uniq.filter(c => !isLand(c) && rolesOf(c).has('tokens')).length >= 15) return true;
      if (!A.tribe || A.tribe[1] < 25) return false;
      // tribo grande só é ir largo com criatura barata (dragões de 5+ manas são criaturas grandes, não mesa larga)
      const cri = A.uniq.filter(c => /Creature/.test(c.t.split(' // ')[0]) && subtypes(c).includes(A.tribe![0]));
      return cri.reduce((s, c) => s + c.v, 0) / Math.max(1, cri.length) <= 3.5;
    },
    quer: () => ['geradores de fichas que repetem (todo turno ou a cada gatilho)', 'hinos que dão força a todas as suas criaturas', 'um finalizador em massa (Overrun, Craterhoof) para fechar o jogo de uma vez'],
    frase: nome => `${nome} vence enchendo a mesa de criaturas e fechando com um finalizador em massa`,
    ataca: true,
    pesa: ({ c, rl, o, soma }) => {   // gerador de ficha que repete, hino e finalizador em massa
      const pb = est.semBanco ? null : perfilBanco(c.name);
      if (rl.has('tokens')) { const rep = pb ? pb.rep.has('tokens') : /Whenever|At the beginning|\{T\}[^:\n]*:[^\n]*create/i.test(o); soma(rep ? 1.5 : 0.5, rep ? 'gera fichas de novo a cada turno ou gatilho: enche a mesa para o plano' : undefined); }
      // T30 parte 2 (caso do WARLOCK, Clavileño): compra quando criatura sua (ou a equipada) morre/entra: a ficha vira carta
      const bc = est.semBanco ? null : comandanteBanco(c.name);
      if (bc && compraQuando(bc, g => (g.ev === 'morre' || g.ev === 'entra') && !!g.quem && typeof g.quem === 'object' && !g.quem.este && !(g.quem.sub || []).includes('escolhido') && (g.quem.equipada === true || (ehTipo(g.quem, 'Creature') && ehSeu(g.quem)))))
        soma(1.5, 'compra com as fichas que morrem ou entram: a mesa larga vira carta');
      // T67: hino e dano por criatura que entra lidos do banco (Beastmaster Ascension: +5/+5 com "Whenever" no texto, que a regex
      // pulava; Impact Tremors); regex só para carta fora do banco
      const hino = bc ? Math.max(0, ...estaticas(bc).filter(e => e.modo === 'continuo' && e.afeta && typeof e.afeta === 'object' && ehSeu(e.afeta) && ehTipo(e.afeta, 'Creature') && typeof e.p === 'number').map(e => e.p as number)) : 0;
      if (OVERRUN.test(o) || hino >= 3) soma(2.5, 'finalizador em massa: a mesa larga vira dano letal de uma vez');
      else if (bc ? hino > 0 || marcadorEmTodas(bc) : HINO.test(o) && !/Whenever/i.test(o)) soma(1.5, 'hino: cada ficha e criatura bate mais forte');
      if (bc && gatilhos(bc).some(g => g.ev === 'entra' && !!g.quem && typeof g.quem === 'object' && !g.quem.este && ehSeu(g.quem) && ehTipo(g.quem, 'Creature') && fxDe(g).some(feriOponentes)))
        soma(1.5, 'cada criatura que entra fere os oponentes: a mesa larga vira dano');
      // T69: os oponentes só bloqueiam com uma criatura (Mirri no Rin and Seri): a mesa larga passa quase toda
      if (bc && gatilhos(bc).some(g => fxDe(g).some((x: any) => x.op === 'limitarBloqueio' && (x.quem === 'cadaOponente' || x.quem === 'oponentes'))))
        soma(1.5, 'os oponentes bloqueiam com uma criatura só: a mesa larga passa');
    },
  },
  {
    // T27 parte 2 (planos.md #4): poucas criaturas enormes com atropelar. Sinal: >= 12 criaturas no deck (fora o
    // comandante) com custo médio >= 4 e força média >= 4 (força '*' não conta). Ir largo tem prioridade (fichas).
    k: 'grande', n: 'Criaturas grandes (stompy)', sinonimos: ['criaturas grandes', 'stompy', 'big creatures', 'criaturas enormes', 'bichos grandes'], edh: null, tipo: 'plano',
    peloBanco: b => filtros(b).some(poderAlto) || b.objs.some(o => o.o === 'poder' && o.junta === 'soma') || (Number(b.carta.pt?.[0] ?? 0) >= 6 && (b.carta.kw || []).some(k => k.k === 'atropelar')),
    peloComandante: ({ A, o }) => /power (4|5|6) or greater|greatest power|total power/i.test(o) || A.cmds.some(c => parseInt(String(c.p || ''), 10) >= 6 && /Trample/.test(c.o || '')),
    pelasCartas: ({ A, ativos }) => {
      if (ativos.has('largo')) return false;
      const cri = A.uniq.filter(c => /Creature/.test(c.t.split(' // ')[0]) && !A.cmds.includes(c));
      if (cri.length < 12) return false;
      const fp = cri.map(c => parseInt(String(c.p || ''), 10)).filter(n => !isNaN(n));
      return cri.reduce((s, c) => s + c.v, 0) / cri.length >= 4 && fp.reduce((s, n) => s + n, 0) / Math.max(1, fp.length) >= 4;
    },
    quer: () => ['ramp barato para chegar cedo às criaturas enormes', 'atropelar (para o dano passar pelos bloqueadores)', 'proteção para a criatura grande que está na mesa'],
    frase: nome => `${nome} vence com poucas criaturas enormes que atropelam`,
    ataca: true,
    aceitaCaro: true,
    pesa: ({ c, e, rl, o, t, soma }) => {   // atropelar, criatura enorme que atropela e proteção
      const cri = /Creature/.test(t), f = parseInt(String(c.p || ''), 10);
      if (/(creatures|other creatures) you control (have|gain|get [^.]*and gain) trample|(target|each) creature[^.]* gains? trample/i.test(o)) soma(1.5, 'dá atropelar: o dano das criaturas grandes passa pelos bloqueadores');
      else if (cri && f >= 5 && /Trample/.test(o)) soma(1, `força ${f} com atropelar: é a peça que o plano quer`);
      if (rl.has('protect') && !e.anexo) soma(1, 'protege a criatura grande, que custou caro para entrar');
    },
  },
  {
    // T27 parte 2 (planos.md #5): 10 marcadores de veneno. Sinal: o comandante tem infect/toxic/veneno, ou >= 8 cartas
    // com infect/toxic/poison (proliferar sozinho não basta: Superamigos e +1/+1 também proliferam).
    k: 'veneno', n: 'Veneno (infect/toxic)', sinonimos: ['veneno', 'infect', 'toxic', 'poison'], edh: null, tipo: 'plano',
    peloBanco: b => temKw(b, 'infectar', 'toxico') || temOp(b, 'proliferar') || efeitos(b).some(e => e.op === 'marcador' && e.tipoMarc === 'poison'),
    peloComandante: ({ o }) => VENENO_RX.test(o),
    pelasCartas: ({ A, o }) => VENENO_RX.test(o) || A.uniq.filter(c => VENENO_RX.test(c.o || '')).length >= 8,
    quer: () => ['criaturas com infect ou toxic, de preferência com evasão', 'proliferar (cada um põe mais veneno em todos de uma vez)', 'bônus de força barato para a criatura com infect'],
    frase: nome => `${nome} vence dando 10 marcadores de veneno`,
    ataca: true,
    pesa: ({ o, soma }) => {   // infect/toxic (mais com evasão) e proliferar
      if (/\bproliferate\b/i.test(o)) soma(1.5, 'prolifera: põe mais um veneno em cada oponente envenenado');
      if (VENENO_RX.test(o)) { const ev = /Flying|Trample|Menace|can't be blocked|Shadow|Fear|Intimidate/i.test(o); soma(ev ? 2 : 1.5, `dá veneno${ev ? ' e passa pelos bloqueadores' : ''}: conta para os 10 do plano`); }
    },
  },
  {
    // T27 parte 2 (planos.md #6): vários combates por turno. Sinal: >= 3 cartas de combate extra (ou o comandante dá).
    k: 'combates', n: 'Combate extra', sinonimos: ['combate extra', 'extra combat', 'combates extras', 'fases de combate'], edh: null, tipo: 'plano',
    alvo: 5,   // T30 parte 2: plano estreito (provisório: menos de 3 decks do banco de 30 ligam o plano)
    peloBanco: b => efeitos(b).some(e => e.op === 'faseExtra' && e.fase === 'combate'),
    peloComandante: ({ o }) => COMBATE_RX.test(o),
    pelasCartas: ({ A, o }) => COMBATE_RX.test(o) || A.uniq.filter(c => COMBATE_RX.test(c.o || '')).length >= 3,
    quer: () => ['cartas de combate extra', 'desvirar as criaturas (para atacar de novo)', 'ímpeto'],
    frase: nome => `${nome} vence atacando várias vezes no mesmo turno`,
    ataca: true,
    pesa: ({ e, o, ativos, soma }) => {   // com 'ataque' o combate extra já vale 3 (no plano ataque)
      const desvira = /untap all (creatures|attacking creatures|other creatures) you control/i.test(o);
      if (!ativos.has('ataque') && e.extra) soma(2.5, 'combate extra: o plano ataca de novo no mesmo turno');
      else if (desvira && (!ativos.has('ataque') || !e.extra)) soma(1, 'desvira as criaturas: atacam de novo no combate extra');
    },
  },
  {
    // T27 parte 2 (planos.md #7): devolver as coisas deles e bater com criatura barata/evasiva. Sinal: ninjutsu no
    // comandante ou em >= 5 cartas; ou comandante evasivo de até 3 manas com >= 8 devoluções (bounce) no deck.
    k: 'tempo', n: 'Tempo / devolver', sinonimos: ['tempo', 'devolver', 'bounce', 'ninjutsu', 'ninjas', 'ninja'], edh: null, tipo: 'plano',
    peloBanco: b => temKw(b, 'ninjutsu') || filtros(b).some(f => (f.sub || []).includes('Ninja')) || efeitos(b).some(e => e.op === 'mover' && e.de === 'campo' && e.para === 'mao' && e.em !== 'este'),
    peloComandante: ({ o }) => /Ninjutsu|\bNinjas?\b/.test(o) || (BOUNCE_RX.test(o) && EVASAO_RX.test(o)),
    pelasCartas: ({ A, o, mv }) => {
      if (/Ninjutsu/i.test(o) || A.uniq.filter(c => /Ninjutsu/i.test(c.o || '')).length >= 5) return true;
      return mv <= 3 && EVASAO_RX.test(o) && A.uniq.filter(c => BOUNCE_RX.test(c.o || '')).length >= 8;
    },
    quer: () => ['devoluções baratas (1–2 manas) para tirar bloqueador ou atrasar o oponente', 'criaturas baratas com evasão', 'ninjutsu (trocar a criatura que passou por uma melhor)'],
    frase: nome => `${nome} vence atrasando os oponentes e batendo com criaturas baratas e evasivas`,
    ataca: true,
    pesa: ({ c, o, t, soma }) => {   // devolução barata, ninjutsu e criatura barata evasiva
      const cri = /Creature/.test(t);
      if (BOUNCE_RX.test(o) && c.v <= 2) soma(1.5, `devolve por ${c.v}: tira o bloqueador ou atrasa o oponente uma rodada`);
      if (/Ninjutsu/i.test(o)) soma(1.5, 'ninjutsu: troca a criatura que passou por esta, sem dar tempo de resposta');
      else if (cri && c.v <= 2 && EVASAO_RX.test(o)) soma(1, `criatura de ${c.v} com evasão: passa cedo e abre caminho para o ninjutsu`);
    },
  },
  {
    // T27 parte 2 (planos.md #8): pôr coisa enorme em jogo sem pagar. Sinal: o comandante põe da mão no campo
    // (Kaalia, Ilharg; cascata no comandante não conta: The First Sliver é ir largo) ou >= 4 peças de trapaça (Sneak Attack, Elvish Piper, Quicksilver Amulet, cascata/descobrir).
    k: 'trapaca', n: 'Trapaça de custo (cheat)', sinonimos: ['trapaça', 'cheat', 'trapaca', 'por em jogo sem pagar'], edh: null, tipo: 'plano',
    peloBanco: b => temOp(b, 'descobrir') || efeitos(b, true).some(e => ((e.op === 'mover' && e.de === 'mao') || e.op === 'cavar') && e.para === 'campo' && !ehTipo(e.f, 'Land')),
    peloComandante: ({ o }) => TRAPACA_RX.test(o.replace(/\bCascade\b|\bDiscover \d/gi, '')),
    pelasCartas: ({ A, o }) => TRAPACA_RX.test(o.replace(/\bCascade\b|\bDiscover \d/gi, '')) || A.uniq.filter(c => !A.cmds.includes(c) && TRAPACA_RX.test(c.o || '')).length >= 4,
    quer: () => ['peças que põem a criatura da mão no campo sem pagar (Sneak Attack, Elvish Piper)', 'alvos enormes (7+ manas) que valem a trapaça', 'proteção para a peça de trapaça'],
    frase: nome => `${nome} vence pondo criaturas enormes em jogo sem pagar o custo`,
    ataca: true,
    aceitaCaro: true,
    pesa: ({ c, o, t, soma }) => {   // a peça de trapaça e o alvo enorme (sem punir custo alto: aceitaCaro)
      if (TRAPACA_RX.test(o)) soma(2, 'põe coisa grande em jogo sem pagar: é a peça do plano');
      else if (/Creature/.test(t) && c.v >= 7) soma(1, `criatura de ${c.v}: o alvo que vale a trapaça`);
    },
  },
  {
    // T27 parte 2 (planos.md #9): sacrificar e drenar 1 de cada vez. Sinal: o comandante tem gatilho de morte ou é
    // saída de sacrifício; ou o deck tem >= 5 saídas de sacrifício e >= 5 gatilhos de morte que drenam/compram.
    k: 'aristo', n: 'Aristocratas', sinonimos: ['aristocratas', 'aristocrats', 'sacrifício', 'sacrificar', 'aristocrata'], edh: 'aristocrats', tipo: 'plano',
    peloBanco: b => gatilhos(b).some(g => (g.ev === 'morre' || g.ev === 'sacrificado') && !soEste(g) && !ehTipo(g.quem, 'Land')) || custoSacrifica(b).some(f => ehTipo(f, 'Creature') || ((f.sub || []).length && !ehTipo(f, 'Land', 'Artifact'))) || estaticas(b).some(e => e.modo === 'dobraGatilho' && (e.evs || []).includes('morre')) || b.objs.some(o => o.o === 'sacrificadas' || o.o === 'morreram'),
    peloComandante: ({ o }) => MORTE_RX.test(o) || SAIDA_RX.test(o) || /creature dying causes/i.test(o),
    pelasCartas: ({ A, o }) => {
      if (MORTE_RX.test(o) || SAIDA_RX.test(o)) return true;
      const n = (rx: RegExp) => A.uniq.filter(c => !A.cmds.includes(c) && rx.test(c.o || '')).length;
      return n(SAIDA_RX) >= 5 && n(MORTE_RX) >= 5;
    },
    quer: () => ['saídas de sacrifício grátis (sacrificar sem pagar mana)', 'gatilhos de morte que drenam ou compram', 'fonte de corpos (fichas, criaturas que voltam)'],
    frase: nome => `${nome} vence sacrificando criaturas e drenando os oponentes aos poucos`,
    ataca: true,
    pesa: ({ A, c, rl, o, soma }) => {   // saída grátis, gatilho de morte e fonte de corpos
      // pelo banco próprio (a regex não via pós-vida nem a criatura que volta do cemitério); a regex é só a reserva
      const bc = est.semBanco ? null : comandanteBanco(c.name);
      if (bc) {
        const atv = (bc.carta.atv || []) as any[];
        const saidas = atv.filter(a => a.custo?.sacrificar && (a.custo.sacrificar.qtd ?? 1) === 1 && !(a.zona && a.zona !== 'campo') && (ehTipo(a.custo.sacrificar.f, 'Creature', 'Permanent') || (a.custo.sacrificar.f?.sub || []).length));
        if (saidas.length) { const gratis = saidas.some(a => !a.custo.mana); soma(gratis ? 2 : 1, `saída de sacrifício${gratis ? ' grátis' : ''}: transforma corpo em valor na hora certa`); }
        const deOutras = gatilhos(bc).some(g => (g.ev === 'morre' || g.ev === 'sacrificado') && !soEste(g) && !ehTipo(g.quem, 'Land') && g.quem?.ctrl !== 'oponente' && fxDe(g).length);
        if (deOutras) { soma(2, 'gatilho de morte: cada criatura sacrificada drena ou compra'); return; }
        // corpo que paga ao morrer (pós-vida, "when this dies"): o comandante que dobra gatilho de morte (Teysa) paga duas vezes
        const kws = ((bc.carta.kw || []) as any[]).map(k => k.k);
        const morreDa = /Creature/.test(c.t) && (kws.includes('posVida') || gatilhos(bc).some(g => g.ev === 'morre' && soEste(g) && fxDe(g).length));
        const volta = /Creature/.test(c.t) && (kws.includes('persistir') || kws.includes('imortal') || atv.some(a => a.zona === 'cemiterio' && fxDe(a).some(e => e.op === 'mover' && e.em === 'este' && e.para === 'campo')));
        if (morreDa || volta) {
          const dobra = A.cmds.some(k => { const b = est.semBanco ? null : comandanteBanco(k.name); return !!b && estaticas(b).some(e => e.modo === 'dobraGatilho' && (e.evs || []).includes('morre')); });
          if (morreDa) soma(dobra ? 1.5 : 1, dobra ? 'deixa valor ao morrer e o comandante dobra esse gatilho: corpo que paga duas vezes' : 'deixa valor ao morrer: corpo que se sacrifica sem perder a carta');
          if (volta) soma(1, 'volta do cemitério: corpo para sacrificar de novo e de novo');
        } else if (rl.has('tokens') && c.v <= 3) soma(0.5, 'fonte barata de corpos para sacrificar');
        return;
      }
      if (SAIDA_RX.test(o)) { const gratis = !/(^|\n)[^\n:]*\{[0-9WUBRGCX]\}[^\n:]*Sacrifice/i.test(o); soma(gratis ? 2 : 1, `saída de sacrifício${gratis ? ' grátis' : ''}: transforma corpo em valor na hora certa`); }
      if (MORTE_RX.test(o)) soma(2, 'gatilho de morte: cada criatura sacrificada drena ou compra');
      else if (rl.has('tokens') && c.v <= 3) soma(0.5, 'fonte barata de corpos para sacrificar');
    },
  },
  {
    // T27 parte 2 (planos.md #10): tirar vida de todos sem combate. Sinal: o comandante drena/causa dano a cada
    // oponente fora do combate e o deck tem >= 4 gatilhos disso, ou >= 8 cartas que fazem isso em gatilho (Whenever/At the beginning).
    k: 'dreno', n: 'Dreno / group slug', sinonimos: ['dreno', 'drain', 'group slug', 'burn', 'drenar', 'tirar vida'], edh: 'group-slug', tipo: 'plano',
    peloBanco: (b, { ativos }) => !ativos.has('aristo') && (gatilhos(b).some(g => !EVS_NAO_DRENO.has(g.ev) && !ehCombate(g) && !(g.ev === 'entra' && soEste(g)) && !ehTipo(g.quem, 'Land') && fxDe(g).some(feriOponentes)) || (b.carta.atv || []).some((a: any) => fxDe(a).some(feriOponentes)) || gatilhos(b).some(g => g.ev === 'perdeVida' && (g.jog === 'oponente' || g.jog === 'cadaOponente'))),
    // de lado: castigo pelo que o oponente faz (comprar, descartar, conjurar) que fere quem fez. O gatilho do próprio dono que
    // drena (ganhar vida, landfall, conjurar) não conta: é o outro plano dele (Oloro, Omnath, Vivi ficaram de fora no gabarito)
    peloBancoFraco: b => gatilhos(b).some(g => !ehCombate(g) && (g.jog === 'oponente' || g.jog === 'cadaOponente' || g.aOponente) && fxDe(g).some(e => (e.op === 'dano' || e.op === 'perderVida') && (e.quem === 'doEvento' || feriOponentes(e)))),
    peloComandante: ({ o, ativos }) => !ativos.has('aristo') && DRENO_RX.test(o) && !/combat damage/i.test(o) && !MAGICA_RX.test(o) && !LANDFALL_RX.test(o),
    pelasCartas: ({ A, o, ativos }) => {
      if (ativos.has('aristo')) return false;   // aristocratas já pesa o dreno pela morte
      const n = A.uniq.filter(c => !A.cmds.includes(c) && DRENO_RX.test(c.o || '') && /Whenever|At the beginning/i.test(c.o || '')).length;
      // comandante que drena só conta com apoio no deck (Vivi e Omnath drenam de lado; o plano deles é outro)
      return (DRENO_RX.test(o) && !/combat damage/i.test(o) && n >= 4) || n >= 8;
    },
    quer: () => ['gatilhos que drenam ou causam dano a cada oponente (todo turno ou a cada ação)', 'multiplicadores (dobrar dano ou gatilho)', 'defesa: o deck ganha devagar e vira alvo'],
    frase: nome => `${nome} vence tirando vida de todos os oponentes sem precisar atacar`,
    pesa: ({ c, rl, o, soma }) => {   // o gatilho repetido; o que só drena uma vez vale pouco
      // T30 parte 2: pelo banco próprio (Blood Artist mira um jogador e a regex não via); a regex é só a reserva da carta sem dado
      const b = est.semBanco ? null : comandanteBanco(c.name);
      const dreno = b ? drenoDe(b) : DRENO_RX.test(o) ? (/Whenever|At the beginning/i.test(o) ? 'repete' : 'uma') : null;
      if (dreno) soma(dreno === 'repete' ? 2 : 0.5, dreno === 'repete' ? 'drena os oponentes de novo a cada gatilho: é o motor do plano' : undefined);
      else if (rl.has('amplify')) soma(1, 'multiplica gatilho ou dano: cada dreno vale mais');
    },
  },
  {
    // T27 parte 2 (planos.md #11): cada vida ganha vira perda do oponente. Sinal: comandante com "Whenever you gain
    // life", ou >= 2 pagamentos (Sanguine Bond, Exquisite Blood) e >= 8 fontes de ganho de vida repetido.
    k: 'vida', n: 'Ganho de vida que vira dano', sinonimos: ['ganho de vida', 'lifegain', 'vida', 'ganhar vida', 'life gain'], edh: 'lifegain', tipo: 'plano',
    peloBanco: b => gatilhos(b).some(g => g.ev === 'ganhaVida' && (g.jog === 'voce' || !g.jog)),
    // T30: o comandante que só CONTA a vida ganha usa a vida como combustível de outro plano (Hope Estheim mói pela vida
    // ganha: o plano é mill, a vida vem de lado)
    peloBancoFraco: b => b.objs.some(o => o.o === 'vidaGanha'),
    peloComandante: ({ o }) => VIDA_PAGA_RX.test(o),
    pelasCartas: ({ A, o }) => {
      if (VIDA_PAGA_RX.test(o)) return true;
      const n = (f: (c: any) => boolean) => A.uniq.filter(c => !A.cmds.includes(c) && f(c)).length;
      return n(c => VIDA_PAGA_RX.test(c.o || '')) >= 2 && n(c => VIDA_FONTE_RX.test(c.o || '')) >= 8;
    },
    quer: () => ['pagamentos que transformam vida ganha em perda do oponente ou em força', 'fontes de ganho de vida que repetem (cada criatura que entra, cada ataque)', 'vínculo com a vida (lifelink) barato'],
    frase: nome => `${nome} vence transformando cada vida ganha em dano nos oponentes`,
    pesa: ({ o, soma }) => {   // pagamento de vida ganha 2, fonte repetida 1
      if (VIDA_PAGA_RX.test(o)) soma(2, 'transforma a vida ganha em perda dos oponentes ou em força: é o pagamento do plano');
      else if (VIDA_FONTE_RX.test(o)) soma(1, 'ganha vida de novo a cada gatilho: alimenta os pagamentos');
    },
  },
  {
    // T27 parte 2 (planos.md #12): cada terreno gera valor/dano/fichas. Sinal: landfall no comandante, ou >= 8 cartas.
    k: 'landfall', n: 'Landfall', sinonimos: ['landfall', 'terrenos'], edh: 'landfall', tipo: 'plano',
    peloBanco: b => gatilhos(b).some(g => (g.ev === 'entra' && ehTipo(g.quem, 'Land') && g.quem.ctrl === 'voce') || (g.ev === 'jogaTerreno' && g.jog !== 'oponente') || (g.ev === 'sacrificado' && ehTipo(g.quem, 'Land') && ehSeu(g.quem))) || estaticas(b).some(e => e.modo === 'terraExtra'),
    peloComandante: ({ o }) => LANDFALL_RX.test(o),
    pelasCartas: ({ A, o }) => LANDFALL_RX.test(o) || A.uniq.filter(c => !A.cmds.includes(c) && LANDFALL_RX.test(c.o || '')).length >= 8,
    quer: () => ['jogar terreno extra por turno', 'buscar terreno direto para o campo (fetch, ramp de terreno)', 'cartas com landfall que dão valor, dano ou fichas'],
    frase: nome => `${nome} vence ganhando valor a cada terreno que entra`,
    pesa: ({ c, o, soma }) => {   // terreno extra, terreno direto no campo e a carta com landfall
      // T73: pelo banco (Scapeshift, Splendid Reclamation, Risen Reef, Ashaya, Boros Garrison); regex só para carta sem banco
      const tb = est.semBanco ? null : terrenoNoCampo(c.name);
      if (tb) { if (tb.n) soma(tb.n, tb.por); }
      else if (/play an additional land|play (two|three|any number of) additional lands|You may play lands from your graveyard/i.test(o)) soma(1.5, 'terreno extra por turno: dispara o landfall de novo');
      else if (/search your library for [^.]*lands?[^.]* (put (it|them) onto|onto) the battlefield|put (a|up to \w+) land cards? from your hand onto the battlefield/i.test(o)) soma(1, 'põe terreno no campo: ramp que também dispara o landfall');
      if (LANDFALL_RX.test(o)) soma(1.5, 'landfall: cada terreno vira valor');
    },
  },
  {
    // T27 parte 2 (planos.md #13): reusar terrenos do cemitério. Sinal: comandante joga/devolve terreno do cemitério,
    // ou >= 3 peças disso no deck (Crucible of Worlds, Ramunap Excavator, Conduit of Worlds…).
    k: 'terrcemit', n: 'Terrenos do cemitério', sinonimos: ['terrenos do cemitério', 'lands', 'lands matter'], edh: 'lands', tipo: 'plano',
    peloBanco: b => filtros(b).some(f => ehTipo(f, 'Land') && f.zona === 'cemiterio') || gatilhos(b).some(g => g.ev === 'vaiCemiterio' && ehTipo(g.quem, 'Land') && ehSeu(g.quem)),
    peloComandante: ({ o }) => TERRCEMIT_RX.test(o),
    pelasCartas: ({ A, o }) => TERRCEMIT_RX.test(o) || A.uniq.filter(c => !A.cmds.includes(c) && TERRCEMIT_RX.test(c.o || '')).length >= 3,
    quer: () => ['jogar terreno do cemitério (Crucible, Ramunap)', 'sacrificar terreno com valor (fetch, terreno que se sacrifica)', 'terreno extra por turno'],
    frase: nome => `${nome} vence reusando os terrenos do cemitério`,
    pesa: ({ c, o, soma }) => {   // peça de reuso 2; terreno que se sacrifica com valor 1
      if (TERRCEMIT_RX.test(o)) soma(2, 'joga ou devolve terreno do cemitério: é o motor do plano');
      else if (/Sacrifice (this land|~|it)[^:\n]*: [^\n]*(Search|draw|deals|create)/i.test(o) || (isLand(c) && /Sacrifice/.test(o))) soma(1, 'terreno que se sacrifica com valor: volta pelo cemitério');
    },
  },
  {
    // T27 parte 2 (planos.md #14): repetir "quando entra". Sinal: o comandante faz blink (exila e devolve) ou dobra
    // gatilho de entrar, ou >= 8 cartas de blink no deck.
    k: 'blink', n: 'Blink / ETB', sinonimos: ['blink', 'flicker', 'etb', 'piscar', 'exilar e devolver'], edh: 'blink', tipo: 'plano',
    peloBanco: b => b.perfil.f.has('blink') || estaticas(b).some(e => e.modo === 'dobraGatilho' && (e.evs || []).includes('entra')),
    peloComandante: ({ o }) => BLINK_RX.test(o),
    pelasCartas: ({ A, o }) => BLINK_RX.test(o) || A.uniq.filter(c => !A.cmds.includes(c) && BLINK_RX.test(c.o || '')).length >= 8,
    quer: () => ['blink barato (exilar e devolver na hora)', 'criaturas com gatilho forte ao entrar', 'dobrar gatilho de entrar (Panharmonicon)'],
    frase: nome => `${nome} vence repetindo os gatilhos de entrar no campo`,
    pesa: ({ c, o, t, soma }) => {   // blink barato 2 (caro 1); criatura com gatilho de entrar que vale repetir 1
      if (BLINK_RX.test(o)) soma(c.v <= 3 ? 2 : 1, `blink${c.v <= 3 ? ' barato' : ''}: repete o gatilho de entrar`);
      else if (/Creature/.test(t) && /When (this creature|~|[A-Z][^.]{0,40}) enters[^.]*(draw|create|destroy|exile|return|search|gain control|deals)/i.test(o)) soma(1, 'gatilho forte ao entrar: vale repetir com blink');
    },
  },
  {
    // T27 parte 2 (planos.md #15): comprar/gerar a cada encantamento ou artefato. Sinal: o comandante é motor por
    // tipo (Constellation, "Whenever you cast an enchantment/artifact spell"), ou >= 6 motores no deck.
    k: 'enchant', n: 'Enchantress / artefatos', sinonimos: ['enchantress', 'encantamentos', 'artefatos', 'encantamento', 'artefato'], edh: 'enchantress', tipo: 'plano',
    peloBanco: b => temKw(b, 'afinidade', 'improvisar') || filtrosForaDoCemit(b).some(f => ehTipo(f, 'Artifact', 'Enchantment') && ehSeu(f) && !soEquip(f)) || custoSacrifica(b).some(f => ehTipo(f, 'Artifact', 'Enchantment')) || efeitos(b).some(e => e.op === 'buscar' && ehTipo(e.f, 'Artifact', 'Enchantment')),
    peloComandante: ({ o }) => MOTOR_TIPO_RX.test(o),
    pelasCartas: ({ A, o }) => MOTOR_TIPO_RX.test(o) || A.uniq.filter(c => !A.cmds.includes(c) && MOTOR_TIPO_RX.test(c.o || '')).length >= 6,
    quer: () => ['motores que compram ou geram a cada encantamento/artefato', 'encantamentos e artefatos baratos', 'proteção para o motor'],
    frase: nome => `${nome} vence ganhando cartas e valor a cada encantamento ou artefato`,
    pesa: ({ c, o, t, soma }) => {   // motor por tipo 2; paga por artefato/encantamento seu 1,5; encantamento/artefato de até 2 manas 0,5
      const b = est.semBanco ? null : comandanteBanco(c.name);
      // pelo banco (Urza: Tempered Steel, Cranial Plating, March of Progress, Losheel e Bronze Guardian pesavam 0 pela regex do motor)
      const motor = b ? gatilhos(b).some(g => (g.ev === 'conjura' || g.ev === 'entra') && g.jog !== 'oponente' && !soEste(g) && soDoTipo(g.quem) && !ehDoOponente(g.quem))
        || estaticas(b).some(e => e.afeta && soDoTipo(e.afeta) && ehSeu(e.afeta) && (e.kw || []).some((k: { k: string }) => k.k === 'cascata'))   // T68: dá cascata a cada encantamento/artefato (Wildsear no Bello)
        : MOTOR_TIPO_RX.test(o);
      if (motor) soma(2, 'motor por tipo: compra ou gera a cada encantamento/artefato');
      else if (b && (filtrosForaDoCemit(b).some(f => soDoTipo(f) && ehSeu(f) && naMesa(f)) || custoSacrifica(b).some(f => soDoTipo(f)))) soma(1.5, 'paga por artefato ou encantamento seu: peça do plano');
      else if (b && efeitos(b).some(e => (e.op === 'destruir' || e.op === 'exilar') && e.em && typeof e.em === 'object' && ((e.em.todos || {}).nao || []).some((x: string) => x === 'Artifact' || x === 'Enchantment')))
        soma(1, 'limpa a mesa e poupa artefato/encantamento: as peças do plano ficam');   // Anikthea: Extinguish All Hope
      else if (/Enchantment|Artifact/.test(t) && !isLand(c) && c.v <= 2) soma(0.5, `${/Enchantment/.test(t) ? 'encantamento' : 'artefato'} de ${c.v}: dispara o motor barato`);
    },
  },
  {
    // T27 parte 2 (planos.md #16): gatilhos de instantânea/feitiço. Sinal: o comandante tem gatilho de mágica
    // (magecraft, prowess, "Whenever you cast an instant or sorcery") e o deck tem >= 20 instantâneas/feitiços; ou >= 28.
    k: 'spells', n: 'Spellslinger', sinonimos: ['spellslinger', 'mágicas', 'spells', 'instantaneas e feiticos', 'instantaneas', 'feiticos', 'magica'], edh: 'spellslinger', tipo: 'plano',
    peloBanco: b => temKw(b, 'proeza') || gatilhos(b).some(g => g.ev === 'conjura' && g.jog !== 'oponente' && g.quem && (ehTipo(g.quem, 'Instant', 'Sorcery') || (g.quem.nao || []).includes('Creature'))) || estaticas(b).some(e => e.modo === 'reduzCusto' && e.afeta && ehTipo(e.afeta, 'Instant', 'Sorcery')),
    peloComandante: ({ o }) => MAGICA_RX.test(o),
    pelasCartas: ({ A, o }) => {
      const n = A.uniq.filter(c => /Instant|Sorcery/.test(c.t.split(' // ')[0])).length;
      return (MAGICA_RX.test(o) && n >= 20) || n >= 28;
    },
    quer: () => ['instantâneas e feitiços baratos', 'redutores de custo', 'cópia de mágica'],
    frase: nome => `${nome} vence com gatilhos a cada instantânea ou feitiço`,
    pesa: ({ c, o, t, soma }) => {   // motor de mágica 2, redutor 1,5, cópia 1, mágica de até 2 manas 0,5
      if (MAGICA_RX.test(o)) soma(2, 'gatilho a cada mágica: é o motor do plano');
      else if (REDUTOR_MAGICA_RX.test(o)) soma(1.5, 'barateia as mágicas: mais gatilhos por turno');
      else if (/copy (target|that) (instant|sorcery|spell)/i.test(o)) soma(1, 'copia mágica: dispara o gatilho de novo');
      else if (/Instant|Sorcery/.test(t) && c.v <= 2) soma(0.5, `mágica de ${c.v}: dispara o motor barato`);
    },
  },
  {
    // T27 parte 2 (planos.md #17): um turno com muitas mágicas. Sinal: o comandante conta mágicas do turno/tem Storm,
    // ou o deck tem >= 2 cartas de Storm/"spells cast this turn" e >= 4 rituais.
    k: 'storm', n: 'Storm / turno explosivo', sinonimos: ['storm', 'turno explosivo'], edh: 'storm', tipo: 'plano',
    peloBanco: b => temKw(b, 'tempestade') || temOp(b, 'copiarMagica') || b.objs.some(o => o.o === 'magias' && o.de === 'turno' && o.quem !== 'oponentes'),
    peloComandante: ({ o }) => STORM_RX.test(o),
    pelasCartas: ({ A, o }) => {
      const nS = A.uniq.filter(c => STORM_RX.test(c.o || '')).length;
      const nR = A.uniq.filter(c => /Instant|Sorcery/.test(c.t.split(' // ')[0]) && RITUAL_RX.test(c.o || '')).length;
      return STORM_RX.test(o) ? nR >= 2 || nS >= 2 : nS >= 2 && nR >= 4;
    },
    quer: () => ['rituais', 'redutores de custo', 'recursão de mágica', 'finalizador de Storm'],
    frase: nome => `${nome} vence num turno explosivo com muitas mágicas`,
    pesa: ({ o, t, ativos, soma }) => {   // finalizador 2, ritual 1,5, redutor 1,5 (se o Spellslinger já não contou), recursão de mágica 1
      if (STORM_RX.test(o)) soma(2, 'cresce com as mágicas do turno: fecha o turno explosivo');
      else if (/Instant|Sorcery/.test(t) && RITUAL_RX.test(o)) soma(1.5, 'ritual: mana a mais para o turno explosivo');
      else if (!ativos.has('spells') && REDUTOR_MAGICA_RX.test(o)) soma(1.5, 'barateia as mágicas: mais mágicas no mesmo turno');
      else if (/return (target|up to \w+ target) (instant|sorcery|instant or sorcery|instant and\/or sorcery) cards?|(cast|play) (instant and sorcery|instant or sorcery) (spells|cards) from your graveyard/i.test(o)) soma(1, 'recompra mágica: o turno explosivo vai mais longe');
    },
  },
  {
    // T27 parte 2 (planos.md #18): encadear turnos extras. Sinal: o comandante dá turno extra ou o deck tem >= 4.
    k: 'turnos', n: 'Turnos extras', sinonimos: ['turnos extras', 'extra turns'], edh: 'extra turns', tipo: 'plano',
    alvo: 5,   // T30 parte 2: plano estreito (provisório: menos de 3 decks do banco de 30 ligam o plano)
    peloBanco: b => temOp(b, 'turnoExtra'),
    peloComandante: ({ o }) => TURNO_RX.test(o),
    pelasCartas: ({ A, o }) => TURNO_RX.test(o) || A.uniq.filter(c => !A.cmds.includes(c) && TURNO_RX.test(c.o || '')).length >= 4,
    quer: () => ['turnos extras', 'recursão de mágica', 'cópia de mágica'],
    frase: nome => `${nome} vence encadeando turnos extras`,
    pesa: ({ o, ativos, soma }) => {   // turno extra 2, recursão de mágica 1, cópia de mágica 1
      if (TURNO_RX.test(o)) soma(2, 'turno extra: é o plano');
      else if (/return (target|up to \w+ target) (instant|sorcery|instant or sorcery|instant and\/or sorcery) cards?|(cast|play) (instant and sorcery|instant or sorcery|sorcery) (spells|cards) from your graveyard/i.test(o)) soma(1, 'recompra o turno extra');
      else if (!ativos.has('spells') && /copy (target|that) (instant|sorcery|spell)/i.test(o)) soma(1, 'copia o turno extra');
    },
  },
  {
    // T27 parte 2 (planos.md #19): rampar muito e ganhar com uma mágica X enorme. Sinal: o comandante dobra mana/
    // barateia X ou o deck tem >= 4 mágicas X de dano/dreno.
    k: 'fireball', n: 'Fireball / mágica X', sinonimos: ['fireball', 'mágica x', 'x spells'], edh: 'x spells', tipo: 'plano',
    peloBanco: b => b.objs.some(o => o.comX === true),
    peloComandante: ({ o }) => DOBRA_RX.test(o) || /\{X\}[^.]*cost|X is (twice|doubled)/i.test(o),
    pelasCartas: ({ A, o }) => {
      const nX = A.uniq.filter(c => !A.cmds.includes(c) && XDANO_RX.test(c.o || '') && /\{X\}/.test(c.m || '')).length;
      return (DOBRA_RX.test(o) || /\{X\}[^.]*cost|X is (twice|doubled)/i.test(o)) ? nX >= 2 : nX >= 4;
    },
    quer: () => ['mágicas X que causam dano ou drenam', 'ramp grande', 'dobradores de mana'],
    frase: nome => `${nome} vence rampando muito e soltando uma mágica X enorme`,
    pesa: ({ c, o, soma }) => {   // mágica X de dano/dreno 2, dobrador de mana 1,5, ramp grande (2+ manas de uma vez) 1
      if (XDANO_RX.test(o) && /\{X\}/.test(c.m || '')) soma(2, 'mágica X que mata: é o finalizador');
      else if (DOBRA_RX.test(o)) soma(1.5, 'dobra a mana: a mágica X fica enorme');
      else if (/Add \{[WUBRGC]\}\{[WUBRGC]\}|Add (two|three|X) mana|search[^.]*for (two|up to two) basic land/i.test(o) && !isLand(c)) soma(1, 'ramp grande: mais X');
    },
  },
  {
    // T27 parte 2 (planos.md #20): pôr coisa grande no cemitério e trazer de volta. Sinal: o comandante reanima,
    // ou o deck tem >= 6 reanimações e >= 4 enchedores (descarte/moer próprio).
    k: 'reanimar', n: 'Reanimador', sinonimos: ['reanimador', 'reanimator', 'reanimar', 'reanimacao'], edh: 'reanimator', tipo: 'plano',
    peloBanco: b => b.objs.some(o => Array.isArray(o.fx) && fxDe(o).some(e => e.op === 'mover' && e.de === 'cemiterio' && e.para === 'campo' && ((ehTipo(e.f, 'Creature') && !ehDoOponente(e.f)) || (o.alvos || []).some((a: any) => ehTipo(a.f, 'Creature') && a.f.zona === 'cemiterio' && !ehDoOponente(a.f))))) || estaticas(b).some(e => e.modo === 'podeJogar' && ehTipo(e.afeta, 'Creature') && e.afeta.zona === 'cemiterio'),
    peloComandante: ({ o }) => REANIMA_RX.test(o),
    pelasCartas: ({ A, o }) => {
      const nR = A.uniq.filter(c => !A.cmds.includes(c) && REANIMA_RX.test(c.o || '')).length;
      const nE = A.uniq.filter(c => ENCHE_RX.test(c.o || '')).length;
      return REANIMA_RX.test(o) ? nR >= 3 : nR >= 6 && nE >= 4;
    },
    quer: () => ['reanimação barata', 'enchedores de cemitério (descarte, moer)', 'alvos grandes'],
    frase: nome => `${nome} vence trazendo criaturas grandes de volta do cemitério`,
    pesa: ({ c, o, t, soma }) => {   // reanimação 2 (+0,5 se custa até 2), enchedor 1, alvo grande (criatura 7+) 1
      if (REANIMA_RX.test(o)) soma(c.v <= 2 ? 2.5 : 2, c.v <= 2 ? 'reanimação barata: é o plano' : 'reanimação: é o plano');
      else if (ENCHE_RX.test(o)) soma(1, 'põe cartas no cemitério para reanimar');
      else if (/Creature/.test(t) && c.v >= 7) soma(1, 'alvo grande para reanimar');
    },
  },
  {
    // T27 parte 2 (planos.md #21): jogar a partir do cemitério. Sinal: o comandante lê o cemitério/joga de lá,
    // ou o deck tem >= 8 cartas de flashback/escape/dredge/jogar do cemitério e >= 4 enchedores.
    k: 'cemit', n: 'Valor do cemitério', sinonimos: ['self-mill', 'cemitério', 'graveyard', 'jogar do cemiterio'], edh: 'self-mill', tipo: 'plano',
    peloBanco: b => efeitos(b).some(e => e.op === 'moer' && (e.quem === 'voce' || e.quem == null)) || estaticas(b).some(e => e.modo === 'podeJogar' && e.de === 'cemiterio') || gatilhos(b).some(g => g.ev === 'saiCemiterio' || (g.ev === 'vaiCemiterio' && g.de === 'grimorio')) || b.objs.some(o => o.o === 'cemiterio' || o.o === 'cartasAoCemiterio'),
    peloComandante: ({ o }) => CEMIT_RX.test(o) || /cards? in your graveyard|leaves? your graveyard/i.test(o) || (/\bmills?\b/i.test(o) && !MILL_RX.test(o)),
    pelasCartas: ({ A, o }) => {
      const nJ = A.uniq.filter(c => !A.cmds.includes(c) && CEMIT_RX.test(c.o || '')).length;
      const nE = A.uniq.filter(c => ENCHE_RX.test(c.o || '')).length;
      return (CEMIT_RX.test(o) || /cards? in your graveyard|leaves? your graveyard/i.test(o) || (/\bmills?\b/i.test(o) && !MILL_RX.test(o))) ? nE >= 6 : nJ >= 8 && nE >= 4;
    },
    quer: () => ['moer a si mesmo', 'cartas que jogam do cemitério', 'recursão'],
    frase: nome => `${nome} vence jogando a partir do próprio cemitério`,
    pesa: ({ c, o, ativos, soma }) => {   // paga quando sai do cemitério 2; moer a si mesmo 1,5 (se o Reanimador já não contou), tirar/jogar do cemitério 1,5
      const marcas = marcasDe(c);
      if (marcas) {   // dado do banco primeiro (Teval: Reanimate, Victimize, Meren e Kishla Skimmer pesavam 0 pela regex); a regex só para carta sem dado
        if (marcas.pagaCemit) soma(2, 'ganha quando carta sai do cemitério: motor do plano');
        else if (marcas.tiraCemit) soma(1.5, 'tira carta do cemitério: valor de novo');
        else if (marcas.encheCemit && !ativos.has('reanimar')) soma(1.5, 'enche o cemitério: combustível do plano');
        return;
      }
      if (!ativos.has('reanimar') && ENCHE_RX.test(o)) soma(1.5, 'enche o cemitério: combustível do plano');
      else if (CEMIT_RX.test(c.o || '')) soma(1.5, 'joga do cemitério: valor de novo');
    },
  },
  {
    // T27 parte 2 (planos.md #22): esvaziar o grimório dos oponentes. Sinal: o comandante moe oponente, ou o deck tem >= 8 moedores.
    k: 'mill', n: 'Mill (oponentes)', sinonimos: ['mill', 'moer', 'moer os oponentes'], edh: 'mill', tipo: 'plano',
    peloBanco: b => efeitos(b).some(e => (e.op === 'moer' && e.quem != null && e.quem !== 'voce') || (e.op === 'marcador' && e.tipoMarc === 'rad' && e.quem !== 'voce')) || gatilhos(b).some(g => g.ev === 'moe' && g.jog !== 'voce'),
    peloComandante: ({ o }) => MILL_RX.test(o),
    pelasCartas: ({ A, o }) => MILL_RX.test(o) || A.uniq.filter(c => !A.cmds.includes(c) && MILL_RX.test(c.o || '')).length >= 8,
    quer: () => ['moedores em massa', 'multiplicadores de mill', 'defesa até o fim'],
    frase: nome => `${nome} vence esvaziando o grimório dos oponentes`,
    pesa: ({ o, soma }) => {   // multiplicador 2, moedor 1,5 (em massa/repetido +0,5)
      if (/If an opponent would mill|mills? (twice that many|an additional)|mill that many cards plus|mills cards equal to the number of cards put into (their|that player.s) graveyard/i.test(o)) soma(2, 'multiplica o mill: acelera o plano');
      else if (MILL_RX.test(o)) soma(/each opponent|Whenever|At the beginning/i.test(o) ? 2 : 1.5, 'moe o grimório dos oponentes');
    },
  },
  {
    // T27 parte 2 (planos.md #23): responder a tudo e ganhar tarde. Sinal: >= 15 respostas (contramágica, remoção,
    // limpa-mesa) com >= 6 contramágicas e poucas criaturas (<= 15).
    k: 'controle', n: 'Controle (draw-go)', sinonimos: ['controle', 'control', 'draw-go', 'contramagica', 'anular'], edh: 'control', tipo: 'plano',
    peloBanco: b => b.perfil.f.has('counter') || gatilhos(b).some(g => g.ev === 'conjura' && g.se && g.se.turno === 'deOutro') || gatilhos(b).some(g => g.ev === 'anulada'),
    peloComandante: ({ A, o }) => A.cmds.some(c => rolesOf(c).has('counter')) || /Whenever (you|a player) counters?|spell (you control )?is countered/i.test(o),
    pelasCartas: ({ A }) => {
      const r = (k: string) => A.uniq.filter(c => rolesOf(c).has(k)).length;
      const nCri = A.uniq.filter(c => !A.cmds.includes(c) && /Creature/.test(c.t.split(' // ')[0])).length;
      return r('counter') >= 6 && r('counter') + r('removal') + r('wipe') >= 15 && nCri <= 15;
    },
    quer: () => ['respostas baratas (contramágica, remoção instantânea)', 'compra de cartas', '1 a 3 finalizadores'],
    frase: nome => `${nome} vence respondendo a tudo e ganhando no fim do jogo`,
    pesa: ({ c, rl, soma }) => {   // resposta instantânea de até 2 manas 1,5 (3+ manas 0,5); compra 1
      const inst = /Instant/.test(c.t) || /\bFlash\b/.test(c.o || ''), resp = rl.has('counter') || (rl.has('removal') && inst);
      if (resp && c.v <= 2) soma(1.5, 'resposta barata: segura a mesa e sobra mana');
      else if (resp) soma(0.5, 'resposta no turno do oponente');
      else if (rl.has('draw')) soma(1, 'compra: munição para responder');
    },
  },
  {
    // T27 parte 2 (planos.md #24): limpar a mesa sempre e sobreviver melhor que todos. Sinal: >= 5 limpa-mesas
    // e >= 3 proteções/indestrutível/recursão; ou o comandante sobrevive ou se beneficia do limpa-mesa (>= 4). Sempre com <= 18 criaturas.
    k: 'limpa', n: 'Limpa e reconstrói', sinonimos: ['limpa-mesa', 'wrath', 'boardwipe', 'limpar a mesa'], edh: 'wraths', tipo: 'plano',
    peloBanco: b => b.perfil.f.has('wipe') || estaticas(b).some(e => e.modo === 'continuo' && ehSeu(e.afeta) && !e.afeta.este && ehTipo(e.afeta, 'Permanent', 'Creature') && (e.kw || []).some((k: any) => k.k === 'indestrutivel')),
    peloComandante: ({ A }) => A.cmds.some(c => rolesOf(c).has('wipe')),
    pelasCartas: ({ A, o }) => {
      const r = (k: string) => A.uniq.filter(c => rolesOf(c).has(k)).length;
      const nW = r('wipe'), nCri = A.uniq.filter(c => !A.cmds.includes(c) && /Creature/.test(c.t.split(' // ')[0])).length;
      if (nCri > 18) return false;   // deck de criaturas com alguns limpa-mesas não é este plano
      return (/Whenever (a|another) creature (you control )?dies|Indestructible|Whenever one or more creatures die|destroy all/i.test(o) && nW >= 4) || (nW >= 5 && r('protect') + r('recursion') >= 3);
    },
    quer: () => ['limpa-mesas', 'proteção própria (indestrutível, fase)', 'recursão e motores que não são criatura'],
    frase: nome => `${nome} vence limpando a mesa e sobrevivendo melhor que todos`,
    pesa: ({ c, rl, o, t, soma }) => {   // limpa-mesa 2, proteção própria/indestrutível em massa 1, motor que não é criatura 0,5
      if (rl.has('wipe')) soma(2, 'limpa-mesa: é o plano');
      else if (/(creatures|permanents) you control (gain|have) indestructible|phase out/i.test(o) || (rl.has('protect') && !/Creature/.test(t))) soma(1, 'protege o que é seu do limpa-mesa');
      else if (!/Creature/.test(t) && !isLand(c) && (rl.has('draw') || rl.has('tokens') || rl.has('recursion'))) soma(0.5, 'motor que sobrevive ao limpa-mesa');
    },
  },
  {
    // T27 parte 2 (planos.md #25): impedir os oponentes de jogar. Sinal: >= 7 peças de trava/imposto (STAX_RX; a função
    // 'stax' do Scryfall pega hatebear demais: 6 decks do banco ligavam), ou o comandante trava e o deck tem >= 4.
    k: 'stax', n: 'Stax / trava', sinonimos: ['stax', 'trava', 'prison'], edh: 'stax', tipo: 'plano',
    peloBanco: b => b.perfil.marcas.trava.modos.some(m => m !== 'ataqueCusta' && m !== 'naoPodeAtacar'),
    peloComandante: ({ o }) => STAX_RX.test(o) && !/\b(each|all) players? (draws?|adds?)/i.test(o),
    pelasCartas: ({ A, o }) => {
      const n = A.uniq.filter(c => !A.cmds.includes(c) && STAX_RX.test(c.o || '')).length;
      return (STAX_RX.test(o) ? n >= 4 : n >= 7) && !/\b(each|all) players? (draws?|adds?)/i.test(o);
    },
    quer: () => ['travas assimétricas', 'peças de stax baratas', 'motor que não sofre a própria trava'],
    frase: nome => `${nome} vence travando a mesa para os oponentes não jogarem`,
    pesa: ({ c, o, soma }) => {   // trava assimétrica 2 (simétrica 1), +0,5 se custa até 2
      if (STAX_RX.test(o)) { const asi = /opponents?|your opponents|nonbasic|don't untap during their|that player|each other player/i.test(o); soma((asi ? 2 : 1) + (c.v <= 2 ? 0.5 : 0), asi ? 'trava só os oponentes' : 'trava a mesa toda'); }
    },
  },
  {
    // T27 parte 2 (planos.md #26): deixar os oponentes sem mana. Sinal: >= 4 cartas de destruição de terreno
    // (ou >= 2 se o comandante destrói terreno).
    k: 'mld', n: 'Destruição de terrenos (MLD)', sinonimos: ['mld', 'destruição de terrenos', 'land destruction', 'destruir terrenos'], edh: 'land destruction', tipo: 'plano',
    peloBanco: b => b.objs.some(o => Array.isArray(o.fx) && fxDe(o).some(e => (e.op === 'destruir' || e.op === 'exilar' || e.op === 'sacrificar') && (ehTipo(e.f, 'Land') || (e.em && e.em.todos && ehTipo(e.em.todos, 'Land')) || (e.em && typeof e.em === 'object' && 'alvo' in e.em && (o.alvos || []).some((a: any) => ehTipo(a.f, 'Land') && a.f.zona !== 'cemiterio'))))),
    peloComandante: ({ o }) => LD_RX.test(o),
    pelasCartas: ({ A, o }) => {
      const n = A.uniq.filter(c => !A.cmds.includes(c) && LD_RX.test(c.o || '')).length;
      return LD_RX.test(o) ? n >= 2 : n >= 4;
    },
    quer: () => ['destruição de terreno', 'mana de artefato que sobrevive', 'recuperação de terrenos'],
    frase: nome => `${nome} vence deixando os oponentes sem mana`,
    pesa: ({ rl, o, t, soma }) => {   // destruição de terreno 2 (em massa 2,5), mana de artefato 1
      if (LD_RX.test(o)) { const massa = /all (lands|permanents)|each player sacrifices/i.test(o); soma(massa ? 2.5 : 2, massa ? 'destrói os terrenos de todos: é o plano' : 'destrói terreno'); }
      else if (/Artifact/.test(t) && rl.has('ramp')) soma(1, 'mana de artefato: sobrevive à destruição de terrenos');
    },
  },
  {
    // T27 parte 2 (planos.md #27): ganhar com as cartas dos oponentes. Sinal: o comandante rouba/joga o que é deles,
    // ou o deck tem >= 6 cartas de roubo.
    k: 'roubo', n: 'Roubo (theft)', sinonimos: ['roubo', 'theft', 'roubar', 'roubar as cartas'], edh: 'theft', tipo: 'plano',
    peloBanco: b => ['temporario', 'permanente', 'troca'].includes(b.perfil.marcas.controle) || filtros(b).some(f => (f.dono === 'oponente' || f.ctrl === 'oponente') && ['cemiterio', 'grimorio', 'exilio'].includes(f.zona)) || estaticas(b).some(e => e.modo === 'manaComoQualquerCor')
      || (estaticas(b).some(e => e.modo === 'podeJogar' && e.afeta && e.afeta.exiladaPorEste) && efeitos(b).some(e => (e.op === 'cavar' || e.op === 'exilar') && e.comEste && e.quem != null && e.quem !== 'voce')),   // joga o que exilou do oponente (Maralen)
    peloComandante: ({ o }) => ROUBO_RX.test(o),
    pelasCartas: ({ A, o }) => ROUBO_RX.test(o) || A.uniq.filter(c => !A.cmds.includes(c) && ROUBO_RX.test(c.o || '')).length >= 6,
    quer: () => ['roubo e cópia do que é deles', 'sacrificar o que roubou', 'mana de qualquer cor'],
    frase: nome => `${nome} vence jogando com as cartas dos oponentes`,
    pesa: ({ c, o, soma }) => {   // roubo 2, sacrificar o roubado 1, mana de qualquer cor 0,5
      if (ROUBO_RX.test(o)) soma(2, 'rouba ou joga a carta do oponente: é o plano');
      else if (/^Sacrifice (a|another) (creature|permanent|artifact)[^:]*:/im.test(o)) soma(1, 'sacrifica o que roubou antes de devolver');
      else if (/mana of any (type|color)|Add one mana of any color/i.test(o) && !isLand(c)) soma(0.5, 'mana de qualquer cor: conjura o que roubou');
    },
  },
  {
    // T27 parte 2 (planos.md #28): castigar quem compra/descarta. Sinal: o comandante pune compra/descarte e o deck
    // tem >= 2 wheels; ou >= 3 wheels e >= 3 punições.
    k: 'mao', n: 'Punir mão (wheel/descarte)', sinonimos: ['wheel', 'punir mão', 'descarte'], edh: 'wheels', tipo: 'plano',
    peloBanco: b => b.perfil.marcas.puneCompra || gatilhos(b).some(g => g.ev === 'descarta' && g.jog !== 'voce') || (b.perfil.marcas.simetrico.includes('descartar') && b.perfil.marcas.simetrico.includes('comprar')),
    peloComandante: ({ o }) => PUNE_RX.test(o),
    pelasCartas: ({ A, o }) => {
      const nW = A.uniq.filter(c => !A.cmds.includes(c) && WHEEL_RX.test(c.o || '')).length;
      const nP = A.uniq.filter(c => !A.cmds.includes(c) && PUNE_RX.test(c.o || '')).length;
      return PUNE_RX.test(o) ? nW >= 2 : nW >= 3 && nP >= 3;
    },
    quer: () => ['wheels (todos descartam e compram)', 'punição por compra ou descarte', 'descarte forçado'],
    frase: nome => `${nome} vence castigando cada carta que os oponentes compram ou descartam`,
    pesa: ({ c, o, soma }) => {   // punição 2, wheel 2, oponente compra 1 (banco); descarte forçado do oponente 0,5
      const marcas = est.semBanco ? null : marcasBanco(c.name);
      if (marcas) {   // dado do banco primeiro; a regex abaixo só para carta sem dado
        if (marcas.puneCompra) soma(2, 'pune cada carta comprada ou descartada: é o motor');
        else if (marcas.roda) soma(2, 'wheel: os oponentes compram uma mão nova e o motor dispara');
        else if (marcas.opCompra) soma(1, 'faz os oponentes comprarem: cada carta dispara o motor');
        return;
      }
      if (PUNE_RX.test(o)) soma(2, 'pune cada carta comprada ou descartada: é o motor');
      else if (WHEEL_RX.test(o)) soma(2, 'wheel: todos compram e o motor dispara');
      else if (/(each opponent|target opponent|each player) discards/i.test(o)) soma(0.5, 'faz o oponente descartar');
    },
  },
  {
    // T27 parte 2 (planos.md #30): não ser atacado e ganhar devagar. Sinal: >= 4 impostos de ataque/névoas.
    k: 'fort', n: 'Pillow fort', sinonimos: ['pillow fort', 'forte', 'ninguem me ataca', 'nao ser atacado'], edh: 'pillowfort', tipo: 'plano',
    peloBanco: b => b.perfil.marcas.trava.modos.some(m => m === 'ataqueCusta' || m === 'naoPodeAtacar') || estaticas(b).some(e => e.modo === 'protecaoJogador'),
    peloComandante: ({ o }) => FORT_RX.test(o),
    pelasCartas: ({ A, o }) => FORT_RX.test(o) || A.uniq.filter(c => !A.cmds.includes(c) && FORT_RX.test(c.o || '')).length >= 4,
    quer: () => ['imposto de ataque', 'encantamentos defensivos', 'finalizador que não ataca'],
    frase: nome => `${nome} vence sem ser atacado, devagar`,
    pesa: ({ o, soma }) => { if (FORT_RX.test(o)) soma(2, 'ninguém ataca você: é o plano'); },
  },
  {
    // T27 parte 2 (planos.md #31): ajudar todos e ganhar com o que sobra. Sinal: o comandante é simétrico ("each player draws/adds")
    // ou o deck tem >= 6 cartas simétricas de compra/mana.
    k: 'hug', n: 'Group hug', sinonimos: ['group hug', 'hug'], edh: 'group hug', tipo: 'plano',
    peloBanco: b => !b.perfil.marcas.puneCompra && (b.perfil.marcas.daOponente || b.perfil.marcas.simetrico.some(s => SIMETRICO_BOM.has(s)) || efeitos(b).some(e => e.quem === 'umJogador' || e.quem === 'umOutroJogador' || (e.op === 'repetirCada' && /Jogador/.test(String(e.cada)) && fxDe(e).some(x => SIMETRICO_BOM.has(x.op))))),
    peloComandante: ({ o }) => HUG_RX.test(o),
    pelasCartas: ({ A, o }) => HUG_RX.test(o) || A.uniq.filter(c => !A.cmds.includes(c) && HUG_RX.test(c.o || '')).length >= 6,
    quer: () => ['cartas simétricas que favorecem você', 'pagamento escondido', 'proteção'],
    frase: nome => `${nome} vence ajudando a mesa toda e aproveitando melhor que todos`,
    pesa: ({ c, o, soma }) => {
      if (HUG_RX.test(o)) soma(1.5, 'ajuda a mesa toda: é o plano');
      // T69: quem dá cartas à mesa precisa que ela não venha bater em você (Propaganda na Ms. Bumbleflower)
      else { const marcas = marcasDe(c); if (marcas && marcas.trava.quem === 'oponentes' && marcas.trava.modos.some(m => m === 'ataqueCusta' || m === 'naoPodeAtacar')) soma(1.5, 'a mesa que você ajuda não vem bater em você'); }
    },
  },
  {
    // T27 parte 2 (planos.md #32): mesa imprevisível (aleatório, trocar controle, dado/moeda) em que só você está preparado.
    // Sinal: o comandante tem caos ou o deck tem >= 6 cartas de caos.
    k: 'caos', n: 'Caos', sinonimos: ['caos', 'chaos'], edh: 'chaos', tipo: 'plano',
    peloBanco: b => b.perfil.marcas.aleatorio,
    peloComandante: ({ o }) => CAOS_RX.test(o),
    pelasCartas: ({ A, o }) => CAOS_RX.test(o) || A.uniq.filter(c => !A.cmds.includes(c) && CAOS_RX.test(c.o || '')).length >= 6,
    quer: () => ['caos que você aproveita', 'proteção', 'compra para se recuperar'],
    frase: nome => `${nome} vence bagunçando a mesa e aproveitando o caos melhor que todos`,
    pesa: ({ o, soma }) => { if (CAOS_RX.test(o)) soma(1.5, 'bagunça a mesa: é o plano'); },
  },
  {
    // T27 parte 2 (planos.md #33): vários planeswalkers e o ultimate. Sinal: o comandante fala de planeswalkers/lealdade
    // (Commodore Guff, Dihada, Teferi Temporal Archmage), ou o deck tem >= 10 planeswalkers.
    k: 'pw', n: 'Superamigos', sinonimos: ['superamigos', 'superfriends', 'planeswalkers', 'planeswalker'], edh: 'superfriends', tipo: 'plano',
    peloBanco: b => temOp(b, 'proliferar') || filtrosForaDoCemit(b).some(f => ehTipo(f, 'Planeswalker') && ehSeu(f)) || b.objs.some(o => o.tipoMarc === 'loyalty' || o.marc === 'loyalty'),
    peloComandante: ({ o }) => PW_RX.test(o),
    pelasCartas: ({ A, o }) => PW_RX.test(o) || A.uniq.filter(c => !A.cmds.includes(c) && /Planeswalker/.test(c.t)).length >= 10,
    quer: () => ['planeswalkers', 'proliferar e cartas que dão lealdade', 'proteção para os planeswalkers'],
    frase: nome => `${nome} vence com vários planeswalkers chegando ao ultimate`,
    pesa: ({ c, o, soma }) => {   // planeswalker 1,5; proliferar/lealdade 1
      if (/Planeswalker/.test(c.t)) soma(1.5, 'planeswalker: é o plano');
      else if (PW_RX.test(o)) soma(1, 'acelera os planeswalkers');
    },
  },
  {
    // T27 parte 2 (planos.md #34): 2–3 cartas que juntas geram infinito e ganham. Sinal (dado por nome, COMBOS): o deck
    // fecha >= 2 combos conhecidos, ou fecha 1 e tem >= 3 tutores para achar as peças.
    k: 'combo', n: 'Combo infinito', sinonimos: ['combo', 'combo infinito'], edh: 'combo', tipo: 'plano',
    peloComandante: ({ A }) => A.cmds.some(c => COMBOS.some(([a, b]) => a === c.name || b === c.name)),
    pelasCartas: ({ A }) => { const n = combosDoDeck([...A.uniq, ...A.cmds].map(c => c.name)).length; return n >= 2 || (n >= 1 && A.uniq.filter(c => isTutor(c)).length >= 3); },
    quer: () => ['as peças do combo', 'tutores para achar a peça que falta', 'proteção do combo (anulação, resistência)'],
    frase: nome => `${nome} vence montando um combo infinito`,
    pesa: ({ c, par, soma }) => {   // peça de combo fechado 2; tutor 1
      const outro = par();
      if (outro) soma(2, `fecha o combo com ${outro}: é o plano`);
      else if (isTutor(c)) soma(1, 'tutor: acha a peça do combo');
    },
  },
  {
    // T27 parte 2 (planos.md #35): carta que diz "você ganha o jogo" (Thassa's Oracle, Approach, Coalition Victory).
    // Sinal: o comandante tem vitória alternativa, ou o deck tem >= 2 cartas de vitória alternativa.
    k: 'altwin', n: 'Vitória alternativa', sinonimos: ['vitória alternativa', 'alt win', 'alternate win'], edh: null, tipo: 'plano',
    alvo: 3,   // T30 parte 2: plano estreito (provisório: menos de 3 decks do banco de 30 ligam o plano)
    peloBanco: b => temOp(b, 'ganharJogo', 'perderJogo'),
    peloComandante: ({ o }) => ALTWIN_RX.test(o),
    pelasCartas: ({ A, o }) => ALTWIN_RX.test(o) || A.uniq.filter(c => !A.cmds.includes(c) && ALTWIN_RX.test(c.o || '')).length >= 2,
    quer: () => ['as cartas de vitória', 'o que leva à condição (encher, contar, buscar)', 'proteção da carta de vitória'],
    frase: nome => `${nome} vence cumprindo a condição de vitória alternativa`,
    pesa: ({ o, soma }) => { if (ALTWIN_RX.test(o)) soma(2.5, 'ganha o jogo sozinha: é o plano'); },
  },
  {
    // T27 parte 2 (planos.md #36): buscar a peça certa para cada situação. Sinal: o comandante é tutor (busca carta que
    // não é terreno), ou o deck tem >= 3 tutores repetíveis (Birthing Pod, Survival of the Fittest, Fauna Shaman).
    k: 'toolbox', n: 'Toolbox', sinonimos: ['toolbox', 'cadeia de tutor', 'tutor'], edh: 'toolbox', tipo: 'plano',
    peloComandante: ({ A }) => A.cmds.some(c => isTutor(c)),
    pelasCartas: ({ A }) => A.cmds.some(c => isTutor(c)) || A.uniq.filter(c => !A.cmds.includes(c) && TOOLBOX_RX.test(c.o || '')).length >= 3,
    quer: () => ['tutores repetíveis', 'peças de 1 cópia para cada resposta', 'proteção para o tutor'],
    frase: nome => `${nome} vence buscando a peça certa para cada situação`,
    pesa: ({ c, o, soma }) => {   // tutor repetível 2; tutor 1
      if (TOOLBOX_RX.test(o)) soma(2, 'busca a peça certa todo turno: é o plano');
      else if (isTutor(c)) soma(1, 'tutor: acha a peça certa');
    },
  },
  {
    k: 'tribo', n: 'Tribo', sinonimos: ['tribo', 'tribal'], edh: null, tipo: 'tema',
    peloComandante: ({ A, o }) => (A.tribe && triboRx(A.tribe[0]).test(o) ? A.tribe[0] : null),
    pelasCartas: ({ A, o }) => (A.tribe && triboRx(A.tribe[0]).test(o) ? A.tribe[0] : null),
    quer: (_nome, tribo) => [`criaturas ${tribo} (o comandante conta com elas)`],
    pesa: ({ A, c, P, soma }) => {
      if (ehDaTribo(c, tribosDe(A))) soma(1, `é ${subtypes(c).find(s => tribosDe(A).includes(s)) || P.tribo}: conta para ${P.nome}`);   // T67: tribo dupla e metamorfo
      else if (!est.semBanco && perfilBanco(c.name)?.triboQualquer) soma(1, `cresce com qualquer tribo: paga pelos ${P.tribo} de ${P.nome}`);   // T60
      // T30 parte 2 (caso do WARLOCK, Hakbal): compra quando o tipo (escolhido ou o da tribo) entra ou ataca
      const bc = est.semBanco ? null : comandanteBanco(c.name);
      if (bc && compraQuando(bc, g => !!g.quem && typeof g.quem === 'object' && ((g.quem.sub || []).includes('escolhido') || (g.quem.sub || []).includes(P.tribo))))
        soma(1.5, `compra quando um ${P.tribo} entra ou ataca: motor de cartas da tribo`);
    },
  },
  {
    k: 'voltron', n: 'Voltron', sinonimos: ['voltron', 'auras e equipamentos', 'equipamento', 'equipar', 'aura'], edh: 'voltron', tipo: 'plano',
    // T75: voltron é o comandante atacando carregado; comandante que não é criatura (The Unluckiest Planeswalker: conta Auras) não é voltron
    peloBanco: b => b.carta.tipos.includes('Creature') && b.objs.some(o => (o.sub || []).some((s: string) => s === 'Equipment' || s === 'Aura') || o.equipada === true || o.encantada === true || o.comEquipamento === true || o.afeta === 'equipada' || o.afeta === 'encantada' || o.op === 'anexar'),
    peloComandante: ({ A, o }) => A.cmds.some(c => /Creature/.test(c.t)) && VOLTRON_RX.test(o),
    pelasCartas: ({ A, o, nAnexo, ativos }) => A.cmds.some(c => /Creature/.test(c.t)) && VOLTRON_RX.test(o) || (A.cmdThemes.has('voltron') && nAnexo >= 10) || (ativos.has('ataque') && nAnexo >= 12),
    quer: () => ['auras e equipamentos baratos que dão evasão, força ou proteção', 'cartas que barateiam auras/equipamentos ou compram quando eles entram', 'proteção para o comandante'],
    faixas: nome => ({   // guias pedem 8–12 proteções
      protect: { lo: 7, hi: 14, why: `${nome} carrega o deck: uma remoção nele leva junto as auras e equipamentos. Deck de voltron costuma ter 8–12 proteções.` },
      removal: { lo: 5, hi: 10, why: 'Deck que vence atacando com o comandante usa um pouco menos de remoção e mais proteção; prefira as baratas e instantâneas.' },
    }),
    frase: nome => `${nome} vence atacando e carregando auras e equipamentos`,
    ataca: true,
    pesa: ({ A, c, e, rl, P, soma }) => {   // auras/equipamentos pelo retorno por mana; redutor, motor e proteção do comandante
      const gratis = est.semBanco ? { sozinha: false, outras: false } : equipaGratis(c.name, A.cmds.map(k => k.name));
      if (e.anexo) {
        // o que se prende sozinho só paga o equipar para trocar de criatura
        const cv = !est.semBanco && barateiaASi(c.name) ? Math.min(c.v, 4) : c.v;   // ninguém paga os 12 da Excalibur
        const custo = cv + (e.equip ? e.eq * (gratis.sozinha ? 0.25 : 0.7) : 0);
        const imp = e.boost * 0.6 + e.kv + (e.draw ? 1 : 0) + (e.volta ? 1 : 0);
        const x = Math.max(-2, Math.min(3.5, imp - 0.8 * custo + 1));
        soma(x, x >= 1 && e.diz.length ? `${listPt(e.diz)} por ${fmt(custo)} de mana${e.equip ? ' (contando o equipar)' : ''}: bom retorno para ${P.nome}` : x < 0 ? `custa ${fmt(custo)} de mana${e.equip ? ' com o equipar' : ''} e dá pouco a ${P.nome}` : undefined);
      }
      if (e.reduz) soma(2.5, `barateia auras/equipamentos: ${P.nome} fica armado mais cedo`);
      else if (gratis.outras && !e.engine) soma(2.5, `prende os equipamentos sem pagar o equipar: ${P.nome} fica armado mais cedo`);
      if (e.engine) soma(2.5, 'compra ou cresce a cada aura/encantamento que entra: o plano vira vantagem de cartas');
      if (rl.has('protect') && !e.anexo) soma(1.5, `protege ${P.nome}, que carrega o deck`);
    },
  },
];

/** T65: quantas criaturas lendárias da base ligam o plano (ferramentas/planos-raridade.mjs gera a tabela). Plano sem medida
 *  (a tribo depende do deck) conta como o mais comum. */
const raridade = (k: string): number => (RARIDADE.conta as Dic<number>)[k] || RARIDADE.n;
/** T65: ordem dos planos de um deck, o principal primeiro. Manda o peso na mistura (força pelo comandante × cobertura no deck);
 *  no empate, o plano que menos comandantes ligam (o que diz mais sobre este comandante: vitória alternativa antes de
 *  artefatos, combo antes de trapaça, aggro por último); só no empate da raridade vale a ordem de FRASE. */
export function compararPlanos(fator: (k: string) => number) {
  const ordem = (k: string) => { const i = FRASE.indexOf(k); return i < 0 ? FRASE.length : i; };
  return (a: string, b: string) => fator(b) - fator(a) || raridade(a) - raridade(b) || ordem(a) - ordem(b);
}

/** planos com frase do quadro (o principal é o primeiro desta lista pela ordem de compararPlanos) e desempate final */
export const FRASE = ['goad', 'voltron', 'veneno', 'combates', 'tempo', 'trapaca', 'aristo', 'dreno', 'vida', 'landfall', 'terrcemit', 'blink', 'enchant', 'reanimar', 'cemit', 'mill', 'controle', 'limpa', 'stax', 'mld', 'roubo', 'mao', 'fort', 'hug', 'caos', 'pw', 'combo', 'altwin', 'toolbox', 'fireball', 'turnos', 'storm', 'spells', 'largo', 'grande', 'ataque'];
const LARGO_CMD_RX = /create (X|that many|a number of)\b|tokens? you control|for each (other )?creature you control|number of creatures you control|creatures you control get \+\d/i;
const REDUTOR_MAGICA_RX = /(Instant and sorcery|instant and sorcery) spells you cast cost|Noncreature spells you cast cost/i;
const COMBATE_RX = /additional combat phase|extra combat/i;
const BOUNCE_RX = /return (target|up to \w+ target|each|all) [^.]*(creature|permanent|nonland)[^.]* to (its|their) owner'?s'? hands?/i;
const EVASAO_RX = /Flying|can't be blocked|Menace|Shadow|Fear|Intimidate|Horsemanship/i;
const TRAPACA_RX = /put (a|an|target|up to \w+) [^.]*(creature|permanent|artifact|Angel|Demon|Dragon)[^.]* cards? from your hand onto the battlefield|\bCascade\b|\bDiscover \d/i;
const SAIDA_RX = /(^|\n)[^\n:]*Sacrifice (a|another|an?other|one or more|X) (creature|artifact or creature|creature or artifact|nonland permanent|permanent)s?[^\n:]*:/i;
const MORTE_RX = /Whenever (a|an|another|one or more) (nontoken )?(creature|creatures|permanent)s? (you control )?(dies|die|is put into a graveyard)[^.]*\b(loses?|draw|create|deals?|gain|Treasure|\+1\/\+1)/i;
const DRENO_RX = /each opponent loses \d+|each opponent loses (X|that much)|deals? (\d+|X|that much) damage to each opponent|loses \d+ life for each|Whenever an opponent [^.]*deals? \d+ damage to (that player|them)/i;
const VIDA_PAGA_RX = /Whenever you gain life|Whenever you gain \d+ or more life|for each 1 life you gained|equal to the (amount of )?life you('ve)? gained/i;
const VIDA_FONTE_RX = /(Whenever|At the beginning)[^.]*you gain \d+ life|\bLifelink\b|creatures you control have lifelink|Soul Warden|you gain life equal/i;
const LANDFALL_RX = /\bLandfall\b|Whenever (a|one or more) lands? (you control )?enters?( the battlefield)? under your control|Whenever (a|one or more) lands? you control enters?/i;
const TERRCEMIT_RX = /play lands from your graveyard|return (target|up to \w+ target|all) land cards? from your graveyard|put (target|a) land card from your graveyard onto the battlefield/i;
const BLINK_RX = /exile (target|another target|up to \w+ (other )?target|it|each)[^.]*(, then return|\. Return (it|that card|those cards|them) to the battlefield)|entering the battlefield causes a triggered ability[^.]*to trigger an additional time/i;
/** filtro que só fala de Equipamento, sem o tipo escrito: é voltron, não plano de artefatos (Cloud, Captain America) */
const soEquip = (f: any) => !f.tipo && !f.tipoTodos && Array.isArray(f.sub) && f.sub.includes('Equipment');
/** filtro só de artefato/encantamento (Tempered Steel: artefato-criatura; Sphere of Safety: encantamento), não 'permanente qualquer' */
const soDoTipo = (f: any) => !!f && typeof f === 'object' && (((f.tipoTodos || []) as string[]).some(x => x === 'Artifact' || x === 'Enchantment')
  || (Array.isArray(f.tipo) && f.tipo.length > 0 && (f.tipo as string[]).every(x => x === 'Artifact' || x === 'Enchantment'))
  || (!f.tipo && Array.isArray(f.sub) && f.sub.length > 0 && (f.sub as string[]).every(x => tiposDoSub([x]).length > 0)));   // T76: só Auras (Unluckiest)
/** filtro de carta na mesa (sem zona ou zona 'campo'): Resurgent Belief olha encantamentos do cemitério, não paga pelos da mesa */
const naMesa = (f: any) => !f || typeof f !== 'object' || !f.zona || f.zona === 'campo';
const MOTOR_TIPO_RX = /\bConstellation\b|Whenever you cast an? (enchantment|artifact)( spell)?[^.]*(draw|create|put|add)|Whenever an? (enchantment|artifact) (you control )?enters[^.]*under your control[^.]*(draw|create|put|add)/i;
const MAGICA_RX = /\bMagecraft\b|\bProwess\b|Whenever you cast (or copy )?an instant or sorcery|Whenever you cast a noncreature spell/i;
const STORM_RX = /(^|\n)Storm( \(|$)|for each (other )?(instant and sorcery )?spells? (you've )?cast (before it )?this turn|(instant and sorcery|noncreature)? ?spells? you've cast this turn/im;
const RITUAL_RX = /Add \{[WUBRGC]\}\{[WUBRGC]\}|Add (two|three|four|five|X) mana|Add an amount of/i;
const TURNO_RX = /takes? an extra turn|extra turn after this one/i;
const XDANO_RX = /deals? X damage|loses? X life|X damage to (each|any)|deals damage equal to X/i;
const DOBRA_RX = /(tap|tapped) for mana, (its controller|you) adds? (an additional|one additional)|add (twice|double) that much|that much mana in any combination|If you would add mana[^.]*add twice|adds? an additional \{|produces? (twice|three times) as much|adds? (an additional )?one mana of any type that land produced/i;
const REANIMA_RX = /(return|put) (target|up to \w+ target|a|another target) (\w+ )?creature cards? (with [^.]* )?from (a|your|any|target player's|an opponent's) graveyard (on)?to the battlefield|put (target|a) creature card from a graveyard onto the battlefield|Enchant creature card in a graveyard|creature cards? (from|in) (their|your) graveyards?[^.]*onto the battlefield|creature cards in your graveyard\. [^.]*return the chosen cards to the battlefield|(return|put) (that card|it) (on)?to the battlefield[^.]*(experience|graveyard)|cast (a )?creature spells? from your graveyard/i;
const ENCHE_RX = /mills? (two|three|four|five|X|\w+) cards|discard (a|two|three|X) cards?|put the top \w+ cards of your library into your graveyard|\bDredge \d|\bEntomb\b|search your library for (a|up to \w+) (creature )?cards?[^.]*put (it|that card|them) into your graveyard/i;
const CEMIT_RX = /\bFlashback\b|\bEscape\b|\bDredge \d|\bUnearth\b|\bEmbalm\b|\bEternalize\b|\bDisturb\b|\bJump-start\b|\bRetrace\b|\bAftermath\b|(cast|play) [^.]*from your graveyard|return (target|up to \w+ target) [^.]*card from your graveyard to your hand/i;
const MILL_RX = /(target|each) (player|opponent)s? mills?|(target|each) (player|opponent)s? puts? the top [^.]* cards? of (their|his or her) library into (their|his or her) graveyard|If an opponent would mill|mills? (that many|twice that many|an additional)|exiles? the top [^.]* cards? of (their|each opponent's) library/i;
const STAX_RX = /cost \{\d\} more|can't cast more than one spell|(players|opponents) can't (cast|activate|search|draw)|don't untap during (their|its controller's|each player's|your opponents')|Nonbasic lands are|(opponents control|Creatures|Artifacts|Nonbasic lands|lands) (your opponents control )?enter( the battlefield)? tapped|untap no more than|can't untap more than|No more than (one|two) creatures? can|each player sacrifices? a (land|permanent|creature) at the beginning/i;
const LD_RX = /(destroy|sacrifice|exile|return) (all|each|target|up to \w+ target|\w+ target) (nonbasic )?lands?\b(?! card| you control)|(destroy|sacrifices?) all (lands|permanents)|and lands\.|each player sacrifices (all|\w+) lands/i;
const ROUBO_RX = /gain control of (target|all|each|up to|it|that)|You control enchanted (creature|permanent|artifact)|(opponent's|that player's) library[^.]*(onto the battlefield under your control|exile[^.]*You may cast)|You may cast (that card|it|them|those cards) for as long as (it|they) remains? exiled|mana of any type can be spent to cast|exchange control of|(cast|play) [^.]*(cards?|spells?) (an opponent owns|your opponents own|you don't own|exiled with)|cast [^.]*from among [^.]*(opponent|their) |spend mana as though it were mana of any (type|color) to cast (those|that|them|it)/i;
const WHEEL_RX = /each player (discards (their|his or her) hand|shuffles (their|his or her) hand[^.]*into (their|his or her) library)[^.]*(,|\.)? (then )?(draws|each player draws)|Each player discards (their|his or her) hand,? then draws|each player draws (seven|that many|\w+) cards|Each player draws three cards/i;
const PUNE_RX = /Whenever an opponent draws a card|Whenever (a player|an opponent|a card) (draws|discards)[^.]*(deals?|loses?) |Whenever an opponent discards|Whenever a player draws a card, [^.]*damage|opponents? (can't|loses?)[^.]*for each card in (their|his or her) hand/i;
const FORT_RX = /can't attack you (or|unless)|creatures can't attack you|attack you[^.]*pays? \{|Prevent all combat damage that would be dealt (to you|this turn)|can't attack you or planeswalkers you control/i;
const HUG_RX = /each player (draws (a|an additional|two)|adds|may (draw|put a land))|each player's upkeep, that player (draws|adds)|Whenever a player taps a land for mana, that player adds|target (player|opponent) draws (a card|two cards)[^.]*\. (You|You also)/i;
const CAOS_RX = /at random|\broll (a|two|\w+) (d\d+|six-sided|dice|die)|\broll the planar die|flip (a|two|\w+) coins?|exchange control of|chaos ensues|Whenever you roll/i;
const PW_RX = /planeswalkers? you control|loyalty abilit|loyalty counters? on (each|target|a|another)|\bProliferate\b/i;
// combos conhecidos de 2 cartas (Commander Spellbook), por nome: dado, não frase do inglês
export const COMBOS: [string, string][] = [
  ["Thassa's Oracle", 'Demonic Consultation'], ["Thassa's Oracle", 'Tainted Pact'], ['Laboratory Maniac', 'Demonic Consultation'], ['Jace, Wielder of Mysteries', 'Demonic Consultation'],
  ['Isochron Scepter', 'Dramatic Reversal'], ['Exquisite Blood', 'Sanguine Bond'], ['Exquisite Blood', 'Vito, Thorn of the Dusk Rose'], ['Exquisite Blood', 'Marauding Blight-Priest'],
  ['Kiki-Jiki, Mirror Breaker', 'Zealous Conscripts'], ['Kiki-Jiki, Mirror Breaker', 'Pestermite'], ['Kiki-Jiki, Mirror Breaker', 'Deceiver Exarch'], ['Kiki-Jiki, Mirror Breaker', 'Felidar Guardian'],
  ['Splinter Twin', 'Pestermite'], ['Splinter Twin', 'Deceiver Exarch'], ['Saheeli Rai', 'Felidar Guardian'], ['Dualcaster Mage', 'Twinflame'], ['Dualcaster Mage', 'Heat Shimmer'],
  ['Heliod, Sun-Crowned', 'Walking Ballista'], ['Mikaeus, the Unhallowed', 'Triskelion'], ['Devoted Druid', 'Vizier of Remedies'], ['Basalt Monolith', 'Rings of Brighthearth'],
  ['Grim Monolith', 'Power Artifact'], ['Basalt Monolith', 'Power Artifact'], ['Niv-Mizzet, Parun', 'Curiosity'], ['Niv-Mizzet, the Firemind', 'Curiosity'], ['Niv-Mizzet, Visionary', 'Curiosity'],
  ['Deadeye Navigator', 'Peregrine Drake'], ['Deadeye Navigator', 'Palinchron'], ['Worldgorger Dragon', 'Animate Dead'], ['Bloodchief Ascension', 'Mindcrank'], ['Thopter Foundry', 'Sword of the Meek'],
  ['Painter\'s Servant', 'Grindstone'], ['Godo, Bandit Warlord', 'Helm of the Host'], ['Food Chain', 'Eternal Scourge'], ['Food Chain', 'Misthollow Griffin'], ['Sage of Hours', 'Ezuri, Claw of Progress'],
  ['Ashnod\'s Altar', 'Nim Deathmantle'], ['Gravecrawler', 'Phyrexian Altar'], ['Sanguine Bond', 'Vito, Thorn of the Dusk Rose'], ['Underworld Breach', 'Lion\'s Eye Diamond'], ['Kinnan, Bonder Prodigy', 'Basalt Monolith'],
  ['Walking Ballista', 'Mikaeus, the Unhallowed'], ['Hullbreaker Horror', 'Sol Ring'], ['Witherbloom Apprentice', 'Chain of Smog'], ['Professor Onyx', 'Chain of Smog'],
];
const combosDoDeck = (nomes: string[]) => { const t = new Set(nomes); return COMBOS.filter(([a, b]) => t.has(a) && t.has(b)); };
const ALTWIN_RX = /\byou win the game|each opponent loses the game|target (player|opponent) loses the game|that player loses the game/i;
// tutor repetível: habilidade ativada (antes do ':') que busca carta que não é terreno no grimório
const TOOLBOX_RX = /(^|\n)[^\n:]*:[^\n]*search your library for (a|an) (creature|artifact|enchantment|card|[A-Z][a-z]+ (creature )?card)(?! [^\n.]*\bland)/i;
const VENENO_RX = /\bInfect\b|\bToxic \d|poison counter/i;

export const planoPorK = (k: string) => PLANOS.find(p => p.k === k);

/** T29 (c): o plano pelo comandante. Plano com peloBanco: lê o banco de cada comandante que o banco conhece por inteiro e
 *  só manda para a regex (peloComandante) os comandantes sem dado. Plano sem peloBanco (combo, toolbox, tribo): como antes. */
export function pelosComandantes(pl: Plano, ctx: ContextoPlano, banco: (ComandanteBanco | null)[], comFalta: (ComandanteBanco | null)[] = []): boolean | string | null {
  const v = pelosComandantesSo(pl, ctx, banco);
  if (v || !pl.peloBanco) return v;
  // T76: o comandante com falta no banco foi pela regex; o que já está escrito dele soma (Unluckiest: "for each Aura you control")
  for (let i = 0; i < comFalta.length; i++) if (!banco[i] && comFalta[i]) { const x = pl.peloBanco(comFalta[i]!, ctx); if (x) return x; }
  return v;
}
function pelosComandantesSo(pl: Plano, ctx: ContextoPlano, banco: (ComandanteBanco | null)[]): boolean | string | null {
  if (!pl.peloBanco) return pl.peloComandante(ctx);
  for (const b of banco) if (b) { const v = pl.peloBanco(b, ctx); if (v) return v; }
  const semDado = ctx.A.cmds.filter((_c: Carta, i: number) => !banco[i]);
  if (!semDado.length && ctx.A.cmds.length) return null;
  if (semDado.length === ctx.A.cmds.length) return pl.peloComandante(ctx);
  const o = semDado.map((c: Carta) => c.o.split('\n//\n')[0]).join('\n');
  return pl.peloComandante({ ...ctx, A: { ...ctx.A, cmds: semDado }, o });
}

const escRx = (t: string) => t.replace(/[.*+?^$()|[\]\\/{}]/g, '\\$&');
const semAcento = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
/** T28: os planos que a ideia escrita nomeia, pelos sinônimos do catálogo (sem acento, plural com s, o sinônimo mais
 *  longo primeiro: "combate extra" não conta também como "combate"). "sem combo" / "não quero combo" não liga. */
export function planosDaIdeia(txt: string, tribo?: string | null): { k: string; valor: boolean | string; leu: string }[] {
  let t = ' ' + semAcento(txt || '').replace(/[^a-z0-9+\/ -]+/g, ' ') + ' ';
  const pares: [string, Plano][] = [];
  for (const p of PLANOS) for (const x of [p.k, p.n, ...p.sinonimos]) pares.push([semAcento(x), p]);
  if (tribo) { const pT = planoPorK('tribo')!; pares.push([semAcento(tribo), pT]); }
  pares.sort((a, b) => b[0].length - a[0].length);
  const achou = new Map<string, { k: string; valor: boolean | string; leu: string }>();
  for (const [x, p] of pares) {
    const rx = new RegExp('(^|[^a-z])(' + escRx(x) + ')(e?s)?(?![a-z])', 'g');
    t = t.replace(rx, (m0, a, _b, _c, pos: number) => {
      const antes = t.slice(Math.max(0, pos - 12), pos + a.length);
      if (!/\b(sem|nao|nada de|nunca)\s+(quero\s+|usar\s+|ter\s+)?$/.test(antes) && !achou.has(p.k)) {
        if (p.k !== 'tribo') achou.set(p.k, { k: p.k, valor: true, leu: m0.slice(a.length) });
        else if (tribo) achou.set(p.k, { k: p.k, valor: tribo, leu: m0.slice(a.length) });
      }
      return a + ' '.repeat(m0.length - a.length);   // apaga o trecho lido (o sinônimo menor não conta de novo)
    });
  }
  return PLANOS.filter(p => achou.has(p.k)).map(p => achou.get(p.k)!);
}

