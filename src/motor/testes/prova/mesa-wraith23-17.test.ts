// src/motor/testes/prova/mesa-wraith23-17.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela CAUSA (uma família por bloco).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { test } from 'vitest';
import { prova, reprovada, cena, M, ok, igual, respE, resolveTudo, naZona, noCampo, objN, terrenos, conj, ativa, mais1, andaAte, ate, atacaCom, fecha } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];

// ── família marcador +X/+Y (122.1a, 613.4c): o P/R só somava +1/+1 e −1/−1; agora todo marcador "+X/+Y" entra ──
const WR = 'Wall of Roots';
test('regra: marcadores +1/+0, −0/−1 e +2/+2 mudam o P/R (613.4c); marcador de outro nome não', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears']] }); const o = objN(e, 0, 'Grizzly Bears');
  M.porMarcadores(e, o, '+1/+0', 1); igual(pt(e, o), [3, 2], '+1/+0');
  M.porMarcadores(e, o, '-0/-1', 1); igual(pt(e, o), [3, 1], '−0/−1');
  M.porMarcadores(e, o, '+2/+2', 1); igual(pt(e, o), [5, 3], '+2/+2');
  M.porMarcadores(e, o, 'charge', 3); igual(pt(e, o), [5, 3], 'controle: marcador de carga não mexe');
});
prova(WR, 'Put a -0/-1 counter on this creature: Add {G} — a resistência cai para 4', () => {
  const e = cena({ campo: [[0, WR]] }); const w = objN(e, 0, WR);
  igual(pt(e, w), [0, 5], 'controle: sem marcador, 0/5');
  M.avancar(e); const k = e.perg.ops.findIndex((o: any) => (o.a === 'mana' || o.a === 'manaEsc') && e.objs[o.id].n === WR); ok(k >= 0, 'mana oferecida');
  M.responder(e, k, () => true); for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 4; g++) M.responder(e, 0, () => true);
  igual(e.jogs[0].reserva.G, 1, 'um {G}'); igual(pt(e, w), [0, 4], '0/4 com o marcador −0/−1');
});
prova(WR, 'com cinco marcadores −0/−1 a resistência é 0 e vai ao cemitério (704.5f)', () => {
  const e = cena({ campo: [[0, WR]] }); const w = objN(e, 0, WR);
  M.porMarcadores(e, w, '-0/-1', 5); igual(M.resistencia(e, w), 0); M.avancar(e);
  ok(naZona(e, 0, 'cemiterio').includes(WR), 'morreu pela ação de estado');
});

// ── família "counters among" sem tipo: a contagem sobre filtro exigia marc (um tipo só); sem marc agora soma todos os tipos ──
const MS = 'Maester Seymour', LX = 'Lux Artillery', GB = 'Grizzly Bears';
prova(MS, 'Monstrosity X: X conta TODO marcador nas minhas criaturas (2 +1/+1 + 1 escudo + 1 carga = 4)', () => {
  const e = cena({ campo: [[0, MS], [0, GB], ...terrenos(10, 0, 'Forest')] }); (objN(e, 0, GB).marc as any) = { '+1/+1': 2, shield: 1, charge: 1 };
  M.avancar(e); ativa(e, MS); resolveTudo(e); igual(mais1(objN(e, 0, MS)), 4, 'X = 4');
});
prova(MS, 'controle: marcador em criatura do oponente não conta', () => {
  const e = cena({ campo: [[0, MS], [1, GB], ...terrenos(10, 0, 'Forest')] }); (objN(e, 1, GB).marc as any) = { '+1/+1': 2 };
  M.avancar(e); ativa(e, MS); resolveTudo(e); igual(mais1(objN(e, 0, MS)), 0, 'X = 0');
});
const fimLux = (marc: Record<string, number>) => {
  const e = cena({ campo: [[0, LX], [0, GB, { virada: true }], [0, 'Ornithopter', { virada: true }]] });   // viradas: não atacam
  (objN(e, 0, GB).marc as any) = marc; (objN(e, 0, 'Ornithopter').marc as any) = { charge: 10 };
  andaAte(e, 'final'); M.avancar(e); resolveTudo(e); return e;
};
prova(LX, 'fim do meu turno com 30 marcadores (de tipos variados) entre artefatos e criaturas: 10 de dano a cada oponente', () => {
  const e = fimLux({ '+1/+1': 15, shield: 5 }); igual(e.jogs[1].vida, 30, '10 de dano');
});
prova(LX, 'controle: com 29 marcadores não causa dano', () => {
  const e = fimLux({ '+1/+1': 15, shield: 4 }); igual(e.jogs[1].vida, 40, 'sem dano');
});

