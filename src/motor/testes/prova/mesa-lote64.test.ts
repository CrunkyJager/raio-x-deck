// src/motor/testes/prova/mesa-lote64.test.ts — T69 lote 64: as 24 cartas mais jogadas do EDHREC ainda sem prova (lista fixa do FARSEER).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes; "âncora" = Ornithopter na mão.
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

const virar = (o: any) => { o.virada = false; return o; };
/** cores que o objeto pode dar agora, uma a uma */
const da = (e: any, o: any) => ['W', 'U', 'B', 'R', 'G', 'C'].filter(c => pacotes(e, o).some((p: any) => p[c] >= 1)).join('');
const grimTopo = (e: any, j = 0) => e.objs[e.jogs[j].zonas.grimorio.at(-1)].n;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const temTerreno = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'terreno' && e.objs[o.id].n === n); };
/** conjura sem resolver e devolve os nomes oferecidos como alvo */
const alvosDe = (e: any, n: string) => { M.avancar(e); conj(e, n); return e.perg.tipo === 'alvo' ? e.perg.ops.map((o: any) => o.o !== undefined ? e.objs[o.o].n : 'jog' + o.jog) : ['sem pergunta de alvo: ' + e.perg.tipo]; };
const pode = (e: any, n: string) => { e.perg = null; return podeConjurar(e, n); };
const maxX = (e: any, n: string) => { let max = -1; M.avancar(e); conj(e, n); resolveTudo(e, loga((p: any) => { if (p.tipo !== 'x') return -1; const vs = p.ops.map((o: any) => o.x ?? o.v ?? o.n); max = Math.max(...vs); return vs.indexOf(max); })); return max; };

// ---------- Urborg, Tomb of Yawgmoth
const URB = 'Urborg, Tomb of Yawgmoth';
prova('Urborg, Tomb of Yawgmoth', 'cada terreno (meu e do oponente, inclusive ele) é Pântano além dos outros tipos; não-terreno não', () => {
  const e = cena({ campo: [[0, URB], [0, 'Forest'], [0, 'Wastes'], [1, 'Island'], [0, GB]], mao: [A] });
  for (const [j, n] of [[0, URB], [0, 'Forest'], [0, 'Wastes'], [1, 'Island']] as const) ok(sub(e, objN(e, j, n)).includes('Swamp'), n + ' é Pântano');
  ok(sub(e, objN(e, 0, 'Forest')).includes('Forest'), 'Floresta continua Floresta'); ok(sub(e, objN(e, 1, 'Island')).includes('Island'), 'Ilha continua Ilha');
  ok(!sub(e, objN(e, 0, GB)).includes('Swamp'), 'urso não é Pântano');
  igual(da(e, objN(e, 0, URB)), 'B', 'Urborg dá B'); ok(da(e, objN(e, 0, 'Forest')).includes('G') && da(e, objN(e, 0, 'Forest')).includes('B'), 'Floresta: G ou B');
  ok(da(e, objN(e, 0, 'Wastes')).includes('B') && da(e, objN(e, 0, 'Wastes')).includes('C'), 'Wastes: C ou B: ' + da(e, objN(e, 0, 'Wastes')));
});
prova('Urborg, Tomb of Yawgmoth', 'a mana preta dos outros terrenos paga mágica preta; sem o Urborg não paga', () => {
  const com = cena({ campo: [[0, URB], [0, 'Wastes']], mao: [[0, 'Sign in Blood'], A] }); ok(pode(com, 'Sign in Blood'), 'BB com Urborg + Wastes');
  const sem = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, 'Sign in Blood'], A] }); ok(!pode(sem, 'Sign in Blood'), 'sem Urborg não paga');
});

prova('Urborg, Tomb of Yawgmoth', 'quando o Urborg sai, os terrenos deixam de ser Pântano', () => {
  const e = cena({ campo: [[0, URB], [0, 'Forest']], mao: [A] }); M.mover(e, objN(e, 0, URB).id, 'cemiterio', {}); ok(!sub(e, objN(e, 0, 'Forest')).includes('Swamp')); igual(da(e, objN(e, 0, 'Forest')), 'G');
});

// ---------- Temple of the False God
const TFG = 'Temple of the False God';
prova('Temple of the False God', 'com quatro terrenos meus não dá mana (os do oponente não contam); com cinco dá {C}{C}', () => {
  const quatro = cena({ campo: [[0, TFG], ...terrenos(3, 0, 'Wastes'), ...terrenos(5, 1, 'Wastes'), [0, SR]], mao: [A] });
  igual(pacotes(quatro, objN(quatro, 0, TFG)).length, 0, 'sem mana com 4: ' + JSON.stringify(pacotes(quatro, objN(quatro, 0, TFG))));
  const cinco = cena({ campo: [[0, TFG], ...terrenos(4, 0, 'Wastes')], mao: [A] }); ok(soC(pacotes(cinco, objN(cinco, 0, TFG)), 2), 'CC com 5');
});
prova('Temple of the False God', 'o pagamento usa os {C}{C}: {6} com Temple + 4; com Temple + 3 não passa de {3}', () => {
  const e = cena({ campo: [[0, TFG], ...terrenos(4, 0, 'Mountain')], mao: [[0, 'Wurmcoil Engine'], A] }); ok(pode(e, 'Wurmcoil Engine'), '6 de mana');
  const f = cena({ campo: [[0, TFG], ...terrenos(3, 0, 'Mountain')], mao: [[0, HG], A] }); ok(!pode(f, HG), 'só 3 de mana');
});

// ---------- City of Brass
const COB = 'City of Brass';
prova('City of Brass', '{T}: uma mana de qualquer cor; ao virar para a mana, 1 de dano em mim', () => {
  const e = cena({ campo: [[0, COB]], mao: [[0, LB], A] }); ok(['W', 'U', 'B', 'R', 'G'].every(c => da(e, objN(e, 0, COB)).includes(c)), 'cinco cores'); ok(!da(e, objN(e, 0, COB)).includes('C'), 'não dá incolor');
  joga(e, LB, alvoJ(1)); igual(vida(e, 1), 37, 'o raio saiu'); igual(vida(e, 0), 39, 'a cidade me deu 1'); ok(objN(e, 0, COB).virada, 'virada');
});
prova('City of Brass', "virar por efeito (Nature's Will) também dispara; a do oponente bate nele", () => {
  const e = cena({ campo: [[0, "Nature's Will"], [0, GB], [1, COB]], mao: [A] }); ataca(e, [GB]);
  ok(objN(e, 1, COB).virada, 'virou a cidade dele'); igual(vida(e, 1), 37, '2 do urso + 1 da cidade'); igual(vida(e, 0), 40);
});

