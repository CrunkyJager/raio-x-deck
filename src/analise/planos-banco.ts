// T29 (c): o plano pelo comandante lido do banco próprio (banco/cartas/*.json), não do texto em inglês.
// Cada plano do catálogo (planos.ts) declara `peloBanco(b)`: o que ele procura na estrutura do comandante
// (gatilhos, efeitos, estáticas, filtros e as marcas da T32). Estas são as leituras que os planos usam.
// Comandante fora do banco, ou com `falta` (frase que o banco ainda não sabe), cai na regex de reserva (`peloComandante`).
import { bancoProprio } from '../dados/cartas';
import { perfilBanco, type Perfil } from './banco';
import type { Carta as CartaB } from '../tipos/carta';

type Obj = Record<string, any>;

/** o que o plano lê de um comandante do banco */
export interface ComandanteBanco {
  carta: CartaB & Obj;
  perfil: Perfil;
  /** todos os objetos da carta (fora faces de trás, `nao`, `rev`, `falta`) */
  objs: Obj[];
  /** os mesmos, sem o que está dentro de uma ficha criada (a ficha do Urza conta artefatos, não o Urza) */
  objsSemFicha: Obj[];
}

const PULA = new Set(['rev', 'falta', 'nao', 'faces', 'custo', 'n', 'id', 'oracleHash']);
function junta(o: unknown, saida: Obj[], semFicha: boolean): void {
  if (Array.isArray(o)) { for (const x of o) junta(x, saida, semFicha); return; }
  if (!o || typeof o !== 'object') return;
  saida.push(o as Obj);
  for (const [k, v] of Object.entries(o)) if (!PULA.has(k) && !(semFicha && k === 'token')) junta(v, saida, semFicha);
}
/** custo de habilidade ativada (sacrificar, virar…) entra à parte: o `junta` pula `custo` para não ler o custo de mana */
const custos = (c: Obj): Obj[] => (c.atv || []).map((a: Obj) => a.custo).filter(Boolean);

const CACHE = new Map<string, ComandanteBanco | null>();
/** o comandante como o banco o conhece por inteiro; null = fora do banco ou com falta (vale a regex de reserva) */
/** comFalta (T76): devolve também o comandante com frase em `falta`: o que está escrito vale (The Unluckiest Planeswalker
 *  conta Auras), mas só como acréscimo à regex de reserva, nunca no lugar dela */
export function comandanteBanco(nome: string, comFalta = false): ComandanteBanco | null {
  const chave = comFalta ? '\u0000' + nome : nome;
  if (CACHE.has(chave)) return CACHE.get(chave)!;
  const B = bancoProprio(), carta = (B[nome] || B[nome.split(' // ')[0]]) as (CartaB & Obj) | undefined;
  const perfil = carta ? perfilBanco(carta.n) : null;
  let res: ComandanteBanco | null = null;
  if (carta && perfil && (comFalta || !perfil.falta)) {
    const objs: Obj[] = [], objsSemFicha: Obj[] = [];
    junta(carta, objs, false); junta(carta, objsSemFicha, true);
    res = { carta, perfil, objs, objsSemFicha };
  }
  CACHE.set(chave, res);
  return res;
}

// ——— leituras ———
/** gatilhos (ev + fx), inclusive os que a carta dá a outras (habil) */
export const gatilhos = (b: ComandanteBanco) => b.objs.filter(o => typeof o.ev === 'string' && Array.isArray(o.fx));
/** efeitos (op), em qualquer lugar: mágica, gatilho, ativada, modal */
export const efeitos = (b: ComandanteBanco, semFicha = false) => (semFicha ? b.objsSemFicha : b.objs).filter(o => typeof o.op === 'string');
/** estáticas (modo) */
export const estaticas = (b: ComandanteBanco) => b.objs.filter(o => typeof o.modo === 'string');
/** filtros de carta/permanente: têm tipo, subtipo, dono, controlador ou zona e não são efeito nem gatilho */
export const filtros = (b: ComandanteBanco, semFicha = false) => (semFicha ? b.objsSemFicha : b.objs)
  .filter(o => !o.op && !o.ev && !o.modo && (Array.isArray(o.tipo) || Array.isArray(o.sub) || Array.isArray(o.tipoTodos) || 'ctrl' in o || 'dono' in o || 'zona' in o));
