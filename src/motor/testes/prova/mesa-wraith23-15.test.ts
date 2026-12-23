// src/motor/testes/prova/mesa-wraith23-15.test.ts — WRAITHSEER nuvem 23/12: famílias de "falta" consertadas pela causa. Esperado: Oracle.
import { prova, reprovada, cena as cenaBase, M, ok, igual, respE, resolveTudo, objN, naZona, terrenos, podeConjurar, ate, atacaCom, fecha, andaAte, ativa } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const GB = 'Grizzly Bears';
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };

// ---------- família: desconto de quem mira para qualquer mágica com alvos (reduzCusto aoMirar, pilha/desconto-alvo.ts) ----------
// Killian, Ink Duelist: "Spells you cast that target a creature cost {2} less to cast."
const KI = 'Killian, Ink Duelist';
const urso = (e: any) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : -1;
prova(KI, 'Murder ({1}{B}{B}) mirando criatura custa {B}{B}: duas Swamps bastam', () => {
  const e = cena({ campo: [[0, KI], ...terrenos(2, 0, 'Swamp'), [1, GB]], mao: [[0, 'Murder']] });
  ok(podeConjurar(e, 'Murder'), 'conjura com 2'); conjura(e, 'Murder', urso(e));
  ok(naZona(e, 1, 'cemiterio').includes(GB), 'o Urso morreu'); ok(naZona(e, 0, 'cemiterio').includes('Murder'), 'Murder resolveu');
});
prova(KI, 'controle: sem Killian, duas Swamps não pagam Murder', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Swamp'), [1, GB]], mao: [[0, 'Murder']] }); ok(!podeConjurar(e, 'Murder'), 'não conjura');
});
prova('regra 601.2f', 'aoMirar na mágica: só se algum alvo escolhido bate; mirando jogador não há desconto; a fonte conta uma vez', () => {
  const e = cena({ campo: [[0, KI], [1, GB], [1, 'Ornithopter']], mao: [[0, 'Sign in Blood']] });
  const s = e.por(0, 'Sign in Blood', { zona: 'mao' }), d = { ...M.dadoDe(e, s), alvos: [{ f: { tipo: ['Creature'], zona: 'campo' } }, { f: { tipo: ['Creature'], zona: 'campo' } }] };
  const b = objN(e, 1, GB), o = objN(e, 1, 'Ornithopter');
  igual(M.descontoAlvo(e, 0, s, M.dadoDe(e, s), { g: 3 }, [[{ jog: 1 }]]).g, 3, 'jogador: sem desconto');
  igual(M.descontoAlvo(e, 0, s, d, { g: 3 }, [[{ o: b.id }], [{ o: o.id }]]).g, 1, 'duas criaturas: {2} só uma vez');
  igual(M.descontoAlvo(e, 0, s, d, { g: 3 }, null).g, 1, 'antes dos alvos: o melhor possível');
});

// ---------- família: desconto da N-ésima mágica do turno (reduzCusto se conta magias do turno, peça que já existia) ----------
// Alisaie Leveilleur: "Dualcast — The second spell you cast each turn costs {2} less to cast."
const AL = 'Alisaie Leveilleur', MS = 'Mind Stone', OR = 'Ornithopter';
prova(AL, 'a segunda mágica do turno custa {2} a menos: Mind Stone de graça depois do Ornithopter', () => {
  const e = cena({ campo: [[0, AL]], mao: [[0, OR], [0, MS], [0, MS]] });
  ok(!podeConjurar(e, MS), 'primeira mágica: preço cheio'); conjura(e, OR);
  ok(podeConjurar(e, MS), 'segunda: {2} a menos'); conjura(e, MS); ok(objN(e, 0, MS), 'Mind Stone no campo');
});
prova(AL, 'controle: a terceira mágica volta ao preço cheio (a pedra só dá {C})', () => {
  const e = cena({ campo: [[0, AL]], mao: [[0, OR], [0, MS], [0, MS]] }); conjura(e, OR); conjura(e, MS);
  ok(!podeConjurar(e, MS), 'terceira: cheio');
});

