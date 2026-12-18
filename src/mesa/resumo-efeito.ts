// src/mesa/resumo-efeito.ts — o que uma mágica ou habilidade na pilha faz, em português curto, lido do efeito do banco
// próprio (fx). Felipe 10/12 15:40: "tenho a prioridade mas não sei o que está acontecendo para decidir se respondo".
// Só os efeitos mais comuns do banco (ficha, compra, dano, destruir, exilar, anular...); o resto fica de fora e a tela
// mostra a carta (o zoom tem o texto inteiro).

/** quem lê o efeito: nomes do controlador e dos alvos já escolhidos */
export interface LeituraEfeito {
  /** nome de quem controla a mágica/habilidade */
  dono: string;
  /** nome da própria carta (o "este") */
  este: string;
  /** nomes do alvo k (já escolhido); vazio se não houver */
  alvo: (k: number) => string[];
  /** X pago, se houver */
  x?: number;
}

const TIPO: Record<string, [string, string]> = {
  Creature: ['criatura', 'criaturas'], Artifact: ['artefato', 'artefatos'], Enchantment: ['encantamento', 'encantamentos'],
  Land: ['terreno', 'terrenos'], Planeswalker: ['planeswalker', 'planeswalkers'], Instant: ['instantânea', 'instantâneas'],
  Sorcery: ['feitiço', 'feitiços'], Battle: ['batalha', 'batalhas'],
};
const KW: Record<string, string> = {
  voar: 'voar', alcance: 'alcance', pressa: 'ímpeto', atropelar: 'atropelar', vigilancia: 'vigilância', vinculoVida: 'vínculo com a vida',
  toqueMortifero: 'toque mortífero', golpeDuplo: 'golpe duplo', primeiroAtaque: 'iniciativa', ameaca: 'ameaçar', antimagia: 'resistência a magia',
  manto: 'manto', indestrutivel: 'indestrutível', defensor: 'defensor', lampejo: 'lampejo', protecao: 'proteção', resguardo: 'resguardo',
};
const DURA: Record<string, string> = { fimDoTurno: ' até o fim do turno', proximoTurnoSeu: ' até o próximo turno de quem conjurou', enquantoNoCampo: ' enquanto estiver no campo' };
const PARA: Record<string, string> = { mao: 'à mão', campo: 'ao campo', cemiterio: 'ao cemitério', exilio: 'ao exílio', grimorio: 'ao grimório', comando: 'à zona de comando' };

const lista = (xs: string[]) => xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + ' e ' + xs[xs.length - 1];

function quantidade(q: any, L: LeituraEfeito): string {
  if (q == null) return '1';
  if (typeof q === 'number') return String(q);
  if (q.ate != null) return 'até ' + quantidade(q.ate, L);
  if (q === 'x' || q.x || (q.conta && q.conta.de === 'x')) return L.x != null ? String(L.x) : 'X';
  return '';   // quantidade que depende do jogo (conta): a frase fica sem número ("cria fichas", "põe marcadores")
}
const plural = (q: string, um: string, varios: string) => q === '1' ? um : varios;
/** "2 cartas", "1 carta", ou só "cartas" quando o número depende do jogo */
const qtdN = (q: string, um: string, varios: string) => q ? `${q} ${plural(q, um, varios)}` : varios;
/** "em" + artigo vira "no/na/nos/nas" ("em o alvo" → "no alvo") */
const em = (alvo: string) => alvo.replace(/^o /, 'no ').replace(/^a /, 'na ').replace(/^os /, 'nos ').replace(/^as /, 'nas ').replace(/^todos os /, 'em todos os ').replace(/^(?!no |na |nos |nas |em )/, 'em ');
const artigo = (nome: string) => /(a|ão|ade|agem)$/.test(nome.split(' ')[0]) ? 'uma' : 'um';

