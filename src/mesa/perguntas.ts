// src/mesa/perguntas.ts — T63 pedaço 3: o humano na Mesa ao vivo (saiu da novaSessao da arena.ts). Cada pergunta do
// motor vira a pergunta da tela (a mesma conversa do motor velho); as respostas já dadas (esc) são lidas de volta em
// ordem, e a primeira que falta para tudo com throw raioxPergunta (o Worker mostra e chama continua com a lista maior).
import { M } from '../motor/index';
import { indiceDe, nomeDoJogador, type Sessao } from './narrador';
import { SALA_TEXTO } from './salas';
import { resumirEfeito, resumirPermanente } from './resumo-efeito';
import { ehAjuste, aplicarAjuste, AJUSTOU } from './ajuste';
import { preverCombate } from './previa-combate';
const MARC_PT: Record<string, string> = { poison: 'veneno', veneno: 'veneno', energy: 'energia', experience: 'experiência', rad: 'radiação', ticket: 'bilhete', loyalty: 'lealdade', charge: 'carga', time: 'tempo', lore: 'saga', oil: 'óleo', shield: 'escudo', stun: 'atordoar' };

/** marcadores de um objeto ou jogador, como a pergunta de proliferar mostra (17/12): "+1/+1 ×3, veneno 1" */
export function marcadoresTexto(ms: Record<string, number>): string {
  return Object.entries(ms || {}).filter(([, n]) => n > 0).map(([t, n]) => /^[+-]\d+\/[+-]\d+$/.test(t) ? `${t} ×${n}` : `${MARC_PT[t] || t} ${n}`).join(', ');
}

const DE_ZONA: Record<string, string> = { grimorio: 'do topo do grimório', cemiterio: 'do cemitério', exilio: 'do exílio', comando: 'da zona de comando', mao: 'da mão' };
const TIPO_PT: Record<string, string> = { Creature: 'criatura', Artifact: 'artefato', Land: 'terreno', Enchantment: 'encantamento', Planeswalker: 'planeswalker', permanente: 'permanente' };
const VOTO_PT: Record<string, string> = { evidencia: 'Evidência (uma Pista)', suborno: 'Suborno (um Tesouro)', tempo: 'Tempo (quem lançou ganha um turno extra)', dinheiro: 'Dinheiro (quem lançou toma uma permanente de quem votou)', fama: 'Fama (quem lançou controla uma criatura sua neste turno)', fortuna: 'Fortuna (quem lançou compra uma carta e cria um Tesouro)' };
// Lim-Dûl's Vault (op trocarTopo): as três perguntas usam escolherCarta, cada uma com o seu título
const TOPO_PT: Record<string, string> = {
  trocarTopo: 'Ficar com estas cartas, ou pagar 1 de vida e trocar todas? (a carta clicada vai para o fundo do grimório)',
  trocarFundo: 'Qual vai para o fundo do grimório agora? (a primeira fica mais embaixo)',
  reordenarTopo: 'Ordem no topo: qual fica mais embaixo? (a última fica no topo)',
};
const TITULO: Record<string, string> = { voto: 'Votação: qual você escolhe?', vidaFir: 'Phyrexiano: mana ou 2 de vida?', alvo: 'Escolha o alvo', modo: 'Escolha o modo', x: 'Quanto vale X?', talvez: 'Quer usar?', dragar: 'Comprar ou dragar?', custo: 'Pague o custo',
  ordemGatilho: 'Estes gatilhos dispararam juntos, pelo mesmo evento (CR 603.3b). Escolha qual vai para a pilha primeiro: ele resolve por ÚLTIMO.', bloquear: 'Bloqueio: quem bloqueia quem?', ordemDano: 'Ordem do dano', videncia: 'Vidência',
  buscar: 'Busca no grimório', escolherCarta: 'Escolha a carta', destino: 'Para onde vai?', sacrificar: 'Escolha o que sacrificar', lenda: 'Regra da lenda: qual fica?',
  cmdZona: 'Seu comandante saiu do campo. Para onde ele vai?', cmdMao: 'Seu comandante iria para a mão ou o grimório. Para onde ele vai?', ordemSubst: 'Mais de uma substituição vale: qual se aplica?', comecaNoCampo: 'Mão inicial: começar o jogo com esta carta no campo?', aMenosQue: 'Como entra?', aMenosQuePagar: 'Pagar para impedir?', custoCombate: 'Custo de combate (Ghostly Prison e afins): pagar?', escolha: 'Escolha', fabricar: 'Fabricar', proliferar: 'Proliferar: escolha quem ganha +1 de cada marcador que já tem',
  masmorra: 'Aventurar: em qual masmorra entrar?', sala: 'Aventurar: para qual sala seguir?', evitarPerda: 'Perder vida ou pagar para não perder?',
  atacado: 'Ela entra atacando: quem ela ataca?', custoOu: 'Qual custo adicional você paga?', dividir: 'Dividir: quanto vai para este alvo?', presente: 'Presente: para qual oponente?',
  jogar: 'Pode conjurar uma destas agora', opcao: 'Como vai conjurar?', concessao: 'Qual criatura a concessão vai encantar?', encantar: 'O que a Aura vai encantar?', cavar: 'Escolha a carta' };

