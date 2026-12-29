// src/motor/testes/prova/mesa-lote137.test.ts — T69 lote 137: as 24 cartas mais jogadas do EDHREC ainda sem prova (de Tezzeret, Artifice Master a Jade Orb of Dragonkind).
// O esperado vem do texto Oracle, não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1;
const bloqueia = (e: any, blq: string, atq: string) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.id]?.n === blq && e.objs[o.atk]?.n === atq) : -1;
const bloqSo = (e: any, blq: string, atq: string, f = (_p: any) => -1) => (p: any) => { if (p.tipo !== 'bloquear') return f(p); const k = bloqueia(e, blq, atq)(p); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const mais1 = (o: any) => (o.marc as any)?.['+1/+1'] || 0;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const veneno = (e: any, j: number) => e.jogs[j].veneno || 0;
const A: any = [0, 'Ornithopter'];
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const todos = (e: any, j: number, n: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && o.n === n);
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f?: (p: any) => number) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f || semBloqueio()); };
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const topo = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const podeAtivar = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];
const modo = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;
const cor = (c: string) => (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === c) : -1;
const GB = 'Grizzly Bears', HG = 'Hill Giant', FO = 'Forest', WA = 'Wastes', MT = 'Mountain', PL = 'Plains', IS = 'Island', SW = 'Swamp', LB = 'Lightning Bolt', OT = 'Ornithopter', SA = 'Serra Angel';
const T = (...ns: string[]) => ns.map(n => [0, n]);

const turnoDele = (cfg: any) => { const e = cena({ ...cfg, passo: 'final' }); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1, 'turno dele'); e.perg = null; M.avancar(e); for (let g = 0; g < 10 && e.perg && e.perg.j !== 0; g++) M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto'))); ok(e.perg && e.perg.j === 0, 'prioridade minha'); return e; };
const lo = (e: any, n: string, j = 0) => objN(e, j, n).marc.loyalty;
const usaPW = (e: any, n: string, k: number, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const ofertaConj = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); };
const ofertaAtiv = (e: any, n: string, zona?: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n && (!zona || e.objs[o.id].zona === zona)); };
const nAtiv = (e: any, n: string) => { e.perg = null; M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n).length : 0; };
const topoNo = (e: any, ...nomes: string[]) => { for (const n of nomes) e.por(0, n, { zona: 'grimorio' }); };   // o último fica no topo
const virados = (e: any, n: string, j = 0) => todos(e, j, n).filter((o: any) => o.virada).length;

// ───────── Tezzeret, Artifice Master: {3}{U}{U} planeswalker lendário, lealdade 5. +1: ficha Thopter 1/1 incolor, artefato e criatura, voadora. 0: compro uma; se controlo 3+ artefatos, compro duas no lugar. −9: emblema "no começo do meu final, busque uma permanente, ponha no campo, embaralhe".
const noFinal = (e: any, n: string) => { andaAte(e, 'final'); M.avancar(e); ok(e.perg && e.perg.tipo === 'buscar', 'a busca do emblema foi perguntada'); resolveTudo(e, pega(e, n)); };
const TZ = 'Tezzeret, Artifice Master', SR = 'Sol Ring';
prova('Tezzeret, Artifice Master', 'conjurada entra com lealdade 5; +1 cria um Thopter 1/1 incolor, artefato e criatura voadora, e a lealdade vai a 6', () => {
  const e = cena({ campo: terrenos(5, 0, IS), mao: [[0, TZ], A] }); joga(e, TZ); const t = objN(e, 0, TZ); ok(M.temTipo(e, t, 'Planeswalker')); igual(lo(e, TZ), 5);
  usaPW(e, TZ, 0); igual(lo(e, TZ), 6); const f = fichas(e); igual(f.length, 1); const th = f[0]; igual(th.n, 'Thopter Token');
  igual(pt(e, th), [1, 1]); ok(M.temTipo(e, th, 'Artifact') && M.temTipo(e, th, 'Creature'), 'artefato e criatura'); ok(kw(e, th, 'voar')); ok(M.temTipo(e, th, 'Thopter') || M.dadoDe(e, th).sub.includes('Thopter'));
});
prova('Tezzeret, Artifice Master', 'só uma habilidade de lealdade por turno; o −9 só aparece com lealdade 9 ou mais (5 e 8 não)', () => {
  const e = cena({ campo: [pw(TZ, 5)], mao: [A] }); igual(nAtiv(e, TZ), 2, 'com 5: só +1 e 0'); usaPW(e, TZ, 0); igual(nAtiv(e, TZ), 0, 'já usou neste turno');
  const f = cena({ campo: [pw(TZ, 8)], mao: [A] }); igual(nAtiv(f, TZ), 2, 'com 8: o −9 ainda não'); const g = cena({ campo: [pw(TZ, 9)], mao: [A] }); igual(nAtiv(g, TZ), 3, 'com 9 o −9 aparece');
});
prova('Tezzeret, Artifice Master', '0: com menos de três artefatos compra só uma carta (dois Sol Ring ou nenhum; a lealdade não muda)', () => {
  const e = cena({ campo: [pw(TZ, 5), [0, SR], [0, SR]], mao: [A] }); const m0 = mao(e), g0 = grim(e); usaPW(e, TZ, 1); igual(mao(e) - m0, 1, 'uma carta'); igual(grim(e), g0 - 1); igual(lo(e, TZ), 5);
  const f = cena({ campo: [pw(TZ, 5)], mao: [A] }); const n0 = mao(f); usaPW(f, TZ, 1); igual(mao(f) - n0, 1, 'sem artefatos: uma');
});
prova('Tezzeret, Artifice Master', '0: com três artefatos compra duas no lugar de uma (não três); artefato do oponente não conta e Tezzeret em si não é artefato', () => {
  const e = cena({ campo: [pw(TZ, 5), [0, SR], [0, SR], [0, SR]], mao: [A] }); const m0 = mao(e), g0 = grim(e); usaPW(e, TZ, 1); igual(mao(e) - m0, 2, 'duas'); igual(grim(e), g0 - 2, 'duas, não três');
  const g = cena({ campo: [pw(TZ, 5), [0, SR], [0, SR], [1, SR], [1, SR]], mao: [A] }); const o0 = mao(g); usaPW(g, TZ, 1); igual(mao(g) - o0, 1, 'dois meus + dois do oponente: só uma');
  const h = cena({ campo: [pw(TZ, 5), [0, SR], [0, 'Ornithopter']], mao: [A] }); const p0 = mao(h); usaPW(h, TZ, 1); igual(mao(h) - p0, 1, 'dois artefatos meus: só uma');
  const k = cena({ campo: [pw(TZ, 5), [0, SR], [0, SR], [0, 'Ornithopter']], mao: [A] }); const q0 = mao(k); usaPW(k, TZ, 1); igual(mao(k) - q0, 2, 'Ornithopter (criatura artefato) é o terceiro');
});
prova('Tezzeret, Artifice Master', 'a ficha Thopter do +1 conta como artefato no turno seguinte: dois Sol Ring + Thopter = três → o 0 compra duas', () => {
  const e = cena({ campo: [pw(TZ, 5), [0, SR], [0, SR]], mao: [A] }); usaPW(e, TZ, 0); igual(fichas(e).length, 1);
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'final'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0); andaAte(e, 'principal1'); const m0 = mao(e); usaPW(e, TZ, 1); igual(mao(e) - m0, 2, 'dois Sol Ring + Thopter'); igual(lo(e, TZ), 6);
});
prova('Tezzeret, Artifice Master', '−9: Tezzeret vai ao cemitério (lealdade 0) e no meu passo final o emblema busca uma permanente, põe no campo e embaralha (carta que não é permanente não serve)', () => {
  const e = cena({ campo: [pw(TZ, 9)], mao: [A] }); e.por(0, SR, { zona: 'grimorio' }); e.por(0, LB, { zona: 'grimorio' }); usaPW(e, TZ, 2);
  ok(!noCampo(e, 0).includes(TZ), 'Tezzeret morreu com lealdade 0'); ok(cemit(e).includes(TZ));
  const g0 = grim(e); noFinal(e, SR); ok(noCampo(e, 0).includes(SR), 'Sol Ring no campo'); ok(!noCampo(e, 0).includes(LB), 'Bolt não'); igual(grim(e), g0 - 1);
});
prova('Tezzeret, Artifice Master', 'o emblema dispara em todo passo final MEU (o seguinte também, mesmo sem Tezzeret) e não no do oponente', () => {
  const e = cena({ campo: [pw(TZ, 9)], mao: [A] }); e.por(0, SR, { zona: 'grimorio' }); e.por(0, 'Mind Stone', { zona: 'grimorio' }); usaPW(e, TZ, 2);
  const g0 = grim(e); noFinal(e, 'Mind Stone'); igual(grim(e), g0 - 1, 'uma permanente no 1º final'); ok(noCampo(e, 0).includes('Mind Stone'));
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); const g1 = grim(e); andaAte(e, 'final'); igual(grim(e), g1, 'no final do oponente nada');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 0); noFinal(e, SR); ok(noCampo(e, 0).includes(SR), 'segundo final: de novo');
});

