// src/motor/testes/casos-familias.test.ts — casos de REGRA das famílias consertadas pelo WRAITHSEER (16/12): cada peça
// nova do motor com uma carta de exemplo que não é a reprovada (a reprovada tem o caso dela na prova do lote).
import { test, expect } from 'vitest';
import { cena, M, conj, resolveTudo, naZona, andaAte, podeConjurar, respE, noCampo, objN, ate, atacaCom, fecha } from './prova/ajuda';

const meuProximo = (e: any) => { andaAte(e, 'manutencao'); andaAte(e, 'principal1'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); };
const ofertas = (e: any) => { e.perg = null; M.avancar(e); return (e.perg?.ops || []).filter((o: any) => o.a === 'conjurar').map((o: any) => e.objs[o.id].n); };

// 611.2b: "until the end of your next turn" (dura fimProximoTurnoSeu) vale o próximo turno seu INTEIRO e acaba na limpeza
// dele; "until your next turn" (proximoTurnoSeu) acaba no começo
test('611.2b — até o fim do seu próximo turno: Reckless Impulse (jogar do exílio) e Single Combat (proibição)', () => {
  const e = cena({ campo: Array(4).fill([0, 'Mountain']), mao: [[0, 'Reckless Impulse'], [0, 'Ornithopter']] });
  e.por(0, 'Lightning Bolt', { zona: 'grimorio' }); e.por(0, 'Shock', { zona: 'grimorio' });
  M.avancar(e); conj(e, 'Reckless Impulse'); resolveTudo(e);
  expect(naZona(e, 0, 'exilio').sort()).toEqual(['Lightning Bolt', 'Shock']);
  meuProximo(e); expect(ofertas(e)).toContain('Shock');   // ainda no meu próximo turno
  meuProximo(e); expect(ofertas(e)).not.toContain('Shock');   // depois do fim dele: acabou
  const s = cena({ campo: [...Array(5).fill([0, 'Plains']), [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Single Combat'], [0, 'Grizzly Bears'], [0, 'Ornithopter']] });
  expect(podeConjurar(s, 'Grizzly Bears')).toBe(true); M.avancar(s); conj(s, 'Single Combat'); resolveTudo(s);   // controle
  meuProximo(s); expect(podeConjurar(s, 'Grizzly Bears')).toBe(false);   // no meu próximo turno ainda não
  meuProximo(s); s.perg = null as any; expect(podeConjurar(s, 'Grizzly Bears')).toBe(true);
});

// 702.29 + 107.3: o gatilho "quando você ciclar esta carta" que fala de X usa o X pago no custo de ciclar (evento cicla com xPago)
test('702.29 — ciclar {X}: o gatilho de ciclar usa o X pago (Valor\'s Flagship: X Pilotos)', () => {
  const cicla = (x: number) => {
    const e = cena({ campo: Array(3 + x).fill([0, 'Plains']), mao: [[0, "Valor's Flagship"], [0, 'Ornithopter']] }); M.avancar(e);
    respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === "Valor's Flagship" && e.objs[o.id].zona === 'mao');
    resolveTudo(e, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === x) : -1);
    return noCampo(e, 0).filter(n => n !== 'Plains');
  };
  expect(cicla(2).length).toBe(2); expect(cicla(0).length).toBe(0);
});

// 702.150a: completado — cada {H} pago com 2 de vida tira 2 da lealdade com que entra (kw completado; o pagamento grava firVida)
test('702.150a — completado: Jace, the Perfected Mind com {U/P} em vida entra com 3; pago com mana, 5', () => {
  const joga = (ilhas: number) => {
    const e = cena({ campo: Array(ilhas).fill([0, 'Island']), mao: [[0, 'Jace, the Perfected Mind'], [0, 'Ornithopter']] });
    M.avancar(e); conj(e, 'Jace, the Perfected Mind'); resolveTudo(e);
    const j = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.n === 'Jace, the Perfected Mind');
    return [j?.marc.loyalty, e.jogs[0].vida];
  };
  expect(joga(3)).toEqual([3, 38]); expect(joga(4)).toEqual([5, 40]);
});
// 111.10 + 613.1d: "becomes a Treasure artifact with '{T}, Sacrifice…' and loses all other card types and abilities" — a
// habilidade é a da ficha predefinida do subtipo (animar tiraTudo + sub Treasure): o Tesouro do oponente dá mana a ele
test('111.10 — vira Tesouro (animar tiraTudo, sub Treasure): perde o resto e dá mana de qualquer cor', () => {
  const e = cena({ campo: [[0, "Vraska, Betrayal's Sting", { obj: { marc: { loyalty: 6 } } }], [1, 'Colossal Dreadmaw']], mao: [[0, 'Ornithopter']] });
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === "Vraska, Betrayal's Sting" && o.k === 1);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Colossal Dreadmaw') : -1);
  const d = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.n === 'Colossal Dreadmaw')!;
  expect(M.temTipo(e, d, 'Creature')).toBe(false); expect(M.dadoDe(e, d).sub).toContain('Treasure'); expect(M.temKw(e, d, 'atropelar')).toBe(false);
  expect(M.fontesDeMana(e, 1).some((f: any) => f.id === d.id && f.pacotes.length === 5)).toBe(true);
});

// 603.2c + 509.3g: "Whenever one or more creatures an opponent controls attack you and aren't blocked" — gatilho naoBloqueada em
// grupo (uma vez pelo lote) só quando o atacado é você (defensor 'voce'); "that player" = quem controla o atacante (controladorDoEvento)
test('509.3g — uma ou mais criaturas do oponente atacam você sem bloqueio (Coveted Jewel): uma vez só; bloqueada, nada', () => {
  const ataca = (atacantes: string[], bloqueia: boolean) => {
    const e = cena({ campo: [[0, 'Coveted Jewel', { virada: true }], [0, 'Wall of Stone'], ...atacantes.map(n => [1, n])], mao: [[0, 'Ornithopter']] }); e.turno.ativo = 1;
    const g = e.jogs[1].zonas.grimorio.length;
    andaAte(e, 'principal2', (p: any) => p.tipo !== 'bloquear' ? -1
      : p.ops.findIndex((o: any) => bloqueia ? o.a === 'bloquear' && e.objs[o.id].n === 'Wall of Stone' : o.a === 'pronto'));
    return [g - e.jogs[1].zonas.grimorio.length, noCampo(e, 1).includes('Coveted Jewel')];
  };
  expect(ataca(['Hill Giant', 'Gray Ogre'], false)).toEqual([3, true]);   // dois sem bloqueio: um disparo, três cartas
  expect(ataca(['Hill Giant'], true)).toEqual([0, false]);   // bloqueado: nada
});

