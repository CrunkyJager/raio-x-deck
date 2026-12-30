// src/motor/testes/prova/mesa-reprova89.test.ts — EXARCH nuvem 30/12: ângulos extras para as cartas consertadas no wraith30-21 e wraith30-23
// (Witch-king of Angmar, Weathered Sentinels, Comeuppance, Mogg Assassin, Hazel, Thornvault Forager, Victory Chimes, Rottenmouth Viper,
// Fabrication Foundry). O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, reprovada, cena as cenaBase, M, ok, igual, objN, andaAte, ate, fecha, respE, naZona, noCampo, conj, resolveTudo, ativa, podeConjurarAgora } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const GB = 'Grizzly Bears', HG = 'Hill Giant', SA = 'Serra Angel';
const pronto = (p: any) => p.ops.findIndex((o: any) => o.a === 'pronto');
const semCombate = (p: any) => p.tipo === 'atacar' || p.tipo === 'bloquear' ? pronto(p) : -1;
const ateTurno = (e: any, j: number, passo: string) => {
  for (let g = 0; g < 16 && !(e.turno.ativo === j && e.turno.passo === passo); g++) {
    if (e.turno.passo === passo) andaAte(e, passo === 'final' ? 'manutencao' : 'final', semCombate); else andaAte(e, passo, semCombate);
  }
  igual([e.turno.ativo, e.turno.passo], [j, passo], 'chegou no turno');
};
const alvosDe = (e: any, n: string, j: number) => { ateTurno(e, j, 'principal1'); e.jogs[j].zonas.mao.length = 0; ate(e, 'atacar');
  return [...new Set(e.perg.ops.filter((o: any) => o.a === 'atacar' && e.objs[o.id].n === n && o.jog !== undefined).map((o: any) => o.jog))].sort(); };
/** no turno de j, cada criatura de ns ataca o alvo dado; os demais passam */
const atacaTudo = (e: any, j: number, plano: [string, number][]) => { ateTurno(e, j, 'principal1'); e.jogs[j].zonas.mao.length = 0; ate(e, 'atacar');
  for (const [n, alvo] of plano) respE(e, (o: any) => o.a === 'atacar' && e.objs[o.id].n === n && o.jog === alvo); fecha(e, 'atacar'); };

// ───────── Witch-king of Angmar: "each opponent sacrifices a creature of their choice that dealt combat damage to you this turn"
const WK = 'Witch-king of Angmar';
prova(WK, 'EXARCH 3 jogadores: cada oponente sacrifica a SUA criatura que me feriu; quem só tinha criatura que não me feriu não sacrifica nada', () => {
  const e = cena({ jogs: 3, campo: [[0, WK], [1, GB], [1, SA], [2, HG], [2, HG]], mao: [A] }); objN(e, 0, WK).virada = true;
  atacaTudo(e, 1, [[GB, 0]]); andaAte(e, 'final', semCombate);
  igual(naZona(e, 1, 'cemiterio'), [GB], 'o jogador 1 sacrificou o Urso que me feriu'); ok(objN(e, 1, SA), 'a Anjo fica');
  igual(naZona(e, 2, 'cemiterio').length, 0, 'o jogador 2 (que não me atacou) não sacrifica nada: os Gigantes ficam');
  igual(noCampo(e, 2).filter((n: string) => n === HG).length, 2, 'dois Gigantes no campo');
});
prova(WK, 'EXARCH "neste turno": no turno seguinte quem me feriu no turno anterior não é mais sacrificável (a que me fere agora é a única)', () => {
  const e = cena({ campo: [[0, WK], [1, GB], [1, HG]], mao: [A] }); objN(e, 0, WK).virada = true;
  atacaTudo(e, 1, [[GB, 0]]); andaAte(e, 'final', semCombate); igual(naZona(e, 1, 'cemiterio'), [GB], 'turno 1: o Urso');
  ateTurno(e, 0, 'final'); objN(e, 0, WK).virada = true;
  atacaTudo(e, 1, [[HG, 0]]); andaAte(e, 'final', semCombate); igual(naZona(e, 1, 'cemiterio'), [GB, HG].sort(), 'turno 2: o Gigante (o do turno 1 já tinha ido)');
  igual(e.jogs[0].anel?.n, 2, 'o Anel me tentou nos dois turnos');
});

