// src/motor/testes/prova/mesa-spirit23-54.test.ts — SPIRITSEER nuvem 23/12: cartas novas do banco (EDHREC). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, ate, atacaCom, fecha, conj, ativa, mais1 } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
/** jogador 0 conjura `n`; o jogador 1 responde com `resp` */
const responde = (e: any, n: string, resp: string) => {
  M.avancar(e); conj(e, n);
  for (let g = 0; e.perg && e.perg.j !== 1 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  ok(e.perg && e.perg.j === 1, 'oponente com prioridade'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === resp); resolveTudo(e);
};

// ── Tidus, Yuna's Guardian ──
const TI = "Tidus, Yuna's Guardian", GB = 'Grizzly Bears';
const inicioCombate = (e: any, f = (_p: any) => -1) => { andaAte(e, 'inicioCombate', f); M.avancar(e); resolveTudo(e, f); };
const sim = (p: any) => p.tipo === 'talvez' || p.tipo === 'sim' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' || p.tipo === 'sim' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1;
prova(TI, 'início do combate no seu turno: pode mover um marcador de uma criatura sua para outra criatura sua', () => {
  const e = cena({ campo: [[0, TI], [0, GB]] }); const t = objN(e, 0, TI), u = objN(e, 0, GB); (t.marc as any)['+1/+1'] = 2;
  inicioCombate(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === t.id) : sim(p));
  igual([mais1(t), mais1(u)], [1, 1], 'um marcador passou do Tidus para o Urso');
  const c = cena({ campo: [[0, TI], [0, GB]] }); (objN(c, 0, TI).marc as any)['+1/+1'] = 2;
  inicioCombate(c, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === objN(c, 0, TI).id) : nao(p));
  igual(mais1(objN(c, 0, TI)), 2, 'controle: "you may" recusado, fica tudo');
});
prova(TI, 'Cheer: criatura sua com marcador causa dano de combate a jogador → compra e prolifera (uma vez por turno)', () => {
  const e = cena({ campo: [[0, TI], [0, GB]] }); const t = objN(e, 0, TI), u = objN(e, 0, GB);
  (u.marc as any)['+1/+1'] = 1; u.doente = false; t.doente = false;
  const m0 = e.jogs[0].zonas.mao.length;
  inicioCombate(e, nao); ate(e, 'atacar'); atacaCom(e, u); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => {
    if (p.tipo === 'talvez' || p.tipo === 'sim') return p.ops.findIndex((o: any) => o.a === 'sim');
    if (p.tipo === 'proliferar') return p.ops.findIndex((o: any) => o.id === u.id);
    return -1; });
  igual(e.jogs[0].zonas.mao.length, m0 + 1, 'comprou 1'); igual(mais1(objN(e, 0, GB)), 2, 'proliferou o Urso');
});
prova(TI, 'controle: criatura sem marcador causa dano → nada', () => {
  const e = cena({ campo: [[0, TI], [0, GB]] }); const u = objN(e, 0, GB); u.doente = false; const m0 = e.jogs[0].zonas.mao.length;
  inicioCombate(e, nao); ate(e, 'atacar'); atacaCom(e, u); fecha(e, 'atacar');
  andaAte(e, 'principal2', sim);
  igual(e.jogs[1].vida, 38, 'causou 2'); igual(e.jogs[0].zonas.mao.length, m0, 'não comprou');
});

// ── Countersquall ──
const CS = 'Countersquall';
prova(CS, 'Counter target noncreature spell. Its controller loses 2 life.', () => {
  const e = cena({ campo: [[0, 'Wastes'], [1, 'Island'], [1, 'Swamp']], mao: [[0, 'Sol Ring']] }); e.por(1, CS, { zona: 'mao' });
  const v = e.jogs[0].vida; responde(e, 'Sol Ring', CS);
  ok(naZona(e, 0, 'cemiterio').includes('Sol Ring'), 'anulado'); igual(v - e.jogs[0].vida, 2, 'o controlador perdeu 2');
  ok(!noCampo(e, 0).includes('Sol Ring'));
});
prova(CS, 'controle: mágica de criatura não é alvo', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest'], [1, 'Island'], [1, 'Swamp']], mao: [[0, GB]] }); e.por(1, CS, { zona: 'mao' });
  M.avancar(e); conj(e, GB);
  for (let g = 0; e.perg && e.perg.j !== 1 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  ok(!(e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === CS)), 'não pode anular criatura');
  resolveTudo(e); ok(noCampo(e, 0).includes(GB), 'o Urso resolveu'); igual(e.jogs[0].vida, 40);
});

