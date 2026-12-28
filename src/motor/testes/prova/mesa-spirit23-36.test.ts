// src/motor/testes/prova/mesa-spirit23-36.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Nautiloid Ship … Heat Shimmer).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, cena, M, ok, igual, respE, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, andaAte, conj, alvoObj, podeConjurar, reprovada } from './ajuda';
const GB = 'Grizzly Bears', HG = 'Hill Giant', LB = 'Lightning Bolt', IS = 'Island';
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const fichas = (e: any, j = 0, n?: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j && (!n || o.n === n || (M.dadoDe(e, o).sub || []).includes(n)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const modo = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;
const paga = (s: boolean) => (p: any) => p.tipo.startsWith('aMenosQue') || p.tipo === 'talvez' || p.tipo === 'sim' ? p.ops.findIndex((o: any) => s ? (o.a === 'sim' || o.v === true) : (o.a === 'nao' || o.v === false)) : -1;
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); conj(e, n); resolveTudo(e, f); };
/** o oponente conjura `nome` no turno dele e eu fico com a prioridade com a mágica na pilha */
const eleConjura = (e: any, nome: string, terreno: string, n: number, alvo: (p: any) => number = () => -1) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < n; i++) e.por(1, terreno); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome);
  for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 6; g++) M.responder(e, Math.max(0, alvo(e.perg)));
  ok(e.perg && e.perg.j === 0 && e.pilha.length >= 1, 'prioridade minha com a mágica dele na pilha');
};
const alvoPilha = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;

// ── Spell Swindle ──
const SS = 'Spell Swindle';
prova(SS, 'Counter target spell; create X Treasures, X = mana value dela (Gigante dele, vm 4: anulado e quatro Tesouros meus)', () => {
  const e = cena({ campo: terrenos(5, 0, IS) }); e.por(0, SS, { zona: 'mao' }); eleConjura(e, HG, 'Mountain', 4);
  conj(e, SS); resolveTudo(e, alvoPilha(e, HG));
  ok(naZona(e, 1, 'cemiterio').includes(HG), 'anulado'); ok(!noCampo(e, 1).includes(HG)); igual(fichas(e, 0, 'Treasure').length, 4, 'quatro Tesouros'); igual(fichas(e, 1).length, 0, 'nada para ele');
});
prova(SS, 'controle: Bolt (vm 1) dá um Tesouro só', () => {
  const e = cena({ campo: terrenos(5, 0, IS) }); e.por(0, SS, { zona: 'mao' }); eleConjura(e, LB, 'Mountain', 1, alvoJ(0));
  conj(e, SS); resolveTudo(e, alvoPilha(e, LB)); igual(vida(e, 0), 40, 'sem dano'); igual(fichas(e, 0, 'Treasure').length, 1);
});

// ── Ovika, Enigma Goliath ──
const OV = 'Ovika, Enigma Goliath';
prova(OV, 'Flying; Ward—{3}, Pay 3 life (as duas partes)', () => {
  const e = cena({ campo: [[0, OV]] }); const o = objN(e, 0, OV); ok(M.temKw(e, o, 'voar'), 'voa'); ok(M.temKw(e, o, 'resguardo'), 'resguardo'); igual(pt(e, o), [6, 6]);
  const k = (M.dadoDe(e, o).kw || []).find((x: any) => x.k === 'resguardo') as any; igual([k.custo, k.pagar], [{ g: 3 }, { vida: 3 }]);
});
prova(OV, 'resguardo: Murder do oponente sem {3} sobrando é anulada', () => {
  const e = cena({ campo: [[0, OV], ...terrenos(3, 1, 'Swamp')] }); e.por(1, 'Murder', { zona: 'mao' }); e.turno.ativo = 1; M.avancar(e);
  conj(e, 'Murder'); alvoObj(e, OV); resolveTudo(e, ou(alvoJ(1), paga(true)));
  ok(noCampo(e, 0).includes(OV), 'não pôde pagar: anulada'); ok(naZona(e, 1, 'cemiterio').includes('Murder'));
});
prova(OV, 'mágica não-criatura minha: X fichas Goblin Phyrexiano 1/1 vermelhas com ímpeto até o fim do turno (Mind Stone, vm 2: duas)', () => {
  const e = cena({ campo: [[0, OV], ...terrenos(2, 0, 'Mountain')], mao: [[0, 'Mind Stone']] }); joga(e, 'Mind Stone');
  const g = fichas(e, 0, 'Goblin'); igual(g.length, 2, 'duas'); ok(g.every((o: any) => pt(e, o)[0] === 1 && pt(e, o)[1] === 1), '1/1');
  ok(M.coresEntre(e, [g[0]]).includes('R'), 'vermelha'); ok((M.dadoDe(e, g[0]).sub || []).includes('Phyrexian'), 'Phyrexian'); ok(g.every((o: any) => M.temKw(e, o, 'pressa')), 'ímpeto');
  andaAte(e, 'limpeza'); andaAte(e, 'manutencao'); ok(!M.temKw(e, fichas(e, 0, 'Goblin')[0], 'pressa'), 'até o fim do turno');
});
prova(OV, 'controle: mágica de criatura não dispara; mágica do oponente também não', () => {
  const e = cena({ campo: [[0, OV], ...terrenos(2, 0, 'Forest')], mao: [[0, GB]] }); joga(e, GB); igual(fichas(e, 0).length, 0, 'criatura');
  const f = cena({ campo: [[0, OV], [0, IS]], mao: [[0, 'Opt']] }); eleConjura(f, LB, 'Mountain', 1, alvoJ(0)); resolveTudo(f); igual(fichas(f, 0).length + fichas(f, 1).length, 0, 'do oponente');
});

