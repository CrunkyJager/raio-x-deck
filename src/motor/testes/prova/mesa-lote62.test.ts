// src/motor/testes/prova/mesa-lote62.test.ts — T69 lote 62: 24 cartas da Mesa (lista fixa do FARSEER).
// O esperado vem do texto Oracle (Scryfall, conferido em 16/12), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';

const LOG = process.env.LOG62;
const loga = (f: (p: any) => number) => (p: any) => { const k = f(p); if (LOG) appendFileSync(LOG, `${p.j} ${p.tipo} -> ${k} :: ${JSON.stringify(p.ops).slice(0, 300)}\n`); return k; };
beforeEach((ctx: any) => { if (LOG) appendFileSync(LOG, '=== ' + ctx.task.name.slice(0, 50) + '\n'); });
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1;
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const sub = (e: any, o: any) => M.dadoDe(e, o).sub || [];
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const todosObjs = (e: any, n: string) => (Object.values(e.objs) as any[]).filter((o: any) => o.n === n);
const zonaDe = (e: any, n: string) => todosObjs(e, n)[0]?.zona;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const tesouros = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Treasure');
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => ['alvo', 'encantar'].includes(p.tipo) ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o]?.n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const semAlvo = (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
/** guarda os objetos oferecidos como alvo na primeira pergunta de alvo */
const lista = (e: any, guarda: string[], f: (p: any) => number) => (p: any) => { if (['alvo', 'encantar'].includes(p.tipo) && !guarda.length) guarda.push(...p.ops.filter((q: any) => q.o !== undefined).map((q: any) => e.objs[q.o].n)); return f(p); };
const modos = (...ms: number[]) => (p: any) => { if (p.tipo !== 'modo') return -1; const k = p.ops.findIndex((o: any) => ms.includes(o.m)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const xIgual = (x: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.x === x || o.v === x || o.n === x) : -1;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, loga(f)); };
const temOp = (e: any, a: string, n: string) => !!e.perg && e.perg.ops.some((o: any) => o.a === a && e.objs[o.id]?.n === n);
const temAtivar = (e: any, n: string) => { if (!e.perg && !e.fim) M.avancar(e); return temOp(e, 'ativar', n); };
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => { const t0 = e.turno.n; ate(e, 'atacar'); igual(e.turno.n, t0, 'o ataque é no mesmo turno'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(loga(f))); };
/** quem o oponente pode pôr para bloquear quando eu ataco com `quem` */
const bloqueadores = (e: any, quem: string[], f = (_p: any) => -1) => { const r: string[] = []; ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return loga(f)(p); r.push(...p.ops.filter((o: any) => o.a === 'bloquear').map((o: any) => e.objs[o.atk]?.n)); return p.ops.findIndex((o: any) => o.a === 'pronto'); }); return r; };
/** passa pelo turno do oponente e para no passo pedido do meu próximo turno */
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao', loga(f)); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, loga(f)); };
/** o oponente conjura `nome` no turno dele (terrenos já na cena) e a prioridade volta para mim com a mágica na pilha */
const eleLanca = (e: any, nome: string, f = (_p: any) => -1) => { e.por(1, nome, { zona: 'mao' }); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) { const k = e.perg.j === 1 ? (e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : loga(f)(e.perg)) : -1;
    M.responder(e, k >= 0 ? k : Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => x.pilha.length > 0); }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; e.perg && !(e.perg.j === 0 && e.perg.tipo === 'acao') && g < 10; g++) M.responder(e, e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'passar') : Math.max(0, loga(f)(e.perg)), (x: any) => !!x.perg); };
const marc = (o: any, t: string) => (o.marc as any)?.[t] || 0;
const leal = (o: any) => marc(o, 'loyalty') || o.leal;
const ativaLeal = (e: any, n: string, l: number) => { e.perg = null; M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === n && M.atvDe(e, e.objs[o.id])[o.k]?.lealdade === l);
  ok(k >= 0, `lealdade ${l} de ${n} não oferecida`); const { passo, n: t } = e.turno; M.responder(e, k, (x: any) => x.turno.passo !== passo || x.turno.n !== t); };
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const reserva = (e: any, j = 0) => Object.fromEntries(Object.entries(e.jogs[j].reserva).filter(([, v]) => v));
const soma = (e: any, j = 0) => Object.values(e.jogs[j].reserva).reduce((a: number, b: any) => a + (Number(b) || 0), 0);
const OR = 'Ornithopter', GB = 'Grizzly Bears', HG = 'Hill Giant', CD = 'Colossal Dreadmaw', LB = 'Lightning Bolt', LE = 'Llanowar Elves', SR = 'Sol Ring', JB = 'Jace Beleren', LA = 'Lord of Atlantis';
const A: any = [0, OR];
const ilhas = (n: number, j = 0) => terrenos(n, j, 'Island');
const wastes = (n: number) => terrenos(n, 0, 'Wastes');

