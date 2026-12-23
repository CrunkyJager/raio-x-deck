// src/motor/testes/prova/mesa-spirit23-45.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Transmutation Font … Ojer Pakpatiq).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, cena, M, ok, igual, respE, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, andaAte, conj, ativa, alvoObj } from './ajuda';
const GB = 'Grizzly Bears', LB = 'Lightning Bolt', IS = 'Island';
const vida = (e: any, j: number) => e.jogs[j].vida;
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const fichas = (e: any, j = 0, n?: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j && (!n || o.n === n || (M.dadoDe(e, o).sub || []).includes(n)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const modo = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const usa = (e: any, n: string, k = 0, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };

// ── Transmutation Font ──
const TF = 'Transmutation Font';
prova(TF, '{T}: Create your choice of a Blood token, a Clue token, or a Food token (cada modo dá a ficha certa)', () => {
  for (const [m, n] of [[0, 'Blood'], [1, 'Clue'], [2, 'Food']] as const) {
    const e = cena({ campo: [[0, TF]] }); usa(e, TF, 0, modo(m));
    igual(fichas(e, 0).map((o: any) => o.n), [n], 'modo ' + m); ok(objN(e, 0, TF).virada, 'virou');
  }
});

// ── Grievous Wound ──
const GW = 'Grievous Wound';
const ferida = (e: any, em: number) => e.por(0, GW, { obj: { encJog: em } });
prova(GW, 'Enchant player: conjurada, encanta o oponente escolhido (as duas linhas de efeito estão em falta)', () => {
  const e = cena({ campo: terrenos(5, 0, 'Swamp'), mao: [[0, GW]] }); joga(e, GW, alvoJ(1));
  const g = objN(e, 0, GW); ok(g, 'no campo'); igual(g.encJog, 1, 'encanta o jogador 1');
});
prova(GW, 'presa ao oponente: Bolt tira 3 e o gatilho tira metade da vida que sobrou, arredondada para cima (37 → 18; WRAITHSEER 23/12)', () => {
  const e = cena({ campo: [[0, 'Mountain']], mao: [[0, LB]] }); ferida(e, 1); joga(e, LB, alvoJ(1)); igual(vida(e, 1), 18);
});

// ── Mutable Explorer ──
const MX = 'Mutable Explorer';
prova(MX, 'Changeling; ao entrar cria uma ficha Mutavault virada ({T}: {C}; {1}: vira 2/2 com todos os tipos, ainda terreno)', () => {
  const e = cena({ campo: terrenos(3, 0, 'Forest'), mao: [[0, MX]] }); joga(e, MX);
  const x = objN(e, 0, MX); ok(M.temKw(e, x, 'metamorfo'), 'metamorfo'); igual(pt(e, x), [1, 1]);
  const [v] = fichas(e, 0, 'Mutavault'); ok(v, 'ficha'); ok(v.virada, 'virada'); ok(M.temTipo(e, v, 'Land'), 'terreno'); ok(!M.temTipo(e, v, 'Creature'), 'ainda não criatura');
});
prova(MX, 'a ficha Mutavault: {1}: vira criatura 2/2 até o fim do turno e segue terreno', () => {
  const e = cena({ campo: terrenos(4, 0, 'Forest'), mao: [[0, MX]] }); joga(e, MX);
  usa(e, 'Mutavault'); const v = fichas(e, 0, 'Mutavault')[0];
  ok(M.temTipo(e, v, 'Creature') && M.temTipo(e, v, 'Land'), 'criatura e terreno'); igual(pt(e, v), [2, 2]);
  ok((M.dadoDe(e, v).sub || []).length > 0 || JSON.stringify(M.dadoDe(e, v)).includes('todosTipos'), 'todos os tipos de criatura');
});

// ── Squirrel Nest ──
const SN = 'Squirrel Nest';
prova(SN, 'Enchanted land has "{T}: Create a 1/1 green Squirrel creature token"', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, SN]] }); const s = objN(e, 0, SN), f = objN(e, 0, 'Forest'); s.anexo = { id: f.id, ts: f.ts }; e.vCamada = (e.vCamada || 0) + 1;
  usa(e, 'Forest', 0); const q = fichas(e, 0, 'Squirrel'); igual(q.length, 1, 'um Esquilo'); igual(pt(e, q[0]), [1, 1]); ok(M.coresEntre(e, [q[0]]).includes('G'), 'verde');
  ok(objN(e, 0, 'Forest').virada, 'a terra virou');
});
prova(SN, 'controle: terreno sem o ninho não cria nada', () => {
  const e = cena({ campo: [[0, 'Forest']] }); e.perg = null!; M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Forest'), 'sem habilidade de ficha');
});

