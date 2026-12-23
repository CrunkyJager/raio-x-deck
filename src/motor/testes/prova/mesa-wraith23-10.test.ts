// src/motor/testes/prova/mesa-wraith23-10.test.ts — WRAITHSEER nuvem 23/12: famílias de "falta" consertadas pela causa. Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, ativa, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, mais1, ate, atacaCom, fecha } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const vida = (e: any, j: number) => e.jogs[j].vida;
const pega = (e: any, n: string) => (p: any) => p.tipo === 'opcao' || p.tipo === 'sim' ? 0 : (p.ops || []).findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));
const quieto = (f: (p: any) => number) => (p: any) => p.tipo === 'atacar' || p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);   // sem combate
const GB = 'Grizzly Bears', SA = 'Serra Angel', OR = 'Ornithopter';
const A: any = [0, OR];
void naZona; void mais1;

// ---------- família: "half your starting life total" (conta vidaInicial + divCima; a carta tinha 20 fixo) ----------
// The Endstone: "At the beginning of your end step, your life total becomes half your starting life total, rounded up."
const ES = 'The Endstone';
prova(ES, 'no meu final, a vida vira metade da vida inicial, arredondada para cima (inicial 35 → 18)', () => {
  const e = cena({ campo: [[0, ES]] }); e.jogs[0].vidaInicial = 35; e.jogs[0].vida = 7; andaAte(e, 'limpeza'); igual(vida(e, 0), 18);
});
prova(ES, 'controle: Commander comum (40) → 20; a vida do oponente não muda', () => {
  const e = cena({ campo: [[0, ES]] }); andaAte(e, 'limpeza'); igual(vida(e, 0), 20); igual(vida(e, 1), 40);
});
prova('regra 119.5', 'vidaVira com conta vidaInicial/divCima: lê a vida inicial de quem controla', () => {
  const e = cena(); e.jogs[0].vidaInicial = 31; igual(M.qtdConta(e, { conta: { de: 'voce', o: 'vidaInicial' }, divCima: 2 } as any, { voce: 0, este: -1 } as any), 16);
});

// ---------- família: filtro 'tipo' com subtipo ("creature or Vehicle card": Vehicle é subtipo, vai em 'sub' com 'ou') ----------
// Oviya: "Each creature that's attacking one of your opponents has trample. {G}, {T}: You may put a creature or Vehicle card from
// your hand onto the battlefield. If you put an artifact onto the battlefield this way, put two +1/+1 counters on it."
const OV = 'Oviya, Automech Artisan';
const poe = (n: string) => { const e = cena({ campo: [[0, OV, { obj: { doente: false } }], [0, 'Forest']], mao: [[0, n], A] }); ativa(e, OV); resolveTudo(e, pega(e, n)); return e; };
prova(OV, 'Vehicle card (Smuggler\'s Copter, não é criatura na mão) entra, e por ser artefato com dois +1/+1', () => {
  const e = poe("Smuggler's Copter"); const o = objN(e, 0, "Smuggler's Copter"); ok(o, 'entrou'); igual(mais1(o), 2);
});
prova(OV, 'criatura artefato (Ornithopter) ganha dois +1/+1; criatura comum (Urso) entra sem marcador', () => {
  const e = poe(OR); igual(mais1(objN(e, 0, OR)), 2, 'Ornithopter');
  const u = poe(GB); const b = objN(u, 0, GB); ok(b, 'Urso entrou'); igual(mais1(b), 0, 'Urso sem marcador');
});
prova(OV, 'controle: carta que não é criatura nem Veículo (Sol Ring) não entra', () => {
  const e = poe('Sol Ring'); ok(!noCampo(e, 0).includes('Sol Ring'), 'ficou na mão');
});
prova(OV, 'atropelar só para quem ataca um oponente DA OVIYA: atacando o dono da Oviya não tem', () => {
  const e = cena({ jogs: 3, campo: [[1, OV], [1, OR], [2, OR], [0, SA, { obj: { doente: false } }], [0, GB, { obj: { doente: false } }]] });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, SA), { jog: 1 }); atacaCom(e, objN(e, 0, GB), { jog: 2 }); fecha(e, 'atacar'); let viu: boolean[] = [];
  andaAte(e, 'principal2', (p: any) => { if (!viu.length && e.turno.combate) viu = [M.temKw(e, objN(e, 0, SA), 'atropelar'), M.temKw(e, objN(e, 0, GB), 'atropelar')]; return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; });
  igual(viu.length, 2, 'olhou em combate'); ok(!viu[0], 'o Anjo ataca o dono da Oviya: sem atropelar'); ok(viu[1], 'o Urso ataca outro oponente dela: atropelar');
});
prova('regra 205.3', "filtro: 'tipo' só aceita tipo de carta; subtipo (Vehicle) recusado, vai em 'sub'", () => {
  ok(!M.filtroOk({ tipo: ['Creature', 'Vehicle'] } as any), 'Vehicle em tipo: não'); ok(M.filtroOk({ ou: [{ tipo: ['Creature'] }, { sub: ['Vehicle'] }] } as any), 'ou com sub: sim');
  ok(M.filtroOk({ tipo: ['Permanent', 'Card'] } as any), 'palavras do motor: sim'); ok(!M.filtroOk({ tipoTodos: ['Equipment'] } as any), 'tipoTodos também');
});

