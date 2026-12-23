// src/motor/testes/prova/mesa-wraith23-7.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, ativa, ate, atacaCom, fecha } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const comX = (x: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.x === x || o.v === x) : -1;
const GB = 'Grizzly Bears';
void ativa;

// ── família "dano excedente causado assim" (120.10): o dano devolve o EXCEDENTE em resultado (excedente: resultado) ──
const HP = 'Hell to Pay';
const tesouros = (e: any) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === 0 && o.n === 'Treasure');
prova(HP, 'X=5 no Urso 2/2: morre e cria 3 Tesouros virados (5 − 2 de letal)', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Mountain'), [1, GB]], mao: [[0, HP]] });
  conjura(e, HP, ou(comX(5), alvoN(e, GB, 1)));
  ok(naZona(e, 1, 'cemiterio').includes(GB), 'o Urso morreu'); const t = tesouros(e); igual(t.length, 3, 'três Tesouros'); ok(t.every((o: any) => o.virada), 'virados');
});
prova(HP, 'controle: X=2 mata o Urso sem excedente (nenhum Tesouro); X=1 deixa 1 de dano', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Mountain'), [1, GB]], mao: [[0, HP]] });
  conjura(e, HP, ou(comX(2), alvoN(e, GB, 1))); ok(naZona(e, 1, 'cemiterio').includes(GB)); igual(tesouros(e).length, 0);
  const n = cena({ campo: [...terrenos(4, 0, 'Mountain'), [1, GB]], mao: [[0, HP]] });
  conjura(n, HP, ou(comX(1), alvoN(n, GB, 1))); igual(objN(n, 1, GB).dano, 1); igual(tesouros(n).length, 0);
});
prova('regra: excedente com dano já marcado (120.10)', 'Urso 2/2 com 1 de dano: X=3 dá 2 de excedente (letal é só 1)', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Mountain'), [1, GB]], mao: [[0, HP]] }); objN(e, 1, GB).dano = 1;
  conjura(e, HP, ou(comX(3), alvoN(e, GB, 1))); igual(tesouros(e).length, 2);
});

// ── família filtro "toughness greater than its power" (resistAcimaPoder) ──
const FG = 'Fecund Greenshell';
const greenshell = (entra: string, topo: string) => {
  const e = cena({ campo: [[0, FG], ...terrenos(4, 0, 'Forest')], mao: [[0, entra]] }); const t = e.por(0, topo, { zona: 'grimorio' });
  conjura(e, entra, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1); return { e, t };
};
prova(FG, 'outra criatura minha com resistência maior que o poder entra (Sylvan Caryatid 0/3): olha o topo; terreno entra virado', () => {
  const { e, t } = greenshell('Sylvan Caryatid', 'Forest'); igual(e.objs[t.id].zona, 'campo', 'a Floresta do topo entrou'); ok(e.objs[t.id].virada, 'virada');
});
prova(FG, 'Sylvan Caryatid entra com o Urso no topo: o Urso vai para a mão (não terreno)', () => {
  const { e, t } = greenshell('Sylvan Caryatid', GB); igual(e.objs[t.id].zona, 'mao');
});
prova('regra: resistAcimaPoder', 'controle: Urso 2/2 (resistência igual ao poder) não dispara; a Floresta fica no grimório', () => {
  const { e, t } = greenshell(GB, 'Forest'); igual(e.objs[t.id].zona, 'grimorio'); ok(noCampo(e, 0).includes(GB));
});

// ── família multiplicaMana com filtro f (614.1a): só a permanente virada que bate em f multiplica ──
const VS = 'Virtue of Strength';
const viraMana = (e: any, n: string) => { const o = objN(e, 0, n); M.ativarMana(e, 0, o.id, 0); return e.jogs[0].reserva; };
prova('Virtue of Strength // Garenbrig Growth', 'terreno básico virado para mana produz o triplo (Floresta: GGG; Wastes, básico incolor: CCC)', () => {
  const e = cena({ campo: [[0, VS], [0, 'Forest'], [0, 'Wastes']], mao: [[0, GB]] }); igual(viraMana(e, 'Forest').G, 3); igual(viraMana(e, 'Wastes').C, 3);
});
prova('Virtue of Strength // Garenbrig Growth', 'controle: terreno não básico (Rogue’s Passage: {C}) e Sol Ring não triplicam', () => {
  const e = cena({ campo: [[0, VS], [0, "Rogue's Passage"], [0, 'Sol Ring']], mao: [[0, GB]] }); const r = viraMana(e, "Rogue's Passage");
  igual(Object.values(r).reduce((t: number, v: any) => t + v, 0), 1, 'torre: 1');
  igual(viraMana(e, 'Sol Ring').C, 3, 'Sol Ring: 2 (+ o 1 da Passage)');
});
prova('regra: multiplicaMana sem f (Nyxbloom Ancient)', 'continua multiplicando qualquer permanente virada (Sol Ring: 6)', () => {
  const e = cena({ campo: [[0, 'Nyxbloom Ancient'], [0, 'Sol Ring']], mao: [[0, GB]] }); igual(viraMana(e, 'Sol Ring').C, 6);
});