// ───────── Weathered Sentinels
const WS = 'Weathered Sentinels';
prova(WS, 'EXARCH: quem me atacou no turno dele e no seguinte não me ataca mais, a Sentinela volta a segurar (só vale "o último turno")', () => {
  const e = cena({ jogs: 3, campo: [[0, WS], [1, GB], [2, HG]], mao: [A] });
  atacaTudo(e, 1, [[GB, 0]]); ateTurno(e, 2, 'final'); igual(alvosDe(e, WS, 0), [1], 'liberou o jogador 1');
  // o jogador 1 passa o turno seguinte sem me atacar → não me atacou no último turno dele
  ateTurno(e, 1, 'final'); ateTurno(e, 2, 'final'); igual(alvosDe(e, WS, 0), [], 'nenhum alvo');
});
prova(WS, 'EXARCH: os dois oponentes me atacaram → a Sentinela pode atacar os dois', () => {
  const e = cena({ jogs: 3, campo: [[0, WS], [1, GB], [2, HG]], mao: [A] });
  atacaTudo(e, 1, [[GB, 0]]); atacaTudo(e, 2, [[HG, 0]]); igual(alvosDe(e, WS, 0), [1, 2], 'os dois');
});

// ───────── Comeuppance
const CU = 'Comeuppance';
const comCU = (campo: any[], jogs = 2) => { const e = cena({ jogs, campo: [[0, 'Plains'], [0, 'Plains'], [0, 'Plains'], [0, 'Plains'], ...campo], mao: [[0, CU], A] });
  e.perg = null; M.avancar(e); conj(e, CU); resolveTudo(e); return e; };
const danoDe = (e: any, j: number, n: string, em: any, q: number) => { const F = objN(e, j, n);
  M.executar(e, { op: 'dano', ...em, qtd: q }, { voce: j, este: F.id, alvos: [], ilegal: {}, lki: {} }, (_a: any, _t: any, ops: any[]) => ops[0]); M.abe(e); };
prova(CU, 'EXARCH: o dano ao MEU Urso (não sou eu nem planeswalker) NÃO é prevenido', () => {
  const e = comCU([[0, GB], [1, HG]]); danoDe(e, 1, HG, { em: { todos: { nome: GB, zona: 'campo' } } }, 3);
  ok(naZona(e, 0, 'cemiterio').includes(GB), 'o Urso morreu: sem prevenção'); igual(naZona(e, 1, 'cemiterio').length, 0, 'nada voltou no Gigante');
});
prova(CU, 'EXARCH 3 jogadores: fonte que não é criatura do jogador 2 devolve o dano ao jogador 2, não ao 1 nem a mim', () => {
  const e = comCU([[2, 'Mountain']], 3); danoDe(e, 2, 'Mountain', { quem: 'voce' }, 3);
  igual([e.jogs[0].vida, e.jogs[1].vida, e.jogs[2].vida], [40, 40, 37], 'só o controlador da fonte levou 3');
});
prova(CU, 'EXARCH "neste turno": no turno seguinte o dano de oponente em mim já não é prevenido', () => {
  const e = comCU([[1, SA]]); const v = e.jogs[0].vida;
  danoDe(e, 1, SA, { quem: 'cadaOponente' }, 3); igual(e.jogs[0].vida, v, 'ainda no meu turno: prevenido');
  ateTurno(e, 0, 'principal1'); ateTurno(e, 1, 'principal1');
  M.executar(e, { op: 'dano', quem: 'cadaOponente', qtd: 3 }, { voce: 1, este: objN(e, 1, SA).id, alvos: [], ilegal: {}, lki: {} }, (_a: any, _t: any, ops: any[]) => ops[0]); M.abe(e);
  igual(e.jogs[0].vida, v - 3, 'depois do turno: o dano passa');
});
prova(CU, 'EXARCH dano de combate real: conjurada no turno do oponente após declarar o ataque, o Gigante não me fere e recebe os 3 (morre)', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Plains'], [0, 'Plains'], [0, 'Plains'], [1, HG]], mao: [[0, CU]] });
  ateTurno(e, 1, 'principal1'); e.jogs[1].zonas.mao.length = 0; ate(e, 'atacar');
  respE(e, (o: any) => o.a === 'atacar' && e.objs[o.id].n === HG && o.jog === 0); pronto(e.perg) >= 0 && M.responder(e, pronto(e.perg));
  for (let g = 0; g < 10 && !(e.perg && e.perg.j === 0 && e.perg.ops.some((o: any) => o.a === 'conjurar')); g++) { if (!e.perg) M.avancar(e); else M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => ['passar', 'pronto', 'nenhum'].includes(o.a)))); }
  conj(e, CU); resolveTudo(e); andaAte(e, 'final', semCombate);
  igual(e.jogs[0].vida, 40, 'sem dano'); ok(naZona(e, 1, 'cemiterio').includes(HG), 'o Gigante morreu com os 3 de volta');
});