// ---------- família: perderAMenosQue com quantidade contada (antes só número fixo) ----------
// Fandaniel: "At the beginning of your end step, each opponent may sacrifice a nontoken creature of their choice. Each opponent
// who doesn't loses 2 life for each instant and sorcery card in your graveyard."
const FA = 'Fandaniel, Telophoroi Ascian';
const fimFandaniel = (resp: string, campoOp: any[] = [[1, GB]]) => {
  const e = cena({ campo: [[0, FA], ...campoOp] }); for (const n of ['Lightning Bolt', 'Shock', 'Forest']) e.por(0, n, { zona: 'cemiterio' });
  let viu: any = null;
  andaAte(e, 'limpeza', quieto((p: any) => { if (p.tipo !== 'evitarPerda') return -1; viu = p; return p.ops.findIndex((o: any) => o.a === resp); })); return { e, viu };
};
prova(FA, 'o oponente não sacrifica: perde 2 × (instantâneas e feitiços no meu cemitério: 2) = 4', () => {
  const { e, viu } = fimFandaniel('perder'); ok(viu, 'perguntou'); igual(vida(e, 1), 36); ok(noCampo(e, 1).includes(GB), 'Urso ficou'); igual(vida(e, 0), 40);
});
prova(FA, 'o oponente sacrifica o Urso: não perde vida', () => {
  const { e } = fimFandaniel('sacrificar'); igual(vida(e, 1), 40); ok(naZona(e, 1, 'cemiterio').includes(GB), 'sacrificado');
});
prova(FA, 'controle: ficha não serve para sacrificar; sem criatura não-ficha, perde direto', () => {
  const e = cena({ campo: [[0, FA]] }); e.por(0, 'Lightning Bolt', { zona: 'cemiterio' }); let viu = false;
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 1, token: { pt: [2, 2], cores: '', tipos: ['Creature'], sub: ['Bear'] } } as any, { voce: 1, este: -1 } as any, null as any);
  igual(e.campo.filter((i: number) => e.objs[i].ctrl === 1 && e.objs[i].ficha).length, 1, 'o oponente tem uma ficha');
  andaAte(e, 'limpeza', quieto((p: any) => { if (p.tipo === 'evitarPerda') viu = true; return -1; })); ok(!viu, 'sem escolha'); igual(vida(e, 1), 38);
});
prova('regra 608.2h', 'perderAMenosQue aceita qtd contada; conta uma vez, do controlador', () => {
  const e = cena({ campo: [[1, GB]] }); for (const n of ['Lightning Bolt', 'Shock']) e.por(0, n, { zona: 'cemiterio' }); e.por(1, 'Shock', { zona: 'cemiterio' });
  const fx: any = { op: 'perderAMenosQue', quem: 'cadaOponente', qtd: { conta: { de: { f: { tipo: ['Instant'], dono: 'voce', zona: 'cemiterio' } }, o: 'quantos' }, mult: 3 } };
  ok(M.fxSuportado([fx]), 'aceita qtd contada'); ok(!M.fxSuportado([{ ...fx, qtd: { conta: { de: 'nada' } } }]), 'conta inválida não');
  M.executar(e, fx, { voce: 0, este: -1 } as any, ((_j: number, _t: string, ops: any[]) => ops.find(o => o.a === 'perder')) as any);
  igual(vida(e, 1), 34, '3 × 2 (só o meu cemitério)');
});