// ---------- Deadly Rollick
const DR = 'Deadly Rollick';
const comCmd = (e: any, j = 0, ctrl = j) => { const o = e.por(j, SRAM); o.cmd = true; o.ctrl = ctrl; return o; };
prova('Deadly Rollick', 'com um comandante meu em campo sai de graça e exila a criatura (mesmo indestrutível)', () => {
  const e = cena({ campo: [[1, 'Darksteel Myr']], mao: [[0, DR], A] }); comCmd(e); ok(pode(e, DR), 'de graça'); joga(e, DR, alvoN(e, 'Darksteel Myr', 1));
  ok(!objN(e, 1, 'Darksteel Myr'), 'saiu'); ok(exilio(e, 1).includes('Darksteel Myr'), 'exílio'); ok(cemit(e).includes(DR));
});
prova('Deadly Rollick', 'sem comandante meu em campo não é grátis (o do oponente e o da zona de comando não contam); com {3}{B} sai', () => {
  const e = cena({ cmd: [SRAM], campo: [[1, GB]], mao: [[0, DR], A] }); ok(!pode(e, DR), 'comandante na zona de comando');
  comCmd(e, 1); ok(!pode(e, DR), 'comandante do oponente');
  const f = cena({ campo: [[1, GB], ...terrenos(4, 0, 'Swamp')], mao: [[0, DR], A] }); joga(f, DR, alvoN(f, GB, 1)); ok(exilio(f, 1).includes(GB), 'pagando');
});
prova('Deadly Rollick', 'vale qualquer comandante que EU controle, inclusive o do oponente que tomei', () => {
  const e = cena({ campo: [[1, GB]], mao: [[0, DR], A] }); comCmd(e, 1, 0); ok(pode(e, DR), 'controlo um comandante');
});
prova('Deadly Rollick', 'só mira criatura', () => { const e = cena({ campo: [[1, SR], [1, GB], [1, HG]], mao: [[0, DR], A] }); comCmd(e); const as = alvosDe(e, DR); ok(!as.includes(SR), 'artefato não: ' + as); ok(as.includes(GB) && as.includes(HG), String(as)); });

prova('Deadly Rollick', 'instantâneo: de graça no turno do oponente', () => { const e = cena({ campo: [[1, GB]], mao: [[0, DR], A] }); comCmd(e); turnoDele(e); joga(e, DR, alvoN(e, GB, 1)); ok(exilio(e, 1).includes(GB)); });

// ---------- Mana Drain
const MD = 'Mana Drain';
/** o oponente conjura `n` no turno dele e eu respondo com Mana Drain; para com a pilha vazia no turno dele */
const drenar = (e: any, n: string, terreno: string, q: number, f = (_p: any) => -1) => {
  e.por(1, n, { zona: 'mao' }); for (let i = 0; i < q; i++) e.por(1, terreno); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n);
  for (let g = 0; e.perg && !(e.perg.j === 0 && e.perg.tipo === 'acao') && g < 10; g++) M.responder(e, Math.max(0, f(e.perg), e.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => !!x.perg && x.perg.j === 0);
  conj(e, MD); resolveTudo(e, loga(f));
};
const naMinhaPrincipal = (e: any) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'meu turno'); andaAte(e, 'principal1'); e.perg = null; segue(e); resolveTudo(e); };
prova('Mana Drain', 'anula a mágica; no começo da minha próxima principal entram {C} iguais ao valor de mana dela', () => {
  const e = cena({ campo: terrenos(2, 0, 'Island'), mao: [[0, MD], A] }); drenar(e, HG, 'Mountain', 4);
  ok(cemit(e, 1).includes(HG), 'anulada'); igual(e.jogs[0].reserva.C || 0, 0, 'ainda não');
  naMinhaPrincipal(e); igual(e.turno.passo, 'principal1'); igual(e.jogs[0].reserva.C, 4, 'CCCC: ' + reserva(e));
});
prova('Mana Drain', 'no meu turno, antes do combate, a próxima principal é a segunda deste turno', () => {
  const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, GB], [0, MD], A] });
  for (let i = 0; i < 2; i++) e.por(0, 'Forest'); M.avancar(e); conj(e, GB); conj(e, MD); resolveTudo(e, loga(alvoN(e, GB))); ok(cemit(e).includes(GB), 'anulei o meu urso');
  andaAte(e, 'principal2'); e.perg = null as any; segue(e); resolveTudo(e); igual(e.turno.ativo, 0); igual(e.jogs[0].reserva.C, 2, 'CC na 2ª principal: ' + reserva(e));
});
prova('Mana Drain', 'mágica que não pode ser anulada resolve, e mesmo assim ganho a mana', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Island'), [0, GB]], mao: [[0, MD], A] }); e.por(1, 'Forest'); drenar(e, 'Abrupt Decay', 'Swamp', 1, alvoN(e, GB, 0));
  ok(cemit(e).includes(GB), 'o Decay resolveu'); naMinhaPrincipal(e); igual(e.jogs[0].reserva.C, 2, 'CC: ' + reserva(e));
});

reprovada('Mana Drain', 'o valor de mana conta o X pago na pilha (Exsanguinate X=3 dá 5)', 'ignora o X: Exsanguinate com X=3 anulada dá {C}{C} em vez de 5', () => {
  const e = cena({ campo: terrenos(2, 0, 'Island'), mao: [[0, MD], A] }); drenar(e, 'Exsanguinate', 'Swamp', 5, (p: any) => { if (p.tipo !== 'x') return -1; const vs = p.ops.map((o: any) => o.x ?? o.v ?? o.n); return vs.indexOf(3); });
  ok(cemit(e, 1).includes('Exsanguinate')); igual(vida(e, 0), 40); naMinhaPrincipal(e); igual(e.jogs[0].reserva.C, 5, reserva(e));
});

