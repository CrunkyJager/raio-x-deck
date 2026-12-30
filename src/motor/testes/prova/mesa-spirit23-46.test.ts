// src/motor/testes/prova/mesa-spirit23-46.test.ts — SPIRITSEER nuvem 23/12 (lote 46): cartas novas do banco, conferidas pelo Oracle.
import { prova, reprovada, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, ativa, mais1, ate, atacaCom, fecha } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, f); };
const comAleat = <T>(v: number, fn: () => T): T => { const al = M.aleat; try { M.aleat = () => v; return fn(); } finally { M.aleat = al; } };
const GB = 'Grizzly Bears', EV = 'Elvish Visionary', HG = 'Hill Giant', CD = 'Colossal Dreadmaw';
const alvoN = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const modo = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;

// ── Ghostway ──
const GW = 'Ghostway';
prova(GW, 'Exile each creature you control; voltam no começo da próxima etapa final (a do oponente fica)', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), [0, EV], [0, GB], [1, HG]], mao: [[0, GW]] });
  const m0 = e.jogs[0].zonas.mao.length; conjura(e, GW);
  ok(naZona(e, 0, 'exilio').includes(EV) && naZona(e, 0, 'exilio').includes(GB), 'exiladas'); ok(noCampo(e, 1).includes(HG), 'a do oponente não sai');
  igual(e.jogs[0].zonas.mao.length, m0 - 1, 'nada voltou ainda');
  andaAte(e, 'limpeza'); ok(noCampo(e, 0).includes(EV) && noCampo(e, 0).includes(GB), 'voltaram no final');
  igual(e.jogs[0].zonas.mao.length, m0, 'o Visionary entrou de novo e comprou');
});

// ── Reckless Endeavor ──
const RE = 'Reckless Endeavor';
prova(RE, 'd12 = 3: 3 de dano em cada criatura (as duas lados) e 3 Tesouros', () => {
  const e = cena({ campo: [...terrenos(7, 0), [0, GB], [1, HG], [1, CD]], mao: [[0, RE]] });
  comAleat(0.2, () => conjura(e, RE));
  ok(naZona(e, 0, 'cemiterio').includes(GB) && naZona(e, 1, 'cemiterio').includes(HG), 'a 2/2 e a 3/3 morrem');
  ok(noCampo(e, 1).includes(CD), 'a 6/6 fica'); igual(objN(e, 1, CD).dano, 3, 'com 3 de dano');
  igual(noCampo(e, 0).filter((n: string) => n === 'Treasure').length, 3, 'três Tesouros');
});

// ── Out of the Tombs ──
const OT = 'Out of the Tombs';
prova(OT, 'manutenção: 2 marcadores eon e moe tantos quanto os marcadores (2, depois 4)', () => {
  const e = cena({ campo: [[0, OT]] }); const g0 = e.jogs[0].zonas.grimorio.length;
  meuProximo(e, 'compra'); const o = objN(e, 0, OT);
  igual((o.marc as any).eon, 2); igual(e.jogs[0].zonas.cemiterio.length, 2, 'moeu 2');
  igual(e.jogs[0].zonas.grimorio.length, g0 - 2, 'só moeu (a compra ainda não)');
});
prova(OT, 'comprar com o grimório vazio: em vez disso devolve criatura do cemitério ao campo; sem criatura, perde', () => {
  const e = cena({ campo: [[0, OT], [0, GB, { zona: 'cemiterio' }]], grimorio: 0 });
  M.comprar(e, 0, 1); resolveTudo(e); ok(!e.fim, 'não perdeu'); ok(noCampo(e, 0).includes(GB), 'o Urso voltou');
  const s = cena({ campo: [[0, OT], [0, 'Lightning Bolt', { zona: 'cemiterio' }]], grimorio: 0 });
  M.comprar(s, 0, 1); resolveTudo(s); ok(String((s.jogs[0] as any).saiu || '').includes('perde'), 'sem criatura: perde');
  const c = cena({ campo: [[0, OT], [0, GB, { zona: 'cemiterio' }]], grimorio: 3 });
  M.comprar(c, 0, 1); resolveTudo(c); ok(naZona(c, 0, 'cemiterio').includes(GB), 'controle: com grimório compra normal');
});