// 701.16 + 608.2c: "may reveal a land card and/or an instant or sorcery card" — cavar umDeCada com f.ou: cada filtro do ou é
// uma vaga ({tipo:['Instant','Sorcery']} é uma só); cada jogador escolhe do próprio topo (quem cadaJogador)
test('701.16 — um terreno e/ou uma instantânea/feitiço (Explore the Vastlands): duas instantâneas não cabem', () => {
  const e = cena({ campo: Array(3).fill([0, 'Plains']), mao: [[0, 'Wandering Archaic'], [0, 'Ornithopter']] });
  for (const n of ['Hill Giant', 'Shock', 'Lightning Bolt', 'Island', 'Mountain']) e.por(0, n, { zona: 'grimorio' });   // topo: Mountain
  const vistas: string[][] = [];
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Wandering Archaic' && o.face === 0);
  resolveTudo(e, (p: any) => {
    if (p.tipo !== 'cavar' || p.j !== 0) return -1;
    vistas.push(p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n));
    for (const n of ['Lightning Bolt', 'Mountain']) { const k = p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === n); if (k >= 0) return k; }
    return -1;
  });
  expect(naZona(e, 0, 'mao').sort()).toEqual(['Lightning Bolt', 'Mountain', 'Ornithopter']);
  expect(vistas.flat()).not.toContain('Hill Giant');   // criatura não é opção
  expect(vistas[0]).toContain('Shock'); expect(vistas[1]).not.toContain('Shock'); expect(vistas[1]).toContain('Mountain');   // depois do Raio, só terreno
  expect(e.jogs[0].vida).toBe(43); expect(e.jogs[1].vida).toBe(43);
});

// 608.2d: "each player secretly chooses a number" — op numeroSecreto (as escolhas entram juntas no fim), quem numMaior /
// numNaoMenor e a conta {de:'escolhido', o:'maior'}; com três jogadores, o empate no maior fere os dois
test('608.2d — número em segredo (Wheel of Misfortune, 3 jogadores): 0, 5 e 5', () => {
  const e = cena({ jogs: 3, campo: Array(3).fill([0, 'Mountain']), mao: [[0, 'Wheel of Misfortune'], [0, 'Ornithopter']] });
  e.por(1, 'Shock', { zona: 'mao' }); e.por(2, 'Shock', { zona: 'mao' });
  M.avancar(e); conj(e, 'Wheel of Misfortune');
  resolveTudo(e, (p: any) => p.tipo === 'numero' ? p.ops.findIndex((o: any) => o.v === [0, 5, 5][p.j]) : -1);
  expect(e.jogs.map((J: any) => J.vida)).toEqual([40, 35, 35]);
  expect(e.jogs.map((J: any) => J.zonas.mao.length)).toEqual([1, 7, 7]);   // eu (o menor) guardo o Ornithopter
});

// 502.3: "doesn't untap during its controller's untap step" vale de qualquer fonte no campo, pela mesma leitura de afeta das
// camadas: 'equipada' (Aura: Dance of the Dead) e filtro (Intruder Alarm do OPONENTE trava a minha criatura); o resto desvira
test('502.3 — naoDesvira com afeta equipada e filtro: a criatura encantada e as criaturas sob o Alarme do outro não desviram', () => {
  const e = cena({ campo: [[0, 'Dance of the Dead'], [0, 'Grizzly Bears', { virada: true }], [0, 'Hill Giant', { virada: true }], [0, 'Forest', { virada: true }]] });
  const D = objN(e, 0, 'Dance of the Dead'), u = objN(e, 0, 'Grizzly Bears'), h = objN(e, 0, 'Hill Giant'), f = objN(e, 0, 'Forest');
  D.anexo = { id: u.id, ts: u.ts }; e.vCamada = (e.vCamada || 0) + 1;
  M.desvirarPermanentes(e, 0);
  expect([u.virada, h.virada, f.virada]).toEqual([true, false, false]);   // só a encantada segue virada
  const g = cena({ campo: [[1, 'Intruder Alarm'], [0, 'Hill Giant', { virada: true }], [0, 'Forest', { virada: true }]] });
  M.desvirarPermanentes(g, 0);
  expect([objN(g, 0, 'Hill Giant').virada, objN(g, 0, 'Forest').virada]).toEqual([true, false]);   // o Alarme é dele e trava a minha
});

// 603.2c + 608.2h: "whenever one or more … enter, … that much/that many" — a conta {de:'evento', o:'quantos'} de um gatilho em
// grupo é o lote inteiro que entrou na mesma ação (ev.lote), não 1; fora de grupo segue ev.n (descarte/moer) ou 1
test('603.2c — gatilho em grupo conta o lote: três Tesouros juntos (Inspired Tinkering) = 3 de dano do Ingenious Artillerist', () => {
  const e = cena({ campo: [[0, 'Ingenious Artillerist'], ...Array(5).fill([0, 'Mountain'])], mao: [[0, 'Inspired Tinkering'], [0, 'Ornithopter']] });
  M.avancar(e); conj(e, 'Inspired Tinkering'); resolveTudo(e);
  expect(noCampo(e, 0).filter(n => n === 'Treasure').length).toBe(3);
  expect(e.jogs[1].vida).toBe(37);   // um disparo, 3 de dano
  const q = (ev: any) => M.qtdDe(e, { conta: { de: 'evento', o: 'quantos' } }, { voce: 0, ev, lki: {}, alvos: [], ilegal: {} } as any);
  expect([q({ ev: 'entra', id: 1, lote: [{ id: 1 }, { id: 2 }] }), q({ ev: 'descartaGrupo', n: 4 }), q({ ev: 'entra', id: 1 })]).toEqual([2, 4, 1]);
});

// 613.4b × 611.2c: "becomes a creature with 'This creature's power and toughness are each equal to …'" dá uma habilidade
// (camada 7b) cuja conta é relida sempre (animar ptVivo); sem ptVivo o número fica o da resolução. Svogthos: antes morria 0/0
test('613.4b — animar ptVivo: Svogthos, the Restless Tomb vira criatura X/X e acompanha o cemitério', () => {
  const S = 'Svogthos, the Restless Tomb';
  const e = cena({ campo: [[0, S], ...Array(3).fill([0, 'Swamp']), ...Array(2).fill([0, 'Forest'])], mao: [[0, 'Ornithopter']] });
  e.por(0, 'Hill Giant', { zona: 'cemiterio' }); e.por(0, 'Grizzly Bears', { zona: 'cemiterio' }); e.por(0, 'Forest', { zona: 'cemiterio' });
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === S && o.k === 1); resolveTudo(e);
  const s = objN(e, 0, S); expect(s && M.temTipo(e, s, 'Creature')).toBe(true);
  expect([M.poder(e, s), M.resistencia(e, s)]).toEqual([2, 2]);   // duas criaturas no cemitério (a Floresta não conta)
  e.por(0, 'Gray Ogre', { zona: 'cemiterio' }); expect([M.poder(e, s), M.resistencia(e, s)]).toEqual([3, 3]);   // relido
});

