// src/motor/testes/prova/mesa-spirit23-37.test.ts — SPIRITSEER nuvem 23/12: cartas novas (populares do EDHREC sem arquivo).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, reprovada, cena, M, ok, igual, respE, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, ativa, andaAte, mais1 } from './ajuda';
const GB = 'Grizzly Bears', HG = 'Hill Giant';
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const kwDe = (e: any, o: any) => JSON.stringify(M.kwDe(e, o) || []);
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const destroi = (e: any, os: any[], f = (_p: any) => -1) => { M.destruirGuardando(e, os, false, { voce: 0, alvos: [], ilegal: {}, lki: { alvos: [] } } as any); e.perg = null; M.avancar(e); resolveTudo(e, f); };
const prodDe = (e: any, n: string) => JSON.stringify(M.dadoDe(e, objN(e, 0, n)).atv?.[0]?.fx?.[0]?.prod);

// ── Savage Lands ──
const SL = 'Savage Lands';
prova(SL, 'This land enters tapped. {T}: Add {B}, {R}, or {G}.', () => {
  const e = cena({ campo: [], mao: [[0, SL]] }); jogaTerreno(e, SL);
  const t = objN(e, 0, SL); ok(t, 'no campo'); ok(t.virada, 'entra virada'); igual(prodDe(e, SL), JSON.stringify(['B', 'R', 'G']));
});

// ── Vincent Valentine // Galian Beast ──
const VV = 'Vincent Valentine';
prova('Vincent Valentine // Galian Beast', 'criatura do oponente morre: +1/+1 igual ao poder dela (Hill Giant: 3); a minha não conta', () => {
  const e = cena({ campo: [[0, VV], [1, HG], [0, GB]] }); destroi(e, [objN(e, 1, HG)]);
  igual(mais1(objN(e, 0, VV)), 3, 'poder do Gigante'); destroi(e, [objN(e, 0, GB)]); igual(mais1(objN(e, 0, VV)), 3, 'a minha não conta');
});
prova('Vincent Valentine // Galian Beast', 'ao atacar posso transformar: Galian Beast 3/2 com atropelar e vínculo', () => {
  const e = cena({ campo: [[0, VV]] }); const v = objN(e, 0, VV);
  ate(e, 'atacar'); atacaCom(e, v); fecha(e, 'atacar'); andaAte(e, 'declararBloqueio', sim);
  const d = M.dadoDe(e, v); igual(d.n, 'Galian Beast', 'transformou'); igual([M.poder(e, v), M.resistencia(e, v)], [3, 2]);
  ok(kwDe(e, v).includes('atropelar') && kwDe(e, v).includes('vinculoVida'), 'atropelar e vínculo');
});
prova('Vincent Valentine // Galian Beast', 'controle: sem aceitar o "may" continua Vincent Valentine', () => {
  const e = cena({ campo: [[0, VV]] }); const v = objN(e, 0, VV);
  ate(e, 'atacar'); atacaCom(e, v); fecha(e, 'atacar'); andaAte(e, 'declararBloqueio', (p: any) => p.tipo === 'talvez' ? 1 : -1);
  igual(M.dadoDe(e, v).n, VV);
});
reprovada('Vincent Valentine // Galian Beast', 'When Galian Beast dies, return it to the battlefield tapped (front face up)', 'motor: transformada por op transformar fica com transf=1 e face=0; o gatilho de morrer pega a face 0 (Vincent) e não o da Galian Beast (gatilhos.ts usa F.face)', () => {
  const e = cena({ campo: [[0, VV]] }); const v = objN(e, 0, VV);
  ate(e, 'atacar'); atacaCom(e, v); fecha(e, 'atacar'); andaAte(e, 'declararBloqueio', sim);
  destroi(e, [v]); const b = e.objs[e.campo.find((id: number) => e.objs[id].n === VV)!]; ok(b, 'voltou ao campo'); ok(b.virada, 'virada'); igual(M.dadoDe(e, b).n, VV, 'frente para cima');
});
prova('Vincent Valentine // Galian Beast', 'a Galian Beast morre e volta virada com a frente para cima (face de trás posta direto)', () => {
  const e = cena({ campo: [[0, VV]] }); const v = objN(e, 0, VV); v.face = 1; igual(M.dadoDe(e, v).n, 'Galian Beast');
  destroi(e, [v]); const b = e.objs[e.campo.find((id: number) => e.objs[id].n === VV)!]; ok(b, 'voltou ao campo'); ok(b.virada, 'virada'); igual(M.dadoDe(e, b).n, VV, 'frente para cima');
});

