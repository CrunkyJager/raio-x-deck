// src/motor/testes/prova/mesa-wraith30-22.test.ts — WRAITHSEER nuvem 30/12: cartas com "falta", conserto pela causa.
// Família 1 (cópias e conjurar de graça): op jogar com copias N (707.12: "copy that card three times"), Mnemonic Deluge.
// Família 2 (controle e entrada): aniquilador N vira palavra-chave (702.86a, gatilhos-kw.ts M.kwAtacaGat), pode ser dada: Flayer of Loyalties.
//   mantemHabil 'esta' guarda também o GATILHO que copia (fx/copia.ts M.comExceto): Court of Vantress. Xantcha: reprovada.
// O esperado vem do texto Oracle (Scryfall).
import { prova, reprovada, cena as cenaBase, M, ok, igual, resolveTudo, naZona, noCampo, terrenos, conj, objN, ate, atacaCom, fecha, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const pega = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));
const sim = (p: any) => p.ops.findIndex((o: any) => o.a === 'sim');

// ───────── Família 1: cópias e conjurar de graça
const MD = 'Mnemonic Deluge';
prova(MD, 'regra: jogar com copias 3 conjura até três cópias, uma por vez; recusar a segunda encerra (o "may" de cada)', () => {
  const e = cena({ campo: terrenos(9, 0, 'Island'), mao: [[0, MD]] }); e.por(1, 'Divination', { zona: 'cemiterio' }); const m0 = mao(e); let k = 0;
  joga(e, MD, (p: any) => p.tipo === 'alvo' ? pega(e, 'Divination')(p) : p.tipo === 'jogar' ? (k++ === 0 ? p.ops.findIndex((o: any) => o.a === 'jogar') : p.ops.findIndex((o: any) => o.a === 'nenhum')) : -1);
  igual(mao(e), m0 - 1 + 2, 'só a primeira cópia: duas cartas');
  ok(naZona(e, 1, 'exilio').includes('Divination'), 'a original fica no exílio');
});
prova(MD, 'Oracle: exila instantânea/feitiço de um cemitério, copia três vezes e conjura as cópias de graça; o Deluge vai ao exílio', () => {
  const e = cena({ campo: terrenos(9, 0, 'Island'), mao: [[0, MD]] }); e.por(1, 'Divination', { zona: 'cemiterio' }); const m0 = mao(e);
  joga(e, MD, (p: any) => p.tipo === 'alvo' ? pega(e, 'Divination')(p) : p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : p.tipo === 'talvez' ? sim(p) : -1);
  igual(mao(e), m0 - 1 + 6, 'três Divinations: seis cartas'); ok(naZona(e, 0, 'exilio').includes(MD), 'Deluge exilado');
  ok(naZona(e, 1, 'exilio').includes('Divination'), 'a carta exilada fica lá'); igual(e.campo.concat(...e.jogs.map((j: any) => j.zonas.cemiterio)).filter((i: number) => e.objs[i].copia).length, 0, 'as cópias deixam de existir');
});