function filtro(f: any, qtd = 'varios'): string {
  if (!f) return qtd === '1' ? 'carta' : 'cartas';
  const tipos: string[] = Array.isArray(f.tipo) ? f.tipo : f.tipo ? [f.tipo] : [];
  const nomes = tipos.map(t => TIPO[t] ? TIPO[t][qtd === '1' ? 0 : 1] : null).filter(Boolean) as string[];
  const base = nomes.length ? nomes.join(' ou ') : (f.naoTerreno ? (qtd === '1' ? 'permanente que não é terreno' : 'permanentes que não são terreno') : (qtd === '1' ? 'permanente' : 'permanentes'));
  const basico = f.super && f.super.includes && f.super.includes('Basic') ? (qtd === '1' ? ' básico' : ' básicos') : '';
  const dono = f.ctrl === 'voce' ? ' seus' : f.ctrl === 'oponente' ? ' dos oponentes' : '';
  return base + basico + dono;
}

function quem(q: any, L: LeituraEfeito): string {
  if (q == null || q === 'voce' || q === 'controlador') return L.dono;
  if (q === 'cadaOponente') return 'cada oponente';
  if (q === 'cadaJogador') return 'cada jogador';
  if (typeof q === 'object' && q.alvo != null) return lista(L.alvo(q.alvo)) || 'o jogador alvo';
  if (q === 'alvoJogador') return lista(L.alvo(0)) || 'o jogador alvo';
  return L.dono;
}

function emQue(em: any, L: LeituraEfeito, um = true): string {
  if (em == null || em === 'este') return L.este;
  if (typeof em === 'object' && em.alvo != null) return lista(L.alvo(em.alvo)) || (um ? 'o alvo' : 'os alvos');
  if (typeof em === 'object' && em.todos) return 'todos os ' + filtro(em.todos);
  return um ? 'o alvo' : 'os alvos';
}

/** uma frase por efeito; null quando o efeito é só arrumação (embaralhar, a mágica indo para o exílio) ou não está na lista */
function frase(x: any, L: LeituraEfeito): string | null {
  const q = quantidade(x.qtd, L);
  switch (x.op) {
    case 'anular': return 'anula ' + emQue(x.em, L);
    case 'destruir': return 'destrói ' + emQue(x.em, L);
    case 'exilar': return 'exila ' + emQue(x.em, L);
    case 'dano': return `causa ${q || 'X'} de dano a ${emQue(x.em, L)}`.replace(/ a o /, ' ao ').replace(/ a os /, ' aos ');
    case 'comprar': return `${quem(x.quem, L)} compra ${qtdN(q, 'carta', 'cartas')}`;
    case 'descartar': return `${quem(x.quem, L)} descarta ${qtdN(q, 'carta', 'cartas')}`;
    case 'ganharVida': return `${quem(x.quem, L)} ganha ${q ? q + ' de vida' : 'vida'}`;
    case 'perderVida': return `${quem(x.quem, L)} perde ${q ? q + ' de vida' : 'vida'}`;
    case 'ficha': { const t = x.token || {}; const nome = t.nome || (t.pt ? `${t.pt[0]}/${t.pt[1]}${t.sub && t.sub.length ? ' de ' + t.sub.join(' ') : ''}` : ''); return `cria ${qtdN(q, 'ficha', 'fichas')}${nome ? ' ' + nome : ''}`; }
    case 'marcador': return `põe ${qtdN(q, 'marcador', 'marcadores')} ${x.tipoMarc || ''} ${em(emQue(x.em, L))}`.replace(/\s+/g, ' ');
    case 'modificar': {
      const pr = x.p != null || x.r != null ? `${x.p >= 0 ? '+' : ''}${x.p || 0}/${x.r >= 0 ? '+' : ''}${x.r || 0}` : '';
      const kws = (x.kw || []).map((k: any) => KW[k.k] || k.k);
      const ganha = [pr, ...kws].filter(Boolean); if (!ganha.length) return null;
      return `${emQue(x.em, L)} ganha ${lista(ganha)}${DURA[x.dura] || ''}`;
    }
    case 'mover': {
      if (x.em === 'este' && x.de === 'pilha') return null;   // a própria mágica se exilando ao resolver
      const para = PARA[x.para]; if (!para) return null;
      return `${x.para === 'mao' ? 'devolve' : 'manda'} ${emQue(x.em, L)} ${para}`;
    }
    case 'buscar': return `busca ${q ? q + ' ' : ''}${filtro(x.f, q || 'varios')} no grimório${x.para === 'campo' ? ' e põe no campo' : x.para === 'mao' ? ' e põe na mão' : ''}`;
    case 'sacrificar': { const f = filtro(x.f, q || 'varios'); return `${quem(x.quem, L)} sacrifica ${q === '1' ? artigo(f) + ' ' : q ? q + ' ' : ''}${f}`; }
    case 'moer': return `${quem(x.quem, L)} põe ${qtdN(q, 'carta', 'cartas')} do topo no cemitério`;
    case 'videncia': return `vidência ${q || 'X'}`;
    case 'cavar': return `olha ${x.olha || q} do topo do grimório`;
    case 'desvirar': return 'desvira ' + emQue(x.em, L);
    case 'virar': return 'vira ' + emQue(x.em, L);
    case 'ganharControle': return `toma o controle de ${emQue(x.em, L)}${DURA[x.dura] || ''}`;
    case 'copiarMagica': return 'copia ' + emQue(x.em, L);
    case 'lutar': return `${emQue(x.em, L)} luta com ${emQue(x.com, L)}`;
    case 'proliferar': return 'prolifera';
    case 'dobrarMarcadores': return 'dobra os marcadores ' + (x.em ? 'de ' + emQue(x.em, L) : 'do jogador');
    case 'faseExtra': return 'um combate a mais';
    case 'turnoExtra': return `${quem(x.quem, L)} joga um turno a mais`;
    case 'aventurar': return 'aventura-se na masmorra';
    case 'tomarIniciativa': return 'toma a iniciativa';
    case 'virarMonarca': return `${quem(x.quem, L)} vira o monarca`;
    case 'incitar': return 'incita ' + emQue(x.em, L);
    case 'fasear': return 'tira de fase ' + emQue(x.em, L);
    case 'ganharJogo': return `${quem(x.quem, L)} ganha o jogo`;
    case 'mana': return 'gera mana';
    case 'gatilhoAtrasado': { const dentro = resumirEfeito(x.quando && x.quando.fx, L); return dentro ? (x.quando.passo === 'final' ? 'no fim do turno, ' : 'depois, ') + dentro : null; }
    case 'repetirCada': { const dentro = resumirEfeito(x.fx, { ...L, dono: 'cada um' }); return dentro ? `para ${x.cada === 'cadaOponente' ? 'cada oponente' : 'cada um'}: ${dentro}` : null; }
    default: return null;
  }
}