// ── Vorel of the Hull Clade ──
const VO = 'Vorel of the Hull Clade';
prova(VO, '{G}{U}, {T}: dobra cada tipo de marcador no artefato, criatura ou terreno alvo', () => {
  const e = cena({ campo: [[0, VO], [0, 'Forest'], [0, 'Island'], [0, GB]] }); const u = objN(e, 0, GB);
  (u.marc as any)['+1/+1'] = 2; (u.marc as any).shield = 1;
  ativa(e, VO); resolveTudo(e, pega(e, GB, 0));
  igual((u.marc as any)['+1/+1'], 4, '+1/+1 dobrou'); igual((u.marc as any).shield, 2, 'outro tipo dobrou'); ok(objN(e, 0, VO).virada, 'virou');
});
prova(VO, 'o alvo é artefato, criatura ou terreno (encantamento não)', () => {
  const e = cena({ campo: [[0, VO]] }); const f = M.carta(VO).atv[0].alvos[0].f;
  igual(JSON.stringify(f.tipo), JSON.stringify(['Artifact', 'Creature', 'Land']));
});

// ── Sunscorched Desert ──
const SD = 'Sunscorched Desert';
prova(SD, 'ao entrar causa 1 de dano ao jogador ou planeswalker alvo; {T}: {C}', () => {
  const e = cena({ campo: [], mao: [[0, SD]] }); const v1 = e.jogs[1].vida;
  jogaTerreno(e, SD, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual(e.jogs[1].vida, v1 - 1, '1 de dano'); ok(!objN(e, 0, SD).virada, 'entra desvirada'); igual(prodDe(e, SD), JSON.stringify(['C']));
});

// ── Jin-Gitaxias // The Great Synthesis ──
const JG = 'Jin-Gitaxias', JGX = 'Jin-Gitaxias // The Great Synthesis', IS = 'Island';
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'compra', f); andaAte(e, 'principal1', f); igual(e.turno.ativo, 1); andaAte(e, 'final', f); andaAte(e, passo, f); igual(e.turno.ativo, 0); };
const saga = (cfg: any, lore: number): any[] => { const e = cena(cfg); const s = objN(e, 0, JG); s.face = 1; (s.marc as any).lore = lore; return [e, s]; };
prova(JGX, 'Ward {2}; mágica não-criatura de valor 3 ou mais: compro 1 (Divination compra 2+1; Lightning Bolt não; criatura de 3 não)', () => {
  const e = cena({ campo: [[0, JG], ...terrenos(6, 0, IS), ...terrenos(2)], mao: [[0, 'Divination'], [0, 'Lightning Bolt'], [0, 'Hill Giant']] });
  ok(kwDe(e, objN(e, 0, JG)).includes('resguardo'), 'resguardo');
  let m = mao(e); conjura(e, 'Divination'); igual(mao(e), m - 1 + 3, 'Divination: 2 + 1 do Jin');
  m = mao(e); conjura(e, 'Lightning Bolt', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); igual(mao(e), m - 1, 'Bolt (valor 1): nada');
  m = mao(e); conjura(e, HG); igual(mao(e), m - 1, 'Hill Giant é criatura: nada');
});
prova(JGX, '{3}{U}: só com 7+ cartas na mão; exila e volta transformado: capítulo I compra igual à mão; sem tamanho máximo de mão', () => {
  const sete = Array(7).fill(0).map(() => [0, 'Ornithopter']);
  const c = cena({ campo: [[0, JG], ...terrenos(4, 0, IS)], mao: sete.slice(1) });
  ok(!M.atvSeOk(c, M.carta(JG).atv[0], objN(c, 0, JG)), 'com 6 cartas não ativa');
  const e = cena({ campo: [[0, JG], ...terrenos(4, 0, IS)], mao: sete });
  ok(M.atvSeOk(e, M.carta(JG).atv[0], objN(e, 0, JG)), 'com 7 ativa');
  M.avancar(e); ativa(e, JG); resolveTudo(e);
  const s = objN(e, 0, JG); ok(s, 'voltou ao campo'); igual(M.dadoDe(e, s).n, 'The Great Synthesis', 'transformado'); igual(mao(e), 14, 'capítulo I: comprou 7 (a mão)');
  ok(JSON.stringify(M.dadoDe(e, s).est).includes('maoMax'), 'sem tamanho máximo');
});
prova(JGX, 'capítulo II: devolve à mão do dono todas as criaturas não-Phyrexianas (Sheoldred fica)', () => {
  const [e]: any[] = saga({ campo: [[0, JG], [0, GB], [1, HG], [1, 'Sheoldred']] }, 1);
  meuProximo(e, 'compra'); andaAte(e, 'inicioCombate');
  ok(naZona(e, 0, 'mao').includes(GB), 'meu Urso na minha mão'); ok(naZona(e, 1, 'mao').includes(HG), 'Gigante na mão do dono');
  ok(noCampo(e, 1).includes('Sheoldred'), 'Phyrexiana fica');
});
prova(JGX, 'capítulo III: conjuro da mão sem pagar; a Saga é exilada e volta com a frente (Jin-Gitaxias)', () => {
  const [e]: any[] = saga({ campo: [[0, JG]], mao: [[0, HG], [0, 'Divination']] }, 2);
  meuProximo(e, 'compra'); andaAte(e, 'inicioCombate', (p: any) => p.tipo === 'talvez' ? 0 : -1);
  ok(noCampo(e, 0).includes(HG), 'Hill Giant de graça'); ok(naZona(e, 0, 'cemiterio').includes('Divination'), 'Divination de graça');
  const j = objN(e, 0, JG); ok(j, 'voltou'); igual(M.dadoDe(e, j).n, JG, 'frente para cima');
});

