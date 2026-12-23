// src/motor/testes/prova/mesa-spirit23-16.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Archetype of Endurance … Umezawa's Jitte). Esperado: Oracle.
import { prova, reprovada, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, ate, atacaCom, fecha } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
/** conjura pelo custo normal (normal = true) ou pelo alternativo */
const jogaCusto = (e: any, n: string, normal: boolean, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && !!o.normal === normal); resolveTudo(e, f); };
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const GB = 'Grizzly Bears', HG = 'Hill Giant', IS = 'Island', FO = 'Forest';
const oponenteConjura = (e: any, nome: string, ilhas = 4) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < ilhas; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; e.perg && e.perg.j !== 0 && e.pilha.length && e.perg.tipo === 'acao' && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
};

// ── Archetype of Endurance ──
const AE = 'Archetype of Endurance';
prova(AE, 'Creatures you control have hexproof; as do oponente perdem e não podem ganhar (nem a impressa)', () => {
  const e = cena({ campo: [[0, AE], [0, GB], [1, HG], [1, 'Slippery Bogle']] });
  ok(M.temKw(e, objN(e, 0, GB), 'antimagia'), 'meu Urso'); ok(M.temKw(e, objN(e, 0, AE), 'antimagia'), 'o próprio Archetype');
  ok(!M.temKw(e, objN(e, 1, HG), 'antimagia'), 'Hill Giant do oponente');
  ok(!M.temKw(e, objN(e, 1, 'Slippery Bogle'), 'antimagia'), 'o hexproof impresso do Bogle sai');
});
prova(AE, 'controle: sem o Archetype o Urso não tem hexproof e o Bogle tem', () => {
  const e = cena({ campo: [[0, GB], [1, 'Slippery Bogle']] });
  ok(!M.temKw(e, objN(e, 0, GB), 'antimagia')); ok(M.temKw(e, objN(e, 1, 'Slippery Bogle'), 'antimagia'));
});

// ── Wash Away ──
const WA = 'Wash Away', MD = 'Storm Crow';
reprovada(WA, 'Cleave {1}{U}{U}: sem os colchetes anula a mágica conjurada da mão (Storm Crow do oponente não entra)', 'o motor só oferece custo alternativo de mana mais barato que o normal (pilha/conjurar.ts altInfo): o cleave {1}{U}{U} nunca aparece', () => {
  const e = cena({ campo: terrenos(3, 0, IS), mao: [[0, WA]] }); oponenteConjura(e, MD, 2);
  jogaCusto(e, WA, false); ok(!noCampo(e, 1).includes(MD), 'não entrou'); ok(naZona(e, 1, 'cemiterio').includes(MD), 'no cemitério');
});
prova(WA, 'pelo custo {U}: mágica conjurada da mão do dono nem pode ser alvo (WRAITHSEER 23-7: restrição de ALVO; o Storm Crow entra)', () => {
  const e = cena({ campo: terrenos(1, 0, IS), mao: [[0, WA]] }); oponenteConjura(e, MD, 2); if (!e.perg) M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === WA && !!o.normal), 'sem alvo legal pelo {U}');
  resolveTudo(e); ok(noCampo(e, 1).includes(MD), 'entrou'); ok(naZona(e, 0, 'mao').includes(WA), 'o Wash Away ficou na mão');
});

// ── Sovereign Okinec Ahau ──
const SO = 'Sovereign Okinec Ahau';
prova(SO, 'Ward {2}', () => {
  const e = cena({ campo: [[0, SO]] }); ok(M.temKw(e, objN(e, 0, SO), 'resguardo'), 'resguardo');
  igual(pt(e, objN(e, 0, SO)), [3, 4]);
});

// ── Foundation Breaker ──
const FB = 'Foundation Breaker';
prova(FB, 'When this creature enters, you may destroy target artifact or enchantment (pelo custo cheio fica no campo)', () => {
  const e = cena({ campo: [...terrenos(4, 0, FO), [1, 'Sol Ring']], mao: [[0, FB]] });
  jogaCusto(e, FB, true, alvoN(e, 'Sol Ring'));
  ok(!noCampo(e, 1).includes('Sol Ring'), 'Sol Ring destruído'); ok(noCampo(e, 0).includes(FB), 'ficou');
});
prova(FB, 'Evoke {1}{G}: com duas Florestas entra, destrói e é sacrificada', () => {
  const e = cena({ campo: [...terrenos(2, 0, FO), [1, 'Sol Ring']], mao: [[0, FB]] });
  jogaCusto(e, FB, false, alvoN(e, 'Sol Ring'));
  ok(!noCampo(e, 1).includes('Sol Ring'), 'Sol Ring destruído'); ok(naZona(e, 0, 'cemiterio').includes(FB), 'sacrificada');
});