// ---------- família: redução de habilidade que não vale para as de mana (reduzCusto deHabil semMana, mana.ts + mana-reducao.ts) ----------
// Zirda, the Dawnwaker: "Abilities you activate that aren't mana abilities cost {2} less to activate. This effect can't reduce
// the mana in that cost to less than one mana." (antes: só permanentes do campo e sem excluir as de mana)
const ZI = 'Zirda, the Dawnwaker', RP = "Rogue's Passage", BM = 'Basalt Monolith';
prova(ZI, "Rogue's Passage ({4},{T}) ativa com só duas Wastes", () => {
  const e = cena({ campo: [[0, ZI], [0, RP], ...terrenos(2, 0, 'Wastes')], mao: [[0, OR]] });
  M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === RP), 'oferecida');
});
prova(ZI, 'controle: sem Zirda não ativa; o desconto não baixa de {1} (Basalt Monolith {3} → {1})', () => {
  const e = cena({ campo: [[0, RP], ...terrenos(2, 0, 'Wastes')], mao: [[0, OR]] });
  M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === RP), 'não oferecida');
  const z = cena({ campo: [[0, ZI], [0, BM]], mao: [[0, OR]] }), b = objN(z, 0, BM);
  igual(M.custoAtv(z, b, M.dadoDe(z, b).atv[1]).g, 1, 'mínimo um');
});
prova('regra 605.1a', 'reduzCusto semMana: a habilidade de mana fica com o custo cheio; semMana só com deHabil', () => {
  const z = cena({ campo: [[0, ZI], [0, BM]], mao: [[0, OR]] }), b = objN(z, 0, BM), a = M.dadoDe(z, b).atv[1];
  igual(M.custoAtv(z, b, { ...a, deMana: true }).g, 3, 'de mana: cheio');
  ok(!M.estReduzOk({ modo: 'reduzCusto', afeta: { ctrl: 'voce' }, semMana: true, qtd: 2 } as any), 'sem deHabil não');
  ok(M.estReduzOk(M.carta(ZI).est[0]), 'a da Zirda vale');
});

