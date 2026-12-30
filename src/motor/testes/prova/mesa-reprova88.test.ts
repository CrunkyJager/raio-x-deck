// src/motor/testes/prova/mesa-reprova88.test.ts — EXARCH nuvem 30/12: segunda prova (ângulos que os casos do conserto não cobriam).
// Esperado: Oracle (Scryfall), nunca o JSON do banco. Cartas: Mnemonic Deluge, Ensnared by the Mara, Rona (Herald of Invasion), Court of Vantress,
// Invasion of Vryn, Invasion of Regatha, Chandra Nalaar.
import { prova, cena as cenaBase, M, ok, igual, resolveTudo, naZona, noCampo, terrenos, conj, objN, ativa, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const sim = (p: any) => p.ops.findIndex((o: any) => o.a === 'sim');
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const alvoN = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const leal = (e: any, n: string, v: number) => { const o = objN(e, 0, n); o.marc.loyalty = v; o.lealTurno = 0; e.perg = null; M.avancar(e); };

// ── Mnemonic Deluge: "target instant or sorcery card from a graveyard" (qualquer cemitério, inclusive o meu; criatura não serve)
const MD = 'Mnemonic Deluge';
prova(MD, 'Oracle: o alvo pode estar no MEU cemitério e criatura no cemitério não é alvo legal; três cópias conjuradas', () => {
  const e = cena({ campo: terrenos(9, 0, 'Island'), mao: [[0, MD]] }); e.por(0, 'Divination', { zona: 'cemiterio' }); e.por(1, 'Grizzly Bears', { zona: 'cemiterio' }); e.por(1, 'Lightning Bolt', { zona: 'cemiterio' });
  const vistos: string[] = []; const m0 = mao(e);
  joga(e, MD, (p: any) => { if (p.tipo === 'alvo') { vistos.push(...p.ops.map((o: any) => e.objs[o.o]?.n)); return alvoN(e, 'Divination')(p); } return p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : p.tipo === 'talvez' ? sim(p) : -1; });
  ok(vistos.includes('Divination') && !vistos.includes('Grizzly Bears'), 'só instantânea/feitiço: ' + JSON.stringify(vistos));
  igual(mao(e), m0 - 1 + 6, 'três cópias de Divination: seis cartas'); ok(naZona(e, 0, 'exilio').includes('Divination') && naZona(e, 0, 'exilio').includes(MD), 'a original e o Deluge no exílio');
});

// ── Ensnared by the Mara: "each opponent" — três jogadores, cada oponente escolhe a sua opção
const EM = 'Ensnared by the Mara', HG = 'Hill Giant';
const topo = (e: any, j: number, ns: string[]) => { for (const n of ns) e.por(j, n, { zona: 'grimorio' }); };
prova(EM, 'Oracle (3 jogadores): cada oponente escolhe por si — um toma 9 (opção 2), o outro vê a opção 1 e eu conjuro o Gigante dele', () => {
  const e = cena({ jogs: 3, campo: terrenos(4), mao: [[0, EM]] }); topo(e, 1, ['Divination', 'Grizzly Bears', HG, 'Mountain']); topo(e, 2, ['Divination', 'Grizzly Bears', 'Serra Angel', 'Mountain']);
  const quem: number[] = []; const v1 = e.jogs[1].vida, v2 = e.jogs[2].vida;
  joga(e, EM, (p: any) => { if (p.tipo === 'opcao') { quem.push(p.j); return p.ops.findIndex((o: any) => o.v === (p.j === 1 ? 1 : 0)); } return p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : p.tipo === 'talvez' ? sim(p) : -1; });
  igual(quem.sort(), [1, 2], 'uma pergunta para cada oponente'); igual(v1 - e.jogs[1].vida, 9, 'o oponente 1 levou 0+4+2+3'); igual(e.jogs[2].vida, v2, 'o oponente 2 não levou dano');
  ok(e.campo.some((i: number) => e.objs[i].n === 'Serra Angel' && e.objs[i].ctrl === 0), 'conjurei o Serra Angel do oponente 2 de graça');
  ok(!e.campo.some((i: number) => e.objs[i].n === HG), 'o Gigante do oponente 1 não entrou');
});
prova(EM, 'Oracle opção 1 sem não-terreno no grimório: exila tudo e nada é conjurado (sem travar)', () => {
  const e = cena({ campo: terrenos(4), mao: [[0, EM]], grimorio: 0 }); topo(e, 1, ['Mountain', 'Forest', 'Island']); const v = e.jogs[1].vida;
  joga(e, EM, (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v === 0) : -1);
  igual(e.jogs[1].zonas.exilio.length, 3, 'as três terrenos exiladas'); igual(e.jogs[1].vida, v, 'sem dano'); igual(noCampo(e, 0).length, 4, 'nada novo no campo');
});

// ── Rona: carta exilada não-terreno da mão do OPONENTE é conjurada por MIM (o controlador da Rona)
const RO = 'Rona, Herald of Invasion', BO = 'Lightning Bolt';
const comRona = (campo: any[] = []) => { const e = cena({ campo: [[0, RO, { obj: { face: 0 } }], ...campo] }); e.vCamada = (e.vCamada || 0) + 1; return e; };
const naRona = (e: any) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === RO) : p.tipo === 'talvez' ? sim(p) : p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : -1;
const boltDele = (e: any, f: (p: any) => number) => {
  e.por(1, BO, { zona: 'mao' }); e.por(1, 'Mountain'); e.turno.ativo = 1; e.perg = null; M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) { const k = e.perg.j === 1 && e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === BO) : f(e.perg);
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0); }
  ok(e.pilha.length, 'a Bolt está na pilha'); if (!e.perg) M.avancar(e, (x: any) => !!x.perg); resolveTudo(e, f);
};
prova(RO, 'Oracle: a fonte é do oponente e a carta exilada ao acaso é não-terreno — EU a conjuro de graça e ela fica sob o meu controle', () => {
  const e = comRona(); e.por(1, HG, { zona: 'mao' });
  boltDele(e, naRona(e));
  ok(!e.jogs[1].zonas.mao.some((i: number) => e.objs[i].n === HG), 'a mão dele perdeu o Gigante');
  ok(e.campo.some((i: number) => e.objs[i].n === HG && e.objs[i].ctrl === 0), 'o Gigante dele entrou sob o MEU controle');
});
prova(RO, 'Oracle: mão do oponente vazia — nada é exilado nem entra, sem travar', () => {
  const e = comRona(); const antes = noCampo(e, 0).length;
  boltDele(e, naRona(e));
  igual(e.jogs[1].zonas.exilio.length, 0, 'nada exilado'); igual(noCampo(e, 0).length, antes, 'nada novo no meu campo');
});

