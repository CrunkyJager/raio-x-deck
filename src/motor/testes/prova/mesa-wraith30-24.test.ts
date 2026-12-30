// src/motor/testes/prova/mesa-wraith30-24.test.ts — WRAITHSEER nuvem 30/12: "falta" consertadas pela causa (gatilhos/substituição; terreno sem habilidades, número, cemitério). Esperado: Oracle.
import { prova, reprovada, cena, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, ate, atacaCom, fecha } from './ajuda';
const vida = (e: any, j: number) => e.jogs[j].vida;
const ataca = (e: any, n: string, f = (_p: any) => -1) => { const o = objN(e, 0, n); o.doente = false; o.entrouT = -1; ate(e, 'atacar'); atacaCom(e, o); fecha(e, 'atacar'); resolveTudo(e, f); return o; };
const comMoeda = <T,>(cara: boolean, fn: () => T): T => { const A = M.aleat; M.aleat = () => (cara ? 0.9 : 0.1); try { return fn(); } finally { M.aleat = A; } };

// ── família: escolher número "between A and B" — o xDe vale também quando o teto vem de xAte ──
const YU = "Yusri, Fortune's Flame", GB = 'Grizzly Bears', HG = 'Hill Giant';
const numerosOferecidos = (n: string) => { const vistos: number[][] = []; const e = cena({ campo: [[0, n]] });
  ataca(e, n, (p: any) => { if (p.ops && p.ops.length > 1 && p.ops.every((o: any) => typeof o.v === 'number')) vistos.push(p.ops.map((o: any) => o.v).sort((a: number, b: number) => a - b)); return -1; }); return vistos; };
prova(YU, '"choose a number between 1 and 5": ao atacar as opções são 1, 2, 3, 4 e 5 (o 0 não existe)', () => {
  const v = comMoeda(true, () => numerosOferecidos(YU)); igual(v[0], [1, 2, 3, 4, 5]);
});
prova(YU, 'regra: sem perguntar, o agente escolhe um número dentro da faixa e lança ao menos uma moeda (ganhou: compra ≥ 1)', () => {
  comMoeda(true, () => { const e = cena({ campo: [[0, YU]] }); const m0 = e.jogs[0].zonas.mao.length; ataca(e, YU); ok(e.jogs[0].zonas.mao.length - m0 >= 1, 'comprou'); });
});

// ── família: "for as long as it has a [X] counter on it, it loses all … and has '…'" — animar enquantoMarcador com perder tudo e habilidade dada ──
const UL = 'Ultima, Origin of Oblivion';
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const alvoN = (e: any, n: string, j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && e.objs[o.o].ctrl === j) : -1;
const pacotes = (e: any, j: number, o: any) => M.fontesDeMana(e, j).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const ultimaNa = (terra: string) => { const e = cena({ campo: [[0, UL], [1, terra]] }); const o = objN(e, 0, UL); o.doente = false; o.entrouT = -1;
  ate(e, 'atacar'); atacaCom(e, o); fecha(e, 'atacar'); resolveTudo(e, semBloqueio(alvoN(e, terra, 1))); return { e, t: objN(e, 1, terra) }; };
prova(UL, 'a Floresta com blight perde o tipo Forest e a habilidade de {G} e passa a ter só "{T}: Add {C}"', () => {
  const { e, t } = ultimaNa('Forest'); igual((t.marc as any).blight, 1, 'blight');
  const d = M.dadoDe(e, t); ok(!(d.sub || []).includes('Forest'), 'sem o tipo Forest'); ok((d.tipos || []).includes('Land'), 'continua terreno');
  const p = pacotes(e, 1, t); ok(p.length > 0, 'ainda vira para mana'); ok(p.every((x: any) => !x.G), 'não dá {G}: ' + JSON.stringify(p)); ok(p.some((x: any) => x.C === 1), 'dá {C}');
});
prova(UL, 'regra (611.2b): tirado o marcador blight, o efeito acaba — a Floresta volta a ser Forest e a dar {G}', () => {
  const { e, t } = ultimaNa('Forest'); (t.marc as any).blight = 0; e.vCamada = (e.vCamada || 0) + 1;
  ok((M.dadoDe(e, t).sub || []).includes('Forest'), 'Forest de novo'); ok(pacotes(e, 1, t).some((x: any) => x.G === 1), 'dá {G}');
});
prova(UL, 'terreno com habilidade não de mana perde a habilidade: o Rogue\'s Passage com blight não tem mais a ativada de {4}', () => {
  const { e, t } = ultimaNa("Rogue's Passage"); const d = M.dadoDe(e, t); igual((d.atv || []).length, 1, 'só o {T}: Add {C}');
});

