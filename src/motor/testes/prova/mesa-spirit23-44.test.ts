// src/motor/testes/prova/mesa-spirit23-44.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Rite of the Raging Storm … Speaker of the Heavens).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, cena, M, ok, igual, respE, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, andaAte, conj, mais1, ativa, opsDe } from './ajuda';
const GB = 'Grizzly Bears', IS = 'Island';
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const fichas = (e: any, j = 0, n?: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j && (!n || o.n === n || (M.dadoDe(e, o).sub || []).includes(n)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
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

// ── Rite of the Raging Storm ──
const RT = 'Rite of the Raging Storm', LR = 'Lightning Rager';
prova(RT, 'manutenção de cada jogador: AQUELE jogador cria Lightning Rager 5/1 vermelho Elemental com atropelar e ímpeto', () => {
  const e = cena({ campo: [[0, RT]] }); andaAte(e, 'manutencao'); M.avancar(e); resolveTudo(e);
  igual(e.turno.ativo, 1, 'turno do oponente'); const r = fichas(e, 1, LR); igual(r.length, 1, 'o oponente cria'); igual(fichas(e, 0).length, 0, 'eu não');
  igual(pt(e, r[0]), [5, 1]); ok(M.coresEntre(e, [r[0]]).includes('R'), 'vermelha'); ok((M.dadoDe(e, r[0]).sub || []).includes('Elemental'));
  ok(M.temKw(e, r[0], 'atropelar') && M.temKw(e, r[0], 'pressa'), 'atropelar e ímpeto');
});
prova(RT, 'no começo da etapa final a ficha é sacrificada', () => {
  const e = cena({ campo: [[0, RT]] }); andaAte(e, 'manutencao'); M.avancar(e); resolveTudo(e); igual(fichas(e, 1, LR).length, 1);
  andaAte(e, 'limpeza'); igual(fichas(e, 1, LR).length, 0, 'sacrificada no final');
});
prova(RT, 'Lightning Rager não pode atacar você (3 jogadores: o do oponente só pode atacar o outro)', () => {
  const e = cena({ jogs: 3, campo: [[0, RT], [1, GB]] }); andaAte(e, 'manutencao'); M.avancar(e); resolveTudo(e); igual(e.turno.ativo, 1);
  const r = fichas(e, 1, LR)[0]; ok(r, 'ficha do jogador 1'); ate(e, 'atacar');
  const deR = e.perg.ops.filter((o: any) => o.a === 'atacar' && o.id === r.id).map((o: any) => o.jog);
  ok(!deR.includes(0), 'não pode me atacar'); ok(deR.includes(2), 'pode atacar o outro');
  const deU = e.perg.ops.filter((o: any) => o.a === 'atacar' && o.id === objN(e, 1, GB).id).map((o: any) => o.jog);
  ok(deU.includes(0), 'controle: o Urso dele me ataca');
});

// ── Stinging Study ──
const ST = 'Stinging Study';
prova(ST, 'compra X e perde X, X = valor de mana do meu comandante na zona de comando (Hill Giant, vm 4)', () => {
  const e = cena({ cmd: ['Hill Giant'], campo: terrenos(5, 0, 'Swamp'), mao: [[0, ST]] }); const m0 = mao(e);
  joga(e, ST); igual(mao(e), m0 - 1 + 4, 'quatro cartas'); igual(vida(e, 0), 36, 'perde 4');
});
prova(ST, 'comandante no campo também conta (Grizzly Bears, vm 2)', () => {
  const e = cena({ cmd: [GB], campo: terrenos(5, 0, 'Swamp'), mao: [[0, ST]] });
  const id = e.jogs[0].zonas.comando.find((i: number) => e.objs[i].n === GB)!; M.mover(e, id, 'campo'); ok(noCampo(e, 0).includes(GB));
  const m0 = mao(e); joga(e, ST); igual(mao(e), m0 - 1 + 2); igual(vida(e, 0), 38);
});

// ── Soul's Majesty ──
const SM = "Soul's Majesty";
prova(SM, 'compra cartas igual ao poder da minha criatura alvo (Hill Giant 3)', () => {
  const e = cena({ campo: [[0, 'Hill Giant'], [0, GB], ...terrenos(5, 0, 'Forest')], mao: [[0, SM]] }); const m0 = mao(e);
  joga(e, SM, alvoN(e, 'Hill Giant')); igual(mao(e), m0 - 1 + 3);
});
prova(SM, 'controle: só criatura que eu controlo é alvo', () => {
  const e = cena({ campo: [[1, 'Hill Giant'], [0, GB], ...terrenos(5, 0, 'Forest')], mao: [[0, SM]] }); M.avancar(e); conj(e, SM);
  if (e.perg && e.perg.tipo === 'alvo') ok(!e.perg.ops.some((o: any) => o.o !== undefined && e.objs[o.o].ctrl === 1), 'a dele não é alvo');
});

// ── Spider-Punk ──
const SPK = 'Spider-Punk';
const tumulto = (a: string) => (p: any) => p.tipo === 'tumulto' ? p.ops.findIndex((o: any) => o.a === a) : -1;
prova(SPK, 'tumulto: entra com um marcador +1/+1 (3/2, sem ímpeto) ou com ímpeto (2/1)', () => {
  const e = cena({ campo: terrenos(2, 0, 'Mountain'), mao: [[0, SPK]] }); joga(e, SPK, tumulto('marcador'));
  const s = objN(e, 0, SPK); igual(pt(e, s), [3, 2]); ok(!M.temKw(e, s, 'pressa'));
  const f = cena({ campo: terrenos(2, 0, 'Mountain'), mao: [[0, SPK]] }); joga(f, SPK, tumulto('pressa'));
  const t = objN(f, 0, SPK); igual(pt(f, t), [2, 1]); ok(M.temKw(f, t, 'pressa'), 'ímpeto');
});
prova(SPK, 'outras Aranhas minhas que entram têm tumulto (Giant Spider pergunta; Urso não)', () => {
  const e = cena({ campo: [[0, SPK], ...terrenos(6, 0, 'Forest')], mao: [[0, 'Giant Spider'], [0, GB]] });
  let pergs = 0; const conta = (p: any) => { if (p.tipo === 'tumulto') { pergs++; return p.ops.findIndex((o: any) => o.a === 'marcador'); } return -1; };
  joga(e, 'Giant Spider', conta); igual(pergs, 1, 'Aranha: tumulto'); igual(mais1(objN(e, 0, 'Giant Spider')), 1);
  joga(e, GB, conta); igual(pergs, 1, 'Urso: sem tumulto');
});
prova(SPK, 'mágicas não podem ser anuladas: meu Counterspell no Hill Giant dele não anula', () => {
  const e = cena({ campo: [[0, SPK], ...terrenos(2, 0, IS)] }); e.por(0, 'Counterspell', { zona: 'mao' }); eleConjura(e, 'Hill Giant', 'Mountain', 4);
  conj(e, 'Counterspell'); resolveTudo(e, alvoPilha(e, 'Hill Giant'));
  ok(naZona(e, 0, 'cemiterio').includes('Counterspell'), 'Counterspell resolveu'); ok(noCampo(e, 1).includes('Hill Giant'), 'o Gigante entra');
});
prova(SPK, 'controle: sem a Spider-Punk o Counterspell anula', () => {
  const e = cena({ campo: terrenos(2, 0, IS) }); e.por(0, 'Counterspell', { zona: 'mao' }); eleConjura(e, 'Hill Giant', 'Mountain', 4);
  conj(e, 'Counterspell'); resolveTudo(e, alvoPilha(e, 'Hill Giant')); ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'), 'anulado');
});
prova(SPK, 'dano não pode ser prevenido: com Fog resolvido o Urso atacante ainda tira 2 (sem a Spider-Punk: 0)', () => {
  for (const [com, perde] of [[true, 2], [false, 0]] as const) {
    const e = cena({ campo: [...(com ? [[0, SPK]] : []), [0, GB], [0, 'Forest']], mao: [[0, 'Fog']] }); joga(e, 'Fog');
    ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2');
    igual(vida(e, 1), 40 - perde, com ? 'com a Spider-Punk' : 'controle');
  }
});

// ── Take Up the Shield ──
const TS = 'Take Up the Shield';
prova(TS, '+1/+1 na criatura alvo; vínculo com a vida e indestrutível até o fim do turno', () => {
  const e = cena({ campo: [[0, GB], ...terrenos(2, 0, 'Plains')], mao: [[0, TS]] }); joga(e, TS, alvoN(e, GB));
  const g = objN(e, 0, GB); igual(mais1(g), 1); igual(pt(e, g), [3, 3]); ok(M.temKw(e, g, 'vinculoVida') && M.temKw(e, g, 'indestrutivel'));
  andaAte(e, 'limpeza'); andaAte(e, 'manutencao'); const h = objN(e, 0, GB); ok(!M.temKw(e, h, 'indestrutivel') && !M.temKw(e, h, 'vinculoVida'), 'acaba no fim do turno'); igual(mais1(h), 1, 'o marcador fica');
});
prova(TS, 'indestrutível: Murder não destrói', () => {
  const e = cena({ campo: [[0, GB], ...terrenos(2, 0, 'Plains'), ...terrenos(3, 0, 'Swamp')], mao: [[0, TS], [0, 'Murder']] }); joga(e, TS, alvoN(e, GB));
  joga(e, 'Murder', alvoN(e, GB)); ok(noCampo(e, 0).includes(GB), 'fica');
});

// ── Blossoming Tortoise ──
const BT = 'Blossoming Tortoise';
const terrasCampo = (e: any, n: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === n && o.ctrl === 0);
prova(BT, 'ao entrar: moo três e devolvo um terreno do cemitério ao campo virado', () => {
  const e = cena({ campo: terrenos(4, 0, 'Forest'), mao: [[0, BT]] }); e.por(0, 'Plains', { zona: 'cemiterio' });
  const c0 = naZona(e, 0, 'cemiterio').length; const g0 = e.jogs[0].zonas.grimorio.length; joga(e, BT);
  igual(e.jogs[0].zonas.grimorio.length, g0 - 3, 'moeu três');
  const pl = terrasCampo(e, 'Plains'); igual(pl.length, 1, 'a Planície voltou'); ok(pl[0].virada, 'virada');
  igual(naZona(e, 0, 'cemiterio').length, c0 + 3 - 1, 'três moídas, um terreno saiu');
});
prova(BT, 'ao atacar: de novo moo três e devolvo um terreno', () => {
  const e = cena({ campo: [[0, BT]] }); e.por(0, 'Plains', { zona: 'cemiterio' }); const g0 = e.jogs[0].zonas.grimorio.length;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, BT)); fecha(e, 'atacar'); resolveTudo(e);
  igual(e.jogs[0].zonas.grimorio.length, g0 - 3); ok(terrasCampo(e, 'Plains').length === 1 && terrasCampo(e, 'Plains')[0].virada, 'Planície no campo, virada');
});
prova(BT, 'habilidades ativadas dos meus terrenos custam {1} a menos (Treetop Village {1}{G} → {G}; Mutavault {1} → 0)', () => {
  const e = cena({ campo: [[0, BT], [0, 'Treetop Village'], [0, 'Mutavault'], [1, 'Mutavault']] });
  const tv = objN(e, 0, 'Treetop Village'), mv = objN(e, 0, 'Mutavault'), dele = objN(e, 1, 'Mutavault');
  const custo = (o: any) => { const c = M.custoAtv(e, o, M.dadoDe(e, o).atv![1]); return [c.g || 0, (c.p || []).join('')]; };
  igual(custo(tv), [0, 'G'], 'Treetop'); igual(custo(mv), [0, ''], 'Mutavault'); igual(custo(dele), [1, ''], 'controle: o terreno dele não');
  ativa(e, 'Mutavault', 0); resolveTudo(e); ok(M.temTipo(e, objN(e, 0, 'Mutavault'), 'Creature'), 'Mutavault virou criatura sem mana');
});
prova(BT, 'meus terrenos-criatura ganham +1/+1 (Dryad Arbor 2/2; Urso e terreno dele não)', () => {
  const e = cena({ campo: [[0, BT], [0, 'Dryad Arbor'], [0, GB], [1, 'Dryad Arbor']] });
  igual(pt(e, objN(e, 0, 'Dryad Arbor')), [2, 2]); igual(pt(e, objN(e, 0, GB)), [2, 2]); igual(pt(e, objN(e, 1, 'Dryad Arbor')), [1, 1]); igual(pt(e, objN(e, 0, BT)), [3, 3]);
});

