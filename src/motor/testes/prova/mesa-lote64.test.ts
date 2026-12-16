// src/motor/testes/prova/mesa-lote64.test.ts — T69 lote 64: as 24 cartas mais jogadas do EDHREC ainda sem prova (lista fixa do FARSEER, de Urborg a Jet Medallion).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes. Cada carta testada em tudo o que o Oracle diz.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1. Apoio: Grizzly Bears (2/2), Hill Giant (3/3), Vampire Nighthawk, Typhoid Rats.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, tipos } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG64;
const loga = (f: (p: any) => number) => (p: any) => { const k = f(p); if (LOG) appendFileSync(LOG, `${p.tipo} -> ${k} :: ${JSON.stringify(p.ops).slice(0, 300)}\n`); return k; };
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const vida = (e: any, j: number) => e.jogs[j].vida;
const nomeOp = (re: RegExp) => (p: any) => p.ops.findIndex((o: any) => re.test(JSON.stringify(o)));
/** anda só até as disparadas irem à pilha, sem sair do passo atual */
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => { const t0 = e.turno.n; ate(e, 'atacar'); igual(e.turno.n, t0, 'o ataque é no mesmo turno'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(loga(f))); };
const passoFinal = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final', f); M.avancar(e); resolveTudo(e, loga(f)); };
const opCompra = (e: any, n = 1, f = (_p: any) => -1) => { M.comprar(e, 1, n); segue(e); resolveTudo(e, loga(f)); };
const ganha = (e: any, q: number, f = (_p: any) => -1) => { M.ganharVida(e, 0, q); segue(e); resolveTudo(e, loga(f)); };
/** passa pelo turno do oponente e para no passo pedido do meu próximo turno */
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao', loga(f)); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, loga(f)); };
const doOponente = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); if (passo !== 'manutencao') andaAte(e, passo, loga(f)); };
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, loga(f)); };
/** conjura pelo custo normal (normal = true) ou pelo alternativo, quando a carta oferece os dois */
const jogaCusto = (e: any, n: string, normal: boolean, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && !!o.normal === normal); resolveTudo(e, loga(f)); };
/** não ataca: fecha a declaração de atacantes vazia */
const semAtacar = (e: any) => { ate(e, 'atacar'); fecha(e, 'atacar'); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
const temAtivar = (e: any, n: string) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const tipoEsc = (re: RegExp) => (p: any) => /tipo|escolh/i.test(p.tipo) ? Math.max(0, nomeOp(re)(p)) : -1;
const oponenteConjura = (e: any, nome: string, ilhas = 4) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < ilhas; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; e.perg && e.perg.j !== 0 && e.pilha.length && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
};

const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const A: any = [0, 'Ornithopter'];
const tesouros = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Treasure');
const bears = (e: any, j = 0) => objN(e, j, 'Grizzly Bears');
/** quem o oponente pode pôr para bloquear quando eu ataco com `quem` */
const bloqueadores = (e: any, quem: string[]) => { let r: string[] = []; ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; r = p.ops.filter((o: any) => o.a !== 'pronto').map((o: any) => e.objs[o.id ?? o.b ?? o.o]?.n); return p.ops.findIndex((o: any) => o.a === 'pronto'); }); return r; };
const inicioCombate = (e: any, f = (_p: any) => -1) => { andaAte(e, 'inicioCombate', f); M.avancar(e); resolveTudo(e, loga(f)); };

const entra = (e: any, j: number, n: string, f = (_p: any) => -1) => { const o = e.por(j, n); segue(e); resolveTudo(e, loga(f)); return o; };
const temOp = (e: any, a: string, n: string) => !!e.perg && e.perg.ops.some((o: any) => o.a === a && e.objs[o.id]?.n === n);
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const modos = (...ms: number[]) => (p: any) => { if (p.tipo !== 'modo') return -1; const k = p.ops.findIndex((o: any) => ms.includes(o.m)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const xIgual = (x: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.x === x || o.v === x || o.n === x) : -1;
const paga = (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'pagar') : -1;
const quantos = (e: any, j: number, n: string) => noCampo(e, j).filter((x: string) => x === n).length;
const KF = "Kiora's Follower";
const esc = (tipo: string) => ({ obj: { escolha: { tipo } } });
/** no turno do oponente, passa até a prioridade ser minha */
const minhaVez = (e: any) => { if (!e.perg) M.avancar(e); for (let g = 0; e.perg && !(e.perg.j === 0 && e.perg.tipo === 'acao') && g < 12; g++) M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => !!x.perg && x.perg.j === 0); ok(e.perg && e.perg.j === 0, 'prioridade minha'); };
const turnoDele = (e: any) => { e.turno.ativo = 1; e.perg = null; minhaVez(e); igual(e.turno.ativo, 1, 'turno do oponente'); };
/** ativa a habilidade de índice k (posição no texto) */
const ativaK = (e: any, n: string, k: number) => { if (!e.perg) M.avancar(e); const i = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === n && o.k === k); ok(i >= 0, `habilidade ${k} de ${n} não oferecida: ` + JSON.stringify(e.perg.ops).slice(0, 300)); const { passo, n: t } = e.turno; M.responder(e, i, (x: any) => x.turno.passo !== passo || x.turno.n !== t); };
const temAtivarK = (e: any, n: string, k: number) => { if (!e.perg) M.avancar(e); return e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n && o.k === k); };
const umAlvo = (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.o !== undefined || o.p !== undefined || o.id !== undefined)) : -1;
const criaturas = (e: any, j: number) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && M.temTipo(e, o, 'Creature')).map((o: any) => o.n).sort();
/** o oponente conjura `nome` no turno dele com n terrenos; f responde os alvos */
const oponenteMira = (e: any, nome: string, terreno: string, n: number, f: (p: any) => number) => { e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < n; i++) e.por(1, terreno); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome); resolveTudo(e, loga(f)); };


const GM = 'Gold Myr', OR = 'Ornithopter', SR = 'Sol Ring', HG = 'Hill Giant', GB = 'Grizzly Bears';
const terras = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && M.temTipo(e, o, 'Land'));
const sub = (e: any, o: any) => M.dadoDe(e, o).sub || [];
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const comBloqueio = (e: any, quem: string[]) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1); };
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const entraVirado = (campo: any[], n: string, mais: any[] = [], f = (_p: any) => -1) => { const e = cena({ campo, mao: [[0, n], ...mais, A] }); e.turno.feito = false; jogaTerreno(e, n, f); const o = objN(e, 0, n); ok(o, n + ' entrou'); return [!!o.virada, e] as [boolean, any]; };
const ciclar = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'mao'); resolveTudo(e); };
/** terreno que entra virado e dá as cores cs */
const viradoCom = (n: string, cs: string[], f = (_p: any) => -1) => { const [v, e] = entraVirado([], n, [], f); igual(v, true, 'entra virado'); const o = objN(e, 0, n); o.virada = false; ok(tem(pacotes(e, o), ...cs), cs.join('/') + ': ' + JSON.stringify(pacotes(e, o))); return e; };
const escolhe = (e: any, ...ns: string[]) => (p: any) => { if (['acao', 'alvo', 'talvez', 'modo', 'bloquear', 'atacar'].includes(p.tipo)) return -1; const k = p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && ns.includes(e.objs[i]?.n))); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const soC = (ps: any[], q: number) => ps.length === 1 && ps[0].C === q && ['W', 'U', 'B', 'R', 'G'].every(c => !ps[0][c]);
const ehArtCriatura = (e: any, o: any) => M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature');