// ---------- Sea of Clouds
const SOC = 'Sea of Clouds';
prova('Sea of Clouds', 'com um oponente entra virado; {T}: {W} ou {U}', () => { const e = viradoCom(SOC, ['W', 'U']); const ps = pacotes(e, objN(e, 0, SOC)); ok(ps.every((p: any) => (p.W || 0) + (p.U || 0) === 1), 'uma mana só: ' + JSON.stringify(ps)); igual(da(e, objN(e, 0, SOC)), 'WU'); });
prova('Sea of Clouds', 'com dois oponentes entra desvirado; se um já saiu do jogo, entra virado', () => {
  const e = cena({ jogs: 3, mao: [[0, SOC], A] }); e.turno.feito = false; jogaTerreno(e, SOC); ok(!objN(e, 0, SOC).virada, 'desvirado');
  const f = cena({ jogs: 3, mao: [[0, SOC], A] }); M.sair(f, 2, 'perdeu'); f.turno.feito = false; jogaTerreno(f, SOC); ok(objN(f, 0, SOC).virada, 'só um oponente');
});

// ---------- Worldly Tutor
const WT = 'Worldly Tutor';
prova('Worldly Tutor', 'busca criatura, embaralha e a põe no topo (não vai para a mão)', () => {
  const e = cena({ campo: terrenos(1, 0, 'Forest'), mao: [[0, WT], A] }); e.por(0, HG, { zona: 'grimorio' }); const lib = e.jogs[0].zonas.grimorio; lib.unshift(lib.pop()!);
  const n0 = grim(e); joga(e, WT, pega(e, HG)); igual(grimTopo(e), HG, 'no topo'); igual(grim(e), n0, 'continua no grimório'); ok(!naMaoTem(e, HG)); M.comprar(e, 0, 1); ok(naMaoTem(e, HG), 'a próxima compra é ela');
});
prova('Worldly Tutor', 'só carta de criatura; instantâneo: sai no turno do oponente', () => {
  const e = cena({ campo: terrenos(1, 0, 'Forest'), mao: [[0, WT], A] }); noGrim(e, SR); noGrim(e, GB); let ops: string[] = [];
  turnoDele(e); conj(e, WT); resolveTudo(e, (p: any) => { const ns = p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n).filter(Boolean); ops.push(...ns); return p.ops.findIndex((o: any) => e.objs[o.id ?? o.o]?.n === GB); });
  ok(!ops.includes(SR) && !ops.includes('Wastes'), 'só criatura: ' + ops); igual(grimTopo(e), GB);
});