// ── Grove of the Burnwillows ──
const GR = 'Grove of the Burnwillows';
const fonte = (e: any, n: string, k: number) => M.fontesDeMana(e, 0).find((x: any) => x.id === objN(e, 0, n).id && x.k === k);
prova(GR, '{T}: Add {C} (paga o Memnite; sozinha não paga o Llanowar pelo {C})', () => {
  const e = cena({ campo: [[0, GR]] }); const fc = fonte(e, GR, 0); ok(fc && fc.pacotes.some((p: any) => p.C === 1), '{C}');
  ok(podeConjurar(cena({ campo: [[0, GR]], mao: [[0, 'Memnite'], [0, 'Opt']] }), 'Memnite'), 'Memnite');
});
prova(GR, '{T}: Add {R} or {G} (paga o Llanowar Elves; azul não); a vida dos oponentes está em falta', () => {
  const e = cena({ campo: [[0, GR]] }); const fo = fonte(e, GR, 1); ok(fo, 'é fonte'); ok(fo.pacotes.some((p: any) => p.R === 1), '{R}'); ok(fo.pacotes.some((p: any) => p.G === 1), '{G}'); ok(!fo.pacotes.some((p: any) => p.U || p.W || p.B), 'só R ou G');
  ok(podeConjurar(cena({ campo: [[0, GR]], mao: [[0, 'Llanowar Elves']] }), 'Llanowar Elves'), 'verde');
  ok(!podeConjurar(cena({ campo: [[0, GR]], mao: [[0, 'Opt']] }), 'Opt'), 'controle: azul não');
});