// ── Court of Vantress: monarca = ficha cópia (o Court continua encantamento); alvo do oponente
const CV = 'Court of Vantress';
const meuProximo = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); andaAte(e, 'compra', f); };
prova(CV, 'Oracle: sendo o monarca, na manutenção cria uma FICHA cópia (do Sol Ring do oponente) e o Court continua encantamento', () => {
  const e = cena({ campo: [[0, CV], [1, 'Sol Ring']] }); e.monarca = 0; const c = objN(e, 0, CV);
  meuProximo(e, (p: any) => p.tipo === 'alvo' ? alvoN(e, 'Sol Ring')(p) : sim(p)); resolveTudo(e, sim);
  igual(M.dadoDe(e, c).n, CV, 'o Court não virou cópia'); igual(e.campo.filter((i: number) => e.objs[i].ficha && e.objs[i].ctrl === 0 && e.objs[i].n === 'Sol Ring').length, 1, 'uma ficha Sol Ring minha');
});

// ── Invasion of Vryn: lado da frente (compra 3, descarta 1) e o anel só copia mágica MINHA
const IV = 'Invasion of Vryn', LB = 'Lightning Bolt';
prova(IV, 'Oracle: ao entrar compra três cartas e descarta uma (mão +2)', () => {
  const e = cena({ campo: terrenos(4, 0, 'Island'), mao: [[0, IV]] }); const m0 = mao(e); const c0 = e.jogs[0].zonas.cemiterio.length;
  joga(e, IV, (p: any) => p.tipo === 'descartar' ? 0 : p.tipo === 'alvo' ? 0 : -1);
  igual(mao(e), m0 - 1 + 3 - 1, 'conjurei (−1), comprei 3, descartei 1'); igual(e.jogs[0].zonas.cemiterio.length - c0, 1, 'uma no cemitério');
});
prova('Overloaded Mage-Ring', 'Oracle: só mágica que EU controlo é alvo — a Bolt do oponente na pilha não é oferecida', () => {
  const e = cena({ campo: [[0, IV, { obj: { face: 0 } }], ...terrenos(2, 0, 'Mountain')] }); e.por(1, BO, { zona: 'mao' }); e.por(1, 'Mountain'); e.turno.ativo = 1; e.perg = null; M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) { const k = e.perg.j === 1 && e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === BO) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'nenhum'), (x: any) => x.pilha.length > 0); if (k >= 0 && e.perg?.tipo === 'alvo') M.responder(e, 0, (x: any) => x.pilha.length > 0); }
  ok(e.pilha.length, 'a Bolt do oponente está na pilha');
  const temAnel = (x: any) => M.opcoesPrioridade(x, 0).some((o: any) => o.a === 'ativar' && x.objs[o.id]?.n === IV);
  ok(!temAnel(e), 'sem mágica minha na pilha o anel não tem alvo: não é ativável');
  // controle: com uma Bolt MINHA na pilha o mesmo anel é ativável (a ausência acima é pelo alvo, não por falta de mana)
  const c = cena({ campo: [[0, IV, { obj: { face: 0 } }], ...terrenos(3, 0, 'Mountain')], mao: [[0, BO]] }); M.avancar(c); conj(c, BO); M.responder(c, alvoJ(1)(c.perg)); M.avancar(c);
  ok(c.pilha.length === 1 && temAnel(c), 'com a minha Bolt na pilha o anel é ativável');
});

