// T27: catálogo dos planos (como o deck ganha). Cada plano declara de uma vez: nome, sinônimos, tag do EDHREC,
// como é detectado pelo comandante, o que quer (vai para o quadro "O plano de…"), faixas que muda e a frase do quadro.
// Parte 1: só os 4 planos que o planoDe já conhecia (goad, ataque, tribo, voltron), com o MESMO resultado de antes.
// Plano novo = uma entrada aqui (ver planejamento/planos.md), não um if espalhado.
import type { Analise } from './tipos';
import { marcasBanco } from './banco';
import { est } from './estado';

/** o que a detecção lê do deck */
export interface ContextoPlano {
  A: Analise;
  /** texto Oracle dos comandantes (só a 1ª face) */
  o: string;
  nome: string;
  /** cartas do deck que são aura/equipamento */
  nAnexo: number;
  /** planos já detectados antes deste (o voltron usa o ataque) */
  ativos: Set<string>;
}

export interface Faixa { lo: number; hi: number; why: string }

export interface Plano {
  k: string;
  n: string;
  sinonimos: string[];
  /** página de tema do EDHREC (só link e teste offline, decisão 003); tribo: depende da tribo */
  edh: string | null;
  /** 'plano' = como o deck ganha; 'tema' = de que peças é feito (planos.md); a tribo ainda está aqui até a parte 2 */
  tipo: 'plano' | 'tema';
  detecta(ctx: ContextoPlano): boolean | string | null;
  quer(nome: string, valor: boolean | string): string[];
  /** faixas de função que o plano troca (k da função → faixa) */
  faixas?: (nome: string) => Record<string, Faixa>;
  /** frase do quadro; o primeiro plano ativo com frase (na ordem de FRASE) é o que aparece */
  frase?: (nome: string) => string;
}

const ATAQUE_RX = /Whenever [^.\n]{0,60}\b(attacks|deals combat damage)|attacking creature/i;
const GOAD_RX = /\bgoad|attacks? each combat if able|can't block|Creatures your opponents control attack/i;
const VOLTRON_RX = /Aura|Equipment|attached|equipped|enchanted creature/i;

/** na ordem em que são detectados e em que o "quer" aparece no quadro */
export const PLANOS: Plano[] = [
  {
    k: 'goad', n: 'Goad / política', sinonimos: ['goad', 'política', 'politics'], edh: 'goad', tipo: 'plano',
    // T32: comandante do banco → marca goad; fora do banco (ou com falta) → regex de reserva no texto dele
    detecta: ({ A, o }) => A.cmds.length ? A.cmds.some(c => { const mk = est.semBanco ? null : marcasBanco(c.name); return mk ? mk.goad : GOAD_RX.test(c.o.split('\n//\n')[0]); }) : GOAD_RX.test(o),
    quer: () => ['cartas que forçam os oponentes a se atacarem (goad) e que protegem você do ataque (pillow fort)'],
    frase: nome => `${nome} vence fazendo os oponentes se atacarem enquanto você fica protegido`,
  },
  {
    k: 'ataque', n: 'Aggro', sinonimos: ['ataque', 'aggro', 'combate'], edh: 'aggro', tipo: 'plano',
    detecta: ({ o }) => ATAQUE_RX.test(o),
    quer: () => ['ímpeto (atacar no turno em que entra)'],
    frase: nome => `${nome} vence atacando`,
  },
  {
    k: 'tribo', n: 'Tribo', sinonimos: ['tribo', 'tribal'], edh: null, tipo: 'tema',
    detecta: ({ A, o }) => (A.tribe && new RegExp('\\b' + A.tribe[0].slice(0, 3), 'i').test(o) ? A.tribe[0] : null),
    quer: (_nome, tribo) => [`criaturas ${tribo} (o comandante conta com elas)`],
  },
  {
    k: 'voltron', n: 'Voltron', sinonimos: ['voltron', 'auras e equipamentos'], edh: 'voltron', tipo: 'plano',
    detecta: ({ A, o, nAnexo, ativos }) => VOLTRON_RX.test(o) || (A.cmdThemes.has('voltron') && nAnexo >= 10) || (ativos.has('ataque') && nAnexo >= 12),
    quer: () => ['auras e equipamentos baratos que dão evasão, força ou proteção', 'cartas que barateiam auras/equipamentos ou compram quando eles entram', 'proteção para o comandante'],
    faixas: nome => ({   // guias pedem 8–12 proteções
      protect: { lo: 7, hi: 14, why: `${nome} carrega o deck: uma remoção nele leva junto as auras e equipamentos. Deck de voltron costuma ter 8–12 proteções.` },
      removal: { lo: 5, hi: 10, why: 'Deck que vence atacando com o comandante usa um pouco menos de remoção e mais proteção; prefira as baratas e instantâneas.' },
    }),
    frase: nome => `${nome} vence atacando e carregando auras e equipamentos`,
  },
];

/** ordem de preferência da frase do quadro */
export const FRASE = ['goad', 'voltron', 'ataque'];

export const planoPorK = (k: string) => PLANOS.find(p => p.k === k);

/** acha o plano pelo nome que a pessoa escreveu (sinônimo, sem maiúscula) */
export function planoPorNome(txt: string) {
  const t = txt.trim().toLowerCase();
  return PLANOS.find(p => p.k === t || p.n.toLowerCase() === t || p.sinonimos.includes(t)) || null;
}