// ── Hostile Hostel // Creeping Inn: "Whenever Creeping Inn attacks, you may exile target creature card from a graveyard. If you do, each opponent
// loses X life and you gain X life, where X is the number of creature cards exiled with Creeping Inn." (gatilho na face de trás; X = exiladaPorEste)
const HH = 'Hostile Hostel';
const inn = (cemit: any[], escolhe: string | null) => { const e = cena({ campo: [[0, HH], ...cemit] }); const h = objN(e, 0, HH); h.face = 0; h.doente = false; h.entrouT = -1; e.vCamada = (e.vCamada || 0) + 1;
  const v0 = vida(e, 0), v1 = vida(e, 1);
  ate(e, 'atacar'); atacaCom(e, e.objs[h.id]); fecha(e, 'atacar');
  resolveTudo(e, semBloqueio((p: any) => p.tipo !== 'alvo' ? -1 : escolhe === null ? p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum' || o.o === undefined) : p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === escolhe)));
  return { e, h: e.objs[h.id], ganho: vida(e, 0) - v0, perda: v1 - vida(e, 1) }; };
prova(HH, 'Creeping Inn ataca e exila o Urso do cemitério do oponente: ele perde 1 e você ganha 1 (X = 1)', () => {
  const r = inn([[1, GB, { zona: 'cemiterio' }]], GB); ok(naZona(r.e, 1, 'exilio').includes(GB), 'Urso exilado');
  igual([r.ganho, r.perda], [1, 1], 'ganho/perda (antes do dano de combate)');
});
prova(HH, 'regra (607.2a): o X conta todas as exiladas com ela — já com uma exilada antes, a segunda dá X = 2', () => {
  const e = cena({ campo: [[0, HH], [1, GB, { zona: 'cemiterio' }], [1, HG, { zona: 'cemiterio' }]] }); const h = objN(e, 0, HH); h.face = 0; h.doente = false; h.entrouT = -1; e.vCamada = (e.vCamada || 0) + 1;
  const urso = e.jogs[1].zonas.cemiterio.find((i: number) => e.objs[i].n === GB)!;
  M.mover(e, urso, 'exilio'); e.objs[urso].exPor = { id: h.id, ts: h.ts, t: 0 };   // exilada com ela num ataque anterior
  ok(naZona(e, 1, 'exilio').includes(GB), 'pré: Urso exilado com ela'); const v0 = vida(e, 0);
  ate(e, 'atacar'); atacaCom(e, e.objs[h.id]); fecha(e, 'atacar');
  resolveTudo(e, semBloqueio((p: any) => p.tipo !== 'alvo' ? -1 : p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === HG)));
  igual(vida(e, 0) - v0, 2, 'ganha 2');
});
prova(HH, '"you may": sem exilar nada, ninguém perde nem ganha vida', () => {
  const r = inn([[1, GB, { zona: 'cemiterio' }]], null); ok(naZona(r.e, 1, 'cemiterio').includes(GB), 'Urso fica'); igual(r.ganho, 0);
});
prova(HH, 'a face de terreno (Hostile Hostel) não tem o gatilho: só a criatura ataca', () => { igual((M.carta(HH).gat || []).length, 0); });