// ── Invasion of Regatha: não posso mirar a mim mesmo; "até uma criatura" pode ficar sem alvo
const IR = 'Invasion of Regatha';
prova(IR, 'Oracle (3 jogadores): os 4 de dano vão em UM oponente à escolha (não em mim nem no outro) e sem criatura alvo o 1 de dano não acontece', () => {
  const e = cena({ jogs: 3, campo: terrenos(3, 0, 'Mountain'), mao: [[0, IR]] }); const v0 = e.jogs[0].vida, v1 = e.jogs[1].vida, v2 = e.jogs[2].vida; let ofertas: any[] = [];
  joga(e, IR, (p: any) => { if (p.tipo === 'alvo') { if (!ofertas.length) ofertas = p.ops.map((o: any) => o.jog); return ofertas.length && p.ops.some((o: any) => o.jog !== undefined) ? alvoJ(2)(p) : -1; } return sim(p) >= 0 ? 0 : -1; });
  ok(!ofertas.includes(0), 'não posso mirar a mim: ' + JSON.stringify(ofertas)); igual([e.jogs[0].vida, v1 - e.jogs[1].vida, v2 - e.jogs[2].vida], [v0, 0, 4], 'só o oponente 2 levou 4');
});

// ── Chandra Nalaar: −X com X=0 e −8 no jogador (e nas criaturas dele, não nas minhas nem nas de outro oponente)
const CN = 'Chandra Nalaar', URSO = 'Grizzly Bears';
const xis = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
prova(CN, '−X com X=0: 0 de dano na criatura (o Urso fica inteiro) e a lealdade não muda', () => {
  const e = cena({ campo: [[0, CN], [1, URSO]] }); leal(e, CN, 6); ativa(e, CN, 1); resolveTudo(e, ou(xis(0), alvoN(e, URSO)));
  ok(noCampo(e, 1).includes(URSO), 'o Urso sobreviveu'); igual(objN(e, 1, URSO).dano || 0, 0, 'sem dano'); igual(objN(e, 0, CN).marc.loyalty, 6);
});
prova(CN, '−8 (3 jogadores): 10 no jogador alvo e em cada criatura DELE; as minhas e as do outro oponente ficam', () => {
  const e = cena({ jogs: 3, campo: [[0, CN], [0, URSO], [1, URSO], [2, URSO]] }); const v1 = e.jogs[1].vida, v2 = e.jogs[2].vida; leal(e, CN, 8); ativa(e, CN, 2); resolveTudo(e, alvoJ(1));
  igual([v1 - e.jogs[1].vida, e.jogs[2].vida - v2, noCampo(e, 1), noCampo(e, 0).includes(URSO), noCampo(e, 2).includes(URSO)], [10, 0, [], true, true]);
});