export const temOp = (b: ComandanteBanco, ...ops: string[]) => efeitos(b).some(e => ops.includes(e.op));
export const temKw = (b: ComandanteBanco, ...kws: string[]) => b.objs.some(o => typeof o.k === 'string' && kws.includes(o.k));
export const custoSacrifica = (b: ComandanteBanco) => custos(b.carta).filter(c => c.sacrificar).map(c => c.sacrificar.f || {});
/** o gatilho é só da própria carta ("Whenever ~ attacks"), não do time */
export const soEste = (g: Obj) => !!g.quem && typeof g.quem === 'object' && g.quem.este === true;
/** T76: subtipo que só existe num tipo já diz o tipo (Aura/Curse → encantamento; Equipment/Treasure → artefato): The Unluckiest Planeswalker conta "Auras que você controla" */
const SUB_ENCANT = new Set(['Aura', 'Curse', 'Saga', 'Class', 'Shrine', 'Cartouche', 'Rune', 'Room', 'Case', 'Background', 'Shard']);
// subtipo de ficha (Food, Treasure, Clue…) fica de fora: o Sam faz Comida e não é plano de artefatos (Frodo)
const SUB_ARTEF = new Set(['Equipment', 'Vehicle', 'Fortification', 'Attraction', 'Contraption']);
export const tiposDoSub = (subs: unknown): string[] => Array.isArray(subs) && subs.length > 0 ? [...new Set(subs.map(x => SUB_ENCANT.has(x) ? 'Enchantment' : SUB_ARTEF.has(x) ? 'Artifact' : '').filter(Boolean))] : [];
const tipos = (f: Obj | undefined): string[] => f && typeof f === 'object' ? [...(f.tipo || []), ...(f.tipoTodos || []), ...tiposDoSub(f.sub)] : [];
export const ehTipo = (f: Obj | undefined, ...t: string[]) => tipos(f).some(x => t.includes(x));
/** filtro do que é seu (você controla ou é dono) */
export const ehSeu = (f: Obj | undefined) => !!f && typeof f === 'object' && (f.ctrl === 'voce' || f.dono === 'voce');
/** os efeitos de um gatilho (inclusive os modais e repetidos dentro dele) */
export function fxDe(g: Obj): Obj[] { const saida: Obj[] = []; junta(g.fx, saida, true); return saida.filter(o => typeof o.op === 'string'); }
export const EVS_COMBATE = new Set(['ataca', 'atacantesDeclarados', 'atacaJogador', 'disparaAtacando', 'naoBloqueada']);
/** gatilho de combate: atacar, ou causar dano de combate */
export const ehCombate = (g: Obj) => !(g.aOponente || g.jog === 'oponente' || (g.ev === 'atacaJogador' && !g.quem)) && (EVS_COMBATE.has(g.ev) || ((g.ev === 'dano' || g.ev === 'danoUmaVez') && g.combate === true));
/** o oponente perde vida / leva dano (cada oponente, todo oponente) */
export const feriOponentes = (e: Obj) => (e.op === 'dano' || e.op === 'perderVida') && (e.quem === 'cadaOponente' || e.quem === 'oponente');
/** T30 parte 2: a carta drena o oponente fora do combate? 'repete' = gatilho ou habilidade que volta (Blood Artist, Impact
 *  Tremors, Underworld Dreams); 'uma' = só uma vez (mágica, ou ao entrar ela mesma); null = não drena. Alvo jogador conta
 *  (Blood Artist mira o oponente); dano de combate é do plano de ataque */
const QUEM_DRENA = new Set(['cadaOponente', 'oponente', 'alvoJogador', 'cadaOutroOponente', 'cadaJogador']);
const fere = (e: Obj) => (e.op === 'dano' || e.op === 'perderVida') && QUEM_DRENA.has(e.quem);
const castigaOponente = (g: Obj) => (g.jog === 'oponente' || g.jog === 'cadaOponente' || g.aOponente) && fxDe(g).some(e => (e.op === 'dano' || e.op === 'perderVida') && e.quem === 'doEvento');
export function drenoDe(b: ComandanteBanco): 'repete' | 'uma' | null {
  const gats = gatilhos(b).filter(g => !ehCombate(g));
  if (gats.some(g => !(g.ev === 'entra' && soEste(g)) && (fxDe(g).some(fere) || castigaOponente(g)))) return 'repete';
  if ((b.carta.atv || []).some((a: Obj) => fxDe(a).some(fere))) return 'repete';
  if (gats.some(g => fxDe(g).some(fere)) || efeitos(b).some(fere)) return 'uma';
  return null;
}
/** T30 parte 2: motor de compra do tema: gatilho que compra quando algo do tema acontece (Skullclamp: a criatura equipada
 *  morre, com ficha é compra todo turno; Kindred Discovery: o tipo escolhido entra ou ataca). `quem` diz o que dispara */
export const compraQuando = (b: ComandanteBanco, quem: (g: Obj) => boolean) => gatilhos(b).some(g => quem(g) && fxDe(g).some(e => e.op === 'comprar' && (e.quem === 'voce' || e.quem == null)));
/** um filtro de criatura poderosa (poder 4+) */
export const poderAlto = (f: Obj) => !!f.poder && typeof f.poder === 'object' && typeof f.poder.min === 'number' && f.poder.min >= 4;
/** conta "quantos você controla" de criaturas/fichas/um tipo de criatura: escala com a mesa larga */
export const contaMesa = (b: ComandanteBanco) => b.objsSemFicha.some(o => o.o === 'quantos' && o.de && typeof o.de === 'object' && o.de.f
  && o.de.f.ctrl === 'voce' && (o.de.f.zona === 'campo' || !o.de.f.zona) && !o.de.f.atacando && !o.de.f.comEquipamento && (ehTipo(o.de.f, 'Creature') || ((o.de.f.sub || []).length && !tiposDoSub(o.de.f.sub).length) || o.de.f.ficha));   // T76: contar Auras não é ir largo
/** filtros sem os de "pode jogar do cemitério" (Muldrotha joga todo tipo de permanente do cemitério: é plano de cemitério, não de tipo) */
export const filtrosForaDoCemit = (b: ComandanteBanco) => { const jogaCemit = new Set(estaticas(b).filter(e => e.modo === 'podeJogar' && e.de === 'cemiterio').map(e => e.afeta)); return filtros(b).filter(f => !jogaCemit.has(f)); };
/** a carta/permanente é de um oponente (cemitério, grimório ou mesa dele) */
export const ehDoOponente = (f: Obj | undefined) => !!f && typeof f === 'object' && (f.dono === 'oponente' || f.ctrl === 'oponente');