// ---------- Mystic Sanctuary
const MS2 = 'Mystic Sanctuary';
const santuario = (campo: any[], f = (_p: any) => -1, cemiterio = [LB], cemDele: string[] = []) => { const e = cena({ campo, mao: [[0, MS2], A] }); for (const n of cemiterio) noCemit(e, n); for (const n of cemDele) noCemit(e, n, 1); e.turno.feito = false; jogaTerreno(e, MS2, f); return e; };
const sim2 = (e: any) => ou(sim, alvoN(e, LB));
prova('Mystic Sanctuary', 'é Ilha e dá {U}; com só duas outras Ilhas entra virado e não devolve nada (terreno que não é Ilha e Ilha do oponente não contam)', () => {
  const campo = [...terrenos(2, 0, 'Island'), ...terrenos(3, 0, 'Forest'), ...terrenos(3, 1, 'Island')];
  const e = santuario(campo, (p: any) => sim(p)); const o = objN(e, 0, MS2); ok(o.virada, 'virado'); ok(sub(e, o).includes('Island')); ok(cemit(e).includes(LB), 'sem gatilho'); virar(o); igual(da(e, o), 'U');
});
prova('Mystic Sanctuary', 'com três outras Ilhas entra desvirado e pode pôr instantâneo/feitiço do meu cemitério no topo', () => {
  const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, MS2], A] }); noCemit(e, LB); e.turno.feito = false; jogaTerreno(e, MS2, sim2(e));
  ok(!objN(e, 0, MS2).virada, 'desvirado'); igual(grimTopo(e), LB, 'no topo'); ok(!cemit(e).includes(LB));
});
prova('Mystic Sanctuary', '"pode": dá para recusar', () => {
  const e = santuario(terrenos(3, 0, 'Island'), (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao' || o.v === false || o.sim === false) : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a !== 'alvo') : -1);
  ok(cemit(e).includes(LB), 'ficou no cemitério'); igual(grimTopo(e), 'Wastes');
});
prova('Mystic Sanctuary', 'não pega criatura nem carta do cemitério do oponente', () => {
  const e = santuario(terrenos(3, 0, 'Island'), sim, [GB], [LB]); igual(grimTopo(e), 'Wastes'); ok(cemit(e).includes(GB)); ok(cemit(e, 1).includes(LB));
});

// ---------- Prismatic Vista
const PVI = 'Prismatic Vista';
prova('Prismatic Vista', '{T}, 1 de vida, sacrificar: busca terreno básico e põe em campo desvirado', () => {
  const e = cena({ campo: [[0, PVI]], mao: [A] }); noGrim(e, 'Island'); const n0 = grim(e); M.avancar(e); ativa(e, PVI); resolveTudo(e, loga(pega(e, 'Island')));
  igual(vida(e, 0), 39); ok(cemit(e).includes(PVI), 'sacrificada'); const i = objN(e, 0, 'Island'); ok(i && !i.virada, 'Ilha desvirada'); igual(grim(e), n0 - 1);
});
prova('Prismatic Vista', 'só básico (não pega Mystic Sanctuary nem Tundra); não dá mana', () => {
  const e = cena({ campo: [[0, PVI]], mao: [A] }); noGrim(e, MS2); noGrim(e, 'Tundra'); let ops: string[] = []; M.avancar(e); igual(pacotes(e, objN(e, 0, PVI)).length, 0, 'sem mana');
  ativa(e, PVI); resolveTudo(e, (p: any) => { ops.push(...p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n).filter(Boolean)); return -1; });
  ok(!ops.includes(MS2) && !ops.includes('Tundra'), 'não básico oferecido: ' + ops); ok(!objN(e, 0, MS2) && !objN(e, 0, 'Tundra'));
});
prova('Prismatic Vista', 'virada não ativa', () => { const e = cena({ campo: [[0, PVI, { virada: true }]], mao: [A] }); ok(!temAtivar(e, PVI), 'custa {T}'); });

// ---------- Fell the Profane
const FP = 'Fell the Profane';
prova('Fell the Profane', 'destrói a criatura alvo', () => { const e = cena({ campo: [...terrenos(4, 0, 'Swamp'), [1, GB]], mao: [[0, FP], A] }); jogaFace(e, FP, undefined, alvoN(e, GB, 1)); ok(cemit(e, 1).includes(GB)); ok(cemit(e).includes(FP)); });
prova('Fell the Profane', 'destrói o planeswalker alvo; artefato não é alvo; indestrutível sobrevive', () => {
  const PW = 'Liliana of the Veil'; const e = cena({ campo: [...terrenos(4, 0, 'Swamp'), [1, SR], [1, 'Darksteel Myr']], mao: [[0, FP], A] }); const o = e.por(1, PW); poeLeal(o, 3);
  const as = alvosDe(e, FP); ok(as.includes(PW) && as.includes('Darksteel Myr') && !as.includes(SR), String(as)); resolveTudo(e, loga(alvoN(e, PW, 1))); ok(cemit(e, 1).includes(PW), 'Liliana destruída');
  const f = cena({ campo: [...terrenos(4, 0, 'Swamp'), [1, 'Darksteel Myr']], mao: [[0, FP], A] }); joga(f, FP, alvoN(f, 'Darksteel Myr', 1)); ok(objN(f, 1, 'Darksteel Myr'), 'indestrutível');
});
prova('Fell the Profane', 'custa {2}{B}{B}: três pântanos não bastam', () => { const e = cena({ campo: [...terrenos(3, 0, 'Swamp'), [1, GB]], mao: [[0, FP], A] }); ok(!pode(e, FP)); });
prova('Fell the Profane', 'verso Fell Mire: pagando 3 de vida entra desvirado e dá {B}', () => {
  const e = cena({ mao: [[0, FP], A] }); const o = terrenoFace(e, FP, 0, (p: any) => p.ops.findIndex((q: any) => q.a === 'pagar')); ok(o && !o.virada, 'desvirado'); igual(vida(e, 0), 37); ok(M.temTipo(e, o, 'Land')); igual(da(e, o), 'B');
});
prova('Fell the Profane', 'verso Fell Mire: sem pagar entra virado', () => {
  const e = cena({ mao: [[0, FP], A] }); const o = terrenoFace(e, FP, 0, (p: any) => p.ops.findIndex((q: any) => q.a === 'naoPagar')); ok(o.virada, 'virado'); igual(vida(e, 0), 40);
});

// ---------- Cabal Coffers
const CC = 'Cabal Coffers', EX = 'Exsanguinate';
prova('Cabal Coffers', '{2},{T}: {B} por Pântano que controlo (os do oponente não): 5 pântanos + Coffers = 8 de mana', () => {
  const e = cena({ campo: [[0, CC], ...terrenos(5, 0, 'Swamp'), ...terrenos(4, 1, 'Swamp')], mao: [[0, EX], A] }); igual(maxX(e, EX), 6, 'X máximo'); igual(vida(e, 1), 34);
});
prova('Cabal Coffers', 'sem Pântano não ajuda em nada', () => {
  const e = cena({ campo: [[0, CC], ...terrenos(3, 0, 'Wastes')], mao: [[0, HG], [0, 'Sign in Blood'], A] }); ok(!pode(e, 'Sign in Blood'), 'sem B');
  const f = cena({ campo: [[0, CC], ...terrenos(3, 0, 'Mountain')], mao: [[0, HG], A] }); ok(!pode(f, HG), '3 montanhas + Coffers não fazem 4');
});
prova('Cabal Coffers', 'com Urborg conta todos os meus terrenos, inclusive ele e o Urborg', () => {
  const e = cena({ campo: [[0, CC], [0, URB], ...terrenos(2, 0, 'Wastes')], mao: [[0, EX], A] }); igual(maxX(e, EX), 3, '{2} das Wastes -> 4 {B} + 1 do Urborg = 5');
});

// ---------- Animate Dead
const AD = 'Animate Dead';
const anima = (campo: any[] = [], quem = HG, dono = 1, f = (_p: any) => -1) => { const e = cena({ campo: [...terrenos(2, 0, 'Swamp'), ...campo], mao: [[0, AD], A] }); noCemit(e, quem, dono); joga(e, AD, ou(alvoN(e, quem), f)); return e; };
prova('Animate Dead', 'traz a criatura do cemitério do oponente para o meu controle, anexada, com -1/-0', () => {
  const e = anima(); const o = objN(e, 0, HG); ok(o, 'voltou sob o meu controle'); igual(pt(e, o), [2, 3]); const a = objN(e, 0, AD); ok(a, 'aura em campo'); igual(a.anexo?.id, o.id, 'anexada'); igual(cemit(e, 1).includes(HG), false);
});
prova('Animate Dead', 'do meu cemitério também; o gatilho de entrada da criatura dispara; entra com enjoo', () => {
  const e = anima([], 'Cloudkin Seer', 0); ok(objN(e, 0, 'Cloudkin Seer')); igual(mao(e), 2, 'Ornithopter + 1 comprada'); ok(objN(e, 0, 'Cloudkin Seer').doente || e.turno.entraram, 'nova');
});
prova('Animate Dead', 'quando a Aura sai, o controlador da criatura a sacrifica (vai para o cemitério do dono)', () => {
  const e = anima([[0, 'Forest'], [0, 'Plains']]); e.por(0, 'Disenchant', { zona: 'mao' }); e.por(0, 'Plains'); e.por(0, 'Plains'); e.perg = null as any; joga(e, 'Disenchant', alvoN(e, AD));
  ok(!objN(e, 0, HG), 'sacrificada'); ok(cemit(e, 1).includes(HG), 'cemitério do dono'); ok(cemit(e).includes(AD));
});
prova('Animate Dead', 'se a criatura morre, a Aura vai para o cemitério', () => {
  const e = anima(); e.por(0, 'Mountain'); e.por(0, LB, { zona: 'mao' }); e.perg = null as any; joga(e, LB, alvoN(e, HG)); ok(cemit(e, 1).includes(HG)); ok(!objN(e, 0, AD), 'aura saiu'); ok(cemit(e).includes(AD));
});
prova('Animate Dead', 'só mira carta de criatura em cemitério', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Swamp'), [1, GB]], mao: [[0, AD], A] }); noCemit(e, SR, 1); noCemit(e, LB); ok(!pode(e, AD), 'sem criatura em cemitério não conjura');
});
reprovada('Animate Dead', 'criatura com proteção contra preto: a Aura não fica anexada, vai ao cemitério e a criatura é sacrificada', 'a Aura preta fica anexada a criatura com proteção contra preto', () => {
  const e = anima([], 'White Knight'); ok(!objN(e, 0, AD), 'aura não fica em campo'); ok(!objN(e, 0, 'White Knight'), 'sacrificada'); ok(cemit(e, 1).includes('White Knight')); ok(cemit(e).includes(AD));
});