// ── Obyra, Dreaming Duelist ──
const OB = 'Obyra, Dreaming Duelist';
prova(OB, 'lampejo e voar, 2/2', () => {
  const e = cena({ campo: [[0, OB]] }); const o = objN(e, 0, OB); ok(M.temKw(e, o, 'lampejo') && M.temKw(e, o, 'voar')); igual(pt(e, o), [2, 2]);
});
prova(OB, 'outra Fada minha entra: cada oponente perde 1 (3 jogadores)', () => {
  const e = cena({ jogs: 3, campo: [[0, OB], [0, IS]], mao: [[0, 'Faerie Seer']] }); joga(e, 'Faerie Seer');
  igual([vida(e, 0), vida(e, 1), vida(e, 2)], [40, 39, 39]);
});
prova(OB, 'controle: Urso meu não dispara; a própria Obyra entrando também não', () => {
  const e = cena({ campo: [[0, OB], ...terrenos(2, 0, 'Forest')], mao: [[0, GB]] }); joga(e, GB); igual(vida(e, 1), 40);
  const f = cena({ campo: [IS, 'Swamp'].map(t => [0, t]), mao: [[0, OB]] }); joga(f, OB); igual(vida(f, 1), 40);
});

// ── Lembas ──
const LE = 'Lembas';
prova(LE, 'ao entrar: vidência 1, depois compra uma', () => {
  const e = cena({ campo: terrenos(2, 0, 'Plains'), mao: [[0, LE]] }); const m0 = mao(e); let viu = false;
  joga(e, LE, (p: any) => { if (/vid|scry/i.test(p.tipo)) viu = true; return -1; }); igual(mao(e), m0 - 1 + 1, 'comprou uma'); ok(viu, 'vidência perguntada');
});
prova(LE, '{2},{T}, sacrificar: ganho 3; indo do campo ao cemitério, o dono a embaralha no grimório', () => {
  const e = cena({ campo: [[0, LE], ...terrenos(2, 0, 'Plains')] }); const g0 = e.jogs[0].zonas.grimorio.length;
  ativa(e, LE); resolveTudo(e); igual(vida(e, 0), 43); ok(!naZona(e, 0, 'cemiterio').includes(LE), 'não fica no cemitério');
  ok(naZona(e, 0, 'grimorio').includes(LE), 'no grimório'); igual(e.jogs[0].zonas.grimorio.length, g0 + 1);
});
prova(LE, 'destruída por Naturalize do oponente: volta ao grimório do dono', () => {
  const e = cena({ campo: [[0, LE], ...terrenos(2, 1, 'Forest')] }); e.por(1, 'Naturalize', { zona: 'mao' }); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar');
  conj(e, 'Naturalize'); resolveTudo(e, alvoN(e, LE)); ok(naZona(e, 0, 'grimorio').includes(LE)); ok(!naZona(e, 0, 'cemiterio').includes(LE));
});

