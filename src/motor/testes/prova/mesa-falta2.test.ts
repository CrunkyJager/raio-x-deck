// src/motor/testes/prova/mesa-falta2.test.ts — 18/12: cartas jogadas que tinham um pedaço do texto em "falta" no banco.
// O esperado vem do texto Oracle (db/*.json), não do banco/cartas. O grimório da cena é só Wastes.
import { prova, cena as cenaBase, M, ok, igual, resolveTudo, naZona, objN, terrenos, conj, podeConjurar, ate, atacaCom, fecha, andaAte, ativa, noCampo } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const mao = (e: any, j = 0) => naZona(e, j, 'mao'), cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio'), grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const marc = (o: any, t: string) => (o.marc as any)?.[t] || 0;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const noTopo = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };

// ───────── Notion Thief
const NT = 'Notion Thief';
prova(NT, 'o oponente compraria 2 fora da etapa dele (Sign in Blood nele): eu compro as 2 e ele perde 2 de vida', () => {
  const e = cena({ campo: [[0, NT], [0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Sign in Blood'], A] }); const a = mao(e).length, b = mao(e, 1).length; joga(e, 'Sign in Blood', alvoJ(1)); igual(e.jogs[1].vida, 38); igual(mao(e, 1).length, b, 'ele não compra'); igual(mao(e).length, a - 1 + 2, 'eu compro');
});
prova(NT, 'a primeira compra da etapa de compra dele é normal; minhas compras também', () => {
  const e = cena({ campo: [[0, NT]], mao: [A] }); e.turno.ativo = 1; e.turno.passo = 'compra'; const b = mao(e, 1).length, a = mao(e).length; M.comprar(e, 1, 2); igual(mao(e, 1).length, b + 1, 'só a primeira'); igual(mao(e).length, a + 1, 'a segunda é minha');
  M.comprar(e, 0, 1); igual(mao(e).length, a + 2, 'a minha compra não muda');
});
prova(NT, 'uma Notion Thief de cada lado: cada substituição vale uma vez só, sem laço (614.5)', () => {
  const e = cena({ campo: [[0, NT], [1, NT]], mao: [A] }); const a = mao(e).length, b = mao(e, 1).length; M.comprar(e, 1, 1); igual([mao(e).length - a, mao(e, 1).length - b], [0, 1], 'a minha troca a dele, a dele troca a minha de volta');
});

// ───────── Vorinclex, Monstrous Raider
const VO = 'Vorinclex, Monstrous Raider';
const poeCom = (quem: number, alvo: any, e: any, q: number) => { e.agente = quem; const r = M.porMarcadores(e, alvo, '+1/+1', q); e.agente = undefined; return r; };
prova(VO, 'eu ponho: dobra; oponente põe: metade para baixo (3 vira 1, 1 vira nenhum)', () => {
  const e = cena({ campo: [[0, VO], [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [A] }); const u = objN(e, 0, 'Grizzly Bears'), g = objN(e, 1, 'Hill Giant'); poeCom(0, u, e, 2); igual(marc(u, '+1/+1'), 4); poeCom(1, g, e, 3); igual(marc(g, '+1/+1'), 1); igual(poeCom(1, g, e, 1), 0); igual(marc(g, '+1/+1'), 1);
});
prova(VO, 'planeswalker do oponente entra com metade da lealdade (Jace Beleren 3 → 1); o meu com o dobro (6)', () => {
  const e = cena({ campo: [[0, VO], ...terrenos(3, 0, 'Island')], mao: [[0, 'Jace Beleren'], A] }); joga(e, 'Jace Beleren'); igual(marc(objN(e, 0, 'Jace Beleren'), 'loyalty'), 6);
  const f = cena({ campo: [[1, VO], ...terrenos(3, 0, 'Island')], mao: [[0, 'Jace Beleren'], A] }); joga(f, 'Jace Beleren'); igual(marc(objN(f, 0, 'Jace Beleren'), 'loyalty'), 1);
});

// ───────── Aven Mindcensor
const AM = 'Aven Mindcensor';
const tutor = (dono: number | null, fundo: boolean) => { const e = cena({ campo: [...(dono === null ? [] : [[dono, AM]]), [0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Demonic Tutor'], A] }); const s = noTopo(e, 'Sol Ring'); if (fundo) for (let i = 0; i < 4; i++) noTopo(e, 'Wastes'); void s;
  let viu: number[] = []; joga(e, 'Demonic Tutor', (p: any) => { if (p.tipo !== 'buscar') return -1; viu = p.ops.filter((o: any) => o.id !== undefined).map((o: any) => o.id); const k = p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Sol Ring'); return k >= 0 ? k : 0; }); return { e, viu }; };
prova(AM, 'oponente procura só nas quatro do topo: Sol Ring em 5º não é achado; no topo é', () => {
  const a = tutor(1, true); igual(a.viu.length, 4, 'vê quatro'); ok(!mao(a.e).includes('Sol Ring')); const b = tutor(1, false); ok(mao(b.e).includes('Sol Ring'));
});
prova(AM, 'quem controla a Mindcensor procura no grimório todo', () => { const a = tutor(0, true); ok(a.viu.length > 4); ok(mao(a.e).includes('Sol Ring')); });

// ───────── Bruvac the Grandiloquent
const BR = 'Bruvac the Grandiloquent';
prova(BR, 'oponente mói o dobro; eu moo o normal; duas Bruvac em lados diferentes não se somam', () => {
  const e = cena({ campo: [[0, BR]], mao: [A] }); const g = [grim(e), grim(e, 1)]; for (const j of [0, 1]) M.executar(e, { op: 'moer', quem: 'voce', qtd: 3 }, { voce: j, este: -1, alvos: [], ilegal: {}, lki: {} }, null); igual([g[0] - grim(e), g[1] - grim(e, 1)], [3, 6]); igual(cemit(e, 1).length, 6);
});

// ───────── Defense Grid
const DG = 'Defense Grid';
prova(DG, 'no meu turno pago o normal; no turno do oponente a mesma mágica custa {3} a mais (vale para os dois lados)', () => {
  const e = cena({ campo: [[1, DG], [0, 'Mountain']], mao: [[0, 'Lightning Bolt'], A] }); ok(podeConjurar(e, 'Lightning Bolt'), 'meu turno: {R}');
  const bolt = e.jogs[0].zonas.mao.map((i: number) => e.objs[i]).find((o: any) => o.n === 'Lightning Bolt'); igual(M.aumentoMag(e, 0, bolt), 0); igual(M.aumentoMag(e, 1, bolt), 3, 'fora do turno dele'); e.turno.ativo = 1; igual(M.aumentoMag(e, 0, bolt), 3); igual(M.aumentoMag(e, 1, bolt), 0);
});

// ───────── Gifts Ungiven / Intuition: quem escolhe é o oponente alvo
for (const [n, ache, naMao] of [['Gifts Ungiven', 4, 2], ['Intuition', 3, 1]] as [string, number, number][])
  prova(n, `procuro ${ache}; o oponente escolhe quais 2 vão ao meu cemitério e ${naMao} fica${naMao > 1 ? 'm' : ''} na minha mão`, () => {
    const e = cena({ campo: terrenos(4, 0, 'Island'), mao: [[0, n], A] }); const nomes = ['Sol Ring', 'Lightning Bolt', 'Grizzly Bears', 'Hill Giant'].slice(0, ache); for (const x of nomes) noTopo(e, x);
    const quem = new Set<number>(); let k = 0; joga(e, n, ou(alvoJ(1), (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === nomes[k] && ++k > 0) : -1, (p: any) => { if (p.tipo === 'escolherCarta') quem.add(p.j); return -1; }));
    igual([...quem], [1], 'só o oponente escolhe'); igual(cemit(e).filter((x: string) => nomes.includes(x)).length, 2); igual(mao(e).filter((x: string) => nomes.includes(x)).length, naMao);
  });

// ───────── Massacre Girl, Known Killer: criaturas suas têm definhar (dano em criatura vira marcadores −1/−1)
const MK = 'Massacre Girl, Known Killer';
const briga = (campo: any[], eu: string, dele: string) => { const e = cena({ campo, mao: [A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, eu)); fecha(e, 'atacar'); let viu = false;
  andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; const k = p.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.id].n === dele); if (k >= 0 && !viu) { viu = true; return k; } return p.ops.findIndex((o: any) => o.a === 'pronto'); }); ok(viu, 'bloqueou'); return e; };
prova(MK, 'minha criatura bloqueada por uma maior põe marcadores −1/−1 nela (não dano); sem a Massacre Girl é dano normal', () => {
  const e = briga([[0, MK], [0, 'Hill Giant'], [1, 'Serra Angel']], 'Hill Giant', 'Serra Angel'), s = objN(e, 1, 'Serra Angel'); igual([marc(s, '-1/-1'), s.dano], [3, 0]);
  const f = briga([[0, 'Hill Giant'], [1, 'Serra Angel']], 'Hill Giant', 'Serra Angel'), t = objN(f, 1, 'Serra Angel'); igual([marc(t, '-1/-1'), t.dano], [0, 3]);
});
prova(MK, 'no jogador o dano é normal (perde vida, sem veneno); criatura do oponente morta com resistência 0: compro uma', () => {
  const e = cena({ campo: [[0, MK], [0, 'Hill Giant']], mao: [A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Hill Giant')); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual([e.jogs[1].vida, e.jogs[1].veneno || 0], [37, 0]);
  const f = briga([[0, MK], [0, 'Hill Giant'], [1, 'Hill Giant']], 'Hill Giant', 'Hill Giant'); ok(cemit(f, 1).includes('Hill Giant'), 'morreu'); igual(mao(f).length, 2, 'Ornithopter + a comprada');
});

// ───────── Baral, Chief of Compliance: anulei uma mágica → posso comprar e, se comprar, descarto
const BC = 'Baral, Chief of Compliance';
const anulo = (quem: number, sim: boolean) => { const e = cena({ campo: [[quem, BC], [1, 'Mountain'], ...terrenos(2, 0, 'Island')], mao: [[1, 'Lightning Bolt'], [0, 'Counterspell'], A] }); e.turno.ativo = 1; e.perg = null; const n0 = e.turno.n, para = (x: any) => x.turno.n !== n0;
  for (let g = 0; g < 60 && !para(e); g++) { if (!e.perg) M.avancar(e, para); if (!e.perg) break; const p = e.perg, c = p.ops.findIndex((o: any) => o.a === 'conjurar' && ['Lightning Bolt', 'Counterspell'].includes(e.objs[o.id].n));
    if (p.tipo === 'acao' && cemit(e, 1).includes('Lightning Bolt') && !e.pilha.length) break; M.responder(e, p.tipo === 'acao' ? Math.max(0, c >= 0 && (p.j === 1 || e.pilha.length) ? c : p.ops.findIndex((o: any) => o.a === 'passar')) : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === (sim ? 'sim' : 'nao')) : p.tipo === 'alvo' && p.j === 1 ? p.ops.findIndex((o: any) => o.jog === 0) : 0, para); }
  ok(cemit(e, 1).includes('Lightning Bolt') && e.jogs[0].vida === 40, 'anulada'); return e; };
prova(BC, 'Counterspell meu anula a Bolt: compro e descarto (mão igual, cemitério com mais uma); posso recusar', () => {
  const e = anulo(0, true); igual([mao(e).length, cemit(e).length], [1, 2]); const f = anulo(0, false); igual([mao(f).length, cemit(f).length], [1, 1]); igual(grim(f) - grim(e), 1, 'só comprou no sim');
});
prova(BC, 'a mágica anulada é por MIM e a Baral é do oponente: ele não compra', () => { const e = anulo(1, true); igual(mao(e, 1).length, 0); });

// ───────── Grazilaxx, Illithid Scholar: criatura minha bloqueada → posso devolvê-la à mão do dono
const GZ = 'Grazilaxx, Illithid Scholar';
prova(GZ, 'minha criatura bloqueada volta para a mão antes do dano, se eu quiser', () => {
  for (const sim of [true, false]) { const e = cena({ campo: [[0, GZ], [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar'); let b = false;
    andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'talvez') return p.ops.findIndex((o: any) => o.a === (sim ? 'sim' : 'nao')); if (p.tipo !== 'bloquear') return -1; const k = p.ops.findIndex((o: any) => o.a === 'bloquear'); if (k >= 0 && !b) { b = true; return k; } return p.ops.findIndex((o: any) => o.a === 'pronto'); });
    igual([mao(e).includes('Grizzly Bears'), cemit(e).includes('Grizzly Bears')], [sim, !sim]); igual(e.jogs[1].vida, 40, 'continua bloqueada'); }
});

// ───────── Anzrag, the Quake-Mole: bloqueada → desviro minhas criaturas e há outro combate depois desta fase
const AQ = 'Anzrag, the Quake-Mole';
prova(AQ, 'bloqueada: desvira todas as minhas criaturas e há um segundo combate; sem bloqueio, um combate só', () => {
  const e = briga([[0, AQ], [0, 'Wall of Omens', { virada: true }], [1, 'Hill Giant']], AQ, 'Hill Giant'); igual(e.turno.combates, 2); ok(!objN(e, 0, 'Wall of Omens').virada, 'o Muro virado desvirou');
  const f = cena({ campo: [[0, AQ]], mao: [A] }); ate(f, 'atacar'); atacaCom(f, objN(f, 0, AQ)); fecha(f, 'atacar'); andaAte(f, 'principal2'); igual(f.turno.combates, 1);
});

// ───────── Cavern-Hoard Dragon: custa {X} a menos, X = o maior número de artefatos que UM oponente controla
const CD = 'Cavern-Hoard Dragon';
prova(CD, '{7}{R}{R}: oponentes com 3 e 2 artefatos (meus 4 não contam) → custa 3 a menos, não 5', () => {
  const mesa = (n: number) => cena({ jogs: 3, campo: [...terrenos(2, 0, 'Mountain'), ...terrenos(n, 0, 'Wastes'), ...[1, 1, 1, 2, 2, 0, 0, 0, 0].map(j => [j, 'Ornithopter'])], mao: [[0, CD], A] });
  ok(podeConjurar(mesa(4), CD), '{4}{R}{R} com seis terrenos'); ok(!podeConjurar(mesa(3), CD), 'com cinco não');
});

// ───────── Laelia, the Blade Reforged: cartas do MEU grimório/cemitério que vão ao exílio → marcador +1/+1
const LA = 'Laelia, the Blade Reforged';
const exila = (e: any, j: number, z: string, n: number) => { const ids = e.jogs[j].zonas[z].slice(-n); for (const i of ids) M.mover(e, i, 'exilio'); e.perg = null; M.avancar(e); resolveTudo(e); };
prova(LA, 'ataca: exila a do topo, posso jogá-la neste turno, e Laelia ganha +1/+1 (2/2 vira 3/3 e bate 3)', () => {
  const e = cena({ campo: [[0, LA]], mao: [A] }); ate(e, 'atacar'); atacaCom(e, objN(e, 0, LA)); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(marc(objN(e, 0, LA), '+1/+1'), 1); igual(e.jogs[1].vida, 37); igual(naZona(e, 0, 'exilio').length, 1);
});
prova(LA, 'do meu cemitério conta; do grimório ou cemitério do oponente não; da minha mão também não', () => {
  const e = cena({ campo: [[0, LA]], mao: [A, [0, 'Sol Ring']] }); e.por(0, 'Grizzly Bears', { zona: 'cemiterio' }); e.por(1, 'Hill Giant', { zona: 'cemiterio' }); M.avancar(e); const l = objN(e, 0, LA);
  exila(e, 0, 'cemiterio', 1); igual(marc(l, '+1/+1'), 1, 'meu cemitério'); exila(e, 1, 'grimorio', 2); exila(e, 1, 'cemiterio', 1); igual(marc(l, '+1/+1'), 1, 'do oponente não'); exila(e, 0, 'mao', 1); igual(marc(l, '+1/+1'), 1, 'da mão não');
});
prova(LA, '"uma ou mais": três cartas do meu grimório exiladas juntas dão um marcador só', () => {
  const e = cena({ campo: [[0, LA]], mao: [A] }); M.avancar(e); exila(e, 0, 'grimorio', 3); igual(marc(objN(e, 0, LA), '+1/+1'), 1);
});

// ───────── Phyrexian Obliterator: quem controla a fonte do dano sacrifica tantas permanentes quanto o dano
const PO = 'Phyrexian Obliterator';
const meus = (e: any, j: number) => e.campo.filter((i: number) => e.objs[i].ctrl === j).length;
prova(PO, 'Lightning Bolt do oponente nele: ELE sacrifica três permanentes à escolha dele; eu nenhuma', () => {
  const e = cena({ campo: [[1, PO], ...terrenos(5, 0, 'Mountain'), [1, 'Forest']], mao: [[0, 'Lightning Bolt'], A] }); const quem = new Set<number>(); joga(e, 'Lightning Bolt', (p: any) => { if (p.tipo === 'sacrificar') quem.add(p.j); return p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === PO) : -1; });
  igual([meus(e, 0), meus(e, 1)], [2, 2]); igual([...quem].every(j => j === 0), true);
});
prova(PO, 'duas fontes no mesmo combate: um gatilho por fonte (2 + 3 = cinco permanentes sacrificadas)', () => {
  const e = cena({ campo: [[1, PO], [0, 'Grizzly Bears'], [0, 'Hill Giant'], ...terrenos(6, 0, 'Wastes')], mao: [A] }); M.avancar(e); const o = objN(e, 1, PO);
  for (const n of ['Grizzly Bears', 'Hill Giant']) { const f = objN(e, 0, n); M.evento(e, { ev: 'dano', fonte: f.id, fctrl: 0, combate: true, q: M.poder(e, f), o: o.id }); } e.perg = null; M.avancar(e); resolveTudo(e); igual([meus(e, 0), meus(e, 1)], [3, 1]);
});

// ───────── Vigor: dano em OUTRA criatura minha é prevenido e vira marcadores +1/+1 nela
const VG = 'Vigor';
prova(VG, 'Lightning Bolt no meu Urso: nenhum dano, três marcadores +1/+1 no Urso (5/5); no próprio Vigor o dano é normal', () => {
  const e = cena({ campo: [[0, VG], [0, 'Grizzly Bears'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt'], [0, 'Lightning Bolt'], A] }); const alvo = (n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
  joga(e, 'Lightning Bolt', alvo('Grizzly Bears')); const u = objN(e, 0, 'Grizzly Bears'), v = objN(e, 0, VG); igual([marc(u, '+1/+1'), u.dano], [3, 0]); joga(e, 'Lightning Bolt', alvo(VG)); igual([marc(v, '+1/+1'), v.dano], [0, 3]);
});
prova(VG, 'criatura do oponente não é protegida: a Bolt mata o Urso dele', () => {
  const e = cena({ campo: [[0, VG], [1, 'Grizzly Bears'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt'], A] }); joga(e, 'Lightning Bolt', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Grizzly Bears') : -1); ok(cemit(e, 1).includes('Grizzly Bears'));
});

// ───────── Treasure Nabber: oponente vira artefato para mana → controlo o artefato até o fim do MEU próximo turno
const TN = 'Treasure Nabber';
const viraPorMana = (e: any, j: number, n: string) => { const o = objN(e, j, n); e.perg = null; M.ativarMana(e, j, o.id, 0, 0); e.perg = null; M.avancar(e, (x: any) => !!x.perg); resolveTudo(e); return o; };
prova(TN, 'Sol Ring do oponente virado por mana passa para mim e volta no fim do meu próximo turno', () => {
  const e = cena({ campo: [[0, TN], [1, 'Sol Ring']], mao: [A, [1, 'Ornithopter']] }); e.turno.ativo = 1; const o = viraPorMana(e, 1, 'Sol Ring'); igual(o.ctrl, 0, 'meu'); const n = e.turno.n; let antes = -1;
  for (let g = 0; g < 300 && e.turno.n < n + 2; g++) { if (e.turno.ativo === 0) antes = o.ctrl; if (!e.perg) M.avancar(e, (x: any) => !!x.perg || x.turno.n >= n + 2); if (e.turno.n >= n + 2 || !e.perg) break; M.responder(e, M.agenteBasico()(e, e.perg), (x: any) => x.turno.n >= n + 2); }
  igual(antes, 0, 'ainda meu no meu turno'); igual(o.ctrl, 1, 'voltou depois do meu turno');
});
prova(TN, 'artefato MEU ou terreno do oponente virado por mana: nada muda', () => {
  const e = cena({ campo: [[0, TN], [0, 'Sol Ring'], [1, 'Forest']], mao: [A] }); igual(viraPorMana(e, 0, 'Sol Ring').ctrl, 0); igual(viraPorMana(e, 1, 'Forest').ctrl, 1);
});

// ───────── Ajani, Strength of the Pride (0)
const AJ = 'Ajani, Strength of the Pride';
const ajani = (vida: number) => { const e = cena({ campo: [[0, AJ], [0, 'Grizzly Bears'], [0, 'Sol Ring'], [1, 'Hill Giant'], [1, 'Sol Ring'], [1, 'Propaganda'], [1, 'Forest']], mao: [A] }); e.jogs[0].vida = vida; ativa(e, AJ, 2); resolveTudo(e); return e; };
prova(AJ, '0 com 55 de vida (15 acima de 40): exila Ajani e os artefatos e criaturas do oponente; os meus, o encantamento e o terreno dele ficam', () => {
  const e = ajani(55); igual(noCampo(e, 1).sort(), ['Forest', 'Propaganda']); igual(noCampo(e, 0).sort(), ['Grizzly Bears', 'Sol Ring']); igual(naZona(e, 1, 'exilio').sort(), ['Hill Giant', 'Sol Ring']); igual(naZona(e, 0, 'exilio'), [AJ]);
});
prova(AJ, '0 com 54 de vida: nada acontece e Ajani fica com a mesma lealdade', () => {
  const e = ajani(54); igual(noCampo(e, 1).length, 4); igual(marc(objN(e, 0, AJ), 'loyalty'), 5);
});

// ───────── Fable of the Mirror-Breaker (III)
const FB = 'Fable of the Mirror-Breaker';
prova(FB, 'III: exila e volta transformada como objeto novo, sem marcador de história e com enjoo de invocação', () => {
  const e = cena({ campo: terrenos(3), mao: [[0, FB], A] }); joga(e, FB); const s = objN(e, 0, FB), ts = s.ts; (s.marc as any).lore = 2;
  for (const p of ['final', 'principal1', 'final', 'principal1']) andaAte(e, p); igual(e.turno.ativo, 0); M.avancar(e); resolveTudo(e);   // o andaAte para antes da história avançar
  const r: any = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.id === s.id || /Reflection|Fable/.test(o.n)); ok(r, 'voltou ao campo');
  ok(r.ts !== ts, 'objeto novo'); igual(marc(r, 'lore'), 0); igual(r.ctrl, 0); igual([M.poder(e, r), M.resistencia(e, r)], [2, 2]); ok(M.dadoDe(e, r).tipos.includes('Creature'), 'virou criatura');
  e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && o.id === r.id), 'enjoada: não usa o {1}, {T} neste turno');
});

// ───────── Invert Polarity
const IP = 'Invert Polarity';
const polaridade = (ganha: boolean) => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island'], [0, 'Mountain'], [1, 'Mountain']], mao: [[0, IP], A, [1, 'Lightning Bolt']] }); const a = M.aleat;
  e.turno.ativo = 1; e.perg = null; M.avancar(e);
  for (let g = 0; g < 10 && !e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt'); g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'));
  conj(e, 'Lightning Bolt'); M.responder(e, alvoJ(0)(e.perg)); if (e.perg.j !== 0) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'));
  M.aleat = () => ganha ? 0.9 : 0.1; try { conj(e, IP); if (e.perg?.tipo === 'alvo') M.responder(e, e.perg.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Lightning Bolt'));
    resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => o.jog === 1)); } finally { M.aleat = a; } return e;
};
prova(IP, 'ganho no cara ou coroa: controlo o Lightning Bolt dele e mando nele mesmo; não conta como dado rolado', () => {
  const e = polaridade(true); igual([e.jogs[0].vida, e.jogs[1].vida], [40, 37]); ok(cemit(e, 1).includes('Lightning Bolt'), 'o card vai ao cemitério do dono');
});
prova(IP, 'perco no cara ou coroa: a mágica é anulada', () => {
  const e = polaridade(false); igual([e.jogs[0].vida, e.jogs[1].vida], [40, 40]); ok(cemit(e, 1).includes('Lightning Bolt'), 'anulada');
});
