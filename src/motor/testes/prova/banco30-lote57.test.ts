// src/motor/testes/prova/banco30-lote57.test.ts — T69 lote 57: banco de 30, as últimas que tinham ficado de fora: duas faces (Brightclimb Pathway,
// Sink into Stupor, Birgi, Legion's Landing, Poppet Stitcher, Etali Primal Conqueror, Welcome to..., Kuja, Ajani Nacatl Pariah, Thousand Moons Smithy,
// Bruna/Gisela), aventura (Promise of Aclazotz, Monster Manual), d20 (os três Ancient), esconderijo (Windbrisk Heights, Mosswort Bridge, Cemetery
// Tampering), comandantes (Kotis, Hei Bai, Yenna, Tezzeret, Inalla, Valgavoth, Hellkite Courser, Folk Hero) e soltas.
// O esperado vem do texto Oracle (cards-db.js; resistência conferida no Scryfall), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1. Apoio: Grizzly Bears (2/2), Hill Giant (3/3), Vampire Nighthawk, Kiora's Follower.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, tipos } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG57;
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

prova('Brightclimb Pathway', '{T}: {W}; face de trás (Grimclimb Pathway): {T}: {B}', () => {
  const X = 'Brightclimb Pathway'; const e = cena({ mao: [[0, X], A] }); const o = terrenoFace(e, X, undefined); ok(M.temTipo(e, o, 'Land') && !o.virada, 'terreno, entra desvirado'); let ps = pacotes(e, o); ok(tem(ps, 'W') && !tem(ps, 'B'), 'frente: só {W}: ' + JSON.stringify(ps));
  const s = cena({ mao: [[0, X], A] }); const t = terrenoFace(s, X, 0); ok(M.temTipo(s, t, 'Land') && !t.virada, 'trás: terreno desvirado'); ps = pacotes(s, t); ok(tem(ps, 'B') && !tem(ps, 'W'), 'trás: só {B}: ' + JSON.stringify(ps));
});
prova('Sink into Stupor', 'devolve à mão do dono a mágica ou permanente não-terreno alvo de um oponente; trás (Soporific Springs): pague 3 de vida ou entra virado; {T}: {U}', () => {
  const X = 'Sink into Stupor'; const e = cena({ campo: [...terrenos(3, 0, 'Island'), [0, GB], [1, HG], [1, 'Forest']], mao: [[0, X], A] });
  joga(e, X, (p: any) => { if (p.tipo === 'alvo') igual(p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n), [HG], 'só permanente não-terreno do oponente'); return alvoN(e, HG, 1)(p); });
  ok(naZona(e, 1, 'mao').includes(HG) && !objN(e, 1, HG), 'o Gigante voltou à mão dele'); ok(cemit(e).includes(X), 'mágica instantânea vai ao cemitério');
  const m = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, X]] }); oponenteConjura(m, CS, 3); conj(m, X); resolveTudo(m, loga(umAlvo)); ok(naZona(m, 1, 'mao').includes(CS) && !objN(m, 1, CS) && !cemit(m, 1).includes(CS), 'a mágica dele voltou à mão');
  const p = cena({ mao: [[0, X], A] }); const o = terrenoFace(p, X, 0, (q: any) => q.tipo === 'acao' ? -1 : q.ops.findIndex((x: any) => /pagar|sim/.test(x.a))); igual([o.virada, vida(p, 0)], [false, 37], 'pagou 3: desvirado'); ok(tem(pacotes(p, o), 'U'), '{U}');
  const n = cena({ mao: [[0, X], A] }); const t = terrenoFace(n, X, 0, (q: any) => q.tipo === 'acao' ? -1 : q.ops.findIndex((x: any) => !/pagar|sim/.test(x.a))); igual([t.virada, vida(n, 0)], [true, 40], 'não pagou: virado');
});
prova('Birgi, God of Storytelling', 'você conjura uma mágica: {R} que não some entre etapas até o fim do turno; suas criaturas vangloriam-se duas vezes por turno; trás (Harnfel): descartar um card: exila os dois do topo e pode jogá-los neste turno', () => {
  const X = 'Birgi, God of Storytelling', AB = 'Axgard Braggart'; const R = (e: any) => e.jogs[0].reserva.R || 0;
  const e = cena({ campo: [[0, X, { virada: true }]], mao: [[0, OR], A] }); igual(pt(e, objN(e, 0, X)), [3, 3]); joga(e, OR); igual(R(e), 1, 'conjurei: {R}'); andaAte(e, 'final', semBloqueio()); igual(R(e), 1, 'a mana fica entre as etapas'); andaAte(e, 'manutencao'); igual(R(e), 0, 'acaba com o turno');
  const b = cena({ campo: [[0, X, { virada: true }], [0, AB], ...terrenos(6, 0, 'Plains')], mao: [A] }); ataca(b, [AB]); ativa(b, AB); resolveTudo(b); ativa(b, AB); resolveTudo(b); igual(mais1(objN(b, 0, AB)), 2, 'vangloriou-se duas vezes'); (b as any).perg = null; ok(!temAtivar(b, AB), 'a terceira não');
  const c = cena({ campo: [[0, AB], ...terrenos(6, 0, 'Plains')], mao: [A] }); ataca(c, [AB]); ativa(c, AB); resolveTudo(c); (c as any).perg = null; ok(!temAtivar(c, AB), 'controle: sem Birgi só uma vez');
  const h = cena({ campo: terrenos(9), mao: [[0, X], [0, CD]] }); noGrim(h, 'Mountain'); noGrim(h, HG); segue(h); jogaFace(h, X, 0); const o = objN(h, 0, X); ok(o && M.temTipo(h, o, 'Artifact') && !M.temTipo(h, o, 'Creature'), 'Harnfel é artefato');
  ativa(h, X); resolveTudo(h, loga(escolhe(h, CD))); ok(cemit(h).includes(CD), 'descartou'); igual(exilio(h).slice().sort(), [HG, 'Mountain'], 'os dois do topo no exílio'); conjDe(h, HG, 'exilio'); ok(objN(h, 0, HG), 'conjurei a exilada');
  h.turno.feito = false; (h as any).perg = null; M.avancar(h); ok(h.perg.ops.some((q: any) => q.a === 'terreno' && h.objs[q.id].zona === 'exilio'), 'o terreno exilado também pode ser jogado');
});
prova('Promise of Aclazotz', 'sua etapa final: pode sacrificar uma criatura não-Demônio; se sacrificar, povoar; aventura (Foul Rebirth): sacrifique uma não-Demônio; se sacrificar, cria um Demônio Vampiro 4/3 branco e preto com voar', () => {
  const X = 'Promise of Aclazotz'; const e = cena({ campo: [...terrenos(5, 0, 'Swamp'), [0, GB, { virada: true }], [0, HG, { virada: true }]], mao: [[0, X], A] });
  jogaFace(e, X, 0, ou(paga, escolhe(e, GB))); ok(cemit(e).includes(GB), 'sacrificou o Urso'); let f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [4, 3]); ok(kw(e, f[0], 'voar'), 'voar'); igual(cores(e, f[0]), ['B', 'W']); ok(['Vampire', 'Demon'].every(t => sub(e, f[0]).includes(t)), 'Demônio Vampiro');
  ok(exilio(e).includes(X), 'em aventura: no exílio'); conjDe(e, X, 'exilio'); ok(objN(e, 0, X), 'o encantamento saiu do exílio'); f[0].virada = true;
  passoFinal(e, ou(sim, paga, escolhe(e, HG))); ok(cemit(e).includes(HG), 'sacrificou o Gigante'); f = fichas(e); igual(f.length, 2, 'povoar: copiou o Demônio'); igual(pt(e, f[1]), [4, 3]);
  f.forEach((o: any) => { o.virada = true; }); meuProximo(e, 'principal1'); fichas(e).forEach((o: any) => { o.virada = true; }); passoFinal(e, ou(sim, paga)); igual(fichas(e).length, 2, 'só Demônios: nada a sacrificar, não povoa');
  const c = cena({ campo: terrenos(5, 0, 'Swamp'), mao: [[0, X], A] }); if (c.perg || (M.avancar(c), c.perg)) { if (c.perg.ops.some((o: any) => o.a === 'conjurar' && c.objs[o.id].n === X && o.face === 0)) jogaFace(c, X, 0); } igual(fichas(c).length, 0, 'controle: sem sacrificar não há ficha');
});
prova('Monster Manual', '{1}{G}, {T}: pode pôr um card de criatura da mão no campo; aventura (Zoological Study): triture cinco e devolva à mão um card de criatura triturado assim', () => {
  const X = 'Monster Manual'; const e = cena({ campo: terrenos(9, 0, 'Forest'), mao: [[0, X], [0, CD]] }); noCemit(e, HG); noGrim(e, GB); segue(e);
  jogaFace(e, X, 0, (p: any) => { if (p.tipo !== 'acao') ok(!p.ops.some((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === HG)), 'o Gigante que já estava no cemitério não é opção'); return escolhe(e, GB)(p); });
  igual(cemit(e).length, 5, 'triturou cinco (quatro ficam + o Gigante antigo)'); ok(naZona(e, 0, 'mao').includes(GB), 'o Urso triturado veio à mão'); ok(cemit(e).includes(HG), 'o Gigante ficou'); ok(exilio(e).includes(X), 'em aventura: no exílio');
  conjDe(e, X, 'exilio'); ok(objN(e, 0, X), 'o artefato saiu do exílio'); ativa(e, X); resolveTudo(e, loga(ou(sim, escolhe(e, CD)))); ok(objN(e, 0, CD), 'o Dreadmaw entrou da mão');
});
prova('Resurgent Belief', 'suspender 2 {1}{W} (não tem custo de mana); devolve ao campo todos os cards de encantamento do seu cemitério', () => {
  const X = 'Resurgent Belief'; const e = cena({ campo: terrenos(2, 0, 'Plains'), mao: [[0, X], A] }); noCemit(e, GP); noCemit(e, AC); noCemit(e, GB); segue(e); ok(!podeConjurar(e, X), 'sem custo de mana: não se conjura da mão');
  respE(e, (o: any) => o.a === 'suspender' && e.objs[o.id].n === X); resolveTudo(e); const x = () => e.jogs[0].zonas.exilio.map((i: number) => e.objs[i]).find((o: any) => o.n === X); ok(x(), 'exilada'); igual(tempo(x()), 2, 'dois marcadores de tempo'); igual(terras(e).filter((t: any) => !t.virada).length, 0, 'paguei {1}{W}');
  meuProximo(e, 'principal1', sim); igual(tempo(x()), 1, 'manutenção: tira um'); ok(!objN(e, 0, GP), 'ainda não'); meuProximo(e, 'principal1', sim); resolveTudo(e, loga(sim));
  ok(objN(e, 0, GP) && objN(e, 0, AC), 'os dois encantamentos voltaram'); ok(cemit(e).includes(GB) && !bears(e), 'o Urso fica no cemitério'); ok(cemit(e).includes(X), 'resolvida: cemitério');
});
reprovada("Mizzix's Mastery", 'exila o card de mágica instantânea ou feitiço alvo do seu cemitério, copia e pode conjurar a cópia de graça; exila-se; sobrecarga {5}{R}{R}{R}: cada um', 'com sobrecarga a Mastery se exila mas não exila nem copia nenhum card do cemitério (Lightning Bolt e Divination ficam lá, nada é conjurado); pelo custo normal, com um alvo, sai certo', () => {
  const X = "Mizzix's Mastery"; const e = cena({ campo: terrenos(4), mao: [[0, X], A] }); noCemit(e, LB); noCemit(e, GB); segue(e);
  joga(e, X, (p: any) => { if (p.tipo === 'alvo' && p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === LB)) ok(!p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === GB), 'criatura não é alvo'); return ou(alvoN(e, LB), alvoJ(1), sim)(p); });
  igual(vida(e, 1), 37, 'a cópia do Raio saiu de graça'); ok(exilio(e).includes(LB) && exilio(e).includes(X), 'o Raio e a Mastery exilados');
  const s = cena({ campo: terrenos(8), mao: [[0, X], A] }); noCemit(s, LB); noCemit(s, DV); noCemit(s, GB); segue(s); const m0 = mao(s); M.avancar(s); conj(s, X); resolveTudo(s, loga(ou((p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !!o.v?.sobrecarga) : -1, alvoJ(1), sim)));
  igual(vida(s, 1), 37, 'sobrecarga: o Raio'); igual(mao(s) - m0, 1, 'sobrecarga: Divination (−1 +2)'); ok([LB, DV, X].every(n => exilio(s).includes(n)), 'tudo exilado'); ok(cemit(s).includes(GB), 'o Urso fica');
});
prova('Flashback', 'o card de mágica instantânea ou feitiço alvo do seu cemitério ganha flashback até o fim do turno, com custo igual ao custo de mana', () => {
  const X = 'Flashback'; const e = cena({ campo: terrenos(2), mao: [[0, X], A] }); noCemit(e, LB); segue(e); ok(!temConjDe(e, LB, 'cemiterio'), 'antes: o Raio não sai do cemitério'); joga(e, X, alvoN(e, LB));
  ok(temConjDe(e, LB, 'cemiterio'), 'ganhou flashback'); conjDe(e, LB, 'cemiterio', alvoJ(1)); igual(vida(e, 1), 37); ok(exilio(e).includes(LB), 'exilado depois do flashback'); igual(terras(e).filter((t: any) => !t.virada).length, 0, 'paguei {R} pelo flashback');
  const d = cena({ campo: terrenos(2), mao: [[0, X], A] }); noCemit(d, LB); segue(d); joga(d, X, alvoN(d, LB)); meuProximo(d, 'principal1'); ok(!temConjDe(d, LB, 'cemiterio'), 'só até o fim do turno');
});
prova('The Battle of Bywater', 'destrói todas as criaturas com poder 3 ou mais; depois cria uma Comida para cada criatura sua', () => {
  const X = 'The Battle of Bywater'; const e = cena({ campo: [...terrenos(3, 0, 'Plains'), [0, GB], [0, OR], [0, HG], [1, CD], [1, GB]], mao: [[0, X], A] }); joga(e, X);
  igual(criaturas(e, 0), [GB, OR], 'o meu Gigante morreu'); igual(criaturas(e, 1), [GB], 'o Dreadmaw dele morreu'); const f = fichas(e); igual(f.length, 2, 'uma Comida por criatura minha que sobrou'); ok(f.every((o: any) => o.n === 'Food' && M.temTipo(e, o, 'Artifact')), 'Comida é artefato');
});
prova('Nissa, Resurgent Animist', 'aterragem: uma mana de qualquer cor; na segunda resolução do turno revela até achar um Elfo ou Elemental, que vai para a mão; o resto no fundo', () => {
  const X = 'Nissa, Resurgent Animist'; const e = cena({ campo: [[0, X]], mao: [A] }); igual(pt(e, objN(e, 0, X)), [3, 3]); noGrim(e, LE); noGrim(e, GB); segue(e); const m0 = mao(e);
  entra(e, 0, 'Forest'); igual(soma(e), 1, 'primeira: uma mana'); igual(mao(e), m0, 'primeira: não revela'); entra(e, 0, 'Forest'); igual(soma(e), 2, 'segunda: mais uma mana'); ok(naZona(e, 0, 'mao').includes(LE), 'o Elfo veio à mão');
  ok(!naZona(e, 0, 'mao').includes(GB) && naZona(e, 0, 'grimorio').includes(GB), 'o Urso revelado voltou ao grimório'); noGrim(e, 'Elvish Mystic'); segue(e); entra(e, 0, 'Forest'); igual(soma(e), 3, 'terceira: só a mana'); ok(!naZona(e, 0, 'mao').includes('Elvish Mystic'), 'terceira: não revela');
});
prova('Wrenn and Seven', '+1: revela os quatro do topo, terrenos para a mão e o resto ao cemitério; 0: põe terrenos da mão no campo virados; −3: Ent verde com alcance, P/R = seus terrenos; −8: devolve os cards de permanente do cemitério à mão e emblema sem limite de mão', () => {
  const X = 'Wrenn and Seven'; const mk = (mao: any[] = [], n = 5) => { const e = cena({ campo: terrenos(n, 0, 'Forest'), mao: [[0, X], ...mao] }); return e; };
  const e = mk(); for (const n of [GB, 'Forest', HG, 'Mountain']) noGrim(e, n); segue(e); joga(e, X); const o = objN(e, 0, X); igual(leal(o), 5, 'lealdade 5'); ativa(e, X, 0); resolveTudo(e); igual(leal(o), 6, '+1');
  ok(['Forest', 'Mountain'].every(n => naZona(e, 0, 'mao').includes(n)), 'os terrenos vieram à mão'); ok([GB, HG].every(n => cemit(e).includes(n)), 'o resto foi ao cemitério');
  const z = mk([[0, 'Plains'], [0, 'Mountain'], [0, CD]]); joga(z, X); ativa(z, X, 1); resolveTudo(z, loga(escolhe(z, 'Plains', 'Mountain'))); const p = objN(z, 0, 'Plains'), m = objN(z, 0, 'Mountain'); ok(p && m && p.virada && m.virada, 'os dois terrenos entraram virados'); igual(naZona(z, 0, 'mao'), [CD], 'só terreno');
  const t = mk([[0, 'Forest']]); joga(t, X); ativa(t, X, 2); resolveTudo(t); igual(leal(objN(t, 0, X)), 2, '−3'); const f = fichas(t); igual(f.length, 1); igual(pt(t, f[0]), [5, 5], 'cinco terrenos'); ok(kw(t, f[0], 'alcance'), 'alcance'); igual(cores(t, f[0]), ['G']); ok(sub(t, f[0]).includes('Treefolk'), 'Ent');
  jogaTerreno(t, 'Forest'); igual(pt(t, f[0]), [6, 6], 'mais um terreno');
  const u = mk([[0, CD], [0, CD], [0, CD], [0, CD], [0, CD], [0, CD], [0, CD], [0, CD]]); noCemit(u, GB); noCemit(u, 'Forest'); noCemit(u, LB); segue(u); joga(u, X); poeLeal(objN(u, 0, X), 8); (u as any).perg = null; ativa(u, X, 3); resolveTudo(u);
  ok([GB, 'Forest'].every(n => naZona(u, 0, 'mao').includes(n)), 'os cards de permanente voltaram'); ok(cemit(u).includes(LB), 'o Raio fica'); ok(naZona(u, 0, 'mao').includes(X), 'a própria Wrenn, que foi ao cemitério com lealdade zero antes de a habilidade resolver, também volta'); igual(mao(u), 11); andaAte(u, 'manutencao'); igual(u.turno.ativo, 1); igual(mao(u), 11, 'sem limite de mão: não descartei');
});
prova('Firebender Ascension', 'entra: cria um Soldado 2/2 vermelho com dobra de fogo 1; criatura sua atacando faz disparar uma habilidade dela: um marcador de missão; com quatro ou mais pode copiar a habilidade', () => {
  const X = 'Firebender Ascension', HW = 'Hanweir Garrison'; const e = cena({ campo: terrenos(2), mao: [[0, X], A] }); joga(e, X); const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [2, 2]); igual(cores(e, f[0]), ['R']); ok(sub(e, f[0]).includes('Soldier'), 'Soldado');
  f[0].doente = false; atacaTodos(e, [f[0]]); igual(vida(e, 1), 38); igual(marc(objN(e, 0, X), 'quest'), 1, 'a dobra de fogo disparou atacando: um marcador');
  const q = cena({ campo: [[0, X], [0, HW]], mao: [A] }); (objN(q, 0, X).marc as any).quest = 3; ataca(q, [HW], sim); igual(marc(objN(q, 0, X), 'quest'), 4); igual(fichas(q).length, 4, 'quatro marcadores: copiou a habilidade (quatro Humanos)');
  const c = cena({ campo: [[0, X], [0, HW]], mao: [A] }); (objN(c, 0, X).marc as any).quest = 2; ataca(c, [HW], sim); igual(marc(objN(c, 0, X), 'quest'), 3); igual(fichas(c).length, 2, 'controle: com três não copia');
});
prova('Bruna, the Fading Light', 'voar, vigilância; quando você a conjura, pode devolver ao campo o card de criatura Anjo ou Humano alvo do seu cemitério', () => {
  const X = 'Bruna, the Fading Light', SA = 'Serra Angel'; const e = cena({ campo: terrenos(7, 0, 'Plains'), mao: [[0, X], A] }); noCemit(e, SA); noCemit(e, PP); noCemit(e, HG); segue(e);
  joga(e, X, (p: any) => { if (p.tipo === 'alvo') igual(p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n).sort(), [PP, SA], 'só Anjo ou Humano'); return ou(sim, alvoN(e, SA))(p); });
  const o = objN(e, 0, X); igual(pt(e, o), [5, 7]); ok(kw(e, o, 'voar') && kw(e, o, 'vigilancia'), 'voar e vigilância'); ok(objN(e, 0, SA), 'o Anjo voltou ao campo'); ok(cemit(e).includes(PP) && cemit(e).includes(HG), 'os outros ficam');
});
prova('Gisela, the Broken Blade', 'voar, iniciativa, vínculo com a vida; sua etapa final com Bruna: funde em Brisela 9/10 (voar, iniciativa, vigilância, vínculo; oponentes não conjuram mágicas de valor 3 ou menos)', () => {
  const X = 'Gisela, the Broken Blade', BR = 'Bruna, the Fading Light'; const e = cena({ campo: [[0, X, { virada: true }], [0, BR, { virada: true }], ...terrenos(5, 1, 'Forest')], mao: [[0, CD]] }); const g = objN(e, 0, X); igual(pt(e, g), [4, 3]); ok(['voar', 'primeiroAtaque', 'vinculoVida'].every(k => kw(e, g, k)), 'voar, iniciativa, vínculo');
  e.por(1, GB, { zona: 'mao' }); e.por(1, KH, { zona: 'mao' }); passoFinal(e); const meus = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0); igual(meus.length, 1, 'as duas viraram uma só'); igual(pt(e, meus[0]), [9, 10]); ok(['voar', 'primeiroAtaque', 'vigilancia', 'vinculoVida'].every(k => kw(e, meus[0], k)), 'as quatro palavras-chave');
  let ops = naPrincipalDele(e); const pode = (s: any, os: any[], n: string) => os.some((o: any) => o.a === 'conjurar' && s.objs[o.id].n === n); ok(!pode(e, ops, GB), 'ele não conjura o Urso (valor 2)'); ok(pode(e, ops, KH), 'ele conjura a Hidra (valor 5)');
  const c = cena({ campo: [[0, X, { virada: true }], ...terrenos(5, 1, 'Forest')], mao: [[0, CD]] }); c.por(1, GB, { zona: 'mao' }); passoFinal(c); igual(pt(c, objN(c, 0, X)), [4, 3], 'controle: sem Bruna não funde'); ops = naPrincipalDele(c); ok(pode(c, ops, GB), 'controle: ele conjura o Urso');
});
prova('Folk Hero', 'criaturas comandante suas têm: você conjura mágica que divide tipo de criatura com esta: compre um card, só uma vez por turno', () => {
  const X = 'Folk Hero', BB = 'Boggart Brute', GD = 'Goblin Guide'; const mk = (mao: any[], cmd: boolean) => { const e = cena({ cmd: cmd ? [K] : [], campo: [[0, X], ...terrenos(6)], mao }); const k = e.por(0, K); k.cmd = cmd; (e as any).perg = null; return e; };
  const e = mk([[0, GD], [0, BB], [0, CD]], true); const m0 = mao(e); joga(e, GD); igual(mao(e) - m0, 0, 'Goblin conjurado: −1 +1 comprada'); joga(e, BB); igual(mao(e) - m0, -1, 'o segundo Goblin do turno não compra');
  const c = mk([[0, HG], [0, CD]], true); const c0 = mao(c); joga(c, HG); igual(mao(c) - c0, -1, 'controle: Gigante não divide tipo com o Krenko');
  const n = mk([[0, GD], [0, CD]], false); const n0 = mao(n); joga(n, GD); igual(mao(n) - n0, -1, 'controle: Krenko que não é comandante não ganha a habilidade');
});
prova('Poppet Stitcher', 'você conjura mágica instantânea ou feitiço: Zumbi 2/2 preto decaído; sua manutenção com três ou mais fichas de criatura: pode transformar; trás (Poppet Factory): suas fichas de criatura perdem as habilidades e são 3/3; sua manutenção: pode transformar', () => {
  const X = 'Poppet Stitcher'; const mk = (n: number) => { const e = cena({ campo: [[0, X, { virada: true }], ...terrenos(3)], mao: [...Array(n).fill([0, LB]), [0, CD]] }); for (let i = 0; i < n; i++) joga(e, LB, alvoJ(1)); return e; };
  const e = mk(3); const o = objN(e, 0, X); igual(pt(e, o), [2, 3]); const f = fichas(e); igual(f.length, 3, 'um Zumbi por mágica'); igual(pt(e, f[0]), [2, 2]); igual(cores(e, f[0]), ['B']); ok(sub(e, f[0]).includes('Zombie') && kw(e, f[0], 'decaida'), 'Zumbi decaído');
  f.forEach((z: any) => { z.virada = true; }); meuProximo(e, 'principal1', sim); ok(M.temTipo(e, o, 'Artifact') && !M.temTipo(e, o, 'Creature'), 'transformou em artefato'); igual(f.map((z: any) => pt(e, z)), [[3, 3], [3, 3], [3, 3]], 'fichas 3/3'); ok(!kw(e, f[0], 'decaida'), 'perderam as habilidades');
  f.forEach((z: any) => { z.virada = true; }); meuProximo(e, 'principal1', sim); ok(M.temTipo(e, o, 'Creature'), 'transformou de volta'); igual(pt(e, f[0]), [2, 2]); ok(kw(e, f[0], 'decaida'), 'decaído de novo');
  const c = mk(2); fichas(c).forEach((z: any) => { z.virada = true; }); meuProximo(c, 'principal1', sim); ok(M.temTipo(c, objN(c, 0, X), 'Creature'), 'controle: com duas fichas não transforma');
});
prova('Ancient Copper Dragon', 'voar; causa dano de combate a um jogador: role um d20 e crie essa quantidade de Tesouros', () => {
  const X = 'Ancient Copper Dragon'; for (const v of [1, 11, 20]) comDado(v, () => { const e = cena({ campo: [[0, X]], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [6, 5]); ok(kw(e, o, 'voar'), 'voar'); ataca(e, [X]); igual(vida(e, 1), 34); igual(tesouros(e).length, v, 'd20 deu ' + v); });
});
prova('Ancient Gold Dragon', 'voar; causa dano de combate a um jogador: role um d20 e crie essa quantidade de Dragões Fada 1/1 azuis com voar', () => {
  const X = 'Ancient Gold Dragon'; for (const v of [3, 14]) comDado(v, () => { const e = cena({ campo: [[0, X]], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [7, 10]); ok(kw(e, o, 'voar'), 'voar'); ataca(e, [X]); igual(vida(e, 1), 33); const f = fichas(e); igual(f.length, v, 'd20 deu ' + v);
    igual(pt(e, f[0]), [1, 1]); igual(cores(e, f[0]), ['U']); ok(kw(e, f[0], 'voar') && ['Faerie', 'Dragon'].every(t => sub(e, f[0]).includes(t)), 'Dragão Fada com voar'); });
});
prova('Ancient Silver Dragon', 'voar; causa dano de combate a um jogador: role um d20 e compre essa quantidade; você não tem limite de mão pelo resto do jogo', () => {
  const X = 'Ancient Silver Dragon'; comDado(12, () => { const e = cena({ campo: [[0, X]], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [8, 8]); ok(kw(e, o, 'voar'), 'voar'); const m0 = mao(e); ataca(e, [X]); igual(vida(e, 1), 32); igual(mao(e) - m0, 12, 'd20 deu 12');
    andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); igual(mao(e) - m0, 12, 'sem limite de mão: não descartei'); });
  const c = cena({ mao: Array(10).fill([0, CD]) }); andaAte(c, 'manutencao'); igual(c.turno.ativo, 1); igual(mao(c), 7, 'controle: sem o Dragão descarta até sete');
});
prova('Hellkite Courser', 'voar; entra: pode pôr no campo um comandante seu da zona de comando; ele ganha ímpeto e volta à zona de comando no início da próxima etapa final', () => {
  const X = 'Hellkite Courser'; const e = cena({ cmd: [K], campo: terrenos(6), mao: [[0, X], A] }); ok(naZona(e, 0, 'comando' as any).includes(K), 'Krenko na zona de comando'); joga(e, X, ou(sim, escolhe(e, K))); const o = objN(e, 0, X); igual(pt(e, o), [6, 5]); ok(kw(e, o, 'voar'), 'voar');
  const k = objN(e, 0, K); ok(k, 'o comandante entrou'); ok(kw(e, k, 'pressa'), 'ímpeto'); ataca(e, [K]); igual(vida(e, 1), 37, 'atacou no mesmo turno'); passoFinal(e); ok(!objN(e, 0, K) && naZona(e, 0, 'comando' as any).includes(K), 'voltou à zona de comando');
});
const esconde = (X: string, basico: string, campo: any[]) => { const e = cena({ campo: [[0, basico], ...campo], mao: [[0, X]] }); for (const c of ['Wastes', HG, 'Wastes', 'Wastes']) noGrim(e, c); e.turno.feito = false; segue(e); jogaTerreno(e, X, ou(sim, pega(e, HG))); const o = objN(e, 0, X); ok(o.virada, 'entra virado'); ok(exilio(e).includes(HG), 'esconderijo 4: o Gigante exilado'); o.virada = false; return e; };
const revela = (e: any, X: string) => { (e as any).perg = null; ativa(e, X, 0); resolveTudo(e, loga(ou(sim, pega(e, HG)))); if (!e.perg && !e.fim) { M.avancar(e); resolveTudo(e, loga(ou(sim, pega(e, HG)))); } };
prova('Windbrisk Heights', 'esconderijo 4; entra virado; {T}: {W}; {W}, {T}: pode jogar o card exilado de graça se você atacou com três ou mais criaturas no turno', () => {
  const X = 'Windbrisk Heights'; const e = esconde(X, 'Plains', [[0, GB], [0, GB], [0, GB]]); ok(tem(pacotes(e, objN(e, 0, X)), 'W'), '{W}'); atacaTodos(e, todos(e, 0, GB)); igual(vida(e, 1), 34); revela(e, X); ok(objN(e, 0, HG), 'ataquei com três: o Gigante saiu de graça');
  const c = esconde(X, 'Plains', [[0, GB], [0, GB], [0, GB, { virada: true }]]); atacaTodos(c, todos(c, 0, GB).filter((o: any) => !o.virada)); igual(vida(c, 1), 36); revela(c, X); ok(!objN(c, 0, HG) && exilio(c).includes(HG), 'controle: com dois atacantes não joga');
});
prova('Mosswort Bridge', 'esconderijo 4; entra virado; {T}: {G}; {G}, {T}: pode jogar o card exilado de graça se suas criaturas somam poder 10 ou mais', () => {
  const X = 'Mosswort Bridge'; const e = esconde(X, 'Forest', [[0, CD], [0, CD]]); ok(tem(pacotes(e, objN(e, 0, X)), 'G'), '{G}'); revela(e, X); ok(objN(e, 0, HG), 'poder 12: o Gigante saiu de graça');
  const c = esconde(X, 'Forest', [[0, CD], [0, HG]]); revela(c, X); ok(exilio(c).includes(HG), 'controle: poder 9 não joga');
});
prova("Legion's Landing", 'entra: Vampiro 1/1 branco com vínculo com a vida; você ataca com três ou mais criaturas: transforma; trás (Adanto): {T}: {W}; {2}{W}, {T}: cria um Vampiro 1/1 branco com vínculo', () => {
  const X = "Legion's Landing"; const vamp = (e: any, o: any) => { igual(pt(e, o), [1, 1]); igual(cores(e, o), ['W']); ok(sub(e, o).includes('Vampire') && kw(e, o, 'vinculoVida'), 'Vampiro com vínculo'); };
  const e = cena({ campo: [[0, 'Plains']], mao: [[0, X], A] }); joga(e, X); igual(fichas(e).length, 1); vamp(e, fichas(e)[0]);
  const t = cena({ campo: [[0, X], [0, GB], [0, GB], [0, GB], ...terrenos(3, 0, 'Plains')], mao: [A] }); const o = objN(t, 0, X); atacaTodos(t, todos(t, 0, GB)); ok(M.temTipo(t, o, 'Land') && !M.temTipo(t, o, 'Enchantment'), 'três atacantes: virou terreno'); ok(tem(pacotes(t, o), 'W'), '{W}');
  (t as any).perg = null; ativa(t, X); resolveTudo(t); igual(fichas(t).length, 1, '{2}{W}, {T}: um Vampiro'); vamp(t, fichas(t)[0]);
  const c = cena({ campo: [[0, X], [0, GB], [0, GB], [0, GB, { virada: true }]], mao: [A] }); atacaTodos(c, todos(c, 0, GB).filter((b: any) => !b.virada)); ok(M.temTipo(c, objN(c, 0, X), 'Enchantment'), 'controle: dois atacantes não transformam');
});
prova('Drana and Linvala', 'voar, vigilância; habilidades ativadas das criaturas dos oponentes não podem ser ativadas; ela tem todas essas habilidades e pode pagar com mana de qualquer cor', () => {
  const X = 'Drana and Linvala', SK = 'Scourge of Valkas'; const e = cena({ campo: [[0, X], [1, PP]], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [3, 4]); ok(kw(e, o, 'voar') && kw(e, o, 'vigilancia'), 'voar e vigilância');
  ativa(e, X); resolveTudo(e, loga(alvoJ(1))); igual(vida(e, 1), 39, 'ela usa a habilidade do Piromante dele'); const temPP = (s: any, os: any[]) => os.some((q: any) => q.a === 'ativar' && s.objs[q.id].n === PP); ok(!temPP(e, naPrincipalDele(e)), 'ele não ativa o Piromante');
  const c = cena({ campo: [[0, GB], [1, PP]], mao: [A] }); ok(temPP(c, naPrincipalDele(c)), 'controle: sem ela o Piromante ativa');
  const m = cena({ campo: [[0, X], [1, SK], [0, 'Plains']], mao: [A] }); ativa(m, X); resolveTudo(m); igual(M.poder(m, objN(m, 0, X)), 4, '{R}: +1/+0 do Dragão dele, pago com uma Planície');
});
prova('Valgavoth, Terror Eater', 'voar, vínculo com a vida; resguardo: sacrificar três permanentes não-terreno; card que você não controlava indo ao cemitério de um oponente é exilado; no seu turno pode jogar os exilados, pagando vida igual ao valor de mana', () => {
  const X = 'Valgavoth, Terror Eater'; const e = cena({ campo: [[0, X], [0, 'Mountain'], [1, HG]], mao: [[0, LB], A] }); const o = objN(e, 0, X); igual(pt(e, o), [9, 9]); ok(kw(e, o, 'voar') && kw(e, o, 'vinculoVida'), 'voar e vínculo');
  joga(e, LB, alvoN(e, HG, 1)); ok(exilio(e, 1).includes(HG) && !cemit(e, 1).includes(HG), 'o Gigante dele foi exilado em vez de ir ao cemitério'); ok(cemit(e).includes(LB), 'o meu Raio vai ao meu cemitério');
  ok(temConjDe(e, HG, 'exilio'), 'posso conjurar o exilado'); conjDe(e, HG, 'exilio'); ok(objN(e, 0, HG), 'o Gigante entrou do meu lado'); igual(vida(e, 0), 36, 'paguei 4 de vida, sem mana');
  const w = cena({ campo: [[0, X], [1, GB], [1, SR]], mao: [A] }); oponenteMira(w, 'Murder', 'Swamp', 3, ou(alvoN(w, X, 0), paga)); ok(objN(w, 0, X), 'resguardo: sem três permanentes não-terreno para sacrificar a mágica é anulada'); ok(!cemit(w, 1).includes('Murder') && exilio(w, 1).includes('Murder'), 'a mágica anulada dele é exilada');
  const v = cena({ campo: [[0, X], [1, GB], [1, SR], [1, HG]], mao: [A] }); oponenteMira(v, 'Murder', 'Swamp', 3, ou(alvoN(v, X, 0), paga)); ok(!objN(v, 0, X) && cemit(v).includes(X), 'pagando o resguardo, Valgavoth morre'); igual(noCampo(v, 1).filter((n: string) => n !== 'Swamp' && n !== 'Island'), [], 'ele sacrificou as três');
});
prova('Etali, Primal Conqueror', 'atropelar; entra: cada jogador exila do topo até um card não-terreno e você pode conjurar de graça os não-terrenos; {9}{G/P}: transforma (11/11 atropelar e indestrutível; dano de combate a jogador dá esse tanto de veneno)', () => {
  const X = 'Etali, Primal Conqueror'; const e = cena({ campo: terrenos(7), mao: [[0, X], A] }); noGrim(e, GB); noGrim(e, 'Forest'); noGrim(e, HG, 1); segue(e); joga(e, X, sim); const o = objN(e, 0, X); igual(pt(e, o), [7, 7]); ok(kw(e, o, 'atropelar'), 'atropelar');
  ok(bears(e), 'o meu Urso exilado saiu de graça'); ok(objN(e, 0, HG), 'o Gigante do oponente saiu de graça do meu lado'); ok(exilio(e).includes('Forest'), 'o terreno revelado fica exilado'); igual(terras(e).filter((t: any) => !t.virada).length, 0, 'só paguei a Etali');
  const t = cena({ campo: [[0, X], ...terrenos(10)], mao: [A] }); ativa(t, X); resolveTudo(t); const z = objN(t, 0, X); igual(pt(t, z), [11, 11], 'transformou'); ok(kw(t, z, 'atropelar') && kw(t, z, 'indestrutivel'), 'atropelar e indestrutível'); igual(vida(t, 0), 38, '{G/P} pago com 2 de vida');
  ate(t, 'atacar'); atacaCom(t, z); fecha(t, 'atacar'); andaAte(t, 'principal2', semBloqueio()); igual(t.jogs[1].veneno, 11, 'onze de veneno'); ok(t.fim, 'dez ou mais de veneno: ele perde');
});
prova('Hunting Velociraptor', 'iniciativa; mágicas de Dinossauro que você conjura têm rondar {2}{R}', () => {
  const X = 'Hunting Velociraptor'; const e = cena({ campo: [[0, X], ...terrenos(3)], mao: [[0, CD], [0, HG], A] }); const o = objN(e, 0, X); igual(pt(e, o), [3, 2]); ok(kw(e, o, 'primeiroAtaque'), 'iniciativa'); ok(!podeConjurar(e, CD), 'antes do dano: o Dreadmaw não sai com três Montanhas');
  ataca(e, [X]); igual(vida(e, 1), 37); (e as any).perg = null; ok(podeConjurar(e, CD), 'Dinossauro causou dano de combate: rondar {2}{R}'); ok(!podeConjurar(e, HG), 'o Gigante não é Dinossauro'); joga(e, CD); ok(objN(e, 0, CD), 'o Dreadmaw entrou por {2}{R}');
});
prova('Welcome to . . .', 'I: para cada oponente, até um artefato não-criatura alvo vira Barreira 0/4 com defensor; II: Dinossauro 3/3 verde com atropelar e ímpeto no turno; III: destrói as Barreiras e volta transformada (Jurassic Park: Dinossauros do cemitério têm escapar; {T}: {G} por Dinossauro seu)', () => {
  const X = 'Welcome to . . .'; const e = cena({ campo: [...terrenos(9, 0, 'Forest'), [1, SR]], mao: [[0, X], [0, CD]] }); joga(e, X, alvoN(e, SR, 1)); const s = objN(e, 1, SR); ok(ehArtCriatura(e, s), 'o Sol Ring virou criatura artefato'); igual(pt(e, s), [0, 4]); ok(kw(e, s, 'defensor'), 'defensor');
  capitulo(e); const f = fichas(e); igual(f.length, 1, 'II: um Dinossauro'); igual(pt(e, f[0]), [3, 3]); igual(cores(e, f[0]), ['G']); ok(sub(e, f[0]).includes('Dinosaur') && kw(e, f[0], 'atropelar') && kw(e, f[0], 'pressa'), 'Dinossauro com atropelar e ímpeto'); f[0].virada = true;
  capitulo(e); ok(!objN(e, 1, SR) && cemit(e, 1).includes(SR), 'III: a Barreira foi destruída'); const o: any = e.campo.map((i: number) => e.objs[i]).find((x: any) => x.n === X); ok(o && M.temTipo(e, o, 'Land') && !M.temTipo(e, o, 'Enchantment'), 'voltou como terreno');
  o.virada = false; const ps = pacotes(e, o); ok(ps.length === 1 && ps[0].G === 1, '{G} por Dinossauro (um): ' + JSON.stringify(ps)); noCemit(e, CD); noCemit(e, GB); noCemit(e, GB); segue(e); ok(!temConjDe(e, CD, 'cemiterio'), 'escapar pede três outros cards');
  noCemit(e, GB); segue(e); conjDe(e, CD, 'cemiterio', escolhe(e, GB)); ok(objN(e, 0, CD), 'o Dreadmaw escapou'); igual(exilio(e).filter((n: string) => n === GB).length, 3, 'exilou três outros');
});
reprovada('Inalla, Archmage Ritualist', 'eminência: outro Mago não-ficha entra sob seu controle (Inalla no comando ou no campo): pode pagar {1} para criar uma cópia com ímpeto, exilada na próxima etapa final; virar cinco Magos desvirados: o jogador alvo perde 7 de vida', 'com Inalla na zona de comando a eminência não dispara (nenhuma pergunta, nenhuma cópia): o motor só procura gatilhos no campo, na mágica conjurada e no cemitério (gatilhos.ts), então zonaAtiva comando nunca vale; o mesmo acontece com a eminência do Edgar Markov. Com Inalla no campo a cópia com ímpeto sai e é exilada na etapa final, e virar cinco Magos tira 7 de vida', () => {
  const X = 'Inalla, Archmage Ritualist'; const b = cena({ campo: [[0, X], ...terrenos(5, 0, 'Island')], mao: [[0, AM], A] }); joga(b, AM, ou(sim, paga)); igual(quantos(b, 0, AM), 2, 'Inalla no campo: copiou o Mago'); const e = cena({ cmd: [X], campo: terrenos(5, 0, 'Island'), mao: [[0, AM], A] }); joga(e, AM, ou(sim, paga)); igual(quantos(e, 0, AM), 2, 'da zona de comando: copiou o Mago'); const f = fichas(e); igual(f.length, 1); ok(kw(e, f[0], 'pressa'), 'ímpeto');
  igual(terras(e).filter((t: any) => !t.virada).length, 0, 'paguei {1} a mais'); f[0].virada = true; passoFinal(e); igual(quantos(e, 0, AM), 1, 'a ficha foi exilada na etapa final');
  const c = cena({ campo: terrenos(5, 0, 'Island'), mao: [[0, AM], A] }); joga(c, AM, ou(sim, paga)); igual(quantos(c, 0, AM), 1, 'controle: sem Inalla não copia');
  const w = cena({ campo: [[0, X], [0, PP], [0, PP], [0, PP], [0, AM]], mao: [A] }); igual(pt(w, objN(w, 0, X)), [4, 5]); ativa(w, X); resolveTudo(w, loga(alvoJ(1))); igual(vida(w, 1), 33, 'perde 7'); igual(criaturas(w, 0).length, 5); ok(w.campo.every((i: number) => w.objs[i].virada), 'os cinco Magos viraram');
  const q = cena({ campo: [[0, X], [0, PP], [0, PP], [0, AM], [0, GB]], mao: [A] }); ok(!temAtivar(q, X), 'controle: com quatro Magos não ativa');
});
prova('Kuja, Genome Sorcerer', 'sua etapa final: cria um Mago 0/1 preto virado que causa 1 a cada oponente quando você conjura mágica não-criatura; depois, com quatro ou mais Magos, transforma (4/6; Magos seus causam o dobro do dano)', () => {
  const X = 'Kuja, Genome Sorcerer', LP = 'Lotus Petal'; const e = cena({ campo: [[0, X, { virada: true }]], mao: [[0, LP], [0, CD]] }); const o = objN(e, 0, X); igual(pt(e, o), [3, 4]); passoFinal(e); const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [0, 1]); igual(cores(e, f[0]), ['B']);
  ok(sub(e, f[0]).includes('Wizard') && f[0].virada, 'Mago virado'); igual(pt(e, o), [3, 4], 'dois Magos: não transforma'); o.virada = true; meuProx(e, 'principal1'); joga(e, LP); igual(vida(e, 1), 39, 'mágica não-criatura: a ficha causa 1');
  const t = cena({ campo: [[0, X, { virada: true }], [0, PP, { virada: true }], [0, AM, { virada: true }]], mao: [[0, LP], [0, CD]] }); const z = objN(t, 0, X); passoFinal(t); igual(pt(t, z), [4, 6], 'quatro Magos: transformou'); t.campo.forEach((i: number) => { t.objs[i].virada = true; });
  meuProx(t, 'principal1'); igual(fichas(t).length, 1); joga(t, LP); igual(vida(t, 1), 38, 'o 1 da ficha dobra'); (t as any).perg = null; ativa(t, PP); resolveTudo(t, loga(alvoJ(1))); igual(vida(t, 1), 36, 'o 1 do Piromante dobra');
});
prova('Ajani, Nacatl Pariah', 'entra: Gato Guerreiro 2/1 branco; outros Gatos seus morrem: pode exilar e voltar transformado (lealdade 3; +2: +1/+1 em cada Gato; 0: cria um Gato e, com permanente vermelha, causa dano = suas criaturas; −4: cada oponente fica com um artefato, uma criatura, um encantamento e um planeswalker)', () => {
  const X = 'Ajani, Nacatl Pariah'; const gato = (e: any, o: any) => { igual(pt(e, o), [2, 1]); igual(cores(e, o), ['W']); ok(['Cat', 'Warrior'].every(t => sub(e, o).includes(t)), 'Gato Guerreiro'); };
  const vira = (campo: any[]) => { const e = cena({ campo: [...terrenos(2, 0, 'Plains'), [0, 'Mountain'], ...campo], mao: [[0, X], [0, LB], A] }); joga(e, X); igual(pt(e, objN(e, 0, X)), [1, 2]); const f = fichas(e); igual(f.length, 1); gato(e, f[0]); joga(e, LB, ou(alvoId(f[0].id), sim));
    const o = e.campo.map((i: number) => e.objs[i]).find((x: any) => x.n === X); ok(o && M.temTipo(e, o, 'Planeswalker') && !M.temTipo(e, o, 'Creature'), 'o Gato morreu: virou planeswalker'); igual(leal(o), 3, 'lealdade 3'); (e as any).perg = null; return [e, o] as [any, any]; };
  const [e, o] = vira([]); ativa(e, X, 1); resolveTudo(e, loga(alvoJ(1))); igual(fichas(e).length, 1, '0: um Gato'); gato(e, fichas(e)[0]); igual(vida(e, 1), 40, 'sem permanente vermelha: sem dano'); igual(leal(o), 3);
  const [r] = vira([[0, PP]]); ativa(r, X, 1); resolveTudo(r, loga(alvoJ(1))); igual(vida(r, 1), 38, 'com o Piromante (vermelho): dano = duas criaturas');
  const [m, a] = vira([[0, HH], [0, GB], [1, GB], [1, HG], [1, SR], [1, GP], [1, AC], [1, 'Island']]); ativa(m, X, 0); resolveTudo(m); igual(leal(a), 5, '+2'); igual([mais1(objN(m, 0, HH)), mais1(bears(m))], [1, 0], '+1/+1 só nos Gatos');
  m.campo.forEach((i: number) => { m.objs[i].virada = true; }); meuProximo(m, 'principal1'); ativa(m, X, 2); resolveTudo(m); igual(leal(a), 1, '−4'); igual([criaturas(m, 1).length, quantos(m, 1, SR), quantos(m, 1, GP) + quantos(m, 1, AC), quantos(m, 1, 'Island')], [1, 1, 1, 1], 'ele fica com uma criatura, um artefato, um encantamento (e os terrenos)');
});
prova('Thousand Moons Smithy', 'entra: Soldado Gnomo com P/R = seus artefatos e criaturas; sua primeira fase principal: pode virar cinco artefatos/criaturas desvirados para transformar (Barracks: {T}: {W}; conjurar artefato ou criatura com essa mana cria outro Gnomo)', () => {
  const X = 'Thousand Moons Smithy'; const e = cena({ campo: terrenos(4, 0, 'Plains'), mao: [[0, X], [0, OR], A] }); joga(e, X); const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [2, 2], 'a Forja e o Gnomo'); igual(cores(e, f[0]), ['W']);
  ok(ehArtCriatura(e, f[0]) && ['Gnome', 'Soldier'].every(t => sub(e, f[0]).includes(t)), 'Soldado Gnomo, criatura artefato'); joga(e, OR); igual(pt(e, f[0]), [3, 3], 'mais um artefato');
  const t = cena({ campo: [[0, X], [0, OR], [0, OR], [0, OR], [0, GM], [0, HG], [0, 'Forest']], mao: [[0, GB], [0, OR], [0, CD]] }); const o = objN(t, 0, X); meuProximo(t, 'principal1', ou(sim, paga)); segue(t); resolveTudo(t, loga(ou(sim, paga)));
  ok(M.temTipo(t, o, 'Land') && M.temTipo(t, o, 'Artifact'), 'transformou em terreno artefato'); igual(t.campo.map((i: number) => t.objs[i]).filter((x: any) => x.virada && x.n !== 'Forest').length, 5, 'cinco virados');
  meuProximo(t, 'principal1', ou(sim, paga)); ok(tem(pacotes(t, o), 'W'), '{W}'); joga(t, OR); igual(fichas(t).length, 0, 'mágica de custo zero: sem mana do Barracks, sem Gnomo'); joga(t, GB); igual(fichas(t).length, 1, 'Urso pago com o Barracks: um Gnomo'); ok(sub(t, fichas(t)[0]).includes('Gnome'), 'Gnomo');
});
prova("Illusionist's Gambit", 'só na etapa de declarar bloqueadores do turno de um oponente; tira do combate e desvira as atacantes; há outra fase de combate em que elas atacam se puderem, mas não você', () => {
  const X = "Illusionist's Gambit";
  /** anda pelo turno do oponente; para quando a prioridade é minha nos bloqueadores (devolve true). fora: a mágica foi oferecida em outro momento */
  const vai = (e: any) => { let fora = false; for (let g = 0; g < 200 && !e.fim; g++) { if (!e.perg) { M.avancar(e, (x: any) => !!x.perg); if (!e.perg) break; } const p = e.perg; const tem = p.j === 0 && p.tipo === 'acao' && p.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === X);
    if (e.turno.ativo === 1 && e.turno.passo === 'bloqueadores' && p.j === 0 && p.tipo === 'acao') return { chegou: true, fora, tem }; if (tem) fora = true; if (e.turno.ativo === 0 && e.turno.passo === 'principal1' && g > 3) break;
    const k = p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : M.agenteBasico()(e, p); M.responder(e, Math.max(0, k), (x: any) => !!x.perg); } return { chegou: false, fora, tem: false }; };
  const e = cena({ campo: [...terrenos(4, 0, 'Island'), [1, CD]], mao: [[0, X], A] }); ok(!podeConjurar(e, X), 'no meu turno não'); const r = vai(e); ok(r.chegou, 'cheguei nos bloqueadores do turno dele'); ok(!r.fora, 'antes dos bloqueadores não é oferecida'); ok(r.tem, 'nos bloqueadores é oferecida');
  ok(objN(e, 1, CD).virada, 'o Dreadmaw está atacando'); conj(e, X); resolveTudo(e); ok(!objN(e, 1, CD).virada, 'saiu do combate e desvirou'); andaAte(e, 'final', semBloqueio()); igual(e.turno.ativo, 1); igual(vida(e, 0), 40, 'nenhum dano: no combate extra ele não pode me atacar');
  const c = cena({ campo: [...terrenos(4, 0, 'Island'), [1, CD]], mao: [A] }); andaAte(c, 'manutencao'); igual(c.turno.ativo, 1); andaAte(c, 'final', semBloqueio()); igual(vida(c, 0), 34, 'controle: sem a mágica o Dreadmaw causa 6');
  const t = cena({ jogs: 3, campo: [...terrenos(4, 0, 'Island'), [1, CD]], mao: [[0, X], A] }); const q = vai(t); ok(q.chegou && q.tem, 'três jogadores: nos bloqueadores'); conj(t, X); resolveTudo(t); andaAte(t, 'final', semBloqueio()); igual(t.turno.ativo, 1); igual([vida(t, 0), vida(t, 2)], [40, 34], 'no combate extra o Dreadmaw ataca o outro jogador');
});
reprovada('Perch Protection', 'presente: um turno extra; cria quatro Pássaros 2/2 azuis com voar; se o presente foi prometido, suas permanentes saem de fase e até seu próximo turno sua vida não muda e você tem proteção contra tudo; exile-a', 'o presente nunca é oferecido ao conjurar (não vem a pergunta opcao): o motor só conhece presente dos tipos carta e peixeVirado (pilha/opcoes.ts, presenteDe) e o banco diz tipo turnoExtra; então nada sai de fase, a vida muda e não há turno extra. Sem presente sai certo: quatro Pássaros 2/2 azuis com voar e a mágica exilada', () => {
  const X = 'Perch Protection'; const e = cena({ campo: [...terrenos(6, 0, 'Plains'), [0, GB]], mao: [[0, X], A] }); jogaPresente(e, X, false); const f = fichas(e); igual(f.length, 4, 'quatro Pássaros'); igual(pt(e, f[0]), [2, 2]); igual(cores(e, f[0]), ['U']);
  ok(kw(e, f[0], 'voar') && sub(e, f[0]).includes('Bird'), 'Pássaro com voar'); ok(exilio(e).includes(X), 'exilada'); ok(bears(e), 'sem presente: nada sai de fase'); M.perderVidaFx(e, [0], 5); igual(vida(e, 0), 35, 'sem presente: a vida muda');
  const g = cena({ campo: [...terrenos(6, 0, 'Plains'), [0, GB]], mao: [[0, X], A] }); jogaPresente(g, X, true); igual(noCampo(g, 0), [], 'com presente: tudo meu saiu de fase (os Pássaros também)'); M.perderVidaFx(g, [0], 5); igual(vida(g, 0), 40, 'a vida não muda');
  andaAte(g, 'manutencao'); igual(g.turno.ativo, 1, 'turno extra dele'); andaAte(g, 'compra'); andaAte(g, 'manutencao'); igual(g.turno.ativo, 1, 'depois o turno normal dele'); andaAte(g, 'compra'); andaAte(g, 'manutencao'); igual(g.turno.ativo, 0, 'meu turno');
  andaAte(g, 'principal1'); igual(fichas(g).length, 4, 'os Pássaros voltaram'); ok(bears(g), 'o Urso voltou'); M.perderVidaFx(g, [0], 5); igual(vida(g, 0), 35, 'no meu turno o efeito acabou');
});
prova('Cemetery Tampering', 'esconderijo 5; sua manutenção: pode triturar três; depois, com vinte ou mais cards no cemitério, pode jogar o card exilado de graça', () => {
  const X = 'Cemetery Tampering'; const mk = (n: number) => { const e = cena({ campo: terrenos(3, 0, 'Swamp'), mao: [[0, X], [0, CD]] }); noGrim(e, HG); segue(e); joga(e, X, ou(sim, pega(e, HG))); ok(objN(e, 0, X), 'no campo'); ok(exilio(e).includes(HG), 'esconderijo 5: o Gigante exilado');
    for (let i = 0; i < n; i++) noCemit(e, 'Wastes'); segue(e); meuProx(e, 'principal1', ou(sim, pega(e, HG))); return e; };
  const e = mk(17); igual(cemit(e).length, 20, 'triturou três'); ok(objN(e, 0, HG), 'vinte no cemitério: o Gigante saiu de graça');
  const c = mk(16); igual(cemit(c).length, 19); ok(!objN(c, 0, HG) && exilio(c).includes(HG), 'controle: com dezenove não joga');
});
prova('Kotis, Sibsig Champion', 'uma vez por turno seu pode conjurar mágica de criatura do cemitério exilando três outros cards de lá além do custo; criatura sua entra vinda do cemitério ou conjurada de lá: dois +1/+1 em Kotis', () => {
  const X = 'Kotis, Sibsig Champion'; const e = cena({ campo: [[0, X], ...terrenos(6, 0, 'Forest')], mao: [[0, GB], A] }); const o = objN(e, 0, X); igual(pt(e, o), [3, 3]); noCemit(e, GB); noCemit(e, 'Wastes'); noCemit(e, 'Wastes'); segue(e); ok(!temConjDe(e, GB, 'cemiterio'), 'faltam três outros cards no cemitério');
  noCemit(e, 'Wastes'); segue(e); conjDe(e, GB, 'cemiterio', escolhe(e, 'Wastes')); igual(quantos(e, 0, GB), 1, 'o Urso saiu do cemitério'); igual(exilio(e).filter((n: string) => n === 'Wastes').length, 3, 'exilou três outros'); igual(mais1(o), 2, 'conjurada do cemitério: dois marcadores');
  igual(terras(e).filter((t: any) => !t.virada).length, 4, 'paguei o custo normal {1}{G}'); noCemit(e, GB); for (let i = 0; i < 3; i++) noCemit(e, 'Wastes'); segue(e); ok(!temConjDe(e, GB, 'cemiterio'), 'só uma vez por turno');
  joga(e, GB); igual(quantos(e, 0, GB), 2); igual(mais1(o), 2, 'conjurada da mão: sem marcadores');
});
prova('Tezzeret, Master of the Bridge', 'suas mágicas de criatura e planeswalker têm afinidade com artefatos; +2: X de dano a cada oponente e você ganha X (X = seus artefatos); −3: devolve um artefato do cemitério à mão; −8: exila os dez do topo e põe os artefatos no campo', () => {
  const X = 'Tezzeret, Master of the Bridge', TD = 'Thran Dynamo'; const mk = () => { const e = cena({ campo: [...terrenos(4, 0, 'Island'), ...terrenos(2, 0, 'Swamp'), [0, OR], [0, OR], [0, OR]], mao: [[0, X], [0, CD]] }); return e; };
  const e = mk(); joga(e, X); const o = objN(e, 0, X); igual(leal(o), 5, 'lealdade 5'); ativa(e, X, 0); resolveTudo(e); igual(leal(o), 7, '+2'); igual([vida(e, 1), vida(e, 0)], [37, 43], 'três artefatos: 3 de dano e 3 de vida');
  const d = mk(); noCemit(d, SR); noCemit(d, GB); segue(d); joga(d, X); ativa(d, X, 1); resolveTudo(d, loga((p: any) => { if (p.tipo === 'alvo') igual(p.ops.filter((q: any) => q.o !== undefined).map((q: any) => d.objs[q.o].n), [SR], 'só artefato do cemitério'); return alvoN(d, SR)(p); })); igual(leal(objN(d, 0, X)), 2, '−3'); ok(naZona(d, 0, 'mao').includes(SR), 'o Sol Ring voltou à mão');
  const u = mk(); noGrim(u, GB); noGrim(u, SR); segue(u); joga(u, X); poeLeal(objN(u, 0, X), 9); (u as any).perg = null; ativaK(u, X, 2); resolveTudo(u); igual(leal(objN(u, 0, X)), 1, '−8'); ok(objN(u, 0, SR), 'o artefato dos dez do topo entrou'); igual(exilio(u).length, 9, 'os outros nove ficam exilados'); ok(exilio(u).includes(GB), 'o Urso fica exilado');
  const a = cena({ campo: [[0, X], [0, OR], [0, OR], [0, OR], [0, 'Mountain']], mao: [[0, HG], [0, TD]] }); ok(podeConjurar(a, HG), 'afinidade: o Gigante {3}{R} sai por {R} com três artefatos'); ok(!podeConjurar(a, TD), 'mágica de artefato não-criatura não tem afinidade');
  const b = cena({ campo: [[0, X], [0, OR], [0, OR], [0, 'Mountain']], mao: [[0, HG], A] }); ok(!podeConjurar(b, HG), 'controle: com dois artefatos falta mana');
});
prova('Hei Bai, Forest Guardian', 'entra: revela do topo até um Santuário, pode pô-lo no campo, embaralha; {W}{U}{B}{R}{G}, {T}: para cada encantamento lendário seu cria um Espírito 1/1 incolor que não bloqueia nem é bloqueado por não-Espíritos', () => {
  const X = 'Hei Bai, Forest Guardian', S1 = 'Sanctum of Stone Fangs', S2 = 'Honden of Infinite Rage'; const e = cena({ campo: terrenos(4, 0, 'Forest'), mao: [[0, X], A] }); noGrim(e, S1); noGrim(e, GB); segue(e); joga(e, X, sim); igual(pt(e, objN(e, 0, X)), [4, 4]);
  ok(objN(e, 0, S1), 'o Santuário entrou'); ok(naZona(e, 0, 'grimorio').includes(GB) && !naZona(e, 0, 'mao').includes(GB), 'o Urso revelado voltou ao grimório');
  const t = cena({ campo: [[0, X], [0, S1], [0, S2], [0, GP], ...['Plains', 'Island', 'Swamp', 'Mountain', 'Forest'].map(n => [0, n]), [0, GB], [1, GB]], mao: [A] }); ativa(t, X); resolveTudo(t); const f = fichas(t); igual(f.length, 2, 'dois encantamentos lendários (a Ghostly Prison não é)');
  igual(pt(t, f[0]), [1, 1]); igual(cores(t, f[0]), []); ok(sub(t, f[0]).includes('Spirit'), 'Espírito'); f[0].doente = false; let vistos = 0; ate(t, 'atacar'); atacaCom(t, f[0]); fecha(t, 'atacar');
  andaAte(t, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; vistos += p.ops.filter((o: any) => o.a !== 'pronto').length; return p.ops.findIndex((o: any) => o.a === 'pronto'); }); igual(vistos, 0, 'o Urso dele não pode bloquear o Espírito'); igual(vida(t, 1), 39);
  const c = cena({ campo: [[0, GB], [1, GB]], mao: [A] }); let v2 = 0; ate(c, 'atacar'); atacaCom(c, bears(c)); fecha(c, 'atacar'); andaAte(c, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; v2 += p.ops.filter((o: any) => o.a !== 'pronto').length; return p.ops.findIndex((o: any) => o.a === 'pronto'); }); ok(v2 > 0, 'controle: um Urso atacando pode ser bloqueado');
});
prova('Yenna, Redtooth Regent', '{2}, {T}, só como feitiço: cria uma cópia não-lendária do encantamento alvo seu que não tem o nome de outra permanente sua; se a ficha for Aura, desvira Yenna e vidência 2', () => {
  const X = 'Yenna, Redtooth Regent', AG = 'Abundant Growth', FH = 'Folk Hero'; const e = cena({ campo: [[0, X], [0, FH], ...terrenos(2, 0, 'Forest')], mao: [A] }); igual(pt(e, objN(e, 0, X)), [4, 4]); ativa(e, X); resolveTudo(e, loga(alvoN(e, FH, 0)));
  igual(quantos(e, 0, FH), 2, 'a cópia não é lendária: as duas ficam'); const f = fichas(e); igual(f.length, 1); ok(!(M.dadoDe(e, f[0]).super || []).includes('Legendary'), 'não lendária'); ok(objN(e, 0, X).virada, 'não é Aura: Yenna fica virada');
  const r = cena({ campo: [[0, X], [0, GP], [0, GP], ...terrenos(2, 0, 'Forest')], mao: [A] }); let alvos: string[] = []; if (temAtivar(r, X)) { ativa(r, X); resolveTudo(r, (p: any) => { if (p.tipo === 'alvo') alvos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => r.objs[o.o].n); return -1; }); } igual(alvos, [], 'duas com o mesmo nome: não é alvo'); igual(quantos(r, 0, GP), 2);
  const a = cena({ campo: [[0, X], ...terrenos(3, 0, 'Forest')], mao: [[0, AG], A] }); joga(a, AG, alvoN(a, 'Forest', 0)); ok(objN(a, 0, AG), 'a Aura entrou'); ativa(a, X); resolveTudo(a, loga(alvoN(a, AG, 0))); igual(quantos(a, 0, AG), 2, 'copiou a Aura'); ok(!objN(a, 0, X).virada, 'a ficha é Aura: Yenna desvirou');
  const s = cena({ campo: [[0, X], [0, FH], ...terrenos(2, 0, 'Forest'), [0, 'Mountain']], mao: [[0, LB]] }); turnoDele(s); ok(podeConjurar(s, LB), 'no turno dele tenho a prioridade'); ok(!s.perg.ops.some((o: any) => o.a === 'ativar' && s.objs[o.id].n === X), 'só como feitiço: no turno dele não ativa');
});