// ── família lampejo condicional: conjurarComLampejo não lia o `se` da estática (valia sempre) ──
const RG = 'Radagast of Rhosgobel';
const naMao = (e: any, n: string) => e.jogs[0].zonas.mao.map((i: number) => e.objs[i]).find((o: any) => o.n === n);
prova(RG, 'a primeira mágica de criatura do turno pode ser conjurada como se tivesse lampejo; a segunda não', () => {
  const e = cena({ campo: [[0, RG], ...terrenos(6, 0, 'Forest')], mao: [[0, 'Llanowar Elves'], [0, GB]] });
  ok(M.lampejoDado(e, 0, naMao(e, GB)), 'antes de conjurar criatura: lampejo');
  M.avancar(e); conj(e, 'Llanowar Elves'); resolveTudo(e); ok(noCampo(e, 0).includes('Llanowar Elves'), 'Elfo no campo');
  ok(!M.lampejoDado(e, 0, naMao(e, GB)), 'segunda criatura do turno: sem lampejo');
});
prova(RG, 'controle: mágica que não é de criatura não ganha lampejo', () => {
  const e = cena({ campo: [[0, RG]], mao: [[0, 'Divination']] }); ok(!M.lampejoDado(e, 0, naMao(e, 'Divination')));
});
test('regra: conjurarComLampejo com se falso não dá lampejo (estática de permanente)', () => {
  const e = cena({ campo: [[0, GB]], mao: [[0, 'Llanowar Elves']] }); const d: any = M.dadoDe(e, objN(e, 0, GB)), antes = d.est;
  d.est = [{ modo: 'conjurarComLampejo', afeta: 'voce', se: { conta: { q: { conta: { de: 'voce', o: 'vida' } }, max: 10 } } }];
  try { ok(!M.lampejoDado(e, 0, naMao(e, 'Llanowar Elves')), 'vida 40 > 10: sem lampejo');
    e.jogs[0].vida = 5; ok(M.lampejoDado(e, 0, naMao(e, 'Llanowar Elves')), 'vida 5: com lampejo'); } finally { d.est = antes; }
});

// ── família "attacks alone" (506.5): o gatilho ataca não sabia filtrar a atacante única; campo novo sozinha ──
const SQ = 'Squall, SeeD Mercenary', HG = 'Hill Giant';
const ataca = (e: any, quem: any[]) => { ate(e, 'atacar'); for (const o of quem) atacaCom(e, o); fecha(e, 'atacar'); resolveTudo(e); };
prova(SQ, 'Rough Divide: criatura minha que ataca sozinha ganha golpe duplo até o fim do turno', () => {
  const e = cena({ campo: [[0, SQ], [0, HG]] }); const h = objN(e, 0, HG); h.doente = false;
  ataca(e, [h]); ok(M.temKw(e, h, 'golpeDuplo'), 'golpe duplo'); ok(!M.temKw(e, objN(e, 0, SQ), 'golpeDuplo'), 'a Squall não');
  andaAte(e, 'principal2'); igual(e.jogs[1].vida, 34, '3 + 3 do golpe duplo');
});
prova(SQ, 'controle: duas atacantes, nenhuma ganha golpe duplo', () => {
  const e = cena({ campo: [[0, SQ], [0, HG], [0, GB]] }); const h = objN(e, 0, HG), b = objN(e, 0, GB); h.doente = false; b.doente = false;
  ataca(e, [h, b]); ok(!M.temKw(e, h, 'golpeDuplo') && !M.temKw(e, b, 'golpeDuplo'), 'sem golpe duplo');
});
test('regra: gatilho ataca com sozinha não aceita outro evento (validação)', () => {
  ok(M.gatOk({ ev: 'ataca', sozinha: true, fx: [{ op: 'comprar', quem: 'voce', qtd: 1 }] } as any), 'ataca + sozinha vale');
  ok(!M.gatOk({ ev: 'entra', sozinha: true, fx: [{ op: 'comprar', quem: 'voce', qtd: 1 }] } as any), 'entra + sozinha não');
});