// ───────── Mogg Assassin
const MA = 'Mogg Assassin';
prova(MA, 'EXARCH: o 1º alvo só pode ser criatura de oponente (não a minha) e o 2º é escolhido entre TODAS as criaturas', () => {
  const a = M.aleat; M.aleat = () => 0.9; const vistos: any[] = [];
  try { const e = cena({ jogs: 3, campo: [[0, MA], [0, GB], [1, SA], [2, HG]], mao: [A] }); e.perg = null; M.avancar(e);
    respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === MA);
    resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; vistos.push(p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n).sort());
      return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === (vistos.length === 1 ? HG : GB)); }); }
  finally { M.aleat = a; }
  igual(vistos[0], [HG, SA].sort(), '1º alvo: só criaturas de oponente'); ok(vistos[1].includes(GB) && vistos[1].includes(MA) && vistos[1].length === 4, '2º alvo: qualquer criatura');
});
prova(MA, 'EXARCH: com a moeda ganha e o oponente apontando a MINHA Mogg, quem morre é a criatura que eu escolhi, a Mogg vive', () => {
  const a = M.aleat; M.aleat = () => 0.9;
  try { const e = cena({ campo: [[0, MA], [1, SA]], mao: [A] }); e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === MA);
    resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === (p.j === 0 ? SA : MA)) : -1);
    ok(naZona(e, 1, 'cemiterio').includes(SA), 'Anjo destruída'); ok(objN(e, 0, MA), 'a Mogg continua'); }
  finally { M.aleat = a; }
});

// ───────── Hazel of the Rootbloom: "{T}, Pay 2 life, Tap X untapped tokens you control: Add X mana in any combination of colors."
const HZ = 'Hazel of the Rootbloom';
const fichas = (e: any, n: string) => { for (const id of e.campo) if (e.objs[id].n === n) { const o = e.objs[id]; o.ficha = M.dadoDe(e, o); } };
const viradas = (e: any, n: string) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.n === n && o.virada).length;
const soma = (m: any) => ['W', 'U', 'B', 'R', 'G', 'C'].reduce((s, c) => s + (c in m ? m[c] || 0 : 0), 0);
prova(HZ, 'EXARCH: ficha que acabou de entrar (enjoada) paga o X — o custo "virar X fichas" não é {T}; fichas já viradas não contam', () => {
  const e = cena({ campo: [[0, HZ], [0, GB], [0, GB], [0, GB]] }); fichas(e, GB);
  const H = objN(e, 0, HZ); H.doente = false; for (const id of e.campo) if (e.objs[id].n === GB) e.objs[id].doente = true;
  const gs = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.n === GB); gs[0].virada = true;
  const k = M.atvDe(e, H).findIndex((a: any) => a.deMana); const pf = M.pacotesFonte(e, H, M.atvDe(e, H)[k]);
  igual([...new Set(pf.pac.map(soma))].sort(), [1, 2], 'só 2 fichas desviradas: X de 1 a 2');
});
prova(HZ, 'EXARCH: a própria Hazel enjoada não ativa ({T} no custo), mesmo com fichas', () => {
  const e = cena({ campo: [[0, HZ], [0, GB]] }); fichas(e, GB); const H = objN(e, 0, HZ); H.doente = true;
  const a = M.atvDe(e, H).find((x: any) => x.deMana); ok(!M.podeCustoAtv(e, H, a.custo), 'enjoada: não pode');
});
prova(HZ, 'EXARCH: com 1 de vida não paga os 2 de vida (custo de vida exige ter a vida)', () => {
  const e = cena({ campo: [[0, HZ], [0, GB]] }); fichas(e, GB); const H = objN(e, 0, HZ); H.doente = false; e.jogs[0].vida = 1;
  const a = M.atvDe(e, H).find((x: any) => x.deMana); ok(!M.podeCustoAtv(e, H, a.custo), 'com 1 de vida não dá');
});