// escolherOpcao (701.56a): cada oponente escolhe uma das opções na resolução
const EM = 'Ensnared by the Mara', HG = 'Hill Giant', GB = 'Grizzly Bears';
const grimorioDele = (e: any) => { for (const n of ['Divination', GB, HG, 'Mountain']) e.por(1, n, { zona: 'grimorio' }); };   // topo: Mountain, Gigante, Urso, Divination
const escolhe = (v: number, f = (_p: any) => -1) => (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v === v) : f(p);
prova(EM, 'regra: escolha vilanesca — quem escolhe é o OPONENTE (a pergunta vai para ele), e só a opção escolhida acontece', () => {
  const e = cena({ campo: terrenos(4), mao: [[0, EM]] }); grimorioDele(e); const quem: number[] = [];
  joga(e, EM, (p: any) => { if (p.tipo === 'opcao') quem.push(p.j); return escolhe(1)(p); });
  igual(quem, [1], 'uma pergunta, para o oponente'); igual(e.jogs[1].zonas.exilio.length, 4, 'só a opção 2: quatro exiladas');
  ok(!e.campo.some((i: number) => e.objs[i].n === HG), 'a opção 1 não aconteceu (nada conjurado)');
});
prova(EM, 'Oracle opção 1: exila do topo até uma não-terreno (Mountain, Gigante) e eu conjuro o Gigante de graça', () => {
  const e = cena({ campo: terrenos(4), mao: [[0, EM]] }); grimorioDele(e);
  joga(e, EM, escolhe(0, (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : p.tipo === 'talvez' ? sim(p) : -1));
  igual(naZona(e, 1, 'exilio'), ['Mountain'], 'a Mountain fica exilada'); ok(e.campo.some((i: number) => e.objs[i].n === HG && e.objs[i].ctrl === 0), 'o Gigante entrou sob meu controle');
  igual(e.jogs[1].vida, 40, 'sem dano');
});
prova(EM, 'Oracle opção 2: o oponente exila as quatro do topo e leva dano igual à soma dos VM (0+4+2+3 = 9)', () => {
  const e = cena({ campo: terrenos(4), mao: [[0, EM]] }); grimorioDele(e);
  joga(e, EM, escolhe(1)); igual(e.jogs[1].zonas.exilio.length, 4, 'quatro exiladas'); igual(e.jogs[1].vida, 31, '9 de dano');
});

// gatilho de dano recebido (recebe este) + quem controladorDoEvento ("that source's controller") + mover aleatório da mão
const RO = 'Rona, Herald of Invasion', BO = 'Lightning Bolt';
const comRona = (mao: any[], campo: any[] = []) => { const e = cena({ campo: [[0, RO, { obj: { face: 0 } }], ...campo], mao }); e.vCamada = (e.vCamada || 0) + 1; return e; };
const naRona = (e: any) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === RO) : p.tipo === 'talvez' ? sim(p) : p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : -1;
prova(RO, 'Oracle (face Tolarian Obliterator): a fonte é minha — eu exilo uma carta ao acaso da MINHA mão; não-terreno (Gigante): conjuro de graça', () => {
  const e = comRona([[0, BO], [0, HG]], [[0, 'Mountain']]);
  joga(e, BO, naRona(e)); igual(M.dadoDe(e, objN(e, 0, RO)).n, 'Rona, Tolarian Obliterator', 'face de trás');
  ok(e.campo.some((i: number) => e.objs[i].n === HG && e.objs[i].ctrl === 0), 'o Gigante entrou de graça (só 1 terreno)'); igual(mao(e), 0, 'a mão ficou vazia');
});
/** o oponente, no turno dele, conjura Lightning Bolt na Rona; o resto das perguntas segue f */
const boltDele = (e: any, f: (p: any) => number) => {
  e.por(1, BO, { zona: 'mao' }); e.por(1, 'Mountain'); e.turno.ativo = 1; e.perg = null; M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) { const k = e.perg.j === 1 && e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === BO) : f(e.perg);
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0); }
  ok(e.pilha.length, 'a Bolt está na pilha'); if (!e.perg) M.avancar(e, (x: any) => !!x.perg); resolveTudo(e, f);
};
prova(RO, 'Oracle: a fonte é do OPONENTE — ele exila ao acaso da mão dele; terreno (Forest): eu ponho no campo sob o meu controle', () => {
  const e = comRona([]); e.por(1, 'Forest', { zona: 'mao' });
  boltDele(e, naRona(e)); igual(objN(e, 0, RO)?.dano, 3, 'a Rona levou 3');
  ok(!e.jogs[1].zonas.mao.some((i: number) => e.objs[i].n === 'Forest'), 'a mão dele perdeu a Forest'); ok(e.campo.some((i: number) => e.objs[i].n === 'Forest' && e.objs[i].ctrl === 0), 'a Forest dele está no campo sob o meu controle');
});

