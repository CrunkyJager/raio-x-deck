// src/motor/testes/prova/mesa-reprova66.test.ts — EXARCH nuvem 30/12: ângulos extras das cartas consertadas no wraith29 (3 jogadores, X=0, fim do turno, alvo do oponente).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, reprovada, cena as cenaBase, M, ok, igual, objN, resolveTudo, naZona, noCampo, terrenos, conj, ativa, podeConjurar } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const ctxFonte = (j: number, id: number) => ({ voce: j, este: id, alvos: [], ilegal: {}, lki: { alvos: [] } });
const irAte = (e: any, n: number, passo: string) => { const pr = (x: any) => x.turno.n === n && x.turno.passo === passo;
  for (let g = 0; !pr(e) && !e.fim && g < 600; g++) { if (!e.perg) { M.avancar(e, pr); continue; } const p = e.perg; M.responder(e, p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, p), pr); }
  if (!e.perg && !e.fim) M.avancar(e); };
void reprovada; void noCampo; void naZona; void ativa;

// ───────── Magus Lucea Kane: "When you next cast a spell with {X} in its mana cost or activate an ability with {X} in its activation cost this turn, copy it."
const MK = 'Magus Lucea Kane';
prova(MK, 'o gatilho é só de quem ativou: mágica com {X} do OPONENTE (3 jogadores) não é copiada, e a minha depois ainda é', () => {
  const e = cena({ jogs: 3, campo: [[0, MK]], mao: [[0, 'Fireball'], [1, 'Fireball'], [2, 'Fireball']] }); e.pend = [];
  const lk = objN(e, 0, MK), a = M.atvDe(e, lk).find((x: any) => x.deMana)!;
  M.executar(e, a.fx[1], ctxFonte(0, lk.id), null); igual((e.efTemp || []).length, 1, 'efeito do turno');
  for (const j of [1, 2]) { const f = e.objs[e.jogs[j].zonas.mao.find((id: number) => e.objs[id].n === 'Fireball')!]; M.mover(e, f.id, 'pilha'); M.evento(e, { ev: 'conjura', id: f.id, j }); }
  igual(e.pend.length, 0, 'Fireball dos oponentes: sem cópia');
  const meu = e.objs[e.jogs[0].zonas.mao.find((id: number) => e.objs[id].n === 'Fireball')!]; M.mover(e, meu.id, 'pilha'); M.evento(e, { ev: 'conjura', id: meu.id, j: 0 });
  igual(e.pend.length, 1, 'a minha ainda é copiada (o gatilho não foi gasto pelos outros)');
});
prova(MK, 'até o fim do turno: no meu turno seguinte a Fireball com {X} não é copiada se eu não virei a Maga de novo', () => {
  const e = cena({ campo: [[0, MK]], mao: [[0, 'Fireball'], A] }); e.pend = [];
  const lk = objN(e, 0, MK), a = M.atvDe(e, lk).find((x: any) => x.deMana)!; M.executar(e, a.fx[1], ctxFonte(0, lk.id), null); igual((e.efTemp || []).length, 1);
  irAte(e, e.turno.n + 2, 'principal1'); igual((e.efTemp || []).length, 0, 'o efeito acabou no fim do turno');
  e.pend = []; const f = e.objs[e.jogs[0].zonas.mao.find((id: number) => e.objs[id].n === 'Fireball')!]; M.mover(e, f.id, 'pilha'); M.evento(e, { ev: 'conjura', id: f.id, j: 0 });
  igual(e.pend.length, 0, 'sem cópia no turno seguinte');
});