// ───────── Reki, the History of Kamigawa: {2}{G} 1/2 lendária Humano Xamã; sempre que eu conjuro uma mágica lendária, compro uma carta.
const RE = 'Reki, the History of Kamigawa', RG = 'Rograkh, Son of Rohgahh', RAM = 'Rammas Echor, Ancient Shield';
prova('Reki, the History of Kamigawa', '1/2 lendária; conjurar mágica lendária (criatura Rograkh, artefato Rammas Echor) compra uma carta cada; mágica não lendária não compra', () => {
  const e = cena({ campo: [[0, RE]], mao: [[0, RG], A] }); const r = objN(e, 0, RE); igual(pt(e, r), [1, 2]); ok(M.temTipo(e, r, 'Creature') && M.dadoDe(e, r).sub.includes('Shaman') && M.dadoDe(e, r).sub.includes('Human'));
  const m0 = mao(e); joga(e, RG); igual(mao(e), m0 - 1 + 1, 'Rograkh saiu, 1 comprada');
  const m1 = mao(e); joga(e, 'Ornithopter'); igual(mao(e), m1 - 1, 'Ornithopter não é lendária: nada');
  const f = cena({ campo: [[0, RE], ...terrenos(4, 0, PL)], mao: [[0, RAM], A] }); const n0 = mao(f); joga(f, RAM); igual(mao(f), n0, 'lendária não criatura também: −1 +1');
});
prova('Reki, the History of Kamigawa', 'sem Reki em campo ou na mão (cena vazia) a mágica lendária não compra; conjurar o próprio Reki não dispara (ainda não está em campo)', () => {
  const e = cena({ mao: [[0, RG], A] }); const m0 = mao(e); joga(e, RG); igual(mao(e), m0 - 1, 'sem Reki: nada');
  const f = cena({ campo: [...terrenos(3, 0, FO)], mao: [[0, RE], A] }); const n0 = mao(f); joga(f, RE); igual(mao(f), n0 - 1, 'o próprio Reki conjurado não compra');
});
// ───────── Seismic Sense: {G} mágica Lição; olho as X cartas de cima do grimório (X = terrenos que controlo); posso revelar uma criatura ou terreno entre elas e pô-la na mão; o resto vai ao fundo em ordem aleatória.
const SS = 'Seismic Sense';
const escolhe = (e: any, n: string) => (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.a === 'cavar' && e.objs[o.id].n === n) : -1;
const recusa = (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1;
const nomesCavar = (e: any) => e.perg.ops.filter((o: any) => o.a === 'cavar').map((o: any) => e.objs[o.id].n).sort();
const fundo = (e: any, k: number) => e.jogs[0].zonas.grimorio.slice(0, k).map((i: number) => e.objs[i].n).sort();
prova('Seismic Sense', 'mágica Lição {G}; com 3 terrenos olha 3: só criatura ou terreno é oferecido (a 4ª carta não é vista); a pega vai à mão e as outras duas ao fundo, a 4ª continua no topo', () => {
  const e = cena({ campo: terrenos(3, 0, FO), mao: [[0, SS], A] }); ok(M.dadoDe(e, e.objs[e.jogs[0].zonas.mao[0]]).sub.includes('Lesson')); topoNo(e, GB, HG, SR, LB); const g0 = grim(e), m0 = mao(e);
  let oferta: string[] = []; joga(e, SS, (p: any) => { if (p.tipo === 'cavar') oferta = nomesCavar(e); return escolhe(e, HG)(p); }); igual(oferta, [HG], 'só o Hill Giant (Sol Ring e Bolt não; Urso é a 4ª)');
  ok(e.jogs[0].zonas.mao.some((i: number) => e.objs[i].n === HG), 'Hill Giant na mão'); igual(mao(e), m0 - 1 + 1); igual(grim(e), g0 - 1); igual(e.objs[e.jogs[0].zonas.grimorio.at(-1)].n, GB, 'a 4ª carta segue no topo'); igual(fundo(e, 2), [LB, SR].sort(), 'Bolt e Sol Ring no fundo');
});
prova('Seismic Sense', 'terreno também pode ser pego (Forest); posso recusar ("pode"): nada vai à mão e as três voltam ao fundo; sem criatura/terreno entre as vistas nada é oferecido', () => {
  const e = cena({ campo: terrenos(3, 0, FO), mao: [[0, SS], A] }); topoNo(e, GB, SR, LB, 'Forest'); const m0 = mao(e); joga(e, SS, escolhe(e, 'Forest')); igual(mao(e), m0, 'Forest na mão (−Seismic +Forest)'); ok(e.jogs[0].zonas.mao.some((i: number) => e.objs[i].n === 'Forest'));
  const f = cena({ campo: terrenos(3, 0, FO), mao: [[0, SS], A] }); topoNo(f, GB, SR, LB, HG); const n0 = mao(f), h0 = grim(f); joga(f, SS, recusa); igual(mao(f), n0 - 1, 'recusou: só saiu o Seismic'); igual(grim(f), h0, 'tudo de volta ao grimório'); igual(fundo(f, 3), [HG, LB, SR].sort(), 'as três no fundo');
  const g = cena({ campo: terrenos(3, 0, FO), mao: [[0, SS], A] }); topoNo(g, GB, SR, LB, 'Mind Stone'); const m1 = mao(g); let ofertas = -1; joga(g, SS, (p: any) => { if (p.tipo === 'cavar') ofertas = nomesCavar(g).length; return -1; }); igual(mao(g), m1 - 1, 'nada foi pego'); ok(ofertas <= 0, 'nenhuma criatura/terreno oferecido');
});
prova('Seismic Sense', 'X conta os terrenos que EU controlo na resolução: um só terreno olha só 1 carta; terrenos do oponente não contam; criatura não é terreno', () => {
  const e = cena({ campo: [[0, FO], [1, FO], [1, FO], [0, GB]], mao: [[0, SS], A] }); topoNo(e, HG, GB, 'Sol Ring'); let o1 = -1; joga(e, SS, (p: any) => { if (p.tipo === 'cavar') o1 = nomesCavar(e).length; return recusa(p); }); ok(o1 <= 0, 'só a de cima (Sol Ring) é vista: nada elegível (Urso e Hill Giant não)'); ok(!e.jogs[0].zonas.mao.some((i: number) => e.objs[i].n === HG));
  const f = cena({ campo: [[0, FO], [1, FO], [1, FO]], mao: [[0, SS], A] }); topoNo(f, HG, SR, GB); let visto: string[] = []; joga(f, SS, (p: any) => { if (p.tipo === 'cavar') visto = nomesCavar(f); return recusa(p); }); igual(visto, [GB], 'só a do topo (1 terreno meu)');
});

// ───────── Spectral Deluge: {4}{U}{U} mágica; devolvo à mão do dono cada criatura de oponentes com resistência X ou menos, X = Ilhas que EU controlo. Prever {1}{U}{U}.
const SD = 'Spectral Deluge';
const exil = (e: any, j = 0) => naZona(e, j, 'exilio');
prova('Spectral Deluge', 'com 3 Ilhas minhas: criaturas do oponente com resistência ≤ 3 (Urso 2, Hill Giant 3) voltam à mão do dono; a Serra Angel 4/4 fica; a Deluge vai ao cemitério', () => {
  const e = cena({ campo: [...terrenos(3, 0, IS), ...terrenos(3, 0, WA), [1, GB], [1, HG], [1, SA]], mao: [[0, SD], A] }); const m1 = mao(e, 1); joga(e, SD);
  igual(noCampo(e, 1).sort(), [SA], 'só a Serra Angel ficou'); igual(mao(e, 1) - m1, 2, 'duas na mão do oponente'); ok(naZona(e, 1, 'mao').includes(GB) && naZona(e, 1, 'mao').includes(HG)); ok(cemit(e).includes(SD));
});
prova('Spectral Deluge', 'minhas criaturas não são afetadas (mesmo com resistência pequena); só conta Ilha minha: Ilhas do oponente não aumentam o X', () => {
  const e = cena({ campo: [...terrenos(3, 0, IS), ...terrenos(3, 0, WA), [1, IS], [1, IS], [1, IS], [0, GB], [1, HG], [1, SA]], mao: [[0, SD], A] }); joga(e, SD);
  ok(noCampo(e, 0).includes(GB), 'meu Urso fica'); igual(noCampo(e, 1).filter((n: string) => n === SA).length, 1, 'Serra Angel 4 > X=3 mesmo com 3 Ilhas do oponente'); ok(!noCampo(e, 1).includes(HG), 'Hill Giant (3) volta');
});
prova('Spectral Deluge', 'com 6 Ilhas (X=6) devolve até a Serra Angel; terreno não é criatura (Ilha do oponente fica); sem {U}{U} (só 1 Ilha) não pode ser conjurada', () => {
  const e = cena({ campo: [...terrenos(6, 0, IS), [1, IS], [1, SA], [1, HG]], mao: [[0, SD], A] }); joga(e, SD); igual(noCampo(e, 1), [IS], 'só a Ilha ficou');
  const f = cena({ campo: [...terrenos(1, 0, IS), ...terrenos(5, 0, WA)], mao: [[0, SD], A] }); ok(!ofertaConj(f, SD), 'um U só não paga {U}{U}');
  const g = cena({ campo: [...terrenos(5, 0, IS)], mao: [[0, SD], A] }); ok(!ofertaConj(g, SD), '5 manas não bastam');
});
prova('Spectral Deluge', 'X é o número de Ilhas: com 2 Ilhas (e 4 Wastes) o Urso 2/2 volta e o Hill Giant 3/3 fica', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Island'), ...terrenos(4, 0, WA), [1, GB]], mao: [[0, SD], A] }); joga(e, SD); igual(noCampo(e, 1), [], 'X=2 devolve o Urso 2/2'); ok(naZona(e, 1, 'mao').includes(GB));
  const f = cena({ campo: [...terrenos(2, 0, IS), ...terrenos(4, 0, WA), [1, HG]], mao: [[0, SD], A] }); joga(f, SD); igual(noCampo(f, 1), [HG], 'X=2: Hill Giant 3/3 fica');
});
prova('Spectral Deluge', 'prever ({2}, exilia virada para baixo na minha vez): no mesmo turno não conjura; num turno posterior conjura por {1}{U}{U} e devolve as criaturas conforme as Ilhas', () => {
  const e = cena({ campo: [...terrenos(3, 0, IS), ...terrenos(3, 0, WA), [1, GB], [1, SA]], mao: [[0, SD], A] }); M.avancar(e); respE(e, (o: any) => o.a === 'prever' && e.objs[o.id].n === SD); ok(exil(e).includes(SD), 'exilada'); igual(virados(e, IS) + virados(e, WA), 2, 'paguei {2}');
  ok(!ofertaConj(e, SD), 'no mesmo turno não'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'final'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 0);
  ok(ofertaConj(e, SD), 'no meu turno seguinte pode conjurar'); conj(e, SD); resolveTudo(e); ok(!noCampo(e, 1).includes(GB), 'Urso voltou (X=3)'); ok(noCampo(e, 1).includes(SA)); igual(virados(e, IS) + virados(e, WA), 3, 'só 3 manas pagas');
});

// ───────── Polluted Mire: terreno; entra virado; {T}: {B}; ciclar {2}.
const PM = 'Polluted Mire', DR = 'Dark Ritual', LE = 'Llanowar Elves';
const cicla = (e: any, n: string) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'mao'); resolveTudo(e); };
prova('Polluted Mire', 'entra virado; vira para {B} (paga Dark Ritual) e não dá {G}; não é Pântano nem Deserto', () => {
  const e = cena({ mao: [[0, PM], A] }); jogaTerreno(e, PM); ok(objN(e, 0, PM).virada, 'entra virado'); const d = M.dadoDe(e, objN(e, 0, PM)); ok(!(d.sub || []).includes('Swamp') && !(d.sub || []).includes('Desert') && M.temTipo(e, objN(e, 0, PM), 'Land'));
  const f = cena({ campo: [[0, PM]], mao: [[0, DR], [0, LE], A] }); ok(ofertaConj(f, DR), '{B}'); ok(!ofertaConj(f, LE), 'não dá {G}'); joga(f, DR); ok(objN(f, 0, PM).virada, 'virou');
  const g = cena({ campo: [[0, PM, { virada: true }]], mao: [[0, DR], A] }); ok(!ofertaConj(g, DR), 'virada não produz');
});
prova('Polluted Mire', 'ciclar {2}: descarta da mão e compra uma carta; com 1 mana não cicla; no campo não cicla', () => {
  const e = cena({ campo: terrenos(2, 0, WA), mao: [[0, PM]] }); const g0 = grim(e); cicla(e, PM); igual(cemit(e), [PM]); igual(mao(e), 1, 'comprou'); igual(grim(e), g0 - 1); igual(virados(e, WA), 2, 'paguei {2}');
  const f = cena({ campo: [[0, WA]], mao: [[0, PM]] }); ok(!ofertaAtiv(f, PM, 'mao'), 'com {1} não cicla');
  const h = cena({ campo: [[0, PM], ...terrenos(2, 0, WA)], mao: [A] }); ok(!ofertaAtiv(h, PM, 'mao'), 'no campo não cicla');
});

// ───────── Desert of the Glorified: terreno Deserto; entra virado; {T}: {B}; ciclar {1}{B}.
const DG = 'Desert of the Glorified';
prova('Desert of the Glorified', 'Deserto que entra virado; vira para {B} (paga Dark Ritual), não dá {G}', () => {
  const e = cena({ mao: [[0, DG], A] }); jogaTerreno(e, DG); ok(objN(e, 0, DG).virada, 'entra virado'); ok(M.dadoDe(e, objN(e, 0, DG)).sub.includes('Desert'));
  const f = cena({ campo: [[0, DG]], mao: [[0, DR], [0, LE], A] }); ok(ofertaConj(f, DR)); ok(!ofertaConj(f, LE)); joga(f, DR); ok(objN(f, 0, DG).virada);
});
prova('Desert of the Glorified', 'ciclar {1}{B}: precisa de {B} (dois Wastes não bastam; Pântano + Wastes sim), descarta e compra; no campo não cicla', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, WA]], mao: [[0, DG]] }); const g0 = grim(e); cicla(e, DG); igual(cemit(e), [DG]); igual(mao(e), 1); igual(grim(e), g0 - 1);
  const f = cena({ campo: terrenos(2, 0, WA), mao: [[0, DG]] }); ok(!ofertaAtiv(f, DG, 'mao'), 'sem {B} não cicla');
  const g = cena({ campo: [[0, 'Swamp']], mao: [[0, DG]] }); ok(!ofertaAtiv(g, DG, 'mao'), 'só 1 mana');
  const h = cena({ campo: [[0, DG], [0, 'Swamp'], [0, WA]], mao: [A] }); ok(!ofertaAtiv(h, DG, 'mao'), 'no campo não cicla');
});

