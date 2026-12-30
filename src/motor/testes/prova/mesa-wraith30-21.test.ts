// src/motor/testes/prova/mesa-wraith30-21.test.ts — WRAITHSEER 30/12: cartas com "falta", conserto pela causa.
// Família 1 (mana com custo variável: "Tap X untapped tokens: Add X mana in any combination of colors", virarOutros qtd 'X'
//   na habilidade de mana; um pacote por X, mana-custo.ts pacotesVirX): Hazel of the Rootbloom.
//   Forage ("exile three cards from your graveyard or sacrifice a Food", 701.61a) = custo com duas formas: uma habilidade por forma,
//   como a Camellia, the Seedmiser; a de exilar do cemitério é escolha de quem paga (manaEsc): Thornvault Forager.
// Família 2 (mana para outro jogador: "{T}: A player of your choice adds {C}", op mana quem 'umJogador'; pelo plano vai para
//   quem ativa, e a manaEsc oferece dá-la a cada outro jogador, op.jog, pilha/manaesc.ts): Victory Chimes.
// Família 3 (custo adicional variável: "you may sacrifice any number of nonland permanents. This spell costs {1} less for each",
//   exilaParaPagar com de 'campo' + sacrifica, o mesmo do "exile any number of … cards", pilha/exilar-paga.ts): Rottenmouth Viper.
//   Mesma família (custo que exila/sacrifica um número variável e o efeito lê o total): Fabrication Foundry ("exile one or more other
//   artifacts you control with total mana value X": exilarDe do campo com min 1; o alvo volta se VM ≤ soma das exiladas, 608.2b).
//   Reprovada: Transmute Artifact (falta busca com destino pela comparação de VM e "you may pay {X}, the difference").
// O esperado vem do texto Oracle.
import { prova, reprovada, cena as cenaBase, M, ok, igual, objN, conj, resolveTudo, noCampo, podeConjurarAgora, naZona, ativa } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const GB = 'Grizzly Bears', HZ = 'Hazel of the Rootbloom';
const fichas = (e: any, n: string) => { for (const id of e.campo) if (e.objs[id].n === n) { const o = e.objs[id]; o.ficha = M.dadoDe(e, o); } };
const viradas = (e: any, n: string) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.n === n && o.virada).length;
const soma = (m: any) => ['W', 'U', 'B', 'R', 'G', 'C'].reduce((s, c) => s + (m[c] || 0), 0);

// ───────── Família 1: virarOutros com X na habilidade de mana (605.3, 107.3a)
prova('Hazel of the Rootbloom', 'regra: "{T}, Pay 2 life, Tap X untapped tokens: Add X mana in any combination of colors": um pacote por X, quem paga escolhe; vira só X fichas', () => {
  const e = cena({ campo: [[0, HZ], [0, GB], [0, GB], [0, GB]] }); fichas(e, GB);
  const H = objN(e, 0, HZ); H.doente = false; const k = M.atvDe(e, H).findIndex((a: any) => a.deMana); ok(k >= 0, 'tem habilidade de mana');
  const pf = M.pacotesFonte(e, H, M.atvDe(e, H)[k]); igual([...new Set(pf.pac.map(soma))].sort(), [1, 2, 3], 'X de 1 a 3');
  ok(pf.pac.some((p: any) => p.B === 1 && p.G === 1 && p.R === 0 && soma(p) === 2), 'combinação de cores (B+G)');
  const i = pf.pac.findIndex((p: any) => p.W === 1 && p.U === 1 && soma(p) === 2);
  M.ativarMana(e, 0, H.id, k, i);
  igual(viradas(e, GB), 2, 'X = 2: duas fichas viradas'); ok(H.virada, 'Hazel virada'); igual(e.jogs[0].vida, 38, 'pagou 2 de vida');
  igual([e.jogs[0].reserva.W, e.jogs[0].reserva.U], [1, 1], 'W e U na reserva');
});
prova('Hazel of the Rootbloom', 'controle: criatura que não é ficha não paga o X; o plano de pagamento usa a Hazel para conjurar o Gigante ({3}{R}) com 3 fichas', () => {
  const e0 = cena({ campo: [[0, HZ], [0, GB]] }); const H0 = objN(e0, 0, HZ); H0.doente = false;
  ok(!M.podeCustoAtv(e0, H0, M.atvDe(e0, H0).find((a: any) => a.deMana).custo), 'sem ficha, não ativa');
  const e = cena({ campo: [[0, HZ], [0, GB], [0, GB], [0, GB], [0, 'Forest']], mao: [[0, 'Hill Giant'], [0, 'Ornithopter']] }); fichas(e, GB); objN(e, 0, HZ).doente = false;
  e.perg = null; M.avancar(e); ok(podeConjurarAgora(e, 'Hill Giant'), 'pode conjurar o Gigante'); conj(e, 'Hill Giant'); resolveTudo(e);
  ok(noCampo(e, 0).includes('Hill Giant'), 'o Gigante entrou (o vermelho veio da Hazel)'); igual(viradas(e, GB), 3, 'as três fichas viradas');
});