// ── família filtro "has an activated ability with {T} in its cost" (comAtvVirar) ──
const MW = "Magewright's Stone";
const pedra = () => { const e = cena({ campo: [[0, MW], [0, 'Wastes'], [0, 'Prodigal Pyromancer', { virada: true }], [0, GB, { virada: true }], [0, 'Llanowar Elves', { virada: true }]] });
  const vistos: string[] = []; M.avancar(e); ativa(e, MW);
  resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; vistos.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return alvoN(e, 'Prodigal Pyromancer')(p); });
  return { e, vistos }; };
prova(MW, '{1},{T}: desvira criatura alvo que tem habilidade ativada com {T} no custo (Prodigal Pyromancer)', () => {
  const { e } = pedra(); ok(!objN(e, 0, 'Prodigal Pyromancer').virada, 'desvirado'); ok(objN(e, 0, MW).virada, 'a pedra virou');
});
prova('regra: comAtvVirar', 'o Urso (sem {T}) não pode ser alvo; o Llanowar Elves ({T}: G, habilidade de mana) pode', () => {
  const { vistos } = pedra(); ok(!vistos.includes(GB), 'Urso fora: ' + vistos); ok(vistos.includes('Llanowar Elves'), 'Elfo dentro: ' + vistos);
});

// ── família restrição de alvo que só vale sem o custo alternativo (seNao; cleave 702.148: os [colchetes]) ──
const WA = 'Wash Away', MD = 'Storm Crow';
const corvo = (de?: string) => {
  const e = cena({ campo: terrenos(1, 0, 'Island'), mao: [[0, WA]] });
  e.por(1, MD, { zona: 'mao' }); for (let i = 0; i < 2; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === MD) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'o oponente conjurou'); if (de) e.objs[e.pilha[e.pilha.length - 1]].pil.de = de; if (!e.perg) M.avancar(e); return e;
};
const temWA = (e: any) => e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === WA);
prova(WA, 'pelo {U}: anula mágica que NÃO foi conjurada da mão do dono (Storm Crow conjurado do exílio vai ao cemitério)', () => {
  const e = corvo('exilio'); ok(temWA(e), 'pode conjurar'); conjura(e, WA, alvoN(e, MD));
  ok(!noCampo(e, 1).includes(MD), 'não entrou'); ok(naZona(e, 1, 'cemiterio').includes(MD), 'anulado');
});
prova('regra: seNao (alvo restrito sem o custo alternativo)', 'controle: o Corvo conjurado da mão não é alvo pelo {U} (Wash Away nem aparece com 1 Ilha)', () => {
  const e = corvo(); ok(!temWA(e), 'sem alvo legal');
});

// ── família "equal to the difference" com o poder BASE (contagem poderBase de cada + menos) ──
const SO = 'Sovereign Okinec Ahau';
const ahau = (extra: any[]) => {
  const e = cena({ campo: [[0, SO], [0, GB, { obj: { marc: { '+1/+1': 2 } } }], [0, 'Hill Giant'], ...extra] }); const s = objN(e, 0, SO); s.doente = false;
  ate(e, 'atacar'); atacaCom(e, s); fecha(e, 'atacar'); resolveTudo(e); return e;
};
const marcas = (e: any, n: string) => (objN(e, 0, n).marc as any)['+1/+1'] || 0;
prova(SO, 'ataca: o Urso 4/4 (base 2, dois marcadores) ganha mais 2 marcadores (a diferença); o Hill Giant 3/3 e o Ahau 3/4 nada', () => {
  const e = ahau([]); igual([marcas(e, GB), marcas(e, 'Hill Giant'), marcas(e, SO)], [4, 0, 0]);
});
prova('regra: poderBase com menos', 'com Spear of Heliod (+1/+1): cada uma ganha 1 a mais (Urso 2+1=3, Giant 1, Ahau 1)', () => {
  const e = ahau([[0, 'Spear of Heliod']]); igual([marcas(e, GB), marcas(e, 'Hill Giant'), marcas(e, SO)], [5, 1, 1]);
});
