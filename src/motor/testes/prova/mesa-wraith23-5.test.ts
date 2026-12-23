// src/motor/testes/prova/mesa-wraith23-5.test.ts — WRAITHSEER nuvem 23/12: famílias de "falta" consertadas pela causa.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, cena, M, ok, igual, ativa, resolveTudo, objN, terrenos, mais1, mana, podeConjurar, conj, andaAte, naZona, noCampo, alvoJog } from './ajuda';

// ---------- família: custo "tirar N marcadores de um tipo dado de entre..." (custo.tirarMarcadores.tipoMarc, pilha/tirar-marcadores.ts) ----------
// Iron Spider: "{2}, Remove two +1/+1 counters from among artifacts you control: Draw a card."
const IS = 'Iron Spider, Stark Upgrade';
const aranha = (outro: string) => {
  const e = cena({ campo: [[0, IS], [0, 'Ornithopter'], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Forest']] });
  (objN(e, 0, IS).marc as any)['+1/+1'] = 1; (objN(e, 0, 'Ornithopter').marc as any)[outro] = 1; e.vCamada = (e.vCamada || 0) + 1;
  M.avancar(e); return { e, pode: e.perg!.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === IS && o.k === 1) };
};
prova(IS, '{2}, tirar dois +1/+1: um +1/+1 e um marcador de carga não pagam (o custo pede +1/+1)', () => { ok(!aranha('charge').pode, 'não ativa'); });
prova(IS, 'controle: com dois +1/+1 entre os artefatos, ativa e compra', () => {
  const { e, pode } = aranha('+1/+1'); ok(pode, 'ativa'); const m0 = e.jogs[0].zonas.mao.length;
  ativa(e, IS, 1); resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => o.id !== undefined || o.o !== undefined));
  igual(e.jogs[0].zonas.mao.length, m0 + 1, 'comprou'); igual(mais1(objN(e, 0, IS)) + mais1(objN(e, 0, 'Ornithopter')), 0, 'tirou os dois');
});
prova('regra 118.3', 'tirarMarcadores.tipoMarc: aceito no formato; sem ele qualquer tipo serve (Tekuthal)', () => {
  ok(M.tirarMarcsOk({ qtd: 2, tipoMarc: '+1/+1' }), 'aceita'); ok(!M.tirarMarcsOk({ qtd: 2, tipoMarc: '' }), 'vazio não');
  const e = cena({ campo: [[0, 'Ornithopter']] }); (objN(e, 0, 'Ornithopter').marc as any).charge = 2;
  ok(M.podeTirarMarcs(e, 0, { tirarMarcadores: { qtd: 2 } } as any, null), 'qualquer tipo');
  ok(!M.podeTirarMarcs(e, 0, { tirarMarcadores: { qtd: 2, tipoMarc: '+1/+1' } } as any, null), 'só +1/+1');
});

// ---------- família: "if you played a land this turn" (contagem turno/terrenosJogados, carimbada no turno; turno.ts jogar terreno) ----------
// River of Tears: "{T}: Add {U}. If you played a land this turn, add {B} instead."
// (Wastes como o terreno jogado: só {C}; o Vampiric Tutor {B} só sai se o Rio der {B})
const rio = (jogaTerreno: boolean) => {
  const e = cena({ campo: [[0, 'River of Tears']], mao: [[0, 'Wastes'], [0, 'Vampiric Tutor']] }); M.avancar(e);
  if (jogaTerreno) { const k = e.perg!.ops.findIndex((o: any) => o.a === 'terreno' && e.objs[o.id].n === 'Wastes'); M.responder(e, k, () => true); }
  if (!e.perg) M.avancar(e, () => true); if (!e.perg) M.avancar(e);
  return e;
};
prova('River of Tears', 'depois de jogar um terreno no turno, {T} dá {B} em vez de {U}: paga o Vampiric Tutor', () => {
  const e = rio(true); ok(podeConjurar(e, 'Vampiric Tutor'), 'conjura com o {B} do Rio');
});
prova('River of Tears', 'controle: sem terreno jogado no turno, {T} dá {U}', () => {
  const e = rio(false); ok(!podeConjurar(e, 'Vampiric Tutor'), 'sem {B}'); mana(e, 'River of Tears'); igual([e.jogs[0].reserva.B || 0, e.jogs[0].reserva.U || 0], [0, 1]);
});
prova('regra 305.1', 'terrenosJogados: conta os terrenos jogados por você só neste turno (carimbo de turno)', () => {
  const e = cena({ campo: [] }); const q = { conta: { de: 'turno', o: 'terrenosJogados' } } as any;
  const tem = () => M.condicao(e, { conta: { q, min: 1 } } as any, { voce: 0 });
  ok(!tem(), 'nenhum'); (e.jogs[0] as any).terrJT = { t: e.turno.n, n: 1 }; ok(tem(), 'um');
  (e.jogs[0] as any).terrJT = { t: e.turno.n - 1, n: 1 }; ok(!tem(), 'do turno passado não conta'); ok(M.contaOk(q.conta, 'cond'), 'formato aceito');
});