// ---------- Sensei's Divining Top
const TOP = "Sensei's Divining Top";
reprovada("Sensei's Divining Top", '{1}: olho as três do topo e devolvo em qualquer ordem, sem comprar', 'não pergunta a ordem: não dá para escolher qual fica no topo (cavar pega 0 só devolve)', () => {
  const e = cena({ campo: [[0, TOP], [0, 'Wastes']], mao: [A] }); noGrim(e, SR); noGrim(e, GB); noGrim(e, HG); const n0 = grim(e), m0 = mao(e);
  M.avancar(e); ativaK(e, TOP, 0);
  // quero o Sol Ring (o 3º) no topo
  resolveTudo(e, loga((p: any) => { const k = p.ops.findIndex((o: any) => e.objs[o.id ?? o.o]?.n === SR); return k >= 0 ? k : -1; }));
  igual(grim(e), n0); igual(mao(e), m0); const tres = e.jogs[0].zonas.grimorio.slice(-3).map((i: number) => e.objs[i].n).sort(); igual(tres, [GB, HG, SR].sort(), 'as três seguem no topo'); igual(grimTopo(e), SR, 'escolhi o Sol Ring para o topo');
});
prova("Sensei's Divining Top", '{T}: compro uma carta e o pião vai para o topo do grimório', () => {
  const e = cena({ campo: [[0, TOP]], mao: [A] }); noGrim(e, HG); M.avancar(e); ativaK(e, TOP, 1); resolveTudo(e);
  ok(naMaoTem(e, HG), 'comprei'); ok(!objN(e, 0, TOP), 'saiu do campo'); igual(grimTopo(e), TOP);
});
prova("Sensei's Divining Top", 'instantâneo: ativa no turno do oponente', () => {
  const e = cena({ campo: [[0, TOP]], mao: [A] }); noGrim(e, HG); turnoDele(e); ativaK(e, TOP, 1); resolveTudo(e); ok(naMaoTem(e, HG)); igual(grimTopo(e), TOP);
});

// ---------- Malakir Rebirth
const MR = 'Malakir Rebirth';
const renasce = (dono = 0, quem = HG) => { const e = cena({ campo: [[0, 'Swamp'], ...terrenos(3, 0, 'Mountain'), [dono, quem]], mao: [[0, MR], [0, LB], [0, LB], A] }); jogaFace(e, MR, undefined, alvoN(e, quem, dono)); return e; };
prova('Malakir Rebirth', 'perco 2; se a criatura morre neste turno volta virada; é um objeto novo (a segunda morte fica)', () => {
  const e = renasce(); igual(vida(e, 0), 38); joga(e, LB, alvoN(e, HG)); const o = objN(e, 0, HG); ok(o, 'voltou'); ok(o.virada, 'virada');
  joga(e, LB, alvoN(e, HG)); ok(!objN(e, 0, HG), 'não volta de novo'); ok(cemit(e).includes(HG));
});
prova('Malakir Rebirth', 'em criatura do oponente: eu perco 2 e ela volta sob o controle do DONO', () => {
  const e = renasce(1); igual(vida(e, 0), 38); igual(vida(e, 1), 40); joga(e, LB, alvoN(e, HG, 1)); ok(objN(e, 1, HG), 'voltou para ele'); ok(objN(e, 1, HG).virada); ok(!objN(e, 0, HG));
});
prova('Malakir Rebirth', 'se for exilada em vez de morrer, não volta', () => {
  const e = renasce(); const c = e.por(0, SRAM); c.cmd = true; e.por(0, DR, { zona: 'mao' }); e.perg = null as any; joga(e, DR, alvoN(e, HG)); ok(!objN(e, 0, HG)); ok(exilio(e).includes(HG));
});
prova('Malakir Rebirth', 'só até o fim do turno', () => {
  const e = renasce(); e.por(1, LB, { zona: 'mao' }); e.por(1, 'Mountain'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1);
  e.perg = null as any; minhaVez(e); joga(e, LB, alvoN(e, HG)); ok(!objN(e, 0, HG), 'não voltou no turno seguinte'); ok(cemit(e).includes(HG));
});
prova('Malakir Rebirth', 'verso Malakir Mire entra virado e dá {B}', () => { const e = cena({ mao: [[0, MR], A] }); const o = terrenoFace(e, MR, 0); ok(o.virada, 'virado'); igual(vida(e, 0), 40); virar(o); igual(da(e, o), 'B'); });

// ---------- Sign in Blood
const SIB = 'Sign in Blood';
prova('Sign in Blood', 'o jogador alvo compra 2 e perde 2 (eu)', () => { const e = cena({ campo: terrenos(2, 0, 'Swamp'), mao: [[0, SIB], A] }); joga(e, SIB, alvoJ(0)); igual(mao(e), 3); igual(vida(e, 0), 38); igual(vida(e, 1), 40); });
prova('Sign in Blood', 'no oponente: ele compra 2 e perde 2', () => { const e = cena({ campo: terrenos(2, 0, 'Swamp'), mao: [[0, SIB], A] }); joga(e, SIB, alvoJ(1)); igual(mao(e, 1), 2); igual(vida(e, 1), 38); igual(vida(e, 0), 40); igual(mao(e), 1); });
prova('Sign in Blood', 'feitiço: não sai no turno do oponente', () => { const e = cena({ campo: terrenos(2, 0, 'Swamp'), mao: [[0, SIB], [0, LB], A] }); e.por(0, 'Mountain'); turnoDele(e); ok(!temOp(e, 'conjurar', SIB)); });