// 608.2c: "put a counter on a creature you control. It gains …" — o "It" é a permanente escolhida sem alvo pelo efeito anterior
// (em {um}); o em 'anterior' passa a ler a escolhida, não só o que foi movido. Antes o segundo efeito não achava ninguém
test('608.2c — em anterior depois de em {um}: a criatura escolhida (a 2ª de duas) recebe o marcador e ganha voar; a outra não', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Hill Giant'], [0, 'Forest']], mao: [[0, 'Ornithopter']] });
  const urso = objN(e, 0, 'Grizzly Bears'), gig = objN(e, 0, 'Hill Giant'), ctx: any = { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } };
  const escolhe = (_j: number, _t: string, ops: any[]) => ops.find((o: any) => o.id === gig.id) || ops[0];
  M.executar(e, { op: 'marcador', em: { um: { tipo: ['Creature'], zona: 'campo', ctrl: 'voce' } }, tipoMarc: '+1/+1', qtd: 1 } as any, ctx, escolhe);
  M.executar(e, { op: 'modificar', em: 'anterior', kw: [{ k: 'voar' }], dura: 'fimDoTurno' } as any, ctx, escolhe);
  expect([(gig.marc as any)?.['+1/+1'] || 0, M.temKw(e, gig, 'voar')]).toEqual([1, true]);
  expect([(urso.marc as any)?.['+1/+1'] || 0, M.temKw(e, urso, 'voar')]).toEqual([0, false]);
});

// 702.96b: na sobrecarga só "alvo" vira "cada" — repete-se até o último efeito que fala do alvo; "Exile Mizzix's Mastery"
// fica depois, uma vez. 608.2: a mágica que sai da pilha no meio da resolução termina de resolver (o processo guarda o pil).
// Antes a cópia (Chandra, Hope's Beacon) se exilava na 1ª carta e a pergunta da 2ª quebrava o Worker (banco de 30, Vivi)
test("702.96b — sobrecarga repete só o que fala do alvo: cópia da Mizzix's Mastery com dois cards no cemitério resolve inteira", () => {
  const MM = "Mizzix's Mastery", nf = M.fxSobrecarga(M.carta(MM), M.carta(MM).fx);
  expect(nf.map((f: any) => f.op)).toEqual(['repetirCada', 'mover']);   // exilar + jogar por card; exilar-se uma vez
  const e = cena({ campo: [[0, "Chandra, Hope's Beacon"], ...Array(8).fill([0, 'Mountain'])], mao: [[0, MM], [0, 'Ornithopter']] });
  e.por(0, 'Lightning Bolt', { zona: 'cemiterio' }); e.por(0, 'Divination', { zona: 'cemiterio' });
  const mao0 = e.jogs[0].zonas.mao.length; M.avancar(e); conj(e, MM); respE(e, (o: any) => !!o.v?.sobrecarga);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1);
  expect(naZona(e, 0, 'exilio').sort()).toEqual(['Divination', 'Lightning Bolt', MM]);
  expect([e.jogs[1].vida, e.jogs[0].zonas.mao.length - mao0]).toEqual([37, 1]);   // pela cópia: Raio e Divination (−1 da Mastery +2)
});

// 605.1a + 700.2: habilidade de mana modal ("choose one — …", ou a cor escrita como um modo por cor: Nyx Lotus) — escolher o
// modo é parte de ativar, sem pilha; cada modo só de mana vira os seus pacotes (quem paga escolhe). Antes o pacotesDe recusava
// qualquer efeito que não fosse 'mana' e a fonte sumia do plano. Modo com outro efeito continua fora (a fonte não paga)
const pacs = (e: any, o: any, fx: any[]) => (M.pacotesDe(e, o, { custo: { virar: true }, deMana: true, fx } as any) || []).map((p: any) => M.fmtMana(p)).sort();
test('605.1a — família "mana modal": cada modo só de mana é um pacote (CC ou uma de qualquer cor); modo que faz outra coisa fica fora', () => {
  const e = cena({ campo: [[0, 'Ornithopter'], [0, 'Grizzly Bears']], mao: [[0, 'Ornithopter']] }); const o = objN(e, 0, 'Ornithopter');
  expect(pacs(e, o, [{ op: 'modal', escolhe: { min: 1, max: 1 }, modos: [[{ op: 'mana', prod: ['C'], qtd: 2 }], [{ op: 'mana', prod: 'qualquer', qtd: 1 }]] }]))
    .toEqual(['B', 'CC', 'G', 'R', 'U', 'W']);
  // a quantidade de cada modo é contada na hora (criaturas suas: Ornitóptero e Urso = 2)
  const qtd = { conta: { de: { f: { tipo: ['Creature'], ctrl: 'voce', zona: 'campo' } }, o: 'quantos' } };
  expect(pacs(e, o, [{ op: 'modal', modos: [[{ op: 'mana', prod: ['G'], qtd }], [{ op: 'mana', prod: ['R'], qtd: 1 }]] }])).toEqual(['GG', 'R']);
  // controle: modo com efeito que não é mana (comprar) não é habilidade que o plano resolve
  expect(M.pacotesDe(e, o, { custo: { virar: true }, deMana: true, fx: [{ op: 'modal', modos: [[{ op: 'mana', prod: ['C'], qtd: 1 }], [{ op: 'comprar', quem: 'voce', qtd: 1 }]] }] } as any)).toBeNull();
});

// família "mana em quantidade por contagem" (WRAITHSEER nuvem 17/12): a conta da quantidade é lida na hora de ativar, com o
// estado atual. Gaea's Cradle (criaturas suas), Priest of Titania (Elfos no campo, de todos), Elvish Archdruid (Elfos seus),
// Karametra's Acolyte (devoção ao verde), Nykthos (cor escolhida), Avatar Kyoshi (X de UMA cor: 'qualquer' com qtd é uma cor só)
const maxDe = (e: any, n: string) => Math.max(0, ...M.fontesDeMana(e, 0).concat(M.filtrosDeMana(e, 0)).filter((x: any) => e.objs[x.id].n === n)
  .flatMap((x: any) => x.pacotes).map((p: any) => M.somaMana(p)));