// ── Decadent Dragon // Expensive Taste ──
const DD = 'Decadent Dragon // Expensive Taste';
prova(DD, 'Flying, trample; whenever this creature attacks, create a Treasure token', () => {
  const e = cena({ campo: [[0, 'Decadent Dragon']] }); const d = objN(e, 0, 'Decadent Dragon'); ok(M.temKw(e, d, 'voar') && M.temKw(e, d, 'atropelar')); igual(pt(e, d), [4, 4]);
  ate(e, 'atacar'); atacaCom(e, d); fecha(e, 'atacar'); resolveTudo(e); igual(fichas(e, 0, 'Treasure').length, 1, 'um Tesouro');
});
prova(DD, 'Expensive Taste: exila as duas do topo do oponente virada para baixo; posso jogá-las (o terreno também)', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Swamp'), [0, 'Mountain']], mao: [[0, 'Decadent Dragon']] });
  e.por(1, 'Forest', { zona: 'grimorio' }); e.por(1, GB, { zona: 'grimorio' });
  e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Decadent Dragon' && o.face === 0);
  resolveTudo(e, alvoJ(1));
  const ex = naZona(e, 1, 'exilio'); ok(ex.includes(GB) && ex.includes('Forest'), 'as duas no exílio: ' + ex);
  ok(naZona(e, 0, 'exilio').includes('Decadent Dragon'), 'o dragão em aventura');
  e.perg = null!; M.avancar(e); ok(e.perg.ops.some((o: any) => (o.a === 'terreno' || o.a === 'jogar') && e.objs[o.id].n === 'Forest'), 'posso jogar o terreno exilado');
});

// ── Doubling Cube: a habilidade está em falta ──
prova('Doubling Cube', 'artefato de 2 que entra (a habilidade de dobrar a reserva está em falta)', () => {
  const e = cena({ campo: terrenos(2, 0, IS), mao: [[0, 'Doubling Cube']] }); joga(e, 'Doubling Cube'); ok(noCampo(e, 0).includes('Doubling Cube'));
});

// ── Ride the Shoopuf ──
const RS = 'Ride the Shoopuf';
prova(RS, 'Landfall: terreno meu entra, +1/+1 na criatura alvo minha', () => {
  const e = cena({ campo: [[0, RS], [0, GB]], mao: [[0, 'Forest']] }); e.perg = null!; M.avancar(e);
  respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === 'Forest'); resolveTudo(e, alvoN(e, GB, 0));
  igual(pt(e, objN(e, 0, GB)), [3, 3]);
});
prova(RS, 'controle: terreno do oponente entrando não dispara', () => {
  const e = cena({ campo: [[0, RS], [0, GB]] }); e.por(1, 'Forest'); resolveTudo(e); igual(pt(e, objN(e, 0, GB)), [2, 2]);
});
prova(RS, '{5}{G}{G}: vira uma criatura Fera 7/7, além de encantamento (e fica assim)', () => {
  const e = cena({ campo: [[0, RS], ...terrenos(7, 0, 'Forest')] }); usa(e, RS); const r = objN(e, 0, RS);
  ok(M.temTipo(e, r, 'Creature') && M.temTipo(e, r, 'Enchantment'), 'criatura e encantamento'); igual(pt(e, r), [7, 7]);
  andaAte(e, 'limpeza'); andaAte(e, 'manutencao'); ok(M.temTipo(e, objN(e, 0, RS), 'Creature'), 'não acaba no fim do turno');
});