// ── K-9, Mark I ──
const K9 = 'K-9, Mark I', LG = 'Thalia, Guardian of Thraben';
prova(K9, 'Negative — enquanto desvirado, suas outras criaturas lendárias têm resguardo {1}', () => {
  const e = cena({ campo: [[0, K9], [0, LG], [0, GB]] }); const k = objN(e, 0, K9);
  ok(M.temKw(e, objN(e, 0, LG), 'resguardo'), 'lendária com resguardo'); ok(!M.temKw(e, objN(e, 0, GB), 'resguardo'), 'não lendária sem');
  ok(!M.temKw(e, k, 'resguardo'), 'o próprio K-9 não'); k.virada = true; ok(!M.temKw(e, objN(e, 0, LG), 'resguardo'), 'virado: some');
});
prova(K9, 'Affirmative — {1}{U}, {T}: criatura lendária alvo não pode ser bloqueada neste turno', () => {
  const e = cena({ campo: [[0, K9], [0, LG], [0, 'Island'], [0, 'Wastes'], [1, 'Hill Giant']] }); const k = objN(e, 0, K9); k.doente = false;
  const i = objN(e, 0, LG); i.doente = false;
  M.avancar(e); ativa(e, K9); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === i.id) : -1);
  ok(k.virada, 'virou'); ate(e, 'atacar'); atacaCom(e, i); fecha(e, 'atacar');
  let bloq: any[] = [];
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { bloq = p.ops.filter((o: any) => o.a !== 'pronto'); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; });
  igual(bloq.length, 0, 'ninguém pode bloquear'); igual(e.jogs[1].vida, 38, 'Thalia 2/1 passou');
});

// ── Lux Artillery ──
const LX = 'Lux Artillery';
prova(LX, 'Artifact {4}: conjura e fica no campo (o resto do Oracle está em falta)', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Wastes')], mao: [[0, LX]] }); conjura(e, LX); ok(noCampo(e, 0).includes(LX), 'no campo');
  const c = cena({ campo: [...terrenos(3, 0, 'Wastes')], mao: [[0, LX]] }); M.avancar(c); ok(!c.perg.ops.some((o: any) => o.a === 'conjurar' && c.objs[o.id].n === LX), 'controle: com 3 não sai');
});

