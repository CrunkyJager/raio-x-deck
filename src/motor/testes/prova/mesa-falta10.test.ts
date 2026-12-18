// src/motor/testes/prova/mesa-falta10.test.ts — 18/12: mana a mais do terreno com o nome da exilada (Extraplanar Lens), planeswalker
// equipado que não pode ser atacado (The Aetherspark) e gatilho de mágica incolor em dobro (Echoes of Eternity). O esperado vem do Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, conj, resolveTudo, terrenos, objN, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const EL = 'Extraplanar Lens', AS = 'The Aetherspark', EE = 'Echoes of Eternity';
const URSO = 'Grizzly Bears', HG = 'Hill Giant', KZ = 'Kozilek, Butcher of Truth', ZH = 'Zhulodok, Void Gorger';

/** Lens já no campo com uma Forest exilada por ela (ou por outra fonte, com ts trocado) */
const lente = (ligada = true, outros: any[] = []) => {
  const e = cena({ campo: [[0, EL], ...terrenos(2, 0, 'Forest'), [0, 'Mountain'], ...outros] }), F = objN(e, 0, EL);
  const x = e.por(0, 'Forest', { zona: 'exilio' }); x.exPor = { id: F.id, ts: ligada ? F.ts : F.ts - 1000 };
  M.avancar(e); return e;
};
const vira = (e: any, n: string) => { const o = objN(e, 0, n); M.ativarMana(e, 0, o.id, M.atvDe(e, o).findIndex((a: any) => a.deMana)); };
const reserva = (e: any, j = 0) => Object.fromEntries(Object.entries(e.jogs[j].reserva).filter(([, n]) => typeof n === 'number' && n > 0));
prova(EL, 'ao entrar exila o terreno escolhido e o outro de mesmo nome passa a dar uma mana a mais', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), ...terrenos(2, 0, 'Mountain')], mao: [[0, EL]] }); M.avancar(e);
  conj(e, EL); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => e.objs[o.o]?.n === 'Mountain') : p.ops.findIndex((o: any) => o.a === 'sim' || o.v === true));
  igual(naZona(e, 0, 'exilio'), ['Mountain']); const m = objN(e, 0, 'Mountain');
  igual(M.pacotesDe(e, m, M.atvDe(e, m).find((a: any) => a.deMana)).map((p: any) => p.R), [2]);
});
prova(EL, 'só o terreno com o nome da exilada ganha a mana, e do tipo que ele produziu', () => {
  const e = lente(); vira(e, 'Forest'); igual(reserva(e), { G: 2 });
  vira(e, 'Mountain'); igual([e.jogs[0].reserva.G, e.jogs[0].reserva.R], [2, 1]);
});
prova(EL, 'sem carta exilada por ela não soma nada; a Snow-Covered Forest tem outro nome', () => {
  const e = lente(false); vira(e, 'Forest'); igual(reserva(e), { G: 1 });
  const s = lente(true, [[0, 'Snow-Covered Forest']]); vira(s, 'Snow-Covered Forest'); igual(s.jogs[0].reserva.G, 1);
});
prova(EL, 'a Forest do oponente também dá uma a mais, para ele', () => {
  const e = lente(true, [[1, 'Forest']]), o = objN(e, 1, 'Forest');
  igual(M.pacotesDe(e, o, M.atvDe(e, o).find((a: any) => a.deMana)).map((p: any) => p.G), [2]);
});

/** The Aetherspark (lealdade 4) com um Grizzly Bears; presa: equipado nele. vez: de quem é o turno */
const faisca = (presa: boolean, vez = 0) => {
  const e = cena({ campo: [[0, AS], [0, URSO], [1, HG]] }), a = objN(e, 0, AS), u = objN(e, 0, URSO); e.turno.ativo = vez;
  a.marc.loyalty = 4; if (presa) a.anexo = { id: u.id, ts: u.ts }; return { e, a, u };
};
const combate = (e: any, quem: string) => andaAte(e, 'principal2', (p: any) =>
  p.ops.findIndex((o: any) => (o.a === 'atacar' && e.objs[o.id].n === quem && o.jog !== undefined) || o.a === 'bloquear'));
prova(AS, 'presa a uma criatura não pode ser atacada; solta, pode', () => {
  const alvo = (presa: boolean) => { const { e, a } = faisca(presa, 1); return M.alvosAtaque(e, 1).some((t: any) => t.o === a.id); };
  igual([alvo(true), alvo(false)], [false, true]);
});
prova(AS, 'no seu turno, o dano de combate da equipada vira marcadores de lealdade', () => {
  const s = faisca(true); s.e.objs[objN(s.e, 1, HG).id].virada = true; combate(s.e, URSO); igual([s.a.marc.loyalty, s.e.jogs[1].vida], [6, 38]);
  const n = faisca(false); n.e.objs[objN(n.e, 1, HG).id].virada = true; combate(n.e, URSO); igual([n.a.marc.loyalty, n.e.jogs[1].vida], [4, 38], 'solta');
});
prova(AS, 'no turno do oponente a equipada bloqueia e causa dano, mas não ganha lealdade', () => {
  const { e, a, u } = faisca(true, 1); combate(e, HG);
  igual([e.jogs[0].vida, u.zona, a.marc.loyalty], [40, 'cemiterio', 4], 'bloqueou e morreu');
});

const conjuraKZ = (extra: any[]) => {
  const e = cena({ campo: [...terrenos(10, 0, 'Wastes'), ...extra], mao: [[0, KZ]] }); M.avancar(e); const antes = e.jogs[0].zonas.mao.length;
  conj(e, KZ); return { e, antes };
};
const comprou = (extra: any[]) => { const { e, antes } = conjuraKZ(extra); resolveTudo(e); return e.jogs[0].zonas.mao.length - antes + 1; };
prova(EE, 'o "quando você conjura" de uma mágica incolor dispara duas vezes; a do oponente não dobra a sua', () => {
  igual([comprou([]), comprou([[0, EE]]), comprou([[1, EE]])], [4, 8, 4]);
});
prova(EE, 'a cascata da mágica incolor também dispara em dobro', () => {
  const n = (extra: any[]) => { const { e } = conjuraKZ([[0, ZH], ...extra]); return e.pend.filter((p: any) => p.k === 'cascata').length + e.pilha.filter((id: number) => e.objs[id]?.hab?.k === 'cascata').length; };
  igual([n([]), n([[0, EE]])], [2, 4]);
});
prova(EE, 'mágica colorida não dobra: a tempestade da Grapeshot dispara uma vez só', () => {
  const e = cena({ campo: [...terrenos(3), [0, EE]], mao: [[0, 'Grapeshot']] }); M.avancar(e);
  e.conjTodas = { t: e.turno.n, n: 1 }; conj(e, 'Grapeshot');
  resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => o.jog === 1)); igual(e.jogs[1].vida, 38, 'original + 1 cópia');
});
