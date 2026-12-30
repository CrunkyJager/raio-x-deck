// src/motor/tipos.ts — tipos do estado do motor. T43 (b): tipagem gradual; os campos dinâmicos ficam abertos
// até a T17 parte 2 (já em TS) e o carregador do banco (passo e) fecharem o formato.
import type { Ouvinte } from './ouvinte';
export type ZonaJog = 'grimorio' | 'mao' | 'cemiterio' | 'exilio' | 'comando' | 'foraDoJogo';   // foraDoJogo: cartas suas de fora do jogo (400.11; wish)
export type Zona = ZonaJog | 'campo' | 'pilha' | 'fora' | 'faseado';   // 'fora': ficha ou cópia que deixou de existir; 'faseado': 702.26

/** objeto do jogo (carta, ficha, cópia na pilha, habilidade na pilha) */
export interface Obj {
  id: number; n: string; dono: number; ctrl: number; zona: Zona; ts: number;
  virada: boolean; dano: number; marc: Record<string, number>; doente: boolean; cmd: boolean;
  [campo: string]: any;
}
export type Mana = Record<string, number>;   // reserva ou pacote de mana: W U B R G C → quantidade (CR 106.4)
export interface Jogador {
  nome: string; vida: number; saiu?: string | boolean;   // o motivo (M.sair) ou true
  zonas: Record<ZonaJog, number[]>;
  reserva: Mana;
  espera?: boolean;     // humano na Mesa (Felipe 10/12): a prioridade não passa sozinha nos momentos de resposta (M.esperaHumano)
  pagaAMao?: boolean;   // humano na Mesa: escolhe as fontes de mana ao conjurar/ativar (pilha/pagar.ts pagarAMao); a IA usa o plano
  [campo: string]: any;
}
/** pergunta pendente: o núcleo nunca decide, quem responde é o agente */
export interface Pergunta { j: number; tipo: string; ops: any[]; ctx?: any; [campo: string]: any }
export interface Estado {
  jogs: Jogador[]; objs: Record<number, Obj>; campo: number[]; pilha: number[];
  prox: number; ts: number;
  turno: { n: number; ativo: number; primeiro: number; passo: string; [campo: string]: any };
  perg: Pergunta | null; fim: any; proc?: any; pend: Pendente[]; atras?: Atrasado[];
  efTemp?: EfTemp[]; emblemas?: number[]; volta?: Volta[];
  [campo: string]: any;
}
// combate (combate.ts): o que foi atacado, quem ataca e a etapa de dano. turno.combate segue any (por ora só os parâmetros)
export type Atacado = { jog: number; o?: undefined } | { o: number; jog?: undefined };   // jogador ou planeswalker/batalha (506.2)
export type Ref = { id: number; ts: number };          // objeto naquele momento: mudou de zona, o ts muda (400.7)
// e.ctrlEf: efeito de controle (613.1b), o mais novo vale; fim 'turno', 'nunca' ou "enquanto você controlar" a fonte
export type CtrlEf = Ref & { j: number; fim?: 'turno' | 'nunca' | (Ref & { j: number }) | { fimDe: number; n: number } };
export interface Atacante extends Ref { alvo: Atacado; def: number; bloq: Ref[]; bloqueado: boolean; [campo: string]: any }
export interface Combate {
  atk: Atacante[]; etapa: number; duas: boolean; deu1: Record<number, boolean>;
  limBloq?: Record<number, number>; semDano?: Record<number, number>; [campo: string]: any;
}
export type Golpe = { fonte: Obj; alvo: Atacado; q: number; exc?: boolean };   // exc: levou dano excedente (120.10)
export type CustoMana = { g: number; p: string[] };   // genérico + símbolos ({W}, {2/U}…), como M.planoMana lê
export type Agente = (e: Estado, p: Pergunta) => number;
// M.novoJogo: os decks (comandante na zona de comando, CR 903.6) e a configuração da partida
export interface Deck { nome?: string; comandante?: string[]; cartas: string[]; foraDoJogo?: string[] }
export interface CfgJogo { semente?: number; maxTurnos?: number; log?: boolean }

