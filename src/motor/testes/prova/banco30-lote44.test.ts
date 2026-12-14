// src/motor/testes/prova/banco30-lote44.test.ts — T69 lote 44: banco de 30 por frequência (tritões que faltavam: Vodalian Hexcatcher, Tributary
// Instructor, Zegana Utopian Speaker, Topography Tracker, Deeproot Pilgrimage, Deeproot Waters, Kindred Discovery, Merrow Commerce, Reflections of
// Littjara, Simic Ascendancy, Aetherize, Quandrix Command, Rapid Hybridization, Bygone Marvels, Raise the Palisade, Ravenform, Wave Goodbye; anjos e
// demônios da Kaalia: Kaalia of the Vast, Angel of Despair, Angel of Serenity, Archfiend of Depravity, Archfiend of Despair, Gisela Blade of
// Goldnight, Hellkite Tyrant, Kaalia Zenith Seeker, Liesa, Lord of the Void, Master of Cruelties).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes (terreno básico).
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1. Tritão "de apoio": Kiora's Follower (2/2).
import { appendFileSync } from 'node:fs';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG44;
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
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(loga(f))); };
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

// ---------- tritões (resto) ----------
prova('Vodalian Hexcatcher', 'lampejo; outros Tritões seus +1/+1; sacrifique um Tritão: anule a mágica não-criatura alvo a menos que o controlador pague {1}', () => {
  const l = cena({ campo: [...terrenos(2, 0, 'Island')], mao: [[0, 'Vodalian Hexcatcher']] }); turnoDele(l); ok(temOp(l, 'conjurar', 'Vodalian Hexcatcher'), 'lampejo: sai no turno dele'); conj(l, 'Vodalian Hexcatcher'); resolveTudo(l); ok(objN(l, 0, 'Vodalian Hexcatcher'), 'entrou');
  const t = cena({ campo: [[0, 'Vodalian Hexcatcher'], [0, KF], [0, 'Grizzly Bears'], [1, KF]], mao: [A] }); M.avancar(t);
  igual([pt(t, objN(t, 0, KF)), pt(t, bears(t)), pt(t, objN(t, 1, KF))], [[3, 3], [2, 2], [2, 2]], 'só os meus outros Tritões'); const base = M.dadoDe(t, objN(t, 0, 'Vodalian Hexcatcher')).pt; igual(pt(t, objN(t, 0, 'Vodalian Hexcatcher')), base, 'ela mesma não');
  const sacr = (e: any) => { ativa(e, 'Vodalian Hexcatcher'); resolveTudo(e, loga(ou(umAlvo, paga, pega(e, KF, 0)))); };
  const e = cena({ campo: [[0, 'Vodalian Hexcatcher'], [0, KF]] }); oponenteConjura(e, 'Divination', 3); const m1 = mao(e, 1); sacr(e);
  ok(naZona(e, 0, 'cemiterio').includes(KF), 'Tritão sacrificado'); ok(naZona(e, 1, 'cemiterio').includes('Divination'), 'sem {1}: anulada'); igual(mao(e, 1), m1, 'não comprou');
  const p = cena({ campo: [[0, 'Vodalian Hexcatcher'], [0, KF]] }); oponenteConjura(p, 'Divination', 4); const m2 = mao(p, 1); sacr(p); igual(mao(p, 1), m2 + 2, 'pagou {1}: resolve e compra 2'); igual(p.campo.filter((i: number) => p.objs[i].ctrl === 1 && p.objs[i].virada).length, 4, '4 Ilhas viradas');
  const c = cena({ campo: [[0, 'Vodalian Hexcatcher'], [0, KF]] }); oponenteConjura(c, 'Merfolk Sovereign', 3); if (temAtivar(c, 'Vodalian Hexcatcher')) { ativa(c, 'Vodalian Hexcatcher'); ok(!c.perg || c.perg.tipo !== 'alvo' || !c.perg.ops.length, 'mágica de criatura não é alvo'); }
});
prova('Tributary Instructor', 'mentor; criatura sua com marcador +1/+1 morre: compra 1', () => {
  const e = cena({ campo: [[0, 'Tributary Instructor'], [0, 'Grizzly Bears']] }); ataca(e, ['Tributary Instructor', 'Grizzly Bears'], alvoN(e, 'Grizzly Bears')); igual(mais1(bears(e)), 1, 'mentor: +1/+1 no Urso'); igual(mais1(objN(e, 0, 'Tributary Instructor')), 0); igual(vida(e, 1), 33, '4 + 3');
  const m = cena({ campo: [[0, 'Tributary Instructor'], [0, 'Grizzly Bears', { obj: { marc: { '+1/+1': 1 } } }], ...terrenos(3, 0, 'Swamp')], mao: [[0, 'Murder'], A] }); const m0 = mao(m); joga(m, 'Murder', alvoN(m, 'Grizzly Bears')); igual(mao(m) - m0, 0, 'com marcador: −Murder +1 carta');
  const c = cena({ campo: [[0, 'Tributary Instructor'], [0, 'Grizzly Bears'], ...terrenos(3, 0, 'Swamp')], mao: [[0, 'Murder'], A] }); const c0 = mao(c); joga(c, 'Murder', alvoN(c, 'Grizzly Bears')); igual(mao(c) - c0, -1, 'sem marcador não compra');
});
prova('Zegana, Utopian Speaker', 'entra: se você controla outra criatura com +1/+1, compra 1; {4}{G}{U}: adaptar 4; suas criaturas com +1/+1 têm atropelar', () => {
  const Z = 'Zegana, Utopian Speaker', ts: any[] = [[0, 'Forest'], [0, 'Island'], ...terrenos(4, 0, 'Wastes')];
  const e = cena({ campo: [...ts, [0, 'Grizzly Bears', { obj: { marc: { '+1/+1': 1 } } }], [0, 'Hill Giant']], mao: [[0, Z], A] }); const m0 = mao(e); joga(e, Z); igual(mao(e) - m0, 0, '−Zegana +1 carta');
  ok(M.temKw(e, bears(e), 'atropelar'), 'Urso com marcador atropela'); ok(!M.temKw(e, objN(e, 0, 'Hill Giant'), 'atropelar') && !M.temKw(e, objN(e, 0, Z), 'atropelar'), 'sem marcador não');
  const s = cena({ campo: [...ts, [0, 'Grizzly Bears']], mao: [[0, Z], A] }); const s0 = mao(s); joga(s, Z); igual(mao(s) - s0, -1, 'sem outra com marcador não compra');
  const a = cena({ campo: [...ts, [0, Z]], mao: [A] }); M.avancar(a); ativa(a, Z); resolveTudo(a); igual(mais1(objN(a, 0, Z)), 4, 'adaptar 4'); igual(pt(a, objN(a, 0, Z)), [8, 8]); ok(M.temKw(a, objN(a, 0, Z), 'atropelar'), 'e atropela');
  const d = cena({ campo: [...ts, [0, Z, { obj: { marc: { '+1/+1': 1 } } }]], mao: [A] }); M.avancar(d); if (temAtivar(d, Z)) { ativa(d, Z); resolveTudo(d); } igual(mais1(objN(d, 0, Z)), 1, 'já com marcador: adaptar não põe');
});
prova('Topography Tracker', 'entra: ficha de Mapa; criatura sua que exploraria explora e depois explora de novo', () => {
  const T = 'Topography Tracker'; const e = cena({ campo: [...terrenos(4, 0, 'Forest')], mao: [[0, T], A] }); joga(e, T); const f = fichas(e); igual(f.length, 1, 'um Mapa'); ok(M.temTipo(e, f[0], 'Artifact') && /Map/.test(f[0].n), 'artefato Mapa: ' + f[0].n);
  const m0 = mao(e); ativa(e, f[0].n); resolveTudo(e, loga(alvoN(e, T))); igual(fichas(e).length, 0, 'Mapa sacrificado'); igual(mao(e) - m0, 2, 'explora duas vezes: dois terrenos do topo para a mão'); igual(mais1(objN(e, 0, T)), 0, 'terreno: sem marcador');
  const n = cena({ campo: [...terrenos(4, 0, 'Forest')], mao: [[0, T], A] }); joga(n, T); noGrim(n, 'Grizzly Bears'); noGrim(n, 'Grizzly Bears'); ativa(n, fichas(n)[0].n); resolveTudo(n, loga(alvoN(n, T))); igual(mais1(objN(n, 0, T)), 2, 'não-terreno duas vezes: dois marcadores');
});
prova('Deeproot Pilgrimage', 'um ou mais Tritões não-ficha seus ficam virados: cria um Tritão 1/1 azul com resistência a magia', () => {
  const e = cena({ campo: [[0, 'Deeproot Pilgrimage'], [0, KF], [0, 'Master of the Pearl Trident'], [0, 'Grizzly Bears']] }); ataca(e, [KF, 'Master of the Pearl Trident', 'Grizzly Bears']); const f = fichas(e); igual(f.length, 1, 'dois Tritões viraram juntos: uma ficha só');
  igual(pt(e, f[0]), [2, 2], '1/1 (+1/+1 do Master)'); igual(M.coresEntre(e, [f[0]]), ['U']); ok(M.temKw(e, f[0], 'antimagia'), 'resistência a magia'); ok((M.dadoDe(e, f[0]).sub || []).includes('Merfolk'), 'Tritão');
  const c = cena({ campo: [[0, 'Deeproot Pilgrimage'], [0, 'Grizzly Bears']] }); ataca(c, ['Grizzly Bears']); igual(fichas(c).length, 0, 'não-Tritão virado: nada');
  const a = cena({ campo: [[0, 'Deeproot Pilgrimage'], [0, KF], [0, 'Forest', { virada: true }]], mao: [A] }); M.avancar(a); ativa(a, KF); resolveTudo(a, alvoN(a, 'Forest')); igual(fichas(a).length, 1, 'virou pela habilidade: ficha');
});
prova('Deeproot Waters', 'você conjura mágica de Tritão: cria um Tritão 1/1 azul com resistência a magia', () => {
  const e = cena({ campo: [[0, 'Deeproot Waters'], [0, 'Forest'], [0, 'Island'], [0, 'Forest'], [0, 'Forest']], mao: [[0, KF], [0, 'Grizzly Bears'], A] }); joga(e, KF); const f = fichas(e); igual(f.length, 1, 'Tritão conjurado: ficha'); igual(pt(e, f[0]), [1, 1]); igual(M.coresEntre(e, [f[0]]), ['U']);
  ok(M.temKw(e, f[0], 'antimagia'), 'resistência a magia'); joga(e, 'Grizzly Bears'); igual(fichas(e).length, 1, 'Urso não dá ficha');
});
prova('Kindred Discovery', 'ao entrar escolha um tipo; criatura sua do tipo entra ou ataca: compra 1', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Island'), [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Kindred Discovery'], [0, KF], A] }); joga(e, 'Kindred Discovery', tipoEsc(/Merfolk/)); igual(objN(e, 0, 'Kindred Discovery').escolha, { tipo: 'Merfolk' });
  const m0 = mao(e); joga(e, KF); igual(mao(e) - m0, 0, 'Tritão entra: −1 +1');
  const a = cena({ campo: [[0, 'Kindred Discovery', esc('Merfolk')], [0, KF], [0, 'Grizzly Bears']] }); const a0 = mao(a); ataca(a, [KF, 'Grizzly Bears']); igual(mao(a) - a0, 1, 'só o Tritão atacando compra');
  const c = cena({ campo: [[0, 'Kindred Discovery', esc('Merfolk')], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears'], A] }); const c0 = mao(c); joga(c, 'Grizzly Bears'); igual(mao(c) - c0, -1, 'Urso entrando não compra');
});
prova('Merrow Commerce', 'no início da sua etapa final, desvire todos os Tritões que você controla', () => {
  const e = cena({ campo: [[0, 'Merrow Commerce'], [0, KF, { virada: true }], [0, 'Grizzly Bears', { virada: true }], [1, KF, { virada: true }]] }); passoFinal(e); igual(e.turno.ativo, 0, 'minha etapa final');
  ok(!objN(e, 0, KF).virada, 'meu Tritão desvira'); ok(bears(e).virada, 'Urso não'); ok(objN(e, 1, KF).virada, 'o do oponente não');
});
prova('Reflections of Littjara', 'ao entrar escolha um tipo; você conjura mágica do tipo: copia (cópia de permanente vira ficha)', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Island'), [0, 'Forest'], [0, 'Forest'], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Reflections of Littjara'], [0, KF], [0, 'Grizzly Bears'], A] }); joga(e, 'Reflections of Littjara', tipoEsc(/Merfolk/));
  joga(e, KF); igual(quantos(e, 0, KF), 2, 'Tritão + cópia'); igual(fichas(e).length, 1, 'a cópia é ficha'); igual(pt(e, fichas(e)[0]), [2, 2]); joga(e, 'Grizzly Bears'); igual(quantos(e, 0, 'Grizzly Bears'), 1, 'Urso não copia');
});
prova('Simic Ascendancy', '{1}{G}{U}: +1/+1 em criatura alvo sua; marcadores +1/+1 postos em criatura sua: tantos de crescimento nela; manutenção com 20+: você vence', () => {
  const S = 'Simic Ascendancy', cres = (e: any) => (objN(e, 0, S).marc as any)?.growth || 0;
  const e = cena({ campo: [[0, S], [0, 'Grizzly Bears'], [0, 'Forest'], [0, 'Island'], [0, 'Wastes']], mao: [A] }); M.avancar(e); ativa(e, S); resolveTudo(e, alvoN(e, 'Grizzly Bears')); igual(mais1(bears(e)), 1); igual(cres(e), 1, 'um de crescimento');
  const z = cena({ campo: [[0, S], [0, 'Zegana, Utopian Speaker'], [0, 'Forest'], [0, 'Island'], ...terrenos(4, 0, 'Wastes')], mao: [A] }); M.avancar(z); ativa(z, 'Zegana, Utopian Speaker'); resolveTudo(z); igual(cres(z), 4, 'adaptar 4: quatro de crescimento');
  const v = cena({ campo: [[0, S, { obj: { marc: { growth: 20 } } }]] }); andaAte(v, 'manutencao'); andaAte(v, 'compra'); andaAte(v, 'manutencao'); if (!v.fim) { M.avancar(v); resolveTudo(v); } ok(v.fim, 'com 20 vence'); ok(/"(vencedor|venceu|ganhou|v)":0|^0$/.test(JSON.stringify(v.fim)), 'quem vence sou eu: ' + JSON.stringify(v.fim));
  const n = cena({ campo: [[0, S, { obj: { marc: { growth: 19 } } }]] }); meuProximo(n, 'compra'); ok(!n.fim, 'com 19 não');
});
prova('Aetherize', 'devolve todas as criaturas atacantes às mãos dos donos', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Island'), [0, 'Grizzly Bears'], [0, 'Hill Giant'], [0, KF]], mao: [[0, 'Aetherize']] }); ate(e, 'atacar'); atacaCom(e, bears(e)); atacaCom(e, objN(e, 0, KF)); fecha(e, 'atacar');
  igual(e.turno.passo, 'atacantes', 'no passo de atacantes: ' + e.turno.passo); conj(e, 'Aetherize'); resolveTudo(e); igual(criaturas(e, 0), ['Hill Giant'], 'só quem não atacou fica'); ok(['Grizzly Bears', KF].every(n => naZona(e, 0, 'mao').includes(n)), 'atacantes na mão'); andaAte(e, 'principal2'); igual(vida(e, 1), 40);
});
prova('Quandrix Command', 'escolha dois: devolve criatura/planeswalker alvo à mão; anula artefato/encantamento; dois +1/+1 em criatura alvo; jogador embaralha até 3 cartas do cemitério (provados o 1º e o 3º)', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Island'], [0, 'Wastes'], [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, 'Quandrix Command'], A] }); let k = 0;
  joga(e, 'Quandrix Command', ou(modos(0, 2), (p: any) => p.tipo === 'alvo' ? (k++ === 0 ? alvoN(e, 'Hill Giant', 1)(p) : alvoN(e, 'Grizzly Bears', 0)(p)) : -1));
  ok(naZona(e, 1, 'mao').includes('Hill Giant'), 'Gigante volta à mão'); igual(mais1(bears(e)), 2, 'dois marcadores'); igual(pt(e, bears(e)), [4, 4]);
});
prova('Rapid Hybridization', 'destrói a criatura alvo (não regenera); o controlador dela cria um Sapo Lagarto 3/3 verde', () => {
  const e = cena({ campo: [[0, 'Island'], [1, 'Hill Giant']], mao: [[0, 'Rapid Hybridization'], A] }); joga(e, 'Rapid Hybridization', alvoN(e, 'Hill Giant', 1)); ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'), 'destruída');
  const f = fichas(e, 1); igual(f.length, 1, 'ficha para o controlador'); igual(fichas(e, 0).length, 0); igual(pt(e, f[0]), [3, 3]); igual(M.coresEntre(e, [f[0]]), ['G']); ok(['Frog', 'Lizard'].every(s => (M.dadoDe(e, f[0]).sub || []).includes(s)), 'Sapo Lagarto');
});
prova('Bygone Marvels', 'devolve carta de permanente alvo do seu cemitério à mão e se exila; descida 8 (8+ permanentes no cemitério ao conjurar): copia duas vezes, com alvos novos', () => {
  const e = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, 'Bygone Marvels'], A] }); noCemit(e, 'Grizzly Bears'); noCemit(e, 'Shock'); joga(e, 'Bygone Marvels', (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => e.objs[o.o]?.n === 'Shock'), 'mágica instantânea não é alvo'); return alvoN(e, 'Grizzly Bears')(p); });
  ok(naZona(e, 0, 'mao').includes('Grizzly Bears'), 'Urso na mão'); igual(naZona(e, 0, 'exilio'), ['Bygone Marvels'], 'ela se exila'); igual(naZona(e, 0, 'cemiterio'), ['Shock']);
  const d = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, 'Bygone Marvels'], A] }); for (const n of ['Grizzly Bears', 'Hill Giant', 'Serra Angel', 'Forest', 'Forest', 'Forest', 'Forest', 'Forest']) noCemit(d, n); const usados: number[] = [];
  joga(d, 'Bygone Marvels', ou(sim, (p: any) => { if (p.tipo !== 'alvo') return -1; const i = p.ops.findIndex((o: any) => o.o !== undefined && !usados.includes(o.o) && M.temTipo(d, d.objs[o.o], 'Creature')); if (i >= 0) usados.push(p.ops[i].o); return i; }));
  ok(['Grizzly Bears', 'Hill Giant', 'Serra Angel'].every(n => naZona(d, 0, 'mao').includes(n)), 'original + 2 cópias: três voltam: ' + naZona(d, 0, 'mao')); igual(naZona(d, 0, 'cemiterio').length, 5);
});
prova('Raise the Palisade', 'escolha um tipo de criatura; devolve às mãos dos donos todas as criaturas que não são do tipo', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Island'), [0, KF], [0, 'Grizzly Bears'], [1, 'Hill Giant'], [1, KF]], mao: [[0, 'Raise the Palisade'], A] }); joga(e, 'Raise the Palisade', tipoEsc(/Merfolk/));
  igual([criaturas(e, 0), criaturas(e, 1)], [[KF], [KF]], 'só os Tritões ficam'); ok(naZona(e, 0, 'mao').includes('Grizzly Bears') && naZona(e, 1, 'mao').includes('Hill Giant'), 'cada uma na mão do dono');
});
prova('Ravenform', 'exila o artefato ou criatura alvo; o controlador cria um Pássaro 1/1 azul com voar (prever não foi provado)', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), [1, 'Hill Giant'], [1, 'Forest']], mao: [[0, 'Ravenform'], A] }); joga(e, 'Ravenform', (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => e.objs[o.o]?.n === 'Forest'), 'terreno não é alvo'); return alvoN(e, 'Hill Giant', 1)(p); });
  ok(naZona(e, 1, 'exilio').includes('Hill Giant'), 'exilada'); const f = fichas(e, 1); igual(f.length, 1, 'Pássaro para o controlador'); igual(pt(e, f[0]), [1, 1]); igual(M.coresEntre(e, [f[0]]), ['U']); ok(M.temKw(e, f[0], 'voar'), 'voar');
  const a = cena({ campo: [...terrenos(3, 0, 'Island'), [1, 'Sol Ring']], mao: [[0, 'Ravenform'], A] }); joga(a, 'Ravenform', alvoN(a, 'Sol Ring', 1)); ok(naZona(a, 1, 'exilio').includes('Sol Ring'), 'artefato também'); igual(fichas(a, 1).length, 1);
});
prova('Wave Goodbye', 'devolve cada criatura sem marcador +1/+1 à mão do dono', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Island'), [0, 'Grizzly Bears', { obj: { marc: { '+1/+1': 1 } } }], [0, 'Hill Giant'], [1, KF], [1, 'Llanowar Elves', { obj: { marc: { '+1/+1': 2 } } }]], mao: [[0, 'Wave Goodbye'], A] }); joga(e, 'Wave Goodbye');
  igual([criaturas(e, 0), criaturas(e, 1)], [['Grizzly Bears'], ['Llanowar Elves']], 'só as com marcador ficam'); ok(naZona(e, 0, 'mao').includes('Hill Giant') && naZona(e, 1, 'mao').includes(KF), 'as outras na mão dos donos');
});

