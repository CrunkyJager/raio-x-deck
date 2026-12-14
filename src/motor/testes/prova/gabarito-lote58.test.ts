// src/motor/testes/prova/gabarito-lote58.test.ts — T69 lote 58: comandantes do gabarito (ferramentas/gabarito/planos.json), os 24 primeiros da fila.
// O esperado vem do texto Oracle (cards-db.js; resistência e cartas sem dado conferidas no Scryfall), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1. Apoio: Grizzly Bears (2/2), Hill Giant (3/3), Typhoid Rats, Goblin Guide.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, tipos } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG58;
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

prova('Eriette of the Charmed Apple', 'criatura encantada por Aura sua não pode atacar você; sua etapa final: cada oponente perde X e você ganha X (X = suas Auras)', () => {
  const X = 'Eriette of the Charmed Apple'; const e = cena({ campo: [[0, X], ...terrenos(2), [1, CD]], mao: [[0, MC], A] }); igual(pt(e, objN(e, 0, X)), [2, 4]); joga(e, MC, pega(e, CD, 1)); ok(objN(e, 0, MC), 'a Aura entrou'); igual(pt(e, objN(e, 1, CD)), [9, 6], 'no Dreadmaw dele');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); igual([vida(e, 1), vida(e, 0)], [39, 41], 'uma Aura: ele perde 1, eu ganho 1'); andaAte(e, 'final', semBloqueio()); igual(e.turno.ativo, 1); igual(vida(e, 0), 41, 'o Dreadmaw encantado não me ataca');
  const c = cena({ campo: [...terrenos(2), [1, CD]], mao: [[0, MC], A] }); joga(c, MC, pega(c, CD, 1)); andaAte(c, 'manutencao'); andaAte(c, 'final', semBloqueio()); igual(vida(c, 0), 31, 'controle: sem Eriette o Dreadmaw 9/6 ataca');
});
prova("Trostani, Selesnya's Voice", 'outra criatura sua entra: você ganha vida igual à resistência dela; {1}{G}{W}, {T}: povoar', () => {
  const X = "Trostani, Selesnya's Voice"; const e = cena({ campo: [[0, X], ...terrenos(4, 0, 'Forest'), ...terrenos(2, 0, 'Plains'), ...terrenos(3)], mao: [[0, GB], [0, DF], A] }); igual(pt(e, objN(e, 0, X)), [2, 5]);
  joga(e, GB); igual(vida(e, 0), 42, 'Urso: resistência 2'); joga(e, DF); igual(vida(e, 0), 44, 'dois Goblins 1/1'); ativa(e, X); resolveTudo(e); igual(fichas(e).length, 3, 'povoar: mais um Goblin'); igual(vida(e, 0), 45); ok(objN(e, 0, X).virada, 'virou');
});
prova("Atraxa, Praetors' Voice", 'voar, vigilância, toque mortífero, vínculo com a vida; sua etapa final: proliferar', () => {
  const X = "Atraxa, Praetors' Voice"; const e = cena({ campo: [[0, X], [0, GB], [0, HG]], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [4, 4]); ok(['voar', 'vigilancia', 'toqueMortifero', 'vinculoVida'].every(k => kw(e, o, k)), 'as quatro palavras-chave');
  (bears(e).marc ||= {} as any)['+1/+1'] = 1; e.jogs[1].veneno = 1; passoFinal(e); igual(mais1(bears(e)), 2, 'o Urso ganhou mais um'); igual(veneno(e, 1), 2, 'o veneno dele subiu'); igual(mais1(objN(e, 0, HG)), 0, 'sem marcador não ganha');
});
prova('Fynn, the Fangbearer', 'toque mortífero; criatura sua com toque mortífero causa dano de combate a um jogador: ele ganha dois marcadores de veneno', () => {
  const X = 'Fynn, the Fangbearer'; const e = cena({ campo: [[0, X], [0, TR], [0, GB]], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [1, 3]); ok(kw(e, o, 'toqueMortifero'), 'toque mortífero');
  ataca(e, [X, TR, GB]); igual(vida(e, 1), 36); igual(veneno(e, 1), 4, 'Fynn e os Ratos: dois cada; o Urso não');
});
prova('Ixhel, Scion of Atraxa', 'voar, vigilância, tóxico 2; corrompido, sua etapa final: cada oponente com três ou mais venenos exila o topo virado para baixo; você pode jogar esses cards com mana de qualquer cor', () => {
  const X = 'Ixhel, Scion of Atraxa'; const e = cena({ campo: [[0, X]], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [2, 5]); ok(kw(e, o, 'voar') && kw(e, o, 'vigilancia'), 'voar e vigilância'); ataca(e, [X]); igual([vida(e, 1), veneno(e, 1)], [38, 2], 'tóxico 2'); ok(!o.virada, 'vigilância');
  noGrim(e, GB, 1); passoFinal(e); igual(exilio(e, 1), [], 'dois venenos: não exila');
  const c = cena({ campo: [[0, X], ...terrenos(2, 0, 'Plains')], mao: [[0, CD]] }); c.jogs[1].veneno = 3; noGrim(c, GB, 1); passoFinal(c); ok(exilio(c, 1).includes(GB), 'três venenos: o topo dele foi exilado'); meuProx(c, 'principal1');
  ok(temConjDe(c, GB, 'exilio'), 'posso conjurar o Urso dele com Planícies'); conjDe(c, GB, 'exilio'); ok(bears(c), 'o Urso entrou do meu lado');
});
prova('Najeela, the Blade-Blossom', 'um Guerreiro ataca: o controlador pode criar um Guerreiro 1/1 branco virado e atacando; {W}{U}{B}{R}{G}, só em combate: desvira as atacantes, que ganham atropelar, vínculo com a vida e ímpeto, e há outra fase de combate', () => {
  const X = 'Najeela, the Blade-Blossom'; const e = cena({ campo: [[0, X]], mao: [A] }); igual(pt(e, objN(e, 0, X)), [3, 2]); ataca(e, [X], sim); const f = fichas(e); igual(f.length, 1, 'um Guerreiro'); igual(pt(e, f[0]), [1, 1]); igual(cores(e, f[0]), ['W']);
  ok(sub(e, f[0]).includes('Warrior') && f[0].virada, 'Guerreiro virado'); igual(vida(e, 1), 36, 'a ficha entrou atacando');
  const c = cena({ campo: [[0, GB]], mao: [A] }); c.por(0, X, { virada: true }); ataca(c, [GB], sim); igual(fichas(c).length, 0, 'o Urso não é Guerreiro');
  const t = cena({ campo: [[0, X], [0, OR], ...['Plains', 'Island', 'Swamp', 'Mountain', 'Forest'].map(n => [0, n])], mao: [A] }); ok(!temAtivar(t, X), 'fora do combate não ativa'); ate(t, 'atacar'); atacaCom(t, objN(t, 0, X)); fecha(t, 'atacar');
  for (let g = 0; g < 10 && t.perg && (t.perg.tipo !== 'acao' || t.pilha.length); g++) M.responder(t, t.perg.tipo === 'talvez' ? t.perg.ops.findIndex((o: any) => o.a === 'sim') : Math.max(0, t.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => !!x.perg);
  igual(fichas(t).length, 1, 'a primeira ficha'); ok(temAtivar(t, X), 'em combate ativa'); ativa(t, X); resolveTudo(t); ok(!objN(t, 0, X).virada, 'desvirou'); ok(['atropelar', 'vinculoVida', 'impeto'].every(k => kw(t, objN(t, 0, X), k)) || ['atropelar', 'vinculoVida', 'pressa'].every(k => kw(t, objN(t, 0, X), k)), 'atropelar, vínculo e ímpeto');
  andaAte(t, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.tipo === 'atacar' ? (p.ops.findIndex((o: any) => o.a === 'atacar' && t.objs[o.id].n !== OR) >= 0 ? p.ops.findIndex((o: any) => o.a === 'atacar' && t.objs[o.id].n !== OR) : p.ops.findIndex((o: any) => o.a === 'pronto')) : sim(p));
  igual(fichas(t).length, 3, 'no segundo combate Najeela e a ficha atacam: mais duas'); igual(vida(t, 1), 30, '3+1 no primeiro, 3+1+1+1 no segundo'); igual(vida(t, 0), 48, 'vínculo: 4 e 4');
});
prova('Clement, the Worrywort', 'vigilância; Clement ou outra criatura sua entra: devolve à mão até uma criatura alvo sua de valor de mana menor; seus Sapos têm {T}: {G} ou {U}, só para mágica de criatura', () => {
  const X = 'Clement, the Worrywort'; const e = cena({ campo: [[0, 'Forest'], [0, 'Island'], [0, 'Forest'], [0, OR]], mao: [[0, X], [0, CD]] }); joga(e, X, alvoN(e, OR, 0)); const o = objN(e, 0, X); igual(pt(e, o), [3, 3]); ok(kw(e, o, 'vigilancia'), 'vigilância');
  ok(naZona(e, 0, 'mao').includes(OR), 'o Ornithopter (0) voltou à mão'); 
  const m = cena({ campo: [[0, X], [0, GB], ...terrenos(4)], mao: [[0, OR], [0, HG], [0, CD]] }); joga(m, OR, umAlvo); ok(bears(m) && objN(m, 0, X), 'valor 0: ninguém tem valor menor'); joga(m, HG, alvoN(m, GB, 0)); ok(!bears(m) && naZona(m, 0, 'mao').includes(GB), 'Gigante (4): o Urso (2) voltou');
  const a = cena({ campo: [[0, X]], mao: [[0, LE], [0, GG]] }); ok(podeConjurar(a, LE), 'a mana do Sapo paga criatura'); ok(!podeConjurar(a, GG), 'não paga mágica instantânea');
  const u = cena({ campo: [[0, X], [0, 'Forest']], mao: [[0, KF], A] }); ok(podeConjurar(u, KF), 'o {U} do Kiora\'s Follower ({G}{U}) vem do Sapo'); const v = cena({ campo: [[0, HG], [0, 'Forest']], mao: [[0, KF], A] }); ok(!podeConjurar(v, KF), 'controle: sem Sapo falta o {U}');
});
prova('Goro-Goro and Satoru', 'uma ou mais criaturas suas que entraram neste turno causam dano de combate a um jogador: Espírito Dragão 5/5 vermelho com voar; {1}{R}: suas criaturas ganham ímpeto', () => {
  const X = 'Goro-Goro and Satoru'; const e = cena({ campo: [[0, X], ...terrenos(2)], mao: [[0, GD], [0, GD], A] }); igual(pt(e, objN(e, 0, X)), [3, 4]); joga(e, GD); joga(e, GD); atacaTodos(e, [...todos(e, 0, GD), objN(e, 0, X)]); const f = fichas(e); igual(f.length, 1, 'duas que entraram: uma ficha só');
  igual(pt(e, f[0]), [5, 5]); igual(cores(e, f[0]), ['R']); ok(kw(e, f[0], 'voar') && ['Dragon', 'Spirit'].every(s => sub(e, f[0]).includes(s)), 'Espírito Dragão com voar');
  const c = cena({ campo: [[0, X, { virada: true }]], mao: [A] }); meuProximo(c, 'principal1'); ataca(c, [X]); igual(vida(c, 1), 37); igual(fichas(c).length, 0, 'Goro-Goro não entrou neste turno');
  const h = cena({ campo: [[0, X], ...terrenos(2, 0, 'Forest'), ...terrenos(2)], mao: [[0, GB], A] }); joga(h, GB); ativa(h, X); resolveTudo(h); ataca(h, [GB]); igual(vida(h, 1), 38, 'o Urso ganhou ímpeto'); igual(fichas(h).length, 1);
});
prova('Valgavoth, Harrower of Souls', 'voar; resguardo: pagar 2 de vida; um oponente perde vida pela primeira vez no turno dele: +1/+1 em Valgavoth e você compra', () => {
  const X = 'Valgavoth, Harrower of Souls'; const e = cena({ campo: [[0, X], ...terrenos(2)], mao: [[0, LB], [0, LB], [0, LB]] }); const o = objN(e, 0, X); igual(pt(e, o), [4, 4]); ok(kw(e, o, 'voar'), 'voar');
  M.perderVidaFx(e, [1], 2); segue(e); resolveTudo(e); igual(mais1(o), 0, 'no meu turno não conta'); turnoDele(e); const h = mao(e); conj(e, LB); resolveTudo(e, loga(alvoJ(1))); igual(mais1(o), 1, 'primeira perda no turno dele'); igual(mao(e), h, 'comprei (um Raio saiu, um card veio)');
  conj(e, LB); resolveTudo(e, loga(alvoJ(1))); igual(mais1(o), 1, 'segunda perda: nada'); igual(mao(e), h - 1);
  const w = cena({ campo: [[0, X]], mao: [A] }); oponenteMira(w, 'Shock', 'Mountain', 1, ou(alvoN(w, X, 0), paga)); igual(vida(w, 1), 38, 'ele pagou 2 de vida'); igual(mais1(objN(w, 0, X)), 1, 'e isso é perder vida no turno dele');
  const n = cena({ campo: [[0, X]], mao: [A] }); oponenteMira(n, 'Shock', 'Mountain', 1, ou(alvoN(n, X, 0), nao)); igual(vida(n, 1), 40); igual(objN(n, 0, X).dano || 0, 0, 'sem pagar: anulada');
});
prova('Oloro, Ageless Ascetic', 'sua manutenção: ganha 2; você ganha vida: pode pagar {1} para comprar e cada oponente perder 1; sua manutenção, com Oloro na zona de comando: ganha 2', () => {
  const X = 'Oloro, Ageless Ascetic';   const e = cena({ campo: [[0, X, { virada: true }], ...terrenos(3, 0, 'Island')], mao: [A] }); igual(pt(e, objN(e, 0, X)), [4, 5]); const h = mao(e); meuProximo(e, 'principal1', ou(sim, paga)); igual(vida(e, 0), 42, 'no campo: 2'); igual(vida(e, 1), 39, 'paguei {1}: ele perde 1'); igual(mao(e), h + 2, 'a compra do turno e a de Oloro');
  const n = cena({ campo: [[0, X, { virada: true }], ...terrenos(3, 0, 'Island')], mao: [A] }); meuProximo(n, 'principal1', nao); igual([vida(n, 0), vida(n, 1), mao(n)], [42, 40, h + 1], 'sem pagar');
  const s = cena({ campo: [[0, X, { virada: true }]], mao: [A] }); meuProximo(s, 'principal1', ou(sim, paga)); igual([vida(s, 1), mao(s)], [40, h + 1], 'sem mana não paga');
  const z = cena({ cmd: [X], mao: [A] }); ok(naZona(z, 0, 'comando').includes(X), 'na zona de comando'); meuProximo(z, 'principal1'); igual(vida(z, 0), 42, 'da zona de comando: 2');
});
prova('The Necrobloom', 'aterragem: cria uma Planta 0/1 verde; com sete ou mais terrenos de nomes diferentes, cria um Zumbi 2/2 preto no lugar; cards de terreno no seu cemitério têm dragar 2', () => {
  const X = 'The Necrobloom'; const e = cena({ campo: [[0, X]], mao: [[0, 'Forest'], A] }); igual(pt(e, objN(e, 0, X)), [2, 7]); e.turno.feito = false; jogaTerreno(e, 'Forest'); let f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [0, 1]); igual(cores(e, f[0]), ['G']); ok(sub(e, f[0]).includes('Plant'), 'Planta');
  const seis = ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest', 'Wastes'].map(n => [0, n]); const z = cena({ campo: [[0, X], ...seis], mao: [[0, 'Command Tower'], A] }); z.turno.feito = false; jogaTerreno(z, 'Command Tower'); f = fichas(z); igual(f.length, 1); igual(pt(z, f[0]), [2, 2]); igual(cores(z, f[0]), ['B']); ok(sub(z, f[0]).includes('Zombie'), 'sete nomes: Zumbi');
  const c = cena({ campo: [[0, X], ...seis], mao: [[0, 'Forest'], A] }); c.turno.feito = false; jogaTerreno(c, 'Forest'); igual(pt(c, fichas(c)[0]), [0, 1], 'sete terrenos, seis nomes: Planta');
  const d = cena({ campo: [[0, X]], mao: [A] }); noCemit(d, 'Forest'); noCemit(d, GB); segue(d); const h = mao(d); meuProximo(d, 'principal1', loga(ou(sim, pega(d, 'Forest')))); ok(naZona(d, 0, 'mao').includes('Forest'), 'draguei a Floresta'); igual(mao(d), h + 1); igual(cemit(d).filter((n: string) => n === 'Wastes').length, 2, 'triturei dois');
});
prova('Lord Windgrace', '+2: descarta um card e compra um; se descartou terreno, compra mais um; −3: devolve ao campo até dois cards de terreno alvo do cemitério; −11: destrói até seis permanentes não-terreno alvo e cria seis Gatos Guerreiros 2/2 verdes com travessia de floresta', () => {
  const X = 'Lord Windgrace'; const mk = (c: string) => { const e = cena({ campo: [[0, 'Swamp'], [0, 'Mountain'], ...terrenos(3, 0, 'Forest'), [1, GB], [1, HG], [1, SR]], mao: [[0, X], [0, c]] }); joga(e, X); return e; };
  const e = mk('Forest'); const o = objN(e, 0, X); igual(leal(o), 5, 'lealdade 5'); ativaK(e, X, 0); resolveTudo(e); igual(leal(o), 7, '+2'); igual(mao(e), 2, 'descartei terreno: compro dois'); ok(cemit(e).includes('Forest'));
  const g = mk(GB); ativaK(g, X, 0); resolveTudo(g); igual(mao(g), 1, 'descartei criatura: compro um');
  const d = mk(CD); noCemit(d, 'Forest'); noCemit(d, 'Island'); noCemit(d, GB); segue(d); const t0 = terras(d).length; ativaK(d, X, 1); resolveTudo(d, loga((p: any) => p.tipo === 'alvo' ? (p.ops.findIndex((q: any) => q.o !== undefined && ['Forest', 'Island'].includes(d.objs[q.o].n)) >= 0 ? p.ops.findIndex((q: any) => q.o !== undefined && ['Forest', 'Island'].includes(d.objs[q.o].n)) : p.ops.findIndex((q: any) => q.a === 'pronto')) : -1));
  igual(leal(objN(d, 0, X)), 2, '−3'); igual(terras(d).length, t0 + 2, 'os dois terrenos voltaram ao campo'); ok(cemit(d).includes(GB), 'o Urso fica');
  const u = mk(CD); poeLeal(objN(u, 0, X), 12); (u as any).perg = null; ativaK(u, X, 2); resolveTudo(u, loga((p: any) => p.tipo === 'alvo' ? (p.ops.findIndex((q: any) => q.o !== undefined && u.objs[q.o].ctrl === 1) >= 0 ? p.ops.findIndex((q: any) => q.o !== undefined && u.objs[q.o].ctrl === 1) : p.ops.findIndex((q: any) => q.a === 'pronto')) : -1));
  igual(leal(objN(u, 0, X)), 1, '−11'); igual(noCampo(u, 1), [], 'as três permanentes dele destruídas'); const f = fichas(u); igual(f.length, 6, 'seis Gatos'); igual(pt(u, f[0]), [2, 2]); igual(cores(u, f[0]), ['G']); ok(['Cat', 'Warrior'].every(s => sub(u, f[0]).includes(s)) && kw(u, f[0], 'caminhadaTerreno'), 'Gato Guerreiro com travessia de floresta');
});
const VM = 'Vulshok Morningstar', WK = 'White Knight', SE = 'Sram, Senior Edificer', MA = 'Mox Amber', PA = 'Platinum Angel', SK = 'Shock';
const ativasDe = (e: any, n: string) => { if (!e.perg && !e.fim) M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n) : []; };

reprovada('Captain America, First Avenger', 'seu início de combate: anexa a ele até um Equipamento alvo seu; {3}, desanexar um Equipamento dele: causa dano igual ao valor de mana do Equipamento, dividido entre um, dois ou três alvos', 'Arremessar não existe: depois de anexar o Equipamento no início do combate (isso sai certo, 4/4 vira 6/6 com a Vulshok Morningstar) nenhuma habilidade é oferecida para ativar; o banco anota em falta que o motor não tem desanexar como custo nem dividir dano por um valor do custo', () => {
  const X = 'Captain America, First Avenger'; const e = cena({ campo: [[0, X], [0, VM], ...terrenos(3)], mao: [[0, LB]] }); const o = objN(e, 0, X); igual(pt(e, o), [4, 4]); inicioCombate(e, ou(alvoN(e, VM, 0), umAlvo)); igual(pt(e, o), [6, 6], 'a Morningstar foi anexada');
  ok(temAtivar(e, X), 'Arremessar oferecido'); ativa(e, X); resolveTudo(e, loga(ou(alvoJ(1), escolhe(e, VM)))); igual(vida(e, 1), 38, 'dano = valor de mana 2'); igual(pt(e, o), [4, 4], 'desanexou'); ok(objN(e, 0, VM), 'o Equipamento continua no campo');
});
prova('Winota, Joiner of Forces', 'criatura não-Humano sua ataca: olha os seis do topo e pode pôr um card de criatura Humano no campo virado e atacando, indestrutível até o fim do turno; o resto vai para o fundo', () => {
  const X = 'Winota, Joiner of Forces'; const e = cena({ campo: [[0, X], [0, GB]], mao: [A] }); igual(pt(e, objN(e, 0, X)), [4, 4]); noGrim(e, WK); noGrim(e, HG); segue(e); ataca(e, [GB], ou(sim, pega(e, WK))); const w = objN(e, 0, WK); ok(w && w.virada, 'o Cavaleiro (Humano) entrou virado');
  igual(vida(e, 1), 36, 'e atacando: 2 + 2'); ok(kw(e, w, 'indestrutivel'), 'indestrutível'); ok(!objN(e, 0, HG) && naZona(e, 0, 'grimorio').includes(HG), 'o Gigante (não-Humano) volta ao grimório');
  const c = cena({ campo: [[0, X], [0, GB]], mao: [A] }); noGrim(c, WK); segue(c); ataca(c, [X], ou(sim, pega(c, WK))); ok(!objN(c, 0, WK), 'Winota é Humana: não dispara'); igual(vida(c, 1), 36);
  const n = cena({ campo: [[0, X], [0, GB]], mao: [A] }); noGrim(n, HG); segue(n); ataca(n, [GB], ou(sim, pega(n, HG))); ok(!objN(n, 0, HG), 'sem Humano entre os seis: nada entra'); igual(vida(n, 1), 38);
});
prova('The Gitrog, Ravenous Ride', 'atropelar, ímpeto, selar 1; causa dano de combate a um jogador: pode sacrificar uma criatura que o selou neste turno; se sacrificar, compra X e põe até X terrenos da mão no campo virados (X = poder da sacrificada)', () => {
  const X = 'The Gitrog, Ravenous Ride'; const e = cena({ campo: [[0, X], [0, GB]], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [6, 5]); ok(kw(e, o, 'atropelar') && kw(e, o, 'pressa'), 'atropelar e ímpeto'); ativa(e, X); resolveTudo(e, loga(pega(e, GB))); ok(bears(e).virada, 'o Urso selou');
  ataca(e, [X], ou(sim, pega(e, GB), pega(e, 'Wastes'))); igual(vida(e, 1), 34); ok(!bears(e), 'o Urso foi sacrificado'); igual(terras(e).length, 2, 'comprei dois e pus os dois terrenos'); ok(terras(e).every((t: any) => t.virada), 'virados'); igual(mao(e), 1, 'sobra a âncora');
  const c = cena({ campo: [[0, X], [0, GB]], mao: [A] }); ataca(c, [X], ou(sim, pega(c, GB))); igual(vida(c, 1), 34); ok(bears(c), 'controle: sem selar não há o que sacrificar'); igual(mao(c), 1);
});
prova("Yuriko, the Tiger's Shadow", 'ninjutsu de comandante {U}{B} (da mão ou da zona de comando); um Ninja seu causa dano de combate a um jogador: revela o topo, põe na mão e cada oponente perde vida igual ao valor de mana', () => {
  const X = "Yuriko, the Tiger's Shadow"; const e = cena({ campo: [[0, X]], mao: [A] }); igual(pt(e, objN(e, 0, X)), [1, 3]); noGrim(e, HG); segue(e); ataca(e, [X]); igual(vida(e, 1), 35, '1 de dano e 4 do Gigante revelado'); ok(naZona(e, 0, 'mao').includes(HG), 'o Gigante veio para a mão');
  const c = cena({ cmd: [X], campo: [[0, GB], [0, HG], [0, 'Island'], [0, 'Swamp']], mao: [A] }); noGrim(c, CD); segue(c); ok(naZona(c, 0, 'comando').includes(X), 'na zona de comando'); ate(c, 'atacar'); atacaCom(c, bears(c)); fecha(c, 'atacar'); let onde = '';
  for (let g = 0; g < 20 && c.perg && !onde && c.turno.passo !== 'principal2'; g++) { const k = c.perg.tipo === 'acao' ? c.perg.ops.findIndex((q: any) => q.a === 'ativar' && c.objs[q.id].n === X) : -1; if (k >= 0) { onde = c.turno.passo; M.responder(c, k, (x: any) => !!x.perg); } else M.responder(c, c.perg.tipo === 'bloquear' ? c.perg.ops.findIndex((q: any) => q.a === 'pronto') : Math.max(0, c.perg.ops.findIndex((q: any) => q.a === 'passar')), (x: any) => !!x.perg); }
  igual(onde, 'bloqueadores', 'ninjutsu oferecido depois dos bloqueadores'); resolveTudo(c, loga(pega(c, GB))); const y = objN(c, 0, X); ok(y && y.virada, 'Yuriko entrou virada'); ok(naZona(c, 0, 'mao').includes(GB), 'o Urso voltou à mão'); andaAte(c, 'principal2', semBloqueio());
  igual(vida(c, 1), 33, '1 de dano e 6 do Dreadmaw revelado'); ok(naZona(c, 0, 'mao').includes(CD));
});
reprovada('Henzie "Toolbox" Torre', 'suas mágicas de criatura de valor de mana 4 ou mais têm blitz pelo custo de mana (ímpeto, compra ao morrer, sacrificada na próxima etapa final); blitz custa {1} a menos por vez que o comandante saiu da zona de comando', 'blitz não existe: com Henzie no campo, conjurar o Hill Giant (valor 4) não traz a pergunta opcao de blitz; o banco anota em falta que o motor não tem blitz (702.152)', () => {
  const X = 'Henzie "Toolbox" Torre'; const e = cena({ campo: [[0, X], ...terrenos(4)], mao: [[0, HG], A] }); igual(pt(e, objN(e, 0, X)), [3, 3]); let viu = false; M.avancar(e); conj(e, HG); resolveTudo(e, loga((p: any) => { if (p.tipo !== 'opcao') return -1; const k = p.ops.findIndex((o: any) => o.v?.blitz); if (k >= 0) viu = true; return k; }));
  ok(viu, 'blitz oferecido'); const g = objN(e, 0, HG); ok(kw(e, g, 'pressa'), 'ímpeto'); ataca(e, [HG]); igual(vida(e, 1), 37); const h = mao(e); passoFinal(e); ok(!objN(e, 0, HG), 'sacrificado na etapa final'); igual(mao(e), h + 1, 'comprou ao morrer');
});
prova('Jodah, the Unifier', 'suas criaturas lendárias têm +X/+X (X = suas criaturas lendárias); você conjura mágica lendária da mão: exila do topo até um card lendário não-terreno de valor menor, pode conjurá-lo de graça, o resto vai para o fundo', () => {
  const X = 'Jodah, the Unifier'; const e = cena({ campo: [[0, X]], mao: [A] }); igual(pt(e, objN(e, 0, X)), [6, 6], 'sozinho: +1/+1'); const d = cena({ campo: [[0, X], [0, SE], [0, GB]], mao: [A] }); igual([pt(d, objN(d, 0, X)), pt(d, objN(d, 0, SE)), pt(d, bears(d))], [[7, 7], [4, 4], [2, 2]], 'duas lendárias: +2/+2; o Urso não');
  const c = cena({ campo: [[0, X], ...terrenos(2, 0, 'Plains')], mao: [[0, SE], [0, CD]] }); noGrim(c, MA); noGrim(c, GB); segue(c); joga(c, SE); ok(objN(c, 0, MA), 'o Mox Amber (lendário, valor 0) saiu de graça'); ok(!bears(c) && naZona(c, 0, 'grimorio').includes(GB) && !exilio(c).includes(GB), 'o Urso (não-lendário) foi para o fundo'); ok(objN(c, 0, SE));
  const n = cena({ campo: [[0, X], ...terrenos(2, 0, 'Forest')], mao: [[0, GB], [0, CD]] }); noGrim(n, MA); segue(n); joga(n, GB); ok(!objN(n, 0, MA), 'mágica não-lendária: nada');
});
prova('Yidris, Maelstrom Wielder', 'atropelar; causa dano de combate a um jogador: as mágicas que você conjurar da mão neste turno ganham cascata', () => {
  const X = 'Yidris, Maelstrom Wielder'; const e = cena({ campo: [[0, X], ...terrenos(2, 0, 'Forest')], mao: [[0, GB], [0, CD]] }); const o = objN(e, 0, X); igual(pt(e, o), [5, 4]); ok(kw(e, o, 'atropelar'), 'atropelar'); noGrim(e, OR); segue(e); ataca(e, [X]); igual(vida(e, 1), 35);
  joga(e, GB); ok(bears(e), 'o Urso'); ok(objN(e, 0, OR), 'cascata: o Ornithopter (valor 0) saiu do grimório de graça');
  const c = cena({ campo: [[0, X], ...terrenos(2, 0, 'Forest')], mao: [[0, GB], [0, CD]] }); noGrim(c, OR); segue(c); joga(c, GB); ok(bears(c) && !objN(c, 0, OR), 'controle: sem o dano de combate não há cascata');
});
prova('Zhulodok, Void Gorger', 'mágicas incolores de valor de mana 7 ou mais que você conjura da mão têm cascata, cascata', () => {
  const X = 'Zhulodok, Void Gorger'; const e = cena({ campo: [[0, X], ...terrenos(7, 0, 'Wastes')], mao: [[0, PA], [0, CD]] }); igual(pt(e, objN(e, 0, X)), [7, 4]); noGrim(e, SR); noGrim(e, OR); segue(e); joga(e, PA); ok(objN(e, 0, PA), 'o Anjo'); ok(objN(e, 0, OR) && objN(e, 0, SR), 'duas cascatas: Ornithopter e Sol Ring');
  const c = cena({ campo: terrenos(7, 0, 'Wastes'), mao: [[0, PA], [0, CD]] }); noGrim(c, SR); noGrim(c, OR); segue(c); joga(c, PA); ok(objN(c, 0, PA) && !objN(c, 0, OR) && !objN(c, 0, SR), 'controle: sem Zhulodok, sem cascata');
  const m = cena({ campo: [[0, X], ...terrenos(7, 0, 'Wastes')], mao: [[0, SR], [0, CD]] }); noGrim(m, OR); segue(m); joga(m, SR); ok(objN(m, 0, SR) && !objN(m, 0, OR), 'valor 1: sem cascata');
});
prova('Chatterfang, Squirrel General', 'travessia de floresta; se uma ou mais fichas seriam criadas sob seu controle, cria também a mesma quantidade de Esquilos 1/1 verdes; {B}, sacrificar X Esquilos: a criatura alvo recebe +X/−X até o fim do turno', () => {
  const X = 'Chatterfang, Squirrel General'; const e = cena({ campo: [[0, X], ...terrenos(2), [0, 'Swamp'], [1, GB]], mao: [[0, DF], A] }); igual(pt(e, objN(e, 0, X)), [3, 3]); joga(e, DF); const f = fichas(e); igual(f.length, 4, 'dois Goblins e dois Esquilos'); const q = f.filter((x: any) => sub(e, x).includes('Squirrel'));
  igual(q.length, 2); igual(pt(e, q[0]), [1, 1]); igual(cores(e, q[0]), ['G']); ativa(e, X); resolveTudo(e, loga(ou(xIgual(2), alvoN(e, GB, 1), (p: any) => ['acao', 'alvo', 'x'].includes(p.tipo) ? -1 : (p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.ficha && sub(e, e.objs[i]).includes('Squirrel'))) >= 0 ? p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.ficha && sub(e, e.objs[i]).includes('Squirrel'))) : p.ops.findIndex((o: any) => o.a === 'pronto')))));
  ok(!bears(e, 1), 'X = 2: o Urso dele (+2/−2) morreu'); igual(fichas(e).filter((x: any) => sub(e, x).includes('Squirrel')).length, 0, 'os dois Esquilos sacrificados'); ok(objN(e, 0, X), 'Chatterfang fica');
  const t = cena({ campo: [[0, X], [1, GB], [1, 'Forest']], mao: [A] }); igual(bloqueadores(t, [X]), [], 'ele tem Floresta: não bloqueia'); const c = cena({ campo: [[0, X], [1, GB], [1, 'Mountain']], mao: [A] }); ok(bloqueadores(c, [X]).includes(GB), 'controle: sem Floresta o Urso pode bloquear');
});
prova('Sephiroth, Fabled SOLDIER', 'entra ou ataca: pode sacrificar outra criatura; se sacrificar, compra; outra criatura morre: o oponente alvo perde 1 e você ganha 1; na quarta resolução do turno transforma (5/5 com voar; emblema com o mesmo gatilho; ao atacar pode sacrificar quantas quiser e compra tantas)', () => {
  const X = 'Sephiroth, Fabled SOLDIER'; const e = cena({ campo: [...terrenos(3, 0, 'Swamp'), [0, GB]], mao: [[0, X], [0, CD]] }); joga(e, X, ou(sim, pega(e, GB), alvoJ(1))); igual(pt(e, objN(e, 0, X)), [3, 3]); ok(!bears(e), 'sacrifiquei o Urso'); igual(mao(e), 2, 'comprei'); igual([vida(e, 1), vida(e, 0)], [39, 41], 'o Urso morreu: 1 e 1');
  const t = cena({ campo: [[0, X], [0, OR], [0, OR], ...terrenos(5), ...Array(5).fill([1, GB])], mao: Array(5).fill([0, LB]) }); const o = objN(t, 0, X); const f = ou(alvoN(t, GB, 1), alvoJ(1)); for (let i = 0; i < 3; i++) joga(t, LB, f); igual(pt(t, o), [3, 3], 'três mortes: ainda não'); igual([vida(t, 1), vida(t, 0)], [37, 43]);
  joga(t, LB, f); igual(pt(t, o), [5, 5], 'quarta: transformou'); ok(kw(t, o, 'voar'), 'voar'); igual([vida(t, 1), vida(t, 0)], [36, 44]); joga(t, LB, f); igual([vida(t, 1), vida(t, 0)], [35, 45], 'quinta morte: só o emblema');
  ataca(t, [X], ou(alvoJ(1), escolhe(t, OR))); igual(quantos(t, 0, OR), 0, 'sacrifiquei os dois Ornithopters'); igual(mao(t), 2, 'comprei dois'); igual([vida(t, 1), vida(t, 0)], [28, 47], 'emblema duas vezes e 5 de dano');
});
prova('Ojer Axonil, Deepest Might', 'atropelar; fonte vermelha sua que causaria a um oponente dano fora de combate menor que o poder dele causa dano igual ao poder; morre: volta virado e transformado (Temple of Power: {T}: {R}; {2}{R}, {T}, como feitiço e só se fontes vermelhas suas causaram 4 ou mais de dano fora de combate no turno: transforma)', () => {
  const X = 'Ojer Axonil, Deepest Might'; const e = cena({ campo: [[0, X], [0, GB], ...terrenos(8), [1, HG]], mao: [[0, SK], [0, SK], [0, SK], [0, LB], [0, LB], [0, LB], [0, CD]] }); const o = objN(e, 0, X); igual(pt(e, o), [4, 4]); ok(kw(e, o, 'atropelar'), 'atropelar');
  joga(e, SK, alvoJ(1)); igual(vida(e, 1), 36, 'o Choque causa 4'); joga(e, SK, alvoN(e, HG, 1)); igual(objN(e, 1, HG).dano, 2, 'em criatura continua 2'); joga(e, LB, alvoN(e, X, 0)); joga(e, LB, alvoN(e, X, 0));
  const t: any = e.campo.map((i: number) => e.objs[i]).find((x: any) => x.n === X); ok(t && M.temTipo(e, t, 'Land') && !M.temTipo(e, t, 'Creature') && t.virada, 'morreu e voltou como terreno virado'); meuProx(e, 'principal1'); ok(tem(pacotes(e, t), 'R'), '{T}: {R}');
  ok(!temAtivar(e, X), 'sem dano no turno não transforma'); joga(e, SK, alvoJ(1)); igual(vida(e, 1), 34, 'sem o deus o Choque causa 2'); ok(!temAtivar(e, X), '2 de dano: ainda não'); joga(e, LB, alvoJ(1)); igual(vida(e, 1), 31); ok(temAtivar(e, X), '5 de dano vermelho fora de combate: pode');
  ativa(e, X); resolveTudo(e); ok(M.temTipo(e, t, 'Creature') && !M.temTipo(e, t, 'Land'), 'voltou a ser o deus'); igual(pt(e, t), [4, 4]);
  const c = cena({ campo: [[0, X, { virada: true }], [0, GB]], mao: [A] }); ataca(c, [GB]); igual(vida(c, 1), 38, 'dano de combate não muda');
});
prova('Hearthhull, the Worldseed', 'estação; com 2+ cargas: {1}, {T}, sacrificar um terreno: compra dois e pode jogar um terreno a mais; com 8+: criatura artefato 6/7 com voar, vigilância e ímpeto; você sacrifica um terreno: cada oponente perde 2', () => {
  const X = 'Hearthhull, the Worldseed'; const e = cena({ campo: [[0, X], [0, HG], [0, CD], ...terrenos(2), [0, 'Forest']], mao: [[0, 'Forest'], [0, 'Forest'], [0, 'Forest'], A] }); const o = objN(e, 0, X); jogaTerreno(e, 'Forest'); ok(M.temTipo(e, o, 'Artifact') && !M.temTipo(e, o, 'Creature'), 'sem cargas não é criatura');
  let as = ativasDe(e, X); igual(as.length, 1, 'só estacionar'); const kEst = as[0].k; ativaK(e, X, kEst); resolveTudo(e, loga(pega(e, HG))); igual(marc(o, 'charge'), 3, 'o Gigante (poder 3) estacionou'); ok(objN(e, 0, HG).virada, 'virou'); ok(!M.temTipo(e, o, 'Creature'), 'três cargas: ainda não');
  as = ativasDe(e, X); igual(as.length, 2, 'com 2+ a segunda habilidade aparece'); ok(!temOp(e, 'terreno', 'Forest'), 'já joguei o terreno do turno'); const h = mao(e); const t0 = terras(e).length; ativaK(e, X, as.find((a: any) => a.k !== kEst).k); resolveTudo(e, loga(pega(e, 'Mountain')));
  igual(mao(e), h + 2, 'comprei dois'); igual(terras(e).length, t0 - 1, 'sacrifiquei um terreno'); igual(vida(e, 1), 38, 'terreno sacrificado: ele perde 2'); ok(o.virada, 'virou'); ok(temOp(e, 'terreno', 'Forest'), 'posso jogar um terreno a mais'); jogaTerreno(e, 'Forest'); ok(!temOp(e, 'terreno', 'Forest'), 'só um a mais');
  ativaK(e, X, kEst); resolveTudo(e, loga(pega(e, CD))); igual(marc(o, 'charge'), 9); ok(M.temTipo(e, o, 'Creature') && M.temTipo(e, o, 'Artifact'), 'com 8+ é criatura artefato'); igual(pt(e, o), [6, 7]); ok(['voar', 'vigilancia', 'pressa'].every(k => kw(e, o, k)), 'voar, vigilância e ímpeto');
});