// T62 pedaço 8: os formatos do banco (banco/esquema.json), por enquanto largos ([campo: string]: any): dão nome ao
// parâmetro sem obrigar a provar cada campo opcional. Fechar depois com src/tipos/carta.ts. Ctx e Quantidade seguem abertos.
type Aberto = { [campo: string]: any };
export type Dado = Aberto;                    // a carta ou face: n, tipos, sub, super, fx, alvos, atv, gat, est, subst, faces…
export type Filtro = Aberto;                  // $defs/filtro (todos os campos se somam)
export type Efeito = Aberto;                  // $defs/fx: op, em, qtd, se, talvez… (o motor também passa só { em })
export type Custo = Aberto;                   // $defs/custoAtv: custo de habilidade, adicional, "a menos que pague"
export type Alvo = Aberto;                    // $defs/alvo: f (filtro ou 'jogador', 'qualquerAlvo'…), min, max
export type Estatica = Aberto;                // $defs/est: modo, afeta, se…
export type Ativada = Aberto;                 // $defs/atv: custo, fx, alvos, vel, zona…
export type Subst = Aberto;                   // $defs/subst: ev, quem, muda, emVez…
export type Gatilho = Aberto;                 // $defs/gat: ev, quem, jog, se, fx…
export type PalavraChave = Aberto;            // $defs/kw: k, de, custo, n… (M.kwDe devolve a lista)
export type Cond = Aberto;                    // $defs/se: a condição de um efeito, gatilho ou estática
export type Contagem = Aberto;                // $defs/conta: o que contar (de, o, f, junta…), lida em contagem.ts
export type Ficha = Aberto;                   // molde de ficha (nome, tipos, sub, pt, kw, copiaDe…), M.fichaDe completa
export type Evento = Aberto;                  // o evento de M.evento / ctx.ev: ev, id, ts, jog, de, para…
export type EfTemp = Aberto;                  // e.efTemp: estáticas/substituições/gatilhos com prazo (ctrl, est, subst, ids, fim)
export type AlvoEscolhido = { o?: number; jog?: number; ts?: number; [campo: string]: any };   // ctx.alvos[i][k]
export type Volta = { id: number; ts: number; ids: Ref[] };   // e.volta: exilados "até esta sair" (610.3), voltam quando id/ts sai
export type Pendente = Aberto;                // e.pend: gatilho que disparou e espera a pilha (fonte, ts, ctrl, k, g, ev, lki, mem…)
export type Atrasado = Aberto;                // e.atras: gatilho atrasado (603.7): g, ctrl, fonte, n, t, lki, mem, feito
export type FonteGat = { id: number; ctrl: number; ts: number; [campo: string]: any };   // gatilhos.ts: a permanente, ou {id, ctrl, ts} do atrasado/emblema
export type TiposCriat = string[] | 'todos';    // tipos de criatura de um objeto (205.3m); metamorfo = 'todos' (702.73a)
export type Proc = Aberto;                    // e.proc: o procedimento em curso (tp, j, resp e os campos do passo)
export type Ctx = any;
export type Quantidade = any;
/** quem decide uma escolha no meio de um efeito: (jogador, tipo da pergunta, opções, contexto) → a opção escolhida.
 * Pode faltar (null): o efeito então não pergunta; quem chama ask!(…) supõe que há quem responda. */
export type Perguntar = ((j: number, tipo: string, ops: any[], ctx?: any) => any) | null | undefined;
/** o ask de um procedimento da pilha (rodarProc): sempre existe e marca com etapa() o fim de cada passo já respondido */
export type Responder = NonNullable<Perguntar> & { etapa(): void };
/** um passo de M.PROC (conjurar, ativar, atacar, bloquear, dano, gatilhos…): roda de novo do começo a cada resposta */
export type Procedimento = (e: Estado, P: Proc, ask: Responder) => any;
/** um efeito da tabela H (efeitos.ts e fx/*.ts): campos que aceita além da base, se a qtd e o efeito servem, e o que faz */
export interface Manipulador {
  campos?: string[]; qtd?: (q: Quantidade) => boolean; ok?: (f: Efeito) => boolean; talvezDentro?: boolean;   // talvezDentro: o próprio fx pergunta o "pode"
  fx(e: Estado, f: Efeito, ctx: Ctx, ask?: Perguntar): void;
}

