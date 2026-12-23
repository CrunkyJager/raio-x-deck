// src/motor/testes/prova/mesa-spirit23-51.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Thryx … Bedrock Tortoise).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, cena, M, ok, igual, respE, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, andaAte, conj, podeConjurar, ativa } from './ajuda';
const GB = 'Grizzly Bears', HG = 'Hill Giant', LB = 'Lightning Bolt';
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const fichas = (e: any, j = 0, n?: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j && (!n || o.n === n || (M.dadoDe(e, o).sub || []).includes(n)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const pega = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));
const sim = (p: any) => p.tipo === 'talvez' || p.tipo === 'sim' ? p.ops.findIndex((o: any) => o.a === 'sim' || o.v === true) : -1;
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const esc = (tipo: string) => ({ obj: { escolha: { tipo } } });
const prende = (e: any, eq: string, cri: string) => { const s = objN(e, 0, eq), u = objN(e, 0, cri); s.anexo = { id: u.id, ts: u.ts }; e.vCamada = (e.vCamada || 0) + 1; };
const ataca = (e: any, ns: string[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const n of ns) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
const naPilha = (e: any, j: number, n: string) => { const o = e.por(j, n, { zona: 'mao' }); M.mover(e, o.id, 'pilha'); return o.id; };

// ── Thryx, the Sudden Storm ──
const TX = 'Thryx, the Sudden Storm';
prova(TX, 'Flash; Flying; 4/5', () => {
  const e = cena({ campo: [[0, TX]] }); const o = objN(e, 0, TX);
  ok(M.temKw(e, o, 'lampejo'), 'lampejo'); ok(M.temKw(e, o, 'voar'), 'voa'); igual(pt(e, o), [4, 5]);
});
prova(TX, 'mágicas suas de valor de mana 5+ custam {1} a menos (outra Thryx, {3}{U}{U}, com quatro Ilhas)', () => {
  const e = cena({ campo: [[0, TX], ...terrenos(4, 0, 'Island')], mao: [[0, TX]] }); ok(podeConjurar(e, TX), 'cabe em 4');
  const c = cena({ campo: terrenos(4, 0, 'Island'), mao: [[0, TX]] }); ok(!podeConjurar(c, TX), 'controle: sem Thryx no campo não cabe');
});
prova(TX, 'mágicas suas de valor 5+ não podem ser anuladas; as de valor menor e as do oponente sim', () => {
  const e = cena({ campo: [[0, TX]] });
  const ids = [naPilha(e, 0, TX), naPilha(e, 0, HG), naPilha(e, 1, TX)];
  igual(ids.map(i => M.anular(e, i)), [false, true, true], 'só a minha de vm 5');
});

// ── Ignite the Future ──
const IF = 'Ignite the Future';
prova(IF, 'exila as três do topo e você pode jogá-las (Bolt exilado conjurável com a Montanha que sobra)', () => {
  const e = cena({ campo: terrenos(5, 0, 'Mountain'), mao: [[0, IF]] });
  for (const n of [GB, HG, LB]) e.por(0, n, { zona: 'grimorio' });
  joga(e, IF); for (const n of [GB, HG, LB]) ok(naZona(e, 0, 'exilio').includes(n), n + ' exilada');
  ok(podeConjurar(e, LB), 'Bolt do exílio'); ok(!podeConjurar(e, HG), 'Gigante não cabe em 1 Montanha (sem ser de graça)');
});
prova(IF, 'Flashback {7}{R}: conjurada do cemitério, joga as exiladas sem pagar o custo (Gigante sem mana sobrando)', () => {
  const e = cena({ campo: terrenos(8, 0, 'Mountain') }); e.por(0, IF, { zona: 'cemiterio' });
  for (const n of [GB, LB, HG]) e.por(0, n, { zona: 'grimorio' });
  ok(podeConjurar(e, IF), 'flashback oferecido'); joga(e, IF); ok(naZona(e, 0, 'exilio').includes(IF), 'Ignite exilada');
  ok(podeConjurar(e, HG), 'Gigante de graça'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === HG); resolveTudo(e);
  ok(noCampo(e, 0).includes(HG), 'Gigante no campo');
});

// ── Necromantic Selection ──
const NS = 'Necromantic Selection';
prova(NS, 'Destroy all creatures (as minhas e as dele); Exile Necromantic Selection', () => {
  const e = cena({ campo: [[0, GB], [1, HG], ...terrenos(7, 0, 'Swamp')], mao: [[0, NS]] }); joga(e, NS);
  const cem = [...naZona(e, 0, 'cemiterio'), ...naZona(e, 1, 'cemiterio')], volta = noCampo(e, 0).filter((n: string) => n === GB || n === HG);   // wraith23-19: uma das destruídas volta sob meu controle
  igual(volta.length, 1, 'uma destruída volta'); ok(cem.includes(volta[0] === GB ? HG : GB), 'a outra fica no cemitério'); ok(!noCampo(e, 1).includes(HG), 'nada fica com ele');
  ok(naZona(e, 0, 'exilio').includes(NS), 'exilada'); ok(!naZona(e, 0, 'cemiterio').includes(NS), 'não vai ao cemitério');
});

// ── Radagast of Rhosgobel ──
const RG = 'Radagast of Rhosgobel';
prova(RG, 'a primeira mágica de criatura do turno custa {2} a menos (Gigante por {1}{R}); a segunda paga cheio', () => {
  const e = cena({ campo: [[0, RG], ...terrenos(4, 0, 'Mountain')], mao: [[0, HG], [0, HG]] }); joga(e, HG);
  ok(noCampo(e, 0).includes(HG), 'primeiro Gigante'); igual(e.campo.filter((i: number) => e.objs[i].n === 'Mountain' && !e.objs[i].virada).length, 2, 'gastou 2');
  ok(!podeConjurar(e, HG), 'o segundo custa {3}{R}: não cabe em 2');
  const c = cena({ campo: terrenos(2, 0, 'Mountain'), mao: [[0, HG]] }); ok(!podeConjurar(c, HG), 'controle: sem Radagast não cabe');
});

// ── Slicer, Hired Muscle // Slicer, High-Speed Antagonist ──
const SL = 'Slicer, Hired Muscle';
prova('Slicer, Hired Muscle // Slicer, High-Speed Antagonist', 'frente: Double strike, haste, 3/4 (bate 6 no turno em que entra)', () => {
  const e = cena({ campo: [[0, SL]] }); const o = objN(e, 0, SL);
  ok(M.temKw(e, o, 'golpeDuplo'), 'golpe duplo'); ok(M.temKw(e, o, 'pressa'), 'ímpeto'); igual(pt(e, o), [3, 4]);
  ataca(e, [SL]); igual(vida(e, 1), 40 - 6, 'golpe duplo');
});
prova('Slicer, Hired Muscle // Slicer, High-Speed Antagonist', 'More Than Meets the Eye {2}{R}; verso: Living metal, First strike, haste', () => {
  const e = cena({ campo: [[0, SL]] }); const d = M.dadoDe(e, objN(e, 0, SL)) as any;
  igual((d.kw.find((k: any) => k.k === 'converter') || {}).custo, { g: 2, p: ['R'] }, 'MTMTE');
  const v = d.faces[0]; igual(v.kw.map((k: any) => k.k), ['primeiroAtaque', 'pressa']); igual(v.est[0].se, { turno: 'seu' }, 'metal vivo só no meu turno');
});

// ── Costly Plunder ──
const CP = 'Costly Plunder';
prova(CP, 'custo adicional: sacrifique um artefato ou criatura; compre dois cards', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Swamp'), [0, 'Ornithopter']], mao: [[0, CP]] }); const m0 = mao(e);
  joga(e, CP, (p: any) => p.tipo === 'sacrificar' || p.tipo === 'custo' ? pega(e, 'Ornithopter')(p) : -1);
  ok(naZona(e, 0, 'cemiterio').includes('Ornithopter'), 'sacrificado'); igual(mao(e) - m0, 1, '−1 +2');
});
prova(CP, 'controle: sem artefato nem criatura para sacrificar não se conjura', () => {
  const e = cena({ campo: terrenos(2, 0, 'Swamp'), mao: [[0, CP]] }); ok(!podeConjurar(e, CP));
});