// ───────── Jegantha, the Wellspring: "{T}: Add {W}{U}{B}{R}{G}. This mana can't be spent to pay generic mana costs."
const JG = 'Jegantha, the Wellspring';
const comJegantha = (mao: any[], extra: any[] = []) => { const e = cena({ campo: [[0, JG], ...extra], mao: [...mao, A] }); objN(e, 0, JG).doente = false; return e; };
prova(JG, 'o {X} é genérico: sozinha, com Fireball ({X}{R}) só paga o {R} (X = 0 ou nem conjura com X>0); com um Wastes o X sobe só até 1', () => {
  const e = comJegantha([[0, 'Fireball']], [[0, 'Wastes']]); M.avancar(e); conj(e, 'Fireball');
  igual(e.perg.tipo, 'x'); igual(Math.max(...e.perg.ops.map((o: any) => o.v)), 1, 'X até 1: só o Wastes paga o genérico');
});
prova(JG, 'habilidade ativada com custo genérico (equipar {1}) não é paga com a mana dela; com um Wastes é', () => {
  const sem = comJegantha([], [[0, 'Bonesplitter'], [0, 'Grizzly Bears']]); M.avancar(sem);
  ok(!sem.perg.ops.some((o: any) => o.a === 'ativar' && sem.objs[o.id].n === 'Bonesplitter'), 'equipar {1} não pode sair só da Jegantha');
  const com = comJegantha([], [[0, 'Bonesplitter'], [0, 'Grizzly Bears'], [0, 'Wastes']]); M.avancar(com);
  ok(com.perg.ops.some((o: any) => o.a === 'ativar' && com.objs[o.id].n === 'Bonesplitter'), 'com um Wastes equipa');
});
prova(JG, 'três jogadores: a Jegantha do oponente rende a mana dele (não a minha) e também não paga genérico', () => {
  const e = cena({ jogs: 3, campo: [[1, JG]], mao: [[1, 'Mind Stone'], A] }); const j = objN(e, 1, JG); j.doente = false;
  M.ativarMana(e, 1, j.id, 0); igual(['W', 'U', 'B', 'R', 'G'].map(c => e.jogs[1].reserva[c]), [1, 1, 1, 1, 1], 'oponente 1 recebe WUBRG'); igual(e.jogs[0].reserva.W + e.jogs[2].reserva.W, 0, 'os outros nada');
  ok(!M.pagarDaReserva({ ...e.jogs[1].reserva }, { g: 2 }), '{2} não sai da mana dela');
});

// ───────── Sunken Palace: "{1}{U}, {T}, Exile seven cards from your graveyard: Add {U}. When you spend this mana to cast a spell or activate an ability, copy that spell or ability. You may choose new targets for the copy."
const SP = 'Sunken Palace';
const palacio = (extra: [number, string][], mao: string[], cemit: number, jogs = 2) => {
  const e = cena({ jogs, campo: [[0, SP], [0, 'Island'], [0, 'Island'], ...extra], mao: mao.map(n => [0, n]) });
  for (let i = 0; i < cemit; i++) e.por(0, 'Forest', { zona: 'cemiterio' });
  objN(e, 0, SP).virada = false; if (!e.perg) M.avancar(e); return e;
};
prova(SP, 'com só SEIS cartas no cemitério a habilidade de {U} com cópia não é oferecida (precisa de sete)', () => {
  const e = palacio([], ['Opt'], 6); ok(!e.perg.ops.some((o: any) => o.a === 'manaEsc' && e.objs[o.id].n === SP), 'não oferece com 6');
  const f = palacio([], ['Opt'], 7); ok(f.perg.ops.some((o: any) => (o.a === 'manaEsc' || o.a === 'mana') && f.objs[o.id].n === SP), 'com 7 há a habilidade');
});
prova(SP, 'três jogadores: Unsummon paga com a mana do Palácio, a cópia pode mirar OUTRO oponente; cada um devolve o seu Urso', () => {
  const e = cena({ jogs: 3, campo: [[0, SP], [0, 'Island'], [0, 'Island'], [1, 'Grizzly Bears'], [2, 'Hill Giant']], mao: [[0, 'Unsummon'], A] });
  for (let i = 0; i < 7; i++) e.por(0, 'Forest', { zona: 'cemiterio' }); objN(e, 0, SP).virada = false; M.avancar(e);
  for (let i = 0; i < 2; i++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'mana' && e.objs[o.id].n === 'Island'));
  M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'manaEsc' && e.objs[o.id].n === SP)); resolveTudo(e);
  igual(e.jogs[0].reserva.U, 1, '{U} do Palácio');
  let vez = 0; conj(e, 'Unsummon'); resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; const n = vez++ === 0 ? 'Grizzly Bears' : 'Hill Giant'; return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n); });
  ok(!noCampo(e, 1).includes('Grizzly Bears'), 'Urso do oponente 1 voltou'); ok(!noCampo(e, 2).includes('Hill Giant'), 'a cópia, com novo alvo, devolveu o Gigante do oponente 2');
});