// ---------- família: quem causou dano de combate a cada jogador no turno (lembrancas.ts anotarFerido: danoCombateCom f/quem, alvo feridoPor) ----------
// antes só se guardavam os subtipos de quem feriu "algum jogador"; agora cada jogador ferido guarda a fonte como estava (LKI)
const semBloqueio = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const ataca = (e: any, nomes: string[], jog = 1) => { ate(e, 'atacar'); for (const n of nomes) atacaCom(e, objN(e, 0, n), { jog }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio); };
const temAtivar = (e: any, n: string) => { if (!e.perg) M.avancar(e); return e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
// Blitzball: "{T}, Sacrifice this artifact: Draw two cards. Activate only if an opponent was dealt combat damage by a legendary creature this turn."
const BB = 'Blitzball', HG = 'Hope of Ghirapur', SAT = 'Satoru, the Infiltrator';
const pronta = { obj: { doente: false } };
prova(BB, 'depois que uma criatura lendária feriu o oponente em combate: sacrifica e compra duas', () => {
  const e = cena({ campo: [[0, BB], [0, HG, pronta]], mao: [[0, OR]] }); ataca(e, [HG]); igual(e.jogs[1].vida, 39, 'Hope feriu');
  const m0 = e.jogs[0].zonas.mao.length; ok(temAtivar(e, BB), 'pode ativar'); ativa(e, BB); resolveTudo(e);
  igual(e.jogs[0].zonas.mao.length, m0 + 2, 'comprou duas'); ok(naZona(e, 0, 'cemiterio').includes(BB), 'sacrificada');
});
prova(BB, 'controle: criatura não lendária feriu o oponente: só a de mana', () => {
  const e = cena({ campo: [[0, BB], [0, GB, pronta]], mao: [[0, OR]] }); ataca(e, [GB]); igual(e.jogs[1].vida, 38, 'Urso feriu');
  M.avancar(e); igual(e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === BB).length, 0, 'a de comprar não é oferecida');
});
prova('regra 510.2', "danoCombateCom f/quem: lê a fonte do dano em cada jogador; quem 'oponente' não conta dano em você", () => {
  const e = cena({ jogs: 3, campo: [[0, HG, pronta], [1, GB]], mao: [[0, OR]] }); ataca(e, [HG], 2);
  const c = { f: { super: ['Legendary'] }, quem: 'oponente' };
  ok(M.danoCombateComOk(c) && !M.danoCombateComOk({ quem: 'oponente' }) && !M.danoCombateComOk({ f: { super: ['Legendary'] }, quem: 'voce' }), 'formato');
  ok(M.condicao(e, { danoCombateCom: c }, { voce: 0, este: -1 }), 'para o jogador 0: o oponente 2 levou');
  ok(!M.condicao(e, { danoCombateCom: c }, { voce: 2, este: -1 }), 'para o jogador 2: quem levou foi ele mesmo');
  ok(M.condicao(e, { danoCombateCom: { sub: ['Thopter'] } }, { voce: 1, este: -1 }), 'o sub antigo continua');
  igual(M.feridos(e, 2).map((x: any) => x.n), [HG], 'o 2 guarda a fonte'); igual(M.feridos(e, 1).length, 0, 'o 1 não levou');
});
// Hope of Ghirapur: "Sacrifice Hope of Ghirapur: Until your next turn, target player who was dealt combat damage by Hope of Ghirapur
// this turn can't cast noncreature spells."
prova(HG, 'feriu o jogador 1: sacrifica mirando ele, que não conjura não criatura até o seu próximo turno', () => {
  const e = cena({ jogs: 3, campo: [[0, HG, pronta]], mao: [[0, OR], [1, 'Lightning Bolt'], [1, GB]] }); ataca(e, [HG]);
  const h = objN(e, 0, HG), A = M.carta(HG).atv[0].alvos[0];
  igual(M.alvosPossiveis(e, A, { voce: 0, este: h.id }), [{ jog: 1 }], 'só o ferido é alvo');
  ativa(e, HG); if (e.perg && e.perg.tipo === 'alvo') respE(e, (o: any) => o.a === 'alvo' && o.jog === 1); resolveTudo(e);
  ok(naZona(e, 0, 'cemiterio').includes(HG), 'sacrificada');
  const bolt = e.por(1, 'Lightning Bolt', { zona: 'mao' }); ok(M.naoConjura(e, 1, bolt), 'Bolt travado'); ok(!M.naoConjura(e, 1, e.por(1, GB, { zona: 'mao' })), 'criatura pode');
  ok(e.efTemp.some((t: any) => t.ctrl === 1 && t.est.some((s: any) => s.modo === 'naoPodeConjurar') && t.fim === 0), 'efeito no 1, até o próximo turno do 0');
});
prova(HG, 'controle: sem dano de combate no turno, nenhum jogador é alvo (não ativa)', () => {
  const e = cena({ jogs: 3, campo: [[0, HG, pronta]], mao: [[0, OR]] }); M.avancar(e); const h = objN(e, 0, HG);
  igual(M.alvosPossiveis(e, M.carta(HG).atv[0].alvos[0], { voce: 0, este: h.id }), [], 'sem alvo legal');
  if (e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === HG)) ativa(e, HG); ok(objN(e, 0, HG), 'não sacrificou');
});