const TF = 'Thornvault Forager';
const reserva = (e: any) => { const R = e.jogs[0].reserva; return ['W', 'U', 'B', 'R', 'G', 'C'].filter(c => R[c]).map(c => c + R[c]).join(''); };
const opsForager = (e: any) => { e.perg = null; M.avancar(e); return e.perg.ops.map((o: any, i: number) => ({ o, i })).filter(({ o }: any) => (o.a === 'manaEsc' || o.a === 'mana') && e.objs[o.id].n === TF); };
prova('Thornvault Forager', 'regra: forragear exilando 3 cartas do cemitério: "{T}, Forage: Add two mana in any combination of colors" (R+B); o cemitério vai ao exílio', () => {
  const e = cena({ campo: [[0, TF], [0, GB, { zona: 'cemiterio' }], [0, GB, { zona: 'cemiterio' }], [0, 'Hill Giant', { zona: 'cemiterio' }]], mao: [[0, 'Ornithopter']] }); objN(e, 0, TF).doente = false;
  const l = opsForager(e).filter(({ o }: any) => o.k === 1); ok(l.length > 0, 'forragem pelo cemitério oferecida');
  const x = l.find(({ o }: any) => { const p = M.pacotesFonte(e, objN(e, 0, TF), M.atvDe(e, objN(e, 0, TF))[1]).pac || []; const q = (o.a === 'manaEsc' ? null : p[o.escolha || 0]); return !q || (q.R === 1 && q.B === 1); });
  M.responder(e, x.i, () => true); for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 8; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.v === undefined || /R.*B|B.*R|RB|BR/.test(String(o.v))) >= 0 ? e.perg.ops.findIndex((o: any) => o.v === undefined || /R.*B|B.*R|RB|BR/.test(String(o.v))) : 0, () => true);
  igual(e.jogs[0].zonas.cemiterio.length, 0, 'as 3 cartas saíram do cemitério'); igual(e.jogs[0].zonas.exilio.length, 3, '3 no exílio');
  igual(M.somaMana(e.jogs[0].reserva), 2, 'duas manas'); ok(objN(e, 0, TF).virada, 'virado');
});
prova('Thornvault Forager', 'controle: com 2 cartas no cemitério e sem Comida, só a mana {G} simples; com Comida, sacrificá-la paga o Forage', () => {
  const e = cena({ campo: [[0, TF], [0, GB, { zona: 'cemiterio' }], [0, GB, { zona: 'cemiterio' }]], mao: [[0, 'Ornithopter']] }); objN(e, 0, TF).doente = false;
  igual(opsForager(e).filter(({ o }: any) => o.k === 1 || o.k === 2).length, 0, 'sem como forragear');
  const F = cena({ campo: [[0, TF], [0, 'Forest']], mao: [[0, 'Gilded Goose'], [0, 'Ornithopter']] }); objN(F, 0, TF).doente = false;
  F.perg = null; M.avancar(F); conj(F, 'Gilded Goose'); resolveTudo(F); ok(noCampo(F, 0).includes('Food'), 'tem Comida');
  const o = objN(F, 0, TF), k = 2; ok(M.podeCustoAtv(F, o, M.atvDe(F, o)[k].custo) || M.podeManaEsc(F, 0, o, k), 'pode forragear com a Comida');
});

// ───────── Família 2: a mana vai para o jogador escolhido (106.4, 605.3a)
const VC = 'Victory Chimes';
prova('Victory Chimes', 'regra: "a player of your choice adds {C}": a opção de dar a mana ao oponente põe {C} na reserva dele, não na minha', () => {
  const e = cena({ campo: [[0, VC]], mao: [[0, 'Ornithopter']] }); e.perg = null; M.avancar(e);
  const k = e.perg.ops.findIndex((o: any) => o.a === 'manaEsc' && e.objs[o.id].n === VC && o.jog === 1); ok(k >= 0, 'opção de dar ao oponente');
  ok(!e.perg.ops.some((o: any) => o.a === 'manaEsc' && e.objs[o.id].n === VC && o.jog === undefined), 'a minha fica no plano (mana), não duplica');
  M.responder(e, k, () => true);
  igual([e.jogs[0].reserva.C, e.jogs[1].reserva.C], [0, 1], 'o {C} foi para o oponente'); ok(objN(e, 0, VC).virada, 'virou');
});
prova('Victory Chimes', 'controle: escolhendo a si mesmo, a mana paga a minha mágica (Ornithopter de {0} não precisa; Grizzly Bears {1}{G} com Floresta + Chimes)', () => {
  const e = cena({ campo: [[0, VC], [0, 'Forest']], mao: [[0, GB], [0, 'Ornithopter']] }); e.perg = null; M.avancar(e);
  ok(podeConjurarAgora(e, GB), 'pode conjurar o Urso'); conj(e, GB); resolveTudo(e);
  ok(noCampo(e, 0).includes(GB), 'o Urso entrou'); ok(objN(e, 0, VC).virada, 'o Chimes pagou');
});

