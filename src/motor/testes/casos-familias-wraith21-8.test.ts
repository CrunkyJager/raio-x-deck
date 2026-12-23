// src/motor/testes/casos-familias-wraith21-8.test.ts — casos de REGRA das famílias consertadas no ramo wraith-faltas21-8 (WRAITHSEER nuvem 21/12).
import { test, expect } from 'vitest';
import { cena, M, objN, resolveTudo, ativa, terrenos, andaAte } from './prova/ajuda';
const nAtv = (e: any, n: string) => { if (!e.perg) M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n).length : -1; };

// 613.1f/514.2: a ativada dada pelo animar ("becomes a … creature with '…'") vai junto da animação (o.anim) e some quando ela acaba
test("613.1f — animar com habil.atv: a ativada dada some na limpeza junto com a animação (Spawning Pool)", () => {
  const e: any = cena({ campo: [[0, 'Spawning Pool'], ...terrenos(3, 0, 'Swamp')] });
  const n0 = nAtv(e, 'Spawning Pool'); ativa(e, 'Spawning Pool', n0 - 1); resolveTudo(e);
  expect(nAtv(e, 'Spawning Pool')).toBe(n0 + 1);
  andaAte(e, 'manutencao'); const s = objN(e, 0, 'Spawning Pool');
  expect([M.temTipo(e, s, 'Creature'), M.atvDe(e, s).length]).toEqual([false, 2]);   // mana + animar
});

// 613.4d: trocarPR (camada 7d) vale até a limpeza e só para aquele objeto (mesmo id e ts); a troca vem depois das somas da 7c
test('613.4d — trocarPR troca P/R da criatura até o fim do turno, depois dos marcadores, e acaba na limpeza (Ornithopter)', () => {
  const e: any = cena({ campo: [[0, 'Ornithopter']] }); const s = objN(e, 0, 'Ornithopter'); s.marc['+1/+1'] = 1;
  M.executar(e, { op: 'trocarPR', em: 'este', dura: 'fimDoTurno' }, { voce: 0, este: s.id, lki: {} } as any, undefined as any);
  expect([M.poder(e, s), M.resistencia(e, s)]).toEqual([3, 1]);   // 0/2 +1/+1 = 1/3, trocado
  andaAte(e, 'manutencao'); expect([M.poder(e, s), M.resistencia(e, s)]).toEqual([1, 3]);
});

// 603.7c: gatilho atrasado "the next … this turn" (quando.nesteTurno) acaba no fim do turno em que nasceu, mesmo sem disparar
test('603.7 — gatilhoAtrasado nesteTurno criado neste turno e não disparado some no turno seguinte (como Rimefire Torque)', () => {
  const e: any = cena({ campo: [[0, 'Ornithopter']] }); const s = objN(e, 0, 'Ornithopter');
  M.executar(e, { op: 'gatilhoAtrasado', quando: { ev: 'conjura', jog: 'voce', quem: { tipo: ['Instant', 'Sorcery'] }, nesteTurno: true, fx: [{ op: 'ganharVida', quem: 'voce', qtd: 5 }] } },
    { voce: 0, este: s.id, lki: {} } as any, undefined as any);
  expect(e.atras.length).toBe(1); e.turno.n += 2; e.por(0, 'Lightning Bolt', { zona: 'mao' }); e.por(0, 'Mountain'); M.avancar(e);
  M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'conjurar')); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  expect(e.jogs[0].vida).toBe(40);
});

// 402.2: "maximum hand size is reduced/increased by N" (est maoMax com soma) soma depois dos números fixos, sem passar de 0
test('402.2 — maoMax com soma: −7 sobre 7 dá 0, sobre 20 (Twenty-Toed Toad) dá 13; sem máximo fica sem máximo', () => {
  const e: any = cena({ campo: [[0, 'Twenty-Toed Toad']] });
  const t = objN(e, 0, 'Twenty-Toed Toad'); const est = M.dadoDe(e, t).est; est.push({ modo: 'maoMax', afeta: 'voce', soma: -7 });
  expect(M.maoMax(e, 0)).toBe(13); est.pop(); est.push({ modo: 'maoMax', afeta: 'voce', soma: -30 }); expect(M.maoMax(e, 0)).toBe(0); est.pop();
});