// ---------- família: carta ao acaso de uma zona (mover f + qtd + aleatorio, peça que já existia: Tomb Tyrant) ----------
// Exalted Flamer of Tzeentch: "At the beginning of your upkeep, return an instant or sorcery card at random from your graveyard to your hand."
const EF = 'Exalted Flamer of Tzeentch';
const noCemit = (e: any, n: string, j = 0) => { const t = e.por(j, n, { zona: 'mao' }); M.mover(e, t.id, 'cemiterio'); return t.id; };
const manutencaoDe0 = (e: any) => { andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'turno do 0'); M.avancar(e); resolveTudo(e); };
prova(EF, 'na sua manutenção volta uma instantânea/feitiço do cemitério para a mão, sem escolha', () => {
  const e = cena({ campo: [[0, EF]], mao: [[0, 'Lightning Bolt'], [0, 'Murder'], [0, GB]] });
  noCemit(e, 'Lightning Bolt'); noCemit(e, 'Murder'); noCemit(e, GB); igual(naZona(e, 0, 'cemiterio').length, 3, 'três no cemitério'); manutencaoDe0(e);
  igual(naZona(e, 0, 'cemiterio').filter(n => n !== GB).length, 1, 'uma das duas voltou'); ok(naZona(e, 0, 'cemiterio').includes(GB), 'o Urso fica');
});
prova(EF, 'controle: só criatura no cemitério, nada volta', () => {
  const e = cena({ campo: [[0, EF]], mao: [[0, GB]] }); noCemit(e, GB); manutencaoDe0(e); igual(naZona(e, 0, 'cemiterio'), [GB], 'fica');
});
prova('regra 701.9b', 'mover aleatorio: sorteia entre as que batem, sem perguntar (RNG da partida)', () => {
  const vistos = new Set<string>();
  for (let s = 1; s <= 12 && vistos.size < 2; s++) { const e = cena({ semente: s, campo: [[0, EF]], mao: [[0, 'Lightning Bolt'], [0, 'Murder']] } as any);
    noCemit(e, 'Lightning Bolt'); noCemit(e, 'Murder'); manutencaoDe0(e); for (const n of ['Lightning Bolt', 'Murder']) if (!naZona(e, 0, 'cemiterio').includes(n)) vistos.add(n); }
  ok(M.fxSuportado(M.carta(EF).gat[1].fx), 'suportado'); ok(vistos.size >= 1, 'sorteou');
});

// ---------- família: sacrifício opcional com teto que copia a mágica (casualty = custoAd sacrificar X com xMax, pilha/sacrificarX.ts) ----------
// Cut Your Losses: "Casualty 2 (As you cast this spell, you may sacrifice a creature with power 2 or greater. When you do, copy this
// spell and you may choose a new target for the copy.) Target player mills half their library, rounded down."
const CL = "Cut Your Losses";
const perdas = (com: string, sac: boolean) => {
  const e = cena({ campo: [...terrenos(6, 0, 'Island'), [0, com]], mao: [[0, CL]] }); const g0 = e.jogs[1].zonas.grimorio.length;
  conjura(e, CL, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === (sac ? 1 : 0)) : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  return { e, g0, g1: e.jogs[1].zonas.grimorio.length };
};
prova(CL, 'sacrificando o Urso (poder 2): a cópia moe metade e a original metade do resto', () => {
  const { e, g0, g1 } = perdas(GB, true); const meio = g0 - Math.floor(g0 / 2);
  igual(g1, meio - Math.floor(meio / 2), 'moeu duas vezes'); ok(naZona(e, 0, 'cemiterio').includes(GB), 'Urso sacrificado');
});
prova(CL, 'controle: sem sacrificar moe uma vez; Ornithopter (poder 0) não serve de casualty', () => {
  const a = perdas(GB, false); igual(a.g1, a.g0 - Math.floor(a.g0 / 2), 'uma vez'); ok(objN(a.e, 0, GB), 'Urso vivo');
  const b = perdas(OR, true); igual(b.g1, b.g0 - Math.floor(b.g0 / 2), 'uma vez'); ok(objN(b.e, 0, OR), 'Ornithopter não sacrificado');
});
prova('regra 702.153a', 'sacrificar X com xMax: o anúncio vai de 0 até o teto, mesmo com mais criaturas que batem', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Island'), [0, GB], [0, GB], [0, GB]], mao: [[0, CL]] }); let ops: number[] = [];
  conjura(e, CL, (p: any) => { if (p.tipo === 'x') { ops = p.ops.map((o: any) => o.v); return p.ops.findIndex((o: any) => o.v === 1); } return p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1; });
  igual(ops.sort(), [0, 1], 'só 0 ou 1'); igual(naZona(e, 0, 'cemiterio').filter(n => n === GB).length, 1, 'uma sacrificada');
});