const CD = 'Colossal Dreadmaw', LB = 'Lightning Bolt', GG = 'Giant Growth';
const HH = 'Helpful Hunter', CS = 'Cloudkin Seer', KH = 'Kalonian Hydra';
/** conjura escolhendo o custo cheio (iminente = false) ou o iminente */
const jogaOpc = (e: any, n: string, iminente: boolean, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, loga(ou((p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !!o.v?.iminente === iminente) : -1, f))); };
/** eu ataco e o oponente tenta bloquear uma vez com o primeiro que puder; depois fecha */
const tentaBloqueio = (e: any, quem: string[]) => { let n = 0; ate(e, 'atacar'); for (const a of quem) atacaCom(e, objN(e, 0, a)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; const k = p.ops.findIndex((o: any) => o.a === 'bloquear'); return k >= 0 && n++ === 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); }); };
const tempo = (o: any) => (o.marc as any)?.time || 0;
const doGrimorio = (e: any, n: string) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => ['conjurar', 'terreno'].includes(o.a) && e.objs[o.id].n === n && e.objs[o.id].zona === 'grimorio'); };

const WK = 'White Knight', EX = 'Exsanguinate';
const DV = 'Divination', AS = 'Asceticism', GP = 'Ghostly Prison', AC = 'Authority of the Consuls', PV = 'Prava of the Steel Legion';
const reserva = (e: any) => JSON.stringify(e.jogs[0].reserva);
const marc = (o: any, t: string) => (o.marc as any)?.[t] || 0;
/** saga: anda até o capítulo seguinte no meu próximo turno */
const capitulo = (e: any, f = (_p: any) => -1) => { if (e.turno.ativo === 0) { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); } andaAte(e, 'compra'); andaAte(e, 'manutencao', loga(f)); igual(e.turno.ativo, 0, 'meu turno'); andaAte(e, 'principal1', loga(f)); segue(e); resolveTudo(e, loga(f)); };

const VN = 'Vampire Nighthawk', RW = 'Realmwalker', SV = 'Selfless Savior';
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');

const AM = 'Archaeomancer', BD = 'Balefire Dragon', PD = 'Path of Discovery';
/** o oponente conjura `nome` (custo 0) no turno dele e a cena para na principal1 dele */
const eleConjura = (e: any, nome: string) => { e.por(1, nome, { zona: 'mao' }); e.turno.ativo = 1; e.perg = null; const para = (x: any) => !!x.perg || x.turno.passo !== 'principal1'; M.avancar(e, para);
  for (let g = 0; g < 10 && e.perg && e.turno.ativo === 1 && e.turno.passo === 'principal1' && !objN(e, 1, nome); g++) { const c = e.perg.ops.findIndex((o: any) => o.a === 'conjurar'); M.responder(e, c >= 0 ? c : e.perg.ops.findIndex((o: any) => o.a === 'passar'), para); if (!e.perg) M.avancar(e, para); } ok(objN(e, 1, nome), 'ele conjurou ' + nome); };


const MS = 'Muscle Sliver', CT = 'Counterspell', PP = 'Prodigal Pyromancer';
/** conjuro `nome`; o oponente (duas Ilhas e Counterspell na mão) tenta anular. Devolve se ele conseguiu mirar a mágica */
const eleAnula = (e: any, nome: string) => { e.por(1, CT, { zona: 'mao' }); M.avancar(e); conj(e, nome);
  for (let g = 0; e.perg && e.perg.j !== 1 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  const pode = !!e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === CT);
  if (pode) respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === CT); resolveTudo(e); return pode; };
const ILHAS: any[] = [[1, 'Island'], [1, 'Island']];

/** no turno dele, o oponente ativa a habilidade (não de mana) de `nome`; f responde o resto */
const eleAtiva = (e: any, nome: string, f = (_p: any) => -1) => { e.turno.ativo = 1; e.perg = null; M.avancar(e, (x: any) => !!x.perg); let fez = false;
  for (let g = 0; !fez && e.perg && g < 20; g++) { const k = e.perg.j === 1 && e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === nome) : -1; if (k >= 0) fez = true;
    M.responder(e, k >= 0 ? k : Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => !!x.perg); if (!e.perg) M.avancar(e, (x: any) => !!x.perg); }
  ok(fez, 'ele ativou ' + nome); resolveTudo(e, loga(f)); };
beforeEach((ctx: any) => { if (LOG) appendFileSync(LOG, '=== ' + ctx.task.name.slice(0, 40) + '\n'); });
const jogaFace = (e: any, n: string, face: number | undefined, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, loga(f)); };
const terrenoFace = (e: any, n: string, face: number | undefined, f = (_p: any) => -1) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, loga(f)); return e.objs[e.campo[e.campo.length - 1]]; };
/** fixa o resultado do d20 enquanto fn roda */
const comDado = (v: number, fn: () => void) => { const a = M.aleat; M.aleat = () => (v - 0.5) / 20; try { fn(); } finally { M.aleat = a; } };
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const temConjDe = (e: any, n: string, zona: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && e.objs[o.id].zona === zona); };
const conjDe = (e: any, n: string, zona: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && e.objs[o.id].zona === zona); resolveTudo(e, loga(f)); };
const leal = (o: any) => marc(o, 'loyalty') || o.leal;
const poeLeal = (o: any, v: number) => { if (o.marc && o.marc.loyalty !== undefined) o.marc.loyalty = v; else o.leal = v; };
const alvoId = (id: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === id) : -1;
const atacaTodos = (e: any, os: any[], f = (_p: any) => -1) => { const t0 = e.turno.n; ate(e, 'atacar'); igual(e.turno.n, t0, 'o ataque é no mesmo turno'); for (const o of os) atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(loga(f))); };
const todos = (e: any, j: number, n: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && o.n === n);
/** as opções do oponente quando a prioridade é dele */
const opsDele = (e: any) => { e.perg = null; M.avancar(e, (x: any) => !!x.perg); for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => !!x.perg && x.perg.j === 1); return e.perg && e.perg.j === 1 ? e.perg.ops : []; };
const soma = (e: any) => Object.values(e.jogs[0].reserva).reduce((a: number, b: any) => a + (Number(b) || 0), 0);
const cores = (e: any, o: any) => M.coresEntre(e, [o]).slice().sort();
const jogaPresente = (e: any, n: string, presente: boolean, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, loga(ou((p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !!o.v?.presente === presente) : -1, f))); };
/** anda até o oponente ter a prioridade na principal1 dele e devolve as opções dele */
const naPrincipalDele = (e: any) => { for (let g = 0; g < 80 && !e.fim; g++) { if (!e.perg) { M.avancar(e, (x: any) => !!x.perg); if (!e.perg) break; } const p = e.perg; if (e.turno.ativo === 1 && e.turno.passo === 'principal1' && p.j === 1 && p.tipo === 'acao') return p.ops;
  const k = p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : M.agenteBasico()(e, p); M.responder(e, Math.max(0, k), (x: any) => !!x.perg); } throw new Error('não chegou na principal1 do oponente'); };