prova('Plundering Barbarian', 'entra, escolha um: destrua o artefato alvo; ou crie um Tesouro', () => {
  const X = 'Plundering Barbarian'; const e = cena({ campo: [...terrenos(3), [1, SR]], mao: [[0, X], A] }); joga(e, X, ou(modos(0), alvoN(e, SR, 1))); igual(pt(e, objN(e, 0, X)), [2, 2]); ok(!objN(e, 1, SR), 'o Sol Ring foi destruído'); igual(tesouros(e).length, 0, 'só um modo');
  const t = cena({ campo: [...terrenos(3), [1, SR]], mao: [[0, X], A] }); joga(t, X, modos(1)); ok(objN(t, 1, SR), 'o Sol Ring fica'); igual(tesouros(t).length, 1, 'um Tesouro');
});

reprovada('Stalactite Dagger', 'entra: ficha 1/1 incolor Metamorfo com morfolóide; a equipada recebe +1/+1 e é de todos os tipos; equipar {2}', 'a equipada não ganha os tipos de criatura', () => {
  const X = 'Stalactite Dagger'; const e = cena({ campo: [...terrenos(4), [0, GB], [0, LA]], mao: [[0, X], A] }); joga(e, X);
  const f = fichas(e); igual(f.length, 1, 'uma ficha'); ok(sub(e, f[0]).includes('Shapeshifter') && kw(e, f[0], 'metamorfo'), 'Metamorfo de todos os tipos'); igual(M.coresEntre(e, [f[0]]), [], 'incolor'); igual(pt(e, f[0]), [2, 2], 'a ficha 1/1 é Tritão: +1/+1 do Senhor');
  igual(pt(e, objN(e, 0, GB)), [2, 2], 'o Urso ainda não é Tritão'); ativa(e, X); resolveTudo(e, loga(alvoN(e, GB, 0))); igual(pt(e, objN(e, 0, GB)), [4, 4], '+1/+1 da adaga e +1/+1 do Senhor (agora é Tritão)');
});

prova('Stoke the Flames', 'convocar; 4 de dano em qualquer alvo', () => {
  const X = 'Stoke the Flames'; const e = cena({ campo: [...terrenos(2), [0, GB], [0, GB]], mao: [[0, X], A] }); ok(podeConjurar(e, X), 'duas Montanhas e duas criaturas pagam {2}{R}{R}'); joga(e, X, ou(alvoJ(1), pega(e, GB))); igual(vida(e, 1), 36, '4 de dano');
  igual(e.campo.filter((i: number) => e.objs[i].virada).length, 4, 'duas Montanhas e os dois Ursos viraram');
  const c = cena({ campo: [...terrenos(4), [1, CD]], mao: [[0, X], A] }); joga(c, X, alvoN(c, CD, 1)); igual(objN(c, 1, CD).dano, 4, 'em criatura');
  const s = cena({ campo: terrenos(2), mao: [[0, X], A] }); ok(!podeConjurar(s, X), 'controle: sem criaturas faltam {2}');
  const v = cena({ campo: [[0, GB], [0, GB], [0, GB], [0, GB]], mao: [[0, X], A] }); ok(!podeConjurar(v, X), 'controle: criatura verde não paga {R}');
});

prova('Sudden Shock', 'segundo dividido: enquanto está na pilha ninguém conjura nem ativa; 2 de dano em qualquer alvo', () => {
  const X = 'Sudden Shock';
  /** conjura `m` no oponente e devolve o que cada jogador pôde conjurar/ativar com a mágica na pilha */
  const respostas = (m: string) => { const e = cena({ campo: [...terrenos(3), ...ilhas(2, 1), [1, 'Prodigal Pyromancer']], mao: [[0, m], [0, LB], [1, 'Counterspell']] }); M.avancar(e); conj(e, m); const r: string[] = [];
    for (let g = 0; e.perg && zonaDe(e, m) !== 'cemiterio' && g < 8; g++) { const p = e.perg; if (p.tipo === 'acao') r.push(...p.ops.filter((o: any) => o.a === 'conjurar' || o.a === 'ativar').map((o: any) => p.j + ':' + e.objs[o.id].n));
      M.responder(e, p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : p.ops.findIndex((o: any) => o.a === 'passar')); }
    igual(vida(e, 1), 38, m + ': 2 de dano'); return r.sort(); };
  igual(respostas(X), [], 'ninguém responde');
  igual(respostas('Shock'), ['0:' + LB, '1:Counterspell', '1:Prodigal Pyromancer'], 'controle: com Shock dá para responder');
  const c = cena({ campo: [...terrenos(2), [1, HG]], mao: [[0, X], A] }); joga(c, X, alvoN(c, HG, 1)); igual(objN(c, 1, HG).dano, 2, 'em criatura');
});