/** frase curta do que o efeito faz; modos = os modos escolhidos (mágica modal), em ordem */
export function resumirEfeito(fx: any[] | null | undefined, L: LeituraEfeito, modos?: number[] | null): string | null {
  if (!fx || !fx.length) return null;
  const partes: string[] = [];
  for (const x of fx) {
    if (x && x.op === 'modal') {
      const escolhidos = (modos && modos.length ? modos : []).map(k => x.modos && x.modos[k]).filter(Boolean);
      if (!escolhidos.length) { partes.push('escolhe um modo'); continue; }
      for (const m of escolhidos) { const r = resumirEfeito(m, L); if (r) partes.push(r); }
      continue;
    }
    // Dispatch (10/12): "exila" só com metalcraft; o resumo avisa quando depende de condição ou é opcional
    const f = x && frase(x, L); if (f) partes.push(f + (x.se ? ' (se a condição da carta valer)' : x.talvez ? ' (se quiser)' : ''));
  }
  return partes.length ? partes.join('; ') : null;
}

/** permanente sem efeito ao resolver: só entra no campo */
export function resumirPermanente(d: any): string | null {
  const tipos: string[] = d && d.tipos || [];
  if (!tipos.length || tipos.every(t => t === 'Instant' || t === 'Sorcery')) return null;
  const t = tipos.map(x => TIPO[x] ? TIPO[x][0] : null).filter(Boolean).join(' e ');
  return `entra no campo${t ? ' (' + t + (d.pt ? ' ' + d.pt[0] + '/' + d.pt[1] : '') + ')' : ''}`;
}