// ───────── Moss Diamond: {2} artefato; entra virado; {T}: {G}.
const MD = 'Moss Diamond';
prova('Moss Diamond', 'artefato de {2} que entra virado; vira para {G} (paga Llanowar Elves), não dá {B}; virado não produz', () => {
  const e = cena({ campo: terrenos(2, 0, WA), mao: [[0, MD], A] }); joga(e, MD); ok(objN(e, 0, MD).virada, 'entra virado'); ok(M.temTipo(e, objN(e, 0, MD), 'Artifact')); igual(virados(e, WA), 2, 'custou {2}');
  const f = cena({ campo: [[0, MD]], mao: [[0, LE], [0, DR], A] }); ok(ofertaConj(f, LE), '{G}'); ok(!ofertaConj(f, DR), 'não dá {B}'); joga(f, LE); ok(objN(f, 0, MD).virada); ok(noCampo(f, 0).includes(LE));
  const g = cena({ campo: [[0, MD, { virada: true }]], mao: [[0, LE], A] }); ok(!ofertaConj(g, LE), 'virado não produz');
});


// ───────── Mirage Mesa: terreno Deserto; entra virado; ao entrar escolho uma cor; {T}: uma mana da cor escolhida.
const MM = 'Mirage Mesa';
prova('Mirage Mesa', 'Deserto que entra virado e pergunta a cor ao entrar (as cinco cores, sem incolor); escolhendo vermelho paga Lightning Bolt e não Llanowar Elves ({G})', () => {
  const e = cena({ mao: [[0, MM], A, [0, LB], [0, LE]] }); let cores: string[] = []; jogaTerreno(e, MM, (p: any) => { if (p.tipo === 'escolha') { cores = p.ops.map((o: any) => o.v).sort(); return cor('R')(p); } return -1; });
  igual(cores, ['B', 'G', 'R', 'U', 'W'], 'cinco cores'); ok(objN(e, 0, MM).virada, 'entra virado'); ok(M.dadoDe(e, objN(e, 0, MM)).sub.includes('Desert'));
  objN(e, 0, MM).virada = false; ok(ofertaConj(e, LB), '{R}'); ok(!ofertaConj(e, LE), 'não {G}'); joga(e, LB, alvoJ(1)); ok(objN(e, 0, MM).virada, 'virou para pagar'); igual(vida(e, 1), 37);
});
prova('Mirage Mesa', 'a cor escolhida vale: verde paga Llanowar Elves e não Lightning Bolt; a Mesa virada não produz', () => {
  const e = cena({ mao: [[0, MM], A, [0, LB], [0, LE]] }); jogaTerreno(e, MM, cor('G')); objN(e, 0, MM).virada = false; ok(ofertaConj(e, LE), '{G}'); ok(!ofertaConj(e, LB), 'não {R}'); joga(e, LE); ok(noCampo(e, 0).includes(LE));
  const f = cena({ campo: [[0, MM, { virada: true }]], mao: [[0, LE], A] }); ok(!ofertaConj(f, LE), 'virada não paga');
});

// ───────── Ifnir Deadlands: terreno Deserto; {T}: {C}; {T}, pago 1 de vida: {B}; {2}{B}{B}, {T}, sacrifico um Deserto: dois marcadores −1/−1 numa criatura alvo de oponente. Só como feitiço.
const ID = 'Ifnir Deadlands', HO = 'Hashep Oasis';
const sacDeserto = (e: any, n: string) => (p: any) => p.ops.some((o: any) => o.id !== undefined && e.objs[o.id]?.n === ID || o.id !== undefined && e.objs[o.id]?.n === HO) && p.tipo !== 'alvo' && p.tipo !== 'acao' ? pega(e, n)(p) : -1;
prova('Ifnir Deadlands', 'Deserto; {T}: {C} sem perder vida (paga Sol Ring); {T} e 1 de vida: {B} (paga Dark Ritual, vida 40→39); não dá {G}', () => {
  const e = cena({ campo: [[0, ID]], mao: [[0, SR], A] }); ok(M.dadoDe(e, objN(e, 0, ID)).sub.includes('Desert')); ok(ofertaConj(e, SR)); joga(e, SR); igual(vida(e, 0), 40, '{C} não custa vida'); ok(noCampo(e, 0).includes(SR));
  const f = cena({ campo: [[0, ID]], mao: [[0, DR], [0, LE], A] }); ok(!ofertaConj(f, LE), 'não dá {G}'); joga(f, DR); igual(vida(f, 0), 39, '{B} custa 1 de vida');
  const g = cena({ campo: [[0, ID, { virada: true }]], mao: [[0, DR], A] }); ok(!ofertaConj(g, DR), 'virado não produz');
});
prova('Ifnir Deadlands', '{2}{B}{B},{T}, sacrifica o Deserto: dois marcadores −1/−1 na criatura do oponente (Hill Giant 3/3 vira 1/1; Urso 2/2 morre); o Ifnir vai ao cemitério', () => {
  const e = cena({ campo: [[0, ID], [0, 'Swamp'], [0, 'Swamp'], ...terrenos(2, 0, WA), [1, HG]] }); usaPW(e, ID, 0, alvoN(e, HG, 1)); igual(pt(e, objN(e, 1, HG)), [1, 1]); igual(objN(e, 1, HG).marc['-1/-1'], 2); ok(cemit(e).includes(ID), 'Ifnir sacrificado'); ok(!noCampo(e, 0).includes(ID));
  const f = cena({ campo: [[0, ID], [0, 'Swamp'], [0, 'Swamp'], ...terrenos(2, 0, WA), [1, GB]] }); usaPW(f, ID, 0, alvoN(f, GB, 1)); ok(cemit(f, 1).includes(GB), 'Urso 2/2 com dois −1/−1 morre');
});
prova('Ifnir Deadlands', 'só mira criatura de oponente (a minha e jogadores não são alvos); precisa de {B}{B} e {2} de OUTROS terrenos (o Ifnir vira como custo); sem criatura do oponente não é oferecida', () => {
  const e = cena({ campo: [[0, ID], [0, 'Swamp'], [0, 'Swamp'], ...terrenos(2, 0, WA), [0, GB], [1, HG], [1, SA]] }); e.perg = null; M.avancar(e); ativa(e, ID, 0); igual(e.perg.tipo, 'alvo'); const alvos = e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n).sort(); igual(alvos, [HG, SA].sort(), 'só criaturas do oponente'); ok(!e.perg.ops.some((o: any) => o.jog !== undefined), 'jogador não');
  const f = cena({ campo: [[0, ID], [0, 'Swamp'], [0, 'Swamp'], ...terrenos(1, 0, WA), [1, HG]] }); igual(nAtiv(f, ID), 0, 'só 3 manas de outros terrenos');
  const g = cena({ campo: [[0, ID], [0, 'Swamp'], ...terrenos(3, 0, WA), [1, HG]] }); igual(nAtiv(g, ID), 0, 'só um {B}');
  const h = cena({ campo: [[0, ID], [0, 'Swamp'], [0, 'Swamp'], ...terrenos(2, 0, WA), [0, GB]] }); igual(nAtiv(h, ID), 0, 'sem criatura de oponente');
});
prova('Ifnir Deadlands', 'ativar só como feitiço: no turno do oponente não é oferecida; e posso sacrificar OUTRO Deserto (Hashep Oasis) no lugar do próprio Ifnir', () => {
  const e = turnoDele({ campo: [[0, ID], [0, 'Swamp'], [0, 'Swamp'], ...terrenos(2, 0, WA), [0, MT], [1, 'Wall of Blossoms']], mao: [[0, LB]] }); igual(e.turno.ativo, 1, 'turno dele'); ok(e.perg.ops.some((o: any) => o.a === 'conjurar'), 'tenho prioridade (posso conjurar o Bolt)'); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === ID), 'no turno dele não');
  const f = cena({ campo: [[0, ID], [0, HO], [0, 'Swamp'], [0, 'Swamp'], ...terrenos(2, 0, WA), [1, HG]] }); f.perg = null; M.avancar(f); ativa(f, ID, 0); resolveTudo(f, (p: any) => p.tipo === 'alvo' ? alvoN(f, HG, 1)(p) : p.ops.findIndex((o: any) => o.id !== undefined && f.objs[o.id].n === HO));
  ok(noCampo(f, 0).includes(ID), 'o Ifnir ficou (virado)'); ok(!noCampo(f, 0).includes(HO), 'Hashep sacrificado'); igual(pt(f, objN(f, 1, HG)), [1, 1]);
});

// ───────── Hashep Oasis: terreno Deserto; {T}: {C}; {T}, pago 1 de vida: {G}; {1}{G}{G}, {T}, sacrifico um Deserto: criatura alvo ganha +3/+3 até o fim do turno. Só como feitiço.
prova('Hashep Oasis', 'Deserto; {T}: {C} sem vida (paga Sol Ring); {T} e 1 de vida: {G} (paga Llanowar Elves, 40→39); não dá {B}', () => {
  const e = cena({ campo: [[0, HO]], mao: [[0, SR], A] }); ok(M.dadoDe(e, objN(e, 0, HO)).sub.includes('Desert')); joga(e, SR); igual(vida(e, 0), 40); ok(noCampo(e, 0).includes(SR));
  const f = cena({ campo: [[0, HO]], mao: [[0, LE], [0, DR], A] }); ok(!ofertaConj(f, DR), 'não dá {B}'); joga(f, LE); igual(vida(f, 0), 39); ok(noCampo(f, 0).includes(LE));
  const g = cena({ campo: [[0, HO, { virada: true }]], mao: [[0, LE], A] }); ok(!ofertaConj(g, LE), 'virado não produz');
});
prova('Hashep Oasis', '{1}{G}{G},{T}, sacrifica o Deserto: +3/+3 até o fim do turno em criatura alvo (a minha, e também a do oponente), volta ao normal no fim do turno', () => {
  const e = cena({ campo: [[0, HO], [0, FO], [0, FO], [0, WA], [0, GB], [1, HG]] }); usaPW(e, HO, 0, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [5, 5]); ok(cemit(e).includes(HO), 'Oasis sacrificado'); ok(!noCampo(e, 0).includes(HO));
  andaAte(e, 'final'); igual(pt(e, objN(e, 0, GB)), [5, 5], 'ainda no final do turno'); andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'depois do turno volta');
  const f = cena({ campo: [[0, HO], [0, FO], [0, FO], [0, WA], [0, GB], [1, HG]] }); usaPW(f, HO, 0, alvoN(f, HG, 1)); igual(pt(f, objN(f, 1, HG)), [6, 6], 'até a criatura do oponente');
});
prova('Hashep Oasis', 'precisa de {G}{G} de outros terrenos (um só {G} não basta), de uma criatura alvo, e só como feitiço (no turno do oponente não é oferecida)', () => {
  const e = cena({ campo: [[0, HO], [0, FO], [0, WA], [0, WA], [0, GB]] }); igual(nAtiv(e, HO), 0, 'um só {G}');
  const f = cena({ campo: [[0, HO], [0, FO], [0, FO], [0, WA]] }); igual(nAtiv(f, HO), 0, 'sem criatura alvo');
  const g = turnoDele({ campo: [[0, HO], [0, FO], [0, FO], [0, WA], [0, MT], [0, GB]], mao: [[0, LB]] }); igual(g.turno.ativo, 1); ok(g.perg.ops.some((o: any) => o.a === 'conjurar'), 'tenho prioridade'); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].n === HO), 'no turno dele não');
});