// ---------- Morbid Opportunist
const MOP = 'Morbid Opportunist';
const opp = (campo: any[], mao0: any[] = []) => cena({ campo: [[0, MOP], ...terrenos(6, 0, 'Mountain'), ...campo], mao: [...mao0, A] });
prova('Morbid Opportunist', 'outra criatura morre (mesmo do oponente): compro 1; só uma vez por turno', () => {
  const e = opp([[1, GB], [1, HG], [0, GB]], [[0, LB], [0, LB]]); joga(e, LB, alvoN(e, GB, 1)); igual(mao(e), 3, 'comprei 1 (Raio + Ornithopter + 1)'); joga(e, LB, alvoN(e, GB, 0)); igual(mao(e), 2, 'a segunda morte não compra');
});
prova('Morbid Opportunist', 'volta a valer no turno seguinte (o do oponente)', () => {
  const e = opp([[1, GB], [1, HG]], [[0, LB], [0, LB]]); joga(e, LB, alvoN(e, GB, 1)); const t = e.turno.n; andaAte(e, 'manutencao'); ok(e.turno.n > t && e.turno.ativo === 1, 'turno novo, do oponente');
  e.perg = null as any; minhaVez(e); const m = mao(e); joga(e, LB, alvoN(e, HG, 1)); ok(!objN(e, 1, HG), 'o gigante morreu'); igual(mao(e), m, '-1 do Raio, +1 da compra');
});
prova('Morbid Opportunist', 'várias morrem juntas, e ele junto: uma carta só ("um ou mais outros" olha para trás)', () => {
  const e = cena({ campo: [[0, MOP], ...terrenos(4, 0, 'Plains'), [1, GB], [1, HG]], mao: [[0, 'Day of Judgment'], A] }); joga(e, 'Day of Judgment'); ok(cemit(e).includes(MOP)); igual(mao(e), 2, 'Ornithopter + 1');
});
prova('Morbid Opportunist', 'a morte dele sozinho não compra; artefato que não é criatura não conta; exílio não é morrer', () => {
  const e = opp([], [[0, LB], [0, LB]]); joga(e, LB, alvoN(e, MOP)); joga(e, LB, alvoJ(1)); igual(mao(e), 1, 'não comprei');
  const f = cena({ campo: [[0, MOP], [1, SR], [0, 'Forest'], [0, 'Plains']], mao: [[0, 'Disenchant'], A] }); joga(f, 'Disenchant', alvoN(f, SR, 1)); igual(mao(f), 1);
  const g = cena({ campo: [[0, MOP], [1, GB]], mao: [[0, DR], A] }); comCmd(g); joga(g, DR, alvoN(g, GB, 1)); igual(mao(g), 1, 'exílio não');
});

// ---------- Takenuma, Abandoned Mire
const TK = 'Takenuma, Abandoned Mire';
const canal = (e: any) => { e.perg = null as any; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === TK && e.objs[o.id].zona === 'mao'); };
prova('Takenuma, Abandoned Mire', 'em campo entra desvirado e dá {B}', () => { const [v, e] = entraVirado([], TK); ok(!v); igual(da(e, objN(e, 0, TK)), 'B'); });
prova('Takenuma, Abandoned Mire', 'canalizar: descarta, moe 3 e devolve criatura do meu cemitério para a mão (inclusive uma moída agora)', () => {
  const e = cena({ campo: terrenos(4, 0, 'Swamp'), mao: [[0, TK], A] }); noGrim(e, GB); const n0 = grim(e); ciclar(e, TK);
  ok(cemit(e).includes(TK), 'descartado'); igual(grim(e), n0 - 3); ok(naMaoTem(e, GB), 'urso moído voltou');
});
prova('Takenuma, Abandoned Mire', 'devolve planeswalker; não devolve terreno nem instantâneo', () => {
  const e = cena({ campo: terrenos(4, 0, 'Swamp'), mao: [[0, TK], A] }); noCemit(e, LB); noCemit(e, 'Liliana of the Veil'); ciclar(e, TK); ok(naMaoTem(e, 'Liliana of the Veil'));
  const f = cena({ campo: terrenos(4, 0, 'Swamp'), mao: [[0, TK], A] }); noCemit(f, LB); ciclar(f, TK); igual(mao(f), 1, 'nada volta'); ok(cemit(f).includes(LB));
});
prova('Takenuma, Abandoned Mire', 'custa {3}{B}; {1} a menos por criatura lendária que controlo (não a do oponente, nem terreno lendário); o {B} fica', () => {
  const t = (campo: any[]) => canal(cena({ campo, mao: [[0, TK], A] }));
  ok(!t(terrenos(3, 0, 'Swamp')), '3 não bastam'); ok(!t([...terrenos(3, 0, 'Swamp'), [1, SRAM]]), 'lendária dele não conta'); ok(!t([...terrenos(2, 0, 'Swamp'), [0, URB]]), 'terreno lendário não conta');
  ok(t([...terrenos(3, 0, 'Swamp'), [0, SRAM]]), 'uma lendária: 3'); ok(!t([...terrenos(2, 0, 'Swamp'), [0, SRAM]]), '2 com uma não');
  const muitas: any[] = [SRAM, 'Krenko, Mob Boss', 'Thalia, Guardian of Thraben'].map(n => [0, n]);
  ok(!t([...terrenos(3, 0, 'Wastes'), ...muitas]), 'sem {B} não'); ok(t([[0, 'Swamp'], ...muitas]), 'três lendárias: basta {B}');
});
prova('Takenuma, Abandoned Mire', 'canalizar é velocidade de instantâneo', () => { const e = cena({ campo: terrenos(4, 0, 'Swamp'), mao: [[0, TK], A] }); noCemit(e, GB); turnoDele(e); ciclar(e, TK); ok(naMaoTem(e, GB)); });

// ---------- Deserted Beach / Haunted Ridge
const lento = (t: string, cs: string) => {
  const um = cena({ campo: [[0, 'Wastes'], ...terrenos(3, 1, 'Wastes'), [0, SR]], mao: [[0, t], A] }); um.turno.feito = false; jogaTerreno(um, t); ok(objN(um, 0, t).virada, 'um outro terreno meu: virado');
  const dois = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, t], A] }); dois.turno.feito = false; jogaTerreno(dois, t); const o = objN(dois, 0, t); ok(!o.virada, 'com dois: desvirado');
  igual(da(dois, o), cs); ok(pacotes(dois, o).every((p: any) => Object.values<number>(p).reduce((a, b) => a + b, 0) === 1), 'uma mana');
};
prova('Deserted Beach', 'virado sem dois outros terrenos meus; {W} ou {U}', () => lento('Deserted Beach', 'WU'));
prova('Haunted Ridge', 'virado sem dois outros terrenos meus; {B} ou {R}', () => lento('Haunted Ridge', 'BR'));