// ---------- família: "enters with an additional counter" no efeito que põe no campo (fx entraMarc no mover, lista por tipo; fx/entra-marc.ts) ----------
// Semester's End: "Exile any number of target creatures and/or planeswalkers you control. At the beginning of the next end step,
// return each of them to the battlefield under its owner's control. Each of them enters with an additional +1/+1 counter on it
// if it's a creature and an additional loyalty counter on it if it's a planeswalker."
const SE = "Semester's End";
const semestre = (alvos: string[]) => {
  const e = cena({ campo: [...terrenos(4, 0, 'Plains'), [0, 'Grizzly Bears'], [0, 'Ajani Goldmane']] as [number, string][], mao: [[0, SE], [0, 'Forest']] });
  objN(e, 0, 'Ajani Goldmane').marc.loyalty = 4; M.avancar(e); conj(e, SE); const usados: string[] = [];
  resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1;
    const k = p.ops.findIndex((o: any) => o.o !== undefined && alvos.includes(e.objs[o.o].n) && !usados.includes(e.objs[o.o].n));
    if (k >= 0) { usados.push(e.objs[p.ops[k].o].n); return k; } return p.ops.findIndex((o: any) => o.a === 'pronto' || (o.o === undefined && o.jog === undefined)); });
  return e;
};
prova(SE, 'exila o Urso e o Ajani; no final voltam: o Urso com +1/+1, o Ajani com um de lealdade a mais (5)', () => {
  const e = semestre(['Grizzly Bears', 'Ajani Goldmane']); ok(naZona(e, 0, 'exilio').includes('Grizzly Bears'), 'exilado');
  andaAte(e, 'final'); resolveTudo(e); andaAte(e, 'limpeza');
  ok(noCampo(e, 0).includes('Grizzly Bears') && noCampo(e, 0).includes('Ajani Goldmane'), 'voltaram');
  igual(mais1(objN(e, 0, 'Grizzly Bears')), 1, 'Urso +1/+1'); igual(objN(e, 0, 'Ajani Goldmane').marc.loyalty, 5, 'lealdade inicial 4 + 1');
  igual((objN(e, 0, 'Grizzly Bears').marc as any).loyalty || 0, 0, 'criatura não ganha lealdade'); igual(mais1(objN(e, 0, 'Ajani Goldmane')), 0, 'planeswalker não ganha +1/+1');
});
prova('regra 614.1c', 'entraMarc: objeto ou lista; cada item com f soma só no que bate', () => {
  ok(M.entraMarcOk({ marcadores: { '+1/+1': 1 } }), 'objeto'); ok(M.entraMarcOk([{ marcadores: { '+1/+1': 1 }, f: { tipo: ['Creature'] } }]), 'lista');
  ok(!M.entraMarcOk([]), 'lista vazia não'); ok(!M.entraMarcOk({ marcadores: { '+1/+1': 0 } }), 'zero não');
  const e = cena({ campo: [[0, 'Grizzly Bears']] }); const id = objN(e, 0, 'Grizzly Bears').id;
  igual(M.marcEntrando(e, [{ marcadores: { '+1/+1': 1 }, f: { tipo: ['Creature'] } }, { marcadores: { loyalty: 1 }, f: { tipo: ['Planeswalker'] } }], id, { voce: 0 }), { marc: { '+1/+1': 1 } });
});
prova(SE, 'controle: o Ajani que não foi alvo fica com a lealdade que tinha (4)', () => {
  const e = semestre(['Grizzly Bears']); andaAte(e, 'final'); resolveTudo(e); andaAte(e, 'limpeza');
  igual(mais1(objN(e, 0, 'Grizzly Bears')), 1, 'Urso +1/+1'); igual(objN(e, 0, 'Ajani Goldmane').marc.loyalty, 4, 'Ajani igual');
});