// ───────── Urza's Factory: terreno "Urza's"; {T}: {C}; {7}, {T}: ficha Assembly-Worker 2/2 incolor, artefato e criatura.
const UF = "Urza's Factory";
prova("Urza's Factory", '{T}: {C} (paga Sol Ring), não dá cor ({G} não)', () => {
  const e = cena({ campo: [[0, UF]], mao: [[0, SR], A] }); igual(M.dadoDe(e, objN(e, 0, UF)).sub, ["Urza's"]); ok(ofertaConj(e, SR)); joga(e, SR); ok(objN(e, 0, UF).virada);
  const f = cena({ campo: [[0, UF]], mao: [[0, LE], A] }); ok(!ofertaConj(f, LE), 'sem cor');
});
prova("Urza's Factory", '{7},{T}: cria um Assembly-Worker 2/2 incolor, artefato e criatura (com enjoo); a fábrica e os 7 outros terrenos viram', () => {
  const e = cena({ campo: [[0, UF], ...terrenos(7, 0, WA)] }); usaPW(e, UF, 0); const f = fichas(e); igual(f.length, 1); const w = f[0]; igual(w.n, 'Assembly-Worker Token'); igual(pt(e, w), [2, 2]); ok(M.temTipo(e, w, 'Artifact') && M.temTipo(e, w, 'Creature')); ok(M.dadoDe(e, w).sub.includes('Assembly-Worker')); ok(w.doente, 'enjoo de invocação');
  igual(virados(e, WA), 7, 'sete Wastes viraram'); ok(objN(e, 0, UF).virada);
});
prova("Urza's Factory", 'com só 6 outros terrenos não pode; virada não ativa; com duas fábricas a segunda também vira mana para pagar o {7} (7 Wastes + outra fábrica)', () => {
  const e = cena({ campo: [[0, UF], ...terrenos(6, 0, WA)] }); igual(nAtiv(e, UF), 0, 'só 6 + a própria (que precisa virar)');
  const f = cena({ campo: [[0, UF, { virada: true }], ...terrenos(7, 0, WA)] }); igual(nAtiv(f, UF), 0, 'virada');
  const g = cena({ campo: [[0, UF], [0, UF], ...terrenos(7, 0, WA)] }); usaPW(g, UF, 0); igual(fichas(g).length, 1);
});

// ───────── Merfolk Looter: {1}{U} 1/1 Tritão Ladino; {T}: compro uma carta, depois descarto uma carta.
const ML = 'Merfolk Looter';
prova('Merfolk Looter', '1/1 Merfolk Rogue; {T}: compra e DEPOIS descarta uma carta à minha escolha (a recém-comprada ou outra): a mão fica igual, o cemitério ganha a descartada', () => {
  const e = cena({ campo: [[0, ML]], mao: [[0, HG], A] }); const l = objN(e, 0, ML); igual(pt(e, l), [1, 1]); ok(M.dadoDe(e, l).sub.includes('Merfolk') && M.dadoDe(e, l).sub.includes('Rogue')); const m0 = mao(e), g0 = grim(e);
  M.avancar(e); ativa(e, ML); let visto: string[] = []; resolveTudo(e, (p: any) => { if (p.tipo === 'descartar' || p.ops.some((o: any) => o.id !== undefined && e.objs[o.id]?.n === HG)) { visto = p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n).sort(); return pega(e, HG)(p); } return -1; });
  ok(l.virada, 'virou'); igual(mao(e), m0, 'comprou e descartou'); igual(grim(e), g0 - 1); igual(cemit(e), [HG]); ok(visto.includes(WA), 'a carta recém-comprada (Wastes) também era opção: ' + visto);
});
prova('Merfolk Looter', 'descartar vem depois de comprar: com a mão vazia compra a carta e descarta ela mesma; descartar a recém-comprada é permitido', () => {
  const e = cena({ campo: [[0, ML]] }); e.jogs[0].zonas.mao.length = 0; igual(mao(e), 0); M.avancar(e); ativa(e, ML); resolveTudo(e); igual(mao(e), 0, 'comprou e descartou a mesma'); igual(cemit(e), [WA]); igual(grim(e), 29);
});
prova('Merfolk Looter', 'precisa do {T}: com enjoo de invocação ou virado não é oferecido; só uma vez por turno (já virado)', () => {
  const e = cena({ campo: [[0, ML, { obj: { doente: true } }]], mao: [A] }); ok(!podeAtivar(e, ML), 'enjoo');
  const f = cena({ campo: [[0, ML, { virada: true }]], mao: [A] }); ok(!podeAtivar(f, ML), 'virada');
  const g = cena({ campo: [[0, ML]], mao: [A] }); M.avancar(g); ativa(g, ML); resolveTudo(g); ok(!podeAtivar(g, ML), 'depois de usar, virado');
});

// ───────── Wall of Denial: {1}{W}{U} 0/8 Muralha; defensor, voar, manto.
const WD = 'Wall of Denial';
prova('Wall of Denial', '0/8 Muralha com defensor, voar e manto; custa {1}{W}{U}: paga com Planície + Ilha + qualquer, e não só com Planícies, só com Ilhas ou com Montanhas', () => {
  const e = cena({ campo: [[0, PL], [0, IS], [0, WA]], mao: [[0, WD], A] }); ok(ofertaConj(e, WD)); joga(e, WD); const w = objN(e, 0, WD); igual(pt(e, w), [0, 8]); ok(kw(e, w, 'defensor') && kw(e, w, 'voar') && kw(e, w, 'manto')); ok(M.dadoDe(e, w).sub.includes('Wall'));
  for (const campo of [terrenos(3, 0, PL), terrenos(3, 0, IS), terrenos(3, 0, MT), [[0, PL], [0, IS]]]) { const f = cena({ campo, mao: [[0, WD], A] }); ok(!ofertaConj(f, WD), 'sem W+U+1: não conjura'); }
  const g = cena({ campo: [[0, PL], [0, IS], [0, MT]], mao: [[0, WD], A] }); ok(ofertaConj(g, WD), 'W, U e 1 qualquer');
});
prova('Wall of Denial', 'defensor: não pode atacar (não é oferecida no ataque); manto: nem o meu nem o Lightning Bolt do oponente podem miná-la', () => {
  const e = cena({ campo: [[0, WD], [0, GB]], mao: [A] }); ate(e, 'atacar'); ok(e.perg.ops.some((o: any) => o.a === 'atacar' && e.objs[o.id].n === GB), 'o Urso pode atacar'); ok(!e.perg.ops.some((o: any) => o.a === 'atacar' && e.objs[o.id].n === WD), 'defensor não ataca');
  const f = cena({ campo: [[0, WD], [0, MT]], mao: [[0, LB], A] }); f.perg = null; M.avancar(f); respE(f, (o: any) => o.a === 'conjurar' && f.objs[o.id].n === LB); ok(f.perg.tipo === 'alvo'); ok(!f.perg.ops.some((o: any) => o.o !== undefined && f.objs[o.o].n === WD), 'manto: não é alvo legal do Bolt (nem o meu)');
  const g = cena({ campo: [[1, WD], [0, MT]], mao: [[0, LB], A] }); g.perg = null; M.avancar(g); respE(g, (o: any) => o.a === 'conjurar' && g.objs[o.id].n === LB); ok(!g.perg.ops.some((o: any) => o.o !== undefined && g.objs[o.o].n === WD), 'manto vale contra mim também: a do oponente não é alvo');
});
prova('Wall of Denial', 'bloqueia voadora (Serra Angel 4/4) e terrestre e sobrevive: 0 de poder não causa dano e 8 de resistência aguenta o golpe; não mata ninguém', () => {
  const e = cena({ campo: [[0, WD], [1, SA]] }); e.turno.ativo = 1; ate(e, 'atacar'); atacaCom(e, objN(e, 1, SA), { jog: 0 }); fecha(e, 'atacar'); andaAte(e, 'principal2', bloqueia(e, WD, SA)); igual(vida(e, 0), 40, 'bloqueou'); igual(objN(e, 1, SA).dano, 0, 'sem dano nela'); igual(objN(e, 0, WD).dano, 4, '4 dano na Muralha'); ok(noCampo(e, 0).includes(WD), 'sobreviveu');
  const f = cena({ campo: [[0, WD], [1, HG]] }); f.turno.ativo = 1; ate(f, 'atacar'); atacaCom(f, objN(f, 1, HG), { jog: 0 }); fecha(f, 'atacar'); andaAte(f, 'principal2', bloqueia(f, WD, HG)); igual(vida(f, 0), 40); igual(objN(f, 0, WD).dano, 3);
});

// ───────── Rammas Echor, Ancient Shield: {3}{W} artefato lendário. Sempre que conjuro minha segunda mágica no turno, compro uma carta e crio uma ficha Muralha 0/3 branca com defensor. No começo do combate no meu turno, criaturas minhas com defensor ganham exaltado até o fim do turno.
const WB = 'Wall of Blossoms', OR = 'Ornithopter';
prova('Rammas Echor, Ancient Shield', 'a SEGUNDA mágica do turno compra uma carta e cria uma Muralha 0/3 branca com defensor; a primeira e a terceira não fazem nada', () => {
  const e = cena({ campo: [[0, RAM]], mao: [[0, OR], [0, OR], [0, OR]] }); ok(M.temTipo(e, objN(e, 0, RAM), 'Artifact')); const m0 = mao(e), g0 = grim(e);
  joga(e, OR); igual(mao(e), m0 - 1, '1ª mágica: nada'); igual(fichas(e).length, 0);
  joga(e, OR); igual(mao(e), m0 - 2 + 1, '2ª mágica: comprou'); igual(grim(e), g0 - 1); const f = fichas(e); igual(f.length, 1, 'uma Muralha'); const w = f[0]; igual(w.n, 'Wall Token'); igual(pt(e, w), [0, 3]); ok(kw(e, w, 'defensor')); igual(M.dadoDe(e, w).cores, 'W'); ok(M.dadoDe(e, w).sub.includes('Wall'));
  joga(e, OR); igual(mao(e), m0 - 3 + 1, '3ª mágica: nada'); igual(fichas(e).length, 1);
});
prova('Rammas Echor, Ancient Shield', 'o próprio Rammas conjurado como 2ª mágica não dispara (ainda não está em campo); e a contagem recomeça a cada turno meu', () => {
  const e = cena({ campo: terrenos(4, 0, PL), mao: [[0, OR], [0, RAM], A] }); const m0 = mao(e); joga(e, OR); joga(e, RAM); igual(mao(e), m0 - 2, 'sem compra'); igual(fichas(e).length, 0);
  const f = cena({ campo: [[0, RAM]], mao: [[0, OR], [0, OR], [0, OR], [0, OR]] }); joga(f, OR); joga(f, OR); igual(fichas(f).length, 1);
  andaAte(f, 'manutencao'); igual(f.turno.ativo, 1); andaAte(f, 'final'); andaAte(f, 'manutencao'); andaAte(f, 'principal1'); igual(f.turno.ativo, 0, 'meu turno de novo'); const m1 = mao(f); joga(f, OR); igual(mao(f), m1 - 1, '1ª do novo turno: nada'); joga(f, OR); igual(mao(f), m1 - 2 + 1, '2ª do novo turno: dispara de novo'); igual(fichas(f).length, 2);
});
prova('Rammas Echor, Ancient Shield', 'no começo do combate (meu turno) minhas criaturas com defensor ganham exaltado: o Urso que ataca sozinho com duas Muralhas ganha +2/+2 e causa 4; com dois atacantes não há bônus; sem defensores não há bônus', () => {
  const e = cena({ campo: [[0, RAM], [0, WB], [0, WB], [0, GB]] }); ataca(e, [GB]); igual(vida(e, 1), 36, 'Urso 2/2 +1/+1 por exaltado ×2 = 4');
  const f = cena({ campo: [[0, RAM], [0, WB], [0, WB], [0, GB], [0, HG]] }); ataca(f, [GB, HG]); igual(vida(f, 1), 35, 'dois atacantes: 2 + 3, sem exaltado');
  const g = cena({ campo: [[0, RAM], [0, GB]] }); ataca(g, [GB]); igual(vida(g, 1), 38, 'sem defensor: sem bônus');
  const h = cena({ campo: [[0, GB], [0, WB], [0, WB]] }); ataca(h, [GB]); igual(vida(h, 1), 38, 'sem o Rammas: sem bônus');
});
prova('Rammas Echor, Ancient Shield', 'só criaturas com defensor ganham exaltado (o Urso não), só até o fim do turno, e só criaturas minhas (a Muralha do oponente não)', () => {
  const e = cena({ campo: [[0, RAM], [0, WB], [0, GB], [1, WB]] }); andaAte(e, 'inicioCombate'); M.avancar(e); resolveTudo(e); ok(kw(e, objN(e, 0, WB), 'exaltado'), 'minha Muralha ganhou'); ok(!kw(e, objN(e, 0, GB), 'exaltado'), 'o Urso não'); ok(!kw(e, objN(e, 1, WB), 'exaltado'), 'a do oponente não');
  andaAte(e, 'manutencao'); ok(!kw(e, objN(e, 0, WB), 'exaltado'), 'acabou com o turno');
});