// ---------- Grand Abolisher
const GAB = 'Grand Abolisher';
const respostas = (e: any, quem: string) => { let podia = false; M.avancar(e); conj(e, quem);
  for (let g = 0; e.pilha.length && e.perg && g < 10; g++) { if (e.perg.j === 1 && e.perg.ops.some((o: any) => ['conjurar', 'ativar'].includes(o.a))) podia = true; M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => !!x.perg); if (!e.perg) M.avancar(e, (x: any) => !!x.perg); } return podia; };
const prepara = (com: boolean) => { const e = cena({ campo: [...(com ? [[0, GAB]] : []), ...terrenos(2, 0, 'Forest'), ...ILHAS, [1, 'Mountain'], [1, PP]], mao: [[0, GB], A] }); e.por(1, CT, { zona: 'mao' }); return e; };
prova('Grand Abolisher', 'no meu turno o oponente não conjura nem ativa criatura (controle: sem o Abolisher ele pode)', () => {
  ok(respostas(prepara(false), GB), 'controle'); const e = prepara(true); ok(!respostas(e, GB), 'nada para ele'); ok(objN(e, 0, GB));
});
prova('Grand Abolisher', 'trava habilidades (inclusive de mana) de artefato, criatura e encantamento deles; a de terreno não', () => {
  const e = cena({ campo: [[0, GAB], [1, SR], [1, PP], [1, AS], [1, 'Island'], [1, PVI], [0, SR]], mao: [A] });
  ok(M.ativBloqueada(e, objN(e, 1, SR), true), 'mana de artefato'); ok(M.ativBloqueada(e, objN(e, 1, PP)), 'criatura'); ok(M.ativBloqueada(e, objN(e, 1, AS)), 'encantamento');
  ok(!M.ativBloqueada(e, objN(e, 1, 'Island'), true), 'terreno (mana)'); ok(!M.ativBloqueada(e, objN(e, 1, PVI)), 'terreno'); ok(!M.ativBloqueada(e, objN(e, 0, SR), true), 'o meu não');
  igual(M.fontesDeMana(e, 1).filter((x: any) => x.id === objN(e, 1, SR).id).length, 0, 'Sol Ring dele não dá mana');
});
prova('Grand Abolisher', 'no turno deles conjuram e ativam normalmente', () => {
  const e = cena({ campo: [[0, GAB], [1, PP], [1, SR]], mao: [A] }); e.turno.ativo = 1; ok(!M.ativBloqueada(e, objN(e, 1, PP)), 'ativa'); ok(!M.ativBloqueada(e, objN(e, 1, SR), true), 'mana'); eleConjura(e, OR); ok(objN(e, 1, OR));
});
prova('Grand Abolisher', 'com dois oponentes vale para os dois', () => { const e = cena({ jogs: 3, campo: [[0, GAB], [1, PP], [2, PP]], mao: [A] }); ok(M.ativBloqueada(e, objN(e, 1, PP))); ok(M.ativBloqueada(e, objN(e, 2, PP))); });

// ---------- Sylvan Library
const SL = 'Sylvan Library';
/** começo no turno do oponente com a Library em campo e chego à minha compra; devolve a cena na principal1 */
const biblioteca = (quer: boolean, resp: ('pagar' | 'voltar')[] = [], v = 40) => {
  const e = cena({ campo: [[0, SL]], mao: [A] }); noGrim(e, SR); noGrim(e, GB); noGrim(e, HG); e.jogs[0].vida = v; e.turno.ativo = 1;
  andaAte(e, 'manutencao'); const m0 = mao(e), g0 = grim(e); let k = 0; const vistas: string[] = [];
  andaAte(e, 'principal1', loga((p: any) => { if (p.j !== 0) return -1; vistas.push(p.tipo);
    if (p.tipo === 'talvez') return quer ? 0 : p.ops.findIndex((o: any) => o.a === 'nao' || o.v === false || o.sim === false);
    const pg = p.ops.findIndex((o: any) => o.a === 'pagar'), np = p.ops.findIndex((o: any) => o.a === 'naoPagar');
    if (pg >= 0 || np >= 0) return resp[k++] === 'pagar' && pg >= 0 ? pg : np;
    return -1; }));
  igual(e.turno.ativo, 0, 'meu turno'); return { e, m0, g0, vistas };
};
prova('Sylvan Library', 'recusando, só a compra normal', () => { const { e, m0 } = biblioteca(false); igual(mao(e), m0 + 1); igual(vida(e, 0), 40); });
prova('Sylvan Library', 'comprando 2 a mais e pagando 4 por cada uma das duas: fico com 3 cartas novas e 32 de vida', () => { const { e, m0, g0 } = biblioteca(true, ['pagar', 'pagar', 'pagar']); igual(mao(e), m0 + 3); igual(vida(e, 0), 32); igual(grim(e), g0 - 3); });
prova('Sylvan Library', 'sem pagar, as duas voltam para o topo', () => { const { e, m0, g0 } = biblioteca(true, ['voltar', 'voltar']); igual(mao(e), m0 + 1); igual(vida(e, 0), 40); igual(grim(e), g0 - 1); });
reprovada('Sylvan Library', 'exatamente duas escolhas e dois pagamentos ("choose two cards … for each")', 'depois de escolher e pagar as duas, pergunta uma terceira escolha+pagamento; com [pago, pago, recuso] uma carta já paga volta ao grimório e só 4 de vida saem', () => {
  const e = cena({ campo: [[0, SL]], mao: [A] }); noGrim(e, SR); noGrim(e, GB); noGrim(e, HG); e.turno.ativo = 1; andaAte(e, 'manutencao'); let k = 0, pags = 0;
  andaAte(e, 'principal1', (p: any) => { if (p.j !== 0) return -1; if (p.tipo !== 'aMenosQuePagar') return 0; pags++; const w = ['pagar', 'pagar'][k++] || 'naoPagar'; return p.ops.findIndex((o: any) => o.a === w); });
  igual(pags, 2, 'perguntas de pagamento'); igual(vida(e, 0), 32); igual(mao(e), 4);
});
prova('Sylvan Library', 'uma paga e outra volta', () => { const { e, m0 } = biblioteca(true, ['pagar', 'voltar']); igual(mao(e), m0 + 2); igual(vida(e, 0), 36); });
prova('Sylvan Library', 'com menos de 4 de vida não dá para pagar: as duas voltam', () => { const { e, m0 } = biblioteca(true, ['pagar', 'pagar'], 3); igual(mao(e), m0 + 1); igual(vida(e, 0), 3); });
prova('Sylvan Library', 'escolho quais duas entre as compradas no turno (a compra normal conta); carta que já estava na mão não', () => {
  const e = cena({ campo: [[0, SL]], mao: [A] }); noGrim(e, SR); noGrim(e, GB); noGrim(e, HG); e.turno.ativo = 1; andaAte(e, 'manutencao'); const ofertas: string[][] = [];
  andaAte(e, 'principal1', loga((p: any) => { if (p.j !== 0) return -1; if (p.tipo === 'talvez') return 0;
    const np = p.ops.findIndex((o: any) => o.a === 'naoPagar'); if (np >= 0) return np;
    const ns = p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n); if (!ns.some(Boolean)) return -1; ofertas.push(ns);
    const k = ns.findIndex((n: string) => n === HG); return k >= 0 ? k : ns.findIndex((n: string) => n === GB); }));
  ok(ofertas.length, 'o jogador escolhe as cartas'); ok(ofertas[0].includes(HG) && ofertas[0].includes(SR), 'as três compradas: ' + ofertas[0]); ok(!ofertas[0].includes(OR), 'a antiga não: ' + ofertas[0]);
  ok(naMaoTem(e, SR), 'fiquei com o Sol Ring'); ok(!naMaoTem(e, HG) && !naMaoTem(e, GB), 'devolvi a compra normal (gigante) e o urso');
});

