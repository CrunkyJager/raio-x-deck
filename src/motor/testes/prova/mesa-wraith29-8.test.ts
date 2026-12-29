// src/motor/testes/prova/mesa-wraith29-8.test.ts — WRAITHSEER nuvem 29/12: faltas consertadas pela CAUSA.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import fs from 'node:fs';
import { test } from 'vitest';
import { prova, cena as cenaBase, M, ok, igual, resolveTudo, terrenos, naZona, noCampo, objN, ativa, opsDe, ate, atacaCom, fecha, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const BANCO = 'banco/cartas/';
const carta = (f: string) => JSON.parse(fs.readFileSync(BANCO + f + '.json', 'utf8'));
const podeAtv = (e: any, n: string, k: number) => opsDe(e, 'ativar').some((o: any) => e.objs[o.id].n === n && (o as any).k === k);

// ── família "artesanato com N ou mais" (702.167): custo exilarDe.min, as exiladas ligadas à face que volta ──
const AW = 'Altar of the Wretched', WB = 'Wretched Bonemass', SA = 'Serra Angel', WK = 'White Knight', HG = 'Hill Giant';
// faz o artesanato escolhendo as exiladas por nome (na ordem) e para depois delas
const artesanato = (e: any, n: string, k: number, quer: string[]) => {
  const fila = [...quer]; ativa(e, n, k);
  resolveTudo(e, (p: any) => {
    if (p.tipo !== 'custo') return -1;
    const i = p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === fila[0]);
    if (i >= 0) { fila.shift(); return i; }
    return p.ops.findIndex((o: any) => o.a === 'parar');
  });
};
const face = (e: any, n: string) => e.objs[e.campo.find((id: number) => M.dadoDe(e, e.objs[id]).n === n)];
prova('Altar of the Wretched', 'Craft with one or more creatures {2}{B}{B}: P/R = poder total das exiladas; tem as habilidades de combate delas (voar, vigilância, primeiro ataque, proteção)', () => {
  const e = cena({ campo: [[0, AW], ...terrenos(4, 0, 'Swamp'), [0, HG]] }); e.por(0, SA, { zona: 'cemiterio' }); e.por(0, WK, { zona: 'cemiterio' }); M.avancar(e);
  artesanato(e, AW, 0, [SA, WK, HG]);
  const o = face(e, WB); ok(o, 'voltou como ' + WB);
  igual(naZona(e, 0, 'exilio').sort(), [HG, SA, WK].sort(), 'as três exiladas');
  igual([M.poder(e, o), M.resistencia(e, o)], [4 + 2 + 3, 4 + 2 + 3], 'soma dos poderes');
  ok(M.temKw(e, o, 'voar') && M.temKw(e, o, 'vigilancia') && M.temKw(e, o, 'primeiroAtaque'), 'voar e vigilância do anjo, primeiro ataque do cavaleiro');
  ok(M.kwDe(e, o).some((x: any) => x.k === 'protecao' && x.de === 'B'), 'proteção contra preto (a qualidade da exilada)');
  ok(!M.temKw(e, o, 'atropelar'), 'nenhuma exilada tem atropelar');
});
prova('Altar of the Wretched', 'controle: com uma só criatura exilada (o mínimo), P/R = o poder dela, sem palavras-chave', () => {
  const e = cena({ campo: [[0, AW], ...terrenos(4, 0, 'Swamp'), [0, HG]] }); M.avancar(e);
  artesanato(e, AW, 0, [HG]); const o = face(e, WB);
  igual([M.poder(e, o), M.resistencia(e, o), M.kwDe(e, o).length], [3, 3, 0]);
});
prova('Altar of the Wretched', 'sem criatura no campo nem no cemitério não dá para fazer artesanato', () => {
  const e = cena({ campo: [[0, AW], ...terrenos(4, 0, 'Swamp')] }); M.avancar(e); ok(!podeAtv(e, AW, 0));
});
const SS = 'Sunbird Standard', SE = 'Sunbird Effigy';
prova('Sunbird Standard', 'Craft with one or more {5}: Sunbird Effigy voa, vigilância, pressa; P/R = cores entre as exiladas; {T}: uma mana de cada cor delas', () => {
  const e = cena({ campo: [[0, SS], ...terrenos(5, 0, 'Wastes'), [0, 'Llanowar Elves']] }); e.por(0, SA, { zona: 'cemiterio' }); e.por(0, 'Storm Crow', { zona: 'cemiterio' }); M.avancar(e);
  artesanato(e, SS, 0, [SA, 'Storm Crow', 'Llanowar Elves']);
  const o = face(e, SE); ok(o, 'voltou como ' + SE);
  igual([M.poder(e, o), M.resistencia(e, o)], [3, 3], 'branco, azul e verde');
  ok(M.temKw(e, o, 'voar') && M.temKw(e, o, 'vigilancia') && M.temKw(e, o, 'pressa'));
  igual([...M.coresDeProd(e, o, M.atvDe(e, o).find((a: any) => a.deMana).fx[0].prod)].sort(), ['G', 'U', 'W']);
});
const EJ = 'The Enigma Jewel';
prova('The Enigma Jewel', 'Craft with four or more nonlands with activated abilities {8}{U}: com três não dá; terreno não serve', () => {
  const base = [[0, EJ], ...terrenos(9, 0, 'Island'), [0, 'Sol Ring'], [0, 'Mind Stone'], [0, 'Llanowar Elves']];
  const e = cena({ campo: base }); objN(e, 0, EJ).virada = false; M.avancar(e); ok(!podeAtv(e, EJ, 1), 'três não-terrenos com habilidade ativada (as Islands não contam)');
  const e2 = cena({ campo: [...base, [0, 'Birds of Paradise']] }); objN(e2, 0, EJ).virada = false; e2.por(0, HG, { zona: 'cemiterio' }); M.avancar(e2); ok(podeAtv(e2, EJ, 1), 'com a quarta');
  artesanato(e2, EJ, 0, ['Sol Ring', 'Mind Stone', 'Llanowar Elves', 'Birds of Paradise']);
  ok(face(e2, 'Locus of Enlightenment'), 'volta transformada'); igual(naZona(e2, 0, 'exilio').length, 4); ok(naZona(e2, 0, 'cemiterio').includes(HG), 'sem habilidade ativada: não serve');
});
const MG = "Master's Guide-Mural", MM = "Master's Manufactory";
prova("Master's Guide-Mural", 'Craft with artifact {4}{W}{W}{U}: exila este e outro artefato seu (do campo ou do cemitério) e volta transformado; Manufactory só ativa se um artefato entrou sob seu controle neste turno', () => {
  const e = cena({ campo: [[0, MG], ...terrenos(4, 0, 'Plains'), [0, 'Island'], [0, 'Island'], [0, 'Sol Ring']] }); M.avancar(e);
  e.turno.entraram = null; artesanato(e, MG, 0, ['Sol Ring']);
  const o = face(e, MM); ok(o, 'voltou como ' + MM); ok(!noCampo(e, 0).includes('Sol Ring'));
  e.perg = null; M.avancar(e); ok(podeAtv(e, MG, 0) || opsDe(e, 'ativar').some((x: any) => x.id === o.id), 'a face voltou neste turno: pode ativar');
});
prova("Master's Guide-Mural", 'controle: sem outro artefato não dá para fazer artesanato', () => {
  const e = cena({ campo: [[0, MG], ...terrenos(4, 0, 'Plains'), [0, 'Island'], [0, 'Island']] }); M.avancar(e); ok(!podeAtv(e, MG, 0));
});
test('regra: artesanato (702.167) — exilarDe.min aceita, qtd junto não; as exiladas ficam ligadas à face nova', () => {
  ok(M.custoSuportado({ exilarEste: true, exilarDe: { zona: 'cemiterio', comCampo: true, min: 1 } } as any));
  ok(!M.custoSuportado({ exilarDe: { zona: 'cemiterio', min: 2, qtd: 2 } } as any), 'min com qtd não');
  ok(!M.custoSuportado({ exilarDe: { zona: 'cemiterio', min: 0 } } as any), 'min 0 não');
  for (const f of ['altar-of-the-wretched', 'sunbird-standard', 'masters-guide-mural']) ok(!carta(f).falta, f + ' sem falta');
  const e = cena({ campo: [[0, AW], ...terrenos(4, 0, 'Swamp'), [0, HG]] }); M.avancar(e); artesanato(e, AW, 0, [HG]);
  const o = face(e, WB), x = e.objs[e.jogs[0].zonas.exilio.find((id: number) => e.objs[id].n === HG)];
  igual([x.exPor.id, x.exPor.ts], [o.id, o.ts], 'exPor = o objeto novo (702.167c)');
});