// ---------- anjos, demônios e dragões da Kaalia ----------
prova('Kaalia of the Vast', 'voar; ataca um oponente: você pode pôr um Anjo, Demônio ou Dragão da mão no campo, virado e atacando esse oponente', () => {
  const K = 'Kaalia of the Vast'; const e = cena({ campo: [[0, K]], mao: [[0, 'Serra Angel'], [0, 'Hill Giant']] }); ok(M.temKw(e, objN(e, 0, K), 'voar'), 'voar'); ataca(e, [K], ou(sim, pega(e, 'Serra Angel')));
  const s = objN(e, 0, 'Serra Angel'); ok(s, 'Anjo no campo'); ok(s.virada, 'virado'); igual(vida(e, 1), 34, '2 da Kaalia + 4 do Anjo atacando'); igual(naZona(e, 0, 'mao'), ['Hill Giant'], 'o Gigante fica na mão');
  const c = cena({ campo: [[0, K]], mao: [[0, 'Hill Giant']] }); ataca(c, [K], ou(sim, pega(c, 'Hill Giant'))); igual(vida(c, 1), 38); igual(naZona(c, 0, 'mao'), ['Hill Giant'], 'não-Anjo não entra');
  const d = cena({ campo: [[0, K]], mao: [[0, 'Dragon Mage'], [0, 'Rune-Scarred Demon']] }); ataca(d, [K], ou(sim, pega(d, 'Dragon Mage'), umAlvo)); ok(objN(d, 0, 'Dragon Mage') && !objN(d, 0, 'Rune-Scarred Demon'), 'um só: o Dragão');
});
prova('Angel of Despair', 'voar; entra: destrói a permanente alvo', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), ...terrenos(4, 0, 'Swamp'), [1, 'Sol Ring'], [1, 'Hill Giant']], mao: [[0, 'Angel of Despair'], A] }); joga(e, 'Angel of Despair', alvoN(e, 'Sol Ring', 1));
  ok(naZona(e, 1, 'cemiterio').includes('Sol Ring'), 'permanente destruída'); ok(objN(e, 1, 'Hill Giant'), 'só o alvo'); ok(M.temKw(e, objN(e, 0, 'Angel of Despair'), 'voar'), 'voar'); igual(pt(e, objN(e, 0, 'Angel of Despair')), [5, 5]);
});
prova('Angel of Serenity', 'voar; entra: pode exilar até três outras criaturas alvo do campo e/ou cartas de criatura de cemitérios; sai do campo: as exiladas voltam às mãos dos donos', () => {
  const S = 'Angel of Serenity'; const e = cena({ campo: [...terrenos(7, 0, 'Plains'), ...terrenos(3, 0, 'Swamp'), [1, 'Hill Giant'], [1, KF]], mao: [[0, S], [0, 'Murder'], A] }); noCemit(e, 'Grizzly Bears'); const usados: number[] = [];
  joga(e, S, ou(sim, (p: any) => { if (p.tipo !== 'alvo') return -1; ok(!p.ops.some((o: any) => e.objs[o.o]?.n === S), 'ela mesma não é alvo'); const i = p.ops.findIndex((o: any) => o.o !== undefined && !usados.includes(o.o)); if (i >= 0) usados.push(p.ops[i].o); return i; }));
  igual(criaturas(e, 1), [], 'as duas do oponente exiladas'); igual(naZona(e, 1, 'exilio').sort(), ['Hill Giant', KF].sort()); igual(naZona(e, 0, 'exilio'), ['Grizzly Bears'], 'e o Urso do meu cemitério');
  joga(e, 'Murder', alvoN(e, S, 0)); igual(naZona(e, 1, 'mao').filter((n: string) => n === 'Hill Giant' || n === KF).sort(), ['Hill Giant', KF].sort(), 'voltam à mão do dono'); ok(naZona(e, 0, 'mao').includes('Grizzly Bears'), 'o Urso à minha');
});
prova('Archfiend of Depravity', 'voar; no início da etapa final de cada oponente, ele escolhe até duas criaturas e sacrifica o resto', () => {
  const e = cena({ campo: [[0, 'Archfiend of Depravity'], [1, 'Grizzly Bears'], [1, 'Hill Giant'], [1, KF], [1, 'Llanowar Elves']] }); semAtacar(e); doOponente(e, 'manutencao'); igual(criaturas(e, 1).length, 4, 'na minha etapa final nada acontece');
  andaAte(e, 'final', semBloqueio()); M.avancar(e); resolveTudo(e); igual(criaturas(e, 1).length, 2, 'ficam duas'); igual(naZona(e, 1, 'cemiterio').length, 2, 'duas sacrificadas'); ok(objN(e, 0, 'Archfiend of Depravity'), 'as minhas não');
});
prova('Archfiend of Despair', 'voar; oponentes não ganham vida; no início de cada etapa final, cada oponente perde vida igual à que perdeu no turno', () => {
  const D = 'Archfiend of Despair'; const e = cena({ campo: [[0, D]] }); M.avancar(e); M.ganharVida(e, 1, 5); igual(vida(e, 1), 40, 'oponente não ganha vida'); M.ganharVida(e, 0, 5); igual(vida(e, 0), 45, 'eu ganho');
  ataca(e, [D]); igual(vida(e, 1), 34, '6 de dano'); passoFinal(e); igual(vida(e, 1), 28, 'perde mais 6 na etapa final'); igual(vida(e, 0), 45, 'eu não perco');
});
reprovada('Gisela, Blade of Goldnight', 'voar, iniciativa; dano em oponente ou em permanente dele é dobrado; dano em você ou em permanente sua: previne metade, arredondada para cima', 'Lightning Bolt do oponente em mim: fico com 38 (2 de dano); o Oracle previne metade arredondada PARA CIMA (previne 2 de 3, passa 1: 39). O substdano.ts faz q = Math.ceil(q / 2) no muda.metade (arredonda para cima o dano que passa, devia ser Math.floor). PROVADO: voar, iniciativa, Shock dobrado mata o Hill Giant e o Urso causa 4', () => {
  const G = 'Gisela, Blade of Goldnight'; const e = cena({ campo: [[0, G], [0, 'Grizzly Bears'], [0, 'Mountain'], [1, 'Hill Giant']], mao: [[0, 'Shock'], A] }); ok(M.temKw(e, objN(e, 0, G), 'voar') && M.temKw(e, objN(e, 0, G), 'primeiroAtaque'), 'voar e iniciativa');
  joga(e, 'Shock', alvoN(e, 'Hill Giant', 1)); ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'), 'Shock dobrado (4) mata o 3/3'); ataca(e, ['Grizzly Bears']); igual(vida(e, 1), 36, 'Urso: 2 vira 4');
  const d = cena({ campo: [[0, G]] }); oponenteMira(d, 'Lightning Bolt', 'Mountain', 1, alvoJ(0)); igual(vida(d, 0), 39, 'Bolt em mim: previne 2 de 3');
  const b = cena({ campo: [[0, G], [0, 'Hill Giant']] }); oponenteMira(b, 'Lightning Bolt', 'Mountain', 1, alvoN(b, 'Hill Giant', 0)); ok(objN(b, 0, 'Hill Giant'), 'Bolt no meu 3/3: só 1 de dano'); igual(objN(b, 0, 'Hill Giant').dano, 1);
});
prova('Hellkite Tyrant', 'voar, atropelar; causa dano de combate a jogador: ganha o controle de todos os artefatos dele; sua manutenção com 20+ artefatos: você vence', () => {
  const H = 'Hellkite Tyrant'; const e = cena({ campo: [[0, H], [1, 'Sol Ring'], [1, 'Ornithopter'], [1, 'Hill Giant']] }); ok(M.temKw(e, objN(e, 0, H), 'voar') && M.temKw(e, objN(e, 0, H), 'atropelar'), 'voar e atropelar'); ataca(e, [H]); igual(vida(e, 1), 34);
  ok(objN(e, 0, 'Sol Ring') && objN(e, 0, 'Ornithopter'), 'os artefatos dele são meus'); ok(objN(e, 1, 'Hill Giant'), 'a criatura não');
  const v = cena({ campo: [[0, H], ...Array(20).fill([0, 'Sol Ring'])] }); semAtacar(v); andaAte(v, 'manutencao'); andaAte(v, 'compra'); andaAte(v, 'manutencao'); if (!v.fim) { M.avancar(v); resolveTudo(v); } ok(v.fim, 'com 20 artefatos vence: ' + JSON.stringify(v.fim));
  const n = cena({ campo: [[0, H], ...Array(19).fill([0, 'Sol Ring'])] }); semAtacar(n); meuProximo(n, 'compra'); ok(!n.fim, 'com 19 não');
});
prova('Kaalia, Zenith Seeker', 'voar, vigilância; entra: olha as seis do topo; pode revelar um Anjo, um Demônio e/ou um Dragão e pôr na mão; o resto no fundo', () => {
  const K = 'Kaalia, Zenith Seeker'; const e = cena({ campo: [[0, 'Mountain'], [0, 'Plains'], [0, 'Swamp']], mao: [[0, K]] }); for (const n of ['Hill Giant', 'Grizzly Bears', 'Serra Angel', 'Rune-Scarred Demon', 'Dragon Mage', 'Serra Angel']) noGrim(e, n); const g0 = e.jogs[0].zonas.grimorio.length;
  joga(e, K, loga((p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.id !== undefined && ['Serra Angel', 'Rune-Scarred Demon', 'Dragon Mage'].includes(e.objs[o.id]?.n)) : -1));
  igual(naZona(e, 0, 'mao').sort(), ['Dragon Mage', 'Rune-Scarred Demon', 'Serra Angel'], 'um de cada (o 2º Anjo não)'); igual(e.jogs[0].zonas.grimorio.length, g0 - 3, 'o resto fica no grimório'); ok(M.temKw(e, objN(e, 0, K), 'voar') && M.temKw(e, objN(e, 0, K), 'vigilancia'), 'voar e vigilância');
});
reprovada('Liesa, Forgotten Archangel', 'voar, vínculo com a vida; outra criatura não-ficha sua morre: volta à mão do dono no início da próxima etapa final; criatura de oponente que morreria é exilada', 'meu Grizzly Bears morre (Murder) na principal e fica no cemitério: na etapa final do mesmo turno nada vai à pilha e o turno passa (o gatilhoAtrasado de fase final com mover doEvento de cemiterio para mao não dispara). PROVADO: voar, vínculo e a criatura do oponente exilada em vez de morrer', () => {
  const L = 'Liesa, Forgotten Archangel'; const e = cena({ campo: [[0, L], [0, 'Grizzly Bears'], [1, 'Hill Giant'], ...terrenos(6, 0, 'Swamp')], mao: [[0, 'Murder'], [0, 'Murder'], A] }); ok(M.temKw(e, objN(e, 0, L), 'voar') && M.temKw(e, objN(e, 0, L), 'vinculoVida'), 'voar e vínculo');
  joga(e, 'Murder', alvoN(e, 'Grizzly Bears', 0)); ok(naZona(e, 0, 'cemiterio').includes('Grizzly Bears'), 'Urso no cemitério por enquanto'); joga(e, 'Murder', alvoN(e, 'Hill Giant', 1)); igual(naZona(e, 1, 'exilio'), ['Hill Giant'], 'a do oponente é exilada'); ok(!naZona(e, 1, 'cemiterio').includes('Hill Giant'));
  semAtacar(e); passoFinal(e); ok(naZona(e, 0, 'mao').includes('Grizzly Bears'), 'Urso volta à mão na etapa final'); ok(!naZona(e, 0, 'cemiterio').includes('Grizzly Bears'));
});
prova('Lord of the Void', 'voar; causa dano de combate a jogador: exila as sete do topo do grimório dele e põe uma criatura dentre elas no campo sob seu controle', () => {
  const e = cena({ campo: [[0, 'Lord of the Void']] }); noGrim(e, 'Hill Giant', 1); for (let i = 0; i < 3; i++) noGrim(e, 'Forest', 1); const g0 = e.jogs[1].zonas.grimorio.length; ataca(e, ['Lord of the Void'], ou(sim, pega(e, 'Hill Giant')));
  igual(vida(e, 1), 33); igual(e.jogs[1].zonas.grimorio.length, g0 - 7, 'sete do topo saem'); ok(objN(e, 0, 'Hill Giant'), 'a criatura vem para mim'); igual(naZona(e, 1, 'exilio').length, 6, 'as outras seis exiladas');
});
prova('Master of Cruelties', 'iniciativa, toque mortífero; só ataca sozinho; ataca jogador e não é bloqueado: a vida dele vira 1 e ele não causa dano de combate', () => {
  const C = 'Master of Cruelties'; const e = cena({ campo: [[0, C], [0, 'Grizzly Bears']] }); ok(M.temKw(e, objN(e, 0, C), 'primeiroAtaque') && M.temKw(e, objN(e, 0, C), 'toqueMortifero'), 'iniciativa e toque mortífero');
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, C)); ok(!e.perg || !e.perg.ops.some((o: any) => o.a === 'atacar' && e.objs[o.id]?.n === 'Grizzly Bears'), 'com ele declarado o Urso não ataca junto'); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 1, 'vida vira 1, sem dano');
  const b = cena({ campo: [[0, C], [1, 'Hill Giant']] }); ate(b, 'atacar'); atacaCom(b, objN(b, 0, C)); fecha(b, 'atacar'); andaAte(b, 'principal2', (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1);
  igual(vida(b, 1), 40, 'bloqueado: a vida não muda');
});