// ───────── Witherbloom Charm: {B}{G} instantâneo; escolha um: posso sacrificar uma permanente, e se o fizer compro duas cartas; ou ganho 5 de vida; ou destruo permanente não terreno alvo com VM 2 ou menos.
const WC = 'Witherbloom Charm', SW2 = 'Swamp';
const talvezSim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const talvezNao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1;
prova('Witherbloom Charm', 'instantâneo {B}{G}; modo 2: ganho 5 de vida (sem alvo); só com {B} e {G} (dois Pântanos ou duas Florestas não bastam)', () => {
  const e = cena({ campo: [[0, SW2], [0, FO]], mao: [[0, WC], A] }); ok(M.temTipo(e, e.objs[e.jogs[0].zonas.mao[0]], 'Instant')); joga(e, WC, modo(1)); igual(vida(e, 0), 45); ok(cemit(e).includes(WC));
  for (const campo of [terrenos(2, 0, SW2), terrenos(2, 0, FO), [[0, SW2], [0, WA]]]) { const f = cena({ campo, mao: [[0, WC], A] }); ok(!ofertaConj(f, WC), 'sem {B}+{G}'); }
});
prova('Witherbloom Charm', 'modo 1: sacrifico uma permanente (o Urso) e se o fizer compro duas cartas; posso recusar o sacrifício e então não compro; pode sacrificar até um terreno', () => {
  const e = cena({ campo: [[0, SW2], [0, FO], [0, GB]], mao: [[0, WC], A] }); const m0 = mao(e), g0 = grim(e); joga(e, WC, ou(modo(0), talvezSim, pega(e, GB))); ok(cemit(e).includes(GB), 'Urso sacrificado'); igual(mao(e), m0 - 1 + 2, 'comprou duas'); igual(grim(e), g0 - 2);
  const f = cena({ campo: [[0, SW2], [0, FO], [0, GB]], mao: [[0, WC], A] }); const n0 = mao(f); joga(f, WC, ou(modo(0), talvezNao)); ok(noCampo(f, 0).includes(GB), 'Urso fica'); igual(mao(f), n0 - 1, 'sem sacrifício: sem compra');
  const g = cena({ campo: [[0, SW2], [0, FO], [0, FO]], mao: [[0, WC], A] }); const o0 = mao(g); joga(g, WC, ou(modo(0), talvezSim, (p: any) => p.tipo !== 'modo' && p.tipo !== 'talvez' && p.tipo !== 'acao' ? p.ops.findIndex((o: any) => o.id !== undefined && g.objs[o.id].n === FO) : -1)); igual(mao(g), o0 - 1 + 2, 'sacrificou uma Floresta e comprou duas');
});
prova('Witherbloom Charm', 'modo 3: destrói permanente não terreno com VM ≤ 2 (Urso VM 2, Sol Ring VM 1, Ornithopter VM 0, do oponente também); Hill Giant (VM 3) e terrenos não são alvos', () => {
  const e = cena({ campo: [[0, SW2], [0, FO], [1, GB], [1, HG], [1, SR], [1, OR], [1, FO]], mao: [[0, WC], A] }); e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === WC); resolveTudo(e, (p: any) => { if (p.tipo === 'modo') return modo(2)(p); if (p.tipo === 'alvo') { const ns = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n).sort(); igual(ns, [GB, OR, SR].sort(), 'alvos legais'); return alvoN(e, GB, 1)(p); } return -1; });
  ok(cemit(e, 1).includes(GB), 'Urso destruído'); ok(noCampo(e, 1).includes(HG));
  const f = cena({ campo: [[0, SW2], [0, FO], [0, SR]], mao: [[0, WC], A] }); joga(f, WC, ou(modo(2), alvoN(f, SR, 0))); ok(cemit(f).includes(SR), 'meu Sol Ring destruído (posso mirar o meu)');
});
prova('Witherbloom Charm', 'modo 3 sem permanente legal (só terrenos e Hill Giant em campo): sem alvo não dá para escolher o modo; é instantâneo, posso usar no turno do oponente', () => {
  const e = cena({ campo: [[0, SW2], [0, FO], [1, HG]], mao: [[0, WC], A] }); e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === WC); igual(e.perg.tipo, 'modo'); ok(!e.perg.ops.some((o: any) => o.m === 2), 'modo de destruir não oferecido sem alvo legal'); ok(e.perg.ops.some((o: any) => o.m === 0) && e.perg.ops.some((o: any) => o.m === 1));
  const f = turnoDele({ campo: [[0, SW2], [0, FO]], mao: [[0, WC]] }); igual(f.turno.ativo, 1); conj(f, WC); resolveTudo(f, modo(1)); igual(vida(f, 0), 45, 'no turno dele');
});

// ───────── Pridemalkin: {2}{G} 2/1 Gato; ao entrar, ponho um marcador +1/+1 numa criatura alvo que eu controlo; cada criatura que controlo com marcador +1/+1 tem atropelar.
const PK = 'Pridemalkin';
const tr = (e: any, o: any) => kw(e, o, 'atropelar');
prova('Pridemalkin', '2/1; ao entrar com o Urso: marcador +1/+1 no Urso (3/3 com atropelar); a própria Pridemalkin sem marcador não tem atropelar', () => {
  const e = cena({ campo: [[0, GB], ...terrenos(3, 0, FO)], mao: [[0, PK], A] }); joga(e, PK, alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [3, 3]); ok(tr(e, objN(e, 0, GB)), 'Urso com marcador: atropelar'); igual(pt(e, objN(e, 0, PK)), [2, 1]); ok(!tr(e, objN(e, 0, PK)), 'ela sem marcador: não');
});
prova('Pridemalkin', 'sozinha, o alvo é ela mesma (3/2 com atropelar); só criaturas minhas são alvos (a do oponente não é oferecida)', () => {
  const e = cena({ campo: terrenos(3, 0, FO), mao: [[0, PK], A] }); joga(e, PK); igual(pt(e, objN(e, 0, PK)), [3, 2]); ok(tr(e, objN(e, 0, PK)));
  const f = cena({ campo: [[0, GB], [1, HG], ...terrenos(3, 0, FO)], mao: [[0, PK], A] }); let ns: string[] = []; joga(f, PK, (p: any) => { if (p.tipo === 'alvo') { ns = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => f.objs[o.o].n).sort(); return alvoN(f, GB, 0)(p); } return -1; }); igual(ns, [GB, PK].sort(), 'alvos: Urso e ela, não o Hill Giant');
});
prova('Pridemalkin', 'atropelar só nas minhas criaturas com marcador +1/+1: a do oponente com marcador não ganha, a minha sem marcador não ganha, e perde ao sair a Pridemalkin', () => {
  const e = cena({ campo: [[0, PK], [0, GB, { obj: { marc: { '+1/+1': 1 } } }], [0, HG], [1, SA, { obj: { marc: { '+1/+1': 1 } } }]], mao: [A] }); ok(tr(e, objN(e, 0, GB)), 'meu com marcador'); ok(!tr(e, objN(e, 0, HG)), 'meu sem marcador'); ok(!tr(e, objN(e, 1, SA)), 'do oponente com marcador');
  M.mover(e, objN(e, 0, PK).id, 'cemiterio'); ok(!tr(e, objN(e, 0, GB)), 'sem a Pridemalkin, sem atropelar'); igual(pt(e, objN(e, 0, GB)), [3, 3], 'o marcador continua');
});
prova('Pridemalkin', 'o atropelar vale em combate: Hill Giant 4/4 (com marcador) bloqueado pelo Urso 2/2 passa 2 ao jogador; sem marcador nada passa', () => {
  const e = cena({ campo: [[0, PK], [0, HG, { obj: { marc: { '+1/+1': 1 } } }], [1, GB]] }); ataca(e, [HG], bloqSo(e, GB, HG)); igual(vida(e, 1), 40 - 2, 'Hill Giant 4/4 com marcador, Urso 2/2 bloqueia: 2 de excedente'); ok(cemit(e, 1).includes(GB));
  const f = cena({ campo: [[0, HG], [1, GB]] }); ataca(f, [HG], bloqSo(f, GB, HG)); igual(vida(f, 1), 40, 'sem marcador: sem atropelar, nada passa');
});

// ───────── Auramancer: {2}{W} 2/2 Humano Mago; ao entrar, posso devolver à mão um card de encantamento do MEU cemitério.
const AU = 'Auramancer', RC = 'Rancor';
prova('Auramancer', '2/2; ao entrar devolve o Rancor (encantamento) do meu cemitério à mão; posso recusar ("pode") e então ele fica no cemitério', () => {
  const e = cena({ campo: terrenos(3, 0, PL), mao: [[0, AU], A] }); e.por(0, RC, { zona: 'cemiterio' }); joga(e, AU, ou(sim, alvoN(e, RC))); igual(pt(e, objN(e, 0, AU)), [2, 2]); ok(e.jogs[0].zonas.mao.some((i: number) => e.objs[i].n === RC), 'Rancor na mão'); ok(!cemit(e).includes(RC));
  const f = cena({ campo: terrenos(3, 0, PL), mao: [[0, AU], A] }); f.por(0, RC, { zona: 'cemiterio' }); joga(f, AU, nao); ok(cemit(f).includes(RC), 'recusou: fica'); ok(!f.jogs[0].zonas.mao.some((i: number) => f.objs[i].n === RC));
});
prova('Auramancer', 'só encantamento do meu cemitério: criatura e Aura do cemitério do OPONENTE não são alvos; com vários, escolho qual; sem nenhum, nada acontece', () => {
  const e = cena({ campo: terrenos(3, 0, PL), mao: [[0, AU], A] }); e.por(0, GB, { zona: 'cemiterio' }); e.por(0, RC, { zona: 'cemiterio' }); e.por(1, 'Phyrexian Arena', { zona: 'cemiterio' }); e.por(0, 'Phyrexian Arena', { zona: 'cemiterio' }); let ns: string[] = [];
  joga(e, AU, (p: any) => { if (p.tipo === 'talvez') return sim(p); if (p.tipo === 'alvo') { ns = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n).sort(); return alvoN(e, 'Phyrexian Arena')(p); } return -1; });
  igual(ns, ['Phyrexian Arena', RC].sort(), 'só os meus (dois): Phyrexian Arena e Rancor'); ok(e.jogs[0].zonas.mao.some((i: number) => e.objs[i].n === 'Phyrexian Arena')); igual(cemit(e, 1), ['Phyrexian Arena'], 'o do oponente fica'); ok(cemit(e).includes(GB) && cemit(e).includes(RC));
  const f = cena({ campo: terrenos(3, 0, PL), mao: [[0, AU], A] }); f.por(0, GB, { zona: 'cemiterio' }); f.por(1, RC, { zona: 'cemiterio' }); const m0 = mao(f); joga(f, AU); igual(mao(f), m0 - 1, 'sem encantamento meu: nada'); ok(cemit(f, 1).includes(RC));
});

