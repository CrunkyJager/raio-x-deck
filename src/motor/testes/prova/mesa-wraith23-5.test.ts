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

// ---------- família: efeito que só começa no próximo turno do jogador alvo (dura proximoTurnoDele: guardado no jogador e ligado
// no começo do turno dele, fx/temporario.ts M.fimProxTurno; "attacks [fonte] if able" = est deveAtacarFonte, combate.ts) ----------
// Gideon Jura: "+2: During target opponent's next turn, creatures that player controls attack Gideon Jura if able."
// Rowan Kenrith: "+2: During target player's next turn, each creature that player controls attacks if able."
// leva o jogo até a declaração de atacantes do jogador 1 e devolve a pergunta (ou null se ele não for perguntado)
const ateAtaqueDo1 = (e: any) => {
  for (let g = 0; g < 400 && !e.fim; g++) {
    const C = e.turno.combate; if (e.turno.ativo === 1 && C && C.atk && C.atk.length) return { ops: [], atk: C.atk };   // declarou sozinho (opção única)
    if (!e.perg) { M.avancar(e); continue; }
    if (e.perg.tipo === 'atacar' && e.perg.j === 1) return e.perg;
    if (e.perg.tipo === 'atacar') { const k = e.perg.ops.findIndex((o: any) => o.a === 'pronto'); M.responder(e, k >= 0 ? k : 0); continue; }
    if (e.turno.n > 4) return null; M.responder(e, 0);
  }
  return null;
};
const comPw = (pw: string, usa: boolean) => {
  const e = cena({ campo: [[0, pw], [1, 'Grizzly Bears']], mao: [[0, 'Forest']] });
  objN(e, 0, pw).marc.loyalty = 6; M.avancar(e);
  if (usa) { ativa(e, pw, 0); alvoJog(e, 1); resolveTudo(e); }
  objN(e, 1, 'Grizzly Bears').doente = false; return e;
};
// sem bloqueio, o Urso (2/2) do oponente bate no Gideon: lealdade 8 → 6 e a vida do jogador fica
const turnoDo1 = (e: any) => { for (let g = 0; g < 400 && !e.fim && !(e.turno.ativo === 0 && e.turno.n > 2); g++) {
  if (!e.perg) { M.avancar(e); continue; } const k = e.perg.ops.findIndex((o: any) => o.a === 'pronto'); M.responder(e, k >= 0 ? k : 0); } };
prova('Gideon Jura', '+2: no próximo turno do oponente alvo, as criaturas dele têm de atacar o Gideon', () => {
  const e = comPw('Gideon Jura', true); igual(objN(e, 0, 'Gideon Jura').marc.loyalty, 8, '6 + 2');
  ok(!(e.efTemp || []).some((t: any) => t.est.some((s: any) => s.modo === 'deveAtacarFonte')), 'no meu turno ainda não vale');
  const v0 = e.jogs[0].vida; turnoDo1(e);
  igual(objN(e, 0, 'Gideon Jura').marc.loyalty, 6, 'o Urso atacou o Gideon'); igual(e.jogs[0].vida, v0, 'e não o jogador');
  ok(!(e.efTemp || []).some((t: any) => t.est.some((s: any) => s.modo === 'deveAtacarFonte')), 'acabou no fim do turno dele');
});
prova('Gideon Jura', 'controle: sem o +2, o Urso do oponente pode não atacar ou atacar o jogador', () => {
  const p = ateAtaqueDo1(comPw('Gideon Jura', false)); ok(p, 'chegou no ataque');
  ok(p.ops.some((o: any) => o.a === 'pronto'), 'pode não atacar'); ok(p.ops.some((o: any) => o.a === 'atacar' && o.jog === 0), 'pode atacar o jogador');
});
prova('Rowan Kenrith', '+2: no próximo turno do jogador alvo, cada criatura dele ataca se puder (qualquer alvo)', () => {
  const e = comPw('Rowan Kenrith', true); const p = ateAtaqueDo1(e); ok(p, 'chegou no ataque do oponente');
  ok(!p.ops.some((o: any) => o.a === 'pronto'), 'tem de atacar'); ok(p.ops.some((o: any) => o.a === 'atacar' && o.jog === 0), 'pode atacar o jogador');
});
prova('Rowan Kenrith', 'controle: sem o +2, o oponente pode não atacar', () => {
  const p = ateAtaqueDo1(comPw('Rowan Kenrith', false)); ok(p && p.ops.some((o: any) => o.a === 'pronto'), 'pode não atacar');
});
prova('regra 611.2b', 'dura proximoTurnoDele: guardado no jogador, liga no começo do turno dele e acaba no fim desse turno', () => {
  const e = cena({ campo: [[0, 'Rowan Kenrith']] }); const t0 = (e.efTemp || []).length;
  const f = { op: 'efeitoTemporario', quem: 'alvoJogador', dura: 'proximoTurnoDele', est: [{ modo: 'deveAtacar', afeta: { tipo: ['Creature'], ctrl: 'voce' } }] } as any;
  ok(M.fxSuportado([f]), 'formato'); ok(!M.fxSuportado([{ ...f, quem: undefined }]), 'sem jogador alvo não');
  M.fimProxTurno(e, 0); igual((e.efTemp || []).length, t0, 'nada guardado, nada liga');
  (e.jogs[1] as any).efAdiado = [{ ctrl: 1, est: f.est, subst: [], gat: [], n: 'x', este: null, ids: null, fim: 'turno', ts: 1 }];
  M.fimProxTurno(e, 0); igual((e.efTemp || []).length, t0, 'turno de outro jogador: não liga');
  M.fimProxTurno(e, 1); igual((e.efTemp || []).length, t0 + 1, 'turno dele: liga'); igual((e.efTemp as any).at(-1).fim, 'turno', 'acaba no fim do turno');
  igual((e.jogs[1] as any).efAdiado.length, 0, 'saiu da espera');
});