// ───────── The Everflowing Well: "When this enters, mill two cards, then draw two cards. At the beginning of your upkeep, if there are eight or more permanent cards in your graveyard, transform it."
const EW = 'The Everflowing Well';
prova(EW, 'ao entrar: moe duas e compra duas (grimório 30 → 26, mão +2)', () => {
  const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, EW], A] }); const g0 = e.jogs[0].zonas.grimorio.length, m0 = e.jogs[0].zonas.mao.length;
  conj(e, EW); resolveTudo(e); igual(e.jogs[0].zonas.grimorio.length, g0 - 4, 'duas moídas e duas compradas'); igual(e.jogs[0].zonas.mao.length, m0 - 1 + 2);
});
prova(EW, 'manutenção: com SETE cartas de permanente no cemitério não vira; com OITO vira The Myriad Pools', () => {
  const faz = (q: number) => { const e = cena({ campo: [[0, EW]], mao: [A] }); for (let i = 0; i < q; i++) e.por(0, 'Forest', { zona: 'cemiterio' }); for (let i = 0; i < 3; i++) e.por(0, 'Opt', { zona: 'cemiterio' });
    irAte(e, e.turno.n + 2, 'principal1'); return M.dadoDe(e, objN(e, 0, EW)).n; };
  igual(faz(7), EW, 'sete não bastam (instantâneas não contam)'); igual(faz(8), 'The Myriad Pools', 'oito viram');
});
const piscinas = (mao: string, campo: any[]) => { const e = cena({ jogs: 3, campo: [[0, EW], ...campo], mao: [[0, mao]] }); const W = objN(e, 0, EW); (W as any).face = 0; e.vCamada = (e.vCamada || 0) + 1;
  M.avancar(e); M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'mana' && e.objs[o.id].n === EW)); return e; };
prova(EW, 'mágica que NÃO é de permanente (Opt, instantânea) paga com a mana dela: nada vira cópia', () => {
  const e = piscinas('Opt', [[0, 'Ornithopter']]); conj(e, 'Opt'); resolveTudo(e); igual(M.dadoDe(e, objN(e, 0, 'Ornithopter')).n, 'Ornithopter');
});
prova(EW, 'três jogadores: só permanente MINHA é alvo; com só o Ornithopter do oponente, a Sol Ring resolve sem alvo e o dele fica igual', () => {
  const e = piscinas('Sol Ring', [[1, 'Ornithopter'], [2, 'Ornithopter']]); conj(e, 'Sol Ring'); resolveTudo(e);
  ok(noCampo(e, 0).includes('Sol Ring'), 'resolveu'); igual(M.dadoDe(e, objN(e, 1, 'Ornithopter')).n, 'Ornithopter'); igual(M.dadoDe(e, objN(e, 2, 'Ornithopter')).n, 'Ornithopter');
});