// ───────── Thornvault Forager: Forage = exilar 3 do cemitério OU sacrificar uma Comida
const TF = 'Thornvault Forager';
prova(TF, 'EXARCH: forragear sacrificando a Comida de verdade: a Comida some, o Forager vira e saem DUAS manas', () => {
  const e = cena({ campo: [[0, TF], [0, 'Forest']], mao: [[0, 'Gilded Goose'], [0, 'Ornithopter']] }); objN(e, 0, TF).doente = false;
  e.perg = null; M.avancar(e); conj(e, 'Gilded Goose'); resolveTudo(e); ok(noCampo(e, 0).includes('Food'), 'tem Comida');
  e.jogs[0].reserva = { W: 0, U: 0, B: 0, R: 0, G: 0, C: 0 };
  const ops = e.perg.ops.map((o: any, i: number) => ({ o, i })).filter(({ o }: any) => (o.a === 'manaEsc' || o.a === 'mana') && e.objs[o.id].n === TF);
  const sac = ops.find(({ o }: any) => o.k === 2); ok(sac, 'forragem por Comida oferecida'); M.responder(e, sac.i, () => true);
  for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 8; g++) M.responder(e, 0, () => true);
  ok(!noCampo(e, 0).includes('Food'), 'a Comida foi sacrificada'); ok(objN(e, 0, TF).virada, 'virou');
  igual(M.somaMana(e.jogs[0].reserva), 2, 'duas manas');
});
prova(TF, 'EXARCH: cemitério com 3 cartas mas Forager enjoado ou já virado: não forrageia', () => {
  const e = cena({ campo: [[0, TF], [0, GB, { zona: 'cemiterio' }], [0, GB, { zona: 'cemiterio' }], [0, GB, { zona: 'cemiterio' }]], mao: [A] });
  objN(e, 0, TF).doente = false; objN(e, 0, TF).virada = true; e.perg = null; M.avancar(e);
  igual(e.perg.ops.filter((o: any) => (o.a === 'manaEsc' || o.a === 'mana') && e.objs[o.id].n === TF).length, 0, 'virado: sem mana');
});

// ───────── Victory Chimes: "{T}: A player of your choice adds {C}. Victory Chimes untaps during each other player's untap step."
const VC = 'Victory Chimes';
prova(VC, 'EXARCH 3 jogadores: posso dar a mana a CADA um dos outros dois jogadores (uma opção para cada)', () => {
  const e = cena({ jogs: 3, campo: [[0, VC]], mao: [A] }); e.perg = null; M.avancar(e);
  const js = e.perg.ops.filter((o: any) => o.a === 'manaEsc' && e.objs[o.id].n === VC).map((o: any) => o.jog).sort(); igual(js, [1, 2], 'jogadores 1 e 2');
  M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'manaEsc' && e.objs[o.id].n === VC && o.jog === 2), () => true);
  igual([e.jogs[0].reserva.C, e.jogs[1].reserva.C, e.jogs[2].reserva.C], [0, 0, 1], 'foi para o jogador 2');
});
prova(VC, 'EXARCH: desvira no passo de desvirar de OUTRO jogador (não só no meu)', () => {
  const e = cena({ campo: [[0, VC]], mao: [A] }); objN(e, 0, VC).virada = true;
  ateTurno(e, 1, 'principal1'); ok(!objN(e, 0, VC).virada, 'desvirou no turno do oponente');
});