// ---------- família: mana livre que torna inanulável a mágica em que é gasta, se ela bater num filtro (op mana naoAnulavelSe;
// mana-plano.ts extraMana: a Cavern of Souls já fazia isso só com a mana restrita, so + naoAnulavel) ----------
// Boseiju, Who Shelters All: "{T}, Pay 2 life: Add {C}. If that mana is spent on an instant or sorcery spell, that spell can't be countered."
// controle extra: com Island no lugar do Boseiju a Impulse é anulada (o que a protege é a mana dele)
const contraBoseiju = (magia: string, outra: string, fonte = 'Boseiju, Who Shelters All') => {
  const e = cena({ campo: [[0, fonte], [0, outra], [1, 'Island'], [1, 'Island']], mao: [[0, magia]] });
  e.por(1, 'Counterspell', { zona: 'mao' }); M.avancar(e); conj(e, magia); const v0 = e.jogs[0].vida;
  for (let g = 0; e.perg && e.perg.j !== 1 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  const contra = !!e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Counterspell');
  if (contra) { const k = e.perg!.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Counterspell'); M.responder(e, k); }
  resolveTudo(e); return { e, v0 };
};
prova('Boseiju, Who Shelters All', '{C} gasto na instantânea (Impulse {1}{U}): o Counterspell do oponente não a anula; paga 2 de vida', () => {
  const { e } = contraBoseiju('Impulse', 'Island');
  igual(e.jogs[0].zonas.mao.length, 1, 'Impulse resolveu: uma das quatro do topo veio para a mão');
  igual(e.jogs[0].vida, 38, 'pagou 2 de vida');
});
prova('Boseiju, Who Shelters All', 'controle: gasto numa criatura (Grizzly Bears), a criatura é anulada', () => {
  const { e } = contraBoseiju('Grizzly Bears', 'Forest'); ok(naZona(e, 1, 'cemiterio').includes('Counterspell'), 'o oponente anulou'); ok(naZona(e, 0, 'cemiterio').includes('Grizzly Bears'), 'anulado');
});
prova('Boseiju, Who Shelters All', 'controle: Impulse paga com duas Ilhas é anulada pelo Counterspell', () => {
  const { e } = contraBoseiju('Impulse', 'Island', 'Island'); igual(e.jogs[0].zonas.mao.length, 0, 'anulada: nada na mão');
  ok(naZona(e, 1, 'cemiterio').includes('Counterspell'), 'o oponente anulou');
});

// ---------- família: "shares a permanent type with it" no gatilho de entrar (filtro tipoCartaEmComum 'doEvento', estado/tipos-comum.ts) ----------
// Cloudstone Curio: "Whenever a nonartifact permanent you control enters, you may return another permanent you control that
// shares a permanent type with it to its owner's hand."
const CC = 'Cloudstone Curio';
const curio = (magia: string, terreno: string) => {
  const e = cena({ campo: [[0, CC], [0, 'Grizzly Bears'], [0, 'Forest'], [0, terreno]], mao: [[0, magia]] });
  M.avancar(e); conj(e, magia); const vistos: string[] = [];
  resolveTudo(e, (p: any) => { if (p.tipo === 'talvez') return 0;
    const k = p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id] && e.objs[o.id].zona === 'campo' && o.a !== 'ativar' && o.a !== 'mana');
    if (k >= 0) { p.ops.forEach((o: any) => o.id !== undefined && e.objs[o.id] && vistos.push(e.objs[o.id].n)); return k; } return -1; });
  return { e, vistos };
};
prova(CC, 'entra uma criatura não artefato (Llanowar Elves): pode devolver outra criatura sua (o Urso) à mão', () => {
  const { e, vistos } = curio('Llanowar Elves', 'Forest');
  ok(naZona(e, 0, 'mao').includes('Grizzly Bears'), 'Urso voltou à mão'); ok(noCampo(e, 0).includes('Llanowar Elves'), 'o Elfo fica');
  ok(!vistos.includes('Forest') && !vistos.includes(CC), 'terreno e o Curio não compartilham tipo com a criatura: ' + vistos);
});
prova(CC, 'controle: artefato entrando (Sol Ring) não dispara; o Urso fica', () => {
  const { e } = curio('Sol Ring', 'Wastes'); ok(noCampo(e, 0).includes('Grizzly Bears'), 'Urso no campo'); ok(noCampo(e, 0).includes('Sol Ring'), 'Sol Ring entrou');
});
prova('regra 205.2a', "tipoCartaEmComum 'doEvento': compara com o objeto do evento e nunca o aceita a ele mesmo", () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Llanowar Elves'], [0, 'Forest']] });
  const [u, l, f] = ['Grizzly Bears', 'Llanowar Elves', 'Forest'].map(n => objN(e, 0, n)); const ctx = { voce: 0, ev: { ev: 'zona', id: l.id } } as any;
  const q = { tipoCartaEmComum: 'doEvento' } as any;
  ok(M.bate(e, u, q, ctx), 'o Urso é criatura como o Elfo'); ok(!M.bate(e, f, q, ctx), 'a Floresta não'); ok(!M.bate(e, l, q, ctx), 'o próprio Elfo não');
});