// ── família "with another Aura attached" (303.4): o filtro encantada contava a própria Aura; agora só as outras (x ≠ este) ──
const DC = 'Daybreak Coronet', ARM = 'Ethereal Armor';
const anexadaA = (e: any, n: string) => { const o = objN(e, 0, n); return o && o.anexo ? e.objs[o.anexo.id].n : null; };
prova(DC, 'Enchant creature with another Aura attached to it: só mira a criatura que já tem Aura', () => {
  const e = cena({ campo: [[0, GB], [0, HG], ...terrenos(2, 0, 'Plains')], mao: [[0, DC]] }); const b = objN(e, 0, GB);
  e.por(0, ARM, { obj: { anexo: { id: b.id, ts: b.ts } } }); e.vCamada = (e.vCamada || 0) + 1;
  M.avancar(e); conj(e, DC); resolveTudo(e); igual(anexadaA(e, DC), GB, 'presa no Urso (o único com Aura), não no Gigante');
});
prova(DC, 'saiu a outra Aura: a Coronet fica ilegal e vai ao cemitério (704.5m) — ela mesma não conta como "another"', () => {
  const e = cena({ campo: [[0, GB]] }); const b = objN(e, 0, GB);
  e.por(0, ARM, { obj: { anexo: { id: b.id, ts: b.ts } } }); e.por(0, DC, { obj: { anexo: { id: b.id, ts: b.ts } } }); e.vCamada = (e.vCamada || 0) + 1;
  M.avancar(e); ok(noCampo(e, 0).includes(DC), 'com a Armadura, fica');
  igual(pt(e, b), [7, 7], 'Urso 2/2 +3/+3 da Coronet +2/+2 da Armadura (dois encantamentos)');
  (e as any).perg = null; M.executar(e, { op: 'destruir', em: { todos: { nome: ARM, zona: 'campo' } } } as any, { voce: 0, este: -1, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
  M.avancar(e); ok(!noCampo(e, 0).includes(DC) && naZona(e, 0, 'cemiterio').includes(DC), 'a Coronet caiu');
});
prova(DC, 'controle: sem nenhuma Aura no campo, não há alvo', () => {
  const e = cena({ campo: [[0, GB], ...terrenos(2, 0, 'Plains')], mao: [[0, DC]] }); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === DC), 'não oferece conjurar');
});

// ── família "during any turn you attacked with X" (Neyali): permissão de jogar com condição lida na hora (jogar.seJogar +
//    condição atacouCom, pela foto do ataque) — antes a permissão acabava no fim do turno ──
const NY = "Neyali, Suns' Vanguard", LB = 'Lightning Bolt';
const fichaUrso = { obj: { ficha: { n: GB, pt: [2, 2], tipos: ['Creature'], sub: ['Bear'], cores: 'G' } } };
const raio = (e: any) => e.jogs[0].zonas.exilio.map((i: number) => e.objs[i]).find((o: any) => o.n === LB);
prova(NY, 'a carta exilada fica jogável nos turnos seguintes em que você atacar com ficha (e só neles)', () => {
  const e = cena({ campo: [[0, NY], [0, GB, fichaUrso], ...terrenos(1, 0, 'Mountain')] }); e.por(0, LB, { zona: 'grimorio' });
  ataca(e, [objN(e, 0, GB)]); const r = raio(e); ok(r, 'topo exilado'); ok(M.permJogar(e, 0, r), 'neste turno: pode jogar');
  const fotoFicha = e.turno.ataques; e.turno.ataques = [];   // um turno seguinte, ainda sem ataque
  ok(!M.permJogar(e, 0, r), 'turno sem ataque com ficha: não pode');
  e.turno.ataques = fotoFicha; ok(M.permJogar(e, 0, r), 'turno seguinte em que atacou com ficha: pode de novo');
  e.turno.ataques = [{ id: objN(e, 0, NY).id, ts: objN(e, 0, NY).ts, j: 0, foto: M.fotoAtk(e, objN(e, 0, NY).id) }];
  ok(!M.permJogar(e, 0, r), 'controle: atacou só com criatura que não é ficha');
});
test('regra: condição atacouCom lê a foto do ataque (a ficha que atacou e saiu do campo ainda conta)', () => {
  const e = cena({ campo: [[0, GB, fichaUrso]] }); const b = objN(e, 0, GB);
  e.turno.ataques = [{ id: b.id, ts: b.ts, j: 0, foto: M.fotoAtk(e, b.id) }]; M.mover(e, b.id, 'cemiterio');
  ok(M.condicao(e, { atacouCom: { ficha: true } }, { voce: 0, este: -1 }), 'atacou com ficha');
  ok(!M.condicao(e, { atacouCom: { ficha: true } }, { voce: 1, este: -1 }), 'controle: o oponente não atacou');
});

