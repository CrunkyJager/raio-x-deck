// src/motor/testes/prova/exemplos-lote63.test.ts — T69 lote 63: cartas dos 4 exemplos que faltavam (15, de One with the Kami a Vampire Socialite).
// O esperado vem do texto Oracle (cards-db.js; resistência conferida no Scryfall), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1. Apoio: Grizzly Bears (2/2), Hill Giant (3/3), Vampire Nighthawk, Typhoid Rats.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, tipos } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG63;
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


const FS = 'Fauna Shaman';
/** ataca parando em cada pergunta (o andaAte deixa o agente responder as do meio do combate) */
const atacaPerg = (e: any, quem: string[], f: (p: any) => number) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); const para = (x: any) => !!x.perg || x.turno.passo === 'principal2';
  for (let g = 0; g < 200 && e.turno.passo !== 'principal2' && !e.fim; g++) { if (!e.perg) { M.avancar(e, para); continue; } const p = e.perg; const k = p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
    M.responder(e, k >= 0 ? k : M.agenteBasico()(e, p), para); } };
const morre = (e: any, o: any, f = (_p: any) => -1) => { M.mover(e, o.id, 'cemiterio'); segue(e); resolveTudo(e, loga(f)); };
const espiritos = (e: any) => fichas(e).filter((o: any) => sub(e, o).includes('Spirit'));