prova("Survivors' Encampment", '{T}: {C}; {T}, virar uma criatura desvirada sua: uma mana de qualquer cor', () => {
  const X = "Survivors' Encampment"; const e = cena({ campo: [[0, X], [0, GB]], mao: [[0, LE], A] }); ok(podeConjurar(e, LE), 'com o Urso para virar sai {G}'); joga(e, LE); ok(objN(e, 0, LE), 'o Elfo entrou'); ok(objN(e, 0, GB).virada && objN(e, 0, X).virada, 'virei o terreno e o Urso'); ok(sub(e, objN(e, 0, X)).includes('Desert'), 'Deserto');
  const c = cena({ campo: [[0, X]], mao: [[0, LE], [0, SR]] }); ok(!podeConjurar(c, LE), 'controle: sem criatura só dá {C}'); ok(podeConjurar(c, SR), '{C} paga o Sol Ring');
  const v = cena({ campo: [[0, X], [0, GB, { virada: true }]], mao: [[0, LE], A] }); ok(!podeConjurar(v, LE), 'controle: criatura virada não serve');
});

reprovada('Three Tree Mascot', 'morfolóide; {1}: uma mana de qualquer cor, só uma vez por turno', 'o pagamento automático usa o filtro mais de uma vez no turno', () => {
  const X = 'Three Tree Mascot'; const e = cena({ campo: [[0, X], [0, LA], ...terrenos(2)], mao: [[0, LE], [0, LE], A] }); const o = objN(e, 0, X); igual(pt(e, o), [3, 2], '2/1 que é Tritão: +1/+1 do Senhor'); ok(kw(e, o, 'metamorfo'), 'morfolóide');
  ok(podeConjurar(e, LE), '{1} de uma Montanha vira {G}'); joga(e, LE); ok(objN(e, 0, LE), 'o Elfo entrou'); ok(!o.virada, 'a mana não vira o mascote'); ok(!podeConjurar(e, LE), 'só uma vez por turno: a segunda Montanha não vira {G}');
});

prova('Universal Automaton', 'morfolóide: é de todos os tipos de criatura', () => {
  const X = 'Universal Automaton'; const e = cena({ campo: [[0, 'Island']], mao: [[0, X], A] }); joga(e, X); const o = objN(e, 0, X); igual(pt(e, o), [1, 1]); ok(kw(e, o, 'metamorfo'), 'morfolóide'); ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature'), 'criatura artefato');
  e.por(0, LA); segue(e); igual(pt(e, o), [2, 2], 'Tritão'); e.por(0, 'Muscle Sliver'); segue(e); igual(pt(e, o), [3, 3], 'e Fractius');
});

prova('Vault Robber', '{1}, {T}, exilar um card de criatura do seu cemitério: cria um Tesouro', () => {
  const X = 'Vault Robber'; const e = cena({ campo: [[0, X], ...terrenos(1)], mao: [A] }); igual(pt(e, objN(e, 0, X)), [1, 3]); noCemit(e, GB); noCemit(e, LB); segue(e); ativa(e, X); resolveTudo(e, loga(pega(e, GB))); igual(tesouros(e).length, 1, 'um Tesouro'); ok(objN(e, 0, X).virada, 'virou'); ok(naZona(e, 0, 'exilio').includes(GB), 'o Urso foi exilado'); igual(naZona(e, 0, 'cemiterio'), [LB]);
  const s = cena({ campo: [[0, X], ...terrenos(1)], mao: [A] }); noCemit(s, LB); noCemit(s, GB, 1); segue(s); ok(!temAtivar(s, X), 'controle: sem criatura no MEU cemitério não dá');
  const m = cena({ campo: [[0, X]], mao: [A] }); noCemit(m, GB); segue(m); ok(!temAtivar(m, X), 'controle: sem a mana do {1} não dá');
});