// efeitos.ts: uma substituição no campo com a permanente que a tem (no efeitoTemporario, só id e controlador); a fonte do dano
export type FonteSubst = Pick<Obj, 'id' | 'ctrl'> & { temp?: { ids?: Ref[] | null } };   // temp: o efeitoTemporario que a deu (por lembrada)
export type SubstNoCampo = { F: FonteSubst; s: Subst };
export type FonteDano = { kw: PalavraChave[]; ctrl: number; o?: Obj };
// mana.ts
/** uma habilidade de mana que pode ser ativada: os pacotes que ela dá (dep: a parte restrita, lida com cada 'para') */
// uso: a 2ª, 3ª… vez da mesma fonte sem {T} (mana.ts varreFontes)
export type FonteMana = { id: number; k: number; pacotes?: Mana[]; sac: number; dep?: boolean; o?: Obj; a?: Ativada; uso?: string };
// hq: paga qualquer habilidade (Karn, Legacy Reforged)
// J.restrita: só paga a mágica que bate f (CR 106.6); h: também paga habilidade de quem bate f (Castle Garenbrig)
export type ManaRestrita = { m: Mana; f: Filtro; fica?: number; h?: boolean; soH?: boolean; hq?: boolean };   // soH: só habilidade (The Enigma Jewel)
export type ManaMarcada = { m: Mana; g: Aberto; fonte: number; fts: number; ctrl: number; n: string };   // J.marcada
export type Reducoes = { g: number; p: string[]; lim: { g: number, min: number }[]; pu?: string[] };   // pu: colorida ou {1} (Eluge)
export type PassoMana = { id: number; k: number; escolha: number; para: Obj | null };
export type PlanoMana = { passos: PassoMana[]; resto: Mana; vida: number };
/** pilha/custos.plano: o plano de mana com o que improvisar/convocar (improv) ou delve vira/exila e o custo que sobra */
export type PlanoPago = PlanoMana & { improv?: number[]; delve?: number[]; delveSac?: boolean; custo?: Custo };
export type OpcConj = Aberto;                 // uma opção de conjurar (pilha/opcoes): chute, alt, presente, sobrecarga, dobra, replicar…