// ── Chain of Smog ──
const CS = 'Chain of Smog';
prova(CS, 'Target player discards two cards (o oponente descarta 2)', () => {
  const e = cena({ campo: terrenos(2, 0, 'Swamp'), mao: [[0, CS], [1, GB], [1, HG], [1, LB]] }); const m1 = mao(e, 1);
  joga(e, CS, ou(alvoJ(1), paga(false))); igual(mao(e, 1), m1 - 2, 'dois'); igual(naZona(e, 1, 'cemiterio').length, 2); ok(naZona(e, 0, 'cemiterio').includes(CS));
});
prova(CS, 'That player may copy this spell and may choose a new target: o oponente copia e mira a mim (descarto 2); recusando, não', () => {
  const e = cena({ campo: terrenos(2, 0, 'Swamp'), mao: [[0, CS], [0, GB], [0, HG], [1, GB], [1, HG]] });
  let tv = 0, al = 0; joga(e, CS, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === (tv++ < 2 ? 'sim' : 'nao')) : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === (al++ === 0 ? 1 : 0)) : -1);
  igual(mao(e, 1), 0, 'o oponente descartou 2'); igual(mao(e, 0), 0, 'a cópia mirou a mim: descartei 2');
  const n = cena({ campo: terrenos(2, 0, 'Swamp'), mao: [[0, CS], [0, GB], [1, GB], [1, HG]] });
  joga(n, CS, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : ou(alvoJ(1), paga(false))(p));
  igual(mao(n, 1), 0); igual(mao(n, 0), 1, 'controle: recusou, minha mão fica');
});
// ── Decisive Denial ──
const DD = 'Decisive Denial';
prova(DD, 'modo 1: minha criatura luta com uma que não controlo (Gigante 3/3 mata o Urso, leva 2)', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, IS], [0, HG], [1, GB]], mao: [[0, DD]] });
  joga(e, DD, ou(modo(0), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === (e.objs[o.o].ctrl === 0 ? HG : GB)) : -1));
  ok(!noCampo(e, 1).includes(GB), 'Urso morreu'); igual(objN(e, 0, HG).dano, 2, 'o Gigante levou 2');
});
prova(DD, 'modo 2: anula mágica não-criatura a menos que pague {3} (Bolt dele sem mana: anulado)', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, IS]] }); e.por(0, DD, { zona: 'mao' }); eleConjura(e, LB, 'Mountain', 1, alvoJ(0));
  conj(e, DD); resolveTudo(e, ou(modo(1), alvoPilha(e, LB), paga(false))); igual(vida(e, 0), 40, 'sem dano'); ok(naZona(e, 1, 'cemiterio').includes(LB));
});
prova(DD, 'controle: mágica de criatura não é alvo do modo 2', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, IS], [0, IS]], mao: [[0, 'Opt']] }); e.por(0, DD, { zona: 'mao' }); eleConjura(e, HG, 'Mountain', 4);
  const a = M.carta(DD).alvos.find((x: any) => x.modo === 1); const ids = M.alvosPossiveis(e, a, { voce: 0, este: -1 }).map((x: any) => x.o);
  ok(!ids.some((i: number) => e.objs[i]?.n === HG), 'o Gigante na pilha não');
});

// ── Heat Shimmer ──
const HS = 'Heat Shimmer';
prova(HS, 'ficha cópia de criatura alvo (até a do oponente) com ímpeto; no início do final é exilada', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Mountain'), [1, HG]], mao: [[0, HS]], passo: 'principal2' }); joga(e, HS, alvoN(e, HG, 1));
  const c = fichas(e, 0, HG); igual(c.length, 1, 'cópia minha'); igual(pt(e, c[0]), [3, 3]); ok(M.temKw(e, c[0], 'pressa'), 'ímpeto');
  andaAte(e, 'final'); andaAte(e, 'limpeza'); igual(fichas(e, 0).length, 0, 'exilada no final'); ok(noCampo(e, 1).includes(HG), 'o original fica');
});

// ── Nautiloid Ship ──
const NS = 'Nautiloid Ship';
prova(NS, 'Flying; ao entrar exila o cemitério do jogador alvo (o do oponente: Gigante e Bolt; o meu fica)', () => {
  const e = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, NS]] }); e.por(1, HG, { zona: 'cemiterio' }); e.por(1, LB, { zona: 'cemiterio' }); e.por(0, GB, { zona: 'cemiterio' });
  joga(e, NS, alvoJ(1)); ok(M.temKw(e, objN(e, 0, NS), 'voar'), 'voa'); igual(naZona(e, 1, 'cemiterio'), [], 'cemitério dele vazio');
  ok(naZona(e, 1, 'exilio').includes(HG) && naZona(e, 1, 'exilio').includes(LB), 'exiladas'); igual(naZona(e, 0, 'cemiterio'), [GB], 'o meu fica');
});
prova(NS, 'Crew 3; dano de combate a jogador: pode pôr no campo, sob meu controle, uma criatura exilada com ele (o Gigante dele)', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Wastes'), [0, HG, { obj: { doente: false } }]], mao: [[0, NS]] }); e.por(1, 'Serra Angel', { zona: 'cemiterio' }); e.por(1, LB, { zona: 'cemiterio' });
  joga(e, NS, alvoJ(1)); const s = objN(e, 0, NS); s.doente = false; ok(!M.temTipo(e, s, 'Creature'), 'sem tripular não é criatura');
  e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === NS); resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => (o.id !== undefined && e.objs[o.id]?.n === HG) || o.a === 'sim'));
  ok(M.temTipo(e, s, 'Creature'), 'tripulado pelo Gigante (poder 3)');
  ate(e, 'atacar'); atacaCom(e, s); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'talvez' || p.tipo === 'sim' ? p.ops.findIndex((o: any) => o.a === 'sim' || o.v === true) : (p.ops || []).findIndex((o: any) => (o.id !== undefined && e.objs[o.id]?.n === 'Serra Angel') || (o.o !== undefined && e.objs[o.o]?.n === 'Serra Angel')));
  igual(vida(e, 1), 35, '5 de combate'); ok(noCampo(e, 0).includes('Serra Angel'), 'o Anjo dele entra do meu lado'); ok(naZona(e, 1, 'exilio').includes(LB), 'o Bolt não é criatura: fica');
});