prova('Volatile Fault', '{T}: {C}; {1}, {T}, sacrificar: destrua o terreno não básico alvo de um oponente; ele pode buscar um básico para o campo; você cria um Tesouro', () => {
  const X = 'Volatile Fault'; const e = cena({ campo: [[0, X], [0, 'Mountain'], [0, 'Command Tower'], [1, 'Command Tower'], [1, 'Forest']], mao: [A] }); ok(pacotes(e, objN(e, 0, X)).some((p: any) => p.C === 1), '{C}');
  const l: string[] = []; ativa(e, X); resolveTudo(e, loga(lista(e, l, alvoN(e, 'Command Tower', 1)))); ok(!l.includes('Forest') && l.length <= 1, 'só o não básico dele é alvo: ' + l.join(', '));
  ok(!objN(e, 0, X), 'sacrificado'); ok(!objN(e, 1, 'Command Tower') && objN(e, 0, 'Command Tower'), 'destruiu a torre dele'); ok(objN(e, 1, 'Wastes'), 'ele buscou um básico para o campo'); igual(tesouros(e).length, 1, 'o Tesouro é meu'); igual(tesouros(e, 1).length, 0);
  const c = cena({ campo: [[0, X], [0, 'Mountain'], [0, 'Command Tower'], [1, 'Forest']], mao: [A] }); ok(!temAtivar(c, X), 'controle: sem terreno não básico do oponente não há alvo');
});

reprovada("Zoyowa's Justice", 'o dono do artefato ou criatura alvo (VM 1 ou mais) o embaralha no grimório e descobre X, X = o valor de mana', 'quem descobre é o conjurador, não o dono', () => {
  const X = "Zoyowa's Justice"; const e = cena({ campo: [...terrenos(2), [1, HG], [1, OR], [0, OR]], mao: [[0, X], A] }); noGrim(e, CD, 1); segue(e);
  const l: string[] = []; const m0 = e.jogs[0].zonas.grimorio.length; joga(e, X, lista(e, l, alvoN(e, HG, 1))); ok(!l.includes(OR), 'VM 0 não é alvo: ' + l.join(', '));
  const hs = todosObjs(e, HG); ok(hs.some((o: any) => (o.zona === 'campo' && o.ctrl === 1) || o.zona === 'mao'), 'ele descobriu 4 e achou o Gigante (o único não-terreno de VM até 4): ' + hs.map((o: any) => o.zona).join()); igual(zonaDe(e, CD) === 'campo', false, 'o Dreadmaw (VM 6) não é conjurado'); igual(e.jogs[0].zonas.grimorio.length, m0, 'o meu grimório não mexe');
  const a = cena({ campo: [...terrenos(2), [1, SR]], mao: [[0, X], A] }); joga(a, X, alvoN(a, SR, 1)); ok(todosObjs(a, SR).some((o: any) => ['campo', 'mao'].includes(o.zona)), 'artefato de VM 1: ele descobre 1 e reacha o Sol Ring');
});

prova('Dungeon Delver', 'seus comandantes criatura têm: as salas das suas masmorras desencadeiam uma vez a mais', () => {
  const X = 'Dungeon Delver'; const monta = (delver: boolean, cmd: boolean) => { const e = cena({ campo: [...(delver ? [[0, X]] : []), [0, GB]], mao: [A] }); objN(e, 0, GB).cmd = cmd; segue(e); const n = mao(e); M.tomarIniciativa(e, 0); segue(e); resolveTudo(e, loga((p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.a === 'buscar') : -1)); return mao(e) - n; };
  igual(monta(false, true), 1, 'sem o Delver: a Entrada Secreta busca um terreno'); igual(monta(true, true), 2, 'com o comandante: duas vezes'); igual(monta(true, false), 1, 'sem comandante no campo: uma vez');
});

prova('Candlekeep Sage', 'seus comandantes criatura têm: quando entra ou sai do campo, compre um card', () => {
  const X = 'Candlekeep Sage'; const e = cena({ campo: [[0, X], ...terrenos(2, 0, 'Forest'), ...terrenos(1)], mao: [[0, LB], A] }); e.por(0, GB, { zona: 'mao', obj: { cmd: true } }); segue(e);
  let n = mao(e); joga(e, GB); ok(objN(e, 0, GB), 'o comandante entrou'); igual(mao(e), n - 1 + 1, 'entrou: comprei um');
  n = mao(e); joga(e, LB, alvoN(e, GB, 0)); ok(!objN(e, 0, GB), 'saiu'); igual(mao(e), n - 1 + 1, 'saiu: comprei um');
  const c = cena({ campo: [[0, X], ...terrenos(2, 0, 'Forest')], mao: [[0, GB], A] }); joga(c, GB); igual(mao(c), 1, 'controle: não comandante não compra');
});