/** o objeto M: cada módulo pendura as suas funções nele (T62: as mais chamadas já com tipo; o resto ainda aberto) */
/** M.avancar/M.responder: para o laço quando devolve true (a etapa mudou, chegou o passo pedido) */
export type Parar = (e: Estado) => boolean;
export interface Motor {
  // pilha/sacrificarX.ts
  sacrificarXAd(e: Estado, j: number, o: Obj, c: Custo, ask: Responder, fixo?: number): Custo;
  ehSacXAd(c: any): boolean;
  sacXAntesDosAlvos(e: Estado, j: number, o: Obj, d: any, c: Custo, ask: Responder, usados?: number[]): number | undefined;
  anunciarSacXAd(e: Estado, j: number, o: Obj, c: Custo, ask: Responder, teto: (mx: number) => number): number;
  custoComX(c: Custo, x: number): Custo;   // "Sacrifice X" / "Discard X cards" com o X anunciado (pilha/xAlvo.ts)
  sacDoCtx(e: Estado, ctx: Ctx, de?: string): any[];
  xSacrificio(e: Estado, j: number, ops: { v: number }[], id: number): number;
  // estado/base.ts
  usarCartas(db: Record<string, any> | null): void;   // o banco chega sem tipo (bancoProprio)
  nomeBase(n: string): string;
  carta(n: string): Dado;
  dadoBase(e: Estado, o: Obj): Dado;
  nomeDe(e: Estado, o: Obj, d?: Dado): string;   // estado/nome.ts
  nomeTrocado(e: Estado, o: Obj, nomeAgora: string): boolean;
  dadoFace(c: Dado, face: number | string | null | undefined): Dado;   // 'esq'/'dir': porta (709.5)
  dadoVirada(o: Obj): Dado;
  viradaBaixo(o: Obj | null | undefined): boolean;
  // estado/dados.ts
  dadoDe(e: Estado, o: Obj): Dado;
  lote<T>(fn: () => T): T;
  loteMemo<T>(chave: string, fn: () => T): T;
  ganharVida(e: Estado, j: number, q: number): any;
  perderVida(e: Estado, j: number, q: number, opc?: any): any;
  ehPortador(e: Estado, o: Obj): boolean;
  // estado/zonas.ts
  tempDe(e: Estado, modo: string): { s: any; t: any }[];
  porRegen(e: Estado, o: Obj): void;
  log(e: Estado, ...p: any[]): void;
  novoJogo(decks: Deck[], cfg?: CfgJogo, ouv?: Ouvinte): Estado;
  ouvir(e: Estado, ouv: Ouvinte | null): void;
  mover(e: Estado, id: number, zona: Zona, opc?: any): any;
  // estado/jogo.ts
  temTipo(e: Estado, o: Obj, t: string): boolean;
  poder(e: Estado, o: Obj): number;
  poderDeDano(e: Estado, o: Obj): number;
  poderTripular(e: Estado, o: Obj): number;
  poderNoCusto(e: Estado, o: Obj, vo: { tripular?: boolean, selar?: boolean }): number;
  sacManaOk(s: Custo['sacrificar']): boolean;
  pesoVir(e: Estado, x: Obj): number;
  viraPara(e: Estado, x: Obj, o: Obj): void;
  custoSoVirar(c: Custo): boolean;
  candSacMana(e: Estado, o: Obj, c: Custo): Obj[];
  reservaSac(e: Estado, o: Obj, c: Custo, usados: Set<number>): boolean;
  virMana(e: Estado, o: Obj, c: Custo): Obj[];
  pesoCustoMana(c: Custo): number;
  resistencia(e: Estado, o: Obj): number;
  vivos(e: Estado): number[];
  comprar(e: Estado, j: number, qtd?: number, opc?: any): any;
  estContOk(s: any): boolean;
  dragarDe(e: Estado, o: Obj): number;
  // estado/habilidades.ts
  kwDe(e: Estado, o: Obj): any[];
  atvDe(e: Estado, o: Obj): any[];
  gatDe(e: Estado, o: Obj, lote?: Obj[]): Gatilho[];
  // estado/filtros.ts
  filtroOk(f: Filtro): boolean;
  tipoFiltroOk(t: unknown): boolean;
  bate(e: Estado, o: Obj, f: Filtro, ctx?: Ctx): boolean;
  objetosQue(e: Estado, f: Filtro, ctx?: Ctx): Obj[];
  qtd(e: Estado, q0: Quantidade, ctx?: Ctx): number;
  condicao(e: Estado, se: any, ctx?: Ctx): boolean;
  // contagem.ts
  contar(e: Estado, c: any, ctx?: Ctx): number;
  // mana.ts
  fontesDeMana(e: Estado, j: number, opc?: any): any[];
  vmDe(custo: any): number;
  manaDoCusto(custo: Custo, x?: number): number;
  gatManaOk(g: Gatilho): boolean;
  daCor(o: Obj, a: Ativada, c: Custo): Custo;   // mana-plano.ts
  multiplicarMana(e: Estado, j: number, pac: Mana[], virado?: Obj): Mana[];   // mana-plano.ts (Nyxbloom Ancient)
  restritaPara(e: Estado, j: number, para: Obj | null): ManaRestrita[];
  estSeu(e: Estado, j: number, modo: string): boolean;
  escolherPorJogador(e: Estado, ask: Perguntar, f: Efeito, ctx: Ctx): number[];   // fx/porjogador.ts
  donoImplicito(filt: any, z: string): string | undefined;   // fx/porjogador.ts: no campo com ctrl não põe dono (110.2)
  escolherAtacado(e: Estado, j: number, ask: Perguntar, soDe?: number): Atacado | null;
  custoComImposto(e: Estado, o: Obj, base?: any): any;
  custoAtv(e: Estado, o: Obj, a: any): any;
  // pilha.ts e pilha/
  temKw(e: Estado, o: Obj, k: string): boolean;
  lkiDe(e: Estado, o: Obj): any;
  dobraAlvo(fx: Efeito[], i: number): boolean;
  lealExtraN(e: Estado, o: Obj): number;
  valorDobrar(e: Estado, j: number, o: Obj): number;
  podeAtivar(e: Estado, j: number, o: Obj, k: number): any;
  opcoesPrioridade(e: Estado, j: number, soAcao?: boolean): any[];
  esperaHumano(e: Estado, j: number): boolean;
  temJogada(ops: any[]): boolean;
  opsEspera(e: Estado, j: number, ops: any[]): any[];
  alvosPossiveis(e: Estado, a: Alvo, ctx: Ctx): AlvoEscolhido[];
  podeConjurar(e: Estado, j: number, o: Obj, face?: any, opts?: any): any;
  // efeitos.ts
  fxSuportado(fx: Efeito[], op?: any): boolean;
  executar(e: Estado, f: Efeito, ctx: Ctx, ask?: Perguntar): any;   // sem quem perguntar (null): o efeito não pergunta
  porMarcadores(e: Estado, o: Obj, t: string, q: number): any;
  criarFichas(e: Estado, j: number, tok: any, q: number, opc?: any): any;
  substDano(e: Estado, q: number, opc: any): any;
  // turno.ts
  avancar(e: Estado, parar?: Parar, soPassou?: boolean): any;
  responder(e: Estado, k: number, parar?: Parar): any;
  abe(e: Estado): any;
  // ajuste.ts: ajuste manual da mesa com a prioridade aberta de j (devolve o texto do registro)
  ajustar(e: Estado, j: number, aj: import('./ajuste').Ajuste): string;
  // gatilhos.ts
  gatOk(g: any): boolean;
  evento(e: Estado, ev: any, ...resto: any[]): any;
  // agentes.ts
  agenteBasico(): Agente;
  lerLista(texto: string): Deck;
  // ia/agente.ts (T21)
  agenteIA(semMC?: boolean, maxMC?: number, extra?: any): Agente;
  agenteDe(nome?: string): Agente;   // 'basico' | 'ia'   // lista Moxfield/Arena → Deck
  // pilha.ts (combate, gatilhos e turno penduram os seus)
  PROC: Record<string, Procedimento>;
  [nome: string]: any;
}