// ── Ogre Battledriver ──
const OB = 'Ogre Battledriver';
prova(OB, 'outra criatura minha entra: +2/+0 e ímpeto até o fim do turno; a do oponente não', () => {
  const e = cena({ campo: [[0, OB], ...terrenos(2, 0, 'Forest')], mao: [[0, GB]] }); conjura(e, GB);
  const u = objN(e, 0, GB); igual([M.poder(e, u), M.resistencia(e, u)], [4, 2]); ok(M.temKw(e, u, 'pressa'), 'ímpeto');
  igual(M.poder(e, objN(e, 0, OB)), 3, 'ele mesmo não');
  andaAte(e, 'compra'); igual(e.turno.ativo, 1); igual(M.poder(e, u), 2, 'acabou no fim do turno'); ok(!M.temKw(e, u, 'pressa'), 'sem ímpeto');
  const o = cena({ campo: [[0, OB]] }); const x = o.por(1, GB, { zona: 'mao' }); M.mover(o, x.id ?? x, 'campo'); (o as any).perg = null; M.avancar(o); resolveTudo(o);
  igual(M.poder(o, objN(o, 1, GB)), 2, 'criatura do oponente: nada');
});

// ── Gisa, the Hellraiser ──
const GI = 'Gisa, the Hellraiser';
prova(GI, 'Ward—{2}, pagar 2 de vida; Esqueletos e Zumbis meus +1/+1 e ameaça', () => {
  const e = cena({ campo: [[0, GI], [0, GB]] }); const k = JSON.stringify(M.dadoDe(e, objN(e, 0, GI)).kw);
  ok(k.includes('resguardo') && k.includes('"vida":2') && k.includes('"g":2'), 'resguardo {2} + 2 de vida');
  M.avancar(e);
  const z: any = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === GB);
  igual(M.poder(e, z), 2, 'Urso não é Zumbi');
});
prova(GI, 'cometo crime: duas fichas Zumbi Ladino 2/2 azul e preta viradas (3/3 com ameaça pela Gisa); uma vez por turno; mirar o meu não', () => {
  const e = cena({ campo: [[0, GI], ...terrenos(3), [0, HG]], mao: [[0, 'Lightning Bolt'], [0, 'Lightning Bolt'], [0, 'Lightning Bolt']] });
  conjura(e, 'Lightning Bolt', pega(e, HG, 0)); igual(fichas(e).length, 0, 'Bolt no meu Gigante: nada');
  conjura(e, 'Lightning Bolt', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  const f = fichas(e); igual(f.length, 2, 'duas fichas'); ok(f.every((o: any) => o.virada), 'viradas');
  const d = M.dadoDe(e, f[0]); ok(['Zombie', 'Rogue'].every(t => (d.sub || []).includes(t)), 'Zumbi Ladino'); igual(d.cores, 'UB');
  igual([M.poder(e, f[0]), M.resistencia(e, f[0])], [3, 3], 'Gisa: +1/+1'); ok(M.temKw(e, f[0], 'ameaca'), 'ameaça');
  conjura(e, 'Lightning Bolt', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); igual(fichas(e).length, 2, '2º crime no turno: nada');
});

// ── Goro-Goro, Disciple of Ryusei ──
const GG = 'Goro-Goro, Disciple of Ryusei';
prova(GG, '{R}: minhas criaturas ganham ímpeto até o fim do turno', () => {
  const e = cena({ campo: [[0, GG], [0, GB], [1, HG], ...terrenos(1)] }); M.avancar(e); ativa(e, GG, 0); resolveTudo(e);
  ok(M.temKw(e, objN(e, 0, GB), 'pressa'), 'Urso com ímpeto'); ok(!M.temKw(e, objN(e, 1, HG), 'pressa'), 'do oponente não');
});
prova(GG, '{3}{R}{R}: Dragão Espírito 5/5 vermelho com voar, só se controlo atacante modificada', () => {
  const e = cena({ campo: [[0, GG], [0, GB], ...terrenos(5)] }); const u = objN(e, 0, GB); const a = M.carta(GG).atv[1];
  ate(e, 'atacar'); atacaCom(e, u); fecha(e, 'atacar');
  ok(!M.atvSeOk(e, a, objN(e, 0, GG)), 'atacante sem modificação: não');
  (u.marc as any)['+1/+1'] = 1; ok(M.atvSeOk(e, a, objN(e, 0, GG)), 'atacante com marcador: sim');
  const c = cena({ campo: [[0, GG], [0, GB]] }); (objN(c, 0, GB).marc as any)['+1/+1'] = 1; ok(!M.atvSeOk(c, a, objN(c, 0, GG)), 'modificada sem atacar: não');
  igual(JSON.stringify(a.fx[0].token), JSON.stringify({ pt: [5, 5], cores: 'R', tipos: ['Creature'], sub: ['Dragon', 'Spirit'], kw: [{ k: 'voar' }] }));
});

// ── Gods Willing ──
const GW = 'Gods Willing';
prova(GW, 'criatura minha alvo ganha proteção da cor escolhida até o fim do turno; vidência 1', () => {
  const e = cena({ campo: [[0, GB], [0, 'Plains']], mao: [[0, GW]] }); let viu = false;
  conjura(e, GW, (p: any) => { if (p.tipo === 'alvo') return pega(e, GB, 0)(p); if (p.tipo === 'escolha' || p.tipo === 'opcao' || p.tipo === 'cor') { const i = p.ops.findIndex((o: any) => JSON.stringify(o).includes('"R"')); return i; } if (p.tipo === 'videncia') viu = true; return -1; });
  const k = kwDe(e, objN(e, 0, GB)); ok(k.includes('protecao'), 'proteção'); ok(k.includes('"R"'), 'do vermelho');
  ok(viu, 'vidência 1'); ok(naZona(e, 0, 'cemiterio').includes(GW));
  andaAte(e, 'compra'); igual(e.turno.ativo, 1); ok(!kwDe(e, objN(e, 0, GB)).includes('protecao'), 'acabou');
});
prova(GW, 'só criatura que eu controlo é alvo', () => {
  const f = M.carta(GW).alvos[0].f; igual(f.ctrl, 'voce'); igual(f.tipo, ['Creature']);
  igual(M.carta(GW).fx.map((x: any) => x.op), ['escolher', 'modificar', 'videncia']);
});

// ── Court of Ire ──
const CI = 'Court of Ire';
prova(CI, 'entra: viro monarca; na minha manutenção 7 de dano no alvo sendo monarca', () => {
  const e = cena({ campo: terrenos(5), mao: [[0, CI]] }); conjura(e, CI); igual(e.monarca, 0, 'monarca');
  const v = e.jogs[1].vida; meuProximo(e, 'compra', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual(e.jogs[1].vida, v - 7, '7 de dano');
});
prova(CI, 'sem ser monarca: só 2 de dano', () => {
  const e = cena({ campo: [[0, CI]] }); e.monarca = 1; const v = e.jogs[1].vida;
  meuProximo(e, 'compra', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual(e.jogs[1].vida, v - 2, '2 de dano');
});