/** uma resposta do humano: n = posição na lista de respostas (esc), t = rodada, q = o quadro da pergunta (para a tela ir até ela), r = a resposta (valor da tela) */
interface Decisao { n: number; t: number; q: number; j: number; tipo: string; ops: { v: any; n: string }[]; alvos?: { v: any; n: string }[]; r: any }

/** humano: {esc: respostas já dadas, desde: 1º quadro dos passos a mostrar}; foto: a do narrador */
export function criarPerguntas(s: Sessao, hu: any, foto: (k: number) => void) {
  const { e, log, quadros, lacs, piDe } = s;
  const indice = (o: any) => indiceDe(s, o), nomeJ = (j: number) => nomeDoJogador(s, j);
  let esc: any[] = hu ? (hu.esc || []).slice() : [], usadas = 0, primeiroPasso = hu ? hu.desde || 0 : 0, fotoPendente = false;
  let planoAtk: any = null, planoPag: any = null;
  const registro: Decisao[] = [];
  function pede(tipo: string, info: any) {
    if (!fotoPendente) foto(s.daVez); fotoPendente = false;
    if (usadas < esc.length) {
      // T09: a decisão fica no registro (o que a tela perguntou, as opções e a resposta), para a análise da partida
      registro.push({ n: usadas, t: s.rodada, q: quadros.length - 1, j: s.daVez, tipo, ops: (info.ops || []).map((o: any) => ({ v: o.v, n: o.n })), ...(info.alvos ? { alvos: info.alvos.map((a: any) => ({ v: a.v, n: a.n })) } : {}), r: esc[usadas] });
      return esc[usadas++];
    }
    const q: any = { tipo, j: s.daVez, n: usadas, t: s.rodada, ...info, quadro: quadros[quadros.length - 1], nq: quadros.length, lacs, pl: pilhaVista(), da: e.turno.ativo };   // da = de quem é o turno (a pergunta pode vir no turno de outro)
    q.passos = quadros.slice(primeiroPasso, -1).map(Q => ({ Q, ev: log[Q.log - 1] || null }));
    q.log = log.slice(-40);
    fotoPendente = true;
    const er: any = new Error('pergunta'); er.raioxPergunta = q; throw er;
  }
  // Felipe 10/12: "fico com a prioridade sem saber o que está acontecendo": a pilha inteira vai na pergunta (o topo primeiro)
  function pilhaVista() {
    return e.pilha.slice().reverse().map((id: number) => {
      const o = e.objs[id]; if (!o) return null;
      const oculta = o.faceBaixo && !o.hab && !s.humanos.includes(o.ctrl);   // conjurada virada para baixo (708.4): só quem controla sabe o nome
      const alvos = ((o.pil && o.pil.alvos) || []).flat().map((a: any) => a.jog !== undefined ? nomeJ(a.jog) : a.o !== undefined && e.objs[a.o] ? `${e.objs[a.o].faceBaixo ? 'virada para baixo' : e.objs[a.o].n} (${nomeJ(e.objs[a.o].ctrl)})` : null).filter(Boolean);
      const fz = oculta ? null : resumoDaPilha(o);   // o que ela faz, em português (Felipe 10/12 15:40)
      // setas: de onde sai (a fonte no campo, se ainda estiver lá) e para onde vai (objeto ou jogador)
      const fo = o.hab && e.objs[o.hab.fonte] && e.objs[o.hab.fonte].zona === 'campo' ? o.hab.fonte : undefined;
      const ao = ((o.pil && o.pil.alvos) || []).flat().map((a: any) => a.jog !== undefined ? { j: a.jog } : a.o !== undefined ? { o: a.o, k: e.objs[a.o] ? e.objs[a.o].ctrl : undefined } : null).filter(Boolean);
      return { n: oculta ? 'Mágica virada para baixo' : o.n, k: o.ctrl, tp: o.hab ? (o.hab.gat ? 'gatilho' : 'habilidade') : 'magica', ...(oculta ? { oc: 1 } : {}), ...(alvos.length ? { al: alvos } : {}), ...(fz ? { fz } : {}), ...(fo !== undefined ? { fo } : {}), ...(ao.length ? { ao } : {}) };
    }).filter(Boolean);
  }
  function resumoDaPilha(o: any): string | null {
    try {
      const pil = o.pil || {}, ref = (a: any) => a && a.jog !== undefined ? nomeJ(a.jog) : a && a.o !== undefined && e.objs[a.o] ? e.objs[a.o].n : null;
      const alvoK = (k: number) => [].concat((pil.alvos || [])[k] || []).map(ref).filter(Boolean) as string[];
      const fonte = o.hab ? e.objs[o.hab.fonte] : o;
      const L = { dono: nomeJ(o.ctrl), este: fonte ? fonte.n : o.n, alvo: alvoK, x: pil.x };
      if (o.hab) return resumirEfeito(o.hab.fx, L);
      const d = M.dadoDe(e, o);
      return resumirEfeito(d.fx, L, pil.modos) || resumirPermanente(d);
    } catch { return null; }   // resumo é ajuda: nunca derruba a pergunta
  }
  const nomeOp = (o: any) => (o ? o.n : '?');
  function rotulo(p: any, op: any) {
    const ob = op.id !== undefined ? e.objs[op.id] : null;
    switch (op.a) {
      case 'alvo': return op.jog !== undefined ? nomeJ(op.jog) : `${nomeOp(e.objs[op.o])} (${nomeJ(e.objs[op.o].ctrl)})`;
      case 'pronto': return p.tipo === 'proliferar' ? 'Pronto (os escolhidos ganham +1)' : 'Pronto';
      case 'pilha': return op.id !== undefined ? `${nomeOp(ob)} → pilha ${op.v + 1}` : `${p.ctx && p.ctx.pega ? 'Ficar com' : 'Escolher'} a pilha ${op.v + 1}`;   // Liliana of the Veil, Fact or Fiction
      case 'sim': return 'Sim'; case 'nao': return 'Não';
      case 'modo': { const fx = p.ctx && p.ctx.modos ? p.ctx.modos[op.m] : null, oq = fx ? [...new Set((Array.isArray(fx) ? fx : fx.fx || [fx]).map((x: any) => x && x.op).filter(Boolean))].join(', ') : ''; return 'Modo ' + (op.m + 1) + (oq ? ' — ' + oq : ''); }
      case 'x': return 'X = ' + op.v;
      case 'nenhum': return p.ctx?.op === 'trocarTopo' ? 'Ficar com estas' : 'Nenhum';
      case 'comprar': return 'Comprar normalmente';
      case 'dragar': return `Dragar ${op.n}: moer ${op.n} e ${nomeOp(ob)} volta à mão`;
      case 'emVez': {                                                // Abundance (subst compra com opcoes)
        const fx = ((M.dadoDe(e, ob).subst || []).find((x: any) => x.opcoes)?.opcoes[op.k] || [])[0] || {}, al = (fx.ateAchar && fx.ateAchar.f) || {};
        return `${nomeOp(ob)}: no lugar de comprar, revelar até achar ${(al.tipo || []).includes('Land') ? 'um terreno' : (al.nao || []).includes('Land') ? 'uma carta que não é terreno' : 'a opção ' + (op.k + 1)}`; }
      case 'cor': return { W: 'Branco', U: 'Azul', B: 'Preto', R: 'Vermelho', G: 'Verde' }[op.v as string] || op.v;
      case 'tipo': return op.v;
      case 'modo': return op.v;
      case 'topo': return `${nomeOp(ob)}: fica no topo`; case 'fundo': return `${nomeOp(ob)}: vai para o fundo`;
      case 'gatilho': return 'Gatilho de ' + (ob ? ob.n : ((e.pend || [])[op.i] || {}).n || '?');   // sala de masmorra/iniciativa: sem objeto, o nome está no pendente
      case 'bloquear': return `Bloquear ${nomeOp(e.objs[op.atk])} com ${nomeOp(ob)}`;
      case 'desfazer': return 'Desfazer bloqueios';
      case 'fica': return `Manter esta ${nomeOp(ob)} (a outra vai para o cemitério)`;
      case 'comando': return 'Mandar de volta para a zona de comando (pode lançar de novo)';
      case 'irPara': return op.para === 'mao' ? 'Deixar ir para a mão' : 'Deixar ir para o grimório';
      case 'subst': return `${nomeOp(e.objs[op.fonte])}: ${({ grimorio: 'vai para o grimório', exilio: 'vai para o exílio', mao: 'vai para a mão' } as any)[op.para] || op.para}`;
      case 'ficar': { const z = p.ctx && e.objs[p.ctx.id] ? e.objs[p.ctx.id].zona : ''; return z === 'exilio' ? 'Deixar no exílio' : 'Deixar no cemitério'; }
      case 'marcadores': return `${op.q} marcadores nela`; case 'fichas': return `${op.q} Servos 1/1`;
      case 'pagar': if (p.tipo === 'custoCombate') { const c = p.ctx.custo; return `Pagar {${c.g}}${c.p.map((x: string) => '{' + x + '}').join('')} (${p.ctx.n} criatura${p.ctx.n > 1 ? 's' : ''})`; } return 'Pagar a vida';
      case 'naoPagar': return p.tipo === 'custoCombate' ? (p.ctx.tipo === 'atacar' ? 'Não pagar (essas não atacam)' : 'Não pagar (essas não bloqueiam)') : 'Não pagar (entra virado)'; case 'revelar': return 'Revelar ' + nomeOp(e.objs[op.rid]);
      case 'proliferar': {   // reporte W0LA (16/12): dizer o que cada um ganha (+1 de cada tipo de marcador que já tem, 701.34a)
        const ms: Record<string, number> = op.jog !== undefined ? { ...(e.jogs[op.jog].veneno ? { veneno: e.jogs[op.jog].veneno } : {}), ...(e.jogs[op.jog].marc || {}) } : (ob && ob.marc) || {};
        const dono = ob && ob.ctrl !== s.daVez ? ` (de ${nomeJ(ob.ctrl)})` : '', l = marcadoresTexto(ms);   // 17/12: "+1/+1 ×3", "veneno 1"
        return (op.jog !== undefined ? nomeJ(op.jog) : nomeOp(ob) + dono) + (l ? ` · ${l}` : '');
      }
      case 'todos': return 'Todas as criaturas → ' + (op.jog !== undefined ? nomeJ(op.jog) : nomeOp(e.objs[op.o]));
      case 'atacar': return `${nomeOp(ob)} → ${op.jog !== undefined ? nomeJ(op.jog) : nomeOp(e.objs[op.o])}`;
      case 'masmorra': { const s0 = M.MASMORRAS[op.nome]?.salas[0]?.n; return `Entrar em ${op.nome} (1ª sala, ${s0}: ${SALA_TEXTO[s0] || 'o efeito dela acontece'})`; }
      case 'sala': {   // o efeito e para onde a seta leva (reporte de 10/12: só aparecia o nome)
        const salas = M.MASMORRAS[p.ctx?.nome]?.salas, s = salas && salas[op.i];
        const seg = !s ? '' : s.vai.length ? ' · depois: ' + s.vai.map((k: number) => salas[k].n).join(' ou ') : ' · última sala: completa a masmorra';
        return `Ir para a sala ${op.n}: ${SALA_TEXTO[op.n] || 'o efeito dela acontece'}${seg}`;
      }
      case 'voto': return VOTO_PT[op.nome] || op.nome;
      case 'perder': return `Perder ${op.q} de vida`;
      case 'vidaFir': return op.v ? `Pagar ${op.v} de vida no phyrexiano (${op.v / 2} símbolo${op.v > 2 ? 's' : ''})` : 'Pagar o phyrexiano só com mana';   // 107.4f
      case 'virar': return `Virar ${nomeOp(ob)} (custo)`;
      case 'desvirar': return p.ctx && p.ctx.op === 'desvirarMax' ? `Desvirar ${nomeOp(ob)} (o Orb limita quantas)` : `Desvirar ${nomeOp(ob)} (custo)`;
      case 'descartar': case 'sacrificar': if (p.tipo === 'evitarPerda') return `${op.a === 'descartar' ? 'Descartar' : 'Sacrificar'} ${nomeOp(ob)} (e não perde vida)`; return `${op.a === 'descartar' ? 'Descartar' : 'Sacrificar'} ${nomeOp(ob)}`;
      case 'devolver': return `Devolver ${nomeOp(ob)} para a mão (custo)`;
      case 'custo': return p.ctx && p.ctx.o === 'exilar' ? `Exilar ${nomeOp(ob)} do cemitério` : nomeOp(ob);
      case 'atacado': return op.jog !== undefined ? nomeJ(op.jog) : `${nomeOp(e.objs[op.o])} (${nomeJ(e.objs[op.o].ctrl)})`;
      case 'jogador': return nomeJ(op.jog);
      case 'jogar': return `Conjurar ${nomeOp(ob)}${p.ctx && p.ctx.gratis ? ' de graça' : ''}`;
      case 'naoJogar': return 'Não conjurar (fica no exílio)';
      case 'mao': return `Pôr ${nomeOp(ob)} na mão`;
      case 'primeiro': return `${nomeOp(ob)} recebe o dano primeiro`;
      case 'dividir': return String(op.v);
      case 'opcao': {   // Felipe 10/12 (Ultra Magnus): "Conjurar normal" aparecia duas vezes, a convertida sem nome
        const v = op.v || {}, ob0 = p.ctx && p.ctx.id !== undefined ? e.objs[p.ctx.id] : null, d0 = ob0 ? M.carta(ob0.n) : null;
        const kwC = (k: string) => d0 && (d0.kw || []).find((x: any) => x.k === k), custoC = (c: any) => c ? ' por ' + ((c.g ? `{${c.g}}` : '') + (c.p || []).map((x: string) => `{${x}}`).join('') || '{0}') : '';
        const verso = d0 && d0.faces && d0.faces[0] ? d0.faces[0].n : 'o outro lado';
        const l0 = [v.converter ? `convertida${custoC(kwC('converter')?.custo)} (entra já virada: ${verso})` : '', v.investida ? 'com investida' : '', v.dobra ? 'dobrada' : '', v.iminente ? 'iminente' : '',
          v.prototipo ? 'como protótipo (menor e mais barata)' : '', v.alt !== undefined ? 'pelo custo alternativo' : '', v.prole ? 'com prole' : '', v.recompra ? 'com recompra' : '', v.replicar ? `replicando ${v.replicar}x` : ''].filter(Boolean);
        if (l0.length && !v.sobrecarga && !v.chute && !v.presente && !v.concessao) return 'Conjurar ' + l0.join(' e ');
        const l = [v.sobrecarga ? 'com sobrecarga (paga o custo de sobrecarga; vale para cada um, sem alvo)' : '', v.chute ? (typeof v.chute === 'number' ? 'com chute ' + v.chute + 'x (paga o custo extra ' + v.chute + ' vezes)' : 'com chute (paga o custo extra)') : '', v.presente ? 'com presente para um oponente' : '', v.concessao ? 'com concessão (Aura: encanta uma criatura)' : ''].filter(Boolean); return l.length || l0.length ? 'Conjurar ' + [...l0, ...l].join(' e ') : 'Conjurar normal'; }
      case 'custoOu': { const c = op.v || {}, l: string[] = [];
        if (c.sacrificar) l.push(c.sacrificar === 'este' ? 'sacrificar esta' : `sacrificar ${c.sacrificar.qtd || 1} ${((c.sacrificar.f || {}).tipo || ['permanente']).map((t: string) => TIPO_PT[t] || t).join(' ou ')}`);
        if (c.descartar) l.push(`descartar ${c.descartar} carta${c.descartar > 1 ? 's' : ''}`);
        if (c.vida) l.push(`pagar ${c.vida} de vida`);
        if (c.mana) l.push('pagar ' + ((c.mana.g ? `{${c.mana.g}}` : '') + (c.mana.p || []).map((x: string) => `{${x}}`).join('') || 'mana'));
        if (c.devolver) l.push('devolver um permanente para a mão');
        if (c.exilarEste) l.push('exilar esta');
        if (c.desanexar === 'este') l.push('desanexar esta');
        return l.length ? l.join(' e ').replace(/^./, (x: string) => x.toUpperCase()) : 'Outro custo'; }
      default: return ob ? `${op.a}: ${ob.n}` : op.a;
    }
  }
  // Felipe 03/12 ("quem joga só sabe o que acontece VENDO"): a carta de cada opção vai junto, para a tela desenhar a
  // imagem (variante = arte e nome do deck: k = dono, i = índice no modelo dele). Virada para baixo de outro = sem imagem.
  function cartaDe(p: any, op: any) {
    // bloqueio: se todas as opções usam o mesmo bloqueador, a carta que distingue é a do atacante
    if (op.a === 'bloquear' && new Set(p.ops.filter((o: any) => o.a === 'bloquear').map((o: any) => o.id)).size === 1) op = { ...op, id: op.atk };
    const id = op.a === 'revelar' ? op.rid : (op.a === 'alvo' || op.a === 'atacado' || op.a === 'todos') && op.jog === undefined ? op.o : op.a === 'proliferar' && op.jog !== undefined ? undefined : op.id;
    const ob = id !== undefined ? e.objs[id] : null;
    if (!ob) return undefined;
    if (ob.faceBaixo && ob.ctrl !== s.daVez) return { k: ob.dono, i: -1, n: 'Carta virada para baixo', tok: true };
    return { k: ob.dono, i: indice(ob), n: ob.n, tok: !!ob.ficha };
  }
  function humano(p: any) {
    const J = e.jogs[s.daVez], opIdx = (pred: (o: any) => boolean) => p.ops.findIndex(pred);
    const cmdV = (ob: any) => { const c = J.cmd.indexOf(ob.id); return c > 0 ? 'cmd' + c : 'cmd'; };   // 2º comandante (parceiro/antecedente) = 'cmd1'
    const mao = () => J.zonas.mao.map((id: number) => ({ v: indice(e.objs[id]), n: e.objs[id].n }));
    switch (p.tipo) {
      case 'mulligan': return pede('mulligan', { nm: J.mulls }) === 1 ? 1 : 0;
      case 'fundo': case 'descartar': case 'exilarMao': {
        const r = pede(p.tipo === 'fundo' ? 'fundo' : 'descarte', { falta: p.ctx && p.ctx.faltam || 1, ops: mao(), mao: mao(), ...(p.tipo === 'exilarMao' ? { exilar: true } : {}) });
        const k = opIdx(o => indice(e.objs[o.id]) === r); return k >= 0 ? k : 0;
      }
      case 'acao': {
        const passar = opIdx(o => o.a === 'passar');
        const minha = e.turno.ativo === s.daVez && (e.turno.passo === 'principal1' || e.turno.passo === 'principal2') && !e.pilha.length;
        const responde = e.pilha.some((id: number) => e.objs[id].ctrl !== s.daVez);
        // Felipe 26/11: a Mesa indica, não limita. Fora da fase principal ela para sempre que você tem algo para usar
        // (instantânea, habilidade, lampejo: CR 117.1a) ou para responder; só passa sozinha quando o único lance é mana.
        const temLance = p.ops.some((o: any) => o.a !== 'passar' && o.a !== 'mana' && o.a !== 'manaEsc');
        // Felipe 10/12: nunca passar sozinho no passo final do oponente (a pausa entregaria se você tem resposta na mão)
        const fimDele = !!J.espera && e.turno.ativo !== s.daVez && e.turno.passo === 'final';
        // reporte L9VK (16/12, "ainda tem gatilhos acontecendo sozinho"): fora da fase principal, o gatilho SEU na pilha
        // resolvia sem parar quando você não tinha lance. Com J.espera, qualquer coisa na pilha para (o botão "Passar até o
        // meu turno" da tela pula isso quando você quiser)
        const suaPilha = !!J.espera && e.pilha.length > 0;
        if (!minha && !responde && !fimDele && !suaPilha && !temLance && !M.somaMana(J.reserva)) return passar;
        // Felipe 01/12 (Dark Ritual): o que está na pilha é todo seu e ninguém respondeu → resolve sozinho. Antes a tela
        // parava com só "Passar" e o jogador lia isso como passar a vez (a mágica parecia não funcionar). Se um oponente
        // responder, o objeto dele entra na pilha e a Mesa para de novo (responde = true).
        // Felipe 10/12 (reporte Vuoj8uJy): com J.espera nem a sua própria mágica resolve sozinha; o botão vira "Deixar resolver"
        if (e.pilha.length && !responde && !J.espera) return passar;
        const ops: any[] = [];
        // gerar mana a qualquer momento em que você tem prioridade (CR 605.3a), mesmo sem nada para pagar: vira o
        // terreno/artefato e a mana fica na reserva até o fim da etapa (106.4)
        const fontes = M.fontesDeMana(e, s.daVez);
        p.ops.forEach((o: any, k: number) => {
          if (o.a !== 'mana') return;
          const ob = e.objs[o.id], f = fontes.find((x: any) => x.id === o.id && x.k === o.k), pac = f && f.pacotes[o.escolha];
          const sac = f && f.sac ? ' (sacrifica)' : '';
          ops.push({ v: 'mn' + k, n: `${ob.n}${sac} → ${pac ? M.fmtMana(pac).replace(/[WUBRGC]/g, '{$&}') : 'mana'}`, k, a: 'mana' });
        });
        // mana com escolha no custo (altar, Krark-Clan, Steam-Kin, Simian Spirit Guide): o custo é perguntado depois
        p.ops.forEach((o: any, k: number) => {
          if (o.a !== 'manaEsc') return;
          const ob = e.objs[o.id], a = M.atvDe(e, ob)[o.k], c = a.custo, pac = (M.pacotesDe(e, ob, a) || []).filter((x: any) => M.somaMana(x) > 0)[o.escolha];
          const cu = o.jog !== undefined ? ` (para ${e.jogs[o.jog].nome})` : c.sacrificar && c.sacrificar !== 'este' ? ' (sacrifica uma)' : c.tirarMarcador ? ` (tira ${c.tirarMarcador.qtd || 1} marcadores)` : c.exilarEste ? ' (exila da mão)' : '';
          ops.push({ v: 'me' + k, n: `${ob.n}${cu} → ${pac ? M.fmtMana(pac).replace(/[WUBRGC]/g, '{$&}') : 'mana'}`, k, a: 'mana' });
        });
        p.ops.forEach((o: any, k: number) => {
          if (o.a === 'passar' || o.a === 'mana' || o.a === 'manaEsc') return;
          const ob = e.objs[o.id], i = indice(ob);
          if (ob.zona === 'mao' && o.face === undefined && !o.baixo && !o.semVida && !o.normal && !o.altCaro && i >= 0 && ops.some(x => x.v === i && x.a === o.a)) return;   // outra cópia da mesma carta

          if (o.a === 'terreno' && o.face === undefined && ob.zona === 'mao' && !ops.some(x => x.v === i)) ops.push({ v: i, n: ob.n, k, a: o.a });
          else if (o.a === 'conjurar' && ob.cmd && ob.zona === 'comando' && !ops.some(x => x.v === cmdV(ob))) ops.push({ v: cmdV(ob), n: ob.n, k });
          else if (o.a === 'conjurar' && ob.zona === 'mao' && o.face === undefined && !o.baixo && !o.semVida && !o.normal && !o.altCaro && !ops.some(x => x.v === i)) ops.push({ v: i, n: ob.n, k, a: o.a, lac: !!(lacs[s.daVez][i] && lacs[s.daVez][i]!.length) });
          else ops.push({ v: 'eq' + k, n: o.a === 'ativar' ? `Ativar ${ob.n}` : o.semVida ? `Conjurar ${ob.n} pagando a mana (sem pagar vida)` : o.normal ? `Conjurar ${ob.n} pelo custo normal (sem o alternativo)` : o.altCaro ? `Conjurar ${ob.n} pelo custo alternativo` : o.baixo ? `Conjurar ${ob.n} virada para baixo por {3} (${o.baixo === 'disfarce' ? 'disfarce' : 'metamorfose'})` : o.a === 'virarParaCima' ? `Desvirar ${ob.n} (paga ${((c: any) => (c.g ? '{' + c.g + '}' : '') + (c.p || []).map((s: string) => '{' + s + '}').join(''))(M.custoParaCima(e, ob) || {})})` : o.a === 'destrancar' ? `Destrancar ${(o.porta === 'e' ? M.carta(ob.n) : M.carta(ob.n).faces[0]).n} (porta de ${ob.n})` : o.a === 'suspender' ? `Suspender ${ob.n} (${(M.suspenderDe(e, ob) || {}).n} marcadores de tempo)` : o.a === 'prever' ? `Prever ${ob.n} (exila virada por {2})` : o.a === 'tramar' ? `Tramar ${ob.n} (exila; num turno seguinte, conjura sem pagar)` : o.a === 'terreno' ? `Baixar ${ob.n} (${o.face != null ? 'outra face' : DE_ZONA[ob.zona] || ob.zona})` : `Conjurar ${ob.n}${o.face != null ? ' (outra face)' : ob.zona !== 'mao' ? ' (' + (DE_ZONA[ob.zona] || ob.zona) + ')' : ''}`, k, ...(o.a === 'ativar' && (ob.zona === 'campo' || ob.emb) ? { oid: o.id } : {}) });   // oid: a carta no campo também ativa com um clique (reporte 4DnbipzO, Dungeon Descent)
        });
        const mana = M.somaMana(J.reserva) + M.fontesDeMana(e, s.daVez).length;
        // ativo = turno de quem decide (a tela não corre o relógio de 5 s na fase principal dele)
        const r = pede('lanca', { ops, mao: mao(), mana, resp: !minha, ativo: e.turno.ativo === s.daVez, pilha: e.pilha.length, reserva: M.somaMana(J.reserva) ? M.fmtMana(J.reserva) : '', passo: e.turno.passo });
        if (r === -1) return passar;
        if (ehAjuste(r)) { try { aplicarAjuste(s, r.aj); } catch (er) { /* a carta já não está lá: o ajuste não vale */ } return AJUSTOU; }   // ✎ Ajustar a mesa (ajuste.ts)
        const x = ops.find(o => o.v === r);
        return x ? x.k : passar;
      }
      case 'pagarMana': {
        // Felipe 03/12 (reporte C5apEoo2Iic0mEQ4ZXLV): a tela mostra as fontes livres, já marcadas como o motor pagaria;
        // você marca e desmarca e confirma. A resposta é uma só; o motor pergunta uma fonte por vez e aqui sai da lista.
        const c = p.ctx, chave = (o: any) => `${o.id}:${o.k}:${o.escolha}`;
        if (!c.marcadas.length || !planoPag) {
          const para = c.id !== undefined ? e.objs[c.id] : null;
          const fontes = M.fontesDeMana(e, s.daVez, { soVirar: true, para });
          const porId = new Map<number, any>();
          for (const o of p.ops) {
            if (o.a !== 'fonte') continue;
            const f = fontes.find((x: any) => x.id === o.id && x.k === o.k), pac = f ? f.pacotes[o.escolha] : null, ob = e.objs[o.id];
            if (!pac || !ob) continue;
            if (!porId.has(o.id)) porId.set(o.id, { id: o.id, n: ob.n, pi: piDe.get(o.id) ?? -1, terra: M.temTipo(e, ob, 'Land'), sac: !!(f && f.sac), c: cartaDe(p, { id: o.id }), pacs: [] });
            porId.get(o.id).pacs.push({ v: chave(o), mana: pac, txt: M.fmtMana(pac) });
          }
          const custoTxt = (c.custo.g ? `{${c.custo.g}}` : '') + (c.custo.x ? `{X=${c.x}}`.repeat(c.custo.x) : '') + (c.custo.p || []).map((x: string) => `{${x}}`).join('');
          const r = pede('pagar', { x: { n: para ? para.n : 'Habilidade' }, carta: para ? cartaDe(p, { id: para.id }) : undefined, custo: custoTxt || '{0}',
            sim: M.simbolos(c.custo, c.x), vida: c.vida, reserva: M.reservaCom(e, s.daVez, para), fontes: [...porId.values()], plano: c.plano.map(chave) });
          planoPag = r;
        }
        const r = planoPag, k = (a: string) => opIdx(o => o.a === a);
        if (r === 'cancelar') return k('cancelar');
        if (!r || r === 'auto' || !Array.isArray(r.k)) return k('auto');
        const feitas = new Set(c.marcadas.map(chave));
        for (const v of r.k) { if (feitas.has(v)) continue; const j = opIdx(o => o.a === 'fonte' && chave(o) === v); if (j >= 0) return j; }
        const pr = k('pronto'); return pr >= 0 ? pr : k('auto');   // a tela só confirma o que paga; se não pagar, o motor paga sozinho
      }
      case 'atacar': {
        if (!planoAtk || planoAtk.t !== e.turno.n) {
          const alvos = [...new Set(p.ops.filter((o: any) => o.jog !== undefined).map((o: any) => o.jog))].map((j: any) => ({ v: j, n: nomeJ(j), vida: e.jogs[j].vida }));
          const cri = [...new Set(p.ops.filter((o: any) => o.a === 'atacar').map((o: any) => o.id))].map((id: any) => ({ v: id, pi: piDe.get(id) ?? -1, n: e.objs[id].n }));
          if (!alvos.length || !cri.length) { const k = opIdx(o => o.a === 'pronto'); return k >= 0 ? k : 0; }
          const r = pede('ataque', { alvos, ops: cri });
          planoAtk = { t: e.turno.n, alvo: r.alvo, at: new Set(r.at || []) };
        }
        const k = opIdx(o => o.a === 'atacar' && planoAtk.at.has(o.id) && o.jog === planoAtk.alvo);
        if (k >= 0) { planoAtk.at.delete(p.ops[k].id); return k; }
        const pr = opIdx(o => o.a === 'pronto'); if (pr >= 0) return pr;
        const f = opIdx(o => o.a === 'atacar' && o.jog === planoAtk.alvo); return f >= 0 ? f : 0;   // 508.1d: tem que atacar
      }
      default: {
        const idDe = p.ctx ? (p.ctx.de !== undefined ? p.ctx.de : ['cmdZona', 'cmdMao', 'ordemSubst', 'vidaFir'].includes(p.tipo) ? p.ctx.id : undefined) : undefined;
        const de = idDe !== undefined && e.objs[idDe] ? ' · ' + e.objs[idDe].n : '';
        const sub = p.tipo === 'talvez' && p.ctx && p.ctx.op === 'subst' && e.objs[p.ctx.id] && e.objs[p.ctx.fonte]
          ? `${e.objs[p.ctx.fonte].n}: pôr ${e.objs[p.ctx.id].n} ${({ grimorio: "no topo do grimório", exilio: "no exílio", mao: "na mão" } as any)[p.ctx.para] || p.ctx.para} em vez do cemitério?`
          : p.tipo === 'talvez' && p.ctx && p.ctx.op === 'desvirar' && e.objs[p.ctx.id] ? `${e.objs[p.ctx.id].n}: desvirar agora? (não = continua virada)`
          : p.tipo === 'talvez' && p.ctx && p.ctx.op === 'comoNaoBloqueada' && e.objs[p.ctx.id] ? `${e.objs[p.ctx.id].n}: dar todo o dano ao atacado, como se não estivesse bloqueada?`
          : p.tipo === 'escolherCarta' && TOPO_PT[p.ctx?.op] ? TOPO_PT[p.ctx.op]
          // Oubliette (reporte jNYQyAt4, Safana): a regra manda 1 de cada tipo, todos juntos; o jogador escolheu o terreno e não entendeu a criatura indo junto
          : p.tipo === 'sacrificar' && p.ctx && p.ctx.op === '_sacUmDeCada' && Array.isArray(p.ctx.tipos)
          ? `Sacrifique 1 ${p.ctx.tipos.map((t: string) => TIPO_PT[t] || t).join(', 1 ').replace(/, 1 ([^,]*)$/, ' e 1 $1')}: vão todos juntos (se só tiver uma carta de um tipo, ela vai)` : '';
        // Felipe 10/12: masmorra grande na tela (Masmorra.svelte): as salas/masmorras para clicar
        const masm = p.tipo === 'sala' && p.ctx ? { k: 'sala', nome: p.ctx.nome, desde: p.ctx.desde, ops: p.ops.map((o: any, k: number) => ({ v: k, i: o.i, n: o.n })) }
          : p.tipo === 'masmorra' ? { k: 'nova', undercity: !!(p.ctx && p.ctx.undercity), ops: p.ops.map((o: any, k: number) => ({ v: k, nome: o.nome })) } : undefined;
        // seta ao escolher alvo: de onde sai (fonte no campo ou item da pilha) e, em cada opção de alvo, para onde vai
        const fonte = idDe !== undefined ? e.objs[idDe] : null;
        const fo = fonte && fonte.zona === 'campo' ? idDe : fonte && fonte.hab && e.objs[fonte.hab.fonte] && e.objs[fonte.hab.fonte].zona === 'campo' ? fonte.hab.fonte : undefined;
        const fpl = fo === undefined && idDe !== undefined && e.pilha.includes(idDe) ? e.pilha.length - 1 - e.pilha.indexOf(idDe) : undefined;   // pilhaVista: o topo primeiro
        const fm = fo === undefined && fpl === undefined && fonte && fonte.zona === 'mao' && fonte.dono === s.daVez ? indice(fonte) : undefined;   // conjurando: a carta ainda está na mão
        const aoDe = (o: any) => o.a !== 'alvo' ? undefined : o.jog !== undefined ? { j: o.jog } : e.objs[o.o] ? { o: o.o, k: e.objs[o.o].ctrl } : undefined;
        // prévia do combate (mesa-amigos item 1): cada opção do bloqueio jogada numa cópia (só quando a tela vai perguntar)
        const pvs = p.tipo === 'bloquear' && usadas >= esc.length ? p.ops.map((o: any, k: number) => o.a === 'desfazer' ? null : preverCombate(e, { k })) : null;
        const r = pede('escolha', { x: { n: sub || (TITULO[p.tipo] || p.tipo) + de, fo, fpl, fm, k: fonte ? fonte.ctrl : s.daVez }, ops: p.ops.map((o: any, k: number) => ({ v: k, n: rotulo(p, o), sec: o.a === 'ficar' || o.a === 'nao' || o.a === 'irPara', c: cartaDe(p, o), ao: aoDe(o), ...(pvs && pvs[k] ? { pv: pvs[k], ...(o.a === 'pronto' ? { pr: 1 } : {}) } : {}) })), ...(masm ? { masm } : {}) });
        return typeof r === 'number' && r >= 0 && r < p.ops.length ? r : 0;
      }
    }
  }  /** continua com mais respostas (a mesma lista, maior); devolve false se não é continuação (aí refaz do zero) */
  function continua(novas: any[], desde: number) {
    if (novas.length < usadas || novas.slice(0, usadas).some((v, i) => JSON.stringify(v) !== JSON.stringify(esc[i]))) return false;
    esc = novas.slice(); primeiroPasso = desde || 0;
    return true;
  }
  return { humano, continua, registro, usadas: () => usadas };
}