// ---------- Unexpected Windfall
const UW = 'Unexpected Windfall';
prova('Unexpected Windfall', 'descarta 1 como custo, compra 2 e cria 2 Tesouros', () => {
  const e = cena({ campo: terrenos(4), mao: [[0, UW], [0, GB]] }); joga(e, UW); ok(cemit(e).includes(GB), 'descartei'); igual(mao(e), 2); const ts = tesouros(e); igual(ts.length, 2); igual(da(e, ts[0]), 'WUBRG');
});
prova('Unexpected Windfall', 'sem outra carta na mão não dá para conjurar', () => { const e = cena({ campo: terrenos(4), mao: [[0, UW]] }); ok(!pode(e, UW)); });
prova('Unexpected Windfall', 'anulada: o descarte já foi pago', () => { const e = cena({ campo: [...terrenos(4), ...ILHAS], mao: [[0, UW], [0, GB]] }); ok(eleAnula(e, UW)); ok(cemit(e).includes(GB) && cemit(e).includes(UW)); igual(tesouros(e).length, 0); igual(mao(e), 0); });
prova('Unexpected Windfall', 'instantâneo', () => { const e = cena({ campo: terrenos(4), mao: [[0, UW], [0, GB]] }); turnoDele(e); joga(e, UW); igual(tesouros(e).length, 2); });

// ---------- Exsanguinate
prova('Exsanguinate', 'com dois oponentes cada um perde X e eu ganho o total', () => {
  const e = cena({ jogs: 3, campo: terrenos(5, 0, 'Swamp'), mao: [[0, EX], A] }); igual(maxX(e, EX), 3); igual(vida(e, 1), 37); igual(vida(e, 2), 37); igual(vida(e, 0), 46);
});
prova('Exsanguinate', 'ganho a vida perdida mesmo além do que o oponente tinha', () => {
  const e = cena({ jogs: 3, campo: terrenos(5, 0, 'Swamp'), mao: [[0, EX], A] }); e.jogs[1].vida = 1; maxX(e, EX); igual(vida(e, 0), 46, 'perder vida não para em zero');
});
prova('Exsanguinate', 'X = 0 não faz nada; feitiço', () => {
  const e = cena({ campo: terrenos(2, 0, 'Swamp'), mao: [[0, EX], A] }); joga(e, EX); igual([vida(e, 0), vida(e, 1)], [40, 40]); ok(cemit(e).includes(EX));
  const f = cena({ campo: terrenos(4, 0, 'Swamp'), mao: [[0, EX], [0, DR], A] }); comCmd(f); turnoDele(f); ok(!temOp(f, 'conjurar', EX));
});

// ---------- Jet Medallion
const JM = 'Jet Medallion';
const med = (terras0: any[], n: string, q = 1) => cena({ campo: [...Array(q).fill([0, JM]), ...terras0, [1, GB]], mao: [[0, n], A] });
prova('Jet Medallion', 'mágica preta custa {1} a menos; o {B} não é reduzido', () => {
  ok(pode(med(terrenos(3, 0, 'Swamp'), FP), FP), '{2}{B}{B} por 3'); ok(!pode(med(terrenos(2, 0, 'Swamp'), FP), FP), '2 não bastam');
  ok(!pode(med(terrenos(1, 0, 'Swamp'), SIB), SIB), '{B}{B} não vira {B}');
});
prova('Jet Medallion', 'não reduz mágica não preta; dois medalhões reduzem 2', () => {
  ok(!pode(med(terrenos(3, 0, 'Mountain'), HG), HG), 'vermelha paga cheio'); ok(pode(med(terrenos(2, 0, 'Swamp'), FP, 2), FP), '2 medalhões: {B}{B}');
});
prova('Jet Medallion', 'X de mágica preta ganha 1', () => { const e = med(terrenos(4, 0, 'Swamp'), EX); igual(maxX(e, EX), 3); igual(vida(e, 1), 37); });
prova('Jet Medallion', 'multicolorida com preto também; habilidade (canalizar) não', () => {
  ok(pode(med([[0, 'Swamp'], [0, 'Forest']], 'Putrefy'), 'Putrefy'), 'Putrefy {1}{B}{G} por 2');
  ok(!canal(med(terrenos(3, 0, 'Swamp'), TK)), 'canalizar não é mágica');
});
prova('Jet Medallion', 'não reduz a mágica preta do oponente', () => {
  const dele = (n: number) => { const e = cena({ campo: [[0, JM], ...terrenos(n, 1, 'Swamp'), [0, GB]], mao: [A] }); e.por(1, FP, { zona: 'mao' }); e.turno.ativo = 1; e.perg = null as any; M.avancar(e, (x: any) => !!x.perg);
    let ofereceu = false; for (let g = 0; e.perg && e.turno.ativo === 1 && g < 8; g++) { if (e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === FP && o.face === undefined)) { ofereceu = true; break; }
      M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => !!x.perg); if (!e.perg) M.avancar(e, (x: any) => !!x.perg); } return ofereceu; };
  ok(dele(4), 'controle: com 4 ele pode'); ok(!dele(3), 'com 3 não paga');
});