// ── Aang, Swift Savior // Aang and La, Ocean's Fury ──
const AA = 'Aang, Swift Savior', AL = "Aang and La, Ocean's Fury";
prova(AA, 'lampejo, voar; ao entrar airbend outra criatura: o Urso dele é exilado e ele pode conjurá-lo por {2}', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Plains'), [0, IS], [1, GB]], mao: [[0, AA]] }); joga(e, AA, alvoN(e, GB));
  const a = objN(e, 0, AA); ok(M.temKw(e, a, 'lampejo') && M.temKw(e, a, 'voar')); igual(pt(e, a), [2, 3]);
  ok(naZona(e, 1, 'exilio').includes(GB), 'exilado');
  e.por(1, 'Plains'); e.por(1, 'Plains'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1); M.avancar(e); conj(e, GB); resolveTudo(e);
  ok(noCampo(e, 1).includes(GB), 'ele conjurou por {2}');
});
prova(AA, 'airbend uma mágica: lampejo na resposta ao Hill Giant dele; vai para o exílio, não para o campo', () => {
  const e = cena({ campo: [...terrenos(2, 0, IS), [0, 'Plains']] }); e.por(0, AA, { zona: 'mao' }); eleConjura(e, 'Hill Giant', 'Mountain', 4);
  conj(e, AA); resolveTudo(e, alvoPilha(e, 'Hill Giant'));
  ok(noCampo(e, 0).includes(AA)); ok(naZona(e, 1, 'exilio').includes('Hill Giant'), 'exilado da pilha'); ok(!noCampo(e, 1).includes('Hill Giant'));
});
prova(AA, 'Waterbend {8}: transforma em Aang and La 5/5 com alcance e atropelar', () => {
  const e = cena({ campo: [[0, AA], ...terrenos(8, 0, IS)] }); ativa(e, AA); resolveTudo(e);
  const a = e.objs[e.campo.find((i: number) => e.objs[i].ctrl === 0 && M.temTipo(e, e.objs[i], 'Creature'))!];
  igual(M.dadoDe(e, a).n, AL); igual(pt(e, a), [5, 5]); ok(M.temKw(e, a, 'alcance') && M.temKw(e, a, 'atropelar')); ok(!M.temKw(e, a, 'voar'));
});
prova(AA, 'Aang and La ataca: +1/+1 em cada criatura virada minha (ela atacando e o Urso virado; o Urso desvirado e o dele não)', () => {
  const e = cena({ campo: [[0, AA], ...terrenos(8, 0, IS), [0, GB], [0, 'Hill Giant'], [1, 'Giant Spider']] }); ativa(e, AA); resolveTudo(e);
  objN(e, 0, GB).virada = true; const a = e.objs[e.campo.find((i: number) => M.dadoDe(e, e.objs[i]).n === AL)!];
  ate(e, 'atacar'); atacaCom(e, a); fecha(e, 'atacar'); resolveTudo(e);
  igual([mais1(a), mais1(objN(e, 0, GB)), mais1(objN(e, 0, 'Hill Giant')), mais1(objN(e, 1, 'Giant Spider'))], [1, 1, 0, 0]);
});

