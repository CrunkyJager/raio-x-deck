// src/motor/testes/prova/mesa-wraith21-18.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, reprovada, cena, M, ok, igual, naZona, noCampo, objN, conj, resolveTudo, ativa, terrenos, andaAte } from './ajuda';
const URSO = 'Grizzly Bears', ELFO = 'Llanowar Elves';
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const leal = (e: any, n: string, v: number) => { const o = objN(e, 0, n); o.marc.loyalty = v; o.lealTurno = 0; e.perg = null; M.avancar(e); };
// escolhe os alvos pelo nome, na ordem, e na divisão dá 'v' ao primeiro
const alvosDiv = (e: any, nomes: string[], v: number) => { let n = 0; return (p: any) => p.tipo === 'alvo' ? (n < nomes.length ? p.ops.findIndex((o: any) => o.a === 'alvo' && e.objs[o.o]?.n === nomes[n++]) : p.ops.findIndex((o: any) => o.a === 'pronto')) : p.tipo === 'dividir' ? p.ops.findIndex((o: any) => o.v === v) : sim(p); };
const m1 = (e: any, j: number, n: string) => (objN(e, j, n).marc as any)['+1/+1'] || 0;

// ── família "o dado não usava a peça que o motor já tem": aJogadorOuBatalha (dano), dividir (601.2d) nos alvos de gatilho/lealdade, semKw no filtro do alvo, ouCemiterio na busca ──
const IK = 'Invasion of Kamigawa';
const danoDe = (e: any, fonte: any, alvo: any) => { M.evento(e, { ev: 'dano', fonte: fonte.id, fctrl: fonte.ctrl, combate: true, q: 2, ...alvo }); e.perg = null; M.avancar(e); resolveTudo(e, sim); };
prova(IK, 'Rooftop Saboteurs (face de trás): dano de combate a jogador ou a batalha compra 1; a criatura não', () => {
  for (const [qual, quer] of [['jogador', 1], ['batalha', 1], ['criatura', 0]] as const) {
    const e = cena({ campo: [[0, IK], [1, 'Invasion of Azgol'], [1, URSO]] }); for (let k = 0; k < 3; k++) e.por(0, 'Island', { zona: 'grimorio' });
    const s = objN(e, 0, IK); (s as any).face = 0; ok(M.dadoDe(e, s).n === 'Rooftop Saboteurs', 'face de trás');
    danoDe(e, s, qual === 'jogador' ? { jog: 1 } : { o: objN(e, 1, qual === 'batalha' ? 'Invasion of Azgol' : URSO).id });
    igual(naZona(e, 0, 'mao').length, quer, qual);
  }
});
const CS = 'Cloudspire Skycycle';
prova(CS, 'ao entrar divide dois +1/+1 entre uma ou duas OUTRAS criaturas/Veículos seus (1 e 1, ou 2 numa)', () => {
  for (const [nomes, v, quer] of [[[URSO, ELFO], 1, [1, 1, 0]], [[URSO], 2, [2, 0, 0]]] as const) {
    const e = cena({ campo: [[0, URSO], [0, ELFO], ...terrenos(2), ...terrenos(2, 0, 'Plains')], mao: [[0, CS]] });
    M.avancar(e); conj(e, CS); resolveTudo(e, alvosDiv(e, [...nomes], v));
    igual([m1(e, 0, URSO), m1(e, 0, ELFO), m1(e, 0, CS)], quer, nomes.join('+'));
  }
});
prova('Ajani, Sleeper Agent', 'regra 601.2d na lealdade: −3 divide três +1/+1 entre até três criaturas (2 e 1) e elas ganham vigilância', () => {
  const e = cena({ campo: [[0, 'Ajani, Sleeper Agent'], [0, URSO], [0, ELFO]] }); leal(e, 'Ajani, Sleeper Agent', 4);
  ativa(e, 'Ajani, Sleeper Agent', 1); resolveTudo(e, alvosDiv(e, [URSO, ELFO], 2));
  igual([m1(e, 0, URSO), m1(e, 0, ELFO), M.temKw(e, objN(e, 0, URSO), 'vigilancia')], [2, 1, true]);
});
const GM = 'Grand Master of Flowers';
prova(GM, '+1 (1º): só mira criatura SEM primeiro ataque, golpe duplo ou vigilância; o alvo não ataca nem bloqueia', () => {
  const ks = (bichos: string[]) => { const e = cena({ campo: [[0, GM], ...bichos.map(n => [1, n])] }); leal(e, GM, 3); return e.perg.ops.filter((o: any) => o.a === 'ativar').map((o: any) => o.k); };
  igual(ks(['White Knight', 'Serra Angel']), [1], 'só com primeiro ataque/vigilância: o 1º +1 não tem alvo');
  igual(ks(['White Knight', URSO]), [0, 1], 'controle: com o urso, tem');
});
prova(GM, '+1 (2º): procura Monk of the Open Hand no grimório e/ou no cemitério', () => {
  const e = cena({ campo: [[0, GM]] }); e.por(0, 'Monk of the Open Hand', { zona: 'cemiterio' }); e.por(0, 'Island', { zona: 'grimorio' });
  leal(e, GM, 3); ativa(e, GM, 0); resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => e.objs[o.id ?? o.o]?.n === 'Monk of the Open Hand'));
  igual([naZona(e, 0, 'mao'), naZona(e, 0, 'cemiterio')], [['Monk of the Open Hand'], []]);
});
prova('Raven Clan War-Axe', 'ao entrar pode procurar Eivor, Battle-Ready no grimório e/ou no cemitério', () => {
  const e = cena({ campo: terrenos(2, 0, 'Plains').concat(terrenos(1)), mao: [[0, 'Raven Clan War-Axe']] }); e.por(0, 'Eivor, Battle-Ready', { zona: 'cemiterio' });
  M.avancar(e); conj(e, 'Raven Clan War-Axe'); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? 0 : p.ops.findIndex((o: any) => e.objs[o.id ?? o.o]?.n === 'Eivor, Battle-Ready'));
  ok(noCampo(e, 0).includes('Raven Clan War-Axe')); igual(naZona(e, 0, 'mao'), ['Eivor, Battle-Ready']);
});

