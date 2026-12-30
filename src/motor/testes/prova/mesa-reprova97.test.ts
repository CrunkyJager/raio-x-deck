// src/motor/testes/prova/mesa-reprova97.test.ts — EXARCH nuvem 30/12: terceira prova (ângulos que os casos do conserto não cobriam).
// Esperado: Oracle (Scryfall, cards-db.js), nunca o JSON do banco. Cartas: The Masamune, Lux Artillery, Boommobile.
import fs from 'node:fs';
import { prova, reprovada, cena as cenaBase, M, ok, igual, respE, resolveTudo, noCampo, terrenos, conj, objN, ativa, naZona, mais1 } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const vida = (e: any, j: number) => e.jogs[j].vida;
const conjura = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e); };
const destroi = (e: any, o: any) => M.executar(e, { op: 'destruir', em: 'este' }, { voce: 0, este: o.id, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));

// ── The Masamune: "Equipped creature has «If a creature dying causes a triggered ability of this creature or an emblem you own to trigger,
// that ability triggers an additional time.»" — a habilidade é da criatura equipada (vale enquanto ela a tem; duas instâncias somam, 603.2d).
const MS = 'The Masamune';
const SEPH = JSON.parse(fs.readFileSync('banco/cartas/sephiroth-fabled-soldier.json', 'utf8'));
const EMB = SEPH.gat.find((g: any) => g.ev === 'morre').fx.find((f: any) => f.op === 'efeitoTemporario');
const emblema = (e: any, j: number) => M.executar(e, { ...EMB, se: undefined }, { voce: j, este: -1, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
const prende = (e: any, eq: string, alvo: string) => { const q = objN(e, 0, eq), c = objN(e, 0, alvo); q.anexo = { id: c.id, ts: c.ts }; };
prova(MS, 'duas Masamunes na mesma criatura: a criatura tem duas instâncias → o emblema dispara 1 + 2 = 3 vezes (Sephiroth: oponente −3, eu +3)', () => {
  const e = cena({ campo: [[0, MS], [0, MS], [0, 'Grizzly Bears'], [0, 'Hill Giant']] }); prende(e, MS, 'Grizzly Bears');
  const m2 = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === MS)[1]; const b = objN(e, 0, 'Grizzly Bears'); m2.anexo = { id: b.id, ts: b.ts };
  emblema(e, 0); const v0 = vida(e, 0), v1 = vida(e, 1); destroi(e, objN(e, 0, 'Hill Giant')); M.avancar(e); resolveTudo(e);
  igual([vida(e, 0), vida(e, 1)], [v0 + 3, v1 - 3], 'três vezes');
});
reprovada(MS, 'a própria equipada morre: ainda dobra o emblema (a habilidade vale na hora em que ela morre, 603.10a)', 'a condição se objBate equipada é lida depois da morte (o equipamento já se soltou): o emblema dispara uma vez só (41/39 em vez de 42/38); falta olhar para trás (LKI) no dobraGatilho de emblemas', () => {
  const e = cena({ campo: [[0, MS], [0, 'Grizzly Bears']] }); prende(e, MS, 'Grizzly Bears'); emblema(e, 0);
  const v0 = vida(e, 0), v1 = vida(e, 1); destroi(e, objN(e, 0, 'Grizzly Bears')); M.avancar(e); resolveTudo(e);
  igual([vida(e, 0), vida(e, 1)], [v0 + 2, v1 - 2], 'duas vezes');
});
prova(MS, '3 jogadores: criatura de um oponente morre e meu emblema dobra (duas vezes)', () => {
  const e = cena({ jogs: 3, campo: [[0, MS], [0, 'Grizzly Bears'], [2, 'Hill Giant']] }); prende(e, MS, 'Grizzly Bears'); emblema(e, 0);
  const v = [vida(e, 0), vida(e, 1), vida(e, 2)]; destroi(e, objN(e, 2, 'Hill Giant')); M.avancar(e); resolveTudo(e);
  igual([vida(e, 0) - v[0], (vida(e, 1) - v[1]) + (vida(e, 2) - v[2])], [2, -2], 'eu +2; os oponentes perdem 2 no total (duas vezes)');
});

// ── Lux Artillery: sunburst dado à mágica de criatura artefato (702.44: um marcador +1/+1 por COR de mana gasta)
const LX = 'Lux Artillery', JG = 'Solemn Simulacrum';
prova(LX, 'quatro cores gastas (Solemn Simulacrum {4} com Plains, Island, Swamp, Forest) = quatro +1/+1; com Sol Ring (incolor) + Plains + Island = duas', () => {
  const e = cena({ campo: [[0, LX], [0, 'Plains'], [0, 'Island'], [0, 'Swamp'], [0, 'Forest']], mao: [[0, JG]] }); conjura(e, JG);
  igual(mais1(objN(e, 0, JG)), 4, 'quatro cores');
  const s = cena({ campo: [[0, LX], [0, 'Sol Ring'], [0, 'Plains'], [0, 'Island']], mao: [[0, JG]] }); conjura(s, JG);
  igual(mais1(objN(s, 0, JG)), 2, 'o incolor do Sol Ring não conta');
});
prova(LX, '"Whenever YOU cast": a mágica de criatura artefato do oponente não ganha sunburst', () => {
  const e = cena({ campo: [[0, LX], [1, 'Plains'], [1, 'Island']], mao: [[1, 'Steel Overseer']] }); e.turno.ativo = 1; e.perg = null;
  conjura(e, 'Steel Overseer'); igual(mais1(objN(e, 1, 'Steel Overseer')), 0, 'sem marcador');
});
prova(LX, 'artefato que NÃO é criatura (Sol Ring) não ganha sunburst nem marcador', () => {
  const e = cena({ campo: [[0, LX], [0, 'Plains']], mao: [[0, 'Sol Ring']] }); conjura(e, 'Sol Ring'); igual(mais1(objN(e, 0, 'Sol Ring')), 0);
});
prova(LX, 'mana toda de uma só cor repetida em três terrenos (Solemn Simulacrum com 4 Plains) = um +1/+1 só', () => {
  const e = cena({ campo: [[0, LX], ...terrenos(4, 0, 'Plains')], mao: [[0, JG]] }); conjura(e, JG); igual(mais1(objN(e, 0, JG)), 1);
});

// ── Boommobile: "When this Vehicle enters, add four mana of any one color. Spend this mana only to activate abilities."
// "Exhaust — {X}{2}{R}: deals X damage to any target. Put a +1/+1 counter on this Vehicle. (Activate each exhaust ability only once.)"
const entra = (e: any, escolhe: (p: any) => number = (p: any) => p.ops.findIndex((o: any) => o.v === 'R')) => {
  conj(e, 'Boommobile'); resolveTudo(e, (p: any) => p.tipo === 'escolha' ? escolhe(p) : sim(p));
};
reprovada('Boommobile', '"add four mana of any one color": a cor é escolhida UMA vez para as quatro manas', 'o banco tem combinar:true ("qualquer combinação") mas o Oracle atual diz "any one color": o motor pergunta a cor quatro vezes, uma por mana, e dá para sair R, G, U, B; falta tirar o combinar do JSON', () => {
  const e = cena({ campo: terrenos(4, 0, 'Mountain'), mao: [[0, 'Boommobile']] }); let perguntas = 0;
  entra(e, (p: any) => { perguntas++; return p.ops.findIndex((o: any) => o.v === 'R'); });
  igual(perguntas, 1, 'uma só pergunta de cor');
});
prova('Boommobile', 'Exhaust: depois de usada uma vez, não é mais oferecida no mesmo turno; X=0 também gasta o exhaust, dá 0 de dano e põe o +1/+1', () => {
  const e = cena({ campo: terrenos(5, 0, 'Mountain'), mao: [[0, 'Boommobile']] }); entra(e); const b = objN(e, 0, 'Boommobile'); M.avancar(e);
  const v = vida(e, 1); ativa(e, 'Boommobile', 0);
  resolveTudo(e, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 0) : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : sim(p));
  igual([vida(e, 1), mais1(b)], [v, 1], 'X=0: sem dano, com o marcador');
  M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Boommobile'), 'a exhaust não volta no mesmo turno');
});
prova('Boommobile', 'alvo é criatura de um oponente (3 jogadores): X=1 mata o Llanowar Elves 1/1', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(4, 0, 'Mountain'), [2, 'Llanowar Elves']], mao: [[0, 'Boommobile']] }); entra(e); M.avancar(e);
  ativa(e, 'Boommobile', 0);
  resolveTudo(e, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 1) : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Llanowar Elves') : sim(p));
  ok(naZona(e, 2, 'cemiterio').includes('Llanowar Elves'), 'o Elfo morreu com 1 de dano');
});
void noCampo; void conj;