test('família "mana por contagem": Cradle, Priest, Archdruid, Acolyte e Nykthos contam na hora; Kyoshi dá X de uma cor só', () => {
  const cria = (n: string, extra: any[] = []) => { const e = cena({ campo: [[0, n], ...extra], mao: [[0, 'Ornithopter']] }); for (const id of e.campo) e.objs[id].doente = false; return e; };
  expect(maxDe(cria("Gaea's Cradle", [[0, 'Llanowar Elves'], [0, 'Grizzly Bears'], [1, 'Hill Giant']]), "Gaea's Cradle")).toBe(2);   // o Gigante dele não conta
  expect(maxDe(cria('Priest of Titania', [[0, 'Llanowar Elves'], [1, 'Llanowar Elves']]), 'Priest of Titania')).toBe(3);   // "on the battlefield": os Elfos dele contam
  expect(maxDe(cria('Elvish Archdruid', [[0, 'Llanowar Elves'], [1, 'Llanowar Elves']]), 'Elvish Archdruid')).toBe(2);   // "you control": só os meus
  expect(maxDe(cria("Karametra's Acolyte", [[0, 'Llanowar Elves'], [1, 'Llanowar Elves']]), "Karametra's Acolyte")).toBe(2);   // {3}{G}: devoção 1 + o meu Llanowar 1 (o dele não)
  expect(maxDe(cria('Nykthos, Shrine to Nyx', [[0, 'Llanowar Elves'], [0, 'Forest'], [0, 'Forest']]), 'Nykthos, Shrine to Nyx')).toBe(1);   // devoção verde 1
  const k = cena({ campo: [[0, 'The Legend of Kyoshi', { face: 0 }], [0, 'Hill Giant']], mao: [[0, 'Ornithopter']] }); const ky = objN(k, 0, 'The Legend of Kyoshi');
  ky.face = 1; ky.doente = false; const ps = M.fontesDeMana(k, 0).filter((x: any) => x.id === ky.id).flatMap((x: any) => x.pacotes).map((p: any) => M.fmtMana(p));
  expect(ps.sort()).toEqual(['BBBBB', 'GGGGG', 'RRRRR', 'UUUUU', 'WWWWW']);   // maior poder: a própria Kyoshi 5/4; nunca misturado
});

// Battlefront (The Beacon of Kahless): "Add an amount of mana of that color equal to the number of opponents you attacked this
// turn" — conta nova de 'turno' oponentesAtacadosNoTurno: o histórico do turno (e.turno.ataques), não só o combate em curso
// (o oponentesAtacados do corpo-a-corpo some no fim do combate). Antes estava em 'falta'
test('família "mana por contagem" — oponentes atacados neste turno: a Baliza dá 0 antes de atacar e 1 da cor escolhida depois', () => {
  const e = cena({ campo: [[0, 'The Beacon of Kahless'], [0, 'Grizzly Bears']], mao: [[0, 'Ornithopter']] }); objN(e, 0, 'Grizzly Bears').doente = false;
  const bat = () => M.fontesDeMana(e, 0).filter((x: any) => x.k === 1 && e.objs[x.id].n === 'The Beacon of Kahless');
  expect(bat().length).toBe(0);   // controle: sem atacar, a Battlefront não dá mana
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar'); andaAte(e, 'principal2');
  expect(e.jogs[1].vida).toBe(38);
  expect(bat().flatMap((x: any) => x.pacotes).map((p: any) => M.fmtMana(p)).sort()).toEqual(['B', 'G', 'R', 'U', 'W']);
});

// 702.11 × 702.18: hexproof (antimagia) só barra o oponente; shroud (manto) barra todo mundo, inclusive o dono
// (família "hexproof × shroud": Valgavoth's Lair, Argothian Enchantress, Wall of Denial estavam trocados no banco)
test('702.18 — manto: nem o dono mira a Argothian Enchantress (Giant Growth não é oferecido); hexproof deixa (Valgavoth\'s Lair)', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Argothian Enchantress']], mao: [[0, 'Giant Growth'], [0, 'Ornithopter']] });
  expect(M.temKw(e, objN(e, 0, 'Argothian Enchantress'), 'manto')).toBe(true);
  expect(podeConjurar(e, 'Giant Growth')).toBe(false);   // só ela de criatura: sem alvo legal
  const h = cena({ campo: [[0, 'Plains'], [0, 'Plains'], [0, "Valgavoth's Lair"]], mao: [[0, 'Disenchant'], [0, 'Ornithopter']] });
  expect(podeConjurar(h, 'Disenchant')).toBe(true);
});

// "spell" no filtro (tipo 'Spell'; família "Spell não é tipo de carta"): a mágica na pilha ou a carta não terreno sendo
// conjurada. O filtro procurava "Spell" nos tipos da carta e nunca casava: Helm of Awakening não descontava e a Mystic
// Forge não oferecia a mágica incolor não artefato do topo.
test('filtro tipo Spell — Mystic Forge conjura a instantânea incolor do topo (Eldritch Immunity); terreno não é mágica', () => {
  const e = cena({ campo: [[0, 'Mystic Forge'], [0, 'Wastes'], [0, 'Grizzly Bears']] });
  e.por(0, 'Eldritch Immunity', { zona: 'grimorio' });
  expect(podeConjurar(e, 'Eldritch Immunity')).toBe(true);
  const s = cena({ campo: [[0, 'Mystic Forge'], [0, 'Wastes'], [0, 'Grizzly Bears']], mao: [[0, 'Ornithopter']] });
  s.por(0, 'Lightning Bolt', { zona: 'grimorio' }); expect(podeConjurar(s, 'Lightning Bolt')).toBe(false);   // colorida não
});

// 107.4f (família "phyrexiano fora da conjuração"): o custo de atacar/bloquear e o "a menos que pague" usam planoPagar —
// prefere mana e paga em 2 de vida só o phyrexiano que falta (antes o plano não aceitava vida: sem Planície, não atacava)
test('107.4f — imposto de ataque {W/P} (Norn\'s Annex): dois atacantes e uma Planície = Planície + 2 de vida', () => {
  const e = cena({ campo: [[1, "Norn's Annex"], [0, 'Grizzly Bears'], [0, 'Hill Giant'], [0, 'Plains']] });
  for (const n of ['Grizzly Bears', 'Hill Giant']) objN(e, 0, n).doente = false;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); atacaCom(e, objN(e, 0, 'Hill Giant')); fecha(e, 'atacar');
  expect(e.perg?.tipo).toBe('custoCombate'); M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'pagar')); andaAte(e, 'principal2');
  expect(e.jogs[0].vida).toBe(38);   // um {W/P} em vida, o outro com a Planície
  expect(objN(e, 0, 'Plains').virada).toBe(true); expect(e.jogs[1].vida).toBe(35);
});

