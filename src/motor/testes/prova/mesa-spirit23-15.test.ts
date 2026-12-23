// src/motor/testes/prova/mesa-spirit23-15.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Metamorphosis Fanatic … Oswald Fiddlebender). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, ativa, ate, atacaCom, fecha, podeConjurar } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const noCemit = (e: any, j: number, n: string) => e.por(j, n, { zona: 'cemiterio' });
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const comSim = (v: boolean) => (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => (o.a === 'sim') === v) : -1;
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const pegaCarta = (e: any, ...ns: string[]) => (p: any) => ['escolherCarta', 'buscar'].includes(p.tipo) ? p.ops.findIndex((o: any) => o.id !== undefined && ns.includes(e.objs[o.id]?.n)) : -1;
const listaCartas = (e: any, l: string[]) => (p: any) => { if (['escolherCarta', 'buscar'].includes(p.tipo)) l.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id]?.n)); return -1; };
const GB = 'Grizzly Bears', A: any = [0, 'Ornithopter'];

// ── Metamorphosis Fanatic ──
const MF = 'Metamorphosis Fanatic';
prova(MF, 'Lifelink; entra: devolve do meu cemitério ao campo até uma criatura, com um marcador de vínculo com a vida', () => {
  const e = cena({ campo: terrenos(6, 0, 'Swamp'), mao: [[0, MF]] }); noCemit(e, 0, GB);
  conjura(e, MF, alvoN(e, GB)); const f = objN(e, 0, MF); ok(f, 'entrou'); ok(M.temKw(e, f, 'vinculoVida'), 'vínculo com a vida');
  const u = objN(e, 0, GB); ok(u, 'o Urso voltou ao campo'); igual((u.marc as any).lifelink, 1, 'marcador de lifelink'); ok(M.temKw(e, u, 'vinculoVida'), 'o Urso ganhou vínculo com a vida');
});
prova(MF, '"up to one": com o cemitério vazio entra sem erro e nada volta', () => {
  const e = cena({ campo: terrenos(6, 0, 'Swamp'), mao: [[0, MF]] }); conjura(e, MF); igual(noCampo(e, 0).filter((n: string) => n !== 'Swamp'), [MF]);
});
prova(MF, 'Miracle {1}{B}: primeira carta comprada no turno, conjura por dois Pântanos', () => {
  const e = cena({ campo: terrenos(2, 0, 'Swamp'), mao: [A], passo: 'manutencao' }); noGrim(e, MF);
  andaAte(e, 'principal1', comSim(true)); ok(noCampo(e, 0).includes(MF), 'entrou pelo milagre: ' + noCampo(e, 0));
});

// ── Hell to Pay ──
const HP = 'Hell to Pay';
prova(HP, 'X de dano na criatura alvo (X=3 mata o Urso 2/2; o Tesouro do excedente fica na falta)', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Mountain'), [1, GB]], mao: [[0, HP]] });
  conjura(e, HP, ou((p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.x === 3 || o.v === 3) : -1, alvoN(e, GB, 1)));
  ok(naZona(e, 1, 'cemiterio').includes(GB), 'o Urso morreu'); ok(naZona(e, 0, 'cemiterio').includes(HP));
});
prova(HP, 'controle: X=1 não mata o Urso (fica com 1 de dano)', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Mountain'), [1, GB]], mao: [[0, HP]] });
  conjura(e, HP, ou((p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.x === 1 || o.v === 1) : -1, alvoN(e, GB, 1)));
  const u = objN(e, 1, GB); ok(u, 'vivo'); igual(u.dano, 1);
});

// ── Sylvan Anthem ──
const SY = 'Sylvan Anthem';
prova(SY, 'Green creatures you control get +1/+1 (a do oponente e a não verde não)', () => {
  const e = cena({ campo: [[0, SY], [0, GB], [0, 'Hill Giant'], [1, GB]] });
  igual(pt(e, objN(e, 0, GB)), [3, 3], 'meu Urso'); igual(pt(e, objN(e, 0, 'Hill Giant')), [3, 3], 'Hill Giant é vermelho'); igual(pt(e, objN(e, 1, GB)), [2, 2], 'Urso do oponente');
});
prova(SY, 'criatura verde minha entra: vidência 1 (a não verde não)', () => {
  let v = 0; const vid = (p: any) => { if (p.tipo === 'videncia') { v++; return p.ops.findIndex((o: any) => o.a === 'fundo'); } return -1; };
  const e = cena({ campo: [[0, SY], ...terrenos(4, 0, 'Forest')], mao: [[0, GB]] }); conjura(e, GB, vid); igual(v, 1, 'Urso verde');
  const m = cena({ campo: [[0, SY], ...terrenos(4, 0, 'Mountain')], mao: [[0, 'Hill Giant']] }); v = 0; conjura(m, 'Hill Giant', vid); igual(v, 0, 'Hill Giant não');
});

