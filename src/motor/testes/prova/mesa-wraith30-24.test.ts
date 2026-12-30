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

// ── família: gatilho "whenever you activate a [palavra-chave] ability" — o evento ativa leva a palavra-chave (kwAtv) ──
// Satoru Umezawa: "Whenever you activate a ninjutsu ability, look at the top three cards of your library. Put one of them into your hand and the rest
// on the bottom of your library in any order. This ability triggers only once each turn."
const SU = 'Satoru Umezawa', IS = 'Island', SW = 'Swamp';
const terras = (n: number) => Array(n).fill(0).map(() => [0, IS]);
const ninjutsu = (e: any, ninjas: string[], quem: string[]) => {
  ate(e, 'atacar'); for (const q of quem) atacaCom(e, objN(e, 0, q)); fecha(e, 'atacar'); const feitos: string[] = []; const resta = [...ninjas];
  for (let g = 0; g < 60 && e.perg && e.turno.passo !== 'principal2'; g++) {
    const k = e.perg.tipo === 'acao' && resta.length && !e.pilha.length ? e.perg.ops.findIndex((q: any) => q.a === 'ativar' && e.objs[q.id].n === resta[0] && e.objs[q.id].zona === 'mao') : -1;
    if (k >= 0) { feitos.push(resta.shift()!); M.responder(e, k, (x: any) => !!x.perg); continue; }
    if (e.perg.tipo === 'acao' || e.perg.tipo === 'bloquear') { M.responder(e, e.perg.tipo === 'bloquear' ? e.perg.ops.findIndex((q: any) => q.a === 'pronto') : Math.max(0, e.perg.ops.findIndex((q: any) => q.a === 'passar')), (x: any) => !!x.perg); continue; }
    const nm = (o: any) => { const id = o.id ?? o.o; return id === undefined ? '' : e.objs[id].n; };
    const kq = e.perg.ops.findIndex((o: any) => quem.includes(nm(o)));   // devolve um dos atacantes de antes, não o ninja que entrou
    M.responder(e, Math.max(0, kq >= 0 ? kq : e.perg.ops.findIndex((o: any) => nm(o) !== '')), (x: any) => !!x.perg);
  }
  return feitos;
};
const marcaTopo = (e: any) => { const g = e.jogs[0].zonas.grimorio;
  const ids = [...g.slice(0, 3), ...g.slice(-3)]; return { ini: g.slice(0, 3), fim: g.slice(-3), ids }; };
prova(SU, 'ao ativar o ninjutsu (dado pelo Satoru ao Hill Giant), olha as 3 do topo: 1 vai para a mão e as outras 2 para o fundo', () => {
  const e = cena({ campo: [[0, SU], [0, GB], ...terras(3), [0, SW]], mao: [[0, HG]] }); const g = e.jogs[0].zonas.grimorio; const n0 = g.length;
  const antes = marcaTopo(e); igual(ninjutsu(e, [HG], [GB]), [HG]);
  ok(noCampo(e, 0).includes(HG), 'o Gigante entrou'); const mao = e.jogs[0].zonas.mao;
  igual(mao.length, 2, 'Urso de volta + 1 do topo'); igual(g.length, n0 - 1, 'grimório perde só 1');
  const pegou = mao.find((id: number) => e.objs[id].n !== GB); ok(pegou !== undefined, 'uma carta do grimório na mão');
  const lado = antes.ini.includes(pegou) ? 'ini' : antes.fim.includes(pegou) ? 'fim' : ''; ok(lado !== '', 'veio de uma ponta do grimório');
  const outras = (lado === 'ini' ? antes.ini : antes.fim).filter((id: number) => id !== pegou);
  const fundo = lado === 'ini' ? g.slice(-2) : g.slice(0, 2); igual([...fundo].sort(), [...outras].sort(), 'as outras duas no fundo');
});
prova(SU, 'regra: o gatilho é só de ninjutsu — atacar e ativar outra coisa (ou não ativar) não olha o grimório', () => {
  const e = cena({ campo: [[0, SU], [0, GB], ...terras(3), [0, SW]], mao: [[0, HG]] }); ninjutsu(e, [], [GB]); igual(e.jogs[0].zonas.mao.length, 1, 'só o Gigante');
});
prova(SU, '"triggers only once each turn": dois ninjutsus no mesmo combate dão uma carta só', () => {
  const e = cena({ campo: [[0, SU], [0, GB], [0, 'Ornithopter'], ...terras(6), [0, SW], [0, SW]], mao: [[0, HG], [0, HG]] });
  const f = ninjutsu(e, [HG, HG], [GB, 'Ornithopter']); igual(f.length, 2, 'os dois ninjutsus'); igual(noCampo(e, 0).filter(n => n === HG).length, 2);
  igual(e.jogs[0].zonas.mao.length, 3, 'Urso + Ornithopter de volta + 1 do topo (não 2)');
});

