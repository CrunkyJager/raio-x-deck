// src/motor/testes/prova/mesa-wraith21-25.test.ts — WRAITHSEER nuvem 21/12 (faltas 21-25): faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, reprovada, cena, M, ok, igual, resolveTudo, objN, respE, terrenos, ate, atacaCom, fecha, andaAte } from './ajuda';
const conjura = (e: any, n: string, f = (_p: any) => 0) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const exila = (e: any, j: number, n: string) => { const o = objN(e, j, n) || e.objs[e.jogs[j].zonas.mao.find((id: number) => e.objs[id].n === n)]; M.mover(e, o.id, 'exilio'); return e.objs[o.id]; };

// ── família "mágica conjurada de uma zona ganha palavra-chave" (afeta.conjurada no convocar dado por permanente, M.convoca) ──
const HB = 'Hoarding Broodlord';
prova(HB, 'ao entrar: busca uma carta e a exila virada para baixo; pode jogá-la enquanto estiver exilada', () => {
  const e = cena({ campo: [...terrenos(8, 0, 'Swamp')], mao: [[0, HB]] }); conjura(e, HB, (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.a !== 'nenhum') : 0);
  const ex = e.jogs[0].zonas.exilio.map((id: number) => e.objs[id]); igual(ex.length, 1, 'uma exilada');
  ok(ex[0].faceBaixo, 'virada para baixo'); ok((ex[0].olham || []).includes(0), 'quem buscou olha');
});
prova(HB, 'mágicas que você conjura do exílio têm convocar (da mão não; do oponente não)', () => {
  const e = cena({ campo: [[0, HB]], mao: [[0, 'Hill Giant'], [0, 'Shock'], [1, 'Hill Giant']] });
  const mao = e.objs[e.jogs[0].zonas.mao.find((id: number) => e.objs[id].n === 'Shock')!];
  const gi = exila(e, 0, 'Hill Giant'), dele = e.objs[e.jogs[1].zonas.mao[0]]; M.mover(e, dele.id, 'exilio');
  igual([M.convoca(e, 0, gi), M.convoca(e, 0, mao), M.convoca(e, 1, e.objs[dele.id])], [true, false, false]);
});
prova('Party Thrasher', 'mágicas não-criatura que você conjura do exílio têm convocar', () => {
  const e = cena({ campo: [[0, 'Party Thrasher']], mao: [[0, 'Hill Giant'], [0, 'Shock'], [0, 'Lightning Bolt']] });
  const gi = exila(e, 0, 'Hill Giant'), sh = exila(e, 0, 'Shock'), lb = e.objs[e.jogs[0].zonas.mao[0]];
  igual([M.convoca(e, 0, sh), M.convoca(e, 0, gi), M.convoca(e, 0, lb)], [true, false, false]);
});
prova('regra: convocar dado só à mágica conjurada de uma zona (702.51a, 601.2f)', 'na pilha vale a zona de onde veio (pil.de)', () => {
  const e = cena({ campo: [[0, HB]], mao: [[0, 'Hill Giant']] }); const gi = e.objs[e.jogs[0].zonas.mao[0]];
  M.mover(e, gi.id, 'pilha'); const g = e.objs[gi.id]; g.ctrl = 0; g.pil = { de: 'exilio' }; ok(M.convoca(e, 0, g), 'veio do exílio');
  g.pil = { de: 'mao' }; ok(!M.convoca(e, 0, g), 'veio da mão');
});