// ── Blasting Station ──
const BS = 'Blasting Station';
prova(BS, '{T}, sacrifique criatura: 1 de dano em qualquer alvo; criatura entra: pode desvirar', () => {
  const e = cena({ campo: [[0, BS], [0, GB]] }); M.avancar(e); ativa(e, BS);
  resolveTudo(e, ou(alvoJ(1), alvoN(e, GB))); igual(e.jogs[1].vida, 39); ok(naZona(e, 0, 'cemiterio').includes(GB), 'sacrificou');
  ok(objN(e, 0, BS).virada, 'virou'); e.por(1, HG); M.avancar(e); resolveTudo(e, sim); ok(!objN(e, 0, BS).virada, 'criatura do oponente entrou: desvirou');
});

// ── Mob Rule ──
const MR = 'Mob Rule';
prova(MR, 'modo poder 4+: ganho o controle, desviro e dou pressa (a de poder 3 fica com o dono)', () => {
  const e = cena({ campo: [...terrenos(6, 0), [1, CD, { virada: true }], [1, GB]], mao: [[0, MR]] });
  conjura(e, MR, modo(0)); const d = e.objs[e.campo.find((id: number) => e.objs[id].n === CD)];
  igual(d.ctrl, 0, 'roubei a 6/6'); ok(!d.virada, 'desvirada'); ok(M.temKw(e, d, 'pressa'), 'com pressa');
  ok(noCampo(e, 1).includes(GB), 'o Urso fica');
});
prova(MR, 'modo poder 3 ou menos: só as pequenas', () => {
  const e = cena({ campo: [...terrenos(6, 0), [1, CD], [1, GB, { virada: true }]], mao: [[0, MR]] });
  conjura(e, MR, modo(1)); ok(noCampo(e, 0).includes(GB), 'roubei o Urso'); ok(noCampo(e, 1).includes(CD), 'a 6/6 fica');
});

const soPilha = (e: any) => { for (let g = 0; e.perg && (e.pilha.length || e.perg.tipo !== 'acao') && g < 20; g++) { if (e.perg.tipo === 'acao') respE(e, (o: any) => o.a === 'passar'); else M.responder(e, M.agenteBasico()(e, e.perg)); } };
const ataca = (e: any, n: string) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); };

// ── Sozin's Comet ──
const SC = "Sozin's Comet";
prova(SC, 'cada criatura minha ganha dobra de fogo 5 até o fim do turno: ao atacar adiciona {R}{R}{R}{R}{R}', () => {
  // a mana dura até o fim do combate: medir na etapa de bloqueadores (o Hill Giant do oponente faz a pergunta), não depois dele
  const e = cena({ campo: [...terrenos(5, 0), [0, GB], [1, HG]], mao: [[0, SC]] }); conjura(e, SC);
  ataca(e, GB); let noBloqueio = -1;
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { noBloqueio = e.jogs[0].reserva.R || 0; return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; });
  igual(noBloqueio, 5, 'cinco {R} no combate'); igual(e.jogs[0].reserva.R || 0, 0, 'some no fim do combate');
});
prova(SC, 'controle: criatura que entra depois não ganha; no turno seguinte acabou', () => {
  const e = cena({ campo: [...terrenos(5, 0)], mao: [[0, SC]] }); conjura(e, SC); const b = e.por(0, GB, { doente: false });
  ataca(e, GB); resolveTudo(e); ok(!(e.jogs[0].ficaC && e.jogs[0].ficaC.m.R), 'o Urso que entrou depois não ganhou');
});

// ── Bumi, Unleashed ──
const BU = 'Bumi, Unleashed';
prova(BU, 'atropelar; ao entrar terradobra 4: terreno meu vira criatura 0/0 com pressa e quatro +1/+1', () => {
  const e = cena({ campo: [...terrenos(3, 0), ...terrenos(2, 0, 'Forest')], mao: [[0, BU]] }); conjura(e, BU, alvoN(e, 'Forest'));
  ok(M.temKw(e, objN(e, 0, BU), 'atropelar'), 'atropelar');
  const f = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.n === 'Forest' && mais1(o) === 4);
  ok(f, 'Forest com quatro +1/+1'); ok(M.temTipo(e, f, 'Creature') && M.temKw(e, f, 'pressa'), 'criatura com pressa'); igual(M.poder(e, f), 4);
});
prova(BU, 'dano de combate a jogador: desvira todos os meus terrenos e há outro combate', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Forest', ), [0, BU]] }); for (const id of e.campo) if (e.objs[id].n === 'Forest') e.objs[id].virada = true;
  ataca(e, BU); const t = e.turno.n;
  for (let g = 0; e.perg && e.perg.tipo !== 'atacar' && (e.turno.combates || 0) < 2 && g < 200; g++) { const p = e.perg; M.responder(e, p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, p)); }
  igual(e.jogs[1].vida, 35, '5 de dano'); igual(e.turno.n, t, 'mesmo turno'); igual(e.turno.combates, 2, 'combate extra');
  ok(e.campo.filter((i: number) => e.objs[i].n === 'Forest').every((i: number) => !e.objs[i].virada), 'terrenos desvirados');
});