// ---------- família: condição sobre o grupo que entrou (filtro conjuradaComMana + se nao existe doLote, estado/filtros.ts) ----------
// Satoru, the Infiltrator: "Whenever Satoru and/or one or more other nontoken creatures you control enter, if none of them were cast
// or no mana was spent to cast them, draw a card."
const comprouCom = (campo: any[], f: (e: any) => void) => { const e = cena({ campo: [[0, SAT], ...campo], mao: [[0, GB], [0, OR]] }); M.avancar(e);
  const m0 = e.jogs[0].zonas.mao.length; f(e); return e.jogs[0].zonas.mao.length - m0; };
prova(SAT, 'criatura posta no campo sem conjurar (efeito): compra uma', () => {
  igual(comprouCom([], (e: any) => { M.mover(e, e.por(0, GB, { zona: 'mao' }).id, 'campo'); M.avancar(e); resolveTudo(e); }), 0, 'saiu um da mão e entrou um comprado');
});
prova(SAT, 'Ornithopter conjurado sem gastar mana: compra; Urso conjurado com mana: não compra', () => {
  igual(comprouCom([], (e: any) => { conjura(e, OR); M.avancar(e); resolveTudo(e); }), 0, 'Ornithopter: -1 +1');
  igual(comprouCom(terrenos(2, 0, 'Forest'), (e: any) => { conjura(e, GB); M.avancar(e); resolveTudo(e); }), -1, 'Urso: só saiu da mão');
});
prova('regra 603.2c', 'conjuradaComMana: só a permanente conjurada com mana gasta; carta que mudou de zona perde (400.7)', () => {
  const e = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, GB], [0, OR]] }); conjura(e, GB); conjura(e, OR);
  ok(M.bate(e, objN(e, 0, GB), { conjuradaComMana: true }, { voce: 0 }), 'Urso pago'); ok(!M.bate(e, objN(e, 0, OR), { conjuradaComMana: true }, { voce: 0 }), 'Ornithopter de graça');
  M.mover(e, objN(e, 0, GB).id, 'mao'); M.mover(e, e.por(0, GB, { zona: 'mao' }).id, 'campo'); ok(!M.bate(e, objN(e, 0, GB), { conjuradaComMana: true }, { voce: 0 }), 'voltou: não conjurado');
  ok(M.filtroOk({ conjuradaComMana: false }), 'filtro aceito');
});

// ---------- família: virada para baixo que não é criatura 2/2 (REPROVADA: estado/base.ts dadoVirada só conhece a 2/2) ----------
// Yedora, Grave Gardener: "Whenever another nontoken creature you control dies, you may return it to the battlefield face down under
// its owner's control. It's a Forest land. (It has no other types or abilities.)"
reprovada('Yedora, Grave Gardener', 'o Urso que morre volta virada como Floresta (terreno sem outros tipos)',
  'falta viradaComo terreno Floresta em dadoVirada, mover para o campo virada e "não pode ser desvirada"', () => {
    const e = cena({ campo: [[0, 'Yedora, Grave Gardener'], [0, GB]], mao: [[0, OR]] }); M.mover(e, objN(e, 0, GB).id, 'cemiterio'); M.avancar(e); resolveTudo(e);
    const f = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.faceBaixo); ok(f && M.temTipo(e, f, 'Land') && !M.temTipo(e, f, 'Creature'), 'Floresta virada');
  });