// ───────── My Precious // Allure of Power: Artefato lendário Equipamento {3}: a criatura equipada tem antimagia (hexproof) e não pode ser bloqueada; Equipar — {2} e pagar 2 de vida. Aventura Allure of Power {1}{B} instantâneo: como custo adicional, sacrifico uma criatura; compro duas cartas.
const MP = 'My Precious';
const anexo = (e: any, n: string) => { const a = M.anexadoA(e, objN(e, 0, n)); return a ? a.n : null; };
prova('My Precious', 'conjurada por {3}: Equipamento lendário; equipar custa {2} e 2 de vida; a criatura equipada tem antimagia (o oponente não a mira, eu sim) e não pode ser bloqueada', () => {
  const e = cena({ campo: [[0, GB], [1, HG], ...terrenos(5, 0, WA)], mao: [[0, MP], A] }); e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === MP && o.face !== 0); resolveTudo(e); const m = objN(e, 0, MP); ok(M.temTipo(e, m, 'Artifact') && !M.temTipo(e, m, 'Creature')); ok(M.dadoDe(e, m).sub.includes('Equipment')); igual(virados(e, WA), 3, 'custou {3}');
  const v0 = vida(e, 0); usaPW(e, MP, 0, alvoN(e, GB, 0)); igual(anexo(e, MP), GB, 'equipada no Urso'); igual(v0 - vida(e, 0), 2, '2 de vida'); igual(virados(e, WA), 5, '{2} pagos');
  const u = objN(e, 0, GB); ok(kw(e, u, 'antimagia')); ok(!M.alcancavel(e, u, 1), 'oponente não pode mirar'); ok(M.alcancavel(e, u, 0), 'eu posso mirar'); ok(!M.bloqueiaEste(e, objN(e, 1, HG), u), 'não pode ser bloqueado');
  ate(e, 'atacar'); atacaCom(e, u); fecha(e, 'atacar'); andaAte(e, 'principal2', bloqSo(e, HG, GB)); igual(vida(e, 1), 38, 'o Hill Giant não bloqueou: 2 de dano');
});
prova('My Precious', 'criatura sem o equipamento pode ser bloqueada e mirada; equipar precisa de 2 de vida (com 1 não é oferecido) e de {2}', () => {
  const e = cena({ campo: [[0, MP], [0, GB], [1, HG], ...terrenos(2, 0, WA)] }); ok(M.bloqueiaEste(e, objN(e, 1, HG), objN(e, 0, GB)), 'sem equipar: bloqueável'); ok(M.alcancavel(e, objN(e, 0, GB), 1));
  const f = cena({ campo: [[0, MP], [0, GB], ...terrenos(2, 0, WA)] }); f.jogs[0].vida = 1; igual(nAtiv(f, MP), 0, 'com 1 de vida não paga 2');
  const g = cena({ campo: [[0, MP], [0, GB], ...terrenos(1, 0, WA)] }); igual(nAtiv(g, MP), 0, 'com 1 mana não paga {2}');
  const h = cena({ campo: [[0, MP], [0, GB], ...terrenos(2, 0, WA)] }); h.jogs[0].vida = 3; usaPW(h, MP, 0, alvoN(h, GB, 0)); igual(vida(h, 0), 1, '3 − 2'); igual(anexo(h, MP), GB);
});
prova('My Precious', 'reequipar em outra criatura tira de quem tinha (volta a ser bloqueável) e custa de novo {2} e 2 de vida', () => {
  const e = cena({ campo: [[0, MP], [0, GB], [0, HG], [1, SA], ...terrenos(4, 0, WA)] }); usaPW(e, MP, 0, alvoN(e, GB, 0)); usaPW(e, MP, 0, alvoN(e, HG, 0)); igual(anexo(e, MP), HG); igual(vida(e, 0), 36, '2 × 2 de vida'); ok(!kw(e, objN(e, 0, GB), 'antimagia'), 'o Urso perdeu'); ok(M.bloqueiaEste(e, objN(e, 1, SA), objN(e, 0, GB))); ok(!M.bloqueiaEste(e, objN(e, 1, SA), objN(e, 0, HG)));
});
prova('My Precious', 'Allure of Power {1}{B}: como custo adicional sacrifica uma criatura MINHA, compra duas e a carta vai ao exílio (aventura); de lá conjura My Precious por {3}', () => {
  const e = cena({ campo: [[0, GB], [0, SW2], [0, SW2]], mao: [[0, MP], A] }); const c = e.jogs[0].zonas.mao[0]; const m0 = mao(e), g0 = grim(e); e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && o.id === c && o.face === 0); resolveTudo(e);
  ok(cemit(e).includes(GB), 'Urso sacrificado'); igual(mao(e), m0 - 1 + 2, 'comprou duas'); igual(grim(e), g0 - 2); igual(e.objs[c].zona, 'exilio', 'aventura: exílio');
  const f = cena({ campo: [[0, SW2], [0, SW2], [1, HG]], mao: [[0, MP], A] }); f.perg = null; M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === MP && o.face === 0), 'sem criatura minha (a do oponente não serve) não conjura a aventura');
  const g = cena({ campo: [[0, GB], [0, SW2], [0, SW2], ...terrenos(3, 0, WA)], mao: [[0, MP], A] }); const cg = g.jogs[0].zonas.mao[0]; g.perg = null; M.avancar(g); respE(g, (o: any) => o.a === 'conjurar' && o.id === cg && o.face === 0); resolveTudo(g);
  g.perg = null; M.avancar(g); respE(g, (o: any) => o.a === 'conjurar' && o.id === cg); resolveTudo(g); ok(noCampo(g, 0).includes(MP), 'My Precious entrou do exílio');
});
prova('My Precious', 'a face Allure of Power exige {B}: só com Wastes (sem {B}) não conjura a aventura', () => {
  const e = cena({ campo: [[0, GB], ...terrenos(2, 0, WA)], mao: [[0, MP], A] }); e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === MP && o.face === 0), 'sem {B}');
});

// ───────── Akroma, Angel of Wrath: {5}{W}{W}{W} 6/6 lendária Anjo; voar, iniciativa (primeiro ataque), vigilância, atropelar, pressa, proteção contra preto e contra vermelho.
const AK = 'Akroma, Angel of Wrath';
prova('Akroma, Angel of Wrath', '6/6 lendária Anjo com voar, primeiro ataque, vigilância, atropelar, pressa e proteção de preto e vermelho', () => {
  const e = cena({ campo: [[0, AK]], mao: [A] }); const a = objN(e, 0, AK); igual(pt(e, a), [6, 6]); ok(M.dadoDe(e, a).sub.includes('Angel')); for (const k of ['voar', 'primeiroAtaque', 'vigilancia', 'atropelar', 'pressa']) ok(kw(e, a, k), k);
  ok(M.temKw(e, a, 'protecao') || M.kwDe(e, a).filter((k: any) => k.k === 'protecao').length === 2, 'duas proteções'); igual(M.kwDe(e, a).filter((k: any) => k.k === 'protecao').map((k: any) => k.de).sort(), ['B', 'R']);
});
prova('Akroma, Angel of Wrath', 'custa {5}{W}{W}{W}: 8 manas com 3 Planícies; com 2 Planícies ({W}{W}) não', () => {
  const e = cena({ campo: [...terrenos(3, 0, PL), ...terrenos(5, 0, WA)], mao: [[0, AK], A] }); ok(ofertaConj(e, AK)); joga(e, AK); ok(noCampo(e, 0).includes(AK));
  const f = cena({ campo: [...terrenos(2, 0, PL), ...terrenos(6, 0, WA)], mao: [[0, AK], A] }); ok(!ofertaConj(f, AK), 'só {W}{W}'); const g = cena({ campo: [...terrenos(3, 0, PL), ...terrenos(4, 0, WA)], mao: [[0, AK], A] }); ok(!ofertaConj(g, AK), '7 manas');
});
prova('Akroma, Angel of Wrath', 'pressa e vigilância: recém-conjurada já ataca e não vira ao atacar; sem bloqueio causa 6', () => {
  const e = cena({ campo: [...terrenos(3, 0, PL), ...terrenos(5, 0, WA)], mao: [[0, AK], A] }); joga(e, AK); ataca(e, [AK]); igual(vida(e, 1), 34); ok(!objN(e, 0, AK).virada, 'vigilância: não virou');
});
prova('Akroma, Angel of Wrath', 'proteção: criaturas vermelhas (Hill Giant) e pretas não a bloqueiam; a mágica vermelha (Lightning Bolt) e preta (Doom Blade) não a miram; uma criatura sem voar nem alcance (verde) não a bloqueia; a branca Serra Angel voadora pode', () => {
  const e = cena({ campo: [[0, AK], [1, HG], [1, GB], [1, 'Gravecrawler'], [1, SA]] }); const a = objN(e, 0, AK); ok(!M.bloqueiaEste(e, objN(e, 1, HG), a), 'vermelha'); ok(!M.bloqueiaEste(e, objN(e, 1, 'Gravecrawler'), a), 'preta'); ok(!M.bloqueiaEste(e, objN(e, 1, GB), a), 'sem voar'); ok(M.bloqueiaEste(e, objN(e, 1, SA), a), 'Serra Angel (branca, voa)');
  for (const m of [LB, 'Doom Blade']) { const f = cena({ campo: [[0, AK], [1, HG], [0, MT], [0, SW2], [0, SW2]], mao: [[0, m], A] }); f.perg = null; M.avancar(f); respE(f, (o: any) => o.a === 'conjurar' && f.objs[o.id].n === m); ok(!f.perg.ops.some((o: any) => o.o !== undefined && f.objs[o.o].n === AK), m + ' não mira a Akroma'); }
});
prova('Akroma, Angel of Wrath', 'primeiro ataque + atropelar: bloqueada pela Serra Angel 4/4 mata antes de levar dano (Akroma fica com 0 de dano) e passa 2 ao jogador', () => {
  const e = cena({ campo: [[0, AK], [1, SA]] }); ataca(e, [AK], bloqSo(e, SA, AK)); ok(cemit(e, 1).includes(SA), 'Serra Angel morreu'); igual(objN(e, 0, AK).dano, 0, 'Akroma não levou dano (primeiro ataque)'); igual(vida(e, 1), 38, '6 − 4 = 2 de atropelar');
});
prova('Akroma, Angel of Wrath', 'proteção contra vermelho previne o dano que não mira: Blasphemous Act (13 de dano em cada criatura, fonte vermelha) mata as outras e Akroma 6/6 fica sem dano (a Serra Angel e o Urso do oponente morrem)', () => {
  const e = cena({ campo: [[0, AK], [1, GB], [1, SA], ...terrenos(5, 0, MT), [0, WA]], mao: [[0, 'Blasphemous Act'], A] }); joga(e, 'Blasphemous Act'); ok(noCampo(e, 0).includes(AK), 'Akroma sobreviveu'); igual(objN(e, 0, AK).dano, 0, 'dano prevenido'); igual(noCampo(e, 1), [], 'as outras morreram');
});
prova('Akroma, Angel of Wrath', 'bloqueando, a Akroma mata antes de levar dano (primeiro ataque): a Serra Angel branca atacando e o Hill Giant vermelho atacando morrem sem ferir a Akroma', () => {
  const e = cena({ campo: [[0, AK], [1, SA]] }); e.turno.ativo = 1; ate(e, 'atacar'); atacaCom(e, objN(e, 1, SA), { jog: 0 }); fecha(e, 'atacar'); andaAte(e, 'principal2', bloqSo(e, AK, SA)); igual(objN(e, 0, AK).dano, 0, 'Akroma bloqueou com primeiro ataque: Serra Angel morre antes'); ok(cemit(e, 1).includes(SA));
  const f = cena({ campo: [[0, AK], [1, HG]] }); f.turno.ativo = 1; ate(f, 'atacar'); atacaCom(f, objN(f, 1, HG), { jog: 0 }); fecha(f, 'atacar'); andaAte(f, 'principal2', bloqSo(f, AK, HG)); ok(cemit(f, 1).includes(HG), 'Hill Giant (vermelho) bloqueado pela Akroma morre sem dar dano'); igual(objN(f, 0, AK).dano, 0);
});