// 508.1d (família "imposto contra planeswalker"): "can't attack you or planeswalkers you control unless" = ataqueCusta com
// contra {jog: 'voce', f: planeswalker seu}; trava Oracle em trava-oraculo.test.ts
test('508.1d — Sphere of Safety taxa também o ataque ao planeswalker do dono', () => {
  const pw = cena({ campo: [[1, 'Sphere of Safety'], [1, 'Elspeth, Knight-Errant'], [0, 'Grizzly Bears'], [0, 'Plains']] });
  objN(pw, 0, 'Grizzly Bears').doente = false; ate(pw, 'atacar');
  atacaCom(pw, objN(pw, 0, 'Grizzly Bears'), { o: objN(pw, 1, 'Elspeth, Knight-Errant').id }); fecha(pw, 'atacar');
  expect(pw.perg?.tipo).toBe('custoCombate');   // um encantamento: {1}
});

// 107.4f + 601.2g (família "phyrexiano: a escolha é de quem paga"): o plano automático gasta a vida que dá; quando dá para
// pagar com menos vida, pergunta 'vidaFir' (do menor total de vida ao maior). Dismember {1}{B/P}{B/P} com três Pântanos:
// mana, 2 de vida ou 4 de vida; o básico paga com mana, e quem escolhe 4 de vida vira só um Pântano
test('107.4f — Dismember com três Pântanos: pergunta mana/2/4 de vida e paga o que foi escolhido', () => {
  const joga = (esc: (p: any) => number) => {
    const e = cena({ campo: [...Array(3).fill([0, 'Swamp']), [1, 'Hill Giant']], mao: [[0, 'Dismember'], [0, 'Ornithopter']] }); const vs: number[][] = [];
    M.avancar(e); conj(e, 'Dismember'); resolveTudo(e, (p: any) => { if (p.tipo === 'vidaFir') { vs.push(p.ops.map((o: any) => o.v)); return esc(p); } return -1; });
    return { vida: e.jogs[0].vida, virados: e.campo.filter((i: number) => e.objs[i].n === 'Swamp' && e.objs[i].virada).length, vs, gigante: noCampo(e, 1).includes('Hill Giant') };
  };
  const mana = joga(() => 0); expect(mana.vs).toEqual([[0, 2, 4]]); expect([mana.vida, mana.virados, mana.gigante]).toEqual([40, 3, false]);
  const vida = joga((p: any) => p.ops.findIndex((o: any) => o.v === 4)); expect([vida.vida, vida.virados]).toEqual([36, 1]);
  const s = cena({ mao: [[0, 'Gitaxian Probe'], [0, 'Ornithopter']] }); let perguntou = false;   // sem mana nenhuma: só vida, sem pergunta
  M.avancar(s); conj(s, 'Gitaxian Probe'); resolveTudo(s, (p: any) => { if (p.tipo === 'vidaFir') perguntou = true; return -1; }); expect([s.jogs[0].vida, perguntou]).toEqual([38, false]);
});

// 613.1f + 611.2c (família "perder todas as habilidades por um tempo"): o efeito temporário com tiraTudo (e.efTemp) é lido
// no perdeTs (antes só as estáticas do campo e o o.anim), com o conjunto preso na resolução; e o animar aceita só tirar tudo
test('613.1f — Sudden Spoiling: as criaturas do jogador alvo ficam 0/2 sem habilidades; a minha e a que entra depois não', () => {
  const e = cena({ campo: [...Array(3).fill([0, 'Swamp']), [1, 'Serra Angel'], [0, 'Grizzly Bears']], mao: [[0, 'Sudden Spoiling'], [0, 'Ornithopter']] });
  M.avancar(e); conj(e, 'Sudden Spoiling'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  const a = objN(e, 1, 'Serra Angel'), b = objN(e, 0, 'Grizzly Bears');
  expect([M.poder(e, a), M.resistencia(e, a), M.temKw(e, a, 'voar')]).toEqual([0, 2, false]); expect(M.poder(e, b)).toBe(2);
  const nova = e.por(1, 'Wall of Omens'); expect(M.temKw(e, nova, 'defensor')).toBe(true);   // entrou depois: fora do conjunto
  andaAte(e, 'manutencao'); expect([M.poder(e, a), M.temKw(e, a, 'voar')]).toEqual([4, true]);
  const f = cena({ campo: [[0, 'Invasion of Muraganda', { obj: { face: 0 } }], [0, 'Serra Angel']], mao: [[0, 'Ornithopter']] }); f.vCamada = (f.vCamada || 0) + 1;
  const s = objN(f, 0, 'Serra Angel'); ate(f, 'atacar');   // Primordial Plasm: +2/+2 e perde todas as habilidades (animar só com tiraTudo)
  expect([M.poder(f, s), M.temKw(f, s, 'voar'), M.temKw(f, s, 'vigilancia')]).toEqual([6, false, false]);
});

// 605.3a + 602.1 (família "fonte de mana sem {T} se repete"): habilidade de mana que não vira a própria fonte pode ser ativada
// de novo enquanto houver como pagar — o plano usava cada permanente uma vez. Urza, Lord High Artificer ("Tap an untapped
// artifact you control: Add {U}") com três Ornithopters paga o {2}{U} da Divination; com dois, não
test('605.3a — Urza: uma mana por artefato desvirado; três Ornithopters pagam Divination', () => {
  const urza = (n: number) => cena({ campo: [[0, 'Urza, Lord High Artificer'], ...Array(n).fill([0, 'Ornithopter'])], mao: [[0, 'Divination'], [0, 'Grizzly Bears']] });
  expect(podeConjurar(urza(2), 'Divination')).toBe(false);
  const e = urza(3); const m0 = e.jogs[0].zonas.mao.length; M.avancar(e); conj(e, 'Divination'); resolveTudo(e);
  expect(e.campo.filter((i: number) => e.objs[i].n === 'Ornithopter' && e.objs[i].virada).length).toBe(3);
  expect(e.jogs[0].zonas.mao.length).toBe(m0 + 1);   // −Divination +2
});

// 702.51a (família "convocar depende da ordem"): cada criatura virada paga {1} ou um símbolo da cor dela; o plano pegava as
// criaturas na ordem do campo e parava quando a da vez não servia. Agora emparelha cor ↔ criatura (pilha/convocar.ts) antes.
// Stoke the Flames {2}{R}{R} com três Ursos e dois Hill Giants (os Gigantes por último): os Gigantes pagam {R}{R}, dois Ursos o {2}
test('702.51a — Stoke the Flames: os Gigantes vermelhos no fim da fila ainda pagam o {R}{R}', () => {
  const e = cena({ campo: [...Array(3).fill([0, 'Grizzly Bears']), ...Array(2).fill([0, 'Hill Giant'])], mao: [[0, 'Stoke the Flames'], [0, 'Ornithopter']] });
  expect(podeConjurar(e, 'Stoke the Flames')).toBe(true);
  M.avancar(e); conj(e, 'Stoke the Flames'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  expect(e.jogs[1].vida).toBe(36);
  const viradas = (n: string) => e.campo.filter((i: number) => e.objs[i].n === n && e.objs[i].virada).length;
  expect([viradas('Hill Giant'), viradas('Grizzly Bears')]).toEqual([2, 2]);
});

// 707.2 + 707.9b (família "cópia que perde o tipo criatura guarda o P/R"): o P/R impresso é valor copiável mesmo quando a
// exceção deixa só outro tipo ("loses all other card types"); o comExceto o apagava e, quando a cópia virava criatura
// (Imposter Mech tripulado), ela era 0/0 e morria. Machine God's Effigy copiando a Serra Angel: artefato 4/4 não criatura
test('707.2 — Machine God\'s Effigy cópia da Serra Angel guarda o 4/4 (e não é criatura)', () => {
  const e = cena({ campo: [[1, 'Serra Angel'], [0, 'Hill Giant'], ...Array(4).fill([0, 'Island'])], mao: [[0, "Machine God's Effigy"], [0, 'Ornithopter']] });
  const pega = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === 'Serra Angel'));
  M.avancar(e); conj(e, "Machine God's Effigy"); resolveTudo(e, pega);
  const g = e.objs[e.campo.find((i: number) => e.objs[i].ctrl === 0 && M.dadoDe(e, e.objs[i]).n === 'Serra Angel')!];
  expect([M.temTipo(e, g, 'Creature'), M.temTipo(e, g, 'Artifact'), M.dadoDe(e, g).pt]).toEqual([false, true, [4, 4]]);
});