// ---------- família: "can't be spent to cast nonartifact spells" = paga mágica de artefato E qualquer habilidade (so qualquerHabilidade) ----------
// The Mightstone and Weakstone: "{T}: Add {C}{C}. This mana can't be spent to cast nonartifact spells." A ficha Powerstone do
// motor (efeitos.ts) tem o mesmo texto e estava só com {tipo: Artifact}: não pagava habilidade.
const MW = 'The Mightstone and Weakstone', HA = 'Hedron Archive';
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
prova(MW, 'a mana {C}{C} paga habilidade: ativo o Hedron Archive ({2}, {T}, sacrifique: compre dois)', () => {
  const e = cena({ campo: [[0, MW], [0, HA]] }); const m0 = mao(e); ativa(e, HA); resolveTudo(e); igual(mao(e), m0 + 2); ok(naZona(e, 0, 'cemiterio').includes(HA));
});
prova(MW, 'paga mágica de artefato (Mind Stone); controle: não paga o genérico do Grizzly Bears', () => {
  const e = cena({ campo: [[0, MW], [0, 'Forest']], mao: [[0, 'Mind Stone'], [0, GB]] }); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === GB), 'Urso não'); conjura(e, 'Mind Stone'); ok(noCampo(e, 0).includes('Mind Stone'), 'Mind Stone entrou');
});
const comPedras = (campo: any[], mao: any[] = []) => { const e = cena({ campo, mao }); M.executar(e, { op: 'ficha', quem: 'voce', qtd: 2, token: { nome: 'Powerstone' } } as any, { voce: 0, este: -1 } as any, null as any); return e; };
prova('Powerstone', 'ficha Powerstone: duas pagam o {2} do Hedron Archive (habilidade)', () => {
  const e = comPedras([[0, HA]]); const m0 = mao(e); ativa(e, HA); resolveTudo(e); igual(mao(e), m0 + 2, 'comprou 2');
});
prova('Powerstone', 'controle: Floresta + Powerstone não pagam o Urso (mágica não-artefato)', () => {
  const e = comPedras([[0, 'Forest']], [[0, GB]]); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === GB), 'Urso não');
});