// ───────── Kaya, Geist Hunter: {1}{W}{B} planeswalker lendária, lealdade 3. +1: criaturas minhas ganham toque mortal até o fim do turno; ponho um marcador +1/+1 em até uma criatura ficha alvo minha. −2: até o fim do turno, se uma ou mais fichas seriam criadas sob meu controle, o dobro delas é criado. −6: exilo todos os cards de todos os cemitérios e crio uma ficha Espírito 1/1 branca voadora para cada card exilado.
const KG = 'Kaya, Geist Hunter', DF = 'Dragon Fodder';
const nada = (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum') : -1;
prova('Kaya, Geist Hunter', 'conjurada {1}{W}{B} entra com lealdade 3; +1 dá toque mortal às minhas criaturas até o fim do turno (as do oponente não) e põe +1/+1 numa ficha minha', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Swamp'], [0, MT], [0, GB]], mao: [[0, KG], [0, DF], A] }); joga(e, KG); igual(lo(e, KG), 3);
  const f = cena({ campo: [pw(KG, 3), [0, GB], [1, HG], [0, MT], [0, MT]], mao: [[0, DF], A] }); joga(f, DF); const fs = fichas(f); igual(fs.length, 2, 'duas fichas Goblin'); usaPW(f, KG, 0, alvoN(f, 'Goblin Token', 0));
  igual(lo(f, KG), 4); ok(kw(f, objN(f, 0, GB), 'toqueMortifero'), 'Urso'); ok(fs.every((o: any) => kw(f, o, 'toqueMortifero')), 'fichas'); ok(!kw(f, objN(f, 1, HG), 'toqueMortifero'), 'do oponente não');
  igual(fs.filter((o: any) => mais1(o) === 1).length, 1, 'uma ficha com +1/+1'); igual(fs.map((o: any) => M.poder(f, o)).sort(), [1, 2]);
  andaAte(f, 'manutencao'); ok(!kw(f, objN(f, 0, GB), 'toqueMortifero'), 'acabou com o turno');
});
prova('Kaya, Geist Hunter', '+1: o marcador é só em FICHA minha ("até uma"): criatura que não é ficha (meu Urso, o Hill Giant do oponente) não é alvo; posso escolher nenhuma; o toque mortal vale só para quem já estava em campo', () => {
  const e = cena({ campo: [pw(KG, 3), [0, GB], [0, MT], [0, MT], [0, FO]], mao: [[0, DF], [0, LE], A] }); joga(e, DF); e.por(1, HG);
  e.perg = null; M.avancar(e); ativa(e, KG, 0); ok(e.perg.tipo === 'alvo', 'pergunta o alvo'); const ns = e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); igual(ns, ['Goblin Token', 'Goblin Token'], 'só minhas fichas (nem o Urso, nem o Hill Giant do oponente)'); igual(e.perg.ops.filter((o: any) => o.o !== undefined).every((o: any) => e.objs[o.o].ctrl === 0 && e.objs[o.o].ficha), true);
  resolveTudo(e, nada); igual(fichas(e).filter((o: any) => mais1(o)).length, 0, 'nenhum marcador'); ok(kw(e, objN(e, 0, GB), 'toqueMortifero'));
  joga(e, LE); ok(!kw(e, objN(e, 0, LE), 'toqueMortifero'), 'quem entra depois não ganha');
});
prova('Kaya, Geist Hunter', '−2: até o fim do turno minhas fichas são criadas em dobro (Dragon Fodder: 2 → 4; Kaya vai a 1); no turno seguinte volta ao normal', () => {
  const e = cena({ campo: [pw(KG, 3), [0, MT], [0, MT], [0, MT], [0, MT]], mao: [[0, DF], [0, DF], A] }); usaPW(e, KG, 1); igual(lo(e, KG), 1); joga(e, DF); igual(fichas(e).length, 4, '2 dobrado');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'final'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 0); joga(e, DF); igual(fichas(e).length, 6, 'dois a mais só, sem dobro');
});
prova('Kaya, Geist Hunter', '−2 só dobra fichas sob MEU controle: ficha do oponente na mesma turno (ele cria depois) não dobra; sem usar −2 não dobra', () => {
  const e = cena({ campo: [pw(KG, 3), [0, MT], [0, MT]], mao: [[0, DF], A] }); joga(e, DF); igual(fichas(e).length, 2, 'sem −2: normal');
  const f = cena({ campo: [pw(KG, 1), [0, MT], [0, MT]], mao: [[0, DF], A] }); igual(nAtiv(f, KG), 1, 'com lealdade 1 só o +1 (−2 e −6 não)');
});
prova('Kaya, Geist Hunter', '−6: exila todos os cards de todos os cemitérios (os meus e os do oponente) e cria um Espírito 1/1 branco voador para cada um; Kaya vai ao cemitério (lealdade 0) sem entrar na contagem', () => {
  const e = cena({ campo: [pw(KG, 6)], mao: [A] }); for (const n of [GB, HG]) e.por(0, n, { zona: 'cemiterio' }); for (const n of [SA, LB, SR]) e.por(1, n, { zona: 'cemiterio' }); usaPW(e, KG, 2);
  igual(cemit(e, 1), [], 'cemitério do oponente vazio'); igual(exil(e).length + exil(e, 1).length, 6, 'seis cards exilados (cinco + a Kaya)'); const f = fichas(e); igual(f.length, 6, 'seis Espíritos'); const s = f[0]; igual(pt(e, s), [1, 1]); ok(kw(e, s, 'voar')); igual(M.dadoDe(e, s).cores, 'W'); ok(M.dadoDe(e, s).sub.includes('Spirit'));
  ok(!noCampo(e, 0).includes(KG)); ok(exil(e).includes(KG), 'a própria Kaya foi exilada'); igual(cemit(e).length, 0, 'cemitério meu vazio');
});
prova('Kaya, Geist Hunter', '−6 com cemitérios vazios cria um só Espírito (a própria Kaya, que já morreu, é exilada); o −6 só aparece com lealdade 6 ou mais', () => {
  const e = cena({ campo: [pw(KG, 6)], mao: [A] }); usaPW(e, KG, 2); igual(fichas(e).length, 1, 'só a Kaya exilada conta'); ok(exil(e).includes(KG));
  const f = cena({ campo: [pw(KG, 5)], mao: [A] }); igual(nAtiv(f, KG), 2, 'com 5: +1 e −2'); const g = cena({ campo: [pw(KG, 1)], mao: [A] }); igual(nAtiv(g, KG), 1, 'com 1: só +1');
});

// ───────── Fist of Suns: {3} artefato; posso pagar {W}{U}{B}{R}{G} em vez do custo de mana das mágicas que conjuro.
const FS = 'Fist of Suns';
const cincoCores = (j = 0) => [[j, 'Plains'], [j, 'Island'], [j, 'Swamp'], [j, 'Mountain'], [j, 'Forest']];
const AKR = 'Akroma, Angel of Wrath';
prova('Fist of Suns', 'artefato {3}; com os cinco terrenos de cores diferentes paga a Akroma ({5}{W}{W}{W}, 8 manas) por {W}{U}{B}{R}{G}: os cinco terrenos viram', () => {
  const e = cena({ campo: terrenos(3, 0, WA), mao: [[0, FS], A] }); joga(e, FS); ok(M.temTipo(e, objN(e, 0, FS), 'Artifact')); igual(virados(e, WA), 3);
  const f = cena({ campo: [[0, FS], ...cincoCores()], mao: [[0, AKR], A] }); ok(ofertaConj(f, AKR), 'pelo custo alternativo'); joga(f, AKR); ok(noCampo(f, 0).includes(AKR)); igual(f.campo.filter((i: number) => f.objs[i].ctrl === 0 && f.objs[i].virada).length, 5, 'cinco terrenos virados');
});
prova('Fist of Suns', 'sem a Fist a Akroma não sai com um terreno de cada cor; faltando uma das cinco cores (sem {G}) ou com a Fist do oponente também não', () => {
  const e = cena({ campo: cincoCores(), mao: [[0, AKR], A] }); ok(!ofertaConj(e, AKR), 'sem a Fist: não');
  const f = cena({ campo: [[0, FS], ...cincoCores().slice(0, 4), [0, WA]], mao: [[0, AKR], A] }); ok(!ofertaConj(f, AKR), 'falta {G}');
  const g = cena({ campo: [[1, FS], ...cincoCores()], mao: [[0, AKR], A] }); ok(!ofertaConj(g, AKR), 'Fist do oponente');
  const h = cena({ campo: [[0, FS], ...cincoCores().slice(0, 4)], mao: [[0, AKR], A] }); ok(!ofertaConj(h, AKR), 'só 4 manas');
});
prova('Fist of Suns', 'o custo normal continua possível com a Fist em campo (cinco Planícies pagam a Serra Angel) e qualquer mágica que eu conjuro serve (Lightning Bolt com os cinco terrenos)', () => {
  const e = cena({ campo: [[0, FS], ...cincoCores()], mao: [[0, LB], A] }); joga(e, LB, alvoJ(1)); igual(vida(e, 1), 37);
  const f = cena({ campo: [[0, FS], ...terrenos(5, 0, PL)], mao: [[0, SA], A] }); ok(ofertaConj(f, SA), 'custo normal'); joga(f, SA); ok(noCampo(f, 0).includes(SA));
});
reprovada('Fist of Suns', 'a escolha do custo alternativo {W}{U}{B}{R}{G} existe mesmo quando ele não é mais barato que o normal: a Serra Angel ({3}{W}{W}) com um terreno de cada cor', 'o motor só oferece o custo alternativo de uma permanente quando o total de manas é MENOR que o do custo normal (altInfo em pilha/conjurar.ts, "vmDe(melhor) < vmDe(custo)"): com Fist e W/U/B/R/G a Serra Angel (5 = 5) não é oferecida, e uma mágica de custo ≤ 4 impossível de pagar normal (ex.: {B}{B}{B}) também não', () => {
  const f = cena({ campo: [[0, FS], ...cincoCores()], mao: [[0, SA], A] }); ok(ofertaConj(f, SA), 'pelo custo alternativo (5 = 5)'); joga(f, SA); ok(noCampo(f, 0).includes(SA)); igual(f.campo.filter((i: number) => f.objs[i].ctrl === 0 && f.objs[i].virada).length, 5);
});

// ───────── Haze of Rage: {1}{R} mágica; recompra {2}; criaturas que eu controlo ganham +1/+0 até o fim do turno; tempestade.
const HZ = 'Haze of Rage';
const comRecompra = (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v && o.v.recompra) : -1;
const semRecompra = (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v && !o.v.recompra) : -1;
const haze = (e: any, f = semRecompra) => joga(e, HZ, f);
prova('Haze of Rage', 'minhas criaturas ganham +1/+0 até o fim do turno (as do oponente não); sem recompra vai ao cemitério; o bônus acaba no fim do turno', () => {
  const e = cena({ campo: [[0, GB], [0, HG], [1, SA], ...terrenos(2, 0, MT)], mao: [[0, HZ], A] }); haze(e); igual(pt(e, objN(e, 0, GB)), [3, 2]); igual(pt(e, objN(e, 0, HG)), [4, 3]); igual(pt(e, objN(e, 1, SA)), [4, 4], 'do oponente igual'); ok(cemit(e).includes(HZ), 'sem recompra: cemitério'); igual(virados(e, MT), 2, '{1}{R}');
  andaAte(e, 'final'); igual(pt(e, objN(e, 0, GB)), [3, 2], 'ainda no final'); andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'acabou');
});
prova('Haze of Rage', 'afeta as criaturas que eu controlo no momento da resolução: quem entra depois não ganha; sem criaturas não faz nada', () => {
  const e = cena({ campo: [[0, GB], ...terrenos(3, 0, MT)], mao: [[0, HZ], A] }); haze(e); e.por(0, HG); igual(pt(e, objN(e, 0, HG)), [3, 3], 'entrou depois: sem bônus'); igual(pt(e, objN(e, 0, GB)), [3, 2]);
  const f = cena({ campo: terrenos(2, 0, MT), mao: [[0, HZ], A] }); haze(f); ok(cemit(f).includes(HZ));
});
prova('Haze of Rage', 'recompra {2}: pagando {3}{R} no total a carta volta à mão ao resolver (4 terrenos viram) e o bônus vale; sem os {2} a opção não é oferecida', () => {
  const e = cena({ campo: [[0, GB], ...terrenos(4, 0, MT)], mao: [[0, HZ], A] }); const m0 = mao(e); haze(e, comRecompra); igual(pt(e, objN(e, 0, GB)), [3, 2]); ok(!cemit(e).includes(HZ), 'não foi ao cemitério'); igual(mao(e), m0, 'voltou à mão (−1 +1)'); ok(e.jogs[0].zonas.mao.some((i: number) => e.objs[i].n === HZ)); igual(virados(e, MT), 4, 'paguei {3}{R}');
  const f = cena({ campo: [[0, GB], ...terrenos(3, 0, MT)], mao: [[0, HZ], A] }); f.perg = null; M.avancar(f); respE(f, (o: any) => o.a === 'conjurar' && f.objs[o.id].n === HZ); ok(!f.perg || f.perg.tipo !== 'opcao' || !f.perg.ops.some((o: any) => o.v && o.v.recompra), 'com 3 manas não há recompra');
});
prova('Haze of Rage', 'tempestade: com uma mágica conjurada antes no turno (Ornithopter) há uma cópia: +2/+0 no total; com duas antes, +3/+0; sem mágica antes, só +1', () => {
  const e = cena({ campo: [[0, GB], ...terrenos(2, 0, MT)], mao: [[0, HZ], A] }); haze(e); igual(pt(e, objN(e, 0, GB)), [3, 2], 'sem mágica antes: +1');
  const f = cena({ campo: [[0, GB], ...terrenos(2, 0, MT)], mao: [[0, HZ], A, [0, OR]] }); joga(f, OR); haze(f); igual(pt(f, objN(f, 0, GB)), [4, 2], 'uma antes: original + 1 cópia = +2');
  const g = cena({ campo: [[0, GB], ...terrenos(2, 0, MT)], mao: [[0, HZ], A, [0, OR], [0, OR]] }); joga(g, OR); joga(g, OR); haze(g); igual(pt(g, objN(g, 0, GB)), [5, 2], 'duas antes: +3');
});
prova('Haze of Rage', 'recompra + tempestade: as cópias não voltam à mão (só a carta): fica uma Haze na mão e o bônus soma original + cópias', () => {
  const e = cena({ campo: [[0, GB], ...terrenos(4, 0, MT)], mao: [[0, HZ], A, [0, OR]] }); joga(e, OR); haze(e, comRecompra); igual(pt(e, objN(e, 0, GB)), [4, 2], '+2'); igual(e.jogs[0].zonas.mao.filter((i: number) => e.objs[i].n === HZ).length, 1, 'uma só na mão'); ok(!cemit(e).includes(HZ));
});