// ── Burning Inquiry ──
const BI = 'Burning Inquiry';
prova(BI, 'cada jogador compra três e descarta três ao acaso (mão do mesmo tamanho, três a mais no cemitério de cada um)', () => {
  const e = cena({ campo: [[0, 'Mountain']], mao: [[0, BI], [0, GB], [1, HG]] });
  const m = [mao(e, 0) - 1, mao(e, 1)], c = [0, 1].map(j => e.jogs[j].zonas.cemiterio.length); joga(e, BI);
  igual([mao(e, 0), mao(e, 1)], m, 'mãos iguais'); igual([0, 1].map(j => e.jogs[j].zonas.cemiterio.length - c[j]), [4, 3], 'três descartes cada (+ a própria Inquiry)');
});

// ── Andúril, Flame of the West ──
const AN = 'Andúril, Flame of the West';
prova(AN, 'Equip {2}: a equipada ganha +3/+1', () => {
  const e = cena({ campo: [[0, AN], [0, GB], ...terrenos(2, 0, 'Plains')] }); M.avancar(e); ativa(e, AN); resolveTudo(e, alvoN(e, GB));
  igual(pt(e, objN(e, 0, GB)), [5, 3]);
});
prova(AN, 'a equipada ataca: duas fichas 1/1 brancas Espírito voadoras viradas, fora do combate (Urso não é lendário)', () => {
  const e = cena({ campo: [[0, AN], [0, GB]] }); prende(e, AN, GB); ataca(e, [GB]);
  const f = fichas(e, 0, 'Spirit'); igual(f.length, 2, 'duas'); ok(f.every((o: any) => o.virada && M.temKw(e, o, 'voar') && pt(e, o).join() === '1,1'), 'viradas, voam, 1/1');
  igual(vida(e, 1), 40 - 5, 'só o Urso bateu');
});
prova(AN, 'equipada lendária ataca: as duas fichas entram viradas e atacando (Radagast 5/6 + 1 + 1)', () => {
  const e = cena({ campo: [[0, AN], [0, RG]] }); prende(e, AN, RG); ataca(e, [RG]);
  igual(fichas(e, 0, 'Spirit').length, 2); igual(vida(e, 1), 40 - 5 - 2, 'fichas atacando também bateram');
});