prova('One with the Kami', 'lampejo; encantar criatura sua; a encantada ou outra criatura modificada sua morre: X fichas 1/1 Espírito (X = poder dela)', () => {
  const X = 'One with the Kami'; const e = cena({ campo: [...terrenos(4, 0, 'Forest'), [0, HG], [0, GB], [0, LE]], mao: [[0, X], A] }); joga(e, X, (p: any) => p.tipo === 'encantar' ? pega(e, HG, 0)(p) : -1); ok(objN(e, 0, X).anexo?.id === objN(e, 0, HG).id, 'presa ao Gigante');
  morre(e, objN(e, 0, LE)); igual(espiritos(e).length, 0, 'controle: o Elfo sem modificação não conta'); bears(e).marc['+1/+1'] = 1; morre(e, bears(e)); igual(espiritos(e).length, 3, 'Urso modificado (3/3) morreu: três Espíritos'); igual(pt(e, espiritos(e)[0]), [1, 1]);
  morre(e, objN(e, 0, HG)); igual(espiritos(e).length, 6, 'o Gigante encantado (3) morreu: mais três');
});
prova('Silkguard', 'marcador +1/+1 em até X criaturas suas; Auras, Equipamentos e criaturas modificadas suas ganham antimagia até o fim do turno', () => {
  const X = 'Silkguard'; const e = cena({ campo: [...terrenos(3, 0, 'Forest'), [0, GB], [0, HG], [0, LE], [1, VN]], mao: [[0, X], A] }); const l: string[] = [];
  joga(e, X, loga(ou(xIgual(2), listaAlvos(e, l, alvos(e, GB, HG))))); ok(!l.includes(VN), 'criatura dele não é alvo'); igual(pt(e, bears(e)), [3, 3]); igual(pt(e, objN(e, 0, HG)), [4, 4]);
  ok(kw(e, bears(e), 'antimagia') && kw(e, objN(e, 0, HG), 'antimagia'), 'as modificadas têm antimagia'); ok(!kw(e, objN(e, 0, LE), 'antimagia'), 'o Elfo sem marcador não');
});
prova('Thornbite Staff', 'equipada tem "{2}, {T}: 1 de dano em qualquer alvo" e "uma criatura morre: desvire esta"; Xamã entra: pode anexar; equipar {4}', () => {
  const X = 'Thornbite Staff'; const e = cena({ campo: [[0, X], ...terrenos(6), [0, GB], [1, HG]], mao: [A] }); ativa(e, X); resolveTudo(e, loga(alvoN(e, GB, 0))); ok(objN(e, 0, X).anexo?.id === bears(e).id, 'equipar {4}');
  ativa(e, GB); resolveTudo(e, loga(alvoJ(1))); igual(vida(e, 1), 39, '1 de dano'); ok(bears(e).virada, 'o Urso virou'); morre(e, objN(e, 1, HG)); ok(!bears(e).virada, 'uma criatura morreu: o Urso desvirou');
  const x = cena({ campo: [[0, X], [0, GB], ...terrenos(3, 0, 'Forest')], mao: [A] }); entra(x, 0, FS, sim); ok(objN(x, 0, X).anexo?.id === objN(x, 0, FS).id, 'o Xamã entrou: o Cajado foi anexado a ele');
});
prova('Three Tree City', 'entra: escolha um tipo de criatura; {T}: {C}; {2}, {T}: escolha uma cor, adicione uma mana dela por criatura sua do tipo escolhido', () => {
  const X = 'Three Tree City'; const e = cena({ campo: [[0, GD], [0, GD], [0, K], [0, GB], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, X], [0, 'Conspicuous Snoop'], A] }); e.turno.feito = false; jogaTerreno(e, X, tipoEsc(/Goblin/)); ok(objN(e, 0, X), 'entrou');
  ok(podeConjurar(e, 'Conspicuous Snoop'), 'três Goblins: com as Wastes pagando {2}, a City dá {R}{R}{R}');
  const c = cena({ campo: [[0, GB], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, X], [0, 'Conspicuous Snoop'], A] }); c.turno.feito = false; jogaTerreno(c, X, tipoEsc(/Goblin/)); ok(!podeConjurar(c, 'Conspicuous Snoop'), 'controle: sem Goblins não dá {R}');
});
prova('Conspicuous Snoop', 'joga com o topo revelado; pode conjurar Goblins do topo; com um Goblin no topo, tem as habilidades ativadas dele', () => {
  const X = 'Conspicuous Snoop'; const e = cena({ campo: [[0, X], ...terrenos(2)], mao: [A] }); noGrim(e, LB); segue(e); ok(!doGrimorio(e, LB), 'o Raio no topo não'); noGrim(e, GD); segue(e); ok(doGrimorio(e, GD), 'o Goblin Guide no topo pode ser conjurado');
  conjDe(e, GD, 'grimorio'); ok(objN(e, 0, GD), 'conjurei do topo'); noGrim(e, K); (e as any).perg = null; ok(temAtivar(e, X), 'Krenko no topo: o Snoop ativa'); ativa(e, X); resolveTudo(e); igual(fichas(e).length, 2, 'dois Goblins meus: duas fichas'); ok(objN(e, 0, X).virada);
});
prova('Goblin Lackey', 'causa dano a jogador: pode pôr um permanente Goblin da mão no campo', () => {
  const X = 'Goblin Lackey'; const e = cena({ campo: [[0, X]], mao: [[0, K], [0, GB], A] }); igual(pt(e, objN(e, 0, X)), [1, 1]); ataca(e, [X], ou(sim, escolhe(e, K))); igual(vida(e, 1), 39); ok(objN(e, 0, K), 'o Krenko entrou da mão'); ok(naMaoTem(e, GB), 'o Urso não é Goblin');
});
prova('Goblin Recruiter', 'entra: busca quantos Goblins quiser, embaralha e põe no topo', () => {
  const X = 'Goblin Recruiter'; const e = cena({ campo: terrenos(2), mao: [[0, X], A] }); noGrim(e, GD); noGrim(e, K); noGrim(e, LB); for (let i = 0; i < 5; i++) noGrim(e, 'Wastes');
  joga(e, X, loga(ou(sim, escolhe(e, GD, K)))); const g = naZona(e, 0, 'grimorio'); igual(g.slice(-2).sort(), [GD, K].sort(), 'os dois Goblins no topo: ' + g.slice(-4).join(', ')); igual(g.length, 38, 'nada saiu do grimório');
});
reprovada('Grenzo, Havoc Raiser', 'criatura sua causa dano de combate a jogador: incita criatura dele; ou exila o topo dele e você pode conjurá-lo neste turno com mana de qualquer cor', 'o modo incitar nunca é oferecido: o Urso causa dano, o Gigante dele está no campo, e o gatilho vai direto para exilar o topo, sem perguntar o modo (o exilar e conjurar com qualquer cor funcionam)', () => {
  const X = 'Grenzo, Havoc Raiser'; const e = cena({ campo: [[0, X], [0, GB], ...terrenos(3), [1, HG]], mao: [A] }); noGrim(e, DV, 1); ataca(e, [GB], ou(modos(1), sim)); igual(vida(e, 1), 38); ok(exilado(e, DV), 'a Divination dele foi exilada');
  ok(temConjDe(e, DV, 'exilio'), 'com Montanhas posso conjurá-la'); conjDe(e, DV, 'exilio'); ok(cemitDe(e, 1).includes(DV), 'conjurei (vai ao cemitério do dono)');
  const g = cena({ campo: [[0, X], [0, GB], [1, HG]], mao: [A] }); atacaPerg(g, [GB], loga(ou(modos(0), alvoN(g, HG, 1)))); igual(vida(g, 1), 38); ok(M.tempNoObj(g, objN(g, 1, HG), 'incitado'), 'o Gigante dele foi incitado');
});
prova('Wirewood Lodge', '{T}: {C}; {G}, {T}: desvira o Elfo alvo', () => {
  const X = 'Wirewood Lodge'; const e = cena({ campo: [[0, X], [0, 'Forest'], [0, LE, { virada: true }], [0, GB, { virada: true }]], mao: [A] }); const l: string[] = []; ativa(e, X); resolveTudo(e, loga(listaAlvos(e, l, alvoN(e, LE, 0))));
  ok(!objN(e, 0, LE).virada, 'o Elfo desvirou'); ok(!l.includes(GB), 'o Urso não é alvo: ' + l.join(', ')); ok(objN(e, 0, X).virada);
});
prova('High Perfect Morcant', 'ele ou outro Elfo seu entra: cada oponente põe -1/-1 numa criatura dele; virar três Elfos seus: proliferar (velocidade de feitiço)', () => {
  const X = 'High Perfect Morcant'; const e = cena({ campo: [...terrenos(2, 0, 'Swamp'), ...terrenos(3, 0, 'Forest'), [1, GB], [0, HG]], mao: [[0, X], [0, LE], A] }); joga(e, X); igual(pt(e, objN(e, 0, X)), [4, 4]); igual(pt(e, objN(e, 1, GB)), [1, 1], 'o Urso dele ganhou -1/-1');
  joga(e, LE); ok(!objN(e, 1, GB), 'o Elfo entrou: o Urso dele morreu'); objN(e, 0, HG).marc['+1/+1'] = 1;
  const p = cena({ campo: [[0, X], [0, LE], [0, 'Elvish Mystic'], [0, HG]], mao: [A] }); objN(p, 0, HG).marc['+1/+1'] = 1; ativa(p, X); resolveTudo(p, loga(ou(escolhe(p, HG, X, LE, 'Elvish Mystic')))); igual(mais1(objN(p, 0, HG)), 2, 'proliferar: o Gigante foi a dois marcadores');
  ok([X, LE, 'Elvish Mystic'].every(n => objN(p, 0, n).virada), 'os três Elfos viraram');
});
prova('Ruthless Winnower', 'manutenção de cada jogador: ele sacrifica uma criatura não-Elfo', () => {
  const X = 'Ruthless Winnower'; const e = cena({ campo: [[0, X], [0, LE], [0, GB], [1, HG]], mao: [A] }); igual(pt(e, objN(e, 0, X)), [4, 4]); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); ok(!objN(e, 1, HG), 'na manutenção dele, ele sacrificou o Gigante');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'meu turno'); andaAte(e, 'compra'); ok(!bears(e), 'na minha, sacrifiquei o Urso'); ok(objN(e, 0, LE) && objN(e, 0, X), 'Elfos ficam');
});
prova('Growing Rites of Itlimoc', 'entra: olha 4 do topo, pode pegar uma criatura; sua etapa final com 4+ criaturas: transforma em Itlimoc ({T}: {G} por criatura sua)', () => {
  const X = 'Growing Rites of Itlimoc'; const e = cena({ campo: [...terrenos(3, 0, 'Forest'), [0, GB], [0, HG], [0, LE]], mao: [[0, X], A] }); noGrim(e, CD); for (let i = 0; i < 3; i++) noGrim(e, 'Wastes'); const m0 = mao(e);
  joga(e, X, ou(sim, escolhe(e, CD))); ok(naMaoTem(e, CD), 'peguei o Dreadmaw'); igual(mao(e), m0, 'saiu a Rites, entrou o Dreadmaw'); passoFinal(e); ok(objN(e, 0, X), 'três criaturas: não transforma');
  const t = cena({ campo: [[0, X], [0, GB], [0, HG], [0, LE], [0, OR]], mao: [[0, 'Wastes']] }); passoFinal(t); const o = t.objs[t.campo.find((i: number) => t.objs[i].n === X)!]; ok(M.temTipo(t, o, 'Land'), 'quatro criaturas: virou Itlimoc');
  ok(pacotes(t, o).some((p: any) => p.G === 4), 'Itlimoc: {G} por criatura: ' + JSON.stringify(pacotes(t, o)));
});
prova('Galadhrim Ambush', 'cria X fichas 1/1 Elfo Guerreiro (X = criaturas atacando); previne o dano de combate de criaturas não-Elfo neste turno', () => {
  const X = 'Galadhrim Ambush'; const e = cena({ campo: [...terrenos(4, 0, 'Forest'), [0, GB], [0, HG], [0, LE]], mao: [[0, X], A] }); ate(e, 'atacar'); for (const n of [GB, HG, LE]) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar');
  ok(ateConjurar(e, X), 'conjuro no combate'); conj(e, X); resolveTudo(e); const f = fichas(e); igual(f.length, 3, 'três atacando: três fichas'); ok(sub(e, f[0]).includes('Elf') && sub(e, f[0]).includes('Warrior')); igual(pt(e, f[0]), [1, 1]);
  andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 39, 'só o Elfo causou dano');
});
prova('Finale of Devastation', 'busca no grimório e/ou cemitério uma criatura de valor X ou menos e põe no campo; X 10+: suas criaturas ganham +X/+X e ímpeto', () => {
  const X = 'Finale of Devastation'; const e = cena({ campo: terrenos(4, 0, 'Forest'), mao: [[0, X], A] }); noGrim(e, GB); noGrim(e, HG); const l: string[] = [];
  joga(e, X, loga(ou(xIgual(2), sim, (p: any) => { if (p.tipo !== 'acao' && p.ops.some((o: any) => o.id !== undefined)) l.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n)); return -1; }, escolhe(e, GB)))); ok(bears(e), 'o Urso (2) entrou'); ok(!l.includes(HG), 'o Gigante (4) não é opção');
  const c = cena({ campo: terrenos(6, 0, 'Forest'), mao: [[0, X], A] }); noCemit(c, HG); joga(c, X, loga(ou(xIgual(4), sim, escolhe(c, HG)))); ok(objN(c, 0, HG), 'do cemitério: o Gigante entrou');
  const d = cena({ campo: [...terrenos(12, 0, 'Forest'), [0, GB]], mao: [[0, X], A] }); noGrim(d, LE); joga(d, X, loga(ou(xIgual(10), sim, escolhe(d, LE)))); igual(pt(d, bears(d)), [12, 12], 'X 10: +10/+10'); ok(kw(d, objN(d, 0, LE), 'pressa'), 'e ímpeto');
});
prova('Vampire Socialite', 'ameaça; entra, se um oponente perdeu vida neste turno: +1/+1 em cada outro Vampiro seu; enquanto isso, outros Vampiros seus entram com um marcador a mais', () => {
  const X = 'Vampire Socialite'; const e = cena({ campo: [...terrenos(3), ...terrenos(5, 0, 'Swamp'), [0, VN]], mao: [[0, LB], [0, X], [0, VN], A] }); joga(e, LB, alvoJ(1)); igual(vida(e, 1), 37); joga(e, X); const o = objN(e, 0, X); igual(pt(e, o), [2, 2]); ok(kw(e, o, 'ameaca'), 'ameaça');
  igual(mais1(objN(e, 0, VN)), 1, 'o Nighthawk ganhou +1/+1'); joga(e, VN); igual(todos(e, 0, VN).map(mais1).sort(), [1, 1], 'o segundo Nighthawk entrou com um marcador');
  const c = cena({ campo: [[0, 'Mountain'], [0, 'Swamp'], [0, VN]], mao: [[0, X], A] }); joga(c, X); igual(mais1(objN(c, 0, VN)), 0, 'controle: ninguém perdeu vida');
});
