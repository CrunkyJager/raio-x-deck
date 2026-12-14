// src/motor/testes/prova/banco30-lote56.test.ts — T69 lote 56: banco de 30, as difíceis que tinham ficado de fora (Root Sliver, Prowling Serpopard,
// Reconnaissance, Inkshield, Runic Armasaur, Gluntch, Marisi, Dreamtide Whale, Teferi's Protection, Collective Inferno, Wedding Ring, Battle at the
// Helvault, Mana Sculpt, Tishana's Tidebinder, The First Sliver, Hatchery Sliver, Sliver Gravemother, Sunbird's Invocation, Empty the Laboratory).
// O esperado vem do texto Oracle (cards-db.js; resistência conferida no Scryfall), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1. Apoio: Grizzly Bears (2/2), Hill Giant (3/3), Vampire Nighthawk, Kiora's Follower.
import { appendFileSync } from 'node:fs';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, tipos } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG56;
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

prova('Root Sliver', 'não pode ser anulada; mágicas de Fractius não podem ser anuladas', () => {
  const X = 'Root Sliver'; const e = cena({ campo: [...terrenos(4, 0, 'Forest'), ...ILHAS], mao: [[0, X]] }); eleAnula(e, X); const o = objN(e, 0, X); ok(o, 'não foi anulada'); igual(pt(e, o), [2, 2]);
  const s = cena({ campo: [[0, X], ...terrenos(2, 0, 'Forest'), ...ILHAS], mao: [[0, MS]] }); eleAnula(s, MS); ok(objN(s, 0, MS), 'outro Fractius também não é anulado');
  const c = cena({ campo: [[0, X], ...terrenos(2, 0, 'Forest'), ...ILHAS], mao: [[0, GB]] }); ok(eleAnula(c, GB), 'controle: ele mira o Urso'); ok(!objN(c, 0, GB) && cemit(c).includes(GB), 'controle: o Urso (não é Fractius) é anulado');
});
prova('Prowling Serpopard', 'não pode ser anulada; mágicas de criatura que você controla não podem ser anuladas', () => {
  const X = 'Prowling Serpopard'; const e = cena({ campo: [...terrenos(3, 0, 'Forest'), ...ILHAS], mao: [[0, X]] }); eleAnula(e, X); const o = objN(e, 0, X); ok(o, 'não foi anulada'); igual(pt(e, o), [4, 3]);
  const s = cena({ campo: [[0, X], ...terrenos(2, 0, 'Forest'), ...ILHAS], mao: [[0, GB]] }); eleAnula(s, GB); ok(objN(s, 0, GB), 'criatura minha não é anulada');
  const c = cena({ campo: [[0, X], ...terrenos(2, 0, 'Forest'), ...ILHAS], mao: [[0, SR]] }); ok(eleAnula(c, SR), 'controle: ele mira o Sol Ring'); ok(!objN(c, 0, SR) && cemit(c).includes(SR), 'controle: artefato é anulado');
});
prova('Reconnaissance', '{0}: remove do combate a criatura atacante alvo que você controla e a desvira', () => {
  const X = 'Reconnaissance'; const e = cena({ campo: [[0, X], [0, GB], [0, HG]], mao: [A] }); ate(e, 'atacar'); atacaCom(e, bears(e)); fecha(e, 'atacar'); if (LOG) appendFileSync(LOG, 'RECON ' + e.turno.passo + ' ' + tipos(e) + '\n');
  ok(bears(e).virada, 'atacando: virado'); ativa(e, X); resolveTudo(e, loga(alvoN(e, GB, 0))); ok(!bears(e).virada, 'desvirado'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 40, 'saiu do combate: não causa dano');
  const c = cena({ campo: [[0, X], [0, GB], [0, HG]], mao: [A] }); ate(c, 'atacar'); atacaCom(c, bears(c)); fecha(c, 'atacar'); andaAte(c, 'principal2', semBloqueio()); igual(vida(c, 1), 38, 'controle: sem ativar o Urso causa 2');
});
prova('Inkshield', 'previne todo o dano de combate que você sofreria no turno; para cada 1 prevenido cria um Inkling 2/1 branco e preto com voar', () => {
  const X = 'Inkshield'; const e = cena({ campo: [[0, 'Plains'], [0, 'Swamp'], ...terrenos(3, 0, 'Wastes'), [1, HG]], mao: [[0, X]] }); turnoDele(e); conj(e, X); resolveTudo(e); andaAte(e, 'principal2', semBloqueio()); igual(e.turno.ativo, 1);
  igual(vida(e, 0), 40, 'dano prevenido'); const f = fichas(e); igual(f.length, 3, 'um Inkling por dano prevenido'); igual(pt(e, f[0]), [2, 1]); ok(kw(e, f[0], 'voar'), 'voar'); igual(M.coresEntre(e, [f[0]]).slice().sort(), ['B', 'W']); ok(sub(e, f[0]).includes('Inkling'), 'Inkling');
});
prova('Dreamtide Whale', 'desaparecer 2; um jogador conjura a segunda mágica do turno: proliferar', () => {
  const X = 'Dreamtide Whale'; const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, X], [0, OR], [0, OR], A] }); joga(e, X); const o = objN(e, 0, X); igual(pt(e, o), [7, 5]); igual(tempo(o), 2, 'entra com dois marcadores de tempo');
  joga(e, OR, (p: any) => p.tipo === 'acao' ? -1 : Math.max(0, pega(e, X)(p))); igual(tempo(o), 3, 'segunda mágica do turno: proliferar'); joga(e, OR); igual(tempo(o), 3, 'terceira mágica: nada');
  meuProximo(e, 'principal1'); igual(tempo(o), 2, 'manutenção: tira um');
});
prova("Teferi's Protection", 'até seu próximo turno sua vida não muda e você tem proteção contra tudo; suas permanentes saem de fase; exile-a', () => {
  const X = "Teferi's Protection"; const e = cena({ campo: [...terrenos(3, 0, 'Plains'), [0, GB], [1, CD]], mao: [[0, X], A] }); joga(e, X); ok(naZona(e, 0, 'exilio').includes(X), 'exilada'); igual(noCampo(e, 0), [], 'tudo meu saiu de fase');
  M.perderVidaFx(e, [0], 5); igual(vida(e, 0), 40, 'perder vida: a vida não muda'); M.ganharVida(e, 0, 3); igual(vida(e, 0), 40, 'ganhar vida: a vida não muda'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'final', semBloqueio()); igual(vida(e, 0), 40, 'o ataque dele não muda a vida');
  M.avancar(e, (x: any) => x.turno.ativo === 0 && x.turno.passo === 'principal1'); ok(bears(e), 'o Urso voltou'); igual(terras(e).length, 3, 'os terrenos voltaram'); M.perderVidaFx(e, [0], 5); igual(vida(e, 0), 35, 'no meu turno o efeito acabou');
});
prova('Sunbird\'s Invocation', 'você conjura mágica da mão: revele os X do topo (X = valor de mana); pode conjurar de graça uma com valor X ou menos; o resto vai para o fundo', () => {
  const X = "Sunbird's Invocation"; const e = cena({ campo: [[0, X], ...terrenos(4, 0, 'Mountain')], mao: [[0, HG], A] }); noGrim(e, GB); segue(e); joga(e, HG, sim); ok(objN(e, 0, HG), 'o Gigante resolveu'); ok(bears(e), 'o Urso do topo saiu de graça'); igual(terras(e).filter((t: any) => !t.virada).length, 0, 'só paguei o Gigante');
  const c = cena({ campo: [[0, X], ...terrenos(2, 0, 'Forest')], mao: [[0, GB], A] }); noGrim(c, HG); segue(c); joga(c, GB, sim); ok(!objN(c, 0, HG), 'valor maior que X não sai'); ok(!naZona(c, 0, 'mao').includes(HG), 'nem vai para a mão');
});
prova('The First Sliver', 'cascata; mágicas de Fractius que você conjura têm cascata', () => {
  const X = 'The First Sliver'; const T5: any[] = ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest'].map(t => [0, t]); const e = cena({ campo: T5, mao: [[0, X], A] }); noGrim(e, GB); segue(e); joga(e, X, sim); const o = objN(e, 0, X); igual(pt(e, o), [7, 7]); ok(bears(e), 'cascata: o Urso saiu de graça');
  const s = cena({ campo: [[0, X], ...terrenos(4, 0, 'Forest')], mao: [[0, 'Root Sliver'], A] }); noGrim(s, GB); segue(s); joga(s, 'Root Sliver', sim); ok(bears(s), 'Fractius conjurado tem cascata');
  const c = cena({ campo: [[0, X], ...terrenos(4, 0, 'Mountain')], mao: [[0, HG], A] }); noGrim(c, GB); segue(c); joga(c, HG, sim); ok(objN(c, 0, HG) && !bears(c), 'controle: o Gigante não tem cascata');
});
/** no turno dele, o oponente ativa a habilidade (não de mana) de `nome`; f responde o resto */
const eleAtiva = (e: any, nome: string, f = (_p: any) => -1) => { e.turno.ativo = 1; e.perg = null; M.avancar(e, (x: any) => !!x.perg); let fez = false;
  for (let g = 0; !fez && e.perg && g < 20; g++) { const k = e.perg.j === 1 && e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === nome) : -1; if (k >= 0) fez = true;
    M.responder(e, k >= 0 ? k : Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => !!x.perg); if (!e.perg) M.avancar(e, (x: any) => !!x.perg); }
  ok(fez, 'ele ativou ' + nome); resolveTudo(e, loga(f)); };
