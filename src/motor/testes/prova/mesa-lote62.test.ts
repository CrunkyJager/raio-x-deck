// src/motor/testes/prova/mesa-lote62.test.ts — T69 lote 62: cartas da Mesa (lista fixa do FARSEER, 24 cartas, de Plundering Barbarian a Etali's Favor).
// O esperado vem do texto Oracle (cards-db.js; resistência conferida no Scryfall), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1. Apoio: Grizzly Bears (2/2), Hill Giant (3/3), Vampire Nighthawk, Typhoid Rats.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, tipos } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG62;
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

prova('Plundering Barbarian', 'entra: escolha um: destruir o artefato alvo; ou criar um Tesouro', () => {
  const X = 'Plundering Barbarian'; const e = cena({ campo: [...terrenos(6), [1, SR]], mao: [[0, X], [0, X], A] }); joga(e, X, ou(modos(0), alvoN(e, SR, 1))); igual(pt(e, objN(e, 0, X)), [2, 2]); ok(!objN(e, 1, SR), 'o Sol Ring dele foi destruído'); igual(tesouros(e).length, 0);
  joga(e, X, modos(1)); igual(tesouros(e).length, 1, 'segundo modo: um Tesouro'); ok(cemitDe(e, 1).includes(SR));
});
prova('Stalactite Dagger', 'entra: ficha 1/1 incolor Metamorfo com metamorfo; equipada +1/+1 e é de todos os tipos de criatura; equipar {2}', () => {   // conserto: metamorfo da equipada na camada 4 (base.ts morfoEquip)
  const X = 'Stalactite Dagger'; const e = cena({ campo: [...terrenos(4, 0, 'Wastes'), [0, GB], [0, 'Lord of Atlantis']], mao: [[0, X], A] }); joga(e, X); const f = fichas(e); igual(f.length, 1, 'uma ficha'); ok(kw(e, f[0], 'metamorfo'), 'ficha com metamorfo'); igual(cores(e, f[0]), [], 'incolor');
  igual(pt(e, f[0]), [2, 2], 'a ficha Metamorfo é Tritão: 1/1 + Lord'); igual(pt(e, bears(e)), [2, 2], 'Urso sem o Punhal não é Tritão');
  ativa(e, X); resolveTudo(e, loga(alvoN(e, GB, 0))); igual(pt(e, bears(e)), [4, 4], 'equipado: +1/+1 do Punhal e +1/+1 do Lord');
});
prova('Stoke the Flames', 'convocar; 4 de dano em qualquer alvo', () => {
  const X = 'Stoke the Flames'; const e = cena({ campo: [...terrenos(2), [0, GB], [0, HG]], mao: [[0, X], A] }); ok(podeConjurar(e, X), 'duas Montanhas e duas criaturas pagam {2}{R}{R}'); joga(e, X, ou(alvoJ(1), escolhe(e, GB, HG))); igual(vida(e, 1), 36, '4 de dano');
  ok(bears(e).virada && objN(e, 0, HG).virada, 'as criaturas viraram para convocar'); const c = cena({ campo: terrenos(2), mao: [[0, X], A] }); ok(!podeConjurar(c, X), 'controle: sem criaturas não paga');
});
prova('Sudden Shock', 'segundo dividido; 2 de dano em qualquer alvo', () => {
  const X = 'Sudden Shock'; const e = cena({ campo: [...terrenos(2), ...ILHAS], mao: [[0, X], A] }); igual(eleAnulaAlvo(e, X) ? 1 : 0, 0, 'segundo dividido: ele não pode responder com Counterspell'); igual(vida(e, 1), 38, '2 de dano');
  const c = cena({ campo: [...terrenos(2), ...ILHAS], mao: [[0, SK], A] }); ok(eleAnulaAlvo(c, SK), 'controle: o Shock ele anula');
});
prova("Survivors' Encampment", '{T}: {C}; {T}, virar uma criatura sua desvirada: uma mana de qualquer cor', () => {
  const X = "Survivors' Encampment"; const e = cena({ campo: [[0, X], [0, GB]], mao: [[0, LE], A] }); const o = objN(e, 0, X); ok(sub(e, o).includes('Desert'), 'Deserto'); ok(podeConjurar(e, LE), 'com o Urso desvirado dá {G}'); joga(e, LE); ok(objN(e, 0, LE), 'o Elfo entrou'); ok(bears(e).virada, 'o Urso virou');
  const c = cena({ campo: [[0, X], [0, GB, { virada: true }]], mao: [[0, LE], [0, OR]] }); ok(!podeConjurar(c, LE), 'controle: Urso virado, só {C}'); ok(soC(pacotes(c, objN(c, 0, X)), 1), 'só incolor: ' + JSON.stringify(pacotes(c, objN(c, 0, X))));
});
prova('Three Tree Mascot', 'metamorfo; {1}: uma mana de qualquer cor, uma vez por turno', () => {
  const X = 'Three Tree Mascot'; const e = cena({ campo: [[0, X], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, LE], [0, LE], A] }); const o = objN(e, 0, X); igual(pt(e, o), [2, 1]); ok(kw(e, o, 'metamorfo'), 'metamorfo'); ok(M.temTipo(e, o, 'Artifact'), 'artefato');
  ok(podeConjurar(e, LE), '{1} vira {G}'); joga(e, LE); igual(quantos(e, 0, LE), 1); ok(!podeConjurar(e, LE), 'segunda vez no turno não: falta {G}');
});
prova('Universal Automaton', 'metamorfo (é de todos os tipos de criatura)', () => {
  const X = 'Universal Automaton'; const e = cena({ campo: [[0, X], [0, K], ...terrenos(3)], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [1, 1]); ok(kw(e, o, 'metamorfo'), 'metamorfo'); ok(M.temTipo(e, o, 'Artifact'), 'artefato');
  ativa(e, K); resolveTudo(e); igual(fichas(e).length, 2, 'o Krenko conta o Autômato como Goblin: duas fichas');
});
prova('Vault Robber', '{1}, {T}, exilar um card de criatura do seu cemitério: cria um Tesouro', () => {
  const X = 'Vault Robber'; const e = cena({ campo: [[0, X], [0, 'Wastes']], mao: [A] }); igual(pt(e, objN(e, 0, X)), [1, 3]); noCemit(e, LB); ok(!temAtivar(e, X), 'só mágica no cemitério: não ativa');
  noCemit(e, GB); segue(e); ativa(e, X); resolveTudo(e, loga(escolhe(e, GB))); igual(tesouros(e).length, 1, 'um Tesouro'); ok(exilado(e, GB), 'o Urso foi exilado'); ok(cemit(e).includes(LB), 'o Raio fica'); ok(objN(e, 0, X).virada);
});
prova('Volatile Fault', '{T}: {C}; {1}, {T}, sacrificar: destrói o terreno não básico alvo de um oponente; ele pode buscar um terreno básico; você cria um Tesouro', () => {
  const X = 'Volatile Fault'; const e = cena({ campo: [[0, X], [0, 'Wastes'], [1, 'Command Tower'], [1, 'Forest']], mao: [A] }); noGrim(e, 'Island', 1); segue(e); const l: string[] = [];
  ativaK(e, X, 1); resolveTudo(e, loga(ou(listaAlvos(e, l, alvoN(e, 'Command Tower', 1)), sim, escolhe(e, 'Island'), (p: any) => p.tipo === 'buscar' ? Math.max(0, p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Island')) : -1)));
  ok(!l.includes('Forest'), 'o básico dele não é alvo: ' + l.join(', ')); ok(!objN(e, 1, 'Command Tower'), 'a Torre foi destruída'); ok(objN(e, 1, 'Island'), 'ele buscou uma Ilha'); igual(tesouros(e).length, 1, 'Tesouro para mim'); ok(!objN(e, 0, X), 'sacrificada');
});
prova("Zoyowa's Justice", 'o dono do artefato ou criatura alvo de valor de mana 1+ embaralha no grimório e descobre X (X = valor de mana)', () => {
  const X = "Zoyowa's Justice"; const e = cena({ campo: [...terrenos(2), [1, HG], [1, OR]], mao: [[0, X], A] }); noGrim(e, CD, 1); noGrim(e, GB, 1); const l: string[] = [];
  joga(e, X, ou(listaAlvos(e, l, alvoN(e, HG, 1)), sim, (p: any) => p.j === 1 && /jogar|escolh|descobr/.test(p.tipo) ? 0 : -1)); ok(!l.includes(OR), 'o Ornithopter (valor 0) não é alvo');
  const dele = [...noCampo(e, 1), ...naZona(e, 1, 'mao')]; igual(dele.filter(n => n === HG || n === GB).length, 1, 'descobrir 4: o Gigante ou o Urso volta para ele: ' + dele.join(', ')); ok(!dele.includes(CD), 'o Dreadmaw (6) não'); ok(cemit(e).includes(X));
});
prova('Dungeon Delver', 'antecedente: comandantes seus têm "habilidades de sala das suas masmorras disparam uma vez a mais"', () => {
  const sala = (comDelver: boolean) => { const campo: any[] = [[0, 'Secret Door'], ...terrenos(5, 0, 'Island')]; if (comDelver) campo.push([0, 'Dungeon Delver']); const e = cena({ cmd: [SRAM], campo, mao: [A] }); e.por(0, SRAM).cmd = true;
    ativa(e, 'Secret Door'); resolveTudo(e, loga((p: any) => /masm|dungeon/i.test(p.tipo) || p.ops.some((o: any) => /Tomb/.test(JSON.stringify(o))) ? Math.max(0, nomeOp(/Tomb of Annihilation/)(p)) : -1)); return e; };
  const e = sala(true); igual(e.jogs[0].masm?.nome, 'Tomb of Annihilation'); igual([vida(e, 0), vida(e, 1)], [38, 38], 'Trapped Entry duas vezes: cada um perde 2');
  const c = sala(false); igual([vida(c, 0), vida(c, 1)], [39, 39], 'controle: sem o Delver, uma vez');
});
prova('Candlekeep Sage', 'antecedente: comandantes seus têm "entra ou sai do campo: compre um card"', () => {
  const X = 'Candlekeep Sage'; const e = cena({ cmd: [SRAM], campo: [[0, X], ...terrenos(2, 0, 'Plains'), [0, 'Mountain']], mao: [[0, LB], A] }); const m0 = mao(e); conjDe(e, SRAM, 'comando'); ok(objN(e, 0, SRAM), 'Sram entrou'); igual(mao(e), m0 + 1, 'entrou: comprei 1');
  joga(e, LB, alvoN(e, SRAM, 0)); ok(!objN(e, 0, SRAM), 'Sram morreu'); igual(mao(e), m0 + 1, 'saiu: comprei mais 1 (o Raio saiu da mão)');
  const c = cena({ campo: [[0, X], ...terrenos(2, 0, 'Plains')], mao: [[0, SRAM], A] }); const c0 = mao(c); joga(c, SRAM); igual(mao(c), c0 - 1, 'controle: Sram que não é comandante não compra');
});
prova('Knowledge Exploitation', 'rondar {3}{U}; procura uma instantânea ou feitiço no grimório do oponente alvo e você pode conjurá-la de graça', () => {
  const X = 'Knowledge Exploitation'; const e = cena({ campo: terrenos(7, 0, 'Island'), mao: [[0, X], A] }); noGrim(e, DV, 1); const m0 = mao(e);
  joga(e, X, ou(alvoJ(1), sim, (p: any) => p.tipo === 'talvez' ? 0 : -1, escolhe(e, DV))); ok(cemitDe(e, 1).includes(DV) || cemit(e).includes(DV), 'a Divination dele foi conjurada'); igual(mao(e), m0 - 1 + 2, 'por mim: comprei 2');
  const r = cena({ campo: [...terrenos(4, 0, 'Island'), [0, 'Alora, Merry Thief']], mao: [[0, X], A] }); ok(!podeConjurar(r, X), 'sem rondar: 4 Ilhas não pagam'); ataca(r, ['Alora, Merry Thief'], pronto); igual(vida(r, 1), 37); ok(podeConjurar(r, X), 'Ladino causou dano de combate: rondar {3}{U}');
});
prova('Alora, Merry Thief', 'você ataca: até uma criatura atacante alvo não pode ser bloqueada neste turno; volta à mão do dono no começo da próxima etapa final', () => {
  const X = 'Alora, Merry Thief'; const e = cena({ campo: [[0, X], [0, GB], [1, HG]], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [3, 2]); ok(sub(e, o).includes('Rogue'), 'Ladino'); let bl: string[] = [];
  ate(e, 'atacar'); atacaCom(e, o); atacaCom(e, bears(e)); fecha(e, 'atacar'); andaAte(e, 'principal2', loga((p: any) => { if (p.tipo === 'bloquear') { bl = p.ops.filter((q: any) => q.a === 'bloquear').map((q: any) => e.objs[q.at ?? q.alvo ?? q.o]?.n ?? JSON.stringify(q)); return p.ops.findIndex((q: any) => q.a === 'pronto'); } return alvoN(e, GB, 0)(p); }));
  ok(!JSON.stringify(bl).includes(GB), 'o Urso não pode ser bloqueado: ' + JSON.stringify(bl)); igual(vida(e, 1), 35); passoFinal(e); ok(naMaoTem(e, GB), 'o Urso voltou para a mão'); ok(objN(e, 0, X), 'Alora fica');
});
prova('Brazen Bluff', 'mágica não-criatura alvo do oponente: ele pode exilá-la; se não exilar, você pode conjurar uma não-criatura da mão de graça', () => {
  const caso = (exila: boolean) => { const e = cena({ campo: terrenos(2), mao: [[0, 'Brazen Bluff'], [0, DV], [0, GB]] }); oponenteConjura(e, 'Brainstorm'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Brazen Bluff'); const quem: number[] = [];
    resolveTudo(e, loga((p: any) => { if (p.tipo === 'talvez') { quem.push(p.j); return p.j === 1 ? (exila ? 0 : 1) : 0; } return p.tipo === 'jogar' || p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === DV) : -1; })); igual(quem[0], 1, 'quem decide é o dono da mágica'); return e; };
  const e = caso(true); igual(zonaDe(e, 'Brainstorm'), 'exilio', 'ele exilou o Brainstorm'); ok(naMaoTem(e, DV), 'então não conjuro nada');
  const n = caso(false); igual(zonaDe(n, DV), 'cemiterio', 'ele não exilou: conjurei a Divination de graça'); ok(naMaoTem(n, GB), 'criatura não');
});
prova("Jaya's Phoenix", 'voar, ímpeto; dano de combate a jogador: copia a próxima habilidade de lealdade neste turno; você conjura planeswalker: pode voltar do cemitério ao campo', () => {
  const X = "Jaya's Phoenix"; const e = cena({ campo: [[0, X], [0, UP]], mao: [[0, 'Mountain']] }); const o = objN(e, 0, X); igual(pt(e, o), [3, 3]); ok(kw(e, o, 'voar') && kw(e, o, 'pressa'), 'voar e ímpeto'); const p = objN(e, 0, UP), l0 = leal(p);
  ataca(e, [X]); igual(vida(e, 1), 37); ativaLeal(e, UP, 1); resolveTudo(e, corR); igual(soma(e), 2, 'o +1 copiado dá duas manas'); igual(leal(p) - l0, 1, 'só a original paga');
  const c = cena({ campo: [...terrenos(3, 0, 'Island')], mao: [[0, JB], A] }); noCemit(c, X); joga(c, JB, sim); ok(objN(c, 0, X), 'conjurei o Jace: a Fênix voltou');
  const h = cena({ campo: terrenos(5), mao: [[0, X], A] }); joga(h, X); ataca(h, [X]); igual(vida(h, 1), 37, 'ímpeto: ataca no turno em que entrou');
});
prova('Akki Battle Squad', 'uma ou mais criaturas modificadas suas atacam: desvira as modificadas e há uma fase de combate a mais; uma vez por turno', () => {
  const X = 'Akki Battle Squad'; const e = cena({ campo: [[0, X], [0, GB]], mao: [A] }); igual(pt(e, objN(e, 0, X)), [6, 6]); bears(e).marc['+1/+1'] = 1; let ataques = 0;
  ate(e, 'atacar'); atacaCom(e, bears(e)); fecha(e, 'atacar'); andaAte(e, 'principal2', loga((p: any) => { if (p.tipo === 'atacar') { ataques++; if (ataques === 1) { const k = p.ops.findIndex((q: any) => q.a === 'atacar' && e.objs[q.id].n === GB); if (k >= 0) return k; } return p.ops.findIndex((q: any) => q.a === 'pronto'); } return p.tipo === 'bloquear' ? p.ops.findIndex((q: any) => q.a === 'pronto') : -1; }));
  igual(vida(e, 1), 34, 'o Urso 3/3 atacou duas vezes'); igual(ataques >= 1, true);
  const c = cena({ campo: [[0, X], [0, GB]], mao: [A] }); ataca(c, [GB]); igual(vida(c, 1), 38, 'controle: Urso sem modificação, um combate só'); ok(bears(c).virada, 'e não desvira');
});
prova('Carpet of Flowers', 'começo de cada principal sua: se ainda não deu mana neste turno, pode dar X manas de uma cor, X = Ilhas do oponente alvo', () => {   // conserto: limite seFez (a recusa não conta)
  const X = 'Carpet of Flowers'; const e = cena({ campo: [[0, X], [1, 'Island'], [1, 'Island'], [1, 'Island'], [1, 'Forest']], mao: [[0, OR], [0, CD]] }); let perguntas = 0;
  meuProximo(e, 'principal1', (p: any) => { if (p.tipo === 'talvez') { perguntas++; return p.ops.findIndex((o: any) => o.a === 'nao'); } return -1; }); segue(e); resolveTudo(e, (p: any) => { if (p.tipo === 'talvez') { perguntas++; return p.ops.findIndex((o: any) => o.a === 'nao'); } return -1; });
  igual(perguntas, 1, 'a 1ª principal perguntou'); igual(e.jogs[0].reserva.G || 0, 0, 'recusei'); let extra = ''; andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'talvez') { extra += e.turno.passo + ' '; return p.ops.findIndex((o: any) => o.a === 'nao'); } return semAtq(p); }); igual(extra, '', 'nada perguntado entre as principais'); segue(e); resolveTudo(e, loga(ou(sim, alvoJ(1), corG)));
  igual(e.jogs[0].reserva.G || 0, 3, 'a 2ª principal pergunta de novo: três Ilhas, {G}{G}{G}: ' + reserva(e));
  const c = cena({ campo: [[0, X], [1, 'Island'], [1, 'Forest']], mao: [[0, OR], [0, CD]] }); let n2 = 0; meuProximo(c, 'principal1', ou(sim, alvoJ(1), corG)); segue(c); resolveTudo(c, ou(sim, alvoJ(1), corG)); igual(c.jogs[0].reserva.G || 0, 1, 'aceitei na 1ª');
  andaAte(c, 'principal2', (p: any) => { if (p.tipo === 'talvez') n2++; return p.tipo === 'talvez' ? 0 : semAtq(p); }); segue(c); resolveTudo(c, (p: any) => { if (p.tipo === 'talvez') n2++; return 0; }); igual(n2, 0, 'controle: já deu mana, a 2ª principal não pergunta');
});
prova('Champions of the Perfect', 'custo adicional: contemplar um Elfo e exilá-lo; você conjura criatura: compra 1; sai do campo: o card exilado volta à mão do dono', () => {
  const X = 'Champions of the Perfect'; const e = cena({ campo: terrenos(6, 0, 'Forest'), mao: [[0, X], [0, LE], [0, GB], A] }); joga(e, X, loga(ou(escolhe(e, LE), sim))); igual(pt(e, objN(e, 0, X)), [6, 6]); ok(exilado(e, LE), 'o Elfo foi exilado');
  const m0 = mao(e); joga(e, GB); igual(mao(e), m0 - 1 + 1, 'conjurei o Urso: comprei 1'); M.mover(e, objN(e, 0, X).id, 'cemiterio'); segue(e); resolveTudo(e); ok(naMaoTem(e, LE), 'saiu do campo: o Elfo voltou à mão');
  const c = cena({ campo: terrenos(4, 0, 'Forest'), mao: [[0, X], A] }); ok(!podeConjurar(c, X), 'controle: sem Elfo não conjura');
});
prova("Kozilek's Command", 'escolha dois: o jogador alvo cria X Crias 0/1 (sacrificar: {C}); vidência X e compra 1; exila criatura de valor X ou menos; exila até X cards de cemitérios', () => {
  const X = "Kozilek's Command"; const e = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, X], A] }); const m0 = mao(e); joga(e, X, loga(ou(xIgual(2), modos(0, 1), alvoJ(0), escolhe(e)))); const f = fichas(e); igual(f.length, 2, 'duas Crias');
  igual(pt(e, f[0]), [0, 1]); ok(sub(e, f[0]).includes('Spawn'), 'Cria Eldrazi'); igual(mao(e), m0 - 1 + 1, 'comprei 1');
  const d = cena({ campo: [...terrenos(4, 0, 'Wastes'), [1, GB], [1, HG]], mao: [[0, X], A] }); noCemit(d, LB, 1); noCemit(d, DV, 1); noCemit(d, CD, 1); const l: string[] = [];
  joga(d, X, loga(ou(xIgual(2), modos(2, 3), listaAlvos(d, l, alvos(d, GB, LB, DV))))); ok(!objN(d, 1, GB), 'Urso (2) exilado'); ok(exilado(d, GB)); ok(objN(d, 1, HG), 'o Gigante (4) fica'); igual(['Lightning Bolt', 'Divination'].filter(n => exilado(d, n)).length, 2, 'dois do cemitério'); ok(cemitDe(d, 1).includes(CD), 'o terceiro fica');
});
prova('Grove of the Guardian', '{T}: {C}; {3}{G}{W}, {T}, virar duas criaturas suas desviradas, sacrificar: ficha 8/8 verde e branca Elemental com vigilância', () => {
  const X = 'Grove of the Guardian'; const e = cena({ campo: [[0, X], [0, 'Forest'], [0, 'Plains'], ...terrenos(3, 0, 'Wastes'), [0, GB], [0, HG]], mao: [A] }); ok(temAtivarK(e, X, 1), 'oferece a ficha'); ativaK(e, X, 1); resolveTudo(e, loga(escolhe(e, GB, HG)));
  const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [8, 8]); igual(cores(e, f[0]), ['G', 'W']); ok(kw(e, f[0], 'vigilancia'), 'vigilância'); ok(bears(e).virada && objN(e, 0, HG).virada, 'as duas viraram'); ok(!objN(e, 0, X), 'sacrificado');
  const c = cena({ campo: [[0, X], [0, 'Forest'], [0, 'Plains'], ...terrenos(3, 0, 'Wastes'), [0, GB]], mao: [A] }); ok(!temAtivarK(c, X, 1), 'controle: uma criatura só não paga');
});
prova('The Key to the Vault', 'equipada causa dano de combate a jogador: olha esse tanto do topo, pode exilar uma não-terreno e conjurá-la de graça; o resto vai para o fundo; equipar {2}{U}', () => {
  const X = 'The Key to the Vault'; const e = cena({ campo: [[0, X], [0, HG], [0, 'Island'], [0, 'Wastes'], [0, 'Wastes']], mao: [A] }); noGrim(e, DV); ativa(e, X); resolveTudo(e, loga(alvoN(e, HG, 0))); const m0 = mao(e);
  ataca(e, [HG], ou(sim, escolhe(e, DV), (p: any) => p.tipo === 'jogar' ? Math.max(0, p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === DV)) : -1)); igual(vida(e, 1), 37); ok(cemit(e).includes(DV), 'conjurei a Divination de graça'); igual(mao(e), m0 + 2, 'comprei 2');
});
prova('The Reality Chip', 'pode olhar o topo; presa a uma criatura: você pode jogar terrenos e conjurar mágicas do topo do grimório; reconfigurar {2}{U}', () => {   // conserto: podeJogar do topo com se presaA criatura
  const X = 'The Reality Chip'; const e = cena({ campo: [[0, X], [0, GB], [0, 'Island'], ...terrenos(6, 0, 'Wastes')], mao: [A] }); igual(pt(e, objN(e, 0, X)), [0, 4]); noGrim(e, GM); ok(!doGrimorio(e, GM), 'solta: não joga do topo');   // Gold Myr no lugar do Hill Giant: o Gigante pede {R} e a cena só tem Wastes e Ilha
  ativa(e, X); resolveTudo(e, loga(alvoN(e, GB, 0))); ok(!M.temTipo(e, objN(e, 0, X), 'Creature'), 'presa: não é criatura'); ok(doGrimorio(e, GM), 'presa: o Gold Myr do topo pode ser conjurado');
});
prova("Etali's Favor", 'encantar criatura sua; entra: descobrir 3; a encantada recebe +1/+1 e atropelar', () => {
  const X = "Etali's Favor"; const e = cena({ campo: [...terrenos(3), [0, HG], [1, GB]], mao: [[0, X], A] }); noGrim(e, CD); noGrim(e, GB); const l: string[] = [];
  joga(e, X, loga(ou((p: any) => { if (p.tipo === 'encantar') { l.push(...p.ops.filter((q: any) => q.o !== undefined).map((q: any) => e.objs[q.o].n + e.objs[q.o].ctrl)); return pega(e, HG, 0)(p); } return -1; }, sim)));
  ok(!l.includes(GB + '1'), 'criatura dele não é opção: ' + l.join(', ')); igual(pt(e, objN(e, 0, HG)), [4, 4]); ok(kw(e, objN(e, 0, HG), 'atropelar'), 'atropelar'); ok(bears(e, 0), 'descobrir 3: o Urso do topo entrou de graça');
});