prova('Knowledge Exploitation', 'rondar {3}{U} (depois de dano de combate de um Ladino); busque instantâneo ou feitiço no grimório do oponente e pode conjurá-lo de graça', () => {
  const X = 'Knowledge Exploitation'; const e = cena({ campo: [[0, 'Vault Robber'], ...ilhas(4)], mao: [[0, X], A] }); noGrim(e, LB, 1); noGrim(e, GB, 1); segue(e); ok(!podeConjurar(e, X), 'antes do dano: quatro Ilhas não pagam {5}{U}{U}');
  ataca(e, ['Vault Robber']); igual(vida(e, 1), 39); e.perg = null as any; ok(podeConjurar(e, X), 'o Ladino causou dano: rondar {3}{U}'); const ops: string[] = [];
  joga(e, X, ou(alvoJ(1), sim, (p: any) => { if (p.tipo !== 'buscar') return -1; ops.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n)); return p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === LB); }, (p: any) => p.tipo === 'jogar' ? Math.max(0, p.ops.findIndex((o: any) => o.a !== 'nao' && o.a !== 'nenhum' && o.a !== 'pronto')) : -1));
  igual(ops.filter((n: string) => n !== LB), [], 'só instantâneo ou feitiço'); ok(todosObjs(e, LB).some((o: any) => o.zona === 'cemiterio'), 'o Raio do oponente foi conjurado: ' + zonaDe(e, LB)); ok(vida(e, 1) === 36 || vida(e, 0) === 37 || !objN(e, 0, 'Vault Robber'), 'o Raio fez efeito');
  const u = cena({ campo: [[0, GB], ...ilhas(4)], mao: [[0, X], A] }); ataca(u, [GB]); u.perg = null as any; ok(!podeConjurar(u, X), 'controle: Urso não é Ladino');
});

prova('Alora, Merry Thief', 'quando você ataca: até uma criatura atacante não pode ser bloqueada; ela volta à mão do dono na próxima etapa final', () => {
  const X = 'Alora, Merry Thief'; const e = cena({ campo: [[0, X], [0, GB], [0, HG], [1, CD]], mao: [A] }); igual(pt(e, objN(e, 0, X)), [3, 2]);
  const pode = bloqueadores(e, [GB, HG], alvoN(e, GB, 0)); igual(pode.sort(), [HG], 'só o Gigante pode ser bloqueado (Alora não atacou)'); igual(vida(e, 1), 35);
  andaAte(e, 'final'); M.avancar(e); resolveTudo(e); ok(!objN(e, 0, GB) && naZona(e, 0, 'mao').includes(GB), 'o Urso voltou à mão'); ok(objN(e, 0, HG), 'o Gigante fica');
  const n = cena({ campo: [[0, X], [0, GB], [1, CD]], mao: [A] }); ok(bloqueadores(n, [GB], semAlvo).includes(GB), '"até uma": sem alvo pode ser bloqueado'); andaAte(n, 'final'); M.avancar(n); resolveTudo(n); ok(objN(n, 0, GB), 'e não volta');
});