// ── família "proibição de entrar no campo vindo de uma zona" (estática naoPodeEntrar com f, no funil M.aplicarEntrada) ──
const GC = "Grafdigger's Cage";
const reanima = (cage: boolean) => {
  const e = cena({ campo: [...terrenos(1, 0, 'Swamp'), ...(cage ? [[1, GC]] : [])], mao: [[0, 'Reanimate'], [0, 'Hill Giant']] });
  const gi = e.jogs[0].zonas.mao.find((id: number) => e.objs[id].n === 'Hill Giant')!; M.mover(e, gi, 'cemiterio');
  conjura(e, 'Reanimate'); return { e, gi: e.objs[gi] };
};
prova(GC, 'cartas de criatura em cemitérios e grimórios não podem entrar no campo (controle: sem a Cage, o Reanimate traz)', () => {
  const sem = reanima(false); igual(sem.gi.zona, 'campo', 'controle');
  const com = reanima(true); igual(com.gi.zona, 'cemiterio', 'fica no cemitério');
});
prova(GC, 'do grimório também e mágicas não podem ser conjuradas de cemitério/grimório; não-criatura entra', () => {
  const e = cena({ campo: [[1, GC], [0, 'Hill Giant']], mao: [[0, 'Sol Ring'], [0, 'Shock']] });
  const [sr, sh] = e.jogs[0].zonas.mao; M.mover(e, sh, 'cemiterio'); const top = e.jogs[0].zonas.grimorio[e.jogs[0].zonas.grimorio.length - 1];
  e.objs[top].n = 'Hill Giant'; ok(!M.aplicarEntrada(e, { id: top, ctrl: 0 }) && e.objs[top].zona === 'grimorio', 'criatura do grimório fica');
  M.mover(e, sr, 'cemiterio'); ok(M.aplicarEntrada(e, { id: sr, ctrl: 0 }), 'artefato entra'); ok(M.naoConjura(e, 0, e.objs[sh]), 'Shock no cemitério não');
});
prova('regra: proibição de entrar no campo (101.2) só pega a carta que casa com o filtro, na zona dele', 'a mesma criatura da mão entra', () => {
  const e = cena({ campo: [[1, GC]], mao: [[0, 'Hill Giant']] }); const gi = e.jogs[0].zonas.mao[0];
  ok(M.aplicarEntrada(e, { id: gi, ctrl: 0 }), 'da mão entra'); igual(e.objs[gi].zona, 'campo');
});

