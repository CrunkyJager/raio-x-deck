// src/motor/testes/prova/mesa-lote61.test.ts — T69 lote 61: cartas da Mesa que faltavam (de Axgard Cavalry a Peter Parker's Camera).
// O esperado vem do texto Oracle (cards-db.js; resistência conferida no Scryfall), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1. Apoio: Grizzly Bears (2/2), Hill Giant (3/3), Vampire Nighthawk, Typhoid Rats.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, tipos } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG61;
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

prova('Axgard Cavalry', '{T}: a criatura alvo ganha ímpeto até o fim do turno', () => {
  const X = 'Axgard Cavalry'; const e = cena({ campo: [[0, X], ...terrenos(2, 0, 'Forest')], mao: [[0, GB], A] }); igual(pt(e, objN(e, 0, X)), [2, 2]); joga(e, GB); ativa(e, X); resolveTudo(e, loga(alvoN(e, GB, 0))); ok(kw(e, bears(e), 'pressa'), 'o Urso ganhou ímpeto');
  ok(objN(e, 0, X).virada, 'virou'); ataca(e, [GB]); igual(vida(e, 1), 38, 'o Urso recém-conjurado atacou');
});
prova('Barkform Harvester', 'metamorfo; alcance; {2}: põe o card alvo do seu cemitério no fundo do seu grimório', () => {
  const X = 'Barkform Harvester'; const e = cena({ campo: [[0, X], ...terrenos(2)], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [2, 3]); ok(kw(e, o, 'metamorfo') && kw(e, o, 'alcance'), 'metamorfo e alcance'); noGrim(e, HG); noCemit(e, GB); noCemit(e, CD); segue(e);
  ativa(e, X); resolveTudo(e, loga(alvoN(e, GB))); ok(!cemit(e).includes(GB) && cemit(e).includes(CD), 'só o Urso saiu do cemitério'); const g = naZona(e, 0, 'grimorio'); const topo = g.indexOf(HG) === g.length - 1 ? g.length - 1 : 0;
  igual(g.indexOf(GB), topo === 0 ? g.length - 1 : 0, 'o Urso está no fundo (o Gigante marca o topo)');
});
prova('Battered Golem', 'não desvira na sua etapa de desvirar; um artefato entra: pode desvirar', () => {
  const X = 'Battered Golem'; const e = cena({ campo: [[0, X, { virada: true }], [0, GB, { virada: true }]], mao: [[0, OR], [0, CD]] }); igual(pt(e, objN(e, 0, X)), [3, 2]); meuProximo(e, 'principal1'); ok(objN(e, 0, X).virada, 'não desvirou'); ok(!bears(e).virada, 'controle: o Urso desvirou');
  joga(e, OR, sim); ok(!objN(e, 0, X).virada, 'um artefato entrou: desvirou');
});
prova('Bloodfire Dwarf', '{R}, sacrificar: 1 de dano a cada criatura sem voar', () => {
  const X = 'Bloodfire Dwarf'; const e = cena({ campo: [[0, X], [0, 'Mountain'], [0, GB], [1, LE], [1, SC]], mao: [A] }); igual(pt(e, objN(e, 0, X)), [1, 1]); ativa(e, X); resolveTudo(e); ok(!objN(e, 0, X), 'sacrificado'); ok(!objN(e, 1, LE), 'o Elfo 1/1 morreu');
  igual(bears(e).dano, 1, 'o Urso levou 1'); igual(objN(e, 1, SC).dano || 0, 0, 'o Corvo voa: nada');
});
prova('Calamity of Cinders', 'convocar; 6 de dano a cada criatura desvirada', () => {
  const X = 'Calamity of Cinders'; const e = cena({ campo: [...terrenos(5), [0, GB], [0, HG], [1, CD], [1, GB, { virada: true }]], mao: [[0, X], A] }); ok(podeConjurar(e, X), 'cinco Montanhas e duas criaturas pagam {5}{R}{R}'); joga(e, X, ou(sim, escolhe(e, GB, HG)));
  ok(zonaDe(e, X) === 'cemiterio', 'resolveu'); ok(bears(e) && objN(e, 0, HG), 'as minhas viraram para convocar: sobrevivem'); ok(bears(e).virada && objN(e, 0, HG).virada); ok(!objN(e, 1, CD), 'o Dreadmaw desvirado morreu'); ok(bears(e, 1), 'o Urso virado dele sobrevive');
  const c = cena({ campo: terrenos(5), mao: [[0, X], A] }); ok(!podeConjurar(c, X), 'controle: sem criaturas faltam duas manas');
});
prova('Careening Mine Cart', 'ataca: cria um Tesouro; tripular 1', () => {
  const X = CM; const e = cena({ campo: [[0, X], [0, GB]], mao: [A] }); const o = objN(e, 0, X); ok(!M.temTipo(e, o, 'Creature'), 'sem tripular não é criatura'); tripula(e, X, GB); ok(M.temTipo(e, o, 'Creature') && bears(e).virada, 'tripulado pelo Urso'); igual(pt(e, o), [3, 3]);
  ataca(e, [X]); igual(vida(e, 1), 37); igual(tesouros(e).length, 1, 'atacou: um Tesouro');
});
prova('Cathartic Pyre', 'escolha um: 3 de dano na criatura ou planeswalker alvo; ou descarte até dois cards e compre a mesma quantidade', () => {
  const X = 'Cathartic Pyre'; const e = cena({ campo: [...terrenos(4), [1, HG]], mao: [[0, X], [0, X], [0, GB], [0, CD]] }); joga(e, X, ou(modos(0), alvoN(e, HG, 1))); ok(!objN(e, 1, HG), '3 de dano: o Gigante morreu'); igual(mao(e), 3);
  joga(e, X, ou(modos(1), escolhe(e, GB, CD))); ok(cemit(e).includes(GB) && cemit(e).includes(CD), 'descartei dois'); igual(mao(e), 2, 'e comprei dois'); ok(!naZona(e, 0, 'mao').includes(GB));
});
prova('Daily Bugle Newspaper', '{2}, {T}: compra um card e depois descarta um; cria um Tesouro', () => {
  const X = DB; const e = cena({ campo: [[0, X], ...terrenos(2)], mao: [[0, CD]] }); ativa(e, X); resolveTudo(e); igual(mao(e), 1, 'comprei um e descartei um'); igual(cemit(e).length, 1); igual(tesouros(e).length, 1, 'um Tesouro'); ok(objN(e, 0, X).virada, 'virou');
});
prova('Dori, Bearer of Friends', 'atropelar; entra: cria um Tesouro', () => {
  const X = DO; const e = cena({ campo: terrenos(3), mao: [[0, X], A] }); joga(e, X); const o = objN(e, 0, X); igual(pt(e, o), [3, 2]); ok(kw(e, o, 'atropelar'), 'atropelar'); igual(tesouros(e).length, 1, 'um Tesouro');
});
prova('Dwarven Grunt', 'travessia de montanha', () => {
  const X = 'Dwarven Grunt'; const t = cena({ campo: [[0, X], [1, GB], [1, 'Mountain']], mao: [A] }); igual(pt(t, objN(t, 0, X)), [1, 1]); igual(bloqueadores(t, [X]), [], 'ele tem Montanha: não bloqueia'); igual(vida(t, 1), 39);
  const c = cena({ campo: [[0, X], [1, GB], [1, 'Forest']], mao: [A] }); ok(bloqueadores(c, [X]).includes(GB), 'controle: sem Montanha o Urso pode bloquear');
});
prova('Dwarven Mauler', 'habilidades de equipar que você ativa mirando esta criatura custam {2} a menos', () => {
  const X = 'Dwarven Mauler'; const e = cena({ campo: [[0, X], [0, VK]], mao: [A] }); igual(pt(e, objN(e, 0, X)), [2, 1]); ok(temAtivar(e, VK), 'equipar {2} sai de graça no Anão'); ativa(e, VK); resolveTudo(e, loga(alvoN(e, X, 0))); igual(pt(e, objN(e, 0, X)), [4, 3], 'equipado');
  const c = cena({ campo: [[0, GB], [0, VK]], mao: [A] }); ok(!temAtivar(c, VK), 'controle: no Urso custa {2} e não há mana');
});
prova('Dwarven Trader', 'criatura 1/1 sem habilidades', () => {
  const X = 'Dwarven Trader'; const e = cena({ campo: [[0, X]], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [1, 1]); igual(cores(e, o), ['R']); ok(sub(e, o).includes('Dwarf'), 'Anão'); ok(!temAtivar(e, X), 'sem habilidades'); ataca(e, [X]); igual(vida(e, 1), 39);
});
prova('Enslaved Dwarf', '{R}, sacrificar: a criatura preta alvo recebe +1/+0 e ganha iniciativa até o fim do turno', () => {
  const X = 'Enslaved Dwarf'; const e = cena({ campo: [[0, X], [0, 'Mountain'], [0, VN], [0, TR], [0, GB]], mao: [A] }); igual(pt(e, objN(e, 0, X)), [1, 1]); const l: string[] = []; ativa(e, X); resolveTudo(e, loga(listaAlvos(e, l, alvoN(e, VN, 0))));
  ok(l.includes(VN) && l.includes(TR) && !l.includes(GB), 'só criaturas pretas são alvo: ' + l.join(', ')); ok(!objN(e, 0, X), 'sacrificado'); igual(pt(e, objN(e, 0, VN)), [3, 3]); ok(kw(e, objN(e, 0, VN), 'primeiroAtaque'), 'iniciativa');
});
prova('Flywheel Racer', 'vigilância; {T}: uma mana de qualquer cor, só se for criatura; tripular 1', () => {
  const X = 'Flywheel Racer'; const e = cena({ campo: [[0, X], [0, GB]], mao: [[0, LE], [0, CD]] }); const o = objN(e, 0, X); ok(kw(e, o, 'vigilancia'), 'vigilância'); ok(!podeConjurar(e, LE), 'sem tripular não dá mana'); tripula(e, X, GB); igual(pt(e, o), [3, 2]);
  ok(M.temTipo(e, o, 'Creature'), 'tripulado: é criatura'); ok(['W', 'U', 'B', 'R', 'G'].every(c => pacotes(e, o).some((p: any) => p[c] === 1)), 'mana de qualquer cor'); ok(podeConjurar(e, LE), 'e paga o Elfo');
});
prova('Ghostfire Slice', 'destituído; custa {2} a menos se um oponente controla uma permanente multicolorida; 4 de dano em qualquer alvo', () => {
  const X = 'Ghostfire Slice'; const e = cena({ campo: [[0, 'Mountain'], [1, KF]], mao: [[0, X], A] }); ok(podeConjurar(e, X), 'ele tem permanente multicolorida: sai por {R}'); const c = e.objs[e.jogs[0].zonas.mao.find((i: number) => e.objs[i].n === X)!]; igual(cores(e, c), [], 'incolor');
  joga(e, X, alvoJ(1)); igual(vida(e, 1), 36, '4 de dano'); const n = cena({ campo: [[0, 'Mountain'], [1, GB]], mao: [[0, X], A] }); ok(!podeConjurar(n, X), 'controle: sem multicolorida custa {2}{R}');
  const t = cena({ campo: [...terrenos(3), [1, GB]], mao: [[0, X], A] }); ok(podeConjurar(t, X), 'com três Montanhas sai pelo custo cheio');
});
prova('Gilded Ghoda', 'ataca selada: cria um Tesouro; selar 1', () => {
  const X = GH; const e = cena({ campo: [[0, X], [0, GB]], mao: [A] }); igual(pt(e, objN(e, 0, X)), [2, 2]); tripula(e, X, GB); ok(bears(e).virada, 'o Urso selou'); ataca(e, [X]); igual(vida(e, 1), 38); igual(tesouros(e).length, 1, 'selada: um Tesouro');
  const c = cena({ campo: [[0, X], [0, GB, { virada: true }]], mao: [A] }); ataca(c, [X]); igual(tesouros(c).length, 0, 'controle: sem selar, nada');
});
prova('Hangar Scrounger', 'reforço 1 (entra: +1/+1 na criatura alvo; se for outra, ela ganha a habilidade até o fim do turno); fica virada: pode descartar um card; se descartar, compra um', () => {
  const X = 'Hangar Scrounger'; const e = cena({ campo: [...terrenos(3), [0, GB]], mao: [[0, X], [0, CD], A] }); joga(e, X, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, X)), [2, 1]); igual(mais1(bears(e)), 1, 'reforço no Urso'); igual(mais1(objN(e, 0, X)), 0);
  ataca(e, [GB], ou(sim, escolhe(e, CD))); igual(vida(e, 1), 37); ok(cemit(e).includes(CD), 'o Urso ganhou a habilidade: virou, descartei'); igual(mao(e), 2, 'e comprei');
  const s = cena({ campo: [[0, X]], mao: [[0, CD], A] }); ataca(s, [X], ou(sim, escolhe(s, CD))); ok(cemit(s).includes(CD), 'ele mesmo: virou, descartei'); igual(mao(s), 2);
  const p = cena({ campo: terrenos(3), mao: [[0, X], A] }); joga(p, X, alvoN(p, X, 0)); igual(mais1(objN(p, 0, X)), 1, 'reforço nele mesmo');
});
prova('High-Speed Hoverbike', 'lampejo; voar; entra: vira até uma criatura alvo; tripular 1', () => {
  const X = 'High-Speed Hoverbike'; const e = cena({ campo: [...terrenos(2), [0, HG], [1, GB]], mao: [[0, X], A] }); joga(e, X, alvoN(e, GB, 1)); const o = objN(e, 0, X); ok(objN(e, 1, GB).virada, 'virou o Urso dele'); ok(kw(e, o, 'voar') && kw(e, o, 'lampejo'), 'voar e lampejo');
  tripula(e, X, HG); ok(M.temTipo(e, o, 'Creature'), 'tripulado'); igual(pt(e, o), [2, 2]); const s = cena({ campo: terrenos(3), mao: [[0, X], [0, LB]] }); turnoDele(s); ok(podeConjurar(s, X), 'lampejo: no turno dele');
});
prova('Holdout Settlement', '{T}: {C}; {T}, virar uma criatura desvirada sua: uma mana de qualquer cor', () => {
  const X = 'Holdout Settlement'; const e = cena({ campo: [[0, X], [0, GB]], mao: [[0, LE], [0, CD]] }); ok(podeConjurar(e, LE), 'com o Urso para virar sai {G}'); joga(e, LE); ok(objN(e, 0, LE), 'o Elfo entrou'); ok(bears(e).virada && objN(e, 0, X).virada, 'virei o terreno e o Urso');
  const c = cena({ campo: [[0, X]], mao: [[0, LE], [0, OR], [0, SR]] }); ok(!podeConjurar(c, LE), 'controle: sem criatura só dá {C}'); ok(podeConjurar(c, SR), '{C} paga o Sol Ring');
});
prova('HYDRA Assault Robot', 'outro Vilão e/ou artefato seu entra: 1 de dano ao oponente alvo', () => {
  const X = 'HYDRA Assault Robot'; const e = cena({ campo: [[0, X], ...terrenos(2, 0, 'Forest')], mao: [[0, OR], [0, GB], [0, CD]] }); igual(pt(e, objN(e, 0, X)), [1, 3]); joga(e, OR, alvoJ(1)); igual(vida(e, 1), 39, 'um artefato entrou'); joga(e, GB, alvoJ(1)); igual(vida(e, 1), 39, 'o Urso não é artefato nem Vilão');
});
prova('Karn, Argent Defender', 'artefatos e criaturas que entram no campo não fazem habilidades dispararem', () => {
  const X = 'Karn, Argent Defender'; const e = cena({ campo: [[0, X], ...terrenos(3)], mao: [[0, DO], A] }); igual(pt(e, objN(e, 0, X)), [1, 3]); joga(e, DO); ok(objN(e, 0, DO), 'Dori entrou'); igual(tesouros(e).length, 0, 'o gatilho de entrar não disparou');
  const c = cena({ campo: [[0, HG], ...terrenos(3)], mao: [[0, DO], A] }); joga(c, DO); igual(tesouros(c).length, 1, 'controle: sem Karn dispara');
});
prova('Liberated Dwarf', '{R}, sacrificar: a criatura verde alvo recebe +1/+0 e ganha iniciativa até o fim do turno', () => {
  const X = 'Liberated Dwarf'; const e = cena({ campo: [[0, X], [0, 'Mountain'], [0, VN], [0, LE], [0, GB]], mao: [A] }); igual(pt(e, objN(e, 0, X)), [1, 1]); const l: string[] = []; ativa(e, X); resolveTudo(e, loga(listaAlvos(e, l, alvoN(e, GB, 0))));
  ok(l.includes(GB) && l.includes(LE) && !l.includes(VN), 'só criaturas verdes são alvo: ' + l.join(', ')); ok(!objN(e, 0, X), 'sacrificado'); igual(pt(e, bears(e)), [3, 2]); ok(kw(e, bears(e), 'primeiroAtaque'), 'iniciativa');
});
prova('Lifecraft Engine', 'ao entrar escolha um tipo de criatura; suas criaturas Veículo são desse tipo; cada outra criatura sua do tipo escolhido recebe +1/+1; tripular 3', () => {
  const X = 'Lifecraft Engine'; const e = cena({ campo: [...terrenos(3), [0, GB], [0, HG], [0, CM], [0, CD]], mao: [[0, X], A] }); joga(e, X, tipoEsc(/Bear/)); ok(objN(e, 0, X), 'entrou'); igual(pt(e, bears(e)), [3, 3], 'o Urso (tipo escolhido) +1/+1'); igual(pt(e, objN(e, 0, HG)), [3, 3], 'o Gigante não');
  tripula(e, CM, HG); const c = objN(e, 0, CM); ok(sub(e, c).includes('Bear'), 'o Veículo tripulado é Urso'); igual(pt(e, c), [4, 4], 'e recebe +1/+1'); tripula(e, X, CD); const o = objN(e, 0, X); ok(M.temTipo(e, o, 'Creature'), 'tripular 3 com o Dreadmaw'); igual(pt(e, o), [4, 4], 'ele mesmo não recebe');
});
prova('Manhole Missile', '3 de dano na criatura alvo; pode pôr um card da mão no fundo do grimório; se puser, compra um card', () => {
  const X = 'Manhole Missile'; const e = cena({ campo: [...terrenos(2), [1, HG]], mao: [[0, X], [0, CD]] }); joga(e, X, ou(alvoN(e, HG, 1), sim, escolhe(e, CD))); ok(!objN(e, 1, HG), 'o Gigante morreu'); igual(zonaDe(e, CD), 'grimorio', 'o Dreadmaw foi para o grimório'); igual(mao(e), 1, 'e comprei um');
  const n = cena({ campo: [...terrenos(2), [1, HG]], mao: [[0, X], [0, CD]] }); joga(n, X, ou(alvoN(n, HG, 1), nao, (p: any) => p.tipo !== 'acao' && p.tipo !== 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => ['pronto', 'nenhum', 'nao'].includes(o.a))) : -1)); ok(naZona(n, 0, 'mao').includes(CD), 'sem pôr: fico com o card'); igual(mao(n), 1);
});
prova('Mobile Homestead', 'tem ímpeto enquanto você controla uma Montaria; ataca: olha o topo do grimório; se for terreno, pode pô-lo no campo virado; tripular 2', () => {
  const X = 'Mobile Homestead'; const e = cena({ campo: [[0, X], [0, GB], [0, GH]], mao: [A] }); const o = objN(e, 0, X); ok(kw(e, o, 'pressa'), 'com Montaria: ímpeto'); tripula(e, X, GB); igual(pt(e, o), [3, 3]); ataca(e, [X], sim); igual(vida(e, 1), 37);
  igual(terras(e).length, 1, 'o terreno do topo entrou'); ok(terras(e)[0].virada, 'virado'); const c = cena({ campo: [[0, X], [0, GB]], mao: [A] }); ok(!kw(c, objN(c, 0, X), 'pressa'), 'controle: sem Montaria não tem ímpeto');
  const n = cena({ campo: [[0, X], [0, GB]], mao: [A] }); noGrim(n, HG); segue(n); tripula(n, X, GB); ataca(n, [X], sim); igual(terras(n).length, 0, 'topo não é terreno: nada'); ok(!objN(n, 0, HG));
});
prova("Peter Parker's Camera", 'entra com três marcadores de filme; {2}, {T}, remover um marcador de filme: copia a habilidade ativada ou disparada alvo sua', () => {
  const X = "Peter Parker's Camera"; const e = cena({ campo: [...terrenos(5), [0, DB]], mao: [[0, X], [0, CD]] }); joga(e, X); const o = objN(e, 0, X); igual(marc(o, 'film'), 3, 'três marcadores de filme'); ok(!temAtivar(e, X), 'sem habilidade na pilha não há alvo');
  ativa(e, DB); ok(e.pilha.length === 1 && temAtivar(e, X), 'com a habilidade do Jornal na pilha a Câmera pode copiar'); ativa(e, X); resolveTudo(e); igual(marc(o, 'film'), 2, 'gastou um filme'); ok(o.virada, 'virou'); igual(tesouros(e).length, 2, 'o Jornal e a cópia: dois Tesouros');
  igual(cemit(e).length, 2, 'dois descartes');
});