prova('Runic Armasaur', 'um oponente ativa habilidade (que não é de mana) de criatura ou terreno: você pode comprar um card', () => {
  const X = 'Runic Armasaur'; const e = cena({ campo: [[0, X], [1, PP]], mao: [[0, CD]] }); igual(pt(e, objN(e, 0, X)), [2, 5]); doOponente(e, 'principal1'); const m0 = mao(e); eleAtiva(e, PP, ou(sim, alvoJ(0))); igual(mao(e) - m0, 1, 'criatura dele ativou: comprei');
  const t = cena({ campo: [[0, X], [1, 'Mutavault'], [1, 'Island'], [1, 'Island']], mao: [[0, CD]] }); doOponente(t, 'principal1'); const t0 = mao(t); eleAtiva(t, 'Mutavault', sim); igual(mao(t) - t0, 1, 'terreno dele ativou: comprei');
  const c = cena({ campo: [[0, X], [1, 'Mind Stone'], [1, 'Island']], mao: [[0, CD]] }); doOponente(c, 'principal1'); const c0 = mao(c), d0 = mao(c, 1); eleAtiva(c, 'Mind Stone', sim); igual(mao(c, 1) - d0, 1, 'controle: ele sacrificou a Mind Stone e comprou'); igual(mao(c) - c0, 0, 'controle: artefato não conta');
});
reprovada('Gluntch, the Bestower', 'voar; sua etapa final: um jogador põe dois +1/+1 numa criatura dele; um segundo jogador compra; um terceiro cria dois Tesouros', 'os três jogadores têm de ser diferentes (regra oficial no Scryfall), mas a 2ª e a 3ª pergunta voltam a oferecer quem já foi escolhido; com dois jogadores alguém ainda cria os dois Tesouros. Escolhendo três diferentes (1, 0, 2) os marcadores, a compra e os Tesouros saem certos', () => {
  const X = 'Gluntch, the Bestower'; const e = cena({ jogs: 3, campo: [[0, X, { virada: true }], [1, GB]], mao: [[0, CD]] }); const o = objN(e, 0, X); igual(pt(e, o), [0, 5]); ok(kw(e, o, 'voar'), 'voar'); const m = [0, 1, 2].map(j => mao(e, j));
  const ordem = [1, 0, 2]; const vistos: number[][] = []; passoFinal(e, (p: any) => { if (p.tipo !== 'jogador') return p.tipo === 'acao' ? -1 : 0; vistos.push(p.ops.map((q: any) => q.jog)); return p.ops.findIndex((q: any) => q.jog === ordem[vistos.length - 1]); });
  igual(mais1(objN(e, 1, GB)), 2, 'o 1º escolhido põe dois marcadores no Urso dele'); igual([0, 1, 2].map(j => mao(e, j) - m[j]), [1, 0, 0], 'o 2º escolhido (eu) compra'); igual([0, 1, 2].map(j => tesouros(e, j).length), [0, 0, 2], 'o 3º escolhido cria dois Tesouros');
  const d = cena({ campo: [[0, X, { virada: true }], [1, GB]], mao: [[0, CD]] }); passoFinal(d, (p: any) => p.tipo === 'acao' ? -1 : 0); igual(tesouros(d, 0).length + tesouros(d, 1).length, 0, 'com dois jogadores ninguém cria Tesouro');
  igual(vistos, [[0, 1, 2], [0, 2], [2]], 'os três jogadores têm de ser diferentes');
});
prova('Marisi, Breaker of the Coil', 'oponentes não conjuram mágicas durante o combate; criatura sua causa dano de combate a um jogador: incita as criaturas dele', () => {
  const X = 'Marisi, Breaker of the Coil';
  /** ataco com `quem`; devolve se o oponente teve a opção de conjurar em algum momento do combate */
  const eleConjuraNoCombate = (e: any, quem: string) => { let viu = false; ate(e, 'atacar'); atacaCom(e, objN(e, 0, quem)); fecha(e, 'atacar'); const pr = (x: any) => x.turno.passo === 'principal2';
    for (let g = 0; !pr(e) && g < 60; g++) { if (!e.perg) { M.avancar(e, pr); continue; } const p = e.perg; if (p.j === 1 && p.ops.some((o: any) => o.a === 'conjurar')) viu = true; const k = p.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto'); M.responder(e, k >= 0 ? k : M.agenteBasico()(e, p), pr); } return viu; };
  const elePode = (e: any) => { if (!e.perg) M.avancar(e); for (let g = 0; e.perg && e.perg.j !== 1 && g < 4; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => !!x.perg && x.perg.j === 1); return !!e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar'); };
  const e = cena({ campo: [[0, X], [0, CD], [1, GB], [1, 'Mountain']], mao: [A] }); e.por(1, 'Shock', { zona: 'mao' }); igual(pt(e, objN(e, 0, X)), [5, 4]); ok(!eleConjuraNoCombate(e, X), 'no combate ele não conjura'); igual(vida(e, 1), 35, 'Marisi causou 5'); ok(elePode(e), 'depois do combate ele conjura');
  const n = cena({ campo: [[0, HG], [0, CD], [1, GB], [1, 'Mountain']], mao: [A] }); n.por(1, 'Shock', { zona: 'mao' }); ok(eleConjuraNoCombate(n, HG), 'controle: sem Marisi ele pode conjurar no combate');
  const i = cena({ jogs: 3, campo: [[0, X], [0, CD], [1, GB], [1, HG, { virada: true }], [2, VN]], mao: [A] }); ataca(i, [X]); igual(vida(i, 1), 35); ok(M.tempNoObj(i, objN(i, 1, GB), 'incitado') && M.tempNoObj(i, objN(i, 1, HG), 'incitado'), 'todas as criaturas dele incitadas'); ok(!M.tempNoObj(i, objN(i, 2, VN), 'incitado'), 'as do outro jogador não');
  andaAte(i, 'manutencao'); igual(i.turno.ativo, 1); andaAte(i, 'principal2', semBloqueio()); igual([vida(i, 0), vida(i, 2)], [40, 35], 'o Urso e o Gigante incitados atacam o outro jogador, não a mim');
});
prova('Collective Inferno', 'convocar; ao entrar escolha um tipo de criatura; dobra o dano das fontes suas do tipo escolhido', () => {
  const X = 'Collective Inferno'; const e = cena({ campo: [...terrenos(5), [0, GB], [0, HG]], mao: [[0, X], A] }); joga(e, X, tipoEsc(/Bear/)); ok(objN(e, 0, X), 'no campo'); bears(e).virada = false; objN(e, 0, HG).virada = false; ataca(e, [GB]); igual(vida(e, 1), 36, 'Urso: 2 dobra para 4');
  const s = cena({ campo: [...terrenos(5), [0, GB], [0, HG]], mao: [[0, X], A] }); joga(s, X, tipoEsc(/Bear/)); bears(s).virada = false; objN(s, 0, HG).virada = false; ataca(s, [HG]); igual(vida(s, 1), 37, 'Gigante não é do tipo: 3');
  ok(podeConjurar(cena({ campo: [...terrenos(3), [0, GB], [0, HG]], mao: [[0, X], A] }), X), 'convocar: 3 Montanhas + 2 criaturas'); ok(!podeConjurar(cena({ campo: [...terrenos(3), [0, GB]], mao: [[0, X], A] }), X), '3 Montanhas + 1 criatura não paga');
});
prova('Wedding Ring', 'entra (conjurada): o oponente alvo cria uma cópia; quem tem a outra aliança compra ou ganha vida no turno dele: você compra / ganha o mesmo', () => {
  const X = 'Wedding Ring'; const e = cena({ campo: terrenos(4, 0, 'Plains'), mao: [[0, X], A] }); joga(e, X, alvoJ(1)); const d = objN(e, 1, X); ok(d && d.ficha, 'ele criou a cópia'); const m0 = mao(e); opCompra(e, 1); igual(mao(e), m0, 'ele compra no MEU turno: nada');
  doOponente(e, 'principal1'); igual(mao(e) - m0, 1, 'ele comprou no turno dele: comprei'); const v0 = vida(e, 0); M.ganharVida(e, 1, 3); segue(e); resolveTudo(e); igual(vida(e, 0) - v0, 3, 'ele ganhou 3 no turno dele: ganhei 3');
  const o0 = mao(e, 1); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0); andaAte(e, 'principal1'); segue(e); resolveTudo(e); igual(mao(e, 1) - o0, 1, 'a cópia dele: comprei no meu turno, ele compra');
});
prova('Battle at the Helvault', 'I e II: para cada jogador, exila até uma permanente não-Saga não-terreno alvo dele até a Saga sair; III: cria Avacyn, Anjo lendário 8/8 branco com voar, vigilância e indestrutível', () => {
  const X = 'Battle at the Helvault'; const e = cena({ campo: [...terrenos(6, 0, 'Plains'), [0, GB, { virada: true }], [1, HG], [1, SR]], mao: [[0, X], [0, CD]] });
  const mira = (...ns: string[]) => (p: any) => { if (p.tipo !== 'alvo') return -1; const k = p.ops.findIndex((o: any) => o.o !== undefined && ns.includes(e.objs[o.o].n)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.o === undefined); };
  joga(e, X, mira(HG, GB)); ok(naZona(e, 1, 'exilio').includes(HG) && naZona(e, 0, 'exilio').includes(GB), 'I: uma de cada jogador exilada'); ok(objN(e, 1, SR), 'só uma por jogador');
  capitulo(e, mira(SR)); ok(naZona(e, 1, 'exilio').includes(SR), 'II: exilou o Sol Ring'); capitulo(e); const f = fichas(e); igual(f.length, 1, 'III: Avacyn'); igual(f[0].n, 'Avacyn'); igual(pt(e, f[0]), [8, 8]); ok(['voar', 'vigilancia', 'indestrutivel'].every(k => kw(e, f[0], k)), 'voar, vigilância, indestrutível');
  igual(M.coresEntre(e, [f[0]]), ['W']); ok(sub(e, f[0]).includes('Angel') && (M.dadoDe(e, f[0]).super || []).includes('Legendary'), 'Anjo lendário'); ok(cemit(e).includes(X), 'sacrificada depois do III'); ok(objN(e, 1, HG) && objN(e, 1, SR) && bears(e), 'as exiladas voltaram');
});
prova('Mana Sculpt', 'anula a mágica alvo; se você controla um Mago, no início da sua próxima fase principal ganha {C} igual à mana gasta nela', () => {
  const X = 'Mana Sculpt'; const e = cena({ campo: [...terrenos(3, 0, 'Island'), [0, AM]], mao: [[0, X]] }); oponenteConjura(e, CS, 3); conj(e, X); resolveTudo(e, loga(umAlvo)); ok(cemit(e, 1).includes(CS) && !objN(e, 1, CS), 'anulou');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'meu turno'); M.avancar(e, (x: any) => x.turno.passo === 'principal1'); segue(e); resolveTudo(e); igual(e.jogs[0].reserva.C || 0, 3, 'três {C} na minha fase principal: ' + reserva(e));
  const c = cena({ campo: [...terrenos(3, 0, 'Island'), [0, GB]], mao: [[0, X]] }); oponenteConjura(c, CS, 3); conj(c, X); resolveTudo(c, umAlvo); ok(cemit(c, 1).includes(CS), 'controle: anulou'); andaAte(c, 'manutencao'); M.avancar(c, (x: any) => x.turno.passo === 'principal1'); segue(c); resolveTudo(c); igual(c.jogs[0].reserva.C || 0, 0, 'sem Mago: sem mana');
});
prova("Tishana's Tidebinder", 'lampejo; entra: anula até uma habilidade ativada ou disparada alvo; se for de artefato, criatura ou planeswalker, a permanente perde as habilidades enquanto o Tidebinder ficar', () => {
  const X = "Tishana's Tidebinder"; const e = cena({ campo: [...terrenos(3, 0, 'Island'), [0, PP]], mao: [[0, X], A] }); M.avancar(e); ativa(e, PP); if (e.perg && e.perg.tipo === 'alvo') respE(e, (o: any) => o.jog === 1); ok(e.pilha.length === 1, 'habilidade na pilha');
  conj(e, X); resolveTudo(e, loga(umAlvo)); const o = objN(e, 0, X); igual(pt(e, o), [3, 2]); igual(vida(e, 1), 40, 'a habilidade foi anulada'); const p = objN(e, 0, PP); p.virada = false; (e as any).perg = null; ok(!temAtivar(e, PP), 'o Piromante perdeu as habilidades');
  const s = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, X]] }); turnoDele(s); ok(podeConjurar(s, X), 'lampejo: sai no turno dele');
});
prova('Hatchery Sliver', 'replicar {1}{G}; cada mágica de Fractius que você conjura tem replicar com custo igual ao custo de mana', () => {
  const X = 'Hatchery Sliver'; const rep = (e: any, n: string, k: number) => { M.avancar(e); if (LOG) appendFileSync(LOG, 'HATCH ' + tipos(e) + '\n'); const i = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && (o.replicar || 0) === k);
    if (i >= 0) respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && (o.replicar || 0) === k); else conj(e, n); resolveTudo(e, loga((p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => (o.v?.replicar || 0) === k) : -1)); };
  const e = cena({ campo: terrenos(4, 0, 'Forest'), mao: [[0, X], A] }); rep(e, X, 1); igual(quantos(e, 0, X), 2, 'replicar uma vez: dois'); igual(fichas(e).length, 1, 'a cópia é ficha'); igual(pt(e, objN(e, 0, X)), [2, 2]); igual(terras(e).filter((t: any) => !t.virada).length, 0, 'paguei {1}{G} duas vezes');
  const s = cena({ campo: [[0, X], ...terrenos(4, 0, 'Forest')], mao: [[0, MS], A] }); rep(s, MS, 1); igual(quantos(s, 0, MS), 2, 'Muscle Sliver ganhou replicar {1}{G}');
  const c = cena({ campo: [[0, X], ...terrenos(4, 0, 'Forest')], mao: [[0, GB], A] }); rep(c, GB, 1); igual(quantos(c, 0, GB), 1, 'controle: o Urso não replica');
});
prova('Sliver Gravemother', 'a regra das lendas não vale para seus Fractius; cada card de criatura Fractius no seu cemitério tem bis {X} (X = valor de mana); bis {5}', () => {
  const X = 'Sliver Gravemother', RS = 'Root Sliver'; const e = cena({ campo: [[0, X], [0, X]], mao: [A] }); M.avancar(e); igual(quantos(e, 0, X), 2, 'duas Gravemother ficam'); igual(pt(e, objN(e, 0, X)), [6, 6]);
  const bis = (s: any, n: string) => { if (!s.perg) M.avancar(s); return s.perg.ops.findIndex((o: any) => o.a === 'ativar' && s.objs[o.id].n === n && s.objs[o.id].zona === 'cemiterio'); };
  const s = cena({ campo: [[0, X, { virada: true }], ...terrenos(4, 0, 'Wastes')], mao: [A] }); noCemit(s, RS); segue(s); const k = bis(s, RS); ok(k >= 0, 'Root Sliver no cemitério tem bis {4}'); respE(s, (o: any) => o.a === 'ativar' && s.objs[o.id].zona === 'cemiterio'); resolveTudo(s);
  ok(naZona(s, 0, 'exilio').includes(RS), 'o card foi exilado'); const f = fichas(s); igual(f.length, 1, 'uma ficha (um oponente)'); igual(f[0].n, RS); ok(kw(s, f[0], 'pressa'), 'pressa'); andaAte(s, 'principal2', semBloqueio()); igual(vida(s, 1), 38, 'a ficha ataca'); passoFinal(s); igual(fichas(s).length, 0, 'sacrificada na etapa final');
  const t = cena({ campo: [[0, X, { virada: true }], ...terrenos(3, 0, 'Wastes')], mao: [A] }); noCemit(t, RS); segue(t); ok(bis(t, RS) < 0, 'com 3 terrenos não paga o bis {4}');
  const g = cena({ campo: terrenos(5, 0, 'Wastes'), mao: [A] }); noCemit(g, X); segue(g); ok(bis(g, X) >= 0, 'a própria Gravemother tem bis {5}'); const c = cena({ campo: terrenos(5, 0, 'Wastes'), mao: [A] }); noCemit(c, RS); segue(c); ok(bis(c, RS) < 0, 'controle: sem ela o Root Sliver não tem bis');
});
prova('Empty the Laboratory', 'sacrifique X Zumbis; revele do topo até achar X cards de criatura Zumbi; ponha-os no campo e o resto no fundo', () => {
  const X = 'Empty the Laboratory', CN = 'Contagious Nim', BG = 'Blackcleave Goblin', GC = 'Gravecrawler', CF = 'Carrion Feeder'; const e = cena({ campo: [...terrenos(4, 0, 'Island'), [0, CN], [0, BG]], mao: [[0, X], A] }); noGrim(e, CF); noGrim(e, GB); noGrim(e, GC); segue(e);
  joga(e, X, xIgual(2)); ok(cemit(e).includes(CN) && cemit(e).includes(BG), 'sacrificou os dois Zumbis'); ok(objN(e, 0, GC) && objN(e, 0, CF), 'os dois Zumbis revelados entraram'); ok(!bears(e) && !naZona(e, 0, 'mao').includes(GB) && naZona(e, 0, 'grimorio').includes(GB), 'o Urso revelado foi para o fundo');
});