for (const exila of [true, false]) prova('Brazen Bluff', exila ? 'o controlador da mágica não-criatura alvo a exila: você não conjura nada' : 'não exilou: você pode conjurar de graça uma mágica não-criatura da mão', () => {
  const X = 'Brazen Bluff'; const e = cena({ campo: [...terrenos(2), ...ilhas(3, 1)], mao: [[0, X], [0, 'Divination'], [0, GB]] }); eleLanca(e, 'Divination');
  const quem: number[] = []; respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === X);
  resolveTudo(e, loga((p: any) => { if (p.tipo === 'talvez') { quem.push(p.j); return p.ops.findIndex((o: any) => o.a === (p.j === 1 && !exila ? 'nao' : 'sim')); } if (p.tipo === 'jogar' || p.tipo === 'escolha' || p.tipo === 'escolherCarta') return p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Divination'); return -1; }));
  igual(quem[0], 1, 'quem decide é o controlador da mágica'); const dele = todosObjs(e, 'Divination').find((o: any) => o.dono === 1), minha = todosObjs(e, 'Divination').find((o: any) => o.dono === 0);
  if (exila) { igual(dele.zona, 'exilio'); igual(minha.zona, 'mao', 'a minha fica na mão'); }
  else { igual(minha.zona, 'cemiterio', 'conjurei de graça'); igual(zonaDe(e, GB), 'mao', 'criatura não'); }
});
prova('Brazen Bluff', 'só mira mágica não-criatura de oponente', () => {
  const X = 'Brazen Bluff'; const e = cena({ campo: [...terrenos(2), ...terrenos(2, 1, 'Forest')], mao: [[0, X], A] }); eleLanca(e, GB); ok(!temOp(e, 'conjurar', X), 'mágica de criatura não é alvo');
});

prova("Jaya's Phoenix", 'voar, ímpeto; dano de combate em jogador: copia a próxima habilidade de lealdade que você ativar neste turno', () => {
  const X = "Jaya's Phoenix"; const e = cena({ campo: terrenos(5), mao: [[0, X], A] }); joga(e, X); const o = objN(e, 0, X); igual(pt(e, o), [3, 3]); ok(kw(e, o, 'voar') && kw(e, o, 'pressa'), 'voar e ímpeto'); ataca(e, [X]); igual(vida(e, 1), 37, 'atacou no turno em que entrou');
  const mede = (bate: boolean) => { const c = cena({ campo: [[0, X]], mao: [A] }); const j = c.por(0, JB); j.marc.loyalty = 3; segue(c);
    if (bate) ataca(c, [X]); else andaAte(c, 'principal2', (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((q: any) => q.a === 'pronto') : -1);
    const m = mao(c), d = mao(c, 1); ativaLeal(c, JB, 2); resolveTudo(c); return [mao(c) - m, mao(c, 1) - d, leal(j)]; };
  igual(mede(true), [2, 2, 5], 'com dano: o +2 é copiado (só a original paga)'); igual(mede(false), [1, 1, 5], 'sem dano: não');
});
prova("Jaya's Phoenix", 'sempre que você conjura uma mágica de planeswalker, pode devolvê-la do cemitério ao campo', () => {
  const X = "Jaya's Phoenix"; const e = cena({ campo: ilhas(3), mao: [[0, JB], A] }); noCemit(e, X); segue(e); joga(e, JB, sim); ok(objN(e, 0, X), 'a Fênix voltou'); ok(objN(e, 0, JB), 'Jace entrou');
  const n = cena({ campo: ilhas(3), mao: [[0, JB], A] }); noCemit(n, X); segue(n); joga(n, JB, nao); ok(!objN(n, 0, X) && zonaDe(n, X) === 'cemiterio', '"pode": recusei');
});

prova('Akki Battle Squad', 'criaturas modificadas suas atacam: desvira todas as modificadas e há um combate adicional; só uma vez por turno', () => {
  const X = 'Akki Battle Squad'; const e = cena({ campo: [[0, X], [0, GB, { obj: { marc: { '+1/+1': 1 } } }], [0, HG, { virada: true, obj: { marc: { '+1/+1': 1 } } }], [0, CD, { virada: true }]], mao: [A] }); igual(pt(e, objN(e, 0, X)), [6, 6]);
  const u = objN(e, 0, GB); ate(e, 'atacar'); atacaCom(e, u); fecha(e, 'atacar'); let denovo = 0;
  andaAte(e, 'principal2', semBloqueio(loga((p: any) => { if (p.tipo !== 'atacar') return -1; const k = p.ops.findIndex((o: any) => o.a === 'atacar' && o.id === u.id && o.jog === 1); if (k >= 0) { denovo++; return k; } return p.ops.findIndex((o: any) => o.a === 'pronto'); })));
  igual(denovo, 1, 'atacou de novo no combate adicional'); ok(u.virada, 'só uma vez por turno: o segundo ataque não desvira'); igual(vida(e, 1), 34, 'o Urso 3/3 bateu duas vezes'); ok(!objN(e, 0, HG).virada, 'o Gigante modificado desvirou'); ok(objN(e, 0, CD).virada, 'o Dreadmaw sem modificação não');
  const s = cena({ campo: [[0, X], [0, GB]], mao: [A] }); let n = 1; ate(s, 'atacar'); atacaCom(s, objN(s, 0, GB)); fecha(s, 'atacar'); andaAte(s, 'principal2', semBloqueio((p: any) => { if (p.tipo !== 'atacar') return -1; n++; return p.ops.findIndex((o: any) => o.a === 'pronto'); })); igual(n, 1, 'controle: sem modificação não há combate extra'); ok(objN(s, 0, GB).virada);
});

reprovada('Carpet of Flowers', 'em cada fase principal sua, se ainda não deu mana neste turno: pode adicionar X manas de uma cor, X = Ilhas do oponente alvo', 'recusar na primeira principal gasta a vez do turno', () => {
  const X = 'Carpet of Flowers'; const azul = (p: any) => p.tipo === 'escolha' || p.tipo === 'cor' ? p.ops.findIndex((o: any) => o.v === 'U' || o.cor === 'U' || o.c === 'U') : -1;
  const f = ou(sim, alvoJ(1), azul); const e = cena({ campo: [[0, 'Island'], ...ilhas(3, 1), [1, 'Forest']], mao: [A] }); e.por(0, X); segue(e);
  andaAte(e, 'principal2', loga(ou((p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1, f))); segue(e); resolveTudo(e, loga(f));
  igual(soma(e), 3, 'três Ilhas dele (a minha não conta): ' + JSON.stringify(reserva(e))); igual(Object.keys(reserva(e)).length, 1, 'todas de uma cor');
  // recusou na primeira principal: pode na segunda; já deu mana: não dá de novo no turno
  const roda = (primeira: boolean) => { const e = cena({ campo: [...ilhas(2, 1)], mao: [A] }); e.por(0, X); segue(e);
    meuProximo(e, 'principal1'); segue(e); resolveTudo(e, loga(ou(primeira ? sim : nao, alvoJ(1), azul))); const a = soma(e);
    andaAte(e, 'principal2', loga(ou((p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1, sim, alvoJ(1), azul))); segue(e); resolveTudo(e, loga(ou(sim, alvoJ(1), azul))); return [a, soma(e)]; };
  igual(roda(true), [2, 0], 'deu na primeira: nada na segunda'); igual(roda(false), [0, 2], 'recusei na primeira: dá na segunda');
});

prova('Champions of the Perfect', 'custo adicional: exilar um Elfo seu ou da mão; conjurar criatura: compre; quando sai, o card exilado volta à mão do dono', () => {
  const X = 'Champions of the Perfect'; const flor = terrenos(4, 0, 'Forest'); const s = cena({ campo: flor, mao: [[0, X], A] }); ok(!podeConjurar(s, X), 'sem Elfo não dá para conjurar');
  const m = cena({ campo: flor, mao: [[0, X], [0, LE], A] }); joga(m, X, pega(m, LE)); ok(objN(m, 0, X), 'entrou'); igual(zonaDe(m, LE), 'exilio', 'exilei o Elfo da mão'); igual(pt(m, objN(m, 0, X)), [6, 6]);
  const e = cena({ campo: [...terrenos(6, 0, 'Forest'), ...terrenos(3), [0, LE]], mao: [[0, X], [0, GB], [0, LB], [0, LB], A] }); joga(e, X, pega(e, LE)); ok(objN(e, 0, X) && !objN(e, 0, LE), 'exilei o Elfo do campo'); igual(mao(e), 4, 'conjurar o próprio Campeão não compra');
  joga(e, GB); igual(mao(e), 4, 'conjurei criatura: comprei um'); joga(e, LB, alvoN(e, X, 0)); ok(objN(e, 0, X), '3 de dano não mata o 6/6'); igual(mao(e), 3, 'instantânea não compra'); joga(e, LB, alvoN(e, X, 0)); ok(!objN(e, 0, X), 'morreu'); igual(zonaDe(e, LE), 'mao', 'o Elfo voltou à mão');
});

reprovada("Kozilek's Command", '{X}{C}{C}, escolha dois: Crias; vidência e compra; exilar criatura com VM até X; exilar até X cards de cemitérios', 'o modo de exilar criatura não é oferecido sem criatura de VM 0', () => {
  const X = "Kozilek's Command"; const s = cena({ campo: terrenos(4), mao: [[0, X], A] }); ok(!podeConjurar(s, X), '{C} exige mana incolor');
  const e = cena({ campo: wastes(4), mao: [[0, X], A] }); joga(e, X, ou(modos(0, 1), xIgual(2), alvoJ(0))); const f = fichas(e); igual(f.length, 2, 'duas Crias'); igual(pt(e, f[0]), [0, 1]); ok(sub(e, f[0]).includes('Spawn') && sub(e, f[0]).includes('Eldrazi')); igual(M.coresEntre(e, [f[0]]), []); igual(mao(e), 2, 'vidência e compra 1');
  ok(pacotes(e, f[0]).some((p: any) => p.C === 1) || temOp(e, 'manaEsc', f[0].n), 'sacrificar a Cria dá {C}');
  // exilar criatura (VM até X) e até X cards de cemitérios
  const t = cena({ campo: [...wastes(6), [1, HG], [1, CD]], mao: [[0, X], A] }); noCemit(t, GB, 1); noCemit(t, LB, 1); noCemit(t, SR, 0); noCemit(t, LE, 1); segue(t);
  const l: string[] = []; const feitos: string[] = []; joga(t, X, ou(modos(2, 3), xIgual(4), lista(t, l, (p: any) => { if (p.tipo !== 'alvo') return -1; for (const n of [HG, GB, LB, SR]) { if (feitos.includes(n)) continue; const k = p.ops.findIndex((o: any) => o.o !== undefined && t.objs[o.o].n === n); if (k >= 0) { feitos.push(n); return k; } } return p.ops.findIndex((o: any) => o.a === 'pronto'); })));
  ok(!l.includes(CD), 'VM 6 não é alvo com X 4: ' + l.join(', ')); igual(zonaDe(t, HG), 'exilio', 'o Gigante'); igual([zonaDe(t, GB), zonaDe(t, LB), zonaDe(t, SR)], ['exilio', 'exilio', 'exilio'], 'três cards, de cemitérios diferentes'); igual(zonaDe(t, LE), 'cemiterio', 'o quarto fica');
});

prova('Grove of the Guardian', '{3}{G}{W}, {T}, virar duas criaturas suas, sacrificar: ficha Elemental 8/8 verde e branca com vigilância', () => {
  const X = 'Grove of the Guardian'; const base = [[0, X], ...terrenos(4, 0, 'Forest'), [0, 'Plains']];
  const e = cena({ campo: [...base, [0, GB], [0, HG]], mao: [A] }); ok(pacotes(e, objN(e, 0, X)).some((p: any) => p.C === 1), '{C}'); ativa(e, X); resolveTudo(e, loga(ou(pega(e, GB), pega(e, HG))));
  const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [8, 8]); ok(kw(e, f[0], 'vigilancia'), 'vigilância'); igual(M.coresEntre(e, [f[0]]).slice().sort(), ['G', 'W']); ok(sub(e, f[0]).includes('Elemental')); ok(!objN(e, 0, X), 'sacrificado'); ok(objN(e, 0, GB).virada && objN(e, 0, HG).virada, 'as duas viraram');
  const c = cena({ campo: [...base, [0, GB]], mao: [A] }); ok(!temAtivar(c, X), 'controle: uma criatura só');
});

prova('The Key to the Vault', 'equipar {2}{U}; dano de combate em jogador: olhe esse tanto de cards, pode exilar um não-terreno, o resto vai ao fundo, e conjurá-lo de graça', () => {
  const X = 'The Key to the Vault'; const e = cena({ campo: [[0, X], ...ilhas(3), [0, HG]], mao: [A] }); ativa(e, X); resolveTudo(e, loga(alvoN(e, HG, 0)));
  noGrim(e, CD); noGrim(e, SR); noGrim(e, GB); noGrim(e, LB); segue(e); const visto: string[] = [];
  ataca(e, [HG], ou(sim, (p: any) => { if (['acao', 'alvo', 'bloquear', 'atacar'].includes(p.tipo)) return -1; const ns = p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n); if (p.tipo === 'cavar') visto.push(...ns); const k = p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === SR); return k >= 0 ? k : -1; }));
  igual(vida(e, 1), 37); ok(visto.includes(SR) && !visto.includes(CD), '3 de dano: só os três do topo: ' + visto.join(', ')); ok(objN(e, 0, SR), 'conjurei o Sol Ring de graça: ' + zonaDe(e, SR));
  const g = naZona(e, 0, 'grimorio'); ok(g.indexOf(LB) < 2 && g.indexOf(GB) < 2 && g[g.length - 1] === CD, 'o resto foi ao fundo, o 4º virou o topo');
});

reprovada('The Reality Chip', 'presa a uma criatura: jogue terrenos e conjure mágicas do topo do grimório', 'banco marca como falta jogar do topo', () => {
  const X = 'The Reality Chip'; const e = cena({ campo: [...ilhas(3), [0, GB], ...terrenos(1)], mao: [[0, X], A] }); e.por(0, X); ativa(e, X); resolveTudo(e, loga(alvoN(e, GB, 0))); noGrim(e, LB); segue(e); ok(podeConjurar(e, LB), 'o Raio do topo sai');
});

prova("Etali's Favor", 'encantar criatura sua; entra: descobrir 3; a encantada recebe +1/+1 e atropelar', () => {
  const X = "Etali's Favor"; const e = cena({ campo: [...terrenos(3), [0, HG], [1, GB]], mao: [[0, X], A] }); noGrim(e, LE); noGrim(e, CD); segue(e);
  const l: string[] = []; joga(e, X, ou(lista(e, l, alvoN(e, HG, 0)), sim, (p: any) => p.tipo === 'jogar' ? Math.max(0, p.ops.findIndex((o: any) => o.a !== 'nao' && o.a !== 'nenhum' && o.a !== 'pronto')) : -1));
  ok(!l.includes(GB), 'só criatura sua: ' + l.join(', ')); const h = objN(e, 0, HG); igual(pt(e, h), [4, 4]); ok(kw(e, h, 'atropelar'), 'atropelar'); ok(objN(e, 0, LE), 'descobriu o Elfo (VM 1) e conjurou de graça: ' + zonaDe(e, LE)); igual(zonaDe(e, CD), 'grimorio', 'o Dreadmaw (VM 6) foi ao fundo'); igual(naZona(e, 0, 'grimorio')[0], CD);
});