// ── Meathook Massacre II ──
const MM = 'Meathook Massacre II';
const conjX = (e: any, n: string, x: number, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && (o.x === undefined || o.x === x)); resolveTudo(e, (p: any) => { if (p.tipo === 'x' || p.tipo === 'numero') return p.ops.findIndex((o: any) => o.v === x || o.x === x || o.n === x); return f(p); }); };
prova(MM, 'X=1 ({X}{X}{B}{B}{B}{B}, seis manas): cada jogador sacrifica uma criatura; não pago vida pela minha (vai ao cemitério); a dele: ele não paga e volta do meu lado com finality', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Swamp'), [0, GB], [1, HG]] });
  e.por(0, MM, { zona: 'mao' }); conjX(e, MM, 1, (p: any) => p.tipo.startsWith('aMenosQue') ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1);
  ok(noCampo(e, 0).includes(MM), 'entrou'); ok(naZona(e, 0, 'cemiterio').includes(GB), 'meu Urso: não paguei, fica no cemitério'); igual(vida(e, 0), 40);
  const g = objN(e, 0, HG); ok(g, 'o Gigante dele voltou do meu lado'); igual((g.marc as any).finality, 1, 'com finality'); igual(vida(e, 1), 40);
});
prova(MM, 'pago 3 de vida pela minha e ela volta com finality; ele paga 3 pela dele e ela fica no cemitério', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Swamp'), [0, GB], [1, HG]] });
  e.por(0, MM, { zona: 'mao' }); conjX(e, MM, 1, (p: any) => p.tipo.startsWith('aMenosQue') ? p.ops.findIndex((o: any) => o.a === 'pagar') : -1);
  const u = objN(e, 0, GB); ok(u, 'o Urso voltou'); igual((u.marc as any).finality, 1, 'com finality'); igual(vida(e, 0), 37, 'paguei 3');
  ok(naZona(e, 1, 'cemiterio').includes(HG), 'ele pagou: fica no cemitério dele'); igual(vida(e, 1), 37, 'ele pagou 3'); ok(!noCampo(e, 0).includes(HG));
});

// ── Serra Paragon ──
const SP = 'Serra Paragon';
const opsAgora = (e: any) => { e.perg = null!; M.avancar(e); return e.perg?.ops || []; };
prova(SP, 'Flying; no meu turno, uma vez: conjurar permanente de vm ≤ 3 do cemitério (Urso) — e aí não jogo o terreno do cemitério', () => {
  const e = cena({ campo: [[0, SP], ...terrenos(2, 0, 'Forest')] }); ok(M.temKw(e, objN(e, 0, SP), 'voar'), 'voa');
  const u = e.por(0, GB, { zona: 'cemiterio' }); const f = e.por(0, 'Forest', { zona: 'cemiterio' }); const h = e.por(0, HG, { zona: 'cemiterio' });
  const ops = opsAgora(e); ok(ops.some((o: any) => o.a === 'conjurar' && o.id === u.id), 'o Urso'); ok(ops.some((o: any) => o.a === 'terreno' && o.id === f.id), 'a Floresta');
  ok(!ops.some((o: any) => o.id === h.id), 'o Gigante (vm 4) não');
  e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && o.id === u.id); resolveTudo(e); ok(noCampo(e, 0).includes(GB), 'Urso no campo');
  ok(!opsAgora(e).some((o: any) => o.a === 'terreno' && o.id === f.id), 'uma vez por turno: a Floresta não');
});
prova(SP, 'jogar terreno do cemitério (a Floresta entra; no turno do oponente não há a permissão)', () => {
  const e = cena({ campo: [[0, SP], ...terrenos(2, 0, 'Forest')] }); const f = e.por(0, 'Forest', { zona: 'cemiterio' });
  e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && o.id === f.id); resolveTudo(e); igual(noCampo(e, 0).filter(n => n === 'Forest').length, 3, 'Floresta do cemitério');
  const g = cena({ campo: [[0, SP], [0, IS]], mao: [[0, 'Opt']] }); const ug = g.por(0, 'Ornithopter', { zona: 'cemiterio' }); g.por(1, LB, { zona: 'mao' }); g.por(1, 'Mountain');
  g.turno.ativo = 1; g.perg = null!; M.avancar(g); for (let k = 0; g.perg && g.perg.j !== 0 && k < 6; k++) respE(g, (o: any) => o.a === 'passar');
  igual([g.turno.ativo, g.perg?.j], [1, 0], 'prioridade minha no turno dele'); ok(!(g.perg?.ops || []).some((o: any) => o.id === ug.id), 'turno dele: não');
});
reprovada(SP, 'depois de jogar o terreno do cemitério, a vez do turno acabou (o Urso do cemitério não é mais oferecido)', 'o limite de podeJogar só conta mágica conjurada: terreno jogado pela permissão não gasta o limite 1', () => {
  const e = cena({ campo: [[0, SP], ...terrenos(2, 0, 'Forest')] }); const u = e.por(0, GB, { zona: 'cemiterio' }); const f = e.por(0, 'Forest', { zona: 'cemiterio' });
  e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && o.id === f.id); resolveTudo(e);
  ok(!opsAgora(e).some((o: any) => o.a === 'conjurar' && o.id === u.id), 'já usou a vez');
});