// ── família "contagem do turno: permanente do campo ao cemitério" (conta de turno doCampoAoCemiterio, contada no M.mover; qualquer jogador, ficha também) ──
const IA = 'Invasion of Azgol', LB = 'Lightning Bolt';
const reaper = (mata: boolean) => {
  const e = cena({ campo: [[0, IA], [0, 'Mountain'], [1, URSO]], mao: [[0, LB]] }); const s = objN(e, 0, IA); (s as any).face = 0;
  ok(M.dadoDe(e, s).n === 'Ashen Reaper', 'face de trás');
  if (mata) { M.avancar(e); conj(e, LB); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => e.objs[o.o]?.n === URSO) : -1); igual(naZona(e, 1, 'cemiterio'), [URSO]); }
  andaAte(e, 'final', sim); M.avancar(e); resolveTudo(e, sim); return m1(e, 0, IA);
};
prova(IA, 'Ashen Reaper: no seu passo final, +1/+1 se uma permanente foi do campo ao cemitério neste turno; sem morte, nada', () => {
  igual([reaper(true), reaper(false)], [1, 0]);
});
prova('Invasion of Azgol', 'regra: a conta doCampoAoCemiterio pega ficha e permanente de qualquer jogador, e zera no turno seguinte', () => {
  const e = cena({ campo: [[1, URSO]] }); const q = { conta: { de: 'turno', o: 'doCampoAoCemiterio' } } as any;
  igual(M.qtdDe(e, q, { voce: 0 } as any), 0); M.mover(e, objN(e, 1, URSO).id, 'cemiterio'); igual(M.qtdDe(e, q, { voce: 0 } as any), 1, 'urso do oponente');
  e.turno.n++; igual(M.qtdDe(e, q, { voce: 0 } as any), 0, 'outro turno');
});

// ── família "prevenir o dano de uma fonte à sua escolha" (prevenirDeFonte; todo: todo o dano dela no turno, a qualquer um — sem ele, só a próxima vez em você) ──
const PR = 'Prahv, Spires of Order', PP = 'Prodigal Pyromancer';
const escolheFonte = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => e.objs[o.o]?.n === n) : -1;
prova(PR, '{4}{W}{U},{T}: previne TODO o dano que a fonte escolhida causaria neste turno (a você e a criaturas, mais de uma vez); outra fonte passa', () => {
  const e = cena({ campo: [[0, PR], ...terrenos(3, 0, 'Plains'), ...terrenos(3, 0, 'Island'), [0, URSO], [1, PP], [1, 'Hill Giant']] });
  const pp = objN(e, 1, PP), hg = objN(e, 1, 'Hill Giant'), urso = objN(e, 0, URSO);
  igual(M.substDano(e, 2, { fonte: pp, jog: 0 }), 2, 'controle: antes, o dano passa');
  ativa(e, PR, 0); resolveTudo(e, escolheFonte(e, PP));
  igual([M.substDano(e, 2, { fonte: pp, jog: 0 }), M.substDano(e, 2, { fonte: pp, jog: 0 }), M.substDano(e, 1, { fonte: pp, o: urso })], [0, 0, 0], 'a fonte escolhida: tudo, o turno todo');
  igual([M.substDano(e, 3, { fonte: hg, jog: 0 }), M.substDano(e, 1, { fonte: pp, jog: 1 })], [3, 0], 'outra fonte passa; dano a qualquer um é prevenido');
});

// ── Sorin −8: "each Vampire you control gains '{T}: Gain control of target creature'" (modificar habil.atv em todos, peça que já existia) ──
const SV = 'Sorin, Vampire Lord', VN = 'Vampire Nighthawk';
prova(SV, '−8: até o fim do turno seus Vampiros ganham "{T}: ganhe o controle da criatura alvo" (o controle fica); o não-Vampiro não ganha', () => {
  const e = cena({ campo: [[0, SV], [0, VN], [0, ELFO], [1, URSO]] }); ok(!e.perg || !e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === VN), 'controle: antes, sem a habilidade');
  leal(e, SV, 8); ativa(e, SV, 2); resolveTudo(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === ELFO), 'o Elfo não ganha');
  ativa(e, VN, 0); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => e.objs[o.o]?.n === URSO) : -1);
  ok(noCampo(e, 0).includes(URSO), 'o urso é meu');
});

// ── reprovadas nesta rodada (sem peça segura no motor; motivo no provas-falhas.md) ──
reprovada('Tolaria', '{T}: criatura alvo perde agrupar e "agrupa com outras" até o fim do turno, só na manutenção', 'o motor não tem agrupar (banding, 702.22): perder algo que não existe seria um efeito vazio', () => {});
reprovada('Unscythe, Killer of Kings', 'quando morre uma criatura ferida pela equipada neste turno, pode exilá-la e criar um Zumbi 2/2 preto', 'falta o registro "ferida pela criatura equipada neste turno" (só há feridaPorEsteNoTurno, da própria fonte)', () => {});