// ── família "nome de carta exilada por esta" (filtro nomeDeExilada no naoPodeConjurar) + escolher uma das em combate ──
const GS = 'Godsend', URSO = 'Grizzly Bears';
const godsend = (exila: boolean) => {
  const e = cena({ campo: [[0, GS], [0, URSO], [1, HG]], mao: [[1, HG]] }); const g = objN(e, 0, GS), u = objN(e, 0, URSO);
  g.anexo = { id: u.id, ts: u.ts }; e.vCamada = (e.vCamada || 0) + 1; const h = objN(e, 1, HG);
  ate(e, 'atacar'); atacaCom(e, u); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear' && o.id === h.id) : p.tipo === 'escolha' ? p.ops.findIndex((o: any) => exila ? o.id !== undefined : o.a === 'nenhum') : -1);
  return { e, u };
};
prova('Godsend', 'equipada (+3/+3) bloqueada: pode exilar a bloqueadora; oponentes não conjuram mágica com o nome dela', () => {
  const { e, u } = godsend(true);
  igual(M.poder(e, u), 5, '+3/+3'); igual(naZona(e, 1, 'exilio'), [HG], 'a bloqueadora foi exilada');
  ok(M.naoConjura(e, 1, e.objs[e.jogs[1].zonas.mao[0]]), 'o oponente não conjura Hill Giant'); ok(!M.naoConjura(e, 0, e.objs[e.jogs[1].zonas.mao[0]]), 'eu posso');
});
prova('Godsend', 'controle: pode não exilar ("you may"): a bloqueadora fica e o nome segue livre', () => {
  const { e } = godsend(false); igual(naZona(e, 1, 'exilio'), []); ok(!M.naoConjura(e, 1, e.objs[e.jogs[1].zonas.mao[0]]));
});
test('regra: nomeDeExilada — só o nome de carta exilada por esta fonte', () => {
  const e = cena({ campo: [[0, GS]], mao: [[1, HG], [1, URSO]] }); const g = objN(e, 0, GS);
  const [hg, ur] = e.jogs[1].zonas.mao.map((id: number) => e.objs[id]); ok(!M.naoConjura(e, 1, hg), 'nada exilado');
  const x = e.por(1, HG, { zona: 'exilio' }); x.exPor = { id: g.id, ts: g.ts };
  ok(M.naoConjura(e, 1, hg) && !M.naoConjura(e, 1, ur), 'só Hill Giant');
  ok(!carta('godsend').falta, 'sem falta');
});