// ───────── The Enigma Jewel // Locus of Enlightenment: do artesanato ao Locus de ponta a ponta
const EJ = 'The Enigma Jewel', PP = 'Prodigal Pyromancer';
prova(EJ, 'artesanato de verdade (Pyromancer + três): a Locus que volta tem o {T}: 1 de dano da exilada, uma vez por turno, e a copia (oponente leva 2)', () => {
  const e = cena({ campo: [[0, EJ], ...terrenos(9, 0, 'Island'), [0, PP], [0, 'Sol Ring'], [0, 'Mind Stone'], [0, 'Llanowar Elves']], mao: [A] });
  objN(e, 0, EJ).virada = false; objN(e, 0, PP).doente = false; M.avancar(e);
  const fila = [PP, 'Sol Ring', 'Mind Stone', 'Llanowar Elves']; ativa(e, EJ, 0);
  resolveTudo(e, (p: any) => { if (p.tipo !== 'custo') return -1; const i = p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === fila[0]); if (i >= 0) { fila.shift(); return i; } return p.ops.findIndex((o: any) => o.a === 'parar'); });
  const loc = e.campo.map((i: number) => e.objs[i]).find((o: any) => M.dadoDe(e, o).n === 'Locus of Enlightenment'); ok(loc, 'voltou transformada');
  ok(naZona(e, 0, 'exilio').includes(PP), 'a Pyromancer ficou exilada'); loc.virada = false; loc.doente = false;
  e.perg = null; M.avancar(e); const ops = e.perg.ops.filter((o: any) => o.a === 'ativar' && o.id === loc.id); ok(ops.length >= 1, 'a Locus oferece a habilidade ganha');
  const k = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && o.id === loc.id && M.atvDe(e, loc)[o.k]?.deMana !== true);
  M.responder(e, k >= 0 ? k : e.perg.ops.indexOf(ops[0])); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual(e.jogs[1].vida, 38, '1 de dano + a cópia (Locus copia habilidade não-mana)');
});
prova(EJ, 'a mana dela ({C}{C}) só paga habilidade: não conjura Ornithopter+1 ({1}), mas paga o equipar {2}', () => {
  const e = cena({ campo: [[0, EJ], [0, 'Bonesplitter'], [0, 'Grizzly Bears']], mao: [[0, 'Mind Stone'], A] }); objN(e, 0, EJ).virada = false; M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Mind Stone'), 'Mind Stone ({2}) não sai da mana restrita');
  ok(e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Bonesplitter'), 'o equipar {1} sai');
});

// ───────── Chandra, Legacy of Fire
const CH = 'Chandra, Legacy of Fire';
prova(CH, 'no MEU fim de turno: dano a CADA oponente (3 jogadores) igual aos planeswalkers que controlo (2 → 2 cada); o do oponente não conta', () => {
  const e = cena({ jogs: 3, campo: [[0, CH], [0, 'Ajani, Inspiring Leader'], [1, 'Ajani, Inspiring Leader']], mao: [A] });
  irAte(e, e.turno.n, 'final'); igual(e.jogs[1].vida, 38, 'oponente 1'); igual(e.jogs[2].vida, 38, 'oponente 2'); igual(e.jogs[0].vida, 40, 'eu não');
});
prova(CH, '0: planeswalker do OPONENTE não é escolhível; Chandra com 3 de lealdade escolhendo só a si mesma exila 1', () => {
  const e = cena({ jogs: 3, campo: [[0, CH], [1, 'Ajani, Inspiring Leader']], mao: [A] }); const aj = objN(e, 1, 'Ajani, Inspiring Leader'); const l0 = aj.marc.loyalty || 0, g0 = e.jogs[0].zonas.grimorio.length;
  const vistos: string[] = []; ativa(e, CH, 1);
  resolveTudo(e, (p: any) => { if (p.tipo !== 'escolha') return -1; p.ops.forEach((o: any) => o.id !== undefined && vistos.push(e.objs[o.id].n + e.objs[o.id].ctrl)); return p.ops.findIndex((o: any) => o.a === 'escolha' && o.id === objN(e, 0, CH).id); });
  ok(!vistos.some(v => v.endsWith('1')), 'nada do oponente oferecido: ' + vistos); igual(aj.marc.loyalty || 0, l0); igual(e.jogs[0].zonas.grimorio.length, g0 - 1, 'uma do topo'); igual(e.jogs[0].zonas.exilio.length, 1);
});
prova(CH, '0 com Chandra em 1 de lealdade (+0 mantém): tira o último marcador de si mesma; ela morre mas a carta exilada ainda pode ser jogada', () => {
  const e = cena({ campo: [[0, CH]], mao: [A] }); const c = objN(e, 0, CH); c.marc.loyalty = 1; const t = e.por(0, 'Mountain', { zona: 'grimorio' });
  ativa(e, CH, 1); resolveTudo(e, (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.a === 'escolha') : -1);
  ok(!noCampo(e, 0).includes(CH), 'Chandra sem lealdade vai ao cemitério'); ok(naZona(e, 0, 'exilio').includes('Mountain'), 'Mountain exilado'); void t;
  e.perg = null; M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'terreno' && e.objs[o.id]?.n === 'Mountain' && e.objs[o.id].zona === 'exilio'), 'ainda posso jogar o terreno');
});