// 608.2 (família "maior entre as DELE"): "a creature with the greatest power among creatures that player controls" compara só
// com as do mesmo controlador e empate vale (maiorPoder 'doCtrl', como o maiorVm de Soul Shatter); o maiorPoder true
// (Selvala) segue global e estrito. Summon: Fenrir III ("or tied for the greatest power") passa a comprar no empate.
test('608.2 — maiorPoder doCtrl: o maior de CADA jogador, empate vale; Summon: Fenrir III compra empatado', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Serra Angel'], [1, 'Hill Giant'], [1, 'Hill Giant'], [1, 'Grizzly Bears'], [2, 'Grizzly Bears']] });
  const nomes = (f: any) => M.objetosQue(e, { tipo: ['Creature'], zona: 'campo', ...f }, { voce: 0 }).map((o: any) => `${o.ctrl}:${o.n}`).sort();
  expect(nomes({ maiorPoder: 'doCtrl' })).toEqual(['0:Serra Angel', '1:Hill Giant', '1:Hill Giant', '2:Grizzly Bears']);
  expect(nomes({ maiorPoder: true })).toEqual(['0:Serra Angel']);
  const g = M.carta('Summon: Fenrir').gat.find((x: any) => x.n === 3);   // III: "if you control the creature with the greatest power or tied"
  const fen = (outro: string) => { const f = cena({ campo: [[0, 'Summon: Fenrir'], [1, outro]] }); return M.condicao(f, g.se, { voce: 0, este: objN(f, 0, 'Summon: Fenrir').id }); };
  expect([fen('Grizzly Bears'), fen('Hill Giant'), fen('Serra Angel')]).toEqual([true, true, false]);   // Fenrir 3: maior, empatado, menor
});

// 608.2 + 701.21 (família "cadaAtual fora do repetirCada"): no sacrificar de cada jogador a conta da quantidade vê quem
// sacrifica como 'cadaAtual' (como o moer já fazia); antes o cadaAtual ficava vazio, a conta dava 0 e ninguém sacrificava
// (Single Combat: "chooses a creature or planeswalker they control, then sacrifices the rest")
test('701.21 — sacrificar por jogador com qtd contada por quem sacrifica: três jogadores, cada um fica com UMA', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Grizzly Bears'], [0, 'Hill Giant'], [1, 'Serra Angel'], [1, 'Grizzly Bears'], [1, 'Ornithopter'], [2, 'Hill Giant']] });
  const f = { tipo: ['Creature'], ctrl: 'cadaAtual', zona: 'campo' };
  M.executar(e, { op: 'sacrificar', quem: 'cadaJogador', f, qtd: { conta: { de: { f }, o: 'quantos' }, soma: -1 } }, { voce: 0 }, (_j: number, _t: string, ops: any[]) => ops[0]);
  expect([0, 1, 2].map(j => noCampo(e, j).length)).toEqual([1, 1, 1]);
  // The Eternal Wanderer −4 ("for each player, choose a creature that player controls"): exceto {qtd 1} com decide 'voce' = EU escolho
  const w = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Hill Giant'], [1, 'Serra Angel'], [1, 'Grizzly Bears']] }), quem: number[] = [];
  for (const fx of M.carta('The Eternal Wanderer').atv[2].fx) M.executar(w, fx, { voce: 0 }, (j: number, _t: string, ops: any[]) => { quem.push(j); return ops[0]; });
  expect([noCampo(w, 0).length, noCampo(w, 1).length, [...new Set(quem)]]).toEqual([1, 1, [0]]);
});

// 608.2 (família "conta do alvo com vários jogadores alvo"): a conta de {alvo: N} lia sempre o 1º jogador alvo; num efeito que
// roda para cada jogador alvo ("each mill half their library") o jogador da vez (cadaAtual) é o dono da conta
test('608.2 — moer metade do grimório de cada jogador alvo: cada um pela metade do SEU (30 → 15, 40 → 20)', () => {
  const e = cena({ grimorio: 30 }); for (let i = 0; i < 10; i++) e.por(1, 'Wastes', { zona: 'grimorio' });
  const f = { op: 'moer', quem: 'alvoJogador', qtd: { conta: { de: { alvo: 0 }, o: 'grimorio' }, metade: true } };
  M.executar(e, f, { voce: 0, alvos: [[{ jog: 0 }, { jog: 1 }]], ilegal: {} }, (_j: number, _t: string, ops: any[]) => ops[0]);
  expect([e.jogs[0].zonas.grimorio.length, e.jogs[1].zonas.grimorio.length]).toEqual([15, 20]);
});

// 701.54 + pilha.ts (família "mexer no estado antes de perguntar"): o processo roda de novo do início a cada resposta; o
// tentarAnel subia o nível antes de perguntar o Portador e, com duas criaturas, o nível subia duas vezes. Agora pergunta antes.
// Fiery Inscription: ao entrar o Anel me tenta uma vez (nível 1) e escolho o Portador entre duas criaturas
test('701.54 — o Anel tenta uma vez com escolha de Portador (Fiery Inscription, duas criaturas): nível 1', () => {
  const e = cena({ campo: [...Array(3).fill([0, 'Mountain']), [0, 'Grizzly Bears'], [0, 'Hill Giant']], mao: [[0, 'Fiery Inscription'], [0, 'Ornithopter']] });
  M.avancar(e); conj(e, 'Fiery Inscription');
  resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Hill Giant'));
  expect([e.jogs[0].anel.n, e.objs[e.jogs[0].anel.p.id].n]).toEqual([1, 'Hill Giant']);
});