// ── Rikku, Resourceful Guardian ──
const RK = 'Rikku, Resourceful Guardian';
const poeMarc = (e: any, o: any) => { e.perg = null; M.executar(e, { op: 'marcador', em: 'este', tipoMarc: '+1/+1', qtd: 1 }, { voce: 0, este: o.id, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' })); };
const bloqueiosDe = (e: any, quem: any[]) => { let r: any[] = []; ate(e, 'atacar'); for (const o of quem) atacaCom(e, o); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { r = p.ops.filter((o: any) => o.a !== 'pronto'); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; }); return r; };
prova(RK, 'você põe marcador numa criatura → até o fim do turno ela não pode ser bloqueada por criaturas dos oponentes', () => {
  const e = cena({ campo: [[0, RK], [0, GB], [1, 'Hill Giant']] }); const u = objN(e, 0, GB); u.doente = false; poeMarc(e, u);
  igual(bloqueiosDe(e, [u]).length, 0, 'ninguém bloqueia'); igual(e.jogs[1].vida, 37, '3 de dano (2/2 + marcador)');
  const c = cena({ campo: [[0, RK], [0, GB], [1, 'Hill Giant']] }); const v = objN(c, 0, GB); v.doente = false;
  ok(bloqueiosDe(c, [v]).length > 0, 'controle: sem marcador pode ser bloqueado');
});
prova(RK, 'Steal — {1}, {T}: move um marcador de criatura do oponente para criatura sua (só como feitiço)', () => {
  const e = cena({ campo: [[0, RK], [0, GB], [0, 'Wastes'], [1, 'Hill Giant']] }); const r = objN(e, 0, RK), u = objN(e, 0, GB), h = objN(e, 1, 'Hill Giant');
  r.doente = false; (h.marc as any)['+1/+1'] = 2;
  M.avancar(e); ativa(e, RK); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? Math.max(p.ops.findIndex((o: any) => o.o === h.id), p.ops.findIndex((o: any) => o.o === u.id)) : -1);
  igual([mais1(h), mais1(u)], [1, 1], 'um marcador passou'); ok(r.virada, 'virou');
});

// ── Nesting Dragon ──
const ND = 'Nesting Dragon';
const jogaTerreno = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e); };
const fichasDe = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
prova(ND, 'Landfall: cria Ovo de Dragão 0/2 vermelho com defensor; quando ele morre, Dragão 2/2 voador com {R}: +1/+0', () => {
  const e = cena({ campo: [[0, ND], [0, 'Mountain']], mao: [[0, 'Mountain']] }); ok(M.temKw(e, objN(e, 0, ND), 'voar'), 'voar');
  jogaTerreno(e, 'Mountain'); const ovos = fichasDe(e); igual(ovos.length, 1, 'um ovo'); const o = ovos[0];
  igual([M.poder(e, o), M.resistencia(e, o)], [0, 2]); ok(M.temKw(e, o, 'defensor'), 'defensor'); ok(M.temTipo(e, o, 'Creature'));
});
prova(ND, 'o Ovo morre: Dragão 2/2 vermelho voador com {R}: +1/+0', () => {
  const e = cena({ campo: [[0, ND], [0, 'Mountain']], mao: [[0, 'Mountain']] }); jogaTerreno(e, 'Mountain'); const o = fichasDe(e)[0];
  e.perg = null; M.executar(e, { op: 'destruir', em: 'este' }, { voce: 0, este: o.id, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' })); M.avancar(e); resolveTudo(e);
  const d = fichasDe(e); igual(d.length, 1, 'o dragão'); igual([M.poder(e, d[0]), M.resistencia(e, d[0])], [2, 2]); ok(M.temKw(e, d[0], 'voar'), 'dragão voa');
  d[0].doente = false; M.avancar(e); ativa(e, d[0].n); resolveTudo(e); igual(M.poder(e, d[0]), 3, '{R}: +1/+0');
});
prova(ND, 'controle: terreno do oponente não cria ovo', () => {
  const e = cena({ campo: [[0, ND]] }); const t = e.por(1, 'Mountain', { zona: 'mao' }); M.mover(e, t.id, 'campo'); M.avancar(e); resolveTudo(e); igual(fichasDe(e).length, 0);
});

// ── Brightcap Badger // Fungus Frolic ──
const BB = 'Brightcap Badger';
const saps = (e: any) => fichasDe(e).filter((o: any) => M.dadoDe(e, o).sub?.includes('Saproling'));
prova(BB, 'no seu final de turno cria um Saprófita 1/1 verde; Fungos e Saprófitas seus têm {T}: {G}', () => {
  const e = cena({ campo: [[0, BB]] }); andaAte(e, 'limpeza'); const s = saps(e); igual(s.length, 1, 'um Saprófita');
  igual([M.poder(e, s[0]), M.resistencia(e, s[0])], [1, 1]); ok(M.dadoDe(e, s[0]).cores.includes('G'), 'verde');
});
prova(BB, 'o Saprófita paga mana: Badger + Saprófita + Floresta conjuram um Urso e um Elfo', () => {
  const f = cena({ campo: [[0, BB], [0, 'Forest']], mao: [[0, GB]] });
  const sap = { pt: [1, 1], cores: 'G', tipos: ['Creature'], sub: ['Saproling'] };
  f.perg = null; M.executar(f, { op: 'ficha', quem: 'voce', qtd: 1, token: sap }, { voce: 0, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
  for (const o of saps(f)) { o.doente = false; o.entrouT = -1; } conjura(f, GB); ok(noCampo(f, 0).includes(GB), 'Urso pago com Floresta + Saprófita');
  const c = cena({ campo: [[0, 'Forest']], mao: [[0, GB]] }); c.perg = null; M.executar(c, { op: 'ficha', quem: 'voce', qtd: 1, token: sap }, { voce: 0, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
  for (const o of saps(c)) { o.doente = false; o.entrouT = -1; } M.avancar(c); ok(!c.perg.ops.some((o: any) => o.a === 'conjurar' && c.objs[o.id].n === GB), 'controle: sem o Badger o Saprófita não dá mana');
});
prova(BB, 'Fungus Frolic {2}{G}, instantânea: dois Saprófitas 1/1; a carta vai para o exílio (aventura)', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, BB]] }); conjura(e, BB);
  igual(saps(e).length, 2, 'dois Saprófitas'); ok(naZona(e, 0, 'exilio').includes(BB), 'no exílio'); ok(!noCampo(e, 0).includes(BB), 'o Badger não entrou');
});

// ── Leyline of the Void ──
const LV = 'Leyline of the Void';
prova(LV, 'carta que iria para o cemitério de um oponente é exilada; a minha não', () => {
  const e = cena({ campo: [[0, LV], [1, GB], [0, GB]] }); const a = objN(e, 1, GB), b = objN(e, 0, GB);
  for (const o of [a, b]) { e.perg = null; M.executar(e, { op: 'destruir', em: 'este' }, { voce: 0, este: o.id, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' })); M.avancar(e); resolveTudo(e); }
  ok(naZona(e, 1, 'exilio').includes(GB), 'do oponente: exílio'); ok(!naZona(e, 1, 'cemiterio').includes(GB));
  ok(naZona(e, 0, 'cemiterio').includes(GB), 'a minha: cemitério');
  const c = cena({ campo: [[1, GB]] }); const u = objN(c, 1, GB); c.perg = null; M.executar(c, { op: 'destruir', em: 'este' }, { voce: 0, este: u.id, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
  ok(naZona(c, 1, 'cemiterio').includes(GB), 'controle: sem a Leyline, cemitério');
});
prova(LV, 'na mão inicial pode começar o jogo no campo', () => {
  const e = cena({ campo: [[0, LV]] }); ok((M.dadoDe(e, objN(e, 0, LV)).kw || []).some((k: any) => k.k === 'comecaNoCampo'));
});

// ── The Mending of Dominaria ──
const MD = 'The Mending of Dominaria';
const capitulo = (e: any, n: number, f = (_j: number, _t: string, ops: any[]) => ops[0]) => { const s = objN(e, 0, MD); e.perg = null;
  for (const fx of M.dadoDe(e, s).gat.find((g: any) => g.ev === 'capitulo' && g.n === n).fx) M.executar(e, fx, { voce: 0, este: s.id, alvos: [], ilegal: {}, lki: {} }, f as any); };
prova(MD, 'I — moe dois e pode devolver um card de criatura do cemitério para a mão', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Forest')], mao: [[0, MD]] }); e.por(0, GB, { zona: 'cemiterio' });
  const g0 = e.jogs[0].zonas.grimorio.length; conjura(e, MD, (p: any) => p.tipo === 'talvez' || p.tipo === 'sim' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1);
  igual(g0 - e.jogs[0].zonas.grimorio.length, 2, 'moeu 2'); ok(naZona(e, 0, 'mao').includes(GB), 'Urso voltou para a mão');
  igual((objN(e, 0, MD).marc as any).lore, 1);
});
prova(MD, 'III — devolve todos os terrenos do cemitério ao campo e embaralha o cemitério no grimório', () => {
  const e = cena({ campo: [[0, MD]] }); for (const n of ['Forest', 'Mountain', GB]) e.por(0, n, { zona: 'cemiterio' }); const g0 = e.jogs[0].zonas.grimorio.length;
  capitulo(e, 3); ok(noCampo(e, 0).includes('Forest') && noCampo(e, 0).includes('Mountain'), 'terrenos no campo');
  igual(e.jogs[0].zonas.cemiterio.length, 0, 'cemitério vazio'); igual(e.jogs[0].zonas.grimorio.length, g0 + 1, 'o Urso foi para o grimório');
});

// ── Hamza, Guardian of Arashin ──
const HZ = 'Hamza, Guardian of Arashin';
const comMarc = (e: any, n: number) => { const ids = e.campo.filter((id: number) => e.objs[id].n === GB && e.objs[id].ctrl === 0).slice(0, n); for (const id of ids) (e.objs[id].marc as any)['+1/+1'] = 1; };
const podeConj = (e: any, n: string) => { e.perg = null; M.avancar(e); return e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); };
prova(HZ, 'custa {1} a menos por criatura sua com marcador +1/+1 (dois marcados: {2}{G}{W} paga)', () => {
  const e = cena({ campo: [[0, GB], [0, GB], [0, 'Forest'], [0, 'Plains'], ...terrenos(2, 0, 'Wastes')], mao: [[0, HZ]] }); comMarc(e, 2);
  conjura(e, HZ); ok(noCampo(e, 0).includes(HZ), 'conjurou com 4');
  const c = cena({ campo: [[0, GB], [0, GB], [0, 'Forest'], [0, 'Plains'], ...terrenos(2, 0, 'Wastes')], mao: [[0, HZ]] }); comMarc(c, 1);
  ok(!podeConj(c, HZ), 'controle: um marcado só, não dá');
});
prova(HZ, 'suas mágicas de criatura custam {1} a menos por criatura sua com marcador +1/+1', () => {
  const e = cena({ campo: [[0, HZ], [0, GB], [0, 'Forest']], mao: [[0, 'Hill Giant'], [0, GB]] }); comMarc(e, 1);
  ok(podeConj(e, GB), 'Urso {1}{G} por {G}'); const c = cena({ campo: [[0, HZ], [0, GB], [0, 'Forest']], mao: [[0, GB]] });
  ok(!podeConj(c, GB), 'controle: sem marcador não');
  const f = cena({ campo: [[0, HZ], [0, GB], [0, GB], [0, 'Mountain'], [0, 'Wastes']], mao: [[0, 'Hill Giant']] }); comMarc(f, 2); conjura(f, 'Hill Giant');
  ok(noCampo(f, 0).includes('Hill Giant'), 'Hill Giant {3}{R} por {1}{R}... com 2 marcados');
});