// ───────── Família 3: sacrificar quantas quiser como custo adicional, cada uma abate {1} (601.2b, 601.2f)
const RV = 'Rottenmouth Viper', OR = 'Ornithopter', SR = 'Swamp';
prova('Rottenmouth Viper', 'regra: com 4 terrenos e 2 permanentes não-terreno, conjura a Viper ({5}{B}) sacrificando as 2 (custa {3}{B}); os terrenos não são sacrificados', () => {
  const e = cena({ campo: [[0, SR], [0, SR], [0, SR], [0, SR], [0, GB], [0, OR]], mao: [[0, RV], [0, 'Ornithopter']] }); e.perg = null; M.avancar(e);
  ok(podeConjurarAgora(e, RV), 'pode conjurar com 4 terrenos'); conj(e, RV); resolveTudo(e, (p: any) => p.tipo === 'escolha' ? 0 : -1);
  ok(noCampo(e, 0).includes(RV), 'a Viper entrou'); igual(noCampo(e, 0).filter((n: string) => n === SR).length, 4, 'os 4 Pântanos ficam');
  ok(!noCampo(e, 0).includes(GB) && naZona(e, 0, 'cemiterio').includes(GB), 'o Urso foi sacrificado'); ok(naZona(e, 0, 'cemiterio').includes(OR), 'o Ornithopter também');
});
prova('Rottenmouth Viper', 'controle: com 6 terrenos não sacrifica nada (opcional); com 4 terrenos e 1 não-terreno não dá (faltaria {1})', () => {
  const e = cena({ campo: [...Array(6).fill(0).map(() => [0, SR]), [0, GB]], mao: [[0, RV], [0, 'Ornithopter']] }); e.perg = null; M.avancar(e);
  conj(e, RV); resolveTudo(e, (p: any) => p.tipo === 'escolha' ? 0 : -1); ok(noCampo(e, 0).includes(RV), 'entrou'); ok(noCampo(e, 0).includes(GB), 'o Urso fica');
  const f = cena({ campo: [[0, SR], [0, SR], [0, SR], [0, SR], [0, GB]], mao: [[0, RV], [0, 'Ornithopter']] }); f.perg = null; M.avancar(f);
  ok(!podeConjurarAgora(f, RV), 'não dá: 4 + 1 < 6');
});

const FF = 'Fabrication Foundry', SOL = 'Sol Ring', PL = 'Plains';
const usaFoundry = (e: any, exila: string[], alvo: string) => {
  e.perg = null; M.avancar(e); ativa(e, FF, 0); let n = 0;
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === alvo)
    : p.tipo === 'custo' ? (n < exila.length ? p.ops.findIndex((o: any) => o.a === 'exilar' && e.objs[o.id].n === exila[n++]) : p.ops.findIndex((o: any) => o.a === 'parar')) : -1);
};
prova('Fabrication Foundry', 'regra: exila Sol Ring + Ornithopter (VM total 1) e devolve um Ornithopter (VM 0) do cemitério ao campo', () => {
  const e = cena({ campo: [[0, FF], [0, PL], [0, PL], [0, PL], [0, SOL], [0, OR], [0, OR, { zona: 'cemiterio' }]], mao: [[0, 'Ornithopter']] }); objN(e, 0, FF).doente = false;
  usaFoundry(e, [SOL, OR], OR);
  igual(naZona(e, 0, 'exilio').sort(), [OR, SOL].sort(), 'as duas exiladas'); igual(noCampo(e, 0).filter((n: string) => n === OR).length, 1, 'o Ornithopter voltou');
  igual(naZona(e, 0, 'cemiterio').length, 0, 'cemitério vazio'); ok(objN(e, 0, FF).virada, 'a Foundry virou');
});
prova('Fabrication Foundry', 'controle: exilando só o Ornithopter (VM 0) o Sol Ring (VM 1) do cemitério não volta', () => {
  const e = cena({ campo: [[0, FF], [0, PL], [0, PL], [0, PL], [0, OR], [0, SOL, { zona: 'cemiterio' }]], mao: [[0, 'Ornithopter']] }); objN(e, 0, FF).doente = false;
  usaFoundry(e, [OR], SOL);
  ok(naZona(e, 0, 'cemiterio').includes(SOL), 'o Sol Ring fica no cemitério'); ok(naZona(e, 0, 'exilio').includes(OR), 'o Ornithopter foi exilado');
});

reprovada('Transmute Artifact', 'achado de VM maior que o sacrificado: pagar {X} da diferença põe no campo; sem pagar vai ao cemitério',
  'o buscar não guarda a carta achada para comparar o VM com o do sacrificado e oferecer "you may pay {X}" (X = diferença); hoje só busca até o VM do sacrificado', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island'], [0, 'Island'], [0, OR]], mao: [[0, 'Transmute Artifact']] }); e.por(0, SOL, { zona: 'grimorio' });
  e.perg = null; M.avancar(e); conj(e, 'Transmute Artifact'); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1);
  ok(noCampo(e, 0).includes(SOL), 'pagou {1} (1 − 0) e o Sol Ring entrou');
});