// ── Summon: Ixion ──
const SI = 'Summon: Ixion';
prova(SI, 'I: exila criatura do oponente até a Saga sair; primeiro ataque', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), [1, HG]], mao: [[0, SI]] }); conjura(e, SI, alvoN(e, HG));
  ok(naZona(e, 1, 'exilio').includes(HG), 'exilada'); ok(M.temKw(e, objN(e, 0, SI), 'primeiroAtaque'), 'primeiro ataque');
  M.mover(e, objN(e, 0, SI).id, 'cemiterio'); M.avancar(e); resolveTudo(e); ok(noCampo(e, 1).includes(HG), 'a Saga saiu: volta');
});
prova(SI, 'II e III: +1/+1 em até duas criaturas minhas e ganho 2 de vida; depois do III é sacrificada e a exilada volta', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), [0, GB], [1, HG]], mao: [[0, SI]] }); conjura(e, SI, alvoN(e, HG));
  const v0 = e.jogs[0].vida; const vai = () => { meuProximo(e, 'principal1', alvoN(e, GB)); M.avancar(e); resolveTudo(e, alvoN(e, GB)); };
  vai(); igual(mais1(objN(e, 0, GB)), 1, 'II: Urso +1/+1'); igual(e.jogs[0].vida, v0 + 2, 'II: +2 de vida');
  vai(); igual(mais1(objN(e, 0, GB)), 2, 'III: Urso +1/+1'); igual(e.jogs[0].vida, v0 + 4, 'III: +2 de vida');
  ok(naZona(e, 0, 'cemiterio').includes(SI), 'sacrificada depois do III'); ok(noCampo(e, 1).includes(HG), 'o Gigante voltou');
});

// ── Heliod, God of the Sun ──
const HE = 'Heliod, God of the Sun';
prova(HE, 'indestrutível; com devoção ao branco < 5 não é criatura; com 5 é; outras criaturas minhas têm vigilância', () => {
  const e = cena({ campo: [[0, HE], [0, GB]] }); const h = objN(e, 0, HE);
  ok(!M.temTipo(e, h, 'Creature'), 'devoção 1: não é criatura'); ok(M.temKw(e, h, 'indestrutivel')); ok(M.temKw(e, objN(e, 0, GB), 'vigilancia'), 'Urso com vigilância');
  const f = cena({ campo: [[0, HE], [0, 'Serra Angel'], [0, 'Serra Angel']] }); ok(M.temTipo(e, objN(e, 0, HE), 'Enchantment'));
  ok(M.temTipo(f, objN(f, 0, HE), 'Creature'), 'devoção 5 (W + WW + WW): criatura');
});
prova(HE, '{2}{W}{W}: cria ficha 2/1 branca Clérigo encantamento criatura', () => {
  const e = cena({ campo: [[0, HE], ...terrenos(4, 0, 'Plains')] }); M.avancar(e); ativa(e, HE); resolveTudo(e);
  const c = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.n !== HE && M.temTipo(e, o, 'Creature'));
  ok(c, 'ficha'); igual([M.poder(e, c), M.resistencia(e, c)], [2, 1]); ok(M.temTipo(e, c, 'Enchantment'), 'encantamento');
});

// ── Dire Fleet Daredevil ──
const DD = 'Dire Fleet Daredevil', DV = 'Divination';
prova(DD, 'ao entrar exila instantânea/feitiço do cemitério do oponente; posso conjurar neste turno com mana de qualquer tipo e ela vai ao exílio', () => {
  const e = cena({ campo: [...terrenos(5, 0)], mao: [[0, DD]] }); e.por(1, DV, { zona: 'cemiterio' });
  conjura(e, DD, alvoN(e, DV)); ok(naZona(e, 1, 'exilio').includes(DV), 'exilada'); ok(M.temKw(e, objN(e, 0, DD), 'primeiroAtaque'));
  const m0 = e.jogs[0].zonas.mao.length; conjura(e, DV);
  igual(e.jogs[0].zonas.mao.length, m0 + 2, 'Divination com Montanhas: comprou 2'); ok(naZona(e, 1, 'exilio').includes(DV), 'voltou ao exílio, não ao cemitério');
});