/** como o meuProximo, mas serve também quando a cena já entrou no turno do oponente */
const meuProx = (e: any, passo: string, f = (_p: any) => -1) => { if (e.turno.ativo === 0) andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); if (e.turno.passo === 'manutencao') andaAte(e, 'compra'); andaAte(e, 'manutencao', loga(f)); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, loga(f)); };
const LE = 'Llanowar Elves', K = 'Krenko, Mob Boss';

const veneno = (e: any, j: number) => e.jogs[j].veneno || 0;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1;
const TR = 'Typhoid Rats', GD = 'Goblin Guide', MC = 'Madcap Skills', DF = 'Dragon Fodder';

const SK = 'Shock', FB = 'Fireball', DP = 'Dispatch', FL = 'Faithless Looting', RS = 'Reassembling Skeleton', UD = 'Underworld Dreams', DK = 'Dictate of Kruphix', PY = 'Phyrexian Arena', BR = 'Burglar Rat';
const cemitDe = (e: any, j: number) => naZona(e, j, 'cemiterio');
/** escolhe os alvos de nome em ns (um de cada vez) e depois fecha */
const alvos = (e: any, ...ns: string[]) => (p: any) => { if (p.tipo !== 'alvo') return -1; const k = p.ops.findIndex((q: any) => q.o !== undefined && ns.includes(e.objs[q.o].n)); return k >= 0 ? k : p.ops.findIndex((q: any) => q.a === 'pronto'); };
/** no combate, com a prioridade minha: anda até poder conjurar `n` */
const ateConjurar = (e: any, n: string) => { for (let g = 0; g < 12 && e.perg && e.turno.passo !== 'principal2'; g++) { if (e.perg.tipo === 'acao' && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n)) return true; M.responder(e, e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'passar') : Math.max(0, M.agenteBasico()(e, e.perg)), (x: any) => !!x.perg); } return false; };
/** conjura a Fireball com o maior X oferecido (devolve esse X) no jogador 1 */
const bolaMax = (e: any) => { let mx = -1; joga(e, FB, (p: any) => { if (p.tipo === 'x') { mx = Math.max(...p.ops.map((o: any) => o.v ?? -1)); return p.ops.findIndex((o: any) => o.v === mx); } return ou(alvoJ(1), (q: any) => q.tipo === 'alvo' ? q.ops.findIndex((o: any) => o.a === 'pronto') : -1)(p); }); return mx; };
const bola = (e: any, x: number) => joga(e, FB, ou(xIgual(x), alvoJ(1), (q: any) => q.tipo === 'alvo' ? q.ops.findIndex((o: any) => o.a === 'pronto') : -1));

const semAtq = (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const naMaoDe = (e: any, j: number, n: string) => e.por(j, n, { zona: 'mao' });
const SE = 'Sram, Senior Edificer', JB = 'Jace Beleren', LW = 'Lord Windgrace', QM = 'Queen Marchesa';
const terrasDe = (e: any, j: number) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && M.temTipo(e, o, 'Land'));
const pronto = (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((q: any) => q.a === 'pronto') : -1;
const venci = (e: any) => !!e.fim && (e.fim.vencedor === 0 || e.fim.v === 0);
const cincoCores = ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest'].map(n => [0, n]);

const SC = 'Storm Crow', CM = 'Careening Mine Cart', GH = 'Gilded Ghoda', DB = 'Daily Bugle Newspaper', DO = 'Dori, Bearer of Friends', VK = 'Vulshok Morningstar';
/** tripular ou selar: ativa e vira a criatura `quem` */
const tripula = (e: any, v: string, quem: string) => { (e as any).perg = null; ativa(e, v); resolveTudo(e, loga(pega(e, quem))); };
const zonaDe = (e: any, n: string) => (Object.values(e.objs).find((x: any) => x.n === n) as any)?.zona;
const listaAlvos = (e: any, guarda: string[], f: (p: any) => number) => (p: any) => { if (p.tipo === 'alvo' && !guarda.length) guarda.push(...p.ops.filter((q: any) => q.o !== undefined).map((q: any) => e.objs[q.o].n)); return f(p); };

const opsLeal = (e: any, n: string) => { M.avancar(e); return e.perg.ops.map((o: any, i: number) => [o, i]).filter(([o]: any) => (o.a === 'ativar' || o.a === 'mana') && e.objs[o.id].n === n); };
const ativaLeal = (e: any, n: string, l: number) => { const ks = opsLeal(e, n).filter(([o]: any) => M.atvDe(e, e.objs[o.id])[o.k]?.lealdade === l); ok(ks.length, `lealdade ${l} não oferecida`); M.responder(e, ks[0][1], () => false); };
const UP = 'The Unluckiest Planeswalker', SRAM = 'Sram, Senior Edificer';
const corR = (q: any) => q.tipo === 'escolha' ? q.ops.findIndex((o: any) => o.v === 'R') : -1;
const corG = (q: any) => q.tipo === 'escolha' ? q.ops.findIndex((o: any) => o.v === 'G') : -1;
const exilado = (e: any, n: string) => Object.values<any>(e.objs).some((o: any) => o.n === n && o.zona === 'exilio');
/** conjuro `nome` mirando o oponente; ele (duas Ilhas e Counterspell) tenta anular. Devolve se pôde */
const eleAnulaAlvo = (e: any, nome: string) => { e.por(1, CT, { zona: 'mao' }); M.avancar(e); conj(e, nome); if (e.perg && e.perg.tipo === 'alvo') M.responder(e, alvoJ(1)(e.perg), (x: any) => !!x.perg);
  for (let g = 0; e.perg && e.perg.j !== 1 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  const pode = !!e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === CT);
  if (pode) respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === CT); resolveTudo(e); return pode; };
const naMaoTem = (e: any, n: string, j = 0) => naZona(e, j, 'mao').includes(n);


const FS = 'Fauna Shaman';
/** ataca parando em cada pergunta (o andaAte deixa o agente responder as do meio do combate) */
const atacaPerg = (e: any, quem: string[], f: (p: any) => number) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); const para = (x: any) => !!x.perg || x.turno.passo === 'principal2';
  for (let g = 0; g < 200 && e.turno.passo !== 'principal2' && !e.fim; g++) { if (!e.perg) { M.avancar(e, para); continue; } const p = e.perg; const k = p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
    M.responder(e, k >= 0 ? k : M.agenteBasico()(e, p), para); } };