// ── Case of the Ransacked Lab ──
const CR = 'Case of the Ransacked Lab';
prova(CR, 'Instant and sorcery spells you cast cost {1} less: Divination ({2}{U}) com duas Ilhas', () => {
  const e = cena({ campo: [[0, CR], ...terrenos(2, 0, IS)], mao: [[0, 'Divination']] }); const m0 = e.jogs[0].zonas.mao.length;
  conjura(e, 'Divination'); ok(naZona(e, 0, 'cemiterio').includes('Divination'), 'conjurada'); igual(e.jogs[0].zonas.mao.length, m0 - 1 + 2, 'comprou 2');
});
prova(CR, 'controle: sem o Caso a Divination não sai com duas Ilhas', () => {
  const e = cena({ campo: terrenos(2, 0, IS), mao: [[0, 'Divination']] }); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Divination'), 'não oferece');
});
prova(CR, 'To solve: quatro instantâneas no turno resolvem no seu final; Solved: cada instantânea depois compra uma carta', () => {
  const e = cena({ campo: [[0, CR], ...terrenos(5, 0, IS)], mao: [[0, 'Opt'], [0, 'Opt'], [0, 'Opt'], [0, 'Opt'], [0, 'Opt']] });
  for (let i = 0; i < 4; i++) conjura(e, 'Opt');
  const c = objN(e, 0, CR); andaAte(e, 'limpeza'); ok((c as any).resolvido || JSON.stringify(c).includes('solved'), 'resolvido: ' + JSON.stringify(c).slice(0, 300));
  andaAte(e, 'principal1'); while (e.turno.ativo !== 0) { andaAte(e, 'final'); andaAte(e, 'principal1'); }
  const m0 = e.jogs[0].zonas.mao.length; conjura(e, 'Opt');
  igual(e.jogs[0].zonas.mao.length, m0 - 1 + 1 + 1, 'Opt compra 1 e o Caso compra mais 1');
});
prova(CR, 'controle: com três instantâneas o Caso não se resolve (a quinta não compra a mais)', () => {
  const e = cena({ campo: [[0, CR], ...terrenos(5, 0, IS)], mao: [[0, 'Opt'], [0, 'Opt'], [0, 'Opt'], [0, 'Opt']] });
  for (let i = 0; i < 3; i++) conjura(e, 'Opt');
  andaAte(e, 'limpeza'); andaAte(e, 'principal1'); while (e.turno.ativo !== 0) { andaAte(e, 'final'); andaAte(e, 'principal1'); }
  const m0 = e.jogs[0].zonas.mao.length; conjura(e, 'Opt'); igual(e.jogs[0].zonas.mao.length, m0 - 1 + 1, 'só o Opt compra');
});

// ── Comeuppance ──
const CO = 'Comeuppance';
prova(CO, 'Prevent all damage that would be dealt to you and planeswalkers you control this turn by sources you don\'t control', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Plains'), [1, HG], [0, GB], [0, 'Chandra, Torch of Defiance']], mao: [[0, CO]] }); conjura(e, CO);
  ok(naZona(e, 0, 'cemiterio').includes(CO), 'resolveu');
  const g = objN(e, 1, HG);
  igual(M.substDano(e, 3, { fonte: g, jog: 0 }), 0, 'em mim: prevenido');
  igual(M.substDano(e, 3, { fonte: g, o: objN(e, 0, 'Chandra, Torch of Defiance') }), 0, 'no meu planeswalker: prevenido');
  igual(M.substDano(e, 3, { fonte: g, o: objN(e, 0, GB) }), 3, 'na minha criatura: não');
  igual(M.substDano(e, 2, { fonte: objN(e, 0, GB), jog: 0 }), 2, 'fonte minha: não');
});
prova(CO, 'controle: sem o Comeuppance o dano passa', () => {
  const e = cena({ campo: [[1, HG]] }); igual(M.substDano(e, 3, { fonte: objN(e, 1, HG), jog: 0 }), 3);
});

// ── Ulvenwald Hydra ──
const UH = 'Ulvenwald Hydra';
prova(UH, 'Reach; P/T = terrenos seus; ao entrar busca um terreno que entra virado (6 Florestas + 1 = 7/7)', () => {
  const e = cena({ campo: terrenos(6, 0, FO), mao: [[0, UH]] }); const t = e.por(0, 'Mountain', { zona: 'grimorio' });
  conjura(e, UH, (p: any) => p.tipo === 'talvez' ? 0 : p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.id === t.id) : -1);
  const h = objN(e, 0, UH); ok(h, 'entrou'); ok(M.temKw(e, h, 'alcance'), 'alcance');
  igual(e.objs[t.id].zona, 'campo', 'a Montanha entrou'); ok(e.objs[t.id].virada, 'virada'); igual(pt(e, h), [7, 7]);
});
prova(UH, 'P/T acompanha: com 3 terrenos é 3/3', () => {
  const e = cena({ campo: [[0, UH], ...terrenos(3, 0, FO)] }); igual(pt(e, objN(e, 0, UH)), [3, 3]);
});

