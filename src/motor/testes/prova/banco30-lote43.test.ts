// src/motor/testes/prova/banco30-lote43.test.ts — T69 lote 43: banco de 30 por frequência (vampiros que faltavam: Etchings of the Chosen, March of
// the Canonized, Radiant Destiny, Sorin Lord of Innistrad, Pact of the Serpent; tritões: Bident of Thassa, Ozolith the Shattered Spire, Alchemist's
// Refuge, Rejuvenating Springs, Vineglimmer Snarl, Benthic Biomancer, Cold-Eyed Selkie, Deeproot Elite, Deeproot Historian, Emperor Mihail II,
// Herald of Secret Streams, Kiora's Follower, Kopala, Kumena, Master of the Pearl Trident, Merfolk Mistbinder, Merfolk Skydiver, Merfolk Sovereign,
// Merrow Reejerey, Mist Dancer, Prime Speaker Zegana, Seafloor Oracle, Singer of Swift Rivers, Stonybrook Banneret, Svyelun, Tishana).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes (terreno básico).
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1. Tritão "de apoio": Kiora's Follower (2/2).
import { appendFileSync } from 'node:fs';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG43;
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

// ---------- vampiros (resto) ----------
prova('Etchings of the Chosen', 'ao entrar escolha um tipo; suas criaturas do tipo +1/+1; {1}, sacrifica criatura do tipo: criatura alvo sua indestrutível até o fim do turno', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Swamp'], [0, 'Wastes'], [0, 'Vampire Nighthawk'], [0, 'Grizzly Bears'], [1, 'Vampire Nighthawk']], mao: [[0, 'Etchings of the Chosen'], A] }); joga(e, 'Etchings of the Chosen', tipoEsc(/Vampire/));
  igual(objN(e, 0, 'Etchings of the Chosen').escolha, { tipo: 'Vampire' }); igual([pt(e, objN(e, 0, 'Vampire Nighthawk')), pt(e, bears(e)), pt(e, objN(e, 1, 'Vampire Nighthawk'))], [[3, 4], [2, 2], [2, 3]], 'só os meus Vampiros');
  const a = cena({ campo: [[0, 'Etchings of the Chosen', esc('Vampire')], [0, 'Vampire of the Dire Moon'], [0, 'Grizzly Bears'], [0, 'Wastes'], ...terrenos(3, 0, 'Swamp')], mao: [[0, 'Murder'], A] }); M.avancar(a);
  ativa(a, 'Etchings of the Chosen'); resolveTudo(a, loga((p: any) => p.tipo === 'alvo' ? alvoN(a, 'Grizzly Bears')(p) : pega(a, 'Vampire of the Dire Moon')(p)));
  ok(naZona(a, 0, 'cemiterio').includes('Vampire of the Dire Moon'), 'Vampiro sacrificado'); ok(M.temKw(a, bears(a), 'indestrutivel'), 'Urso indestrutível'); joga(a, 'Murder', alvoN(a, 'Grizzly Bears')); ok(bears(a), 'Murder não destrói');
  const s = cena({ campo: [[0, 'Etchings of the Chosen', esc('Vampire')], [0, 'Grizzly Bears'], [0, 'Wastes']], mao: [A] }); ok(!temAtivar(s, 'Etchings of the Chosen'), 'sem Vampiro para sacrificar não ativa');
});
prova('March of the Canonized', 'entra: X Vampiros 1/1 brancos com vínculo; na sua manutenção, com devoção a branco e preto 7+: Vampiro Demônio 4/3 branco e preto com voar', () => {
  const e = cena({ campo: terrenos(5, 0, 'Plains'), mao: [[0, 'March of the Canonized'], A] }); joga(e, 'March of the Canonized', loga(xIgual(3))); const f = fichas(e); igual(f.length, 3, 'X = 3'); igual(pt(e, f[0]), [1, 1]); ok(M.temKw(e, f[0], 'vinculoVida'), 'vínculo'); igual(M.coresEntre(e, [f[0]]), ['W']);
  const d = cena({ campo: [[0, 'March of the Canonized'], [0, 'Angel of Jubilation'], [0, 'Vampire Nighthawk']] }); semAtacar(d); meuProximo(d, 'compra', semBloqueio()); const g = fichas(d); igual(g.length, 1, 'devoção 2 + 3 + 2 = 7'); igual(pt(d, g[0]), [4, 3]); ok(M.temKw(d, g[0], 'voar'), 'voar');
  igual(M.coresEntre(d, [g[0]]).sort(), ['B', 'W']); ok(['Vampire', 'Demon'].every(s => (M.dadoDe(d, g[0]).sub || []).includes(s)), 'Vampiro Demônio');
  const c = cena({ campo: [[0, 'March of the Canonized'], [0, 'Angel of Jubilation']] }); semAtacar(c); meuProximo(c, 'compra', semBloqueio()); igual(fichas(c).length, 0, 'devoção 5: nada');
});
prova('Radiant Destiny', 'ascender; ao entrar escolha um tipo; suas criaturas do tipo +1/+1 e, com a bênção da cidade, vigilância', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), [0, 'Vampire Nighthawk'], [0, 'Grizzly Bears']], mao: [[0, 'Radiant Destiny'], A] }); joga(e, 'Radiant Destiny', tipoEsc(/Vampire/)); const n = objN(e, 0, 'Vampire Nighthawk');
  igual([pt(e, n), pt(e, bears(e))], [[3, 4], [2, 2]]); ok(!M.temKw(e, n, 'vigilancia'), '7 permanentes: sem vigilância');
  const b = cena({ campo: [[0, 'Radiant Destiny', esc('Vampire')], ...terrenos(7, 0, 'Plains'), [0, 'Vampire Nighthawk'], [0, 'Grizzly Bears']], mao: [A] }); M.avancar(b); M.abe(b);
  ok(M.temKw(b, objN(b, 0, 'Vampire Nighthawk'), 'vigilancia'), '10 permanentes: bênção, vigilância'); ok(!M.temKw(b, bears(b), 'vigilancia'), 'Urso não');
});
prova('Sorin, Lord of Innistrad', '+1: Vampiro 1/1 preto com vínculo; −2: emblema "suas criaturas +1/+0"; −6: destrói até três criaturas/planeswalkers alvo e cada um volta sob seu controle', () => {
  const novo = (l: number, mais: any[] = []) => { const x = cena({ campo: [[0, 'Sorin, Lord of Innistrad'], ...mais], mao: [A] }); (objN(x, 0, 'Sorin, Lord of Innistrad').marc as any).loyalty = l; M.avancar(x); return x; };
  const e = novo(3); ativa(e, 'Sorin, Lord of Innistrad', 0); resolveTudo(e); igual((objN(e, 0, 'Sorin, Lord of Innistrad').marc as any).loyalty, 4, '+1'); const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [1, 1]); ok(M.temKw(e, f[0], 'vinculoVida'), 'vínculo'); igual(M.coresEntre(e, [f[0]]), ['B']);
  const m = novo(3, [[0, 'Grizzly Bears'], [1, 'Hill Giant']]); ativa(m, 'Sorin, Lord of Innistrad', 1); resolveTudo(m); igual((objN(m, 0, 'Sorin, Lord of Innistrad').marc as any).loyalty, 1, '−2'); igual([pt(m, bears(m)), pt(m, objN(m, 1, 'Hill Giant'))], [[3, 2], [3, 3]], 'emblema: só as minhas +1/+0');
  entra(m, 0, 'Hill Giant'); igual(pt(m, objN(m, 0, 'Hill Giant')), [4, 3], 'vale para quem entra depois');
  const u = novo(6, [[0, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Serra Angel'], [1, 'Llanowar Elves']]); const quer = ['Hill Giant', 'Serra Angel', 'Grizzly Bears']; ativa(u, 'Sorin, Lord of Innistrad', 2);
  resolveTudo(u, loga((p: any) => { if (p.tipo !== 'alvo') return -1; const k = p.ops.findIndex((o: any) => o.o !== undefined && quer.includes(u.objs[o.o].n)); if (k >= 0) { quer.splice(quer.indexOf(u.objs[p.ops[k].o].n), 1); return k; } return p.ops.findIndex((o: any) => o.a === 'pronto'); }));
  ok(['Hill Giant', 'Serra Angel', 'Grizzly Bears'].every(n => noCampo(u, 0).includes(n)), 'os três voltaram sob meu controle: ' + noCampo(u, 0)); igual(noCampo(u, 1), ['Llanowar Elves'], 'o 4º fica com o oponente');
});
prova('Pact of the Serpent', 'escolha um tipo de criatura; o jogador alvo compra X e perde X de vida, X = criaturas dele do tipo', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Swamp'), [0, 'Vampire Nighthawk'], [0, 'Vampire of the Dire Moon'], [0, 'Grizzly Bears'], [1, 'Vampire Nighthawk']], mao: [[0, 'Pact of the Serpent'], A] }); const m0 = mao(e);
  joga(e, 'Pact of the Serpent', ou(alvoJ(0), tipoEsc(/Vampire/))); igual([mao(e) - m0, vida(e, 0), vida(e, 1)], [-1 + 2, 38, 40], 'eu: 2 Vampiros');
  const o = cena({ campo: [...terrenos(3, 0, 'Swamp'), [0, 'Grizzly Bears'], [1, 'Grizzly Bears'], [1, 'Grizzly Bears'], [1, 'Grizzly Bears']], mao: [[0, 'Pact of the Serpent'], A] }); const o0 = mao(o, 1);
  joga(o, 'Pact of the Serpent', ou(alvoJ(1), tipoEsc(/Bear/))); igual([mao(o, 1) - o0, vida(o, 1), vida(o, 0)], [3, 37, 40], 'oponente: 3 Ursos dele');
});

// ---------- tritões ----------
prova('Bident of Thassa', 'criatura sua causa dano de combate a jogador: pode comprar 1; {1}{U},{T}: as criaturas dos oponentes atacam neste turno se puderem', () => {
  const e = cena({ campo: [[0, 'Bident of Thassa'], [0, 'Grizzly Bears'], [0, 'Hill Giant']] }); const m0 = mao(e); ataca(e, ['Grizzly Bears', 'Hill Giant'], sim); igual(mao(e) - m0, 2, 'duas criaturas: 2 cartas');
  const roda = (comBident: boolean) => { const t = cena({ campo: [[0, 'Bident of Thassa'], [0, 'Island'], [0, 'Island'], [1, 'Grizzly Bears']], mao: [A] }); t.objs[t.campo.find((i: number) => t.objs[i].n === 'Grizzly Bears')!].doente = false; turnoDele(t);
    if (comBident) { ativa(t, 'Bident of Thassa'); resolveTudo(t); } let ops: any[] | null = null;
    andaAte(t, 'final', (p: any) => { if (p.tipo === 'atacar' && p.j === 1) { if (!ops) ops = p.ops.map((o: any) => o.a); const k = p.ops.findIndex((o: any) => o.a === 'pronto'); return k >= 0 ? k : 0; } return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; }); return { t, ops: ops as any }; };
  const c = roda(false); ok(c.ops && c.ops.includes('pronto'), 'controle: o oponente pode não atacar: ' + JSON.stringify(c.ops)); igual(vida(c.t, 0), 40);
  const b = roda(true); ok(!b.ops || !b.ops.includes('pronto'), 'com o Bident não pode deixar de atacar (o motor declara sozinho): ' + JSON.stringify(b.ops)); igual(vida(b.t, 0), 38, 'o Urso atacou');
});
prova('Ozolith, the Shattered Spire', '+1/+1 em artefato ou criatura sua: põe um a mais; {1}{G},{T}: +1/+1 em artefato ou criatura alvo sua (feitiço); reciclar {2}', () => {
  const e = cena({ campo: [[0, 'Ozolith, the Shattered Spire'], [0, 'Grizzly Bears'], [1, 'Hill Giant'], [0, 'Forest'], [0, 'Forest']], mao: [A] }); M.avancar(e); ativa(e, 'Ozolith, the Shattered Spire');
  if (e.perg.tipo === 'alvo') ok(!e.perg.ops.some((o: any) => e.objs[o.o]?.n === 'Hill Giant'), 'criatura do oponente não é alvo'); resolveTudo(e, alvoN(e, 'Grizzly Bears')); igual(mais1(bears(e)), 2, '1 + 1');
  const c = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, 'Ozolith, the Shattered Spire'], A] }); M.avancar(c); const k = c.perg.ops.findIndex((o: any) => c.objs[o.id]?.n === 'Ozolith, the Shattered Spire' && o.a !== 'conjurar'); ok(k >= 0, 'reciclar oferecido: ' + JSON.stringify(c.perg.ops));
  const m0 = mao(c); M.responder(c, k); resolveTudo(c); ok(naZona(c, 0, 'cemiterio').includes('Ozolith, the Shattered Spire'), 'descartado'); igual(mao(c) - m0, 0, 'saiu 1, comprou 1');
  const t = cena({ campo: [[0, 'Ozolith, the Shattered Spire'], [0, 'Forest'], [0, 'Forest'], [0, 'Mountain'], [0, 'Grizzly Bears']], mao: [[0, 'Shock']] }); turnoDele(t); ok(temOp(t, 'conjurar', 'Shock'), 'tenho a prioridade no turno dele'); ok(!t.perg.ops.some((o: any) => o.a === 'ativar' && t.objs[o.id].n === 'Ozolith, the Shattered Spire'), 'no turno do oponente não ativa (feitiço)');
});
prova("Alchemist's Refuge", '{T}: {C}; {G}{U},{T}: neste turno você conjura mágicas como se tivessem lampejo', () => {
  const m = cena({ campo: [[0, "Alchemist's Refuge"]], mao: [[0, 'Sol Ring']] }); joga(m, 'Sol Ring'); ok(noCampo(m, 0).includes('Sol Ring'), '{C}');
  const e = cena({ campo: [[0, "Alchemist's Refuge"], [0, 'Forest'], [0, 'Island'], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears']] }); turnoDele(e); ok(!temOp(e, 'conjurar', 'Grizzly Bears'), 'no turno do oponente o Urso não sai');
  ativa(e, "Alchemist's Refuge"); resolveTudo(e); minhaVez(e); ok(temOp(e, 'conjurar', 'Grizzly Bears'), 'depois do Refuge sai'); conj(e, 'Grizzly Bears'); resolveTudo(e); ok(bears(e), 'Urso no campo no turno dele'); igual(e.turno.ativo, 1);
});
prova('Rejuvenating Springs', 'entra virado a menos que você tenha dois ou mais oponentes; {T}: {G} ou {U}', () => {
  const d = cena({ mao: [[0, 'Rejuvenating Springs']] }); jogaTerreno(d, 'Rejuvenating Springs'); ok(objN(d, 0, 'Rejuvenating Springs').virada, '1 oponente: virado');
  const t = cena({ jogs: 3, mao: [[0, 'Rejuvenating Springs']] }); jogaTerreno(t, 'Rejuvenating Springs'); ok(!objN(t, 0, 'Rejuvenating Springs').virada, '2 oponentes: desvirado');
  for (const n of ['Llanowar Elves', 'Brainstorm']) ok(podeConjurar(cena({ campo: [[0, 'Rejuvenating Springs']], mao: [[0, n], A] }), n), n + ' sai'); ok(!podeConjurar(cena({ campo: [[0, 'Rejuvenating Springs']], mao: [[0, 'Shock'], A] }), 'Shock'), 'não dá {R}');
});
prova('Vineglimmer Snarl', 'ao entrar pode revelar um card de Floresta ou Ilha da mão; se não, entra virado; {T}: {G} ou {U}', () => {
  const r = cena({ mao: [[0, 'Vineglimmer Snarl'], [0, 'Forest']] }); jogaTerreno(r, 'Vineglimmer Snarl', loga(ou(paga, sim, pega(r, 'Forest')))); ok(!objN(r, 0, 'Vineglimmer Snarl').virada, 'revelou a Floresta: desvirado'); ok(naZona(r, 0, 'mao').includes('Forest'), 'a Floresta segue na mão');
  const s = cena({ mao: [[0, 'Vineglimmer Snarl'], [0, 'Wastes']] }); jogaTerreno(s, 'Vineglimmer Snarl', loga(ou(paga, sim))); ok(objN(s, 0, 'Vineglimmer Snarl').virada, 'sem Floresta/Ilha: virado');
  for (const n of ['Llanowar Elves', 'Brainstorm']) ok(podeConjurar(cena({ campo: [[0, 'Vineglimmer Snarl']], mao: [[0, n], A] }), n), n + ' sai'); ok(!podeConjurar(cena({ campo: [[0, 'Vineglimmer Snarl']], mao: [[0, 'Shock'], A] }), 'Shock'), 'não dá {R}');
});
prova('Benthic Biomancer', '{1}{U}: adaptar 1; um ou mais +1/+1 postos nele: compra 1 e depois descarta 1', () => {
  const e = cena({ campo: [[0, 'Benthic Biomancer'], ...terrenos(4, 0, 'Island')], mao: [[0, 'Hill Giant'], A] }); const b = objN(e, 0, 'Benthic Biomancer'); M.avancar(e); const m0 = mao(e);
  ativa(e, 'Benthic Biomancer'); resolveTudo(e); igual(mais1(b), 1, 'adaptou'); igual(mao(e), m0, 'comprou 1, descartou 1'); igual(naZona(e, 0, 'cemiterio').length, 1, 'o descarte');
  ativa(e, 'Benthic Biomancer'); resolveTudo(e); igual(mais1(b), 1, 'já tem marcador: não adapta'); igual(naZona(e, 0, 'cemiterio').length, 1, 'nem compra/descarta');
});
prova('Cold-Eyed Selkie', 'travessia de ilha; causa dano de combate a jogador: pode comprar esse tanto', () => {
  ok(podeConjurar(cena({ campo: [[0, 'Forest'], [0, 'Island'], [0, 'Wastes']], mao: [[0, 'Cold-Eyed Selkie'], A] }), 'Cold-Eyed Selkie'), 'híbrido {G/U}: Floresta + Ilha'); ok(podeConjurar(cena({ campo: [[0, 'Forest'], [0, 'Forest'], [0, 'Wastes']], mao: [[0, 'Cold-Eyed Selkie'], A] }), 'Cold-Eyed Selkie'), 'duas Florestas');
  ok(!podeConjurar(cena({ campo: [[0, 'Forest'], [0, 'Mountain'], [0, 'Wastes']], mao: [[0, 'Cold-Eyed Selkie'], A] }), 'Cold-Eyed Selkie'), 'Montanha não paga o híbrido');
  ok(bloqueadores(cena({ campo: [[0, 'Cold-Eyed Selkie'], [1, 'Hill Giant'], [1, 'Forest']] }), ['Cold-Eyed Selkie']).includes('Hill Giant'), 'sem Ilha: bloqueável');
  const e = cena({ campo: [[0, 'Cold-Eyed Selkie', { obj: { marc: { '+1/+1': 2 } } }], [1, 'Hill Giant'], [1, 'Island']] }); const m0 = mao(e); let bl: string[] = [];
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Cold-Eyed Selkie')); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { bl = p.ops.filter((o: any) => o.a === 'bloquear').map((o: any) => e.objs[o.id].n); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return sim(p); });
  igual(bl, [], 'com Ilha: não pode ser bloqueada'); igual(vida(e, 1), 37); igual(mao(e) - m0, 3, '3 de dano: 3 cartas');
});
prova('Deeproot Elite', 'outro Tritão seu entra: +1/+1 em Tritão alvo seu', () => {
  const e = cena({ campo: [[0, 'Deeproot Elite'], [0, 'Grizzly Bears']], mao: [A] }); const d = objN(e, 0, 'Deeproot Elite'); M.avancar(e); let viuUrso = false;
  entra(e, 0, 'Grizzly Bears'); igual(mais1(d), 0, 'Urso: nada'); entra(e, 1, KF); igual(mais1(d), 0, 'Tritão do oponente: nada');
  const k = entra(e, 0, KF, (p: any) => { if (p.tipo === 'alvo' && p.ops.some((o: any) => e.objs[o.o]?.n === 'Grizzly Bears')) viuUrso = true; return alvoN(e, KF, 0)(p); }); ok(!viuUrso, 'só Tritão é alvo'); igual([mais1(k), mais1(d)], [1, 0], 'marcador no alvo escolhido');
});
prova('Deeproot Historian', 'cards de Tritão e de Druida no seu cemitério têm retraçar (conjura do cemitério descartando um terreno)', () => {
  const monta = (comH: boolean, terrenoNaMao = true) => { const x = cena({ campo: [...(comH ? [[0, 'Deeproot Historian']] : []), [0, 'Forest'], [0, 'Island']], mao: terrenoNaMao ? [[0, 'Wastes'], A] : [A] }); for (const n of [KF, 'Llanowar Elves', 'Grizzly Bears']) noCemit(x, n); return x; };
  const e = monta(true); ok(podeConjurar(e, KF), 'Tritão do cemitério'); ok(podeConjurar(e, 'Llanowar Elves'), 'Druida do cemitério'); ok(!podeConjurar(e, 'Grizzly Bears'), 'Urso não');
  joga(e, KF, pega(e, 'Wastes')); ok(objN(e, 0, KF), 'conjurado'); ok(naZona(e, 0, 'cemiterio').includes('Wastes') && !naZona(e, 0, 'mao').includes('Wastes'), 'descartou o terreno');
  ok(!podeConjurar(monta(true, false), KF), 'sem terreno na mão não'); ok(!podeConjurar(monta(false), KF), 'controle: sem o Historian não');
});
prova('Emperor Mihail II', 'pode conjurar mágicas de Tritão do topo do grimório; conjura Tritão: pode pagar {1} para criar um Tritão 1/1 azul', () => {
  const e = cena({ campo: [[0, 'Emperor Mihail II'], [0, 'Forest'], [0, 'Island'], [0, 'Wastes']], mao: [A] }); noGrim(e, KF); joga(e, KF, loga(paga)); ok(objN(e, 0, KF), 'Tritão conjurado do topo'); const f = fichas(e); igual(f.length, 1, 'pagou {1}: ficha');
  igual(pt(e, f[0]), [1, 1]); igual(M.coresEntre(e, [f[0]]), ['U']); ok((M.dadoDe(e, f[0]).sub || []).includes('Merfolk'), 'Tritão'); igual(e.campo.filter((i: number) => e.objs[i].virada && M.temTipo(e, e.objs[i], 'Land')).length, 3, '{G}{U} + {1}');
  const n = cena({ campo: [[0, 'Emperor Mihail II'], [0, 'Forest'], [0, 'Island']], mao: [A] }); noGrim(n, 'Grizzly Bears'); ok(!podeConjurar(n, 'Grizzly Bears'), 'não-Tritão do topo não');
  const c = cena({ campo: [[0, 'Forest'], [0, 'Island']], mao: [A] }); noGrim(c, KF); ok(!podeConjurar(c, KF), 'controle: sem o Mihail não');
  const s = cena({ campo: [[0, 'Emperor Mihail II'], [0, 'Forest'], [0, 'Island']], mao: [[0, KF], A] }); joga(s, KF); igual(fichas(s).length, 0, 'sem {1} sobrando: sem ficha');
});
reprovada('Herald of Secret Streams', 'suas criaturas com marcador +1/+1 não podem ser bloqueadas', 'Grizzly Bears com um +1/+1 ataca e o Hill Giant ainda é oferecido como bloqueador: o combate (bloqueiaEste) só lê naoPodeSerBloqueada com afeta "este", de Equipamento/Aura ou temporário; a estática com filtro em outra permanente (afeta {Creature, ctrl voce, comMarcador +1/+1}) não é lida. Mesma forma no banco: Champion of Lambholt, Shifting Sliver', () => {
  const c = cena({ campo: [[0, 'Herald of Secret Streams'], [0, 'Grizzly Bears'], [1, 'Hill Giant']] }); ok(bloqueadores(c, ['Grizzly Bears']).includes('Hill Giant'), 'sem marcador: bloqueável');
  const e = cena({ campo: [[0, 'Herald of Secret Streams'], [0, 'Grizzly Bears', { obj: { marc: { '+1/+1': 1 } } }], [1, 'Hill Giant']] }); igual(bloqueadores(e, ['Grizzly Bears']), [], 'com marcador: não'); igual(vida(e, 1), 37);
});
prova("Kiora's Follower", '{T}: desvira outra permanente alvo', () => {
  const e = cena({ campo: [[0, KF], [0, 'Forest', { virada: true }]], mao: [A] }); M.avancar(e); ativa(e, KF); if (e.perg.tipo === 'alvo') ok(!e.perg.ops.some((o: any) => e.objs[o.o]?.n === KF), 'ele mesmo não é alvo');
  resolveTudo(e, alvoN(e, 'Forest')); ok(!objN(e, 0, 'Forest').virada, 'Floresta desvirada'); ok(objN(e, 0, KF).virada, 'ele virou');
});
prova('Kopala, Warden of Waves', 'mágicas de oponente que miram Tritão seu custam {2} a mais (a parte das habilidades não foi provada)', () => {
  const alvosDoBolt = (mont: number) => { const e = cena({ campo: [[0, 'Kopala, Warden of Waves'], [0, KF], [0, 'Grizzly Bears'], ...terrenos(mont, 1)], mao: [A] }); e.por(1, 'Lightning Bolt', { zona: 'mao' }); e.turno.ativo = 1; (e as any).perg = null; M.avancar(e);
    for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt'); ok(e.perg && e.perg.tipo === 'alvo', 'pergunta o alvo'); return { e, al: e.perg.ops.map((o: any) => o.jog !== undefined ? 'j' + o.jog : e.objs[o.o]?.n) }; };
  const um = alvosDoBolt(1); ok(um.al.includes('Grizzly Bears') && um.al.includes('j0'), 'com 1 Montanha mira o Urso e a mim: ' + um.al); respE(um.e, (o: any) => um.e.objs[o.o]?.n === KF); ok(noCampo(um.e, 0).includes(KF) && !um.e.pilha.length, 'mirou o Tritão sem os {2}: a conjuração é desfeita'); igual(naZona(um.e, 1, 'mao'), ['Lightning Bolt'], 'o Bolt volta à mão'); igual(um.e.campo.filter((i: number) => um.e.objs[i].ctrl === 1 && um.e.objs[i].virada).length, 0, 'e a Montanha não vira');
  const tres = alvosDoBolt(3); ok(tres.al.includes(KF) && tres.al.includes('Kopala, Warden of Waves'), 'com 3 Montanhas mira'); resolveTudo(tres.e, alvoN(tres.e, KF, 0)); ok(naZona(tres.e, 0, 'cemiterio').includes(KF), 'Bolt resolveu'); igual(tres.e.campo.filter((i: number) => tres.e.objs[i].ctrl === 1 && tres.e.objs[i].virada).length, 3, 'pagou {R} + {2}');
});
prova('Kumena, Tyrant of Orazca', 'vira outro Tritão: Kumena não pode ser bloqueada; vira três Tritões: compra 1; vira cinco: +1/+1 em cada Tritão seu', () => {
  const monta = (n: number) => cena({ campo: [[0, 'Kumena, Tyrant of Orazca'], ...Array(n).fill([0, KF]), [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [A] }); const viradas = (e: any) => e.campo.filter((i: number) => e.objs[i].virada).map((i: number) => e.objs[i].n).sort();
  const a = monta(1); ok(!temAtivarK(a, 'Kumena, Tyrant of Orazca', 1), 'com 2 Tritões a de três não aparece'); ativaK(a, 'Kumena, Tyrant of Orazca', 0); resolveTudo(a); igual(viradas(a), [KF], 'virou o outro Tritão'); igual(bloqueadores(a, ['Kumena, Tyrant of Orazca']), [], 'não pode ser bloqueada');
  const b = monta(2); const m0 = mao(b); ok(!temAtivarK(b, 'Kumena, Tyrant of Orazca', 2), 'com 3 a de cinco não aparece'); ativaK(b, 'Kumena, Tyrant of Orazca', 1); resolveTudo(b); igual(viradas(b).length, 3, 'três virados (o Urso não conta)'); ok(!viradas(b).includes('Grizzly Bears')); igual(mao(b) - m0, 1, 'comprou');
  const c = monta(4); ativaK(c, 'Kumena, Tyrant of Orazca', 2); resolveTudo(c); igual(viradas(c).length, 5); igual(c.campo.filter((i: number) => mais1(c.objs[i]) === 1).length, 5, '+1/+1 nos cinco Tritões'); igual(mais1(bears(c)), 0);
  ok(!temAtivarK(monta(0), 'Kumena, Tyrant of Orazca', 0), 'sozinha não ativa a primeira (pede OUTRO Tritão)');
});
prova('Master of the Pearl Trident', 'outras criaturas Tritão suas +1/+1 e travessia de ilha', () => {
  const e = cena({ campo: [[0, 'Master of the Pearl Trident'], [0, KF], [0, 'Grizzly Bears'], [1, KF], [1, 'Hill Giant'], [1, 'Island']] });
  igual([pt(e, objN(e, 0, 'Master of the Pearl Trident')), pt(e, objN(e, 0, KF)), pt(e, bears(e)), pt(e, objN(e, 1, KF))], [[2, 2], [3, 3], [2, 2], [2, 2]]); igual(bloqueadores(e, [KF]), [], 'com Ilha: o outro Tritão não é bloqueado');
  const m = cena({ campo: [[0, 'Master of the Pearl Trident'], [0, KF], [1, 'Hill Giant'], [1, 'Island']] }); ok(bloqueadores(m, ['Master of the Pearl Trident']).includes('Hill Giant'), 'o próprio Mestre é bloqueável');
  const s = cena({ campo: [[0, 'Master of the Pearl Trident'], [0, KF], [1, 'Hill Giant'], [1, 'Forest']] }); ok(bloqueadores(s, [KF]).includes('Hill Giant'), 'sem Ilha: bloqueável');
});
prova('Merfolk Mistbinder', 'outros Tritões seus +1/+1', () => {
  const e = cena({ campo: [[0, 'Merfolk Mistbinder'], [0, KF], [0, 'Grizzly Bears'], [1, KF]] }); igual([pt(e, objN(e, 0, 'Merfolk Mistbinder')), pt(e, objN(e, 0, KF)), pt(e, bears(e)), pt(e, objN(e, 1, KF))], [[2, 2], [3, 3], [2, 2], [2, 2]]);
});
prova('Merfolk Skydiver', 'voar; entra: +1/+1 em criatura alvo sua; {3}{G}{U}: proliferar', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Island'], [0, 'Forest'], [0, 'Island'], ...terrenos(3, 0, 'Wastes'), [0, 'Grizzly Bears'], [1, 'Hill Giant', { obj: { marc: { '+1/+1': 1 } } }]], mao: [[0, 'Merfolk Skydiver'], A] });
  joga(e, 'Merfolk Skydiver', alvoN(e, 'Grizzly Bears', 0)); const s = objN(e, 0, 'Merfolk Skydiver'); ok(M.temKw(e, s, 'voar'), 'voar'); igual(mais1(bears(e)), 1, 'marcador no Urso');
  ativa(e, 'Merfolk Skydiver'); resolveTudo(e, loga((p: any) => { const k = pega(e, 'Grizzly Bears', 0)(p); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); })); igual(mais1(bears(e)), 2, 'proliferou o Urso'); igual(mais1(objN(e, 1, 'Hill Giant')), 1, 'o Gigante dele eu não escolhi'); igual(mais1(s), 0);
});
prova('Merfolk Sovereign', 'outras criaturas Tritão suas +1/+1; {T}: a criatura Tritão alvo não pode ser bloqueada neste turno', () => {
  const e = cena({ campo: [[0, 'Merfolk Sovereign'], [0, KF], [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [A] }); igual([pt(e, objN(e, 0, 'Merfolk Sovereign')), pt(e, objN(e, 0, KF)), pt(e, bears(e))], [[2, 2], [3, 3], [2, 2]]);
  M.avancar(e); ativa(e, 'Merfolk Sovereign'); if (e.perg.tipo === 'alvo') ok(!e.perg.ops.some((o: any) => e.objs[o.o]?.n === 'Grizzly Bears'), 'Urso não é alvo'); resolveTudo(e, alvoN(e, KF, 0)); igual(bloqueadores(e, [KF]), [], 'não pode ser bloqueado'); igual(vida(e, 1), 37);
  const c = cena({ campo: [[0, 'Merfolk Sovereign'], [0, KF], [1, 'Hill Giant']] }); ok(bloqueadores(c, [KF]).includes('Hill Giant'), 'controle: sem ativar é bloqueável');
});
prova('Merrow Reejerey', 'outras criaturas Tritão suas +1/+1; você conjura mágica de Tritão: pode virar ou desvirar a permanente alvo', () => {
  const e = cena({ campo: [[0, 'Merrow Reejerey'], [0, 'Forest'], [0, 'Island'], [1, 'Hill Giant']], mao: [[0, KF], [0, KF], A] }); joga(e, KF, loga(ou(sim, modos(1), alvoN(e, 'Island', 0)))); igual(pt(e, objN(e, 0, KF)), [3, 3], '+1/+1');
  ok(!objN(e, 0, 'Island').virada && objN(e, 0, 'Forest').virada, 'desvirou a Ilha'); const v = cena({ campo: [[0, 'Merrow Reejerey'], [0, 'Forest'], [0, 'Island'], [1, 'Hill Giant']], mao: [[0, KF], A] });
  joga(v, KF, loga(ou(sim, modos(0), alvoN(v, 'Hill Giant', 1)))); ok(objN(v, 1, 'Hill Giant').virada, 'virou o Gigante do oponente');
  const n = cena({ campo: [[0, 'Merrow Reejerey'], [0, 'Forest', { virada: true }]], mao: [[0, 'Ornithopter'], A] }); joga(n, 'Ornithopter', ou(sim, modos(1), alvoN(n, 'Forest', 0))); ok(objN(n, 0, 'Forest').virada, 'mágica que não é Tritão: nada');
});
prova('Mist Dancer', 'voar; outros Tritões seus +1/+0 e voar; bis {5}{U}{U}: do cemitério, cópia com ímpeto que ataca e é sacrificada no fim', () => {
  const e = cena({ campo: [[0, 'Mist Dancer'], [0, KF], [0, 'Grizzly Bears']] }); ok(M.temKw(e, objN(e, 0, 'Mist Dancer'), 'voar'), 'voar'); igual([pt(e, objN(e, 0, 'Mist Dancer')), pt(e, objN(e, 0, KF)), pt(e, bears(e))], [[3, 3], [3, 2], [2, 2]]);
  ok(M.temKw(e, objN(e, 0, KF), 'voar') && !M.temKw(e, bears(e), 'voar'), 'Tritão voa, Urso não');
  const b = cena({ campo: terrenos(7, 0, 'Island'), mao: [A] }); noCemit(b, 'Mist Dancer'); M.avancar(b); ativa(b, 'Mist Dancer'); resolveTudo(b); const f = fichas(b); igual(f.length, 1, 'uma cópia (1 oponente)'); igual(f[0].n, 'Mist Dancer'); ok(M.temKw(b, f[0], 'pressa'), 'ímpeto');
  ok(naZona(b, 0, 'exilio').includes('Mist Dancer'), 'o card foi exilado'); andaAte(b, 'principal2', semBloqueio()); igual(vida(b, 1), 37, 'a cópia atacou (o motor declara sozinho)'); passoFinal(b); igual(fichas(b).length, 0, 'sacrificada no passo final');
  const s = cena({ campo: terrenos(6, 0, 'Island'), mao: [A] }); noCemit(s, 'Mist Dancer'); ok(!temAtivar(s, 'Mist Dancer'), 'com 6 não dá o bis');
});
prova('Prime Speaker Zegana', 'entra com X +1/+1, X = maior poder entre suas outras criaturas; entra: compra cartas igual ao poder dela', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest'], [0, 'Island'], [0, 'Island'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Hill Giant'], [0, 'Grizzly Bears'], [1, 'Balefire Dragon']], mao: [[0, 'Prime Speaker Zegana']] });
  const m0 = mao(e); joga(e, 'Prime Speaker Zegana'); const z = objN(e, 0, 'Prime Speaker Zegana'); igual(mais1(z), 3, 'maior poder meu: 3'); igual(pt(e, z), [4, 4]); igual(mao(e) - m0, -1 + 4, 'comprou 4');
});
prova('Seafloor Oracle', 'Tritão seu causa dano de combate a jogador: compra 1', () => {
  const e = cena({ campo: [[0, 'Seafloor Oracle'], [0, KF], [0, 'Grizzly Bears']] }); const m0 = mao(e); ataca(e, ['Seafloor Oracle', KF, 'Grizzly Bears']); igual(mao(e) - m0, 2, 'dois Tritões bateram (o Urso não conta)'); igual(vida(e, 1), 34);
});
reprovada('Singer of Swift Rivers', 'lampejo; entra: marcador de escudo em outra criatura alvo sua; você conjura mágicas de Tritão como se tivessem lampejo', 'o marcador shield entra no Urso (marc.shield = 1), mas o Murder destrói o Urso assim mesmo: o motor não tem a regra do marcador de escudo (122.1c: se seria destruída ou levaria dano, tira o escudo em vez disso). PROVADO: lampejo dela, Tritão com lampejo no turno do oponente (o Elfo não), e ela mesma não é alvo', () => {
  const t = cena({ campo: [[0, 'Forest'], [0, 'Island'], [0, 'Wastes'], [0, 'Forest'], [0, 'Island'], [0, 'Grizzly Bears']], mao: [[0, 'Singer of Swift Rivers'], [0, KF], [0, 'Llanowar Elves']] }); turnoDele(t);
  ok(temOp(t, 'conjurar', 'Singer of Swift Rivers'), 'lampejo: sai no turno dele'); ok(!temOp(t, 'conjurar', KF), 'o Tritão ainda não'); conj(t, 'Singer of Swift Rivers'); resolveTudo(t, alvoN(t, 'Grizzly Bears', 0)); minhaVez(t);
  ok(temOp(t, 'conjurar', KF), 'com a Singer o Tritão tem lampejo'); ok(!temOp(t, 'conjurar', 'Llanowar Elves'), 'o Elfo não');
  const e = cena({ campo: [[0, 'Forest'], [0, 'Island'], [0, 'Wastes'], [0, 'Mountain'], ...terrenos(3, 0, 'Swamp'), [0, 'Grizzly Bears']], mao: [[0, 'Singer of Swift Rivers'], [0, 'Murder'], [0, 'Shock'], A] }); let viuEla = false;
  joga(e, 'Singer of Swift Rivers', (p: any) => { if (p.tipo === 'alvo' && p.ops.some((o: any) => e.objs[o.o]?.n === 'Singer of Swift Rivers')) viuEla = true; return alvoN(e, 'Grizzly Bears', 0)(p); }); ok(!viuEla, 'ela mesma não é alvo');
  igual((bears(e).marc as any).shield, 1, 'escudo no Urso'); joga(e, 'Murder', alvoN(e, 'Grizzly Bears', 0)); ok(bears(e), 'o escudo salva da destruição'); igual((bears(e).marc as any).shield || 0, 0, 'e sai');
});
prova('Stonybrook Banneret', 'travessia de ilha; mágicas de Tritão e de Mago que você conjura custam {1} a menos', () => {
  const com = (ts: any[], n: string) => podeConjurar(cena({ campo: [[0, 'Stonybrook Banneret'], ...ts], mao: [[0, n], A] }), n);
  ok(com(terrenos(2, 0, 'Island'), 'Merfolk Sovereign'), 'Tritão {1}{U}{U} com 2 Ilhas'); ok(!com(terrenos(1, 0, 'Island'), 'Master of the Pearl Trident'), '{U}{U}: só o genérico baixa'); ok(com(terrenos(4, 0, 'Swamp'), 'Bloodline Necromancer'), 'Mago {4}{B} com 4');
  ok(!com(terrenos(3), 'Hill Giant'), 'Gigante sem desconto'); ok(!podeConjurar(cena({ campo: [[1, 'Stonybrook Banneret'], ...terrenos(2, 0, 'Island')], mao: [[0, 'Merfolk Sovereign'], A] }), 'Merfolk Sovereign'), 'o do oponente não me ajuda');
  igual(bloqueadores(cena({ campo: [[0, 'Stonybrook Banneret'], [1, 'Hill Giant'], [1, 'Island']] }), ['Stonybrook Banneret']), [], 'travessia de ilha');
});
prova('Svyelun of Sea and Sky', 'indestrutível enquanto você controlar dois outros Tritões; ataca: compra 1; outros Tritões seus têm resguardo {1}', () => {
  const e = cena({ campo: [[0, 'Svyelun of Sea and Sky'], [0, KF], [0, KF], [0, 'Grizzly Bears'], [1, KF]] }); const s = objN(e, 0, 'Svyelun of Sea and Sky'); ok(M.temKw(e, s, 'indestrutivel'), '2 outros Tritões: indestrutível');
  ok(M.temKw(e, objN(e, 0, KF), 'resguardo') && !M.temKw(e, s, 'resguardo') && !M.temKw(e, bears(e), 'resguardo') && !M.temKw(e, objN(e, 1, KF), 'resguardo'), 'resguardo só nos meus outros Tritões');
  const m0 = mao(e); ataca(e, ['Svyelun of Sea and Sky']); igual(mao(e) - m0, 1, 'comprou'); const u = cena({ campo: [[0, 'Svyelun of Sea and Sky'], [0, KF], [0, 'Grizzly Bears']] }); ok(!M.temKw(u, objN(u, 0, 'Svyelun of Sea and Sky'), 'indestrutivel'), 'com 1 outro Tritão não');
});
prova('Tishana, Voice of Thunder', 'poder e resistência = cartas na sua mão; entra: compra 1 por criatura sua (o "sem máximo de mão" não foi provado)', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Island'], ...terrenos(5, 0, 'Wastes'), [0, 'Grizzly Bears'], [0, 'Hill Giant'], [1, 'Hill Giant']], mao: [[0, 'Tishana, Voice of Thunder'], A] }); joga(e, 'Tishana, Voice of Thunder');
  const t = objN(e, 0, 'Tishana, Voice of Thunder'); igual(mao(e), 1 + 3, 'comprou 3 (Urso, Gigante e ela)'); igual(pt(e, t), [4, 4], 'P/R = mão'); M.comprar(e, 0, 2); igual(pt(e, t), [6, 6], 'acompanha a mão');
});