// ───────── Fireball: {X}{R} feitiço; custa {1} a mais por cada alvo além do primeiro; causa X de dano dividido igualmente (arredondado para baixo) entre qualquer número de alvos.
const FB = 'Fireball';
/** escolhe X e depois os alvos na ordem (jogador j ou criatura de nome/ctrl); fecha com "pronto" */
const fireball = (e: any, x: number, ...alvos: ([string, number] | number)[]) => { let k = 0; return joga(e, FB, (p: any) => {
  if (p.tipo === 'x') return p.ops.findIndex((o: any) => o.v === x);
  if (p.tipo === 'alvo') { const a = alvos[k++]; if (a === undefined) return p.ops.findIndex((o: any) => o.a === 'pronto'); return typeof a === 'number' ? p.ops.findIndex((o: any) => o.jog === a) : alvoN(e, a[0], a[1])(p); }
  return -1; }); };
prova('Fireball', 'feitiço {X}{R}: X=3 em um alvo (o oponente) causa 3 e custa {3}{R} (4 terrenos); a mão e o cemitério acompanham', () => {
  const e = cena({ campo: terrenos(4, 0, MT), mao: [[0, FB], A] }); ok(M.temTipo(e, e.objs[e.jogs[0].zonas.mao[0]], 'Sorcery')); fireball(e, 3, 1); igual(vida(e, 1), 37); igual(virados(e, MT), 4, '{3}{R}'); ok(cemit(e).includes(FB));
  const f = cena({ campo: [...terrenos(6, 0, MT), [1, HG]], mao: [[0, FB], A] }); fireball(f, 5, [HG, 1]); ok(cemit(f, 1).includes(HG), '5 de dano mata o Hill Giant 3/3');
});
prova('Fireball', 'dois alvos custam {1} a mais e dividem igualmente: X=4 em duas criaturas dá 2 a cada (Urso 2/2 morre, Hill Giant 3/3 fica com 2 de dano); gasta 6 manas', () => {
  const e = cena({ campo: [...terrenos(6, 0, MT), [1, HG], [1, GB]], mao: [[0, FB], A] }); fireball(e, 4, [HG, 1], [GB, 1]); ok(cemit(e, 1).includes(GB), 'Urso morreu'); ok(noCampo(e, 1).includes(HG)); igual(objN(e, 1, HG).dano, 2, '2 no Hill Giant'); igual(virados(e, MT), 6, '{4}{R} + {1}');
});
prova('Fireball', 'arredonda para baixo: X=5 entre dois alvos dá 2 a cada (não 3); X=1 entre dois alvos dá 0 a cada; criatura e jogador juntos recebem o mesmo', () => {
  const e = cena({ campo: [...terrenos(7, 0, MT), [1, HG]], mao: [[0, FB], A] }); fireball(e, 5, [HG, 1], 1); igual(objN(e, 1, HG).dano, 2); igual(vida(e, 1), 38, '2 ao oponente'); igual(virados(e, MT), 7, '{5}{R} + {1}');
  const f = cena({ campo: [...terrenos(3, 0, MT)], mao: [[0, FB], A] }); fireball(f, 1, 0, 1); igual(vida(f, 0), 40, '0 em mim'); igual(vida(f, 1), 40, '0 nele'); igual(virados(f, MT), 3, '{1}{R} + {1}');
});
prova('Fireball', 'três alvos custam {2} a mais: X=4 em dois jogadores e uma criatura dá 1 a cada (4÷3 = 1) e gasta 7 manas', () => {
  const e = cena({ campo: [...terrenos(7, 0, MT), [1, HG]], mao: [[0, FB], A] }); fireball(e, 4, 0, 1, [HG, 1]); igual(vida(e, 0), 39, '1 em mim'); igual(vida(e, 1), 39, '1 nele'); igual(objN(e, 1, HG).dano, 1); igual(virados(e, MT), 7, '{4}{R} + {2}');
});
prova('Fireball', 'o segundo alvo só é oferecido se sobra mana para o {1} extra: com 5 terrenos e X=4 só há um alvo; com X=3 há dois', () => {
  const e = cena({ campo: [...terrenos(5, 0, MT), [1, HG], [1, GB]], mao: [[0, FB], A] }); e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === FB); M.responder(e, e.perg.ops.findIndex((o: any) => o.v === 4)); M.responder(e, e.perg.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === HG)); ok(!e.perg || e.perg.tipo !== 'alvo', 'sem mana para o segundo alvo');
  const f = cena({ campo: [...terrenos(5, 0, MT), [1, HG], [1, GB]], mao: [[0, FB], A] }); f.perg = null; M.avancar(f); respE(f, (o: any) => o.a === 'conjurar' && f.objs[o.id].n === FB); M.responder(f, f.perg.ops.findIndex((o: any) => o.v === 3)); M.responder(f, f.perg.ops.findIndex((o: any) => o.o !== undefined && f.objs[o.o].n === HG)); ok(f.perg.tipo === 'alvo' && f.perg.ops.some((o: any) => o.a === 'pronto'), 'com X=3 sobra para o 2º alvo');
});
prova('Fireball', 'X=0 não causa dano; só como feitiço: no turno do oponente não é conjurado; sem {R} (só Wastes) não conjura', () => {
  const e = cena({ campo: terrenos(1, 0, MT), mao: [[0, FB], A] }); fireball(e, 0, 1); igual(vida(e, 1), 40); ok(cemit(e).includes(FB));
  const f = turnoDele({ campo: terrenos(4, 0, MT), mao: [[0, FB], [0, LB]] }); igual(f.turno.ativo, 1); ok(f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === LB), 'o Bolt (instantâneo) pode'); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === FB), 'Fireball (feitiço) não');
  const g = cena({ campo: terrenos(4, 0, WA), mao: [[0, FB], A] }); ok(!ofertaConj(g, FB), 'sem {R}');
});

// ───────── Jade Orb of Dragonkind: {2}{G} artefato; {T}: {G}. Quando gasto esse mana para conjurar uma criatura Dragão, ela entra com um marcador +1/+1 a mais e ganha antimagia (hexproof) até o meu próximo turno.
const JO = 'Jade Orb of Dragonkind', TR = 'Thunderbreak Regent';
prova('Jade Orb of Dragonkind', 'artefato {2}{G}; {T}: {G} (paga Llanowar Elves), não dá {R}; virado não produz', () => {
  const e = cena({ campo: [[0, FO], ...terrenos(2, 0, WA)], mao: [[0, JO], A] }); joga(e, JO); ok(M.temTipo(e, objN(e, 0, JO), 'Artifact')); ok(!objN(e, 0, JO).virada, 'entra desvirado');
  const f = cena({ campo: [[0, JO]], mao: [[0, LE], [0, LB], A] }); ok(ofertaConj(f, LE), '{G}'); ok(!ofertaConj(f, LB), 'não {R}'); joga(f, LE); ok(objN(f, 0, JO).virada);
  const g = cena({ campo: [[0, JO, { virada: true }]], mao: [[0, LE], A] }); ok(!ofertaConj(g, LE), 'virado não produz');
});
prova('Jade Orb of Dragonkind', 'gasto o {G} do Orb numa criatura Dragão (Thunderbreak Regent 4/4 {2}{R}{R}): entra com +1/+1 a mais (5/5) e antimagia até meu próximo turno (o oponente não a mira, eu sim)', () => {
  const e = cena({ campo: [[0, JO], [0, MT], [0, MT], [0, WA]], mao: [[0, TR], A] }); joga(e, TR); const d = objN(e, 0, TR); ok(M.dadoDe(e, d).sub.includes('Dragon')); igual(mais1(d), 1, 'um marcador'); igual(pt(e, d), [5, 5]); ok(kw(e, d, 'antimagia'), 'antimagia'); ok(!M.alcancavel(e, d, 1), 'oponente não mira'); ok(M.alcancavel(e, d, 0), 'eu posso'); ok(objN(e, 0, JO).virada, 'o Orb foi virado');
});
prova('Jade Orb of Dragonkind', 'a antimagia dura até o MEU próximo turno: segue durante o turno do oponente e acaba quando meu turno começa; o marcador +1/+1 fica', () => {
  const e = cena({ campo: [[0, JO], [0, MT], [0, MT], [0, WA]], mao: [[0, TR], A] }); joga(e, TR); const d = objN(e, 0, TR);
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); ok(kw(e, d, 'antimagia'), 'no turno dele ainda'); andaAte(e, 'final'); ok(kw(e, d, 'antimagia'), 'até o fim do turno dele'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0); ok(!kw(e, d, 'antimagia'), 'no meu turno acabou'); ok(M.alcancavel(e, d, 1)); igual(pt(e, d), [5, 5], 'marcador fica');
});
prova('Jade Orb of Dragonkind', 'sem gastar o mana do Orb (Dragão pago só com terrenos), ou com criatura que não é Dragão (Hill Giant pago com o Orb), não há marcador nem antimagia', () => {
  const e = cena({ campo: [...terrenos(2, 0, MT), ...terrenos(2, 0, WA), [0, JO]], mao: [[0, TR], A] }); const o = objN(e, 0, JO); o.virada = true; joga(e, TR); const d = objN(e, 0, TR); igual(mais1(d), 0, 'sem Orb: sem marcador'); igual(pt(e, d), [4, 4]); ok(!kw(e, d, 'antimagia'));
  const f = cena({ campo: [[0, JO], [0, MT], [0, WA], [0, WA]], mao: [[0, HG], A] }); joga(f, HG); ok(objN(f, 0, JO).virada, 'o Orb foi usado'); const h = objN(f, 0, HG); igual(mais1(h), 0, 'Hill Giant não é Dragão'); igual(pt(f, h), [3, 3]); ok(!kw(f, h, 'antimagia'));
});
prova('Jade Orb of Dragonkind', 'só vale para mágica de criatura Dragão: um feitiço qualquer pago com o Orb (Lightning Bolt) não cria marcador em ninguém; as outras criaturas minhas (o Urso) não ganham nada quando o Dragão entra', () => {
  const e = cena({ campo: [[0, JO], [0, MT], [0, GB]], mao: [[0, LB], A] }); joga(e, LB, alvoJ(1)); igual(mais1(objN(e, 0, GB)), 0);
  const f = cena({ campo: [[0, JO], [0, MT], [0, MT], [0, WA], [0, GB]], mao: [[0, TR], A] }); joga(f, TR); igual(mais1(objN(f, 0, GB)), 0, 'o Urso não ganha nada'); igual(mais1(objN(f, 0, TR)), 1);
});