// ── Fatal Push ──
const FP = 'Fatal Push';
prova(FP, 'Destroy target creature if it has mana value 2 or less (Urso do oponente)', () => {
  const e = cena({ campo: [[0, 'Swamp'], [1, GB]], mao: [[0, FP]] }); conjura(e, FP, alvoN(e, GB));
  ok(!noCampo(e, 1).includes(GB), 'destruído'); ok(naZona(e, 1, 'cemiterio').includes(GB));
});
prova(FP, 'controle: VM 4 (Hill Giant) e nada saiu do campo: não destrói', () => {
  const e = cena({ campo: [[0, 'Swamp'], [1, HG]], mao: [[0, FP]] }); conjura(e, FP, alvoN(e, HG));
  ok(noCampo(e, 1).includes(HG), 'ficou'); ok(naZona(e, 0, 'cemiterio').includes(FP));
});

// ── Mightform Harmonizer ──
const MH = 'Mightform Harmonizer';
prova(MH, 'Landfall — double the power of target creature you control until end of turn (Urso 2/2 → 4/2)', () => {
  const e = cena({ campo: [[0, MH], [0, GB]], mao: [[0, FO]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === FO); resolveTudo(e, alvoN(e, GB));
  igual(pt(e, objN(e, 0, GB)), [4, 2]); andaAte(e, 'limpeza'); andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'acaba no fim do turno');
});
prova(MH, 'Warp {2}{G}: com três Florestas entra pela dobra e é exilada no próximo final', () => {
  const e = cena({ campo: terrenos(3, 0, FO), mao: [[0, MH]] }); conjura(e, MH);
  ok(noCampo(e, 0).includes(MH), 'entrou por {2}{G}'); andaAte(e, 'final'); andaAte(e, 'limpeza');
  ok(naZona(e, 0, 'exilio').includes(MH), 'exilada no final');
});

// ── Umezawa's Jitte ──
const UJ = "Umezawa's Jitte";
const equipa = (e: any) => { M.avancar(e); const k = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === UJ); respE(e, (o: any) => o === k[k.length - 1]); resolveTudo(e, alvoN(e, GB)); };
const comCargas = () => {
  const e = cena({ campo: [[0, UJ], [0, GB], ...terrenos(2, 0, 'Wastes'), [1, HG]] }); equipa(e);
  ok(JSON.stringify(objN(e, 0, UJ)).includes('"id":' + objN(e, 0, GB).id + ','), 'equipado');
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1);
  return e;
};
prova(UJ, 'Whenever equipped creature deals combat damage, put two charge counters (Urso equipado ataca: 2 cargas, 2 de dano)', () => {
  const e = comCargas(); igual((objN(e, 0, UJ).marc as any)?.charge, 2, 'duas cargas'); igual(e.jogs[1].vida, e.jogs[1].vidaInicial ? e.jogs[1].vidaInicial - 2 : 38, 'levou 2');
});
const ativaModo = (e: any, m: number, f = (_p: any) => -1) => {
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === UJ && o === e.perg.ops.filter((x: any) => x.a === 'ativar' && e.objs[x.id].n === UJ)[0]);
  resolveTudo(e, (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : f(p));
};
prova(UJ, 'Remove a charge counter: • Equipped creature gets +2/+2 until end of turn', () => {
  const e = comCargas(); ativaModo(e, 0); igual(pt(e, objN(e, 0, GB)), [4, 4]); igual((objN(e, 0, UJ).marc as any).charge, 1, 'tirou uma');
});
prova(UJ, 'Remove a charge counter: • Target creature gets -1/-1 until end of turn (Hill Giant 3/3 → 2/2)', () => {
  const e = comCargas(); ativaModo(e, 1, alvoN(e, HG)); igual(pt(e, objN(e, 1, HG)), [2, 2]);
});
prova(UJ, 'Remove a charge counter: • You gain 2 life', () => {
  const e = comCargas(); const v = e.jogs[0].vida; ativaModo(e, 2); igual(e.jogs[0].vida, v + 2);
});
prova(UJ, 'controle: sem carga não ativa; Equip {2}', () => {
  const e = cena({ campo: [[0, UJ], [0, GB], ...terrenos(2, 0, 'Wastes')] }); M.avancar(e);
  igual(e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === UJ).length, 1, 'só o equipar');
});