// ── Species Specialist ──
const SP = 'Species Specialist';
prova(SP, 'ao entrar escolhe um tipo; criatura do tipo escolhido morre: pode comprar (Urso com Urso escolhido)', () => {
  const e = cena({ campo: [[0, SP, esc('Bear')], [0, GB], [0, 'Mountain']], mao: [[0, LB]] }); const m0 = mao(e);
  joga(e, LB, ou(alvoN(e, GB), sim)); ok(naZona(e, 0, 'cemiterio').includes(GB), 'Urso morreu'); igual(mao(e) - m0, 0, '−Bolt +1');
});
prova(SP, 'controle: criatura de outro tipo (Memnite dele, Construto) morre e não compra', () => {
  const e = cena({ campo: [[0, SP, esc('Bear')], [1, 'Memnite'], [0, 'Mountain']], mao: [[0, LB]] }); const m0 = mao(e);
  joga(e, LB, ou(alvoN(e, 'Memnite'), sim)); ok(naZona(e, 1, 'cemiterio').includes('Memnite'), 'morreu'); igual(mao(e) - m0, -1, 'sem compra');
});
prova(SP, 'ao entrar pergunta o tipo (conjurada da mão)', () => {
  const e = cena({ campo: terrenos(4, 0, 'Swamp'), mao: [[0, SP]] }); joga(e, SP); const o = objN(e, 0, SP);
  ok(o && (o as any).escolha && (o as any).escolha.tipo, 'tipo escolhido guardado');
});

// ── Bedrock Tortoise ──
const BT = 'Bedrock Tortoise';
prova(BT, 'no seu turno suas criaturas têm resistência a magia (hexproof); no do oponente não', () => {
  const e = cena({ campo: [[0, BT], [0, GB]] }); M.avancar(e); ok(M.temKw(e, objN(e, 0, GB), 'manto'), 'meu turno');
  e.turno.ativo = 1; e.vCamada = (e.vCamada || 0) + 1; ok(!M.temKw(e, objN(e, 0, GB), 'manto'), 'turno dele');
});
prova(BT, 'criatura sua com resistência maior que o poder dá dano de combate igual à resistência (a própria Tortoise 0/6 bate 6)', () => {
  const e = cena({ campo: [[0, BT]] }); ataca(e, [BT]); igual(vida(e, 1), 40 - 6);
});
prova(BT, 'controle: Urso 2/2 (resistência não é maior) bate pelo poder', () => {
  const e = cena({ campo: [[0, BT], [0, GB]] }); ataca(e, [GB]); igual(vida(e, 1), 40 - 2);
});