// ───────── Rottenmouth Viper: custo adicional opcional: sacrificar não-terrenos, cada um abate {1} (só do genérico)
const RV = 'Rottenmouth Viper', SR = 'Swamp';
prova(RV, 'EXARCH: o abatimento só tira do genérico — 1 Pântano + 5 artefatos paga {B} sacrificando os 5; sem Pântano nenhum não dá (a cor {B} fica)', () => {
  const e = cena({ campo: [[0, SR], ...Array(5).fill(0).map(() => [0, 'Ornithopter'])], mao: [[0, RV], A] }); e.perg = null; M.avancar(e);
  ok(podeConjurarAgora(e, RV), 'dá: {B} com o Pântano'); conj(e, RV); resolveTudo(e, (p: any) => p.tipo === 'escolha' ? 0 : -1);
  ok(noCampo(e, 0).includes(RV), 'a Viper entrou'); igual(naZona(e, 0, 'cemiterio').filter((n: string) => n === 'Ornithopter').length, 5, 'os 5 sacrificados');
  const f = cena({ campo: [...Array(6).fill(0).map(() => [0, 'Ornithopter'])], mao: [[0, RV], A] }); f.perg = null; M.avancar(f);
  ok(!podeConjurarAgora(f, RV), 'sem fonte de {B}, sacrificar não adianta');
});
prova(RV, 'EXARCH: sacrificar é opcional e a Viper (conjurada da mão) não conta como sacrificável: 6 Pântanos pagam cheio, ninguém é sacrificado', () => {
  const e = cena({ campo: [...Array(6).fill(0).map(() => [0, SR]), [0, GB]], mao: [[0, RV], A] }); e.perg = null; M.avancar(e);
  conj(e, RV); resolveTudo(e, (p: any) => p.tipo === 'escolha' ? 1 : -1);
  ok(noCampo(e, 0).includes(RV) && noCampo(e, 0).includes(GB), 'Viper entrou e o Urso fica'); igual(naZona(e, 0, 'cemiterio').length, 0, 'cemitério vazio');
});

// ───────── Fabrication Foundry: "{2}{W},{T}, Exile one or more other artifacts you control with total MV X: return artifact card with MV X or less. Activate only as a sorcery."
const FF = 'Fabrication Foundry', SOL = 'Sol Ring', MS = 'Mind Stone', OR = 'Ornithopter', PL = 'Plains';
const usaFoundry = (e: any, exila: string[], alvo: string) => {
  e.perg = null; M.avancar(e); ativa(e, FF, 0); let n = 0;
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === alvo)
    : p.tipo === 'custo' ? (n < exila.length ? p.ops.findIndex((o: any) => o.a === 'exilar' && e.objs[o.id].n === exila[n++]) : p.ops.findIndex((o: any) => o.a === 'parar')) : -1);
};
reprovada(FF, 'a soma dos VM exiladas vale: Sol Ring (1) + Mind Stone (2) devolvem um artefato de VM 3 (e até o Sol Ring exilado devolve outro Sol Ring)',
  'o X sempre vale 0: exiladasCusto lê ctx.exi, mas a habilidade ativada só guarda os ids em pil.mem.exiCusto (pilha.ts:207), então só volta carta de VM 0 — os testes do wraith30-21 só cobrem VM 0 (passam por acaso)', () => {
  const e = cena({ campo: [[0, FF], [0, PL], [0, PL], [0, PL], [0, SOL], [0, MS], [0, VC, { zona: 'cemiterio' }]], mao: [A] }); objN(e, 0, FF).doente = false;
  usaFoundry(e, [SOL, MS], VC); ok(noCampo(e, 0).includes(VC), 'o Chimes (VM 3 = 1 + 2) voltou');
});
reprovada(FF, 'exilar só o Sol Ring (VM 1) devolve um Sol Ring do cemitério (VM 1 ≤ X = 1)', 'mesmo motivo: X sempre 0', () => {
  const e = cena({ campo: [[0, FF], [0, PL], [0, PL], [0, PL], [0, SOL], [0, MS], [0, SOL, { zona: 'cemiterio' }]], mao: [A] }); objN(e, 0, FF).doente = false;
  usaFoundry(e, [SOL], SOL); igual(noCampo(e, 0).filter((n: string) => n === SOL).length, 1, 'o Sol Ring do cemitério voltou (o exilado foi embora)');
});
prova(FF, 'EXARCH: "one or more other" — sem outro artefato (a Foundry não se exila) a habilidade não ativa; e só no meu turno principal (feitiço)', () => {
  const e = cena({ campo: [[0, FF], [0, PL], [0, PL], [0, PL], [0, OR, { zona: 'cemiterio' }]], mao: [A] }); objN(e, 0, FF).doente = false; e.perg = null; M.avancar(e);
  igual(e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === FF).length, 0, 'sem outro artefato: não oferece');
  const f = cena({ campo: [[0, FF], [0, PL], [0, PL], [0, PL], [0, OR], [0, OR, { zona: 'cemiterio' }]], mao: [A] }); objN(f, 0, FF).doente = false;
  ateTurno(f, 1, 'principal1'); f.perg = null; M.avancar(f);
  ok(!(f.perg?.ops || []).some((o: any) => o.a === 'ativar' && f.objs[o.id].n === FF && f.perg.j === 0), 'no turno do oponente não ativa');
});