// ── Speaker of the Heavens ──
const SH = 'Speaker of the Heavens';
const temAtv = (e: any) => { if (!e.perg) M.avancar(e); return opsDe(e, 'ativar').some((o: any) => e.objs[o.id].n === SH); };
prova(SH, 'vigilância e vínculo com a vida, 1/1', () => {
  const e = cena({ campo: [[0, SH]] }); const o = objN(e, 0, SH); ok(M.temKw(e, o, 'vigilancia') && M.temKw(e, o, 'vinculoVida')); igual(pt(e, o), [1, 1]);
});
prova(SH, '{T}: Anjo 4/4 branco que voa, só com vida >= inicial + 7 (47 sim, 46 não)', () => {
  const e = cena({ campo: [[0, SH]] }); e.jogs[0].vida = 46; ok(!temAtv(e), '46: não');
  const f = cena({ campo: [[0, SH]] }); f.jogs[0].vida = 47; ok(temAtv(f), '47: sim'); ativa(f, SH); resolveTudo(f);
  const an = fichas(f, 0, 'Angel'); igual(an.length, 1); igual(pt(f, an[0]), [4, 4]); ok(M.temKw(f, an[0], 'voar')); ok(M.coresEntre(f, [an[0]]).includes('W'));
});
prova(SH, 'só como feitiço: com a pilha ocupada não ativa', () => {
  const e = cena({ campo: [[0, SH], [0, IS]], mao: [[0, 'Opt']] }); e.jogs[0].vida = 50; eleConjura(e, 'Hill Giant', 'Mountain', 4);
  ok(!opsDe(e, 'ativar').some((o: any) => e.objs[o.id].n === SH), 'turno dele / pilha: não');
});
