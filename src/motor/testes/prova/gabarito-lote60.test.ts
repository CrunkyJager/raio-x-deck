// src/motor/testes/prova/gabarito-lote60.test.ts — T69 lote 60: comandantes do gabarito (ferramentas/gabarito/planos.json), de Y'shtola a Ramses (fim da fila).
// O esperado vem do texto Oracle (cards-db.js; resistência e cartas sem dado conferidas no Scryfall), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1. Apoio: Grizzly Bears (2/2), Hill Giant (3/3), Lightning Bolt, Divination, Ghostly Prison.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, tipos } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG60;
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

prova("Y'shtola, Night's Blessed", 'vigilância; cada etapa final, se um jogador perdeu 4 ou mais de vida no turno: você compra; você conjura mágica não-criatura de valor de mana 3 ou mais: 2 de dano a cada oponente e você ganha 2', () => {
  const X = "Y'shtola, Night's Blessed"; const e = cena({ campo: [[0, X], ...terrenos(3, 0, 'Island'), ...terrenos(5)], mao: [[0, DV], [0, LB], [0, HG], [0, CD]] }); const o = objN(e, 0, X); igual(pt(e, o), [2, 4]); ok(kw(e, o, 'vigilancia'), 'vigilância');
  joga(e, DV); igual([vida(e, 1), vida(e, 0)], [38, 42], 'Divination (valor 3)'); joga(e, LB, alvoJ(1)); igual([vida(e, 1), vida(e, 0)], [35, 42], 'o Raio (valor 1) não dispara'); joga(e, HG); igual(vida(e, 1), 35, 'mágica de criatura não dispara');
  const h = mao(e); passoFinal(e, semAtq); igual(mao(e), h + 1, 'ele perdeu 5 no turno: compro');
  const c = cena({ campo: [[0, X], ...terrenos(3, 0, 'Island')], mao: [[0, DV], [0, CD]] }); joga(c, DV); const k = mao(c); passoFinal(c, semAtq); igual(mao(c), k, 'controle: perdeu só 2, não compro');
});
prova('Child of Alara', 'atropelar; morre: destrói todas as permanentes não-terreno, sem regeneração', () => {
  const X = 'Child of Alara'; const e = cena({ campo: [[0, X], [0, SR], [0, GB], ...terrenos(2), [1, GB], [1, GP], [1, 'Forest']], mao: [[0, LB], [0, LB], [0, CD]] }); const o = objN(e, 0, X); igual(pt(e, o), [6, 6]); ok(kw(e, o, 'atropelar'), 'atropelar');
  joga(e, LB, alvoN(e, X, 0)); ok(objN(e, 0, X), '3 de dano: ainda vive'); joga(e, LB, alvoN(e, X, 0)); igual(noCampo(e, 1), ['Forest'], 'do oponente só sobra o terreno'); igual(noCampo(e, 0), ['Mountain', 'Mountain'], 'do meu lado também');
});
prova('Grand Arbiter Augustin IV', 'suas mágicas brancas custam {1} a menos; suas mágicas azuis custam {1} a menos; as mágicas dos oponentes custam {1} a mais', () => {
  const X = 'Grand Arbiter Augustin IV', BK = 'Brago, King Eternal'; const com = (campo: any[], n: string) => podeConjurar(cena({ campo, mao: [[0, n], A] }), n);
  igual(pt(cena({ campo: [[0, X]], mao: [A] }), objN(cena({ campo: [[0, X]], mao: [A] }), 0, X)), [2, 3]); ok(com([[0, X], ...terrenos(2, 0, 'Plains')], GP), 'Ghostly Prison {2}{W} com duas Planícies'); ok(!com([[0, HG], ...terrenos(2, 0, 'Plains')], GP), 'controle: sem o Árbitro não');
  ok(com([[0, X], ...terrenos(2, 0, 'Island')], DV), 'Divination {2}{U} com duas Ilhas'); ok(!com([[0, HG], ...terrenos(2, 0, 'Island')], DV), 'controle'); ok(com([[0, X], [0, 'Plains'], [0, 'Island']], BK), 'branca e azul ({2}{W}{U}): {2} a menos');
  ok(!com([[0, X], [0, 'Forest']], GB), 'verde não tem desconto'); const mk = (n: number) => { const e = cena({ campo: [[0, X], ...terrenos(n, 1)], mao: [A] }); naMaoDe(e, 1, SK); naMaoDe(e, 1, OR); return naPrincipalDele(e).some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === SK); };
  ok(!mk(1), 'o Choque dele custa {1}{R}: com uma Montanha não sai'); ok(mk(2), 'com duas sai');
});
prova('Numot, the Devastator', 'voar; causa dano de combate a um jogador: pode pagar {2}{R}; se pagar, destrói até dois terrenos alvo', () => {
  const X = 'Numot, the Devastator'; const dele = (e: any) => (p: any) => p.tipo === 'alvo' ? (p.ops.findIndex((q: any) => q.o !== undefined && e.objs[q.o].ctrl === 1) >= 0 ? p.ops.findIndex((q: any) => q.o !== undefined && e.objs[q.o].ctrl === 1) : p.ops.findIndex((q: any) => q.a === 'pronto')) : -1;
  const e = cena({ campo: [[0, X], ...terrenos(3), ...terrenos(2, 1, 'Forest'), [1, 'Island']], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [6, 6]); ok(kw(e, o, 'voar'), 'voar'); ataca(e, [X], ou(dele(e), sim, paga)); igual(vida(e, 1), 34);
  igual(terrasDe(e, 1).length, 1, 'dois terrenos dele destruídos'); igual(terrasDe(e, 0).filter((t: any) => t.virada).length, 3, 'paguei {2}{R}');
  const n = cena({ campo: [[0, X], ...terrenos(2), ...terrenos(2, 1, 'Forest')], mao: [A] }); ataca(n, [X], ou(dele(n), sim, paga)); igual(terrasDe(n, 1).length, 2, 'sem {2}{R}: nada');
});
reprovada('Zo-Zu the Punisher', 'um terreno entra: Zo-Zu causa 2 de dano ao controlador do terreno', 'nenhum terreno dispara o gatilho: jogo uma Montanha com Zo-Zu no campo e a pilha fica vazia, ninguém leva dano (vidas 40 e 40, esperado 38 em mim); terreno do oponente também não', () => {
  const X = 'Zo-Zu the Punisher'; const e = cena({ campo: [[0, X]], mao: [[0, 'Mountain'], A] }); igual(pt(e, objN(e, 0, X)), [2, 2]); jogaTerreno(e, 'Mountain'); igual([vida(e, 0), vida(e, 1)], [38, 40], 'o meu terreno: 2 em mim');
  entra(e, 1, 'Forest'); igual([vida(e, 0), vida(e, 1)], [38, 38], 'o terreno dele: 2 nele'); entra(e, 1, GB); igual(vida(e, 1), 38, 'criatura não dispara');
});
reprovada('Deadpool, Trading Card', 'ao entrar pode trocar a caixa de texto dele com a de outra criatura; sua manutenção: perde 3 de vida; {3}, sacrificar: cada outro jogador compra', 'a troca de caixa de texto ao entrar não existe: conjurado com um Urso no campo, não vem pergunta e o Urso não ganha o {3}, sacrificar; o banco anota em falta. A perda de 3 na manutenção e o {3}, sacrificar (só o outro jogador compra) saem certos', () => {
  const X = 'Deadpool, Trading Card'; const e = cena({ campo: [[0, X, { virada: true }], ...terrenos(3)], mao: [A] }); igual(pt(e, objN(e, 0, X)), [5, 3]); meuProximo(e, 'principal1'); igual(vida(e, 0), 37, 'manutenção: perco 3'); const h = [mao(e, 0), mao(e, 1)];
  ativa(e, X); resolveTudo(e); ok(!objN(e, 0, X), 'sacrificado'); igual([mao(e, 0), mao(e, 1)], [h[0], h[1] + 1], 'só o outro jogador compra');
  const t = cena({ campo: [[0, 'Swamp'], ...terrenos(6), [0, GB]], mao: [[0, X], A] }); joga(t, X, ou(sim, pega(t, GB))); ok(temAtivar(t, GB), 'trocou: o Urso ficou com o {3}, sacrificar'); ok(!temAtivar(t, X), 'e Deadpool ficou sem texto');
});
reprovada('Maralen, Fae Ascendant', 'voar; Maralen ou outro Elfo ou Fada seu entra: exila os dois do topo do grimório do oponente alvo; uma vez por turno pode conjurar de graça uma mágica de valor de mana até o número dos seus Elfos e Fadas entre os cards exilados com Maralen neste turno', 'o conjurar de graça vale uma vez por gatilho e não uma vez por turno: Maralen entra e o Sol Ring exilado sai de graça (certo); no mesmo turno o Elfo entra e o motor oferece e conjura de graça também o Urso exilado; o banco anota em falta', () => {
  const X = 'Maralen, Fae Ascendant'; const e = cena({ campo: [[0, 'Swamp'], [0, 'Island'], ...terrenos(4, 0, 'Forest')], mao: [[0, X], [0, LE], [0, CD]] }); for (const n of [DV, GB, HG, SR]) noGrim(e, n, 1); segue(e); joga(e, X, ou(alvoJ(1), sim));
  const o = objN(e, 0, X); igual(pt(e, o), [4, 5]); ok(kw(e, o, 'voar'), 'voar'); ok(exilio(e, 1).includes(HG), 'o Gigante (valor 4) fica exilado'); ok(objN(e, 0, SR), 'um Elfo/Fada: o Sol Ring (valor 1) saiu de graça');
  joga(e, LE, ou(alvoJ(1), sim)); ok(exilio(e, 1).includes(GB) && exilio(e, 1).includes(DV), 'o Elfo entrou: mais dois exilados; uma vez por turno, então o Urso não sai'); ok(!bears(e), 'o Urso não veio');
});
prova('Kefka, Court Mage', 'entra ou ataca: cada jogador descarta um card e você compra um para cada tipo de card entre os descartados; {8}, como feitiço: cada oponente sacrifica uma permanente e Kefka transforma (5/7 com voar; um oponente perde vida no seu turno: você compra essa quantidade)', () => {
  const X = 'Kefka, Court Mage'; const e = cena({ campo: [[0, 'Island'], [0, 'Swamp'], ...terrenos(3)], mao: [[0, X], [0, GB]] }); naMaoDe(e, 1, SR); joga(e, X); igual(pt(e, objN(e, 0, X)), [4, 5]); ok(cemit(e).includes(GB) && cemitDe(e, 1).includes(SR), 'cada um descartou');
  igual(mao(e), 2, 'criatura e artefato: compro dois'); const a = cena({ campo: [[0, X]], mao: [[0, GB], A] }); naMaoDe(a, 1, HG); ataca(a, [X], escolhe(a, GB)); igual(mao(a), 2, 'ao atacar: duas criaturas, um tipo, compro um (e a âncora)');
  const t = cena({ campo: [[0, X], ...terrenos(9), [1, GB]], mao: [[0, LB], [0, CD]] }); const o = objN(t, 0, X); ativa(t, X); resolveTudo(t); ok(!bears(t, 1), 'ele sacrificou o Urso'); igual(pt(t, o), [5, 7], 'transformou'); ok(kw(t, o, 'voar'), 'voar');
  const h = mao(t); joga(t, LB, alvoJ(1)); igual(mao(t), h - 1 + 3, 'ele perdeu 3 no meu turno: compro três');
});
prova('Tinybones, Bauble Burglar', 'um oponente descarta um card: exila-o do cemitério com um marcador; no seu turno pode jogar esses cards, com mana de qualquer tipo; {3}{B}, {T}, como feitiço: cada oponente descarta um card', () => {
  const X = 'Tinybones, Bauble Burglar'; const e = cena({ campo: [[0, X], ...terrenos(6, 0, 'Swamp')], mao: [[0, CD]] }); igual(pt(e, objN(e, 0, X)), [1, 3]); naMaoDe(e, 1, GB); ativa(e, X); resolveTudo(e); ok(exilio(e, 1).includes(GB) && !cemitDe(e, 1).includes(GB), 'o Urso descartado foi exilado');
  ok(objN(e, 0, X).virada, 'virou'); ok(temConjDe(e, GB, 'exilio'), 'posso conjurar o Urso dele com Pântanos'); conjDe(e, GB, 'exilio'); ok(bears(e), 'o Urso entrou do meu lado');
  const t = cena({ campo: [[0, X], ...terrenos(4, 0, 'Swamp')], mao: [[0, CD]] }); naMaoDe(t, 1, 'Forest'); ativa(t, X); resolveTudo(t); (t as any).perg = null; M.avancar(t); ok(t.perg.ops.some((o: any) => o.a === 'terreno' && t.objs[o.id].n === 'Forest' && t.objs[o.id].zona === 'exilio'), 'posso jogar o terreno dele do exílio');
  const s = cena({ campo: [[0, X], ...terrenos(4, 0, 'Swamp'), [0, 'Mountain']], mao: [[0, LB]] }); turnoDele(s); ok(!s.perg.ops.some((o: any) => o.a === 'ativar' && s.objs[o.id].n === X), 'só como feitiço');
});
prova('Killian, Decisive Mentor', 'um encantamento seu entra: vira até uma criatura alvo e a incita; uma ou mais criaturas encantadas por Aura sua atacam: você compra', () => {
  const X = 'Killian, Decisive Mentor'; const e = cena({ campo: [[0, X], ...terrenos(3, 0, 'Plains'), [1, GB]], mao: [[0, GP], A] }); igual(pt(e, objN(e, 0, X)), [2, 3]); joga(e, GP, alvoN(e, GB, 1)); const g = objN(e, 1, GB); ok(g.virada, 'o Urso dele virou'); ok(M.tempNoObj(e, g, 'incitado'), 'e foi incitado');
  const a = cena({ campo: [[0, X, { virada: true }], [0, HG], ...terrenos(2)], mao: [[0, MC], A] }); joga(a, MC, ou((p: any) => p.tipo === 'encantar' ? pega(a, HG, 0)(p) : -1, pronto)); igual(pt(a, objN(a, 0, HG)), [6, 3], 'Aura no Gigante'); const h = mao(a); ataca(a, [HG]); igual(mao(a), h + 1, 'a encantada atacou: compro');
  const c = cena({ campo: [[0, X, { virada: true }], [0, HG]], mao: [A] }); ataca(c, [HG]); igual(mao(c), 1, 'controle: sem Aura não compro');
});
prova('Nelly Borca, Impulsive Accuser', 'vigilância; ataca: suspeita da criatura alvo e depois incita todas as suspeitas; criaturas de um oponente causam dano de combate a um ou mais dos seus oponentes: você e o controlador delas compram um card cada', () => {
  const X = 'Nelly Borca, Impulsive Accuser'; const e = cena({ jogs: 3, campo: [[0, X], [1, GB]], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [2, 4]); ok(kw(e, o, 'vigilancia'), 'vigilância'); ataca(e, [X], alvoN(e, GB, 1)); const g = objN(e, 1, GB); igual(vida(e, 1), 38);
  ok(kw(e, g, 'ameaca'), 'suspeita: ameaçar'); ok(M.tempNoObj(e, g, 'incitado'), 'incitada'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); const h = [mao(e, 0), mao(e, 1)]; andaAte(e, 'principal2', semBloqueio()); igual([vida(e, 0), vida(e, 2)], [40, 38], 'o Urso incitado ataca o outro jogador');
  igual([mao(e, 0), mao(e, 1)], [h[0] + 1, h[1] + 2], 'eu compro um; ele compra o do turno e mais um');
  const b = cena({ campo: [[0, X, { virada: true }], [0, GB], [1, HG]], mao: [A] }); const s = objN(b, 1, HG); M.avancar(b); ok(!kw(b, s, 'ameaca'), 'controle: sem suspeita não tem ameaçar');
});
prova('Queen Marchesa', 'toque mortífero, ímpeto; entra: você vira monarca; sua manutenção, se um oponente é o monarca: cria um Assassino 1/1 preto com toque mortífero e ímpeto', () => {
  const X = QM; const e = cena({ campo: [[0, 'Plains'], [0, 'Swamp'], ...terrenos(2)], mao: [[0, X], [0, CD]] }); joga(e, X); const o = objN(e, 0, X); igual(pt(e, o), [3, 3]); ok(kw(e, o, 'toqueMortifero') && kw(e, o, 'pressa'), 'toque mortífero e ímpeto'); igual(e.monarca, 0, 'sou monarca');
  const t = cena({ campo: [[0, X, { virada: true }]], mao: [A] }); t.monarca = 1; meuProximo(t, 'principal1'); const f = fichas(t); igual(f.length, 1, 'o oponente é monarca: um Assassino'); igual(pt(t, f[0]), [1, 1]); igual(cores(t, f[0]), ['B']);
  ok(sub(t, f[0]).includes('Assassin') && kw(t, f[0], 'toqueMortifero') && kw(t, f[0], 'pressa'), 'Assassino com toque mortífero e ímpeto'); const c = cena({ campo: [[0, X, { virada: true }]], mao: [A] }); c.monarca = 0; meuProximo(c, 'principal1'); igual(fichas(c).length, 0, 'controle: eu monarca, nada');
});
reprovada('Tivit, Seller of Secrets', 'voar, resguardo {3}; entra ou causa dano de combate a um jogador: cada jogador vota em evidência ou suborno (você pode votar uma vez a mais); para cada voto de evidência, investigar; para cada voto de suborno, um Tesouro', 'os votos dos oponentes não contam: Tivit causa dano de combate e vêm duas fichas (uma Pista e um Tesouro), esperado três com dois jogadores (meus dois votos e o do oponente) e quatro com três; o banco anota em falta. Voar e o resguardo {3} saem certos', () => {
  const X = 'Tivit, Seller of Secrets'; const e = cena({ campo: [[0, X]], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [6, 6]); ok(kw(e, o, 'voar'), 'voar'); 
  const w = cena({ campo: [[0, X]], mao: [A] }); oponenteMira(w, SK, 'Mountain', 4, ou(alvoN(w, X, 0), paga)); igual(objN(w, 0, X).dano, 2, 'ele pagou {3}'); const n = cena({ campo: [[0, X]], mao: [A] }); oponenteMira(n, SK, 'Mountain', 4, ou(alvoN(n, X, 0), nao)); igual(objN(n, 0, X).dano || 0, 0, 'sem pagar: anulada');
  ataca(e, [X]); igual(vida(e, 1), 34); igual(fichas(e).length, 3, 'dois votos meus e um do oponente: três fichas');
  ok(fichas(e).every((f: any) => ['Clue', 'Treasure'].includes(f.n)), 'Pistas e Tesouros'); const t = cena({ jogs: 3, campo: [[0, X]], mao: [A] }); ataca(t, [X]); igual(fichas(t).length, 4, 'três jogadores: quatro votos');
});
reprovada('Pramikon, Sky Rampart', 'voar, defensor; ao entrar escolha esquerda ou direita; cada jogador só pode atacar o oponente mais próximo nessa direção', 'a escolha de direção não existe: conjurado numa mesa de três, não vem pergunta de esquerda ou direita e o jogador seguinte continua podendo atacar os dois oponentes; o banco anota em falta. Voar, defensor e 1/5 saem certos', () => {
  const X = 'Pramikon, Sky Rampart'; const quem = (campo: any[], mao: any[], f = (_p: any) => -1) => { const e = cena({ jogs: 3, campo: [...campo, [1, GB]], mao }); if (mao.length > 1) joga(e, X, f); const r = new Set<number>(); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1);
    andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'atacar' && p.j === 1) p.ops.forEach((o: any) => { if (o.jog !== undefined) r.add(o.jog); }); return semBloqueio()(p); }); return [[...r].sort(), e] as [number[], any]; };
  const [c] = quem([], [A]); igual(c, [0, 2], 'controle: sem a Muralha ele pode atacar os dois'); let viu = false; const [r, e] = quem([[0, 'Island'], [0, 'Mountain'], [0, 'Plains']], [[0, X], A], (p: any) => { if (p.ops.some((o: any) => o.a === 'direcao')) viu = true; return -1; });
  const o = objN(e, 0, X); igual(pt(e, o), [1, 5]); ok(kw(e, o, 'voar') && kw(e, o, 'defensor'), 'voar e defensor'); ok(viu, 'perguntou a direção'); igual(r.length, 1, 'ele só pode atacar um dos dois: ' + JSON.stringify(r));
});
prova('Kynaios and Tiro of Meletis', 'sua etapa final: compra um card; cada jogador pode pôr um card de terreno da mão no campo; depois cada oponente que não pôs compra um card', () => {
  const X = 'Kynaios and Tiro of Meletis'; const e = cena({ campo: [[0, X, { virada: true }]], mao: [[0, 'Forest'], A] }); igual(pt(e, objN(e, 0, X)), [2, 8]); const h = mao(e, 1); passoFinal(e, ou(sim, pega(e, 'Forest'), pega(e, 'Wastes'))); igual(terrasDe(e, 0).length, 1, 'pus um terreno');
  igual(mao(e, 0), 2, 'comprei um e pus um'); igual(mao(e, 1), h + 1, 'ele não pôs terreno: compra'); igual(terrasDe(e, 1).length, 0);
  const t = cena({ campo: [[0, X, { virada: true }]], mao: [A] }); naMaoDe(t, 1, 'Forest'); passoFinal(t, ou(sim, pega(t, 'Forest'), pega(t, 'Wastes'))); igual(terrasDe(t, 1).length, 1, 'ele pôs o terreno'); igual(mao(t, 1), 0, 'e não compra');
});
reprovada('Commodore Guff', 'sua etapa final: um marcador de lealdade em outro planeswalker alvo seu; +1: cria um Mago 1/1 vermelho com {T}: {R} só para mágica de planeswalker; −3: compra X e causa X de dano a cada oponente (X = seus planeswalkers)', 'a habilidade de mana da ficha de Mago não funciona: no turno seguinte, com duas Ilhas e o Mago desvirado, o Jace Beleren ({1}{U}{U}) não aparece para conjurar (a ficha vem com a ativada sem a marca deMana e não entra nas fontes de mana). O +1 (ficha 1/1 vermelha Mago), o −3 (com um e com dois planeswalkers) e o marcador na etapa final saem certos', () => {
  const X = 'Commodore Guff'; const mk = (mais: any[] = []) => { const e = cena({ campo: [...terrenos(2, 0, 'Island'), [0, 'Mountain'], [0, 'Plains']], mao: [[0, X], ...mais] }); joga(e, X); return e; };
  const e = mk([[0, JB], [0, DV]]); const o = objN(e, 0, X); igual(leal(o), 5, 'lealdade 5'); ativaK(e, X, 0); resolveTudo(e); igual(leal(o), 6, '+1'); const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [1, 1]); igual(cores(e, f[0]), ['R']); ok(sub(e, f[0]).includes('Wizard'), 'Mago');
  const d = mk([[0, CD]]); ativaK(d, X, 1); resolveTudo(d); igual(leal(objN(d, 0, X)), 2, '−3'); igual(vida(d, 1), 39, 'um planeswalker: 1 de dano'); igual(mao(d), 2, 'e compro um');
  const u = mk([[0, CD]]); const w = u.por(0, LW); poeLeal(w, 5); segue(u); (u as any).perg = null; ativaK(u, X, 1); resolveTudo(u); igual(vida(u, 1), 38, 'dois planeswalkers: 2 de dano'); igual(mao(u), 3); passoFinal(u, alvoN(u, LW, 0)); igual(leal(w), 6, 'etapa final: +1 no Windgrace'); igual(leal(objN(u, 0, X)), 2);
  meuProx(e, 'principal1', semAtq); e.campo.forEach((i: number) => { if (['Mountain', 'Plains'].includes(e.objs[i].n)) e.objs[i].virada = true; }); (e as any).perg = null; ok(podeConjurar(e, JB), 'o {R} do Mago paga o genérico do Jace ({1}{U}{U})'); ok(!podeConjurar(e, DV), 'mas não paga a Divination ({2}{U})');
});
reprovada('Esika, God of the Tree', 'vigilância; {T}: uma mana de qualquer cor; suas outras criaturas lendárias têm vigilância e {T}: uma mana de qualquer cor; trás (The Prismatic Bridge): sua manutenção: revela do topo até uma criatura ou planeswalker, põe no campo, o resto vai para o fundo', 'a face de trás (The Prismatic Bridge) põe o resto no topo e não no fundo: topo Sol Ring e Hill Giant, na manutenção o Gigante entra (certo) mas o Sol Ring revelado volta para o topo e é comprado em seguida (acaba na mão); o banco tem resto grimorio sem fundo: true. A frente sai certa (vigilância, mana de qualquer cor, e as outras lendárias também)', () => {
  const X = 'Esika, God of the Tree'; const e = cena({ campo: [[0, X], [0, SE], [0, GB]], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [1, 4]); const todas = (x: any) => ['W', 'U', 'B', 'R', 'G'].every(c => pacotes(e, x).some((p: any) => p[c] === 1));
  ok(kw(e, o, 'vigilancia') && todas(o), 'vigilância e mana de qualquer cor'); ok(kw(e, objN(e, 0, SE), 'vigilancia') && todas(objN(e, 0, SE)), 'Sram (lendária) também'); ok(!kw(e, bears(e), 'vigilancia') && !pacotes(e, bears(e)).length, 'o Urso não');
  const b = cena({ campo: cincoCores, mao: [[0, X], [0, CD]] }); jogaFace(b, X, 0); const p = objN(b, 0, X); ok(p && M.temTipo(b, p, 'Enchantment') && !M.temTipo(b, p, 'Creature'), 'a Ponte é encantamento'); noGrim(b, HG); noGrim(b, SR); segue(b); meuProx(b, 'principal1');
  ok(objN(b, 0, HG), 'manutenção: o Gigante veio para o campo'); const sr: any = Object.values(b.objs).find((x: any) => x.n === SR); igual(sr.zona, 'grimorio', 'o Sol Ring revelado foi para o fundo');
});
prova('Nicol Bolas, the Ravager', 'voar; entra: cada oponente descarta um card; {4}{U}{B}{R}, como feitiço: exila e volta transformado (planeswalker, lealdade 7; +2: compra dois; −3: 10 de dano em criatura ou planeswalker alvo; −4: põe no campo sob seu controle um card de criatura ou planeswalker de um cemitério; −12: exila o grimório do jogador alvo menos o card do fundo)', () => {
  const X = 'Nicol Bolas, the Ravager'; const e = cena({ campo: [[0, 'Island'], [0, 'Swamp'], ...terrenos(2)], mao: [[0, X], [0, CD]] }); naMaoDe(e, 1, GB); joga(e, X); const o = objN(e, 0, X); igual(pt(e, o), [4, 4]); ok(kw(e, o, 'voar'), 'voar'); ok(cemitDe(e, 1).includes(GB), 'ele descartou');
  const mk = () => { const t = cena({ campo: [[0, X], [0, 'Island'], [0, 'Swamp'], ...terrenos(5), [1, HG]], mao: [[0, CD]] }); noCemit(t, GB, 1); segue(t); (t as any).perg = null; ativa(t, X); resolveTudo(t); const w: any = t.campo.map((i: number) => t.objs[i]).find((x: any) => x.n === X); ok(w && M.temTipo(t, w, 'Planeswalker') && !M.temTipo(t, w, 'Creature'), 'virou planeswalker'); (t as any).perg = null; return [t, w] as [any, any]; };
  const [a, wa] = mk(); igual(leal(wa), 7, 'lealdade 7'); ativaK(a, X, 0); resolveTudo(a); igual(leal(wa), 9, '+2'); igual(mao(a), 3, 'comprei dois'); const [b, wb] = mk(); ativaK(b, X, 1); resolveTudo(b, loga(alvoN(b, HG, 1))); igual(leal(wb), 4, '−3'); ok(!objN(b, 1, HG), '10 de dano no Gigante');
  const [c, wc] = mk(); ativaK(c, X, 2); resolveTudo(c, loga(alvoN(c, GB))); igual(leal(wc), 3, '−4'); ok(bears(c), 'o Urso do cemitério dele veio para mim'); const [d, wd] = mk(); poeLeal(wd, 12); (d as any).perg = null; ativaK(d, X, 3); resolveTudo(d, loga(alvoJ(1))); igual(naZona(d, 1, 'grimorio').length, 1, '−12: sobra só o card do fundo');
});
prova("K'rrik, Son of Yawgmoth", 'vínculo com a vida; para cada {B} num custo você pode pagar 2 de vida no lugar; você conjura mágica preta: +1/+1 em K\'rrik', () => {
  const X = "K'rrik, Son of Yawgmoth"; const e = cena({ campo: [[0, X], ...terrenos(2, 0, 'Forest')], mao: [[0, TR], [0, GB], [0, CD]] }); const o = objN(e, 0, X); igual(pt(e, o), [2, 2]); ok(kw(e, o, 'vinculoVida'), 'vínculo com a vida'); ok(podeConjurar(e, TR), 'sem Pântano: os Ratos {B} saem por 2 de vida');
  joga(e, TR, ou(sim, paga)); ok(objN(e, 0, TR), 'os Ratos entraram'); igual(vida(e, 0), 38, 'paguei 2 de vida'); igual(mais1(o), 1, 'mágica preta: +1/+1'); joga(e, GB); igual(mais1(o), 1, 'mágica verde: nada');
  const c = cena({ campo: [[0, HG], ...terrenos(2, 0, 'Forest')], mao: [[0, TR], A] }); ok(!podeConjurar(c, TR), 'controle: sem K\'rrik não dá');
});
prova('Knuckles the Echidna', 'golpe duplo, atropelar, ímpeto; uma ou mais criaturas suas causam dano de combate a um jogador: cria um Tesouro; sua manutenção, com trinta ou mais artefatos: você vence o jogo', () => {
  const X = 'Knuckles the Echidna'; const e = cena({ campo: [[0, X]], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [2, 4]); ok(['golpeDuplo', 'atropelar', 'pressa'].every(k => kw(e, o, k)), 'golpe duplo, atropelar e ímpeto'); ataca(e, [X]); igual(vida(e, 1), 36, 'golpe duplo: 2 e 2');
  igual(tesouros(e).length, 2, 'dois danos de combate: dois Tesouros'); const fim = (n: number) => { const v = cena({ campo: [[0, X, { virada: true }], ...Array(n).fill([0, SR])], mao: [A] }); andaAte(v, 'manutencao'); andaAte(v, 'compra'); andaAte(v, 'manutencao'); if (!v.fim) { M.avancar(v); resolveTudo(v); } return v; };
  ok(venci(fim(30)), 'trinta artefatos na manutenção: venci'); ok(!fim(29).fim, 'controle: com vinte e nove o jogo segue');
});
reprovada('Ramses, Assassin Lord', 'toque mortífero; seus outros Assassinos têm +1/+1; um jogador perde o jogo: se foi atacado neste turno por um Assassino seu, você vence o jogo', 'a vitória não existe: mesa de três, o jogador com 4 de vida é atacado por Ramses e perde, mas o jogo continua (esperado: eu venço); o banco anota em falta. Toque mortífero e o +1/+1 dos outros Assassinos saem certos', () => {
  const X = 'Ramses, Assassin Lord'; const e = cena({ campo: [[0, X], [0, QM], [0, GB]], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [4, 4]); ok(kw(e, o, 'toqueMortifero'), 'toque mortífero'); igual(pt(e, objN(e, 0, QM)), [4, 4], 'a Rainha (Assassina) +1/+1'); igual(pt(e, bears(e)), [2, 2]);
  const t = cena({ jogs: 3, campo: [[0, X]], mao: [A] }); t.jogs[1].vida = 4; ataca(t, [X]); ok(t.jogs[1].perdeu || t.jogs[1].saiu, 'o jogador atacado perdeu'); ok(venci(t), 'atacado por um Assassino meu: venci, mesmo com o terceiro jogador vivo');
});