const morre = (e: any, o: any, f = (_p: any) => -1) => { M.mover(e, o.id, 'cemiterio'); segue(e); resolveTudo(e, loga(f)); };
const espiritos = (e: any) => fichas(e).filter((o: any) => sub(e, o).includes('Spirit'));

const pacJ = (e: any, j: number, o: any) => M.fontesDeMana(e, j).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const atvMana = (e: any, o: any, cor: string) => { const fo = M.fontesDeMana(e, 0).find((x: any) => x.id === o.id); ok(fo, o.n + ' é fonte'); const k = fo.pacotes.findIndex((p: any) => p[cor] >= 1); ok(k >= 0, cor + ' em ' + JSON.stringify(fo.pacotes)); M.ativarMana(e, 0, o.id, fo.k, k); };
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain';
const topo = (e: any, j = 0) => { const g = e.jogs[j].zonas.grimorio; return e.objs[g[g.length - 1]].n; };
const pagaVida = (p: any) => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => o.a === 'pagar') : -1;
const naoVida = (p: any) => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1;

// ---------- terrenos ----------
prova('Urborg, Tomb of Yawgmoth', 'cada terreno (de todos) é um Pântano além dos outros tipos', () => {
  const X = 'Urborg, Tomb of Yawgmoth'; const e = cena({ campo: [[0, X], [0, MT], [1, FO]], mao: [A] }); const mt = objN(e, 0, MT), fo = objN(e, 1, FO);
  ok(sub(e, mt).includes('Swamp') && sub(e, mt).includes('Mountain'), 'a Montanha é Pântano e segue Montanha: ' + sub(e, mt)); ok(sub(e, fo).includes('Swamp'), 'a Floresta dele também');
  ok(tem(pacotes(e, mt), 'B', 'R'), 'a Montanha dá {B} ou {R}: ' + JSON.stringify(pacotes(e, mt))); ok(tem(pacJ(e, 1, fo), 'B', 'G'), 'a Floresta dele dá {B}'); ok(tem(pacotes(e, objN(e, 0, X)), 'B'), 'a própria Urborg dá {B}');
  const c = cena({ campo: [[0, MT]], mao: [A] }); ok(!tem(pacotes(c, objN(c, 0, MT)), 'B'), 'controle: sem Urborg a Montanha não dá {B}');
});
prova('Temple of the False God', '{T}: {C}{C}, só com cinco ou mais terrenos', () => {
  const X = 'Temple of the False God'; const e = cena({ campo: [[0, X], ...terrenos(3)], mao: [A] }); igual(pacotes(e, objN(e, 0, X)).length, 0, 'quatro terrenos: não ativa');
  const c = cena({ campo: [[0, X], ...terrenos(4)], mao: [A] }); ok(soC(pacotes(c, objN(c, 0, X)), 2), 'cinco terrenos: {C}{C}: ' + JSON.stringify(pacotes(c, objN(c, 0, X))));
  atvMana(c, objN(c, 0, X), 'C'); igual(c.jogs[0].reserva.C, 2, 'dois incolores na reserva');
});
prova('City of Brass', '{T}: uma mana de qualquer cor; sempre que for virada, causa 1 de dano a você', () => {
  const X = 'City of Brass'; const e = cena({ campo: [[0, X]], mao: [A] }); const o = objN(e, 0, X); ok(tem(pacotes(e, o), 'W', 'U', 'B', 'R', 'G'), 'cinco cores: ' + JSON.stringify(pacotes(e, o)));
  atvMana(e, o, 'G'); segue(e); resolveTudo(e); igual(vida(e, 0), 39, 'virou para mana: 1 de dano'); igual(e.jogs[0].reserva.G, 1);
  const c = cena({ campo: [[0, X], [0, FO]], mao: [[0, GB], A] }); joga(c, GB); ok(bears(c), 'o Urso entrou'); igual(vida(c, 0), 39, 'virada pelo pagamento automático: 1 de dano');
  const d = cena({ campo: [[0, X]], mao: [A] }); M.virarObj(d, objN(d, 0, X)); segue(d); resolveTudo(d); igual(vida(d, 0), 39, 'virada sem ser por mana também dá dano');
});
for (const [X, cs] of [['Deserted Beach', ['W', 'U']], ['Haunted Ridge', ['B', 'R']]] as [string, string[]][])
  prova(X, 'entra virado a menos que você controle dois ou mais outros terrenos; {T}: ' + cs.join(' ou '), () => {
    const [v1] = entraVirado([[0, 'Wastes']], X); igual(v1, true, 'um outro terreno: entra virado');
    const [v2, e] = entraVirado([[0, 'Wastes'], [0, 'Wastes']], X); igual(v2, false, 'dois outros: entra desvirado'); ok(tem(pacotes(e, objN(e, 0, X)), ...cs), cs.join('/'));
    const [v3] = entraVirado([[0, 'Wastes'], [1, 'Wastes'], [1, 'Wastes']], X); igual(v3, true, 'terrenos do oponente não contam');
  });
