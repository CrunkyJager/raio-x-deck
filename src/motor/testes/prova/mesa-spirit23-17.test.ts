// src/motor/testes/prova/mesa-spirit23-17.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Gathering Stone … Nirkana Revenant). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte, mais1, podeConjurar, ate, fecha, atacaCom, ativa } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a !== 'sim') : -1;
const xis = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const paga = (sn: boolean) => (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === (sn ? 'pagar' : 'naoPagar')) : (p.tipo === 'talvez' ? (sn ? 0 : p.ops.findIndex((o: any) => o.a !== 'sim')) : -1);
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const noTopo = (e: any, n: string, j = 0) => { const t = e.por(j, n, { zona: 'mao' }); M.mover(e, t.id, 'grimorio'); return t.id; };   // fim do array = topo
const vida = (e: any, j: number) => e.jogs[j].vida;
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, f); };
const GB = 'Grizzly Bears';
const escolheTexto = (t: string) => (p: any) => p.tipo !== 'acao' && p.ops.some((o: any) => JSON.stringify(o).includes(t)) ? p.ops.findIndex((o: any) => JSON.stringify(o).includes(t)) : -1;

// ── Gathering Stone ──
const GS = 'Gathering Stone';
prova(GS, 'escolhe Bear ao entrar; ao entrar olha o topo: Urso é do tipo, revela e põe na mão', () => {
  const e = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, GS]] }); const t = noTopo(e, GB);
  conjura(e, GS, ou(escolheTexto('"Bear"'), sim)); ok(noCampo(e, 0).includes(GS));
  igual(e.objs[t].zona, 'mao', 'o Urso do topo veio à mão');
});
prova(GS, 'Spells you cast of the chosen type cost {1} less: Grizzly Bears {1}{G} sai com uma Floresta', () => {
  const e = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, GS], [0, GB]] }); conjura(e, GS, ou(escolheTexto('"Bear"'), sim));   // o tipo é escolhido pelo agente: o Urso na mão faz ser Bear
  e.por(0, 'Forest'); e.perg = null; ok(podeConjurar(e, GB), 'Urso por {G}');
  const s = cena({ campo: [...terrenos(4, 0, 'Wastes'), [0, 'Forest']], mao: [[0, GB]] }); s.campo.filter((i: number) => s.objs[i].n === 'Wastes').forEach((i: number) => { s.objs[i].virada = true; });
  ok(!podeConjurar(s, GB), 'controle: sem a pedra só a Floresta não paga {1}{G}');
});
prova(GS, 'controle: carta do topo que não é do tipo escolhido fica no topo', () => {
  const e = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, GS]] }); const t = noTopo(e, 'Lightning Bolt');
  conjura(e, GS, ou(escolheTexto('"Bear"'), (p: any) => p.tipo === 'talvez' && p.ctx?.para === 'cemiterio' ? 1 : -1, sim)); igual(e.objs[t].zona, 'grimorio', 'Bolt continua no grimório (não quis pô-lo no cemitério)');
  const g = e.jogs[0].zonas.grimorio; igual(g[g.length - 1], t, 'no topo');
});
prova(GS, 'at the beginning of your upkeep: olha o topo de novo (Urso posto no topo vem à mão)', () => {
  const e = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, GS], [0, GB]] }); conjura(e, GS, ou(escolheTexto('"Bear"'), sim));
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'compra'); const t = noTopo(e, GB);
  andaAte(e, 'manutencao', sim); igual(e.turno.ativo, 0); andaAte(e, 'compra', sim); ok(['mao'].includes(e.objs[t].zona), 'na mão: ' + e.objs[t].zona);
});