// ── não consertadas nesta rodada (o "falta" fica) ──
reprovada('The Master, Multiplied', 'gatilhos seus não fazem você sacrificar nem exilar fichas de criatura suas (a ficha do mítico fica no fim do combate)',
  'o motor não marca se o sacrificar/exilar/mover vem de habilidade desencadeada (nem os atrasados do mítico): pede um ctx.deGatilho em todos esses ops', () => {
    const e = cena({ campo: [[0, 'The Master, Multiplied']] }); ok(noCampo(e, 0).includes('The Master, Multiplied'));
  });
prova("Biomancer's Familiar", '{T}: a próxima adaptação da criatura alvo neste turno ignora os marcadores +1/+1 (a habilidade é oferecida; o resto em mesa-wraith30-26)', () => {
    const e = cena({ campo: [[0, "Biomancer's Familiar"]] }); objN(e, 0, "Biomancer's Familiar").doente = false; M.avancar(e);
    ok(e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === "Biomancer's Familiar"), 'ativar oferecido');
  });

// ── família: filtro "nome diferente de cada [objeto que bate em f]" (nomeUnico {f}) + buscar e pôr presa à fonte ──
// Light-Paws: "Whenever an Aura you control enters, if you cast it, you may search your library for an Aura card with mana value less than or equal to
// that Aura and with a different name than each Aura you control, put that card onto the battlefield attached to Light-Paws, then shuffle."
const LP = "Light-Paws, Emperor's Voice", SM = 'Spirit Mantle', EA = 'Ethereal Armor', AG = 'All That Glitters', AM = 'Ancestral Mask';
const lightPaws = (pega: string) => { const vistas: string[][] = [];
  const e = cena({ campo: [[0, LP], [0, GB], [0, 'Plains'], [0, 'Plains'], [0, 'Plains'], [0, EA, { zona: 'grimorio' }], [0, AG, { zona: 'grimorio' }],
    [0, AM, { zona: 'grimorio' }], [0, SM, { zona: 'grimorio' }]], mao: [[0, SM]] });
  e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SM);
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB);
    const ids = p.ops.map((o: any) => o.id ?? o.o).filter((id: any) => id !== undefined && e.objs[id] && e.objs[id].zona === 'grimorio');
    if (ids.length) { vistas.push(ids.map((id: number) => e.objs[id].n).sort()); return p.ops.findIndex((o: any) => (o.id ?? o.o) !== undefined && e.objs[o.id ?? o.o].n === pega); }
    return -1; });
  const aura: any = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === pega && o.zona === 'campo');
  return { e, vistas, aura, lp: objN(e, 0, LP) };
};
prova(LP, 'conjurou o Spirit Mantle (VM 2): a busca oferece só Aura de VM ≤ 2 e de outro nome (Ethereal Armor, All That Glitters); a escolhida entra presa à Light-Paws', () => {
  const r = lightPaws(AG); igual(r.vistas[0], [AG, EA], 'sem Ancestral Mask (VM 3) e sem outro Spirit Mantle');
  ok(r.aura, 'All That Glitters no campo'); igual(r.aura.anexo && r.aura.anexo.id, r.lp.id, 'presa à Light-Paws');
  ok(noCampo(r.e, 0).includes(SM), 'o Spirit Mantle conjurado também');
});
prova(LP, 'regra (nomeUnico {f}): uma Aura já em campo com o nome de uma do grimório tira essa da busca', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, EA]] }); const ea = objN(e, 0, EA);
  const naoEm = { nomeUnico: { f: { sub: ['Aura'], ctrl: 'voce', zona: 'campo' } } };
  const outra = e.por(0, EA, { zona: 'grimorio' }); const ag = e.por(0, AG, { zona: 'grimorio' }); void ea;
  ok(!M.bate(e, outra, naoEm, { voce: 0 }), 'Ethereal Armor: mesmo nome de uma sua'); ok(M.bate(e, ag, naoEm, { voce: 0 }), 'All That Glitters: outro nome');
});