// ── Mocking Sprite ──
const MS = 'Mocking Sprite';
prova(MS, 'Flying; instantâneas e feitiços que conjuro custam {1} a menos (Divination com duas Ilhas; criatura não)', () => {
  const e = cena({ campo: [[0, MS], ...terrenos(2, 0, 'Island')], mao: [[0, 'Divination'], A] }); ok(M.temKw(e, objN(e, 0, MS), 'voar'), 'voar');
  ok(podeConjurar(e, 'Divination'), '{2}{U} sai por {1}{U}');
  ok(!podeConjurar(cena({ campo: terrenos(2, 0, 'Island'), mao: [[0, 'Divination'], A] }), 'Divination'), 'controle: sem o Sprite não');
  ok(!podeConjurar(cena({ campo: [[0, MS], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Hill Giant'], A] }), 'Hill Giant'), 'criatura não fica mais barata');
});

// ── Shoreline Looter ──
const SL = 'Shoreline Looter';
const ataca = (e: any, f = (_p: any) => -1) => { const o = objN(e, 0, SL); ate(e, 'atacar'); atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
prova(SL, 'não pode ser bloqueada; dano de combate a jogador: compra e descarta (menos de sete no cemitério)', () => {
  const e = cena({ campo: [[0, SL], [1, GB]], mao: [[0, 'Forest']] }); const m0 = e.jogs[0].zonas.mao.length; let bloq = false;
  ataca(e, (p: any) => { if (p.tipo === 'bloquear' && p.ops.some((o: any) => o.a === 'bloquear')) bloq = true; return -1; });
  ok(!bloq, 'o Urso não pode bloquear'); igual(e.jogs[1].vida, 39); igual(e.jogs[0].zonas.mao.length, m0, 'comprou e descartou'); igual(naZona(e, 0, 'cemiterio').length, 1, 'uma descartada');
});
prova(SL, 'Threshold: com sete cartas no cemitério compra sem descartar', () => {
  const e = cena({ campo: [[0, SL]], mao: [[0, 'Forest']] }); for (let i = 0; i < 7; i++) noCemit(e, 0, 'Wastes'); const m0 = e.jogs[0].zonas.mao.length;
  ataca(e); igual(e.jogs[0].zonas.mao.length, m0 + 1, 'comprou e ficou'); igual(naZona(e, 0, 'cemiterio').length, 7);
});

// ── Fecund Greenshell ──
const FG = 'Fecund Greenshell';
prova(FG, 'Reach; com dez terrenos minhas criaturas ganham +2/+2 (nove não)', () => {
  const e = cena({ campo: [[0, FG], [0, GB], ...terrenos(10, 0, 'Forest')] }); ok(M.temKw(e, objN(e, 0, FG), 'alcance'), 'alcance');
  igual(pt(e, objN(e, 0, GB)), [4, 4], 'Urso +2/+2'); igual(pt(e, objN(e, 0, FG)), [6, 8], 'ele também');
  const n = cena({ campo: [[0, FG], [0, GB], ...terrenos(9, 0, 'Forest')] }); igual(pt(n, objN(n, 0, GB)), [2, 2], 'nove terrenos: não');
});
prova(FG, 'entra: olha o topo; terreno pode entrar virado, senão vai para a mão', () => {
  const e = cena({ campo: terrenos(5, 0, 'Forest'), mao: [[0, FG]] }); const w = noGrim(e, 'Forest');   // topo: Floresta
  conjura(e, FG, comSim(true)); igual(e.objs[w.id].zona, 'campo', 'a Floresta do topo entrou'); ok(e.objs[w.id].virada, 'virada');
  const m = cena({ campo: terrenos(5, 0, 'Forest'), mao: [[0, FG]] }); const u = noGrim(m, GB); conjura(m, FG, comSim(true)); igual(m.objs[u.id].zona, 'mao', 'o Urso foi para a mão');
});

// ── Daze ──
const DZ = 'Daze';
prova(DZ, 'custo alternativo: devolvo uma Ilha à mão; anula a mágica a menos que o controlador pague {1} (sem mana: anulada)', () => {
  const e = cena({ campo: [[0, 'Island', { virada: true }], ...terrenos(2, 0, 'Forest')], mao: [[0, GB], [0, DZ]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === GB);
  for (let g = 0; g < 10 && e.perg && e.perg.tipo !== 'acao'; g++) M.responder(e, M.agenteBasico()(e, e.perg));
  ok(e.pilha.length === 1, 'Urso na pilha'); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === DZ), 'Daze sem mana livre: pelo alternativo');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === DZ);
  resolveTudo(e, (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'pagar') : -1);
  ok(naZona(e, 0, 'mao').includes('Island'), 'a Ilha voltou à mão'); ok(naZona(e, 0, 'cemiterio').includes(GB), 'o Urso foi anulado');
});
prova(DZ, 'controle: sem Ilha e sem mana não conjura', () => {
  ok(!podeConjurar(cena({ campo: [[0, 'Forest', { virada: true }]], mao: [[0, DZ], A] }), DZ));
});

// ── Virtue of Strength // Garenbrig Growth ──
const VS = 'Virtue of Strength', GG = 'Garenbrig Growth';
prova('Virtue of Strength // Garenbrig Growth', 'Garenbrig Growth ({G}, aventura): volta do cemitério à mão criatura ou terreno; a carta vai ao exílio (a parte da mana tripla fica na falta)', () => {
  const e = cena({ campo: [[0, 'Forest']], mao: [[0, VS]] }); noCemit(e, 0, GB); M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === VS && o.face === 0);
  resolveTudo(e, alvoN(e, GB)); ok(naZona(e, 0, 'mao').includes(GB), 'Urso na mão'); ok(naZona(e, 0, 'exilio').includes(VS), 'em aventura no exílio');
});

// ── Magewright's Stone ──
const MW = "Magewright's Stone";
prova(MW, '{1},{T}: desvira criatura alvo (Prodigal Pyromancer virado volta a poder atirar)', () => {
  const e = cena({ campo: [[0, MW], [0, 'Wastes'], [0, 'Prodigal Pyromancer', { virada: true }]] }); M.avancar(e);
  ativa(e, MW); resolveTudo(e, alvoN(e, 'Prodigal Pyromancer')); ok(!objN(e, 0, 'Prodigal Pyromancer').virada, 'desvirado'); ok(objN(e, 0, MW).virada, 'a pedra virou');
});

// ── Oswald Fiddlebender ──
const OF = 'Oswald Fiddlebender';
prova(OF, '{W},{T}, sacrificar um artefato: busca artefato de valor de mana igual a 1 + o sacrificado e põe no campo (Ornithopter 0 → Sol Ring 1; Mind Stone 2 não)', () => {
  const e = cena({ campo: [[0, OF], [0, 'Plains'], [0, 'Ornithopter']] }); noGrim(e, 'Sol Ring'); noGrim(e, 'Mind Stone'); const l: string[] = []; M.avancar(e);
  ativa(e, OF); resolveTudo(e, ou(listaCartas(e, l), pegaCarta(e, 'Sol Ring')));
  ok(l.includes('Sol Ring') && !l.includes('Mind Stone'), 'só valor 1: ' + l); ok(noCampo(e, 0).includes('Sol Ring'), 'Sol Ring entrou');
  ok(naZona(e, 0, 'cemiterio').includes('Ornithopter'), 'Ornithopter sacrificado'); ok(objN(e, 0, OF).virada, 'Oswald virou');
});
prova(OF, 'Activate only as a sorcery: no turno do oponente não ativa', () => {
  const e = cena({ campo: [[0, OF], [0, 'Plains'], [0, 'Ornithopter']] }); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); M.avancar(e);
  ok(!e.perg || !e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id]?.n === OF), 'sem ativar no turno do oponente');
});