// ── Sunspine Lynx ──
const SL = 'Sunspine Lynx';
prova(SL, 'ao entrar: dano a cada jogador igual aos terrenos não básicos que ele controla (eu 1, oponente 2)', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Mountain'), [0, 'Command Tower'], [1, 'Command Tower'], [1, 'Command Tower'], [1, 'Forest']], mao: [[0, SL]] });
  const v0 = vida(e, 0), v1 = vida(e, 1); conjura(e, SL);
  igual([v0 - vida(e, 0), v1 - vida(e, 1)], [1, 2], 'dano pelos não básicos');
});
prova(SL, 'Players can\'t gain life (nenhum jogador)', () => {
  const e = cena({ campo: [[0, SL]] }); const v0 = vida(e, 0), v1 = vida(e, 1);
  M.ganharVida(e, 0, 3); M.ganharVida(e, 1, 3); igual([vida(e, 0), vida(e, 1)], [v0, v1]);
  const s = cena({ campo: [] }); const w = vida(s, 0); M.ganharVida(s, 0, 3); igual(vida(s, 0), w + 3, 'controle: sem o Lince ganha');
});
prova(SL, 'Damage can\'t be prevented (estático para todos)', () => {
  const e = cena({ campo: [[0, SL]] }); const d = M.dadoDe(e, objN(e, 0, SL));
  ok(JSON.stringify(d.est).includes('danoNaoPrevenivel'), JSON.stringify(d.est));
});