// ───────── Comet, Stellar Pup (lealdade inicial 5)
const CO = 'Comet, Stellar Pup';
const comDado = (v: number, fn: () => void) => { const a = M.aleat; M.aleat = () => (v - 0.5) / 6; try { fn(); } finally { M.aleat = a; } };
const rola = (e: any, v: number, f = (_p: any) => -1) => comDado(v, () => { ativa(e, CO, 0); resolveTudo(e, f); });
prova(CO, 'd6 = 4 com 2 de lealdade: dano 2 (a lealdade ao resolver) e −2 → 0: o Comet morre', () => {
  const e = cena({ campo: [[0, CO]], mao: [A] }); objN(e, 0, CO).marc.loyalty = 2; const v0 = e.jogs[1].vida;
  rola(e, 4, (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); igual(e.jogs[1].vida, v0 - 2, 'dano 2'); ok(!noCampo(e, 0).includes(CO), 'Comet morreu com 0');
});
prova(CO, 'três jogadores, d6 = 5: pode mirar o SEGUNDO oponente; o primeiro não perde vida', () => {
  const e = cena({ jogs: 3, campo: [[0, CO]], mao: [A] }); rola(e, 5, (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.jog === 2) : -1);
  igual(e.jogs[2].vida, 35, '5 no oponente 2'); igual(e.jogs[1].vida, 40);
});
prova(CO, 'd6 = 3 com só carta de VM 4 no cemitério: perde 1 de lealdade e nada volta (sem erro)', () => {
  const e = cena({ campo: [[0, CO]], mao: [A] }); e.por(0, 'Hill Giant', { zona: 'cemiterio' }); const m0 = naZona(e, 0, 'mao').length;
  rola(e, 3); igual(objN(e, 0, CO).marc.loyalty, 4); igual(naZona(e, 0, 'mao').length, m0); ok(naZona(e, 0, 'cemiterio').includes('Hill Giant'));
});
prova(CO, 'd6 = 3: o oponente não tem a carta devolvida do SEU cemitério (só o meu)', () => {
  const e = cena({ jogs: 3, campo: [[0, CO]], mao: [A] }); e.por(1, 'Grizzly Bears', { zona: 'cemiterio' }); e.por(0, 'Memnite', { zona: 'cemiterio' });
  rola(e, 3); ok(naZona(e, 0, 'mao').includes('Memnite'), 'volta a minha'); ok(naZona(e, 1, 'cemiterio').includes('Grizzly Bears'), 'a do oponente fica');
});

// ───────── Emrakul, the Exigent Doom
const EM = 'Emrakul, the Exigent Doom';
const exilaEm = (cfg: any, alvoCtrl: number, alvoNome: string) => { const e = cena(cfg); const fo = objN(e, alvoCtrl, alvoNome); M.avancar(e); ativa(e, EM);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === fo.id) : -1); return { e, fo }; };
prova(EM, 'o ganho do terreno dura através dos turnos enquanto ela estiver exilada (não é "até o fim do turno")', () => {
  const { e, fo } = exilaEm({ campo: [...terrenos(3, 0, 'Wastes'), [0, 'Forest']], mao: [[0, EM], A] }, 0, 'Forest'); const n1 = M.atvDe(e, fo).length;
  ok(naZona(e, 0, 'exilio').includes(EM)); irAte(e, e.turno.n + 2, 'principal1'); igual(M.atvDe(e, fo).length, n1, 'dois turnos depois ainda tem'); ok(naZona(e, 0, 'exilio').includes(EM), 'ainda exilada');
});
prova(EM, 'terreno do OPONENTE (alvo "target land"): é ele quem fica com o {T}: {C}{C}; o meu terreno não ganha', () => {
  const { e, fo } = exilaEm({ jogs: 3, campo: [...terrenos(3, 0, 'Wastes'), [0, 'Forest'], [1, 'Forest']], mao: [[0, EM], A] }, 1, 'Forest');
  igual(M.atvDe(e, fo).length, 2, 'o Forest do oponente ganhou'); igual(M.atvDe(e, objN(e, 0, 'Forest')).length, 1, 'o meu não');
});
prova(EM, 'ao conjurar do exílio: desvira todos os meus terrenos (gatilho ao conjurar, resolve antes dela) e o ganho acaba', () => {
  const { e, fo } = exilaEm({ campo: [...terrenos(11, 0, 'Wastes'), [0, 'Forest']], mao: [[0, EM], A] }, 0, 'Forest'); const n0 = M.atvDe(e, fo).length - 1;
  e.perg = null; M.avancar(e); conj(e, EM);
  const lands = () => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && M.temTipo(e, o, 'Land'));
  resolveTudo(e); ok(noCampo(e, 0).includes(EM), 'Emrakul no campo'); ok(lands().every((o: any) => !o.virada), 'terrenos desvirados pelo gatilho'); igual(M.atvDe(e, fo).length, n0, 'sem o ganho');
});
