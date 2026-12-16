// src/motor/testes/prova/gabarito-lote59.test.ts — T69 lote 59: comandantes do gabarito (ferramentas/gabarito/planos.json), de Toph a Hylda.
// O esperado vem do texto Oracle (cards-db.js; resistência conferida no Scryfall), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1. Apoio: Grizzly Bears (2/2), Hill Giant (3/3), Fireball ({X}{R}), Lightning Bolt.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, tipos } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG59;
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
const comDado = (v: number, fn: () => void, lados = 6) => { const a = M.aleat; M.aleat = () => (v - 0.5) / lados; try { fn(); } finally { M.aleat = a; } };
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

prova('Toph, the First Metalbender', 'seus artefatos não-ficha são também terrenos; sua etapa final: dobra de terra 2 (o terreno alvo seu vira criatura 0/0 com ímpeto, ainda terreno, com dois +1/+1; quando morre ou é exilado, volta virado)', () => {
  const X = 'Toph, the First Metalbender'; const e = cena({ campo: [[0, X, { virada: true }], [0, SR], [0, 'Forest'], [0, 'Mountain']], mao: [[0, LB], [0, CD]] }); igual(pt(e, objN(e, 0, X)), [3, 3]); const s = objN(e, 0, SR); ok(M.temTipo(e, s, 'Land') && M.temTipo(e, s, 'Artifact'), 'o Sol Ring é terreno também');
  passoFinal(e, alvoN(e, 'Forest', 0)); const f = objN(e, 0, 'Forest'); ok(M.temTipo(e, f, 'Creature') && M.temTipo(e, f, 'Land'), 'a Floresta é criatura e terreno'); igual(mais1(f), 2); igual(pt(e, f), [2, 2]); ok(kw(e, f, 'pressa'), 'ímpeto');
  meuProx(e, 'principal1', alvoN(e, 'Forest', 0)); joga(e, LB, alvoN(e, 'Forest', 0)); const v = objN(e, 0, 'Forest'); ok(v && v.virada, 'morreu e voltou virada'); ok(!M.temTipo(e, v, 'Creature'), 'voltou só terreno'); igual(mais1(v), 0);
  const c = cena({ campo: [[0, HG], [0, SR]], mao: [A] }); ok(!M.temTipo(c, objN(c, 0, SR), 'Land'), 'controle: sem Toph o Sol Ring não é terreno');
});
prova('Atraxa, Grand Unifier', 'voar, vigilância, toque mortífero, vínculo com a vida; entra: revela os dez do topo e, para cada tipo de card, pode pôr um card desse tipo na mão; o resto vai para o fundo', () => {
  const X = 'Atraxa, Grand Unifier'; const e = cena({ campo: [[0, 'Forest'], [0, 'Plains'], [0, 'Island'], [0, 'Swamp'], ...terrenos(3)], mao: [[0, X], [0, CD]] }); for (const n of [GB, HG, SR, LB, DV, GP]) noGrim(e, n); segue(e);
  joga(e, X, escolhe(e, GB, SR, LB, DV, GP, 'Wastes')); const o = objN(e, 0, X); igual(pt(e, o), [7, 7]); ok(['voar', 'vigilancia', 'toqueMortifero', 'vinculoVida'].every(k => kw(e, o, k)), 'as quatro palavras-chave'); const m = naZona(e, 0, 'mao');
  ok([GB, SR, LB, DV, GP, 'Wastes'].every(n => m.includes(n)), 'um de cada tipo: ' + m.join(', ')); ok(!m.includes(HG) && naZona(e, 0, 'grimorio').includes(HG), 'a segunda criatura fica no grimório'); igual(m.length, 7, 'seis tipos e o Dreadmaw que já estava');
});
prova('Brago, King Eternal', 'voar; causa dano de combate a um jogador: exila qualquer número de permanentes não-terreno alvo suas e as devolve ao campo', () => {
  const X = 'Brago, King Eternal'; const e = cena({ campo: [[0, X], [0, SR, { virada: true }], [0, CS], [0, 'Island', { virada: true }]], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [2, 4]); ok(kw(e, o, 'voar'), 'voar'); const h = mao(e); let lista: string[] = [];
  ataca(e, [X], (p: any) => { if (p.tipo === 'alvo' && !lista.length) lista = p.ops.filter((q: any) => q.o !== undefined).map((q: any) => e.objs[q.o].n); return alvos(e, SR, CS)(p); }); igual(vida(e, 1), 38); ok(!lista.includes('Island'), 'terreno não é alvo');
  ok(!objN(e, 0, SR).virada, 'o Sol Ring voltou desvirado'); igual(mao(e), h + 1, 'o Cloudkin Seer entrou de novo e comprou'); ok(objN(e, 0, 'Island').virada, 'a Ilha não piscou');
});
prova('Orvar, the All-Form', 'metamorfo; você conjura mágica instantânea ou feitiço que mira outra permanente sua: cria uma cópia dela; um oponente faz você descartar este card: cria uma cópia da permanente alvo', () => {
  const X = 'Orvar, the All-Form'; const e = cena({ campo: [[0, X], [0, GB], ...terrenos(2, 0, 'Forest'), [0, 'Mountain'], [1, HG]], mao: [[0, GG], [0, GG], [0, LB], [0, CD]] }); const o = objN(e, 0, X); igual(pt(e, o), [3, 3]); ok(kw(e, o, 'metamorfo'), 'metamorfo');
  joga(e, GG, alvoN(e, GB, 0)); igual(quantos(e, 0, GB), 2, 'cópia do Urso'); igual(fichas(e).length, 1); joga(e, GG, alvoN(e, X, 0)); igual(fichas(e).length, 1, 'mirando o próprio Orvar: nada'); joga(e, LB, alvoN(e, HG, 1)); igual(fichas(e).length, 1, 'mirando permanente do oponente: nada');
  const d = cena({ campo: [[0, GB]], mao: [[0, X]] }); oponenteMira(d, BR, 'Swamp', 2, alvoN(d, GB, 0)); ok(cemit(d).includes(X), 'descartei Orvar'); igual(quantos(d, 0, GB), 2, 'cópia da permanente alvo');
});
prova('Mr. House, President and CEO', 'você rola 4 ou mais: cria um Robô 3/3 incolor criatura artefato; com 6 ou mais, cria também um Tesouro; {4}, {T}: rola um d6 e mais um para cada mana de Tesouro gasta', () => {
  const X = 'Mr. House, President and CEO'; const e = cena({ campo: [[0, X], ...terrenos(4)], mao: [A] }); igual(pt(e, objN(e, 0, X)), [0, 4]); ok(temAtivar(e, X), '{4}, {T} oferecida'); comDado(4, () => { ativa(e, X); resolveTudo(e); }); const f = fichas(e); igual(f.length, 1, 'rolei 4: um Robô'); igual(pt(e, f[0]), [3, 3]);
  igual(cores(e, f[0]), []); ok(ehArtCriatura(e, f[0]) && sub(e, f[0]).includes('Robot'), 'Robô criatura artefato');
  const s = cena({ campo: [[0, X], ...terrenos(4)], mao: [A] }); comDado(6, () => { ativa(s, X); resolveTudo(s); }); igual(fichas(s).length, 2, 'rolei 6: Robô e Tesouro'); igual(tesouros(s).length, 1);
  const n = cena({ campo: [[0, X], ...terrenos(4)], mao: [A] }); comDado(3, () => { ativa(n, X); resolveTudo(n); }); igual(fichas(n).length, 0, 'rolei 3: nada');
  const t = cena({ campo: [[0, X], ...terrenos(3)], mao: [A] }); M.executar(t, { op: 'ficha', quem: 'voce', qtd: 1, token: { nome: 'Treasure' } } as any, { voce: 0 } as any); igual(tesouros(t).length, 1);
  comDado(4, () => { ativa(t, X); resolveTudo(t); }); igual(tesouros(t).length, 0, 'o Tesouro pagou'); igual(fichas(t).filter((f: any) => sub(t, f).includes('Robot')).length, 2, 'um dado a mais pela mana do Tesouro: dois Robôs');
});
prova('Fire Lord Azula', 'dobra de fogo 2 (ao atacar adiciona {R}{R}, que dura até o fim do combate); você conjura mágica enquanto Azula ataca: copia a mágica', () => {
  const X = 'Fire Lord Azula'; const e = cena({ campo: [[0, X], [0, OR]], mao: [[0, LB], A] }); igual(pt(e, objN(e, 0, X)), [4, 4]); ok(!podeConjurar(e, LB), 'sem terreno não conjuro o Raio'); ate(e, 'atacar'); atacaCom(e, objN(e, 0, X)); fecha(e, 'atacar');
  ok(ateConjurar(e, LB), 'atacando: {R}{R} pagam o Raio'); conj(e, LB); resolveTudo(e, loga(alvoJ(1))); igual(vida(e, 1), 34, 'o Raio e a cópia'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 30, 'mais 4 de combate');
  const c = cena({ campo: [[0, X], [0, 'Mountain']], mao: [[0, LB], A] }); joga(c, LB, alvoJ(1)); igual(vida(c, 1), 37, 'controle: sem atacar não copia');
});
prova('Talrand, Sky Summoner', 'você conjura mágica instantânea ou feitiço: cria um Dragonete 2/2 azul com voar', () => {
  const X = 'Talrand, Sky Summoner'; const e = cena({ campo: [[0, X], [0, 'Mountain'], ...terrenos(2, 0, 'Forest')], mao: [[0, LB], [0, GB], A] }); igual(pt(e, objN(e, 0, X)), [2, 2]); joga(e, LB, alvoJ(1)); const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [2, 2]); igual(cores(e, f[0]), ['U']);
  ok(kw(e, f[0], 'voar') && sub(e, f[0]).includes('Drake'), 'Dragonete com voar'); joga(e, GB); igual(fichas(e).length, 1, 'mágica de criatura: nada');
});
prova('Prismari, the Inspiration', 'voar; resguardo: pagar 5 de vida; mágicas instantâneas e feitiços que você conjura têm rajada', () => {
  const X = 'Prismari, the Inspiration'; const e = cena({ campo: [[0, X], ...terrenos(2)], mao: [[0, LB], [0, LB], A] }); const o = objN(e, 0, X); igual(pt(e, o), [7, 7]); ok(kw(e, o, 'voar'), 'voar'); joga(e, LB, alvoJ(1)); igual(vida(e, 1), 37, 'primeira mágica: sem cópia');
  joga(e, LB, alvoJ(1)); igual(vida(e, 1), 31, 'segunda: rajada copia uma vez');
  const w = cena({ campo: [[0, X]], mao: [A] }); oponenteMira(w, SK, 'Mountain', 1, ou(alvoN(w, X, 0), paga)); igual(vida(w, 1), 35, 'ele pagou 5 de vida'); igual(objN(w, 0, X).dano, 2);
  const n = cena({ campo: [[0, X]], mao: [A] }); oponenteMira(n, SK, 'Mountain', 1, ou(alvoN(n, X, 0), nao)); igual(vida(n, 1), 40); igual(objN(n, 0, X).dano || 0, 0, 'sem pagar: anulada');
});
prova('Storm, Force of Nature', 'voar, vigilância; causa dano de combate a um jogador: a próxima mágica instantânea ou feitiço que você conjurar neste turno tem rajada', () => {
  const X = 'Storm, Force of Nature'; const e = cena({ campo: [[0, X], ...terrenos(3), ...terrenos(2, 0, 'Forest')], mao: [[0, GB], [0, LB], [0, LB], [0, CD]] }); const o = objN(e, 0, X); igual(pt(e, o), [3, 4]); ok(kw(e, o, 'voar') && kw(e, o, 'vigilancia'), 'voar e vigilância');
  joga(e, GB); ataca(e, [X]); igual(vida(e, 1), 37); ok(!o.virada, 'vigilância'); joga(e, LB, alvoJ(1)); igual(vida(e, 1), 31, 'rajada: uma cópia (o Urso veio antes)'); joga(e, LB, alvoJ(1)); igual(vida(e, 1), 28, 'só a próxima: o segundo Raio não copia');
  const c = cena({ campo: [[0, X], ...terrenos(2), ...terrenos(2, 0, 'Forest')], mao: [[0, GB], [0, LB], [0, CD]] }); joga(c, GB); joga(c, LB, alvoJ(1)); igual(vida(c, 1), 37, 'controle: sem o dano de combate não há rajada');
});
prova('Narset, Enlightened Master', 'iniciativa, resistência a magia; ataca: exila os quatro do topo; até o fim do turno pode conjurar de graça as mágicas não-criatura entre eles', () => {
  const X = 'Narset, Enlightened Master'; const e = cena({ campo: [[0, X], [0, OR]], mao: [[0, CD]] }); const o = objN(e, 0, X); igual(pt(e, o), [3, 2]); ok(kw(e, o, 'primeiroAtaque') && kw(e, o, 'antimagia'), 'iniciativa e resistência a magia'); for (const n of [GB, DV, SR, LB]) noGrim(e, n); segue(e);
  ate(e, 'atacar'); atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(loga(ou(alvoJ(1), sim)))); for (const n of [SR, DV, LB]) if (temConjDe(e, n, 'exilio')) conjDe(e, n, 'exilio', alvoJ(1));
  ok(objN(e, 0, SR), 'o Sol Ring saiu de graça'); igual(vida(e, 1), 34, '3 de combate e o Raio de graça'); igual(mao(e), 3, 'a Divination comprou dois'); ok(exilio(e).includes(GB) && !bears(e), 'o Urso (criatura) fica exilado'); ok(!temConjDe(e, GB, 'exilio'), 'e não pode ser conjurado');
});
prova('Obeka, Brute Chronologist', '{T}: o jogador do turno pode terminar o turno', () => {
  const X = 'Obeka, Brute Chronologist'; const e = cena({ campo: [[0, X], [0, GB]], mao: [A] }); igual(pt(e, objN(e, 0, X)), [3, 4]); ok(temAtivar(e, X), '{T} oferecida'); const n = e.turno.n; ativa(e, X); resolveTudo(e, sim); if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  ok(e.turno.n > n || e.turno.ativo === 1, 'o turno terminou'); ok(objN(e, 0, X).virada || e.turno.ativo === 0, 'Obeka virou');
  const r = cena({ campo: [[0, X]], mao: [A] }); ativa(r, X); resolveTudo(r, nao); igual([r.turno.ativo, r.turno.passo], [0, 'principal1'], 'controle: recusou, o turno segue');
  const k = cena({ campo: [[0, X], [0, 'Kynaios and Tiro of Meletis'], [0, GB]], mao: [A] }); objN(k, 0, GB).dano = 1; const h = mao(k); ativa(k, X); resolveTudo(k, sim); if (!k.perg) M.avancar(k, (x: any) => !!x.perg);
  igual(k.turno.ativo, 1, 'turno do oponente'); igual(mao(k), h, 'o passo final não aconteceu: Kynaios não comprou'); igual(objN(k, 0, GB).dano, 0, 'o dano saiu na limpeza');
  const s = cena({ campo: [[0, X]], mao: [A] }); const b = s.por(1, LB, { zona: 'mao' }); M.mover(s, b.id, 'pilha'); b.pil = { alvos: [[{ jog: 0 }]], ctrl: 1 };
  M.executar(s, { op: 'terminarTurno' } as any, { voce: 0, item: -1 } as any, () => ({ a: 'sim' })); ok(exilio(s, 1).includes(LB) && !s.pilha.length, 'o Raio da pilha foi exilado'); igual(s.turno.passo, 'limpeza');
});
prova('Magus Lucea Kane', 'seu início de combate: +1/+1 na criatura alvo; {T}: {C}{C}, e a próxima mágica ou habilidade com {X} do turno é copiada', () => {
  const X = 'Magus Lucea Kane';
  const m = cena({ campo: [[0, X], [0, GB]], mao: [A] }); inicioCombate(m, alvoN(m, GB, 0)); igual(mais1(bears(m)), 1, 'início de combate: +1/+1 no Urso');
  const e = cena({ campo: [[0, X], [0, 'Mountain']], mao: [[0, FB], A] }); igual(pt(e, objN(e, 0, X)), [1, 1]); bola(e, 2); ok(objN(e, 0, X).virada, 'a Maga virou para pagar ({C}{C} e a Montanha: X = 2)'); igual(vida(e, 1), 36, 'Fireball X = 2 e a cópia');
  const c = cena({ campo: [[0, X, { virada: true }], ...terrenos(3)], mao: [[0, FB], A] }); bola(c, 2); igual(vida(c, 1), 38, 'controle: sem virar a Maga não copia');
});
prova('Zaxara, the Exemplary', 'toque mortífero; {T}: duas manas de uma cor qualquer; você conjura mágica com {X}: cria uma Hidra 0/0 verde e põe X marcadores +1/+1 nela', () => {
  const X = 'Zaxara, the Exemplary'; const e = cena({ campo: [[0, X], ...terrenos(3)], mao: [[0, FB], [0, LB], A] }); const o = objN(e, 0, X); igual(pt(e, o), [2, 3]); ok(kw(e, o, 'toqueMortifero'), 'toque mortífero'); const ps = pacotes(e, o);
  ok(['W', 'U', 'B', 'R', 'G'].every(c => ps.some((p: any) => p[c] === 2)), 'duas de uma cor qualquer: ' + JSON.stringify(ps)); bola(e, 2); igual(vida(e, 1), 38); const f = fichas(e); igual(f.length, 1); igual(mais1(f[0]), 2, 'X = 2'); igual(pt(e, f[0]), [2, 2]); igual(cores(e, f[0]), ['G']);
  ok(sub(e, f[0]).includes('Hydra'), 'Hidra'); o.virada = false; joga(e, LB, alvoJ(1)); igual(fichas(e).length, 1, 'mágica sem {X}: nada');
});
prova('Zimone, Infinite Analyst', 'a primeira mágica com {X} que você conjura em cada turno custa {1} a menos para cada +1/+1 em Zimone; ao conjurar a primeira mágica com {X} do turno: dois +1/+1 em Zimone', () => {
  const X = 'Zimone, Infinite Analyst'; const e = cena({ campo: [[0, X, { virada: true }], ...terrenos(6)], mao: [[0, FB], [0, FB], [0, FB], [0, CD]] }); const o = objN(e, 0, X); igual(pt(e, o), [0, 4]); igual(bolaMax(e), 5, 'sem marcadores: seis Montanhas dão X = 5'); igual(mais1(o), 2, 'primeira com {X}: dois marcadores');
  igual(vida(e, 1), 35); e.campo.forEach((i: number) => { if (e.objs[i].n === 'Mountain') e.objs[i].virada = false; }); (e as any).perg = null; igual(bolaMax(e), 5, 'a segunda do turno não tem desconto'); igual(mais1(o), 2, 'nem dá marcadores'); o.virada = true;
  meuProx(e, 'principal1'); igual(bolaMax(e), 7, 'no turno seguinte: {2} a menos'); igual(mais1(o), 4);
});
prova("Hashaton, Scarab's Fist", 'você descarta um card de criatura: pode pagar {2}{U}; se pagar, cria uma ficha virada que é cópia do card, mas 4/4 Zumbi preta', () => {
  const X = "Hashaton, Scarab's Fist"; const mk = (f: (p: any) => number) => { const e = cena({ campo: [[0, X], [0, 'Mountain'], ...terrenos(3, 0, 'Island')], mao: [[0, FL], [0, CD]] }); joga(e, FL, ou(f, escolhe(e, CD, 'Wastes'))); ok(cemit(e).includes(CD), 'descartei o Dreadmaw'); return e; };
  const e = mk(ou(sim, paga)); igual(pt(e, objN(e, 0, X)), [1, 3]); const f = fichas(e); igual(f.length, 1, 'paguei {2}{U}: uma ficha'); igual(f[0].n, CD, 'cópia do Dreadmaw'); igual(pt(e, f[0]), [4, 4]); igual(cores(e, f[0]), ['B']); ok(sub(e, f[0]).includes('Zombie') && f[0].virada, 'Zumbi virado');
  ok(kw(e, f[0], 'atropelar'), 'mantém atropelar'); const n = mk(nao); igual(fichas(n).length, 0, 'sem pagar: nada');
  const t = cena({ campo: [[0, X], [0, 'Mountain'], ...terrenos(3, 0, 'Island')], mao: [[0, FL], [0, SR]] }); joga(t, FL, ou(sim, paga, escolhe(t, SR, 'Wastes'))); igual(fichas(t).length, 0, 'card que não é criatura: nada');
});
prova('Terra, Herald of Hope', 'seu início de combate: tritura dois e Terra ganha voar até o fim do turno; causa dano de combate a um jogador: pode pagar {2}; se pagar, devolve ao campo virado um card de criatura de poder 3 ou menos do seu cemitério', () => {
  const X = 'Terra, Herald of Hope'; const e = cena({ campo: [[0, X], ...terrenos(2)], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [3, 3]); ok(!kw(e, o, 'voar'), 'fora do combate não voa'); noCemit(e, GB); noCemit(e, HG); noCemit(e, CD); segue(e); let lista: string[] = [];
  ataca(e, [X], (p: any) => { if (p.tipo === 'alvo') lista = p.ops.filter((q: any) => q.o !== undefined).map((q: any) => e.objs[q.o].n); return ou(sim, paga, alvoN(e, GB))(p); }); igual(vida(e, 1), 37); ok(kw(e, o, 'voar'), 'ganhou voar'); igual(cemit(e).filter((n: string) => n === 'Wastes').length, 2, 'triturou dois');
  ok(bears(e) && bears(e).virada, 'o Urso voltou virado'); ok(lista.includes(GB) && lista.includes(HG) && !lista.includes(CD), 'o Dreadmaw (poder 6) não é alvo: ' + lista.join(', '));
  const n = cena({ campo: [[0, X]], mao: [A] }); noCemit(n, GB); segue(n); ataca(n, [X], ou(sim, paga, alvoN(n, GB))); ok(!bears(n), 'sem {2} não volta');
});
prova('Quintorius, History Chaser', 'um ou mais cards saem do seu cemitério: cria um Espírito 3/2 vermelho e branco; +1: pode descartar um card; se descartar, compra dois e tritura um; −4: seus Espíritos ganham golpe duplo e vigilância', () => {
  const X = 'Quintorius, History Chaser'; const mk = () => { const e = cena({ campo: [...terrenos(2), ...terrenos(2, 0, 'Plains'), ...terrenos(2, 0, 'Swamp')], mao: [[0, X], [0, CD]] }); joga(e, X); return e; };
  const e = mk(); const o = objN(e, 0, X); igual(leal(o), 5, 'lealdade 5'); ativaK(e, X, 0); resolveTudo(e, loga(ou(sim, pega(e, CD)))); igual(leal(o), 6, '+1'); igual(mao(e), 2, 'descartei um, comprei dois'); igual(cemit(e).length, 2, 'o Dreadmaw e o card triturado'); igual(fichas(e).length, 0);
  const s = mk(); noCemit(s, RS); segue(s); (s as any).perg = null; ativa(s, RS); resolveTudo(s); const f = fichas(s); igual(f.length, 1, 'o Esqueleto saiu do cemitério: um Espírito'); igual(pt(s, f[0]), [3, 2]); igual(cores(s, f[0]), ['R', 'W']); ok(sub(s, f[0]).includes('Spirit'), 'Espírito');
  ativaK(s, X, 1); resolveTudo(s); igual(leal(objN(s, 0, X)), 1, '−4'); ok(kw(s, f[0], 'golpeDuplo') && kw(s, f[0], 'vigilancia'), 'golpe duplo e vigilância'); ok(!kw(s, objN(s, 0, RS), 'golpeDuplo'), 'o Esqueleto não é Espírito');
});
prova("Captain N'ghathrod", 'seus Horrores têm ameaçar; um Horror seu causa dano de combate a um jogador: ele tritura essa quantidade; sua etapa final: põe no campo sob seu controle o card de artefato ou criatura alvo do cemitério de um oponente que foi do grimório para lá neste turno', () => {
  const X = "Captain N'ghathrod"; const e = cena({ campo: [[0, X]], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [3, 6]); ok(kw(e, o, 'ameaca'), 'ameaçar'); noCemit(e, GB, 1); noGrim(e, HG, 1); segue(e); ataca(e, [X]); igual(vida(e, 1), 37);
  igual(cemitDe(e, 1).length, 4, 'triturou três (e o Urso que já estava)'); ok(cemitDe(e, 1).includes(HG)); let lista: string[] = []; passoFinal(e, (p: any) => { if (p.tipo === 'alvo') lista = p.ops.filter((q: any) => q.o !== undefined).map((q: any) => e.objs[q.o].n); return alvoN(e, HG)(p); });
  ok(objN(e, 0, HG), 'o Gigante triturado veio para o meu lado'); ok(!lista.includes(GB), 'o Urso não veio do grimório neste turno: não é alvo'); ok(cemitDe(e, 1).includes(GB));
  const c = cena({ campo: [[0, X], [0, GB]], mao: [A] }); ok(!kw(c, bears(c), 'ameaca'), 'o Urso não é Horror');
});
prova('Hope Estheim', 'vínculo com a vida; sua etapa final: cada oponente tritura X cards, onde X é a vida que você ganhou neste turno', () => {
  const X = 'Hope Estheim'; const e = cena({ campo: [[0, X]], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [2, 2]); ok(kw(e, o, 'vinculoVida'), 'vínculo com a vida'); ataca(e, [X]); igual([vida(e, 1), vida(e, 0)], [38, 42]); passoFinal(e); igual(cemitDe(e, 1).length, 2, 'ganhei 2: ele tritura dois');
  const c = cena({ campo: [[0, X, { virada: true }]], mao: [A] }); passoFinal(c); igual(cemitDe(c, 1).length, 0, 'sem ganhar vida: nada');
});
prova('Phenax, God of Deception', 'indestrutível; com devoção a azul e preto menor que sete não é criatura; suas criaturas têm {T}: o jogador alvo tritura X cards, X = resistência da criatura', () => {
  const X = 'Phenax, God of Deception'; const e = cena({ campo: [[0, X], [0, HG]], mao: [A] }); const o = objN(e, 0, X); ok(kw(e, o, 'indestrutivel'), 'indestrutível'); ok(!M.temTipo(e, o, 'Creature') && M.temTipo(e, o, 'Enchantment'), 'devoção 2: não é criatura');
  ok(!temAtivar(e, X), 'não sendo criatura, não tem a habilidade'); ativa(e, HG); resolveTudo(e, loga(alvoJ(1))); igual(cemitDe(e, 1).length, 3, 'o Gigante (resistência 3): três'); ok(objN(e, 0, HG).virada, 'virou');
  const s = cena({ campo: [[0, X], [0, UD], [0, DK]], mao: [A] }); const z = objN(s, 0, X); ok(M.temTipo(s, z, 'Creature'), 'devoção 7: é criatura'); igual(pt(s, z), [4, 7]); ativa(s, X); resolveTudo(s, loga(alvoJ(1))); igual(cemitDe(s, 1).length, 7, 'Phenax: sete');
  const c = cena({ campo: [[0, X], [0, PY], [0, DK]], mao: [A] }); ok(!M.temTipo(c, objN(c, 0, X), 'Creature'), 'devoção 6: ainda não');
});
prova('Alela, Cunning Conqueror', 'voar; você conjura sua primeira mágica no turno de cada oponente: cria uma Fada Ladina 1/1 preta com voar; uma ou mais Fadas suas causam dano de combate a um jogador: incita a criatura alvo dele', () => {
  const X = 'Alela, Cunning Conqueror'; const e = cena({ campo: [[0, X, { virada: true }], ...terrenos(2)], mao: [[0, LB], [0, LB], [0, LB]] }); const o = objN(e, 0, X); igual(pt(e, o), [2, 4]); ok(kw(e, o, 'voar'), 'voar'); joga(e, LB, alvoJ(1)); igual(fichas(e).length, 0, 'no meu turno: nada');
  e.campo.forEach((i: number) => { if (e.objs[i].n === 'Mountain') e.objs[i].virada = false; }); turnoDele(e); conj(e, LB); resolveTudo(e, loga(alvoJ(1))); const f = fichas(e); igual(f.length, 1, 'primeira mágica no turno dele'); igual(pt(e, f[0]), [1, 1]); igual(cores(e, f[0]), ['B']);
  ok(kw(e, f[0], 'voar') && ['Faerie', 'Rogue'].every(s => sub(e, f[0]).includes(s)), 'Fada Ladina com voar'); conj(e, LB); resolveTudo(e, loga(alvoJ(1))); igual(fichas(e).length, 1, 'a segunda não');
  const g = cena({ campo: [[0, X], [1, GB]], mao: [A] }); ataca(g, [X], alvoN(g, GB, 1)); igual(vida(g, 1), 38); ok(M.tempNoObj(g, objN(g, 1, GB), 'incitado'), 'o Urso dele foi incitado');
  const c = cena({ campo: [[0, HG], [1, GB]], mao: [A] }); ataca(c, [HG]); ok(!M.tempNoObj(c, objN(c, 1, GB), 'incitado'), 'controle');
});
prova('Hylda of the Icy Crown', 'você vira uma criatura desvirada de um oponente: pode pagar {1}; se pagar, escolha um: cria um Elemental 4/4 branco e azul; ou +1/+1 em cada criatura sua; ou vidência 2 e compra um', () => {
  const X = 'Hylda of the Icy Crown'; const mk = (m: number, plan = 2, virada = false) => { const e = cena({ campo: [[0, X], ...terrenos(plan, 0, 'Plains'), [1, GB, { virada }]], mao: [[0, DP], A] }); joga(e, DP, ou(alvoN(e, GB, 1), sim, paga, modos(m))); ok(objN(e, 1, GB).virada, 'o Urso dele virou'); return e; };
  const e = mk(0); igual(pt(e, objN(e, 0, X)), [3, 4]); const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [4, 4]); igual(cores(e, f[0]), ['U', 'W']); ok(sub(e, f[0]).includes('Elemental'), 'Elemental');
  const d = mk(1); igual(mais1(objN(d, 0, X)), 1, '+1/+1 em cada criatura minha'); igual(fichas(d).length, 0); const t = mk(2); igual(mao(t), 2, 'vidência 2 e compra (a âncora e o card)'); igual(mais1(objN(t, 0, X)), 0);
  const s = mk(0, 1); igual(fichas(s).length, 0, 'sem {1} sobrando: nada'); const v = mk(0, 2, true); igual(fichas(v).length, 0, 'já estava virada: não dispara');
});