// ───────── Família 2: controle e entrada
const FL = 'Flayer of Loyalties';
const sacrifica = (p: any) => p.tipo === 'sacrificar' ? p.ops.findIndex((o: any) => o.a === 'sacrificar') : -1;
prova(FL, 'regra: aniquilador N como palavra-chave dada até o fim do turno (modificar kw) dispara ao atacar: o defensor sacrifica N', () => {
  const e = cena({ campo: [[0, GB], [1, 'Forest'], [1, 'Sol Ring'], [1, 'Mind Stone']] }); const u = objN(e, 0, GB); u.doente = false;
  M.executar(e, { op: 'modificar', em: 'este', kw: [{ k: 'aniquilador', n: 2 }], dura: 'fimDoTurno' } as any, { voce: 0, este: u.id, alvos: [], ilegal: {}, lki: {} } as any, (() => 0) as any);
  ok(M.temKw(e, u, 'aniquilador'), 'o Urso tem aniquilador'); ate(e, 'atacar'); atacaCom(e, u); fecha(e, 'atacar'); andaAte(e, 'principal2', sacrifica);
  igual(noCampo(e, 1).length, 1, 'o defensor sacrificou duas');
});
prova(FL, 'Oracle: ao conjurar, ganha o Urso até o fim do turno com aniquilador 2; o Urso ataca e o dono dele sacrifica duas permanentes', () => {
  const e = cena({ campo: [...terrenos(10, 0, 'Wastes'), [1, GB], [1, 'Forest'], [1, 'Sol Ring'], [1, 'Mind Stone']], mao: [[0, FL]] });
  M.avancar(e); conj(e, FL); resolveTudo(e, pega(e, GB)); const u = objN(e, 0, GB); ok(u && M.temKw(e, u, 'aniquilador'), 'Urso meu, com aniquilador');
  ate(e, 'atacar'); atacaCom(e, u); fecha(e, 'atacar'); andaAte(e, 'principal2', sacrifica);
  igual(noCampo(e, 1).length, 1, 'o oponente ficou com uma permanente (sacrificou duas; o Urso está comigo)');
  andaAte(e, 'limpeza'); M.avancar(e); const v = objN(e, 1, GB); ok(v && !M.temKw(e, v, 'aniquilador'), 'no fim do turno volta ao dono, sem aniquilador');
});

const CV = 'Court of Vantress';
const meuProximo = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); andaAte(e, 'compra', f); };
const alvoCV = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : sim(p);
prova(CV, "regra: cópia com mantemHabil 'esta' guarda o gatilho que copia (não só a ativada) e nada mais da original", () => {
  const meu = M.carta(CV), r = M.comExceto(M.carta('Sol Ring'), { mantemHabil: 'esta' }, meu);
  igual(r.n, 'Sol Ring', 'nome copiado'); igual((r.gat || []).length, 1, 'só o gatilho da manutenção (o de virar monarca não)'); igual(r.gat[0].passo, 'manutencao');
});
prova(CV, 'Oracle: sem ser monarca, na manutenção vira cópia do Sol Ring mantendo a habilidade; na próxima vira cópia da Mind Stone', () => {
  const e = cena({ campo: [[0, CV], [0, 'Sol Ring'], [0, 'Mind Stone']] }); e.monarca = 1; const c = objN(e, 0, CV);
  meuProximo(e, alvoCV(e, 'Sol Ring')); resolveTudo(e, sim);
  igual(M.dadoDe(e, c).n, 'Sol Ring', 'o Court virou Sol Ring'); ok(M.dadoDe(e, c).tipos.includes('Artifact') && !M.dadoDe(e, c).tipos.includes('Enchantment'), 'artefato, não encantamento');
  igual(fichas0(e), 0, 'sem ficha (não é monarca)'); e.monarca = 1;
  meuProximo(e, alvoCV(e, 'Mind Stone')); resolveTudo(e, sim); igual(M.dadoDe(e, c).n, 'Mind Stone', 'a habilidade ficou: agora é Mind Stone');
});
const fichas0 = (e: any) => e.campo.filter((i: number) => e.objs[i].ficha && e.objs[i].ctrl === 0).length;

const XA = 'Xantcha, Sleeper Agent';
reprovada(XA, 'Oracle: entra sob o controle de um oponente à minha escolha (substituição, não gatilho); qualquer jogador ativa {3}',
  'faltam três peças: substituição de controlador na entrada (614.12/110.2a), naoPodeAtacar contra planeswalker do dono e ativação por qualquer jogador (602.1b); fica para uma rodada própria', () => {
  const e = cena({ campo: terrenos(3), mao: [[0, XA]] }); joga(e, XA); ok(objN(e, 1, XA), 'entrou direto com o oponente');
});