// 615.1 (família "prevenir todo o dano de combate do turno"): é um escudo de prevenção até o fim do turno (efeitoTemporario
// subst dano combate prevenir, como Fog), não o semDanoCombate ("assigns no combat damage", Master of Cruelties) preso nas
// criaturas da resolução. Dawn Charm modo 1 usava o semDanoCombate e nada era prevenido. Fog: nem o jogador nem o bloqueador levam
test('615.1 — Fog: o Hill Giant bloqueado não mata o Urso e o que passa não fere o jogador', () => {
  const luta = (bloqueia: boolean) => {
    const e = cena({ campo: [[0, 'Forest'], [0, 'Hill Giant'], [1, 'Grizzly Bears']], mao: [[0, 'Fog'], [0, 'Ornithopter']] });
    M.avancar(e); conj(e, 'Fog'); resolveTudo(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Hill Giant')); fecha(e, 'atacar');
    andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === (bloqueia ? 'bloquear' : 'pronto')) : -1);
    return [e.jogs[1].vida, noCampo(e, 1).includes('Grizzly Bears'), objN(e, 0, 'Hill Giant').dano];
  };
  expect([luta(true), luta(false)]).toEqual([[40, true, 0], [40, true, 0]]);
});

// 700.2 (família "modo sem suporte some calado"): a carta modal é oferecida se ALGUM modo tem suporte (efeitos.ts); um modo
// escrito fora do vocabulário (Will of the Jeskai: descartar qtd 'tudo' em vez de 'maoInteira') sumia sem aviso. Trava: toda
// carta modal do banco sem "falta" tem todos os modos com suporte (o que o motor não faz vai para a falta e para o lacunas).
test('700.2 — carta modal sem falta: todos os modos têm suporte', async () => {
  const { bancoProprio } = await import('../../dados/cartas'); const ruins: string[] = [];
  const anda = (n: string, fx: any[]) => { for (const f of fx || []) if (f && f.op === 'modal') f.modos.forEach((m: any[], i: number) => { if (!M.fxSuportado(m, { topo: false })) ruins.push(`${n} modo ${i + 1}`); }); };
  for (const [n, c] of Object.entries<any>(bancoProprio())) if (!(c.falta || []).length) [c, ...(c.atv || []), ...(c.gat || [])].forEach((x: any) => anda(n, x.fx));
  expect(ruins).toEqual([]);
});

// 603.2 (família "quem dispara: o padrão do evento contra o Oracle"): sem jog, jogaTerreno/cicla/ativa… valem só para você e
// conjura/gasta/descarta… para qualquer jogador. "Whenever a player plays a land" (Horn of Greed) precisa de jog 'qualquer';
// "Whenever you expend 8" (Trailtracker Scout) de jog 'voce' — antes a gasta do oponente também disparava
test('603.2 — Trailtracker Scout: só a MINHA gasta 8 dispara; Horn of Greed: o terreno do oponente dispara', () => {
  const e = cena({ campo: [[0, 'Trailtracker Scout'], [0, 'Horn of Greed']] }), dispara = (ev: any) => { e.pend = []; M.evento(e, ev); return e.pend.length; };
  expect([dispara({ ev: 'gasta', j: 1, n: 8 }), dispara({ ev: 'gasta', j: 0, n: 8 })]).toEqual([0, 1]);
  const f = e.por(1, 'Forest');
  expect(dispara({ ev: 'jogaTerreno', id: f.id, j: 1 })).toBe(1);
});

// 606.3 (família "lealdade como instantânea"): a habilidade de lealdade só saía com velocidade de feitiço; a est
// 'lealdadeInstantanea' (afeta 'este', com se; ou 'voce' num emblema) libera no turno de qualquer jogador e com a pilha ocupada.
// The Wandering Emperor: no turno em que entrou (lampejo no turno do oponente) a lealdade sai; no turno seguinte dele, não
test('606.3 — The Wandering Emperor no turno em que entrou e o emblema de Teferi, Temporal Archmage', () => {
  const e = cena({ campo: [[0, 'The Wandering Emperor', { obj: { marc: { loyalty: 3 } } }], [0, 'Jace Beleren', { obj: { marc: { loyalty: 3 } } }]] });
  const w = objN(e, 0, 'The Wandering Emperor'), j = objN(e, 0, 'Jace Beleren');
  w.tEntrou = e.turno.n; expect([M.lealInstantanea(e, w, 0), M.lealInstantanea(e, j, 0)]).toEqual([true, false]);   // entrou neste turno
  w.tEntrou = e.turno.n - 1; expect(M.lealInstantanea(e, w, 0)).toBe(false);   // entrou antes: só como feitiço
  const t = cena({ campo: [[0, 'Teferi, Temporal Archmage', { obj: { marc: { loyalty: 10 } } }], [0, 'Jace Beleren', { obj: { marc: { loyalty: 3 } } }]] });
  const jt = objN(t, 0, 'Jace Beleren'); expect(M.lealInstantanea(t, jt, 0)).toBe(false);
  for (const fx of M.carta('Teferi, Temporal Archmage').atv.find((a: any) => a.lealdade === -10).fx) M.executar(t, fx, { voce: 0, este: objN(t, 0, 'Teferi, Temporal Archmage').id, lki: {} }, () => null as any);
  expect([M.lealInstantanea(t, jt, 0), M.lealInstantanea(t, jt, 1)]).toEqual([true, false]);   // o emblema é meu: vale para os meus
});

// 603.10a + 608.2h (família "gatilho de conjuração lê a mágica que já saiu"): o evento conjura guardava só o id e o X / a mana
// gasta eram lidos do objeto; anulada a mágica (Counterspell), ela muda de zona, perde o pil e o gatilho lia 0 (Hydroid Krasis).
// Agora o X e a mana gasta ficam no evento: valem para Zaxara, Chandra, Dressed to Kill, Liberator, Dynaheir…
test('603.10a — o X e a mana gasta da mágica conjurada ficam no evento mesmo depois de anulada', () => {
  const e = cena({}), s = e.por(0, 'Fireball', { zona: 'pilha' }); s.pil = { x: 3, alvos: [] } as any; s.manaGasta = 4;
  const ev: any = { ev: 'conjura', id: s.id, j: 0 }; M.evento(e, ev); M.mover(e, s.id, 'cemiterio');
  expect([M.contar(e, { de: 'evento', o: 'valorX' }, { voce: 0, ev }), M.contar(e, { de: 'evento', o: 'manaGasta' }, { voce: 0, ev })]).toEqual([3, 4]);
});