// ── Transmute Artifact: "Sacrifice an artifact. If you do, search your library…" / VM igual / mana sobrando
const TA = 'Transmute Artifact';
const buscaA = (e: any, acha: string) => (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === acha) : p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'pagar') : -1;
prova(TA, 'sem artefato para sacrificar: não busca nada (o Mind Stone fica no grimório)', () => {
  const e = cena({ campo: terrenos(2, 0, 'Island'), mao: [[0, TA]] }); e.por(0, 'Mind Stone', { zona: 'grimorio' }); e.perg = null; M.avancar(e);
  conj(e, TA); resolveTudo(e, buscaA(e, 'Mind Stone'));
  ok(!noCampo(e, 0).includes('Mind Stone') && !naZona(e, 0, 'cemiterio').includes('Mind Stone'), 'nada foi buscado'); ok(naZona(e, 0, 'grimorio').includes('Mind Stone'), 'continua no grimório');
});
prova(TA, 'VM igual (Mind Stone 2 sacrificado → Mind Stone 2 achado): entra sem pagar, as Ilhas ficam soltas', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Island'), [0, 'Mind Stone']], mao: [[0, TA]] }); e.por(0, 'Mind Stone', { zona: 'grimorio' }); e.perg = null; M.avancar(e);
  conj(e, TA); let ofereceu = false; resolveTudo(e, (p: any) => { if (p.tipo === 'aMenosQuePagar') ofereceu = true; return buscaA(e, 'Mind Stone')(p); });
  igual(ofereceu, false, 'sem oferta'); igual(noCampo(e, 0).filter((n: string) => n === 'Mind Stone').length, 1, 'o novo no lugar do sacrificado');
});
prova(TA, 'paga só a diferença: Sol Ring 1 → Mind Stone 2 custa {1}, sobra uma Ilha solta', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Island'), [0, 'Sol Ring']], mao: [[0, TA]] }); e.por(0, 'Mind Stone', { zona: 'grimorio' }); e.perg = null; M.avancar(e);
  conj(e, TA); resolveTudo(e, buscaA(e, 'Mind Stone'));
  ok(noCampo(e, 0).includes('Mind Stone'), 'entrou'); igual(e.campo.filter((i: number) => e.objs[i].n === 'Island' && !e.objs[i].virada).length, 1, 'gastou 1 só');
});