// ---------- família: ficha Piloto sem a habilidade entre aspas (tripulaComMais/selaComMais; as outras 8 Piloto do banco já tinham) ----------
// Defend the Rider: "Create a 1/1 colorless Pilot creature token with "This token saddles Mounts and crews Vehicles as though its
// power were 2 greater."" (modo 2)
const DR = 'Defend the Rider';
const piloto = () => {
  const e = cena({ campo: [[0, 'Forest']], mao: [[0, DR]] }); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === DR);
  resolveTudo(e, (p: any) => p.tipo === 'modo' ? p.ops.findIndex((x: any) => x.m === 1) : -1);
  const id = e.campo.find((i: number) => e.objs[i].ficha); ok(id !== undefined, 'ficha criada'); return { e, o: e.objs[id] };
};
prova(DR, 'a ficha Piloto 1/1 tripula e sela como se tivesse 3 de poder; o poder dela continua 1', () => {
  const { e, o } = piloto(); igual([M.poder(e, o), M.resistencia(e, o)], [1, 1]);
  igual(M.poderNoCusto(e, o, { tripular: true }), 3, 'tripular'); igual(M.poderNoCusto(e, o, { selar: true }), 3, 'selar'); igual(M.poderTripular(e, o), 3);
});
prova(DR, 'controle: no custo escrito na carta (sem tripular/selar) conta o poder de verdade', () => {
  const { e, o } = piloto(); igual(M.poderNoCusto(e, o, {}), 1);
});
prova('regra 702.122a', 'tripular 3 com uma ficha Piloto (tripulaComMais 2) sozinha: o Reckoner Bankbuster vira criatura', () => {
  const RB = 'Reckoner Bankbuster'; const e = cena({ campo: [[0, RB]] });
  M.executar(e, { op: 'ficha', quem: 'voce', qtd: 1, token: { pt: [1, 1], cores: '', tipos: ['Creature'], sub: ['Pilot'], est: [{ modo: 'tripulaComMais', afeta: 'este', qtd: 2 }] } } as any, { voce: 0, este: -1 } as any, null as any);
  const v = objN(e, 0, RB); ok(!M.temTipo(e, v, 'Creature'), 'ainda não'); ativa(e, RB); resolveTudo(e); ok(M.temTipo(e, v, 'Creature'), 'tripulado pelo Piloto');
});

// ---------- família: "exile any number of [filtro] you control" sem mirar (escolherObjeto f + qtd {ate}, fx/escolher-objeto.ts) ----------
// Abdel Adrian: "When Abdel Adrian enters, exile any number of other nonland permanents you control until Abdel Adrian leaves the
// battlefield. Create a 1/1 white Soldier creature token for each permanent exiled this way."
const AB = "Abdel Adrian, Gorion's Ward";
const soldados = (e: any) => e.campo.filter((i: number) => e.objs[i].ficha && e.objs[i].ctrl === 0 && M.dadoDe(e, e.objs[i]).sub.includes('Soldier'));
const abdel = (quero: string[]) => {
  const e = cena({ campo: [...terrenos(5, 0, 'Plains'), [0, GB], [0, 'Sol Ring'], [1, HG0]], mao: [[0, AB]] }); let viu: string[] = [];
  conjura(e, AB, (p: any) => { if (p.tipo !== 'escolha') return -1; viu = p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n);
    const k = p.ops.findIndex((o: any) => o.id !== undefined && quero.includes(e.objs[o.id].n)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'nenhum'); });
  return { e, viu };
};
const HG0 = 'Hill Giant';
prova(AB, 'exilo o Urso e o Sol Ring: duas fichas Soldado 1/1 brancas; quando Abdel sai, os dois voltam', () => {
  const { e, viu } = abdel([GB, 'Sol Ring']); ok(!viu.includes('Plains') && !viu.includes(AB) && !viu.includes(HG0), 'só outras não-terreno minhas: ' + viu);
  ok(naZona(e, 0, 'exilio').includes(GB) && naZona(e, 0, 'exilio').includes('Sol Ring'), 'exilados'); igual(soldados(e).length, 2);
  const s = e.objs[soldados(e)[0]]; igual([M.poder(e, s), M.resistencia(e, s)], [1, 1]); igual(M.dadoDe(e, s).cores, 'W');
  M.mover(e, objN(e, 0, AB).id, 'cemiterio'); resolveTudo(e); ok(noCampo(e, 0).includes(GB) && noCampo(e, 0).includes('Sol Ring'), 'voltaram: ' + noCampo(e, 0));
});
prova(AB, 'controle: "any number" pode ser nenhum: nada exilado, nenhuma ficha', () => {
  const { e } = abdel([]); ok(noCampo(e, 0).includes(GB), 'Urso ficou'); igual(soldados(e).length, 0);
});
prova('regra 115.10a', 'escolherObjeto f + qtd ate: valida; sem ask escolhe nenhuma', () => {
  const f: any = { op: 'escolherObjeto', f: { tipo: ['Creature'], ctrl: 'voce', zona: 'campo' }, qtd: { ate: 'qualquer' } };
  ok(M.fxSuportado([f]), 'aceita'); ok(!M.fxSuportado([{ ...f, qtd: 2 }]), 'qtd fixa não (só ate)'); ok(!M.fxSuportado([{ ...f, acumula: true }]), 'com acumula não');
  const e = cena({ campo: [[0, GB]] }); const ctx: any = { voce: 0, este: -1 }; M.executar(e, f, ctx, null as any); igual(ctx.movidos, []);
});