// 120.3 + 608.2c (família "o efeito seguinte lê o resultado do anterior"): o dano não gravava ctx.resultado, então "you gain
// life equal to the damage dealt this way" lia 0. Agora o resultado é o total causado (prevenido e protegido não contam)
test('120.3 — o resultado do dano é o total causado: cada oponente leva 1 e o seguinte lê 2 com dois oponentes', () => {
  const e = cena({ jogs: 3 }), ctx: any = { voce: 0, lki: {} };
  M.executar(e, { op: 'dano', quem: 'cadaOponente', qtd: 1 }, ctx, () => null as any);
  M.executar(e, { op: 'ganharVida', quem: 'voce', qtd: { conta: { de: 'resultado' } } }, ctx, () => null as any);
  expect(e.jogs.map((j: any) => j.vida)).toEqual([42, 39, 39]);
});

// 700.6 (família "filtro booleano com false ignorado"): o filtro historico só testava o verdadeiro; historico false
// ("nonhistoric", Desynchronization) deixava passar artefato, lendária e Saga. A varredura das chaves escritas com false
// no banco contra os leitores dos filtros não achou outra
test('700.6 — historico false e true: Sol Ring e Ashling são históricos, Grizzly Bears não', () => {
  const e = cena({ campo: [[0, 'Sol Ring'], [0, 'Grizzly Bears'], [1, 'Ashling, Flame Dancer']] });
  const nomes = (h: boolean) => M.objetosQue(e, { zona: 'campo', historico: h }, { voce: 0 }).map((o: any) => o.n).sort();
  expect([nomes(false), nomes(true)]).toEqual([['Grizzly Bears'], ['Ashling, Flame Dancer', 'Sol Ring']]);
});

// 701.16 + 701.22 (família "as 0 do topo viram o grimório inteiro"): g.slice(-0) devolve tudo; "look at the top X" com X = 0
// (Fomori Vault sem artefato) oferecia o grimório inteiro. topoDe (fx/topo.ts) vale para cavar, revelarTopo, vidência e vigiar
test('701.16 — olhar, vidência e vigiar 0: nenhuma carta vista, o grimório fica igual', () => {
  const e = cena({}), perg: string[] = [], ask = (_j: number, t: string, ops: any[]) => { perg.push(t); return ops[0]; };
  const g0 = e.jogs[0].zonas.grimorio.slice(), m0 = e.jogs[0].zonas.mao.length, ctx: any = { voce: 0, lki: {} };
  M.executar(e, { op: 'cavar', quem: 'voce', olha: 0, pega: 1, para: 'mao', resto: 'grimorio', fundo: true }, ctx, ask);
  M.executar(e, { op: 'videncia', quem: 'voce', qtd: 0 }, ctx, ask); M.executar(e, { op: 'vigiar', quem: 'voce', qtd: 0 }, ctx, ask);
  expect([perg, e.jogs[0].zonas.mao.length - m0, e.jogs[0].zonas.grimorio]).toEqual([[], 0, g0]);
});

// 608.2 (família "repita o processo se fez"): "If you do, draw a card and repeat this process" (Cultivator Colossus) repete
// SEM pergunta enquanto fez; estava escrito com o "you may repeat" do Ad Nauseam e o agente repetia sem terreno, em laço.
// repetirTalvez com enquanto (condição). Grist, the Hunger Tide +1: moeu Inseto → lealdade e repete; parou no não-Inseto
test('608.2 — repetir enquanto: Grist +1 repete enquanto mói Inseto (dois Insetos e um Urso: três fichas, +2 de lealdade)', () => {
  const e = cena({ campo: [[0, 'Grist, the Hunger Tide', { obj: { marc: { loyalty: 3 } } }]] }), g = objN(e, 0, 'Grist, the Hunger Tide');
  e.por(0, 'Grizzly Bears', { zona: 'grimorio' }); e.por(0, 'Duskshell Crawler', { zona: 'grimorio' }); e.por(0, 'Giant Adephage', { zona: 'grimorio' });
  const ctx: any = { voce: 0, este: g.id, lki: {} };
  for (const fx of M.carta('Grist, the Hunger Tide').atv[0].fx) M.executar(e, fx, ctx, (_j: number, _t: string, ops: any[]) => ops[0]);
  expect([noCampo(e, 0).filter(n => n.includes('Insect')).length, g.marc.loyalty]).toEqual([3, 5]);
});

// 122.1d (família "marcador de atordoamento"): o motor não conhecia stun; agora todo desvirar (etapa ou efeito) de um
// permanente com stun tira um marcador em vez de desvirar (desvirar.ts). Chandra, Chill of Compliance −X ganhou a habilidade
test('122.1d — stun: dois marcadores seguram dois desvirar; no terceiro desvira (e a −X da Chandra tem suporte)', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears', { virada: true, obj: { marc: { stun: 2 } } }]] }), b = objN(e, 0, 'Grizzly Bears'), r: any[] = [];
  for (let i = 0; i < 3; i++) { M.desvirarObj(e, b); r.push([b.virada, b.marc.stun]); }
  expect(r).toEqual([[true, 1], [true, 0], [false, 0]]);
  const x = M.carta('Chandra, Chill of Compliance').atv.find((a: any) => a.lealdade === '-X');
  expect(M.fxSuportado(x.fx, { topo: false })).toBe(true);
});

// 508.1 + 603.2 (família "whenever you attack a player"): é um disparo por jogador atacado (evento atacaJogador, sem os que
// só tiveram planeswalker atacado); estava escrito com atacantesDeclarados, uma vez por combate. Long-Range Sensor com três
// jogadores: atacando os dois oponentes, dois marcadores
test('508.1 — Long-Range Sensor: atacar dois jogadores dá dois marcadores; um jogador, um', () => {
  const ataca = (alvos: number[]) => {
    const e = cena({ jogs: 3, campo: [[0, 'Long-Range Sensor'], [0, 'Grizzly Bears'], [0, 'Hill Giant']], mao: [[0, 'Ornithopter']] });
    ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears'), { jog: alvos[0] }); atacaCom(e, objN(e, 0, 'Hill Giant'), { jog: alvos[1] }); fecha(e, 'atacar');
    andaAte(e, 'principal2'); return Object.values(objN(e, 0, 'Long-Range Sensor').marc).reduce((s: number, n: any) => s + n, 0);
  };
  expect([ataca([1, 2]), ataca([1, 1])]).toEqual([2, 1]);
});