prova('Sea of Clouds', 'entra virado a menos que você tenha dois ou mais oponentes; {T}: {W} ou {U}', () => {
  const X = 'Sea of Clouds'; const [v, e] = entraVirado([], X); igual(v, true, 'um oponente: virado'); ok(tem(pacotes(e, Object.assign(objN(e, 0, X), { virada: false })), 'W', 'U'), '{W}/{U}');
  const t = cena({ jogs: 3, mao: [[0, X], A] }); t.turno.feito = false; jogaTerreno(t, X); igual(!!objN(t, 0, X).virada, false, 'dois oponentes: desvirado');
});
prova('Mystic Sanctuary', 'é Ilha; entra virado a menos que você controle três ou mais outras Ilhas; entrando desvirado, pode pôr instantânea/feitiço do seu cemitério no topo', () => {
  const X = 'Mystic Sanctuary'; const [v, e] = entraVirado([[0, IS], [0, IS]], X, [], sim); igual(v, true, 'duas outras Ilhas: virado'); ok(sub(e, objN(e, 0, X)).includes('Island'), 'é Ilha');
  const a = cena({ campo: terrenos(3, 0, IS), mao: [[0, X], A] }); noCemit(a, LB); noCemit(a, GB); a.turno.feito = false; const l: string[] = []; jogaTerreno(a, X, listaAlvos(a, l, ou(sim, alvoN(a, LB))));
  igual(!!objN(a, 0, X).virada, false, 'três outras: desvirado'); igual(topo(a), LB, 'o Raio foi ao topo'); ok(!l.includes(GB), 'criatura não é alvo: ' + l);
  const b = cena({ campo: terrenos(3, 0, IS), mao: [[0, X], A] }); noCemit(b, LB); b.turno.feito = false; jogaTerreno(b, X, nao); ok(cemit(b).includes(LB), '"pode": recusou, o Raio fica');
  const c = cena({ campo: terrenos(2, 0, IS), mao: [[0, X], A] }); noCemit(c, LB); c.turno.feito = false; jogaTerreno(c, X, ou(sim, alvoN(c, LB))); ok(cemit(c).includes(LB), 'entrou virado: sem gatilho');
});
prova('Prismatic Vista', '{T}, pague 1 de vida, sacrifique: busca um terreno básico e põe no campo; embaralha', () => {
  const X = 'Prismatic Vista'; const e = cena({ campo: [[0, X]], mao: [A] }); noGrim(e, FO); noGrim(e, 'City of Brass'); const l: string[] = [];
  ativa(e, X); resolveTudo(e, loga((p: any) => { if (p.tipo !== 'acao' && p.ops.some((o: any) => o.id !== undefined)) l.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n)); return escolhe(e, FO)(p); }));
  igual(vida(e, 0), 39, '1 de vida'); ok(!objN(e, 0, X), 'sacrificada'); ok(cemit(e).includes(X)); const f = objN(e, 0, FO); ok(f, 'a Floresta entrou'); ok(!f.virada, 'desvirada'); ok(!l.includes('City of Brass'), 'não-básico não é opção: ' + [...new Set(l)]);
});
prova('Cabal Coffers', '{2}, {T}: {B} por Pântano seu', () => {
  const X = 'Cabal Coffers'; const e = cena({ campo: [[0, X], ...terrenos(3, 0, SW)], mao: [[0, 'Gray Merchant of Asphodel'], A] }); ok(!podeConjurar(e, 'Gray Merchant of Asphodel'), 'três Pântanos: 2 pagam, Coffers dá {B}{B}{B}, sobra 1 = 4, Gray Merchant custa 5');
  const c = cena({ campo: [[0, X], ...terrenos(4, 0, SW)], mao: [[0, 'Gray Merchant of Asphodel'], A] }); ok(podeConjurar(c, 'Gray Merchant of Asphodel'), 'quatro Pântanos: 2 pagam, {B}x4, sobram 2 = 6');
  const u = cena({ campo: [[0, X], [0, 'Urborg, Tomb of Yawgmoth'], [0, MT], [0, MT]], mao: [[0, 'Gray Merchant of Asphodel'], A] }); ok(podeConjurar(u, 'Gray Merchant of Asphodel'), 'com Urborg: quatro Pântanos (Coffers incluso), duas Montanhas pagam: {B}x4 + Urborg = 5');
  const s = cena({ campo: [[0, X], [0, MT], [0, MT], [0, SW]], mao: [[0, 'Sign in Blood'], A] }); ok(!podeConjurar(s, 'Sign in Blood'), 'controle: um Pântano dá só {B}, sem o segundo {B}');
});
prova('Takenuma, Abandoned Mire', '{T}: {B}; canalizar {3}{B}, descarte: moe três e devolve criatura/planeswalker do cemitério à mão; {1} a menos por lendária criatura sua', () => {
  const X = 'Takenuma, Abandoned Mire'; const e = cena({ campo: [[0, X]], mao: [A] }); ok(tem(pacotes(e, objN(e, 0, X)), 'B'), '{B}');
  const c = cena({ campo: terrenos(4, 0, SW), mao: [[0, X], A] }); noCemit(c, HG); noCemit(c, LB); noCemit(c, JB); const l: string[] = []; const g0 = naZona(c, 0, 'grimorio').length;
  M.avancar(c); respE(c, (o: any) => o.a === 'ativar' && c.objs[o.id].n === X && c.objs[o.id].zona === 'mao'); resolveTudo(c, loga((p: any) => { if (p.tipo !== 'acao') l.push(...p.ops.filter((o: any) => o.id !== undefined || o.o !== undefined).map((o: any) => c.objs[o.id ?? o.o].n)); return escolhe(c, JB)(p); }));
  igual(naZona(c, 0, 'grimorio').length, g0 - 3, 'moeu três'); ok(naMaoTem(c, JB), 'o Jace (planeswalker) voltou à mão'); ok(cemit(c).includes(X), 'Takenuma descartada'); ok(!l.includes(LB), 'o Raio não é opção: ' + [...new Set(l)]); ok(l.includes(HG), 'o Gigante era opção');
  const k = cena({ campo: [...terrenos(3, 0, SW), [0, K]], mao: [[0, X], A] }); noCemit(k, HG); M.avancar(k); ok(k.perg.ops.some((o: any) => o.a === 'ativar' && k.objs[o.id].n === X), 'com uma lenda, {2}{B} basta (três Pântanos)');
  const n = cena({ campo: [...terrenos(3, 0, SW), [0, GB]], mao: [[0, X], A] }); noCemit(n, HG); M.avancar(n); ok(!n.perg.ops.some((o: any) => o.a === 'ativar' && n.objs[o.id].n === X), 'controle: sem lenda, três Pântanos não pagam {3}{B}');
});
prova('Fell the Profane', 'destrói criatura ou planeswalker alvo // Fell Mire: ao entrar, pague 3 de vida ou entra virado; {T}: {B}', () => {
  const X = 'Fell the Profane'; const e = cena({ campo: [...terrenos(4, 0, SW), [1, HG], [1, JB]], mao: [[0, X], A] }); joga(e, X, alvoN(e, JB, 1)); ok(!objN(e, 1, JB), 'o Jace dele morreu'); ok(cemitDe(e, 1).includes(JB));
  const c = cena({ campo: [...terrenos(4, 0, SW), [1, HG]], mao: [[0, X], A] }); joga(c, X, alvoN(c, HG, 1)); ok(!objN(c, 1, HG), 'o Gigante dele morreu');
  const t = cena({ mao: [[0, X], A] }); const o = terrenoFace(t, X, 0, pagaVida); igual(vida(t, 0), 37, 'pagou 3'); ok(!o.virada, 'entrou desvirado'); ok(tem(pacotes(t, o), 'B'), '{B}: ' + JSON.stringify(pacotes(t, o)));
  const u = cena({ mao: [[0, X], A] }); const p = terrenoFace(u, X, 0, naoVida); igual(vida(u, 0), 40, 'não pagou'); ok(p.virada, 'entrou virado');
});