// ── família "roll two dN and choose one result" (706.3): rolarDado.escolheUm — escolhe um resultado (de:'dado'); o outro em de:'dadoOutro' ──
const RE = 'Reckless Endeavor';
const rodaRE = (escolheMenor: boolean) => {
  const e = cena({ campo: [[0, 'Serra Angel'], [1, 'Hill Giant'], ...terrenos(7, 0, 'Mountain')], mao: [[0, RE]] }); let vals: number[] = [];
  if (!e.perg) M.avancar(e); conj(e, RE);
  resolveTudo(e, (p: any) => { if (p.tipo !== 'escolha' || !p.ops.every((o: any) => o.a === 'escolha' && typeof o.v === 'number')) return -1;
    vals = p.ops.map((o: any) => o.v); const alvo = escolheMenor ? Math.min(...vals) : Math.max(...vals); return p.ops.findIndex((o: any) => o.v === alvo); });
  const tes = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.n === 'Treasure').length;
  return { e, vals, tes };
};
prova(RE, 'Roll two d12 and choose one result: dano = o escolhido a cada criatura; Tesouros = o outro', () => {
  const { e, vals, tes } = rodaRE(true); igual(vals.length, 2, 'dois d12 para escolher');
  const menor = Math.min(...vals), maior = Math.max(...vals);
  igual(tes, maior, 'Tesouros = o outro resultado (o maior)');
  igual(noCampo(e, 0).includes('Serra Angel'), menor < 4, 'Anjo 4/4 morre só se o escolhido ≥ 4');
  igual(noCampo(e, 1).includes('Hill Giant'), menor < 3, 'Gigante 3/3 morre se o escolhido ≥ 3');
});
prova(RE, 'controle: escolhendo o maior, os Tesouros são o menor', () => {
  const { vals, tes } = rodaRE(false); igual(tes, Math.min(...vals), 'Tesouros = o menor');
});
test('regra: escolheUm exige qtd ≥ 2 (um dado só não tem o que escolher)', () => {
  ok(M.fxSuportado([{ op: 'rolarDado', lados: 12, qtd: 2, escolheUm: true }] as any), 'qtd 2 vale');
  ok(!M.fxSuportado([{ op: 'rolarDado', lados: 12, escolheUm: true }] as any), 'sem qtd não');
});

// ── família "sacrifice N … with different names": custo sacrificar.nomesDiferentes (um nome por permanente) ──
const TF = 'Transmutation Font';
const fichaArt = (e: any, n: string) => { e.perg = null; M.executar(e, { op: 'ficha', quem: 'voce', qtd: 1, token: { nome: n } } as any, { voce: 0, este: -1, alvos: [], ilegal: {}, lki: {} } as any, () => ({ a: 'nao' })); };
const ativsTF = (e: any) => { if (!e.perg) M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === TF); };
prova(TF, '{3}, {T}, Sacrifice three artifact tokens with different names: busca um artefato e põe no campo', () => {
  const e = cena({ campo: [[0, TF], ...terrenos(3, 0, 'Wastes')] }); for (const n of ['Blood', 'Clue', 'Food']) fichaArt(e, n);
  e.por(0, 'Sol Ring', { zona: 'grimorio' }); e.por(0, 'Island', { zona: 'grimorio' });
  igual(ativsTF(e).length, 2, 'as duas habilidades oferecidas');
  ativa(e, TF, 1); resolveTudo(e);
  ok(noCampo(e, 0).includes('Sol Ring'), 'Sol Ring no campo');
  igual(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha).length, 0, 'as três fichas sacrificadas');
});
prova(TF, 'controle: três fichas mas só dois nomes (Clue, Clue, Food) não paga o custo', () => {
  const e = cena({ campo: [[0, TF], ...terrenos(3, 0, 'Wastes')] }); for (const n of ['Clue', 'Clue', 'Food']) fichaArt(e, n);
  e.por(0, 'Sol Ring', { zona: 'grimorio' });
  igual(ativsTF(e).length, 1, 'só o {T}: ficha');
});

// ── Ojer Pakpatiq: dar palavra-chave (rebote) a mágica na pilha — não consertada nesta rodada ──
reprovada('Ojer Pakpatiq, Deepest Epoch', 'Whenever you cast an instant spell from your hand, it gains rebound',
  'o motor não dá palavra-chave a mágica na pilha (as camadas só valem no campo; modificar em doEvento só mexe em permanente): peça grande (camada sobre objeto na pilha + rebote lido de lá), sem tempo seguro nesta rodada', () => {});