// ---------- família: escolha feita por cada oponente, com efeito por escolha (votar quem cadaOponente já existia; o motivo da falta estava errado) ----------
// Master of Ceremonies: "At the beginning of your upkeep, each opponent chooses money, friends, or secrets. For each player who chose
// money, you and that player each create a Treasure token. … friends … a 1/1 green and white Citizen creature token. … secrets … each draw a card."
const MC = 'Master of Ceremonies';
const cerimonia = (esc: Record<number, string>) => {
  const e = cena({ jogs: 3, passo: 'desvirar', campo: [[0, MC]] }); const m0 = [0, 1, 2].map(j => e.jogs[j].zonas.mao.length); const quem: number[] = [];
  andaAte(e, 'principal1', (p: any) => { if (p.tipo !== 'voto') return -1; const j = e.perg.jog ?? e.perg.j; quem.push(j); return p.ops.findIndex((o: any) => o.nome === esc[j]); });
  const fx = (j: number, s: string) => e.campo.filter((i: number) => e.objs[i].ficha && e.objs[i].ctrl === j && M.dadoDe(e, e.objs[i]).sub.includes(s)).length;
  return { e, quem, fx, mao: (j: number) => e.jogs[j].zonas.mao.length - m0[j] };
};
prova(MC, 'J1 escolhe money e J2 secrets: eu e J1 um Tesouro cada; eu e J2 compramos uma', () => {
  const { quem, fx, mao } = cerimonia({ 1: 'money', 2: 'secrets' }); igual(quem.sort(), [1, 2], 'só os oponentes escolhem');
  igual([fx(0, 'Treasure'), fx(1, 'Treasure'), fx(2, 'Treasure')], [1, 1, 0]); igual([mao(0), mao(1), mao(2)], [2, 0, 1], 'eu: a compra do turno + secrets');
});
prova(MC, 'os dois escolhem friends: eu ganho dois Cidadãos 1/1 verde e branco, cada um deles um', () => {
  const { e, fx, mao } = cerimonia({ 1: 'friends', 2: 'friends' }); igual([fx(0, 'Citizen'), fx(1, 'Citizen'), fx(2, 'Citizen')], [2, 1, 1]);
  igual([mao(0), mao(1), mao(2)], [1, 0, 0], 'controle: ninguém escolheu secrets, só a compra do turno'); igual(fx(0, 'Treasure'), 0, 'sem Tesouro');
  const c = e.objs[e.campo.find((i: number) => e.objs[i].ficha && e.objs[i].ctrl === 1)]; igual(M.dadoDe(e, c).cores, 'GW'); igual([M.poder(e, c), M.resistencia(e, c)], [1, 1]);
});
prova('regra 101.4', 'votar quem cadaOponente: cada oponente escolhe (em ordem de turno), o modo roda com cadaAtual = quem escolheu', () => {
  const f: any = { op: 'votar', quem: 'cadaOponente', votos: ['a', 'b'], modos: [[{ op: 'comprar', quem: 'cadaAtual', qtd: 1 }], [{ op: 'comprar', quem: 'voce', qtd: 1 }]] };
  ok(M.fxSuportado([f]), 'aceita'); const e = cena({ jogs: 3 }); const m = () => [0, 1, 2].map(j => e.jogs[j].zonas.mao.length), m0 = m(); const viu: number[] = [];
  M.executar(e, f, { voce: 0, este: -1 } as any, ((j: number, _t: string, ops: any[]) => { viu.push(j); return ops[j === 1 ? 0 : 1]; }) as any);
  igual(viu, [1, 2], 'J1 depois J2'); igual(m().map((v, j) => v - m0[j]), [1, 1, 0], 'J1 comprou (a); eu comprei pelo J2 (b)');
});