// ── Kellan, the Fae-Blooded // Birthright Boon ──
const KF = 'Kellan, the Fae-Blooded', BB = 'Birthright Boon';
const prende = (e: any, eq: string, cri: string) => { const s = objN(e, 0, eq), u = objN(e, 0, cri); s.anexo = { id: u.id, ts: u.ts }; e.vCamada = (e.vCamada || 0) + 1; };
prova('Kellan, the Fae-Blooded // Birthright Boon', 'Double strike; outras criaturas minhas +1/+0 por Aura e Equipamento presos nele (Bonesplitter + Rancor: Urso 4/2; Urso do oponente não)', () => {
  const e = cena({ campo: [[0, KF], [0, GB], [0, 'Bonesplitter'], [0, 'Rancor'], [1, GB]] }); const k = objN(e, 0, KF); ok(M.temKw(e, k, 'golpeDuplo'), 'golpe duplo');
  igual(pt(e, objN(e, 0, GB)), [2, 2], 'nada preso: nada'); prende(e, 'Bonesplitter', KF); igual(pt(e, objN(e, 0, GB)), [3, 2], 'um');
  prende(e, 'Rancor', KF); igual(pt(e, objN(e, 0, GB)), [4, 2], 'dois'); igual(pt(e, objN(e, 1, GB)), [2, 2], 'do oponente não');
  igual(pt(e, k), [2 + 2 + 2, 2], 'ele mesmo não ganha o +1/+0 (só os bônus do Bonesplitter e Rancor)');
});
prova('Kellan, the Fae-Blooded // Birthright Boon', 'controle: Equipamento preso em outra criatura não conta', () => {
  const e = cena({ campo: [[0, KF], [0, GB], [0, HG], [0, 'Bonesplitter']] }); prende(e, 'Bonesplitter', HG); igual(pt(e, objN(e, 0, GB)), [2, 2]);
});
prova('Kellan, the Fae-Blooded // Birthright Boon', 'Birthright Boon ({1}{W}, aventura): busca Aura ou Equipamento, revela e põe na mão; embaralha; a carta vai ao exílio', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Wastes']], mao: [[0, KF]] }); for (const n of [GB, 'Bonesplitter', HG]) e.por(0, n, { zona: 'grimorio' });
  const vistos: string[] = []; e.perg = null!; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === KF && o.face === 0);
  resolveTudo(e, (p: any) => { const k = (p.ops || []).findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === 'Bonesplitter'); if (k >= 0) { p.ops.forEach((o: any) => o.id !== undefined && vistos.push(e.objs[o.id].n)); } return k; });
  ok(naZona(e, 0, 'mao').includes('Bonesplitter'), 'na mão'); ok(!vistos.includes(GB) && !vistos.includes(HG), 'só Aura/Equipamento: ' + vistos); ok(naZona(e, 0, 'exilio').includes(KF), 'em aventura no exílio');
});