// ---------- mágicas ----------
prova('Malakir Rebirth', 'escolhe criatura alvo; você perde 2; até o fim do turno, quando ela morrer, volta virada sob o controle do dono // Malakir Mire: entra virado; {T}: {B}', () => {
  const X = 'Malakir Rebirth'; const e = cena({ campo: [[0, SW], [0, GB], [1, HG]], mao: [[0, X], A] }); joga(e, X, alvoN(e, GB, 0)); igual(vida(e, 0), 38, 'perdi 2');
  morre(e, bears(e)); const b = bears(e); ok(b, 'o Urso voltou'); ok(b.virada, 'virado'); morre(e, bears(e)); ok(!bears(e), 'é outro objeto: a segunda morte não volta');
  const d = cena({ campo: [[0, SW], [1, HG]], mao: [[0, X], A] }); joga(d, X, alvoN(d, HG, 1)); morre(d, objN(d, 1, HG)); ok(objN(d, 1, HG), 'criatura dele volta sob o controle dele (dono)');
  const t = cena({ campo: [[0, SW], [0, GB]], mao: [[0, X], A] }); joga(t, X, alvoN(t, GB, 0)); doOponente(t, 'principal1'); morre(t, bears(t)); ok(!bears(t), 'no turno seguinte já acabou: não volta');
  const l = cena({ mao: [[0, X], A] }); const o = terrenoFace(l, X, 0); ok(o.virada, 'Malakir Mire entra virado'); o.virada = false; ok(tem(pacotes(l, o), 'B'), '{B}');
});
prova('Sign in Blood', 'jogador alvo compra duas e perde 2 de vida', () => {
  const X = 'Sign in Blood'; const e = cena({ campo: terrenos(2, 0, SW), mao: [[0, X], A] }); const m0 = mao(e); joga(e, X, alvoJ(0)); igual(mao(e), m0 + 1, 'saiu a Sign, entraram duas'); igual(vida(e, 0), 38);
  const o = cena({ campo: terrenos(2, 0, SW), mao: [[0, X], A] }); const m1 = mao(o, 1); joga(o, X, alvoJ(1)); igual(mao(o, 1), m1 + 2, 'o oponente comprou duas'); igual(vida(o, 1), 38, 'e perdeu 2'); igual(vida(o, 0), 40);
});
prova('Exsanguinate', 'cada oponente perde X; você ganha o que eles perderam', () => {
  const X = 'Exsanguinate'; const e = cena({ jogs: 3, campo: terrenos(5, 0, SW), mao: [[0, X], A] }); joga(e, X, xIgual(3)); igual([vida(e, 1), vida(e, 2)], [37, 37], 'X = 3 em cada'); igual(vida(e, 0), 46, 'ganhei 6');
  const d = cena({ campo: terrenos(4, 0, SW), mao: [[0, X], A] }); joga(d, X, xIgual(2)); igual(vida(d, 1), 38); igual(vida(d, 0), 42);
});
prova('Unexpected Windfall', 'custo adicional: descarte uma carta; compra duas e cria dois Tesouros', () => {
  const X = 'Unexpected Windfall'; const e = cena({ campo: terrenos(4), mao: [[0, X], [0, GB], A] }); joga(e, X, escolhe(e, GB)); ok(cemit(e).includes(GB), 'descartei o Urso'); igual(mao(e), 3, 'Ornithopter + duas compradas'); igual(tesouros(e).length, 2, 'dois Tesouros');
  ok(M.temTipo(e, tesouros(e)[0], 'Artifact'), 'Tesouro é artefato');
  const s = cena({ campo: terrenos(4), mao: [[0, X]] }); ok(!podeConjurar(s, X), 'sem outra carta na mão não dá para pagar o descarte');
});
prova('Deadly Rollick', 'se você controla um comandante, pode conjurar sem pagar; exila criatura alvo', () => {
  const X = 'Deadly Rollick'; const e = cena({ campo: [[1, HG]], mao: [[0, X], A] }); ok(!podeConjurar(e, X), 'sem comandante e sem mana: não');
  const o = cena({ campo: [[1, HG]], mao: [[0, X], A] }); o.por(1, VN).cmd = true; ok(!podeConjurar(o, X), 'comandante do oponente não vale');
  const c = cena({ campo: [[1, HG]], mao: [[0, X], A] }); c.por(0, GB).cmd = true; ok(podeConjurar(c, X), 'com comandante no campo: grátis'); joga(c, X, alvoN(c, HG, 1)); ok(exilado(c, HG), 'o Gigante foi exilado (não ao cemitério)');
  const z = cena({ cmd: [K], campo: [[1, HG]], mao: [[0, X], A] }); ok(!podeConjurar(z, X), 'comandante na zona de comando não é "controlar"');
  const p = cena({ campo: [...terrenos(4, 0, SW), [1, HG]], mao: [[0, X], A] }); joga(p, X, alvoN(p, HG, 1)); ok(exilado(p, HG), 'pagando {3}{B} também');
});
prova('Worldly Tutor', 'busca uma criatura, revela, embaralha e põe no topo', () => {
  const X = 'Worldly Tutor'; const e = cena({ campo: [[0, FO]], mao: [[0, X], A] }); noGrim(e, HG); noGrim(e, LB); for (let i = 0; i < 4; i++) noGrim(e, 'Wastes'); const l: string[] = [];
  joga(e, X, loga((p: any) => { if (p.tipo !== 'acao') l.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n)); return escolhe(e, HG)(p); }));
  igual(topo(e), HG, 'o Gigante está no topo'); ok(!l.includes(LB), 'o Raio não é opção: ' + [...new Set(l)]); igual(naZona(e, 0, 'grimorio').length, 36, 'nada saiu');
  M.comprar(e, 0, 1); ok(naMaoTem(e, HG), 'a próxima compra é o Gigante');
});
reprovada('Mana Drain', 'anula mágica alvo; no começo da sua próxima fase principal, adiciona {C} igual ao valor de mana dela', 'com mágica de X o {C} sai errado: Exsanguinate X=3 anulado (valor de mana na pilha 5) dá {C}{C} na minha principal, não 5; o motor conta o valor impresso (X = 0), 202.3e manda contar o X escolhido', () => {
  const X = 'Mana Drain'; const e = cena({ campo: terrenos(2, 0, IS), mao: [[0, X]] }); oponenteConjura(e, DV, 3); conj(e, X); resolveTudo(e, loga(umAlvo)); ok(cemitDe(e, 1).includes(DV), 'a Divination foi anulada'); igual(mao(e, 1), 0, 'ele não comprou');
  for (let g = 0; g < 80 && !(e.turno.ativo === 0 && e.turno.passo === 'principal1'); g++) { if (!e.perg) M.avancar(e, (x: any) => !!x.perg || (x.turno.ativo === 0 && x.turno.passo === 'principal1')); else M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto')), (x: any) => !!x.perg || (x.turno.ativo === 0 && x.turno.passo === 'principal1')); }
  igual([e.turno.ativo, e.turno.passo], [0, 'principal1']); segue(e); resolveTudo(e); igual(e.jogs[0].reserva.C, 3, '{C}x3 (valor da Divination) na minha principal: ' + reserva(e));
  {
  const e = cena({ campo: terrenos(2, 0, IS), mao: [[0, 'Mana Drain']] });
  e.por(1, EX, { zona: 'mao' }); for (let i = 0; i < 5; i++) e.por(1, SW); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    let k = -1; if (e.perg.j === 1) { k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === EX); if (k < 0) k = xIgual(3)(e.perg); }
    if (process.env.LOG64) appendFileSync(process.env.LOG64, `op ${e.perg.j} ${e.perg.tipo} ${k} ${JSON.stringify(e.perg.ops).slice(0, 200)}\n`);
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'conjurou'); appendFileSync(process.env.LOG64 || '/dev/null', 'pilha ' + JSON.stringify(e.pilha).slice(0, 300) + '\n');
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; e.perg && e.perg.j !== 0 && e.pilha.length && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
  conj(e, 'Mana Drain'); resolveTudo(e, loga(umAlvo)); ok(cemitDe(e, 1).includes(EX), 'anulada'); igual(vida(e, 0), 40);
  for (let g = 0; g < 80 && !(e.turno.ativo === 0 && e.turno.passo === 'principal1'); g++) { if (!e.perg) M.avancar(e, (x: any) => !!x.perg || (x.turno.ativo === 0 && x.turno.passo === 'principal1')); else M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto')), (x: any) => !!x.perg || (x.turno.ativo === 0 && x.turno.passo === 'principal1')); }
  segue(e); resolveTudo(e); igual(e.jogs[0].reserva.C, 5, 'valor de mana na pilha = 3+2: ' + reserva(e));
  }
});

