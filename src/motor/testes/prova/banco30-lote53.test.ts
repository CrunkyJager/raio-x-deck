// src/motor/testes/prova/banco30-lote53.test.ts — T69 lote 53: banco de 30 por frequência (compra em grupo: Jolrael, Kwain, Loran, Mangara, Selvala
// Explorer Returned, Triskaidekaphile, Communal Brewing, Gleaming Splendor, On the Trail, Wizard Class, Long River's Pull, Peerless Recycling,
// Tamiyo Field Researcher, Promise of Loyalty, Tempt with Discovery, Xyris, Mikokoro, Adrix and Nev, Edric; encantamentos: Anikthea, Calix, Composer
// of Spring, Demon of Fate's Design, Ondu Spiritdancer, Soaring Lightbringer, Aura Shards, Binding the Old Gods, Boon of the Spirit Realm, Cacophony
// Unleashed, Grasp of Fate, Song of the Worldsoul, Starfield of Nyx, Teleportation Circle, The Eldest Reborn).
// O esperado vem do texto Oracle (cards-db.js; resistência conferida no Scryfall), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1. Apoio: Grizzly Bears (2/2), Hill Giant (3/3), Asceticism (encantamento VM 5).
import { appendFileSync } from 'node:fs';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG53;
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

// ---------- compra em grupo ----------
prova('Jolrael, Mwonvuli Recluse', 'você compra a segunda carta do turno: cria um Gato 2/2 verde; {4}{G}{G}: até o fim do turno suas criaturas têm P/R base X/X, X = cartas na sua mão', () => {
  const J = 'Jolrael, Mwonvuli Recluse'; const e = cena({ campo: [[0, J], ...terrenos(3, 0, 'Island')], mao: [[0, DV], A] }); igual(pt(e, objN(e, 0, J)), [1, 2]); joga(e, DV); let f = fichas(e); igual(f.length, 1, 'segunda compra: um Gato'); igual(pt(e, f[0]), [2, 2]); igual(M.coresEntre(e, [f[0]]), ['G']); ok(sub(e, f[0]).includes('Cat'), 'Gato');
  M.comprar(e, 0, 1); segue(e); resolveTudo(e); igual(fichas(e).length, 1, 'terceira compra: nada');
  const x = cena({ campo: [[0, J, { virada: true }], [0, GB], [1, GB], ...terrenos(6, 0, 'Forest')], mao: [A, A, A] }); M.avancar(x); ativa(x, J); resolveTudo(x); igual([pt(x, objN(x, 0, J)), pt(x, bears(x)), pt(x, bears(x, 1))], [[3, 3], [3, 3], [2, 2]], 'três cartas na mão: 3/3 nas minhas');
});
prova('Kwain, Itinerant Meddler', '{T}: cada jogador pode comprar uma carta; quem comprou ganha 1 de vida', () => {
  const K = 'Kwain, Itinerant Meddler'; const e = cena({ campo: [[0, K]], mao: [A] }); igual(pt(e, objN(e, 0, K)), [1, 3]); M.avancar(e); const m0 = mao(e), m1 = mao(e, 1); ativa(e, K); resolveTudo(e, sim); igual([mao(e) - m0, mao(e, 1) - m1], [1, 1], 'os dois compram'); igual([vida(e, 0), vida(e, 1)], [41, 41]);
  const n = cena({ campo: [[0, K]], mao: [A] }); M.avancar(n); const n0 = mao(n); ativa(n, K); resolveTudo(n, (p: any) => p.tipo === 'talvez' ? (p.j === 0 ? 1 : 0) : -1); igual(mao(n) - n0, 0, 'eu recuso'); igual(vida(n, 0), 40, 'quem não comprou não ganha vida');
});
prova('Loran of the Third Path', 'vigilância; entra: destrói até um artefato ou encantamento alvo; {T}: você e o oponente alvo compram uma carta cada', () => {
  const L = 'Loran of the Third Path'; const e = cena({ campo: [...terrenos(3, 0, 'Plains'), [1, SR], [1, HG]], mao: [[0, L], A] }); joga(e, L, (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === HG), 'criatura não é alvo'); return alvoN(e, SR, 1)(p); });
  ok(naZona(e, 1, 'cemiterio').includes(SR), 'destruiu o artefato'); const o = objN(e, 0, L); igual(pt(e, o), [2, 1]); ok(kw(e, o, 'vigilancia'), 'vigilância');
  const d = cena({ campo: [[0, L]], mao: [A] }); M.avancar(d); const m0 = mao(d), m1 = mao(d, 1); ativa(d, L); resolveTudo(d, alvoJ(1)); igual([mao(d) - m0, mao(d, 1) - m1], [1, 1], 'cada um compra uma');
});
prova('Mangara, the Diplomat', 'vínculo com a vida; oponente ataca você com duas ou mais criaturas: compra 1; oponente conjura a segunda mágica do turno: compra 1', () => {
  const X = 'Mangara, the Diplomat'; const e = cena({ campo: [[0, X, { virada: true }], [1, GB], [1, HG]], mao: [[0, CD]] }); const o = objN(e, 0, X); igual(pt(e, o), [2, 4]); ok(kw(e, o, 'vinculoVida'), 'vínculo com a vida');
  doOponente(e, 'compra'); const m0 = mao(e); andaAte(e, 'principal2', semBloqueio()); igual(e.turno.ativo, 1, 'ainda no turno dele'); igual(vida(e, 0), 35, 'ele atacou com as duas'); igual(mao(e) - m0, 1, 'duas atacantes: compra 1');
  const u = cena({ campo: [[0, X, { virada: true }], [1, HG]], mao: [[0, CD]] }); doOponente(u, 'compra'); const u0 = mao(u); andaAte(u, 'principal2', semBloqueio()); igual(vida(u, 0), 37); igual(mao(u) - u0, 0, 'uma atacante só: nada');
  const s = cena({ campo: [[0, X]], mao: [[0, CD]] }); const s0 = mao(s); s.por(1, OR, { zona: 'mao' }); s.por(1, OR, { zona: 'mao' }); s.turno.ativo = 1; (s as any).perg = null; M.avancar(s);
  const dele = () => { if (!s.perg) M.avancar(s, (x: any) => !!x.perg); for (let g = 0; !s.pilha.length && s.perg && g < 20; g++) { const k = s.perg.j === 1 ? s.perg.ops.findIndex((q: any) => q.a === 'conjurar' && s.objs[q.id].n === OR) : -1; M.responder(s, k >= 0 ? k : s.perg.ops.findIndex((q: any) => q.a === 'passar'), (x: any) => x.pilha.length > 0); }
    ok(s.pilha.length, 'ele conjurou'); if (!s.perg) M.avancar(s, (x: any) => !!x.perg || !x.pilha.length); for (let g = 0; s.pilha.length && s.perg && g < 20; g++) M.responder(s, s.perg.ops.findIndex((q: any) => q.a === 'passar'), (x: any) => !x.pilha.length); igual(s.turno.ativo, 1, 'ainda no turno dele'); };
  dele(); igual(mao(s) - s0, 0, 'primeira mágica dele: nada'); dele(); igual(mao(s) - s0, 1, 'segunda mágica dele: compra 1');
});
prova('Selvala, Explorer Returned', 'parlamentar — {T}: cada jogador revela o topo do grimório; para cada não-terreno revelado, {G} e 1 de vida; depois cada jogador compra uma carta', () => {
  const X = 'Selvala, Explorer Returned'; const e = cena({ campo: [[0, X]], mao: [A] }); igual(pt(e, objN(e, 0, X)), [2, 4]); noGrim(e, GB, 0); noGrim(e, GB, 1); M.avancar(e); const m0 = mao(e), m1 = mao(e, 1); e.cfg.log = true; ativa(e, X); resolveTudo(e);
  igual(vida(e, 0), 42, 'dois não-terrenos: +2'); igual([mao(e) - m0, mao(e, 1) - m1], [1, 1], 'cada um compra'); ok(e.log.some((l: string) => /recebe GG/.test(l)) || /"G":2/.test(reserva(e)), '{G}{G}: ' + reserva(e));
  const t = cena({ campo: [[0, X]], mao: [A] }); noGrim(t, GB, 1); M.avancar(t); ativa(t, X); resolveTudo(t); igual(vida(t, 0), 41, 'o meu topo é terreno: só +1');
});
prova('Triskaidekaphile', 'sem tamanho máximo de mão; sua manutenção com exatamente treze cartas na mão: você vence; {3}{U}: compra 1', () => {
  const X = 'Triskaidekaphile'; const e = cena({ campo: [[0, X, { virada: true }], ...terrenos(4, 0, 'Island')], mao: Array(12).fill([0, CD]) }); igual(pt(e, objN(e, 0, X)), [1, 3]); M.avancar(e); ativa(e, X); resolveTudo(e); igual(mao(e), 13, '{3}{U}: comprou a 13ª');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); igual(mao(e), 13, 'sem tamanho máximo: não descartou na limpeza'); ok(!e.fim, 'ainda não acabou'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); if (!e.fim) { M.avancar(e); resolveTudo(e); }
  ok(e.fim, 'treze cartas na minha manutenção: fim de jogo'); ok(!e.jogs[0].perdeu && (e.jogs[1].perdeu || e.fim.vencedor === 0 || e.fim.v === 0), 'eu venci: ' + JSON.stringify(e.fim));
});
reprovada('Communal Brewing', 'entra: os oponentes alvo compram uma carta cada; um marcador de ingrediente mais um por carta comprada; criatura que você conjura entra com X marcadores +1/+1 a mais, X = ingredientes', 'o oponente alvo compra a carta, mas o encantamento fica com 1 marcador de ingrediente (esperado 2): o {conta: {de: resultado}} do 3º efeito não enxerga a compra (o 2º efeito, marcador, fica no meio)', () => {
  const X = 'Communal Brewing'; const e = cena({ campo: terrenos(5, 0, 'Forest'), mao: [[0, X], [0, GB], A] }); const m1 = mao(e, 1); joga(e, X, ou(alvoJ(1), (p: any) => p.ops.findIndex((o: any) => o.a === 'pronto'))); igual(mao(e, 1) - m1, 1, 'o oponente comprou'); igual(marc(objN(e, 0, X), 'ingredient'), 2, '1 + 1 carta');
  joga(e, GB); igual(mais1(bears(e)), 2, 'o Urso entra com dois marcadores');
});
prova('Gleaming Splendor', 'oponente compra a segunda carta do turno: você cria um Tesouro; {2}{W}: dois jogadores alvo compram uma carta cada', () => {
  const X = 'Gleaming Splendor'; const e = cena({ campo: [[0, X], ...terrenos(3, 0, 'Plains')], mao: [A] }); M.avancar(e); opCompra(e, 1); igual(tesouros(e).length, 0, 'primeira compra dele: nada'); opCompra(e, 1); igual(tesouros(e).length, 1, 'segunda: um Tesouro'); opCompra(e, 1); igual(tesouros(e).length, 1, 'terceira: nada');
  const m0 = mao(e), m1 = mao(e, 1); ativa(e, X); resolveTudo(e, ou(alvoJ(0), alvoJ(1))); igual([mao(e) - m0, mao(e, 1) - m1], [1, 1], 'os dois alvos compram');
});
prova('On the Trail', 'você compra a segunda carta do turno: pode pôr um card de terreno da mão no campo virado', () => {
  const X = 'On the Trail'; const e = cena({ campo: [[0, X], ...terrenos(3, 0, 'Island')], mao: [[0, DV], [0, 'Forest'], [0, CD]] }); joga(e, DV, ou(sim, pega(e, 'Forest'))); const f = objN(e, 0, 'Forest'); ok(f, 'a Floresta foi para o campo'); ok(f.virada, 'virada');
  const u = cena({ campo: [[0, X], [0, 'Island']], mao: [[0, 'Opt'], [0, 'Forest'], [0, CD]] }); joga(u, 'Opt', ou(sim, pega(u, 'Forest'), (p: any) => p.tipo === 'videncia' ? 0 : -1)); ok(!objN(u, 0, 'Forest'), 'uma compra só: nada');
});
prova('Wizard Class', 'sem tamanho máximo de mão; {2}{U}: nível 2, compra duas; {4}{U}: nível 3, você compra uma carta: um marcador +1/+1 na criatura alvo sua', () => {
  const X = 'Wizard Class'; const e = cena({ campo: [[0, X], [0, GB], [1, HG], ...terrenos(8, 0, 'Island')], mao: [A] }); M.avancar(e); const m0 = mao(e); ativa(e, X); resolveTudo(e, alvoN(e, GB, 0)); igual(mao(e) - m0, 2, 'nível 2: compra duas'); igual(mais1(bears(e)), 0, 'ainda sem o nível 3');
  ativa(e, X); resolveTudo(e, alvoN(e, GB, 0)); M.comprar(e, 0, 1); segue(e); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].ctrl === 1), 'só criatura minha'); return alvoN(e, GB, 0)(p); }); igual(mais1(bears(e)), 1, 'nível 3: comprei, marcador');
});
prova("Long River's Pull", 'presente: uma carta; anula a mágica de criatura alvo; com o presente prometido, anula a mágica alvo e o oponente compra uma carta antes', () => {
  const X = "Long River's Pull"; const e = cena({ campo: terrenos(2, 0, 'Island'), mao: [[0, X]] }); oponenteConjura(e, OR, 0); const m1 = mao(e, 1); conj(e, X); resolveTudo(e, loga(ou((p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !o.v?.presente) : -1, umAlvo)));
  ok(naZona(e, 1, 'cemiterio').includes(OR), 'mágica de criatura anulada'); igual(mao(e, 1) - m1, 0, 'sem presente o oponente não compra');
  const g = cena({ campo: terrenos(2, 0, 'Island'), mao: [[0, X]] }); oponenteConjura(g, DV, 3); const g1 = mao(g, 1); conj(g, X); resolveTudo(g, loga(ou((p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !!o.v?.presente) : -1, umAlvo)));
  ok(naZona(g, 1, 'cemiterio').includes(DV), 'com presente anula não-criatura'); igual(mao(g, 1) - g1, 1, 'e o oponente compra só a carta do presente (a Divination não resolve)');
});
reprovada('Peerless Recycling', 'presente: uma carta; devolve o card de permanente alvo do seu cemitério à mão; com o presente, devolve dois e o oponente compra uma carta', 'com o presente, o segundo alvo oferece de novo o card já escolhido no primeiro (dois alvos têm de ser cards diferentes): falta diferenteDe no 2º alvo do banco. Sem presente passa; com presente e alvos diferentes não conferi', () => {
  const X = 'Peerless Recycling'; const mk = () => { const c = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, X], A] }); noCemit(c, GB); noCemit(c, HG); noCemit(c, GG); return c; };
  const e = mk(); const m1 = mao(e, 1); M.avancar(e); conj(e, X); resolveTudo(e, loga(ou((p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !o.v?.presente) : -1, (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === GG), 'mágica instantânea não é card de permanente'); return alvoN(e, GB)(p); })));
  ok(naZona(e, 0, 'mao').includes(GB) && !naZona(e, 0, 'mao').includes(HG), 'sem presente: um só'); igual(mao(e, 1) - m1, 0);
  const g = mk(); const g1 = mao(g, 1); M.avancar(g); conj(g, X); let n = 0; resolveTudo(g, loga(ou((p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !!o.v?.presente) : -1, (p: any) => { if (p.tipo !== 'alvo') return -1; if (n++ === 0) return alvoN(g, GB)(p); ok(alvoN(g, GB)(p) < 0, 'o segundo alvo não pode ser o mesmo card'); return alvoN(g, HG)(p); }))); ok(naZona(g, 0, 'mao').includes(GB) && naZona(g, 0, 'mao').includes(HG), 'com presente: os dois'); igual(mao(g, 1) - g1, 1, 'o oponente compra');
});
prova('Tamiyo, Field Researcher', '+1: até duas criaturas alvo; até seu próximo turno, quando uma delas causa dano de combate você compra 1; −2: vira até duas permanentes não-terreno alvo, que não desviram na próxima etapa de desvirar do controlador (o −7 não foi provado)', () => {
  const T = 'Tamiyo, Field Researcher'; const e = cena({ campo: [[0, T], [0, GB]], mao: [[0, CD]] }); M.avancar(e); const l0 = marc(objN(e, 0, T), 'loyalty') || objN(e, 0, T).leal; ativa(e, T, 0); resolveTudo(e, ou(alvoN(e, GB, 0), (p: any) => p.ops.findIndex((o: any) => o.a === 'pronto')));
  const m0 = mao(e); ataca(e, [GB]); igual(vida(e, 1), 38); igual(mao(e) - m0, 1, 'o Urso causou dano de combate: compra 1'); ok(l0 === undefined || (marc(objN(e, 0, T), 'loyalty') || objN(e, 0, T).leal) === l0 + 1, '+1 de lealdade');
  const d = cena({ campo: [[0, T], [1, HG], [1, SR], [1, 'Island']], mao: [[0, CD]] }); M.avancar(d); ativa(d, T, 1); resolveTudo(d, (p: any) => { if (p.tipo !== 'alvo') return -1; ok(!p.ops.some((o: any) => o.o !== undefined && d.objs[o.o].n === 'Island'), 'terreno não é alvo'); const k = ou(alvoN(d, HG, 1), alvoN(d, SR, 1))(p); return k >= 0 && !d.objs[p.ops[k].o].virada ? k : alvoN(d, SR, 1)(p); });
  ok(objN(d, 1, HG).virada && objN(d, 1, SR).virada, 'os dois viraram'); andaAte(d, 'manutencao'); igual(d.turno.ativo, 1, 'turno do oponente'); ok(objN(d, 1, HG).virada && objN(d, 1, SR).virada, 'não desviraram na etapa de desvirar dele');
});
prova('Promise of Loyalty', 'cada jogador põe um marcador de juramento numa criatura sua e sacrifica as outras; elas não podem atacar você enquanto tiverem o marcador', () => {
  const X = 'Promise of Loyalty'; const e = cena({ campo: [...terrenos(5, 0, 'Plains'), [0, GB], [0, HG], [1, GB], [1, HG]], mao: [[0, X], [0, CD]] }); joga(e, X, escolhe(e, GB)); igual(criaturas(e, 0), [HG], 'sacrifico o Urso e fico com o Gigante'); igual(criaturas(e, 1).length, 1, 'ele fica com uma');
  const dele = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.ctrl === 1 && M.temTipo(e, o, 'Creature')); igual([marc(objN(e, 0, HG), 'vow'), marc(dele, 'vow')], [1, 1], 'marcador de juramento'); objN(e, 0, HG).virada = true;
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 0), 40, 'a criatura dele não me ataca');
});
prova('Tempt with Discovery', 'oferta tentadora: você procura um terreno e põe no campo; cada oponente pode fazer o mesmo; para cada um que fizer, você procura outro', () => {
  const X = 'Tempt with Discovery'; const mk = () => cena({ campo: [...terrenos(4, 0, 'Forest'), [1, 'Island']], mao: [[0, X], A] }); const busca = (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.a === 'buscar') : -1;
  const e = mk(); joga(e, X, ou((p: any) => p.tipo === 'talvez' ? 0 : -1, busca)); igual([terras(e, 0).length, terras(e, 1).length], [6, 2], 'ele aceita: eu dois terrenos, ele um');
  const n = mk(); joga(n, X, ou((p: any) => p.tipo === 'talvez' ? 1 : -1, (p: any) => p.tipo === 'buscar' && p.j === 1 ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1, busca)); igual([terras(n, 0).length, terras(n, 1).length], [5, 1], 'ele recusa: só o meu');
});
prova('Xyris, the Writhing Storm', 'voar; oponente compra uma carta que não a primeira da etapa de compra dele: cria uma Cobra 1/1 verde; Xyris causa dano de combate a um jogador: você e ele compram essa quantidade', () => {
  const X = 'Xyris, the Writhing Storm'; const e = cena({ campo: [[0, X]], mao: [[0, CD], A] }); const o = objN(e, 0, X); igual(pt(e, o), [3, 5]); ok(kw(e, o, 'voar'), 'voar'); M.avancar(e); opCompra(e, 1); let f = fichas(e); igual(f.length, 1, 'compra dele fora da etapa de compra: uma Cobra');
  igual(pt(e, f[0]), [1, 1]); igual(M.coresEntre(e, [f[0]]), ['G']); ok(sub(e, f[0]).includes('Snake'), 'Cobra'); f.forEach((s: any) => { s.virada = true; }); const m0 = mao(e), m1 = mao(e, 1); ataca(e, [X]); igual(vida(e, 1), 37); igual([mao(e) - m0, mao(e, 1) - m1], [3, 3], '3 de dano: cada um compra três');
  igual(fichas(e).length, 4, 'três compras dele: mais três Cobras'); const g = fichas(e).length; andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1, 'turno do oponente, depois da compra dele'); igual(fichas(e).length, g, 'a primeira da etapa de compra não conta');
});
prova('Mikokoro, Center of the Sea', '{T}: {C}; {2},{T}: cada jogador compra uma carta', () => {
  const X = 'Mikokoro, Center of the Sea'; const e = cena({ campo: [[0, X], ...terrenos(2, 0, 'Wastes')], mao: [A] }); ok(soC(pacotes(e, objN(e, 0, X)), 1), '{C}'); M.avancar(e); const m0 = mao(e), m1 = mao(e, 1); ativa(e, X); resolveTudo(e); igual([mao(e) - m0, mao(e, 1) - m1], [1, 1]);
});
prova('Adrix and Nev, Twincasters', 'resguardo {2}; uma ou mais fichas seriam criadas sob seu controle: cria o dobro', () => {
  const X = 'Adrix and Nev, Twincasters'; const e = cena({ campo: [[0, X], [0, PV, { virada: true }], ...terrenos(4, 0, 'Plains')], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [2, 2]); ok(kw(e, o, 'resguardo'), 'resguardo'); M.avancar(e); ativa(e, PV); resolveTudo(e); igual(fichas(e).length, 2, 'um Soldado vira dois');
  const w = cena({ campo: [[0, X]] }); oponenteMira(w, 'Shock', 'Mountain', 1, ou(alvoN(w, X, 0), paga)); igual(objN(w, 0, X).dano, 0, 'resguardo: sem {2} é anulada'); const c = cena({ campo: [[1, X], [0, PV, { virada: true }], ...terrenos(4, 0, 'Plains')], mao: [A] }); M.avancar(c); ativa(c, PV); resolveTudo(c); igual(fichas(c).length, 1, 'o do oponente não dobra as minhas');
});
prova('Edric, Spymaster of Trest', 'uma criatura causa dano de combate a um oponente seu: o controlador dela pode comprar uma carta', () => {
  const X = 'Edric, Spymaster of Trest'; const e = cena({ campo: [[0, X], [0, GB]], mao: [[0, CD]] }); igual(pt(e, objN(e, 0, X)), [2, 2]); const m0 = mao(e); ataca(e, [X, GB], sim); igual(mao(e) - m0, 2, 'duas criaturas causaram dano: duas cartas');
  const o = cena({ campo: [[0, X, { virada: true }], [1, GB]], mao: [[0, CD]] }); doOponente(o, 'principal1'); const o0 = mao(o), o1 = mao(o, 1); andaAte(o, 'principal2', semBloqueio(sim)); igual(vida(o, 0), 38, 'ele me atacou'); igual([mao(o) - o0, mao(o, 1) - o1], [0, 0], 'dano em mim não é dano em oponente meu');
});

// ---------- encantamentos ----------
reprovada('Anikthea, Hand of Erebos', 'ameaçar; outras criaturas encantamento suas têm ameaçar; entra ou ataca: exila até um card de encantamento não-Aura alvo do seu cemitério e cria uma cópia que é também criatura Zumbi 3/3 preta', 'a ficha cópia da Asceticism sai só com o tipo Creature (perde Enchantment): o token {copiaDe, tipos: [Creature]} troca os tipos em vez de somar ("in addition to its other types")', () => {
  const X = 'Anikthea, Hand of Erebos', SC = 'Spirited Companion'; const e = cena({ campo: [[0, X], [0, SC, { virada: true }], [0, GB, { virada: true }]], mao: [[0, CD]] }); const o = objN(e, 0, X); igual(pt(e, o), [4, 4]); igual([kw(e, o, 'ameaca'), kw(e, objN(e, 0, SC), 'ameaca'), kw(e, bears(e), 'ameaca')], [true, true, false]);
  noCemit(e, AS); ataca(e, [X], umAlvo); ok(naZona(e, 0, 'exilio').includes(AS), 'o card é exilado'); const f = fichas(e); igual(f.length, 1, 'uma ficha'); igual(f[0].n, AS); ok(M.temTipo(e, f[0], 'Enchantment') && M.temTipo(e, f[0], 'Creature') && sub(e, f[0]).includes('Zombie'), 'encantamento e criatura Zumbi: ' + JSON.stringify([M.dadoDe(e, f[0]).tipos, sub(e, f[0]), pt(e, f[0]), M.coresEntre(e, [f[0]])]));
  igual(pt(e, f[0]), [3, 3]); ok(M.coresEntre(e, [f[0]]).includes('B'), 'preta'); ok(kw(e, bears(e), 'antimagia'), 'a cópia funciona como Asceticism');
  const s = cena({ campo: terrenos(2, 0, 'Plains').concat(terrenos(2, 0, 'Swamp'), terrenos(1, 0, 'Forest')), mao: [[0, X], [0, CD]] }); noCemit(s, AS); joga(s, X, umAlvo); igual(fichas(s).length, 1, 'ao entrar também');
});
prova('Calix, Guided by Fate', 'constelação: ele ou outro encantamento seu entra: um marcador +1/+1 na criatura alvo; ele ou criatura encantada sua causa dano de combate a jogador: pode criar uma cópia de um encantamento não-lendário seu, uma vez por turno', () => {
  const X = 'Calix, Guided by Fate'; const e = cena({ campo: [[0, X, { virada: true }], [0, GB, { virada: true }], ...terrenos(3, 0, 'Plains')], mao: [[0, GP], [0, CD]] }); igual(pt(e, objN(e, 0, X)), [2, 2]); joga(e, GP, alvoN(e, GB, 0)); igual(mais1(bears(e)), 1, 'encantamento entrou: marcador');
  const a = cena({ campo: [[0, X], [0, GP], [0, GB, { virada: true }]], mao: [[0, CD]] }); ataca(a, [X], ou(sim, escolhe(a, GP), alvoN(a, GB, 0))); igual(quantos(a, 0, GP), 2, 'Calix causou dano: cópia da Ghostly Prison'); igual(mais1(bears(a)), 1, 'a cópia entrando dispara a constelação'); igual(vida(a, 1), 38);
});
prova('Composer of Spring', 'constelação: um encantamento seu entra: pode pôr um card de terreno da mão no campo virado (com seis ou mais encantamentos, criatura ou terreno)', () => {
  const X = 'Composer of Spring'; const e = cena({ campo: [[0, X, { virada: true }], ...terrenos(3, 0, 'Plains')], mao: [[0, GP], [0, 'Forest'], [0, CD]] }); igual(pt(e, objN(e, 0, X)), [1, 3]); joga(e, GP, ou(sim, pega(e, 'Forest'))); const f = objN(e, 0, 'Forest'); ok(f && f.virada, 'a Floresta entra virada'); ok(!objN(e, 0, CD), 'com um encantamento só, criatura não');
  const s = cena({ campo: [[0, X, { virada: true }], [0, AS], [0, AS], [0, AC], [0, AC], [0, 'Aura Shards'], ...terrenos(3, 0, 'Plains')], mao: [[0, GP], [0, CD]] }); joga(s, GP, ou(sim, pega(s, CD))); const d = objN(s, 0, CD); ok(d && d.virada, 'seis encantamentos: o Dreadmaw entra virado');
});
prova("Demon of Fate's Design", 'voar, atropelar; uma vez em cada turno seu, pode conjurar um encantamento pagando vida igual ao valor de mana; {2}{B}, sacrifique outro encantamento: +X/+0, X = valor de mana dele', () => {
  const X = "Demon of Fate's Design"; const e = cena({ campo: [[0, X, { virada: true }]], mao: [[0, GP], [0, AC], [0, CD]] }); const o = objN(e, 0, X); igual(pt(e, o), [6, 6]); ok(kw(e, o, 'voar') && kw(e, o, 'atropelar'), 'voar e atropelar'); ok(podeConjurar(e, GP), 'sem mana: sai pagando vida');
  conj(e, GP); resolveTudo(e, loga((p: any) => p.tipo === 'opcao' ? Math.max(0, p.ops.findIndex((q: any) => q.v && Object.keys(q.v).length)) : -1)); ok(objN(e, 0, GP), 'entrou'); igual(vida(e, 0), 37, 'pagou 3 de vida'); ok(!podeConjurar(e, AC), 'só uma vez por turno');
  const s = cena({ campo: [[0, X], [0, AS], ...terrenos(3, 0, 'Swamp')], mao: [[0, CD]] }); M.avancar(s); ativa(s, X); resolveTudo(s, escolhe(s, AS)); ok(naZona(s, 0, 'cemiterio').includes(AS), 'sacrificou'); igual(pt(s, objN(s, 0, X)), [11, 6], '+5/+0');
});
prova('Ondu Spiritdancer', 'um encantamento seu entra: pode criar uma cópia dele, uma vez por turno', () => {
  const X = 'Ondu Spiritdancer'; const e = cena({ campo: [[0, X, { virada: true }], ...terrenos(4, 0, 'Plains')], mao: [[0, GP], [0, AC], [0, CD]] }); igual(pt(e, objN(e, 0, X)), [3, 3]); joga(e, GP, sim); igual(quantos(e, 0, GP), 2, 'cópia'); igual(fichas(e).length, 1, 'a cópia entrando não gera outra');
  joga(e, AC, sim); igual(quantos(e, 0, AC), 1, 'só uma vez por turno');
});
prova('Soaring Lightbringer', 'voar; outras criaturas encantamento suas têm voar; você ataca um jogador: cria um Lampejo 1/1 branco criatura encantamento virado e atacando esse jogador', () => {
  const X = 'Soaring Lightbringer', SC = 'Spirited Companion'; const e = cena({ campo: [[0, X], [0, SC, { virada: true }], [0, GB, { virada: true }]], mao: [[0, CD]] }); const o = objN(e, 0, X); igual(pt(e, o), [4, 5]); igual([kw(e, o, 'voar'), kw(e, objN(e, 0, SC), 'voar'), kw(e, bears(e), 'voar')], [true, true, false]);
  ataca(e, [X]); const f = fichas(e); igual(f.length, 1, 'uma ficha'); igual(pt(e, f[0]), [1, 1]); igual(M.coresEntre(e, [f[0]]), ['W']); ok(M.temTipo(e, f[0], 'Enchantment') && M.temTipo(e, f[0], 'Creature') && sub(e, f[0]).includes('Glimmer'), 'Lampejo criatura encantamento'); igual(vida(e, 1), 35, '4 + 1 da ficha atacando');
});
prova('Aura Shards', 'uma criatura sua entra: pode destruir o artefato ou encantamento alvo', () => {
  const X = 'Aura Shards'; const e = cena({ campo: [[0, X], ...terrenos(2, 0, 'Forest'), [1, SR], [1, HG]], mao: [[0, GB], [0, CD]] }); joga(e, GB, ou(sim, (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === HG), 'criatura não é alvo'); return alvoN(e, SR, 1)(p); })); ok(naZona(e, 1, 'cemiterio').includes(SR), 'destruiu');
});
prova('Binding the Old Gods', 'I: destrói a permanente não-terreno alvo de um oponente; II: procura um card de Floresta e põe no campo virado; III: suas criaturas ganham toque mortífero até o fim do turno', () => {
  const X = 'Binding the Old Gods'; const e = cena({ campo: [[0, 'Swamp'], [0, 'Forest'], ...terrenos(2, 0, 'Wastes'), [0, GB, { virada: true }], [1, SR]], mao: [[0, X], [0, CD]] }); joga(e, X, alvoN(e, SR, 1)); ok(naZona(e, 1, 'cemiterio').includes(SR), 'I: destruiu');
  noGrim(e, 'Forest'); noGrim(e, 'Wastes'); const t0 = terras(e).length; capitulo(e, (p: any) => p.tipo === 'buscar' ? pega(e, 'Forest')(p) : -1); igual(terras(e).length, t0 + 1, 'II: um terreno a mais'); igual(terras(e).filter((t: any) => t.n === 'Forest').length, 2, 'é Floresta'); ok(terras(e).some((t: any) => t.n === 'Forest' && t.virada), 'virada');
  capitulo(e); ok(kw(e, bears(e), 'toqueMortifero'), 'III: toque mortífero'); ok(naZona(e, 0, 'cemiterio').includes(X), 'sacrificada depois do III');
});
prova('Boon of the Spirit Realm', 'constelação: este ou outro encantamento seu entra: um marcador de bênção nele; suas criaturas ganham +1/+1 para cada marcador de bênção', () => {
  const X = 'Boon of the Spirit Realm'; const e = cena({ campo: [...terrenos(8, 0, 'Plains'), [0, GB, { virada: true }], [1, GB]], mao: [[0, X], [0, GP], [0, CD]] }); joga(e, X); igual(marc(objN(e, 0, X), 'blessing'), 1, 'ele mesmo entrando'); igual([pt(e, bears(e)), pt(e, bears(e, 1))], [[3, 3], [2, 2]]);
  joga(e, GP); igual(marc(objN(e, 0, X), 'blessing'), 2, 'outro encantamento'); igual(pt(e, bears(e)), [4, 4]);
});
prova('Cacophony Unleashed', 'entra, se foi conjurado: destrói todas as criaturas não-encantamento; este ou outro encantamento seu entra: até o fim do turno vira criatura lendária Pesadelo Deus 6/6 com ameaçar e toque mortífero', () => {
  const X = 'Cacophony Unleashed', SC = 'Spirited Companion'; const e = cena({ campo: [...terrenos(7, 0, 'Swamp'), [0, GB], [0, SC], [1, HG]], mao: [[0, X], [0, CD]] }); joga(e, X); ok(!bears(e) && !objN(e, 1, HG), 'criaturas não-encantamento destruídas'); ok(objN(e, 0, SC), 'a criatura encantamento fica');
  const o = objN(e, 0, X); ok(M.temTipo(e, o, 'Creature') && M.temTipo(e, o, 'Enchantment'), 'virou criatura e continua encantamento'); igual(pt(e, o), [6, 6]); ok(kw(e, o, 'ameaca') && kw(e, o, 'toqueMortifero'), 'ameaçar e toque mortífero'); ok(['Nightmare', 'God'].every(t => sub(e, o).includes(t)), 'Pesadelo Deus');
  andaAte(e, 'manutencao'); ok(!M.temTipo(e, o, 'Creature'), 'no turno seguinte não é mais criatura');
});
prova('Grasp of Fate', 'entra: para cada oponente, exila até uma permanente não-terreno alvo dele até este encantamento sair do campo', () => {
  const X = 'Grasp of Fate'; const e = cena({ campo: [...terrenos(3, 0, 'Plains'), ...terrenos(2, 0, 'Forest'), [1, HG], [1, 'Island']], mao: [[0, X], [0, 'Naturalize'], [0, CD]] });
  joga(e, X, (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === 'Island'), 'terreno não é alvo'); return alvoN(e, HG, 1)(p); }); ok(naZona(e, 1, 'exilio').includes(HG), 'exilada'); joga(e, 'Naturalize', alvoN(e, X, 0)); ok(objN(e, 1, HG), 'o encantamento saiu: o Gigante volta');
});
prova('Song of the Worldsoul', 'você conjura uma mágica: povoar (cria uma cópia de uma ficha de criatura sua)', () => {
  const X = 'Song of the Worldsoul'; const e = cena({ campo: [[0, X], [0, PV, { virada: true }], ...terrenos(4, 0, 'Plains')], mao: [[0, OR], [0, CD]] }); M.avancar(e); ativa(e, PV); resolveTudo(e); igual(fichas(e).length, 1, 'habilidade não é mágica'); joga(e, OR, umAlvo); const f = fichas(e); igual(f.length, 2, 'povoou');
  ok(f.every((o: any) => sub(e, o).includes('Soldier')), 'cópia do Soldado'); const s = cena({ campo: [[0, X]], mao: [[0, OR], [0, CD]] }); joga(s, OR); igual(fichas(s).length, 0, 'sem ficha: nada');
});
prova('Starfield of Nyx', 'sua manutenção: pode devolver o card de encantamento alvo do seu cemitério ao campo; com cinco ou mais encantamentos, cada outro encantamento não-Aura seu é criatura com P/R base iguais ao valor de mana', () => {
  const X = 'Starfield of Nyx'; const e = cena({ campo: [[0, X], [0, AS], [0, GP], [0, 'Aura Shards'], [0, 'Warstorm Surge']], mao: [[0, CD]] }); M.avancar(e); const a = objN(e, 0, AS); ok(M.temTipo(e, a, 'Creature') && M.temTipo(e, a, 'Enchantment'), 'cinco encantamentos: Asceticism é criatura');
  igual([pt(e, a), pt(e, objN(e, 0, GP)), pt(e, objN(e, 0, 'Warstorm Surge'))], [[5, 5], [3, 3], [6, 6]], 'P/R = valor de mana'); ok(!M.temTipo(e, objN(e, 0, X), 'Creature'), 'ela mesma não');
  const GW = 'Gruul War Chant'; const q = cena({ campo: [[0, X], [0, AS], [0, GP], [0, AC]], mao: [[0, CD], A] }); M.avancar(q); ok(!M.temTipo(q, objN(q, 0, AS), 'Creature'), 'com quatro não'); noCemit(q, GW); noCemit(q, GB); meuProximo(q, 'principal1', ou(sim, (p: any) => { if (p.tipo === 'alvo') ok(alvoN(q, GB)(p) < 0, 'criatura do cemitério não é alvo'); return alvoN(q, GW)(p); })); ok(objN(q, 0, GW), 'manutenção: o encantamento volta do cemitério');
  ok(M.temTipo(q, objN(q, 0, AS), 'Creature'), 'e agora são cinco');
});
prova('Teleportation Circle', 'sua etapa final: exila até um artefato ou criatura alvo seu e devolve ao campo sob o controle do dono', () => {
  const X = 'Teleportation Circle'; const e = cena({ campo: [[0, X], [0, HH, { virada: true }], [1, HG]], mao: [[0, CD]] }); const id0 = objN(e, 0, HH).id; const m0 = mao(e);
  passoFinal(e, (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].ctrl === 1), 'só permanente minha'); return alvoN(e, HH, 0)(p); }); ok(objN(e, 0, HH), 'voltou ao campo'); ok(objN(e, 0, HH).id !== id0 || !objN(e, 0, HH).virada, 'é um objeto novo (desvirado)'); igual(mao(e) - m0, 1, 'o Hunter entrou de novo: compra 1');
});
prova('The Eldest Reborn', 'I: cada oponente sacrifica uma criatura ou planeswalker; II: cada oponente descarta uma carta; III: põe o card de criatura ou planeswalker alvo de um cemitério no campo sob seu controle', () => {
  const X = 'The Eldest Reborn'; const e = cena({ campo: [...terrenos(5, 0, 'Swamp'), [1, HG]], mao: [[0, X], [0, CD]] }); e.por(1, GG, { zona: 'mao' }); joga(e, X); ok(naZona(e, 1, 'cemiterio').includes(HG), 'I: ele sacrificou o Gigante');
  const m1 = mao(e, 1), c1 = naZona(e, 1, 'cemiterio').length; capitulo(e); igual(naZona(e, 1, 'cemiterio').length - c1, 1, 'II: ele descartou uma'); ok(mao(e, 1) <= m1, 'a mão dele não cresceu');
  capitulo(e, alvoN(e, HG)); ok(objN(e, 0, HG), 'III: o Gigante dele vem para o meu campo'); ok(naZona(e, 0, 'cemiterio').includes(X), 'sacrificada depois do III');
});