// ── Ancestral Vision ──
const AV = 'Ancestral Vision';
const tempo = (o: any) => (o.marc as any)?.time || 0;
prova(AV, 'sem custo de mana: não se conjura da mão; suspender 4—{U} exila com quatro marcadores de tempo', () => {
  const e = cena({ campo: [[0, 'Island']], mao: [[0, AV]] }); ok(!podeConjurar(e, AV), 'não conjura');
  respE(e, (o: any) => o.a === 'suspender' && e.objs[o.id].n === AV); resolveTudo(e);
  const x = e.jogs[0].zonas.exilio.map((i: number) => e.objs[i]).find((o: any) => o.n === AV); ok(x, 'exilada'); igual(tempo(x), 4, 'quatro marcadores');
});
prova(AV, 'ao tirar o último marcador: conjura de graça e o jogador alvo (eu) compra três', () => {
  const e = cena({ campo: [[0, 'Island']], mao: [[0, AV]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'suspender' && e.objs[o.id].n === AV); resolveTudo(e);
  const x = e.jogs[0].zonas.exilio.map((i: number) => e.objs[i]).find((o: any) => o.n === AV); (x.marc as any).time = 1;
  const mira0 = (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 0) : -1;
  const joga = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : -1;
  const m0 = e.jogs[0].zonas.mao.length; meuProximo(e, 'principal1', ou(sim, joga, mira0));
  igual(e.jogs[0].zonas.mao.length - m0, 3 + 1, 'três cartas (+1 da etapa de compra)'); ok(naZona(e, 0, 'cemiterio').includes(AV), 'resolvida no cemitério');
});

// ── Vedalken Archmage ──
const VA = 'Vedalken Archmage';
prova(VA, 'Whenever you cast an artifact spell, draw a card (Sol Ring)', () => {
  const e = cena({ campo: [[0, VA], [0, 'Wastes']], mao: [[0, 'Sol Ring']] }); const m0 = e.jogs[0].zonas.mao.length;
  conjura(e, 'Sol Ring'); igual(e.jogs[0].zonas.mao.length, m0 - 1 + 1, 'saiu o Sol Ring, entrou uma');
});
prova(VA, 'controle: criatura não artefato não compra', () => {
  const e = cena({ campo: [[0, VA], ...terrenos(2, 0, 'Forest')], mao: [[0, GB]] }); const m0 = e.jogs[0].zonas.mao.length;
  conjura(e, GB); igual(e.jogs[0].zonas.mao.length, m0 - 1);
});

// ── Lae'zel's Acrobatics ──
const LA = "Lae'zel's Acrobatics", EV = 'Elvish Visionary';
const acrobacia = (sorteio: number) => {
  const e = cena({ campo: [...terrenos(4, 0, 'Plains'), [0, EV], [0, GB], [1, 'Hill Giant']], mao: [[0, LA]] });
  const al = M.aleat; let depois: any;
  try { M.aleat = () => sorteio; const m0 = e.jogs[0].zonas.mao.length; conjura(e, LA); M.aleat = al;
    depois = { exilio: [...naZona(e, 0, 'exilio')], campo: noCampo(e, 0), compras: e.jogs[0].zonas.mao.length - (m0 - 1) };
    andaAte(e, 'limpeza'); } finally { M.aleat = al; }
  return { e, depois, compras: depois.compras };
};
prova(LA, 'd20 = 5 (1—9): exila as minhas criaturas não ficha; voltam no começo da próxima etapa final (o Visionary compra só ao voltar)', () => {
  const { e, depois } = acrobacia(0.2);
  ok(depois.exilio.includes(EV) && depois.exilio.includes(GB), 'exiladas: ' + depois.exilio); igual(depois.compras, 0, 'nada voltou ainda');
  ok(noCampo(e, 0).includes(EV) && noCampo(e, 0).includes(GB), 'voltaram no final'); ok(noCampo(e, 1).includes('Hill Giant'), 'a do oponente não sai');
});
prova(LA, 'd20 = 15 (10—20): voltam, são exiladas de novo (o Visionary compra) e voltam no final (compra outra vez)', () => {
  const { e, depois } = acrobacia(0.7);
  ok(depois.exilio.includes(EV) && depois.exilio.includes(GB), 'exiladas de novo: ' + depois.exilio); igual(depois.compras, 1, 'entrou uma vez: comprou 1');
  ok(noCampo(e, 0).includes(EV) && noCampo(e, 0).includes(GB), 'voltaram no final');
});

// ── Nazgûl ──
const NZ = 'Nazgûl', WK = 'Witch-king of Angmar';
prova(NZ, 'Deathtouch', () => { const e = cena({ campo: [[0, NZ]] }); ok(M.temKw(e, objN(e, 0, NZ), 'toqueMortifero')); });
prova(NZ, 'ao entrar o Anel te tenta; ao tentar: +1/+1 em cada Wraith seu (Nazgûl e Witch-king sim, Urso e Wraith do oponente não)', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Swamp'), [0, WK], [0, GB], [1, WK]], mao: [[0, NZ]] }); conjura(e, NZ);
  ok(e.jogs[0].anel, 'o Anel tentou'); igual([mais1(objN(e, 0, NZ)), mais1(objN(e, 0, WK)), mais1(objN(e, 0, GB)), mais1(objN(e, 1, WK))], [1, 1, 0, 0]);
});
prova(NZ, 'Whenever the Ring tempts you: outra fonte (Call of the Ring na manutenção) também põe o marcador', () => {
  const e = cena({ campo: [[0, NZ], [0, 'Call of the Ring']] });
  meuProximo(e, 'principal1', nao); igual(mais1(objN(e, 0, NZ)), 1);
});

// ── The Goose Mother ──
const GM = 'The Goose Mother';
const comidas = (e: any) => e.campo.filter((i: number) => e.objs[i].ctrl === 0 && e.objs[i].n === 'Food').length;
const ganso = (x: number) => { const e = cena({ campo: [...terrenos(1 + x, 0, 'Forest'), [0, 'Island']], mao: [[0, GM]] }); conjura(e, GM, xis(x)); return e; };
prova(GM, 'Flying; entra com X marcadores +1/+1 e cria metade de X Foods arredondada para cima (X = 3: 5/5 e duas Foods)', () => {
  const e = ganso(3); const g = objN(e, 0, GM); ok(M.temKw(e, g, 'voar'), 'voa'); igual(mais1(g), 3, 'X marcadores'); igual(comidas(e), 2, 'ceil(3/2)');
  igual(comidas(ganso(4)), 2, 'X = 4: duas'); igual(comidas(ganso(1)), 1, 'X = 1: uma');
});
prova(GM, 'ao atacar: pode sacrificar uma Food; se fizer, compra (e se não fizer, não compra)', () => {
  for (const sn of [true, false]) {
    const e = ganso(2); const g = objN(e, 0, GM); g.doente = false; const m0 = e.jogs[0].zonas.mao.length;
    ate(e, 'atacar'); atacaCom(e, g); fecha(e, 'atacar');
    andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : paga(sn)(p));
    igual([comidas(e), e.jogs[0].zonas.mao.length - m0], sn ? [0, 1] : [1, 0], sn ? 'sacrificou e comprou' : 'não sacrificou');
  }
});