// ── Fain, the Broker ──
const FB = 'Fain, the Broker';
prova(FB, '{T}, Sacrifice a creature: dois +1/+1 na criatura alvo', () => {
  const e = cena({ campo: [[0, FB], [0, GB], [0, 'Hill Giant']] }); usa(e, FB, 0, ou(alvoN(e, 'Hill Giant'), (p: any) => p.tipo === 'sacrificar' || p.tipo === 'custo' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === GB) : -1));
  ok(naZona(e, 0, 'cemiterio').includes(GB), 'sacrificou o Urso'); igual(pt(e, objN(e, 0, 'Hill Giant')), [5, 5]);
});
prova(FB, '{T}, Remove a counter from a creature you control: um Tesouro', () => {
  const e = cena({ campo: [[0, FB], [0, GB]] }); objN(e, 0, GB).marc = { '+1/+1': 1 }; e.vCamada = (e.vCamada || 0) + 1;
  usa(e, FB, 1); igual(fichas(e, 0, 'Treasure').length, 1); igual((objN(e, 0, GB).marc as any)['+1/+1'] || 0, 0, 'tirou o marcador');
});
prova(FB, '{T}, Sacrifice an artifact: Tinteiro 2/1 branco e preto com voar', () => {
  const e = cena({ campo: [[0, FB], [0, 'Mind Stone']] }); usa(e, FB, 1);
  ok(naZona(e, 0, 'cemiterio').includes('Mind Stone')); const [k] = fichas(e, 0, 'Inkling'); ok(k, 'Inkling'); igual(pt(e, k), [2, 1]); ok(M.temKw(e, k, 'voar'));
  const c = M.coresEntre(e, [k]); ok(c.includes('W') && c.includes('B'), 'branco e preto');
});
prova(FB, '{3}{B}: Untap Fain (vira, desvira e usa de novo)', () => {
  const e = cena({ campo: [[0, FB], [0, 'Mind Stone'], [0, 'Sol Ring'], ...terrenos(4, 0, 'Swamp')] }); usa(e, FB, 1, (p: any) => p.ops ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Mind Stone') : -1);
  ok(objN(e, 0, FB).virada); usa(e, FB); ok(!objN(e, 0, FB).virada, 'desvirou');
});

// ── Counterbalance ──
const CB = 'Counterbalance';
const eleConj = (e: any, nome: string, terreno: string, n: number, alvo: (p: any) => number = () => -1) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < n; i++) e.por(1, terreno); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome);
  for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 6; g++) M.responder(e, Math.max(0, alvo(e.perg)));
};
const sim = (p: any) => ['talvez', 'sim', 'gatilhoTalvez'].includes(p.tipo) || p.ops?.some((o: any) => o.a === 'sim') ? p.ops.findIndex((o: any) => o.a === 'sim' || o.v === true) : -1;
prova(CB, 'oponente conjura; revelo o topo com o mesmo VM: anulada (Bolt vm 1 x Opt vm 1)', () => {
  const e = cena({ campo: [[0, CB]] }); e.por(0, 'Opt', { zona: 'grimorio' }); eleConj(e, LB, 'Mountain', 1, alvoJ(0)); resolveTudo(e, sim);
  igual(vida(e, 0), 40, 'anulado'); ok(naZona(e, 1, 'cemiterio').includes(LB));
});
prova(CB, 'controle: VM diferente (topo Hill Giant vm 4): a mágica resolve', () => {
  const e = cena({ campo: [[0, CB]] }); e.por(0, 'Hill Giant', { zona: 'grimorio' }); eleConj(e, LB, 'Mountain', 1, alvoJ(0)); resolveTudo(e, sim);
  igual(vida(e, 0), 37);
});
prova(CB, 'controle: mágica minha não dispara', () => {
  const e = cena({ campo: [[0, CB], [0, 'Mountain']], mao: [[0, LB]] }); e.por(0, 'Opt', { zona: 'grimorio' }); joga(e, LB, alvoJ(1)); igual(vida(e, 1), 37);
});

// ── Ojer Pakpatiq, Deepest Epoch // Temple of Cyclical Time ──
const OP = 'Ojer Pakpatiq, Deepest Epoch', TC = 'Temple of Cyclical Time';
prova(OP, 'Flying, 4/3 (o rebote dado às instantâneas está em falta)', () => {
  const e = cena({ campo: [[0, OP]] }); ok(M.temKw(e, objN(e, 0, OP), 'voar')); igual(pt(e, objN(e, 0, OP)), [4, 3]);
});
prova(OP, 'controle: feitiço vai para o cemitério normalmente', () => {
  const e = cena({ campo: [[0, OP], [0, 'Swamp'], [0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Sign in Blood']] }); joga(e, 'Sign in Blood', alvoJ(0));
  ok(naZona(e, 0, 'cemiterio').includes('Sign in Blood'));
});
prova(OP, 'quando morre: volta virada e transformada (Templo, terreno) com três marcadores de tempo', () => {
  const e = cena({ campo: [[0, OP]] }); M.mover(e, objN(e, 0, OP).id, 'cemiterio'); e.perg = null!; M.avancar(e); resolveTudo(e);
  const t = e.objs[e.campo.find((i: number) => e.objs[i].ctrl === 0 && (e.objs[i].n === OP || e.objs[i].n === TC))!];
  ok(t, 'voltou'); ok(t.virada, 'virada'); ok(M.temTipo(e, t, 'Land'), 'terreno'); igual((t.marc as any).time, 3, 'três de tempo');
  // {T}: Add {U} e tira um marcador de tempo: o motor não oferece a mana do Templo nesta cena (não provado aqui).
});