// ---------- família: "card … that was put there this turn" no cemitério (filtro aoCemiterioNoTurno; lembrancas.ts grava cemT) ----------
// Abyssal Harvester: "{T}: Exile target creature card from a graveyard that was put there this turn. Create a token that's a copy of
// it, except it's a Nightmare in addition to its other types. Then exile all other Nightmare tokens you control."
// (o exílio das outras Nightmare vem antes de criar a cópia: mesmo resultado, a nova não é "other")
const AH = 'Abyssal Harvester';
const pesadelos = (e: any) => e.campo.filter((i: number) => e.objs[i].ficha && e.objs[i].ctrl === 0 && M.dadoDe(e, e.objs[i]).sub.includes('Nightmare')).map((i: number) => e.objs[i]);
const colhe = (e: any, n: string) => { ativa(e, AH); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1); };
prova(AH, 'o Hill Giant do oponente morreu neste turno: exilo e ganho uma cópia 3/3 que também é Nightmare', () => {
  const e = cena({ campo: [[0, AH, { obj: { doente: false } }], [1, HG0]] }); M.mover(e, objN(e, 1, HG0).id, 'cemiterio');
  colhe(e, HG0); ok(naZona(e, 1, 'exilio').includes(HG0), 'exilado'); const p = pesadelos(e); igual(p.length, 1);
  const d = M.dadoDe(e, p[0]); igual(d.n, HG0); ok(d.sub.includes('Giant') && d.sub.includes('Nightmare'), 'Giant e Nightmare'); igual([M.poder(e, p[0]), M.resistencia(e, p[0])], [3, 3]);
});
prova(AH, 'a nova cópia exila as outras fichas Nightmare minhas (a de antes sai, a nova fica)', () => {
  const e = cena({ campo: [[0, AH, { obj: { doente: false } }], [1, HG0], [1, GB]] }); M.mover(e, objN(e, 1, HG0).id, 'cemiterio'); colhe(e, HG0);
  e.objs[objN(e, 0, AH).id].virada = false; M.mover(e, objN(e, 1, GB).id, 'cemiterio'); e.perg = null; colhe(e, GB);
  const p = pesadelos(e); igual(p.map((o: any) => M.dadoDe(e, o).n), [GB], 'só o Urso');
});
prova(AH, 'controle: carta que já estava no cemitério antes deste turno não é alvo (não ativa)', () => {
  const e = cena({ campo: [[0, AH, { obj: { doente: false } }]] }); const g = e.por(1, HG0, { zona: 'cemiterio' }); e.objs[g.id ?? g].cemT = e.turno.n - 1; M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === AH), 'sem alvo legal');
});
prova('regra 400.7', 'aoCemiterioNoTurno: vale no turno em que chegou; sai e volta = de novo; no turno seguinte não', () => {
  const e = cena({ campo: [[1, GB]] }); M.avancar(e); const f: any = { tipo: ['Creature'], zona: 'cemiterio', aoCemiterioNoTurno: true }; ok(M.filtroOk(f));
  const ctx: any = { voce: 0, este: -1 }; const o = M.mover(e, objN(e, 1, GB).id, 'cemiterio'); ok(M.bate(e, o, f, ctx), 'morreu agora');
  e.turno.n += 1; ok(!M.bate(e, o, f, ctx), 'turno seguinte não'); ok(M.bate(e, o, { ...f, aoCemiterioNoTurno: false }, ctx), 'false: a antiga');
});