// ── família "filtro escrito sem a restrição que já existe" (presaA: Aura/Equipamento presa a criatura que bate no filtro) ──
const HV = 'Halvar, God of Battle';
const halvar = () => {
  const e = cena({ campo: [[0, HV], [0, 'Hill Giant'], [0, 'Bonesplitter'], [0, 'Vulshok Morningstar'], [1, 'Hill Giant'], [1, 'Bonesplitter']] });
  const gi = objN(e, 0, 'Hill Giant'), bs = objN(e, 0, 'Bonesplitter'), dele = objN(e, 1, 'Bonesplitter');
  bs.anexo = { id: gi.id, ts: gi.ts }; const g1 = objN(e, 1, 'Hill Giant'); dele.anexo = { id: g1.id, ts: g1.ts }; e.vCamada = (e.vCamada || 0) + 1;
  let ops: any[] | null = null; const f = (p: any) => { if (p.tipo === 'talvez') return 0; if (p.tipo !== 'alvo') return 0; if (!ops) ops = p.ops.map((o: any) => o.o); const m = Math.max(...p.ops.map((o: any) => o.o ?? -1)); return p.ops.findIndex((o: any) => o.o === m); };
  M.avancar(e); for (let k = 0; k < 40 && e.turno.passo !== 'inicioCombate'; k++) { if (e.perg && e.perg.tipo === 'acao') M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar')); else if (e.perg) M.responder(e, Math.max(0, f(e.perg))); }
  resolveTudo(e, f); return { e, ops: ops as any, bs, dele, vm: objN(e, 0, 'Vulshok Morningstar') };
};
prova(HV, 'início do combate: o 1º alvo é Aura/Equipamento PRESO a criatura sua (não o solto, não o preso à do oponente)', () => {
  const { e, ops, bs, dele, vm } = halvar(); ok(ops, 'pediu o 2º alvo (o 1º só tinha uma opção legal)');
  igual([M.anexadoA(e, bs)?.n, M.anexadoA(e, bs)?.dono, M.anexadoA(e, dele)?.dono, vm.anexo || null], ['Hill Giant', 0, 1, null], 'só o Bonesplitter preso à sua criatura pode ir (aqui, ao mesmo Gigante); os outros ficam');
});

// ── família "mágica/permanente que não é do dono" (filtro alheia: quem controla/conjura ≠ dono) ──
const GN = 'Gonti, Night Minister';
const tesouros = (e: any, j: number) => e.campo.filter((id: number) => e.objs[id].ficha && e.objs[id].ctrl === j && e.objs[id].n === 'Treasure').length;
const choque = (alheia: boolean) => {   // carta de outro dono só se conjura de fora da mão (exílio do Gonti, cemitério roubado): posta na pilha + evento 601.2i
  const e = cena({ campo: [[1, GN]], mao: [[0, 'Shock']] }); const sh = e.objs[e.jogs[0].zonas.mao[0]]; if (alheia) sh.dono = 1;
  M.mover(e, sh.id, 'pilha'); e.pilha.includes(sh.id) || e.pilha.push(sh.id); const o = e.objs[sh.id]; o.ctrl = 0; o.pil = { x: 0, alvos: [[{ jog: 1 }]], ctrl: 0, opc: {}, de: 'exilio' } as any;
  M.evento(e, { ev: 'conjura', j: 0, id: sh.id, de: 'exilio' }); M.avancar(e); resolveTudo(e); igual(e.jogs[1].vida, 38, 'o Shock resolveu'); return e;
};
prova(GN, 'quando um jogador conjura mágica de que não é dono, ESSE jogador cria um Tesouro (controle: a própria, nada)', () => {
  igual([tesouros(choque(false), 0), tesouros(choque(false), 1)], [0, 0], 'controle');
  const e = choque(true); igual([tesouros(e, 0), tesouros(e, 1)], [1, 0], 'quem conjurou ganha, não o dono do Gonti');
});
prova('regra: filtro alheia (dono ≠ controlador; na pilha, quem conjura)', 'permanente roubada bate, a própria não', () => {
  const e = cena({ campo: [[0, 'Hill Giant'], [1, 'Hill Giant']] }); const meu = objN(e, 0, 'Hill Giant'), dele = objN(e, 1, 'Hill Giant');
  ok(M.filtroOk({ alheia: true }), 'aceito'); dele.ctrl = 0;
  igual([M.bate(e, meu, { alheia: true }, { voce: 0 }), M.bate(e, dele, { alheia: true }, { voce: 0 }), M.bate(e, meu, { alheia: false }, { voce: 0 })], [false, true, true]);
});

// ── família "efeito temporário com custo alternativo que paga vida e olhar o topo" (o do Bolas's Citadel, até o fim do turno) ──
const GW = 'Gwenom, Remorseless';
const gwenom = (ataca: boolean) => {
  const e = cena({ campo: [[0, GW]] }); const g = e.jogs[0].zonas.grimorio, topo = g[g.length - 1]; e.objs[topo].n = 'Hill Giant';
  ate(e, 'atacar'); if (ataca) atacaCom(e, objN(e, 0, GW)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); return { e, topo };
};
prova(GW, 'ao atacar: até o fim do turno olha o topo e joga cartas do topo; a mágica assim paga vida = VM no lugar da mana', () => {
  const sem = gwenom(false); ok(!M.olhaTopo(sem.e, 0) && !M.podeConjurar(sem.e, 0, sem.e.objs[sem.topo]), 'controle: sem atacar, nada');
  const { e, topo } = gwenom(true); ok(M.olhaTopo(e, 0), 'olha o topo'); ok(M.podeConjurar(e, 0, e.objs[topo]), 'sem terrenos, conjura do topo pagando vida');
  const vida = e.jogs[0].vida; if (!e.perg) M.avancar(e); M.responder(e, e.perg!.ops.findIndex((o: any) => o.a === 'conjurar' && o.id === topo)); resolveTudo(e);
  igual([e.objs[topo].zona, vida - e.jogs[0].vida], ['campo', 4], 'Hill Giant (VM 4) entrou por 4 de vida');
});

// ── não consertadas (ver planejamento/provas-falhas.md) ──
reprovada('Grafted Exoskeleton', 'quando o Equipamento é desanexado de uma permanente, sacrifica essa permanente', 'não há evento "desanexa": o anexo muda em vários pontos (equipar de novo, ações de estado, desanexar, o Equipamento sair do campo) sem aviso', () => {});
reprovada('Grip of Chaos', 'mágica ou habilidade com um único alvo posta na pilha: o alvo é sorteado de novo', 'não há gatilho "posto na pilha" para habilidades nem troca de alvo ao acaso (115.7)', () => {});
prova("Hazel's Brewmaster", 'Comidas suas têm todas as habilidades ativadas das cartas de criatura exiladas com ela (consertada no wraith29-11)', () => {
  const e: any = cena({ campo: [[0, "Hazel's Brewmaster"]] }); const H0 = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.n === "Hazel's Brewmaster");
  const x = e.por(0, 'Prodigal Pyromancer', { zona: 'exilio' }); x.exPor = { id: H0.id, ts: H0.ts, t: e.turno.n }; const [comida] = M.criarFichas(e, 0, { nome: 'Food' }, 1); e.vCamada = (e.vCamada || 0) + 1;
  igual(M.atvDe(e, comida).length, 2, 'a da Food + a do Pyromancer');
});