// ---------- permanentes ----------
reprovada('Animate Dead', 'encanta criatura num cemitério: ela volta ao campo sob seu controle com a Aura; -1/-0; a Aura sai: o controlador sacrifica a criatura', 'em criatura com proteção contra preto (White Knight) a Aura fica presa nela: a proteção torna a anexação ilegal (303.4d/702.16c), a Aura devia ir ao cemitério e o Cavaleiro ser sacrificado', () => {
  const X = 'Animate Dead'; const e = cena({ campo: terrenos(2, 0, SW), mao: [[0, X], A] }); noCemit(e, HG, 1); noCemit(e, LB, 1); const l: string[] = [];
  joga(e, X, loga(listaAlvos(e, l, ou((p: any) => p.tipo === 'encantar' ? pega(e, HG, 1)(p) : -1, alvoN(e, HG, 1))))); const g = objN(e, 0, HG); ok(g, 'o Gigante dele voltou sob o meu controle'); igual(g.dono, 1);
  ok(objN(e, 0, X).anexo?.id === g.id, 'a Aura está presa nele'); igual(pt(e, g), [2, 3], '-1/-0'); ok(!l.includes(LB), 'o Raio não é opção');
  M.mover(e, objN(e, 0, X).id, 'cemiterio'); segue(e); resolveTudo(e); ok(!objN(e, 0, HG), 'a Aura saiu: sacrifiquei o Gigante'); ok(cemitDe(e, 1).includes(HG), 'volta ao cemitério do dono');
  const m = cena({ campo: terrenos(2, 0, SW), mao: [[0, X], A] }); noCemit(m, GB); joga(m, X, ou((p: any) => p.tipo === 'encantar' ? pega(m, GB, 0)(p) : -1, alvoN(m, GB, 0))); igual(pt(m, bears(m)), [1, 2], 'do meu cemitério também');
  {
  const e = cena({ campo: terrenos(2, 0, SW), mao: [[0, 'Animate Dead'], A] }); noCemit(e, WK, 1);
  joga(e, 'Animate Dead', ou((p: any) => p.tipo === 'encantar' ? pega(e, WK, 1)(p) : -1, alvoN(e, WK, 1))); segue(e); resolveTudo(e);
  const k = objN(e, 0, WK); const ad = objN(e, 0, 'Animate Dead');
  appendFileSync(process.env.LOG64 || '/dev/null', `WK ${!!k} AD ${!!ad} anexo ${JSON.stringify(ad?.anexo)} cemit1 ${cemitDe(e, 1)} cemit0 ${cemitDe(e, 0)}\n`);
  ok(!ad || ad.anexo?.id !== k?.id, 'a Aura não pode ficar presa num protegido contra preto'); ok(!k, 'o Cavaleiro foi sacrificado'); ok(cemitDe(e, 1).includes(WK), 'volta ao cemitério do dono'); ok(cemitDe(e, 0).includes('Animate Dead'));
  }
});
reprovada("Sensei's Divining Top", '{1}: olha as três do topo e devolve em qualquer ordem; {T}: compra uma e põe o Top no topo do grimório do dono', 'o {1} nunca deixa escolher a ordem: as três voltam sempre como estavam (cavar com resto grimório, zonas.ts:281 "na mesma ordem"), sem pergunta; com Urso no topo e Gigante em terceiro não há como pôr o Gigante em cima. O {T} (compra e o Top vai ao topo do grimório do dono) funciona', () => {
  const X = "Sensei's Divining Top"; const e = cena({ campo: [[0, X], [0, 'Wastes'], [0, 'Wastes']], mao: [A] }); noGrim(e, HG); noGrim(e, LB); noGrim(e, GB); const m0 = mao(e); let perguntou = false;
  ativaK(e, X, 0); resolveTudo(e, loga((p: any) => { if (p.tipo !== 'acao' && p.ops.some((o: any) => o.id !== undefined)) perguntou = true; return escolhe(e, HG)(p); })); const g = naZona(e, 0, 'grimorio'); igual(g.slice(-3).sort(), [GB, HG, LB].sort(), 'as três seguem no topo: ' + g.slice(-3)); igual(g.length, 33); igual(mao(e), m0, 'não comprou');
  ok(perguntou, 'o {1} pergunta a ordem das três'); igual(topo(e), HG, 'escolhi o Gigante em cima');
  const t0 = topo(e); ativaK(e, X, 1); resolveTudo(e); igual(mao(e), m0 + 1, 'comprou uma'); ok(naMaoTem(e, t0), 'a do topo'); igual(topo(e), X, 'o Top está no topo do grimório'); ok(!objN(e, 0, X));
  const o = cena({ campo: [[0, 'Wastes']], mao: [A] }); const tp = o.por(1, X); tp.ctrl = 0; ativaK(o, X, 1); resolveTudo(o); igual(topo(o, 1), X, 'Top de outro dono vai ao grimório do dono');
});
reprovada('Sylvan Library', 'na sua compra, pode comprar duas a mais; escolhe duas compradas neste turno: para cada, paga 4 de vida ou põe no topo', 'respondendo pago, pago, recuso ela pergunta uma 3ª vez (deviam ser só duas escolhas) e devolve ao topo uma carta já paga: fico com 36 de vida e uma carta a menos, quando o certo é 32 e as três na mão', () => {
  const X = 'Sylvan Library';
  const cenaSL = () => { const e = cena({ campo: [[0, X]], mao: [[0, GB], A] }); e.turno.ativo = 1; e.turno.passo = 'final'; noGrim(e, HG); noGrim(e, LB); noGrim(e, DV); return e; };
  const aCompra = (e: any, f: (p: any) => number) => { andaAte(e, 'compra'); igual(e.turno.ativo, 0, 'meu turno'); andaAte(e, 'principal1', loga(f)); };
  let cand: string[] = []; const guarda = (e: any) => (p: any) => { if (p.tipo === 'escolherCarta' || (p.tipo !== 'acao' && p.ops.some((o: any) => o.id !== undefined))) cand.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n)); return -1; };
  const a = cenaSL(); aCompra(a, ou(guarda(a), sim, pagaVida, (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'pagar') : -1)); igual(vida(a, 0), 32, 'pagou 8'); ok([HG, LB, DV].every(n => naMaoTem(a, n)), 'ficou com as três'); ok(cand.length && !cand.includes(GB), 'o Urso (velho) não é escolhível: ' + cand);
  let n = 0; const m = cenaSL(); aCompra(m, ou(sim, (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === (n++ === 0 ? 'pagar' : 'naoPagar')) : -1)); igual(vida(m, 0), 36, 'pagou por uma'); igual(mao(m), 4, 'Urso + Ornithopter + duas'); igual(naZona(m, 0, 'grimorio').length, 31, 'uma voltou');
  const b = cenaSL(); aCompra(b, ou(sim, naoVida, (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1)); igual(vida(b, 0), 40, 'não pagou'); igual(mao(b), 3, 'Urso + Ornithopter + uma'); igual(naZona(b, 0, 'grimorio').length, 32, 'duas voltaram ao grimório');
  const c = cenaSL(); aCompra(c, nao); igual(mao(c), 3, 'recusou: só a compra normal'); ok(naMaoTem(c, DV)); igual(topo(c), LB);
  {
  const X = 'Sylvan Library';
  const e = cena({ campo: [[0, X]], mao: [[0, GB], A] }); e.turno.ativo = 1; e.turno.passo = 'final'; noGrim(e, HG); noGrim(e, LB); noGrim(e, DV);
  let n = 0; const perg: string[] = [];
  andaAte(e, 'compra'); andaAte(e, 'principal1', loga(ou(sim, (p: any) => { if (p.tipo !== 'aMenosQuePagar' && p.tipo !== 'aMenosQue') return -1; perg.push(p.tipo); const r = p.ops.findIndex((o: any) => o.a === (perg.length <= 2 ? 'pagar' : 'naoPagar')); appendFileSync(process.env.LOG64 || '/dev/null', 'resp ' + perg.length + ' ' + r + ' n' + (n++) + '\n'); return r; })));
  appendFileSync(process.env.LOG64 || '/dev/null', `SL perg ${perg} vida ${vida(e, 0)} mao ${naZona(e, 0, 'mao')} grim ${naZona(e, 0, 'grimorio').length}\n`);
  igual(perg.length, 2, 'só duas escolhas: ' + perg); igual(vida(e, 0), 32); ok([HG, LB, DV].every(c => naMaoTem(e, c)), 'ficou com as três');
  }
});
prova('Morbid Opportunist', 'sempre que uma ou mais outras criaturas morrem, compra uma; só uma vez por turno', () => {
  const X = 'Morbid Opportunist'; const e = cena({ campo: [[0, X], [0, GB], [0, LE], [1, HG], [1, VN]], mao: [A] }); igual(pt(e, objN(e, 0, X)), [1, 3]); const m0 = mao(e);
  M.mover(e, bears(e).id, 'cemiterio'); M.mover(e, objN(e, 1, HG).id, 'cemiterio'); segue(e); resolveTudo(e); igual(mao(e), m0 + 1, 'duas morreram juntas: uma carta');
  morre(e, objN(e, 1, VN)); igual(mao(e), m0 + 1, 'segunda vez no turno: nada'); doOponente(e, 'principal1'); morre(e, objN(e, 0, LE)); igual(mao(e), m0 + 2, 'no turno seguinte compra de novo');
  const s = cena({ campo: [[0, X]], mao: [A] }); const m1 = mao(s); morre(s, objN(s, 0, X)); igual(mao(s), m1, 'ele mesmo morrendo não conta ("outras")');
});
prova('Grand Abolisher', 'no seu turno, os oponentes não podem conjurar mágicas nem ativar habilidades de artefatos, criaturas ou encantamentos', () => {
  const X = 'Grand Abolisher'; const e = cena({ campo: [[0, X], [0, 'Wastes'], [0, 'Wastes'], [0, IS], ...ILHAS, [1, PP], [1, 'Evolving Wilds']], mao: [[0, DV], A] }); igual(pt(e, objN(e, 0, X)), [2, 2]);
  e.por(1, CT, { zona: 'mao' }); M.avancar(e); conj(e, DV); const vistos: any[] = [];
  for (let g = 0; e.perg && e.pilha.length && g < 10; g++) { if (e.perg.j === 1) vistos.push(...e.perg.ops.map((o: any) => o.a + ':' + (o.id !== undefined ? e.objs[o.id].n : ''))); M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => !!x.perg); }
  ok(vistos.includes('ativar:Evolving Wilds'), 'ele teve prioridade e pode ativar terreno: ' + vistos); ok(naMaoTem(e, CT, 1) && cemit(e).includes(DV), 'a Divination resolveu; o Counterspell ficou na mão dele'); ok(!vistos.includes('conjurar:' + CT), 'não pode conjurar Counterspell: ' + vistos); ok(!vistos.includes('ativar:' + PP), 'nem ativar o Pyromancer');
  const s = cena({ campo: [[0, 'Wastes'], [0, 'Wastes'], [0, IS], ...ILHAS, [1, PP]], mao: [[0, DV], A] }); ok(eleAnula(s, DV), 'controle: sem o Abolisher ele anula');
  const d = cena({ campo: [[0, X], [1, PP]], mao: [A] }); eleAtiva(d, PP, alvoJ(0)); igual(vida(d, 0), 39, 'no turno dele pode ativar');
});
prova('Jet Medallion', 'mágicas pretas que você conjura custam {1} a menos', () => {
  const X = 'Jet Medallion'; const e = cena({ campo: [[0, X], [0, SW], [0, SW]], mao: [[0, 'Morbid Opportunist'], A] }); ok(podeConjurar(e, 'Morbid Opportunist'), 'Opportunist ({2}{B}) com dois Pântanos'); joga(e, 'Morbid Opportunist'); ok(objN(e, 0, 'Morbid Opportunist'));
  const c = cena({ campo: [[0, SW], [0, SW]], mao: [[0, 'Morbid Opportunist'], A] }); ok(!podeConjurar(c, 'Morbid Opportunist'), 'controle: sem o Medallion não');
  const g = cena({ campo: [[0, X], [0, FO]], mao: [[0, GB], A] }); ok(!podeConjurar(g, GB), 'o Urso (verde) não fica mais barato');
  const s = cena({ campo: [[0, X], [0, SW]], mao: [[0, 'Sign in Blood'], A] }); ok(!podeConjurar(s, 'Sign in Blood'), 'não reduz mana colorida ({B}{B})');
  const o = cena({ campo: [[1, X], [0, SW], [0, SW]], mao: [[0, 'Morbid Opportunist'], A] }); ok(!podeConjurar(o, 'Morbid Opportunist'), 'o Medallion do oponente não me ajuda');
});