// ── Spectacular Spider-Man ──
const SM = 'Spectacular Spider-Man';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
prova(SM, 'Flash', () => { const e = cena({ campo: [[0, SM]] }); ok(M.temKw(e, objN(e, 0, SM), 'lampejo')); });
prova(SM, '{1}: ganha voar até o fim do turno', () => {
  const e = cena({ campo: [[0, SM], [0, 'Wastes'], [0, 'Wastes']] }); const s = objN(e, 0, SM); ok(!M.temKw(e, s, 'voar'), 'antes não voa');
  ativa(e, SM, 0); resolveTudo(e); ok(M.temKw(e, s, 'voar'), 'voa');
});
prova(SM, '{1}, sacrifique: suas criaturas ganham hexproof e indestrutível até o fim do turno (as do oponente não)', () => {
  const e = cena({ campo: [[0, SM], [0, 'Wastes'], [0, 'Wastes'], [0, GB], [1, 'Hill Giant']] }); ativa(e, SM, 1); resolveTudo(e);
  ok(naZona(e, 0, 'cemiterio').includes(SM), 'sacrificado'); const u = objN(e, 0, GB), h = objN(e, 1, 'Hill Giant');
  ok(M.temKw(e, u, 'antimagia') && M.temKw(e, u, 'indestrutivel'), 'Urso protegido'); ok(!M.temKw(e, h, 'indestrutivel'), 'o Gigante não');
});

// ── Malevolent Rumble ──
const MR = 'Malevolent Rumble', LB = 'Lightning Bolt';
prova(MR, 'revela quatro: pode pegar um card de permanente (o Urso; Bolt e Counterspell não servem), o resto vai ao cemitério; cria um Eldrazi Spawn 0/1', () => {
  const e = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, MR]] }); const ids = [LB, GB, 'Counterspell', LB].map(n => noTopo(e, n));
  conjura(e, MR, sim);
  igual(ids.map(i => e.objs[i].zona), ['cemiterio', 'mao', 'cemiterio', 'cemiterio'], 'só o Urso (permanente) pode ir à mão');
  const sp = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === 0); igual(sp.length, 1, 'uma ficha');
  const t = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, MR]] }); const tid = [LB, 'Island', LB, LB].map(n => noTopo(t, n)); conjura(t, MR, sim);
  igual(t.objs[tid[1]].zona, 'mao', 'terreno também é card de permanente');
  igual(pt(e, sp[0]), [0, 1]); igual(M.dadoDe(e, sp[0]).sub, ['Eldrazi', 'Spawn']);
});
prova(MR, 'a ficha: sacrifique para {C} (paga o {1} do Urso com uma Floresta)', () => {
  const e = cena({ campo: terrenos(3, 0, 'Forest'), mao: [[0, MR], [0, GB]] }); conjura(e, MR);
  e.perg = null; ok(podeConjurar(e, GB), 'Floresta + Spawn pagam {1}{G}');
});

// ── Nirkana Revenant ──
const NR = 'Nirkana Revenant';
prova(NR, 'Whenever you tap a Swamp for mana, add an additional {B}: um Pântano paga Sign in Blood {B}{B}', () => {
  const e = cena({ campo: [[0, NR], [0, 'Swamp']], mao: [[0, 'Sign in Blood']] }); ok(podeConjurar(e, 'Sign in Blood'), 'BB de um Pântano');
  const s = cena({ campo: [[0, 'Swamp']], mao: [[0, 'Sign in Blood']] }); ok(!podeConjurar(s, 'Sign in Blood'), 'controle: sem o Revenant não');
});
prova(NR, '{B}: +1/+1 até o fim do turno (um Pântano dá duas ativações: 6/6)', () => {
  const e = cena({ campo: [[0, NR], [0, 'Swamp']] }); const r = objN(e, 0, NR); igual(pt(e, r), [4, 4]);
  ativa(e, NR); resolveTudo(e); ativa(e, NR); resolveTudo(e); igual(pt(e, r), [6, 6]);
});