// 106.6: mana restrita com so.qualquerHabilidade: o filtro vale só para mágica; habilidade ativada de qualquer fonte pode gastar
test('106.6 — restrita {tipo Artifact, qualquerHabilidade}: paga mágica de artefato e habilidade de não-artefato, não mágica não-artefato', () => {
  const e: any = cena({ mao: [[0, 'Grizzly Bears'], [0, 'Sol Ring']] });
  const r = { m: M.zeroMana(), f: { tipo: ['Artifact'] }, ...M.flagsSo({ tipo: ['Artifact'], qualquerHabilidade: true } as any) };
  const [urso, anel] = e.jogs[0].zonas.mao.map((id: number) => e.objs[id]);
  expect([M.restritaPaga(e, r, urso, 0), M.restritaPaga(e, r, anel, 0), M.restritaPaga(e, r, { ...urso, hab: { fonte: urso.id } }, 0)]).toEqual([false, true, true]);
  const s = { ...r, ...M.flagsSo({ tipo: ['Artifact'], ouHabilidade: true } as any), hq: undefined };   // controle: ouHabilidade (Power Depot) só de artefato
  expect(M.restritaPaga(e, s, { ...urso, hab: { fonte: urso.id } }, 0)).toBe(false);
});

// Join forces: pagando {X} com juntaForcas — cada jogador, a partir de quem controla, paga o X que quiser; o efeito lê o total
test('Join forces — juntaForcas: eu pago 1, o oponente paga 2 (ordem: eu primeiro), comprar X dá três a cada um', () => {
  const e: any = cena({ campo: [[0, 'Island'], ...terrenos(2, 1, 'Island')] }); const vez: number[] = [];
  const ask = (j: number, _t: string, ops: any[]) => { vez.push(j); return ops.find(o => o.v === (j === 0 ? 1 : 2)) || ops[0]; };
  const m = e.jogs.map((J: any) => J.zonas.mao.length);
  M.executar(e, { op: 'comprar', quem: 'cadaJogador', qtd: 'X', pagando: { mana: { x: 1 } }, xAte: 99, juntaForcas: true } as any, { voce: 0, este: -1, lki: {} } as any, ask as any);
  expect([vez, e.jogs.map((J: any, i: number) => J.zonas.mao.length - m[i])]).toEqual([[0, 1], [3, 3]]);
});

// 601.2f/118.7: exilaParaPagar (pilha/exilar-paga.ts, junto do delve): cada exilada tira {vale} do genérico com o {X};
// a redução maior que o genérico que sobrou não vira mana (Counterspell paga {2}, o X = 1 só precisava de {1}); exila o mínimo
test('601.2f — exilaParaPagar: {X}{U} com X = 1 e uma Island: uma azul exilada paga o {1} (sobra não conta), a outra fica', () => {
  const e: any = cena({ campo: [[0, 'Island'], [0, 'Grizzly Bears']], mao: [[0, 'March of Swirling Mist'], [0, 'Counterspell'], [0, 'Ponder']] });
  M.avancar(e); M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'conjurar'));
  for (let g = 0; g < 6 && e.perg && e.perg.tipo !== 'acao'; g++) M.responder(e, e.perg.tipo === 'x' ? e.perg.ops.findIndex((o: any) => o.v === 1) : Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'alvo')));
  expect([e.jogs[0].zonas.exilio.length, e.jogs[0].zonas.mao.length, (e.faseados || []).length]).toEqual([1, 1, 1]);
});

// 113.6/613.1: est continuo com doComandante (estado/do-comandante.ts) vale como estática de cada comandante-criatura do dono:
// o 'voce' do afeta é quem controla o comandante. Estática genérica (todas as suas criaturas voam) presa num Ornithopter
test('613.1 — doComandante: com o meu comandante roubado, as criaturas DO OPONENTE ganham a estática, as minhas não', () => {
  const e: any = cena({ campo: [[0, 'Ornithopter'], [1, 'Grizzly Bears', { obj: { cmd: true, dono: 0 } }], [0, 'Llanowar Elves'], [1, 'Llanowar Elves']] });
  const est = M.dadoDe(e, objN(e, 0, 'Ornithopter')).est || (M.dadoDe(e, objN(e, 0, 'Ornithopter')).est = []);
  est.push({ modo: 'continuo', afeta: { tipo: ['Creature'], ctrl: 'voce', zona: 'campo' }, p: 1, r: 1, doComandante: true }); e.vCamada = (e.vCamada || 0) + 1;
  const r = [M.poder(e, objN(e, 0, 'Llanowar Elves')), M.poder(e, objN(e, 1, 'Llanowar Elves'))]; est.pop(); e.vCamada++;
  expect(r).toEqual([1, 2]);
});
