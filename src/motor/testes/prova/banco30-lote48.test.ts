// src/motor/testes/prova/banco30-lote48.test.ts — T69 lote 48: banco de 30 por frequência (Gondor e Rohan: Castle Ardenvale, Field of Ruin, Glacial
// Fortress, Port Town, Prairie Stream, Tranquil Cove, Wind-Scarred Crag, Aragorn King of Gondor, Bard King of Dale, Beregond, Boromir Gondor's Hope,
// Coppercoat Vanguard, Erkenbrand, Faramir Steward of Gondor, Fiend Hunter, Lossarnach Captain, Prince Imrahil, Riders of Rohan, Riders of the Mark,
// Selfless Squire, Thalia's Lieutenant, Théoden, Weathered Wayfarer, Zealous Conscripts, Éomer King of Rohan, Éowyn Fearless Knight, Flowering of the
// White Tree, Unbreakable Formation, Forth Eorlingas!, Increasing Devotion, Lost to Legend).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes (terreno básico).
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1. Humanos "de apoio": Archaeomancer (1/2), Atzocan Seer (2/3), Otepec Huntmaster (1/2);
// lendária barata: Naban, Dean of Iteration (2/1, {1}{U}).
import { appendFileSync } from 'node:fs';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG48;
const loga = (f: (p: any) => number) => (p: any) => { const k = f(p); if (LOG) appendFileSync(LOG, `${p.tipo} -> ${k} :: ${JSON.stringify(p.ops).slice(0, 300)}\n`); return k; };
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const vida = (e: any, j: number) => e.jogs[j].vida;
const nomeOp = (re: RegExp) => (p: any) => p.ops.findIndex((o: any) => re.test(JSON.stringify(o)));
/** anda só até as disparadas irem à pilha, sem sair do passo atual */
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(loga(f))); };
const passoFinal = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final', f); M.avancar(e); resolveTudo(e, loga(f)); };
const opCompra = (e: any, n = 1, f = (_p: any) => -1) => { M.comprar(e, 1, n); segue(e); resolveTudo(e, loga(f)); };
const ganha = (e: any, q: number, f = (_p: any) => -1) => { M.ganharVida(e, 0, q); segue(e); resolveTudo(e, loga(f)); };
/** passa pelo turno do oponente e para no passo pedido do meu próximo turno */
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao', loga(f)); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, loga(f)); };
const doOponente = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); if (passo !== 'manutencao') andaAte(e, passo, loga(f)); };
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, loga(f)); };
/** conjura pelo custo normal (normal = true) ou pelo alternativo, quando a carta oferece os dois */
const jogaCusto = (e: any, n: string, normal: boolean, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && !!o.normal === normal); resolveTudo(e, loga(f)); };
/** não ataca: fecha a declaração de atacantes vazia */
const semAtacar = (e: any) => { ate(e, 'atacar'); fecha(e, 'atacar'); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
const temAtivar = (e: any, n: string) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const tipoEsc = (re: RegExp) => (p: any) => /tipo|escolh/i.test(p.tipo) ? Math.max(0, nomeOp(re)(p)) : -1;
const oponenteConjura = (e: any, nome: string, ilhas = 4) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < ilhas; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; e.perg && e.perg.j !== 0 && e.pilha.length && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
};

const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const A: any = [0, 'Ornithopter'];
const tesouros = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Treasure');
const bears = (e: any, j = 0) => objN(e, j, 'Grizzly Bears');
/** quem o oponente pode pôr para bloquear quando eu ataco com `quem` */
const bloqueadores = (e: any, quem: string[]) => { let r: string[] = []; ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; r = p.ops.filter((o: any) => o.a !== 'pronto').map((o: any) => e.objs[o.id ?? o.b ?? o.o]?.n); return p.ops.findIndex((o: any) => o.a === 'pronto'); }); return r; };
const inicioCombate = (e: any, f = (_p: any) => -1) => { andaAte(e, 'inicioCombate', f); M.avancar(e); resolveTudo(e, loga(f)); };

const entra = (e: any, j: number, n: string, f = (_p: any) => -1) => { const o = e.por(j, n); segue(e); resolveTudo(e, loga(f)); return o; };
const temOp = (e: any, a: string, n: string) => !!e.perg && e.perg.ops.some((o: any) => o.a === a && e.objs[o.id]?.n === n);
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const modos = (...ms: number[]) => (p: any) => { if (p.tipo !== 'modo') return -1; const k = p.ops.findIndex((o: any) => ms.includes(o.m)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const xIgual = (x: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.x === x || o.v === x || o.n === x) : -1;
const paga = (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'pagar') : -1;
const quantos = (e: any, j: number, n: string) => noCampo(e, j).filter((x: string) => x === n).length;
const KF = "Kiora's Follower";
const esc = (tipo: string) => ({ obj: { escolha: { tipo } } });
/** no turno do oponente, passa até a prioridade ser minha */
const minhaVez = (e: any) => { if (!e.perg) M.avancar(e); for (let g = 0; e.perg && !(e.perg.j === 0 && e.perg.tipo === 'acao') && g < 12; g++) M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar')), (x: any) => !!x.perg && x.perg.j === 0); ok(e.perg && e.perg.j === 0, 'prioridade minha'); };
const turnoDele = (e: any) => { e.turno.ativo = 1; e.perg = null; minhaVez(e); igual(e.turno.ativo, 1, 'turno do oponente'); };
/** ativa a habilidade de índice k (posição no texto) */
const ativaK = (e: any, n: string, k: number) => { if (!e.perg) M.avancar(e); const i = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === n && o.k === k); ok(i >= 0, `habilidade ${k} de ${n} não oferecida: ` + JSON.stringify(e.perg.ops).slice(0, 300)); const { passo, n: t } = e.turno; M.responder(e, i, (x: any) => x.turno.passo !== passo || x.turno.n !== t); };
const temAtivarK = (e: any, n: string, k: number) => { if (!e.perg) M.avancar(e); return e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n && o.k === k); };
const umAlvo = (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.o !== undefined || o.p !== undefined || o.id !== undefined)) : -1;
const criaturas = (e: any, j: number) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && M.temTipo(e, o, 'Creature')).map((o: any) => o.n).sort();
/** o oponente conjura `nome` no turno dele com n terrenos; f responde os alvos */
const oponenteMira = (e: any, nome: string, terreno: string, n: number, f: (p: any) => number) => { e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < n; i++) e.por(1, terreno); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome); resolveTudo(e, loga(f)); };

const CS = 'Cloudkin Seer', AM = 'Archaeomancer', SEER = 'Atzocan Seer', HUNT = 'Otepec Huntmaster', NABAN = 'Naban, Dean of Iteration', WW = 'Weathered Wayfarer', CD = 'Colossal Dreadmaw';
const terras = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && M.temTipo(e, o, 'Land'));
const sub = (e: any, o: any) => M.dadoDe(e, o).sub || [];
const escolhe = (e: any, ...ns: string[]) => (p: any) => { if (['acao', 'alvo', 'talvez', 'modo', 'bloquear', 'atacar'].includes(p.tipo)) return -1; const k = p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && ns.includes(e.objs[i]?.n))); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const minhaManutencao = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'meu turno'); M.avancar(e); resolveTudo(e, loga(f)); };
/** joga o terreno da mão e diz se entrou virado */
const entraVirado = (campo: any[], n: string, mais: any[] = [], f = (_p: any) => -1, jogs = 2) => { const e = cena({ jogs, campo, mao: [[0, n], ...mais, A] }); e.turno.feito = false; jogaTerreno(e, n, f); const o = objN(e, 0, n); ok(o, n + ' entrou'); return [!!o.virada, e] as [boolean, any]; };
/** ataca com `quem`; devolve os nomes oferecidos ao oponente para bloquear (f responde as outras perguntas) */
const atacaVendo = (e: any, quem: string[], f = (_p: any) => -1) => { let r: string[] = []; ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return loga(f)(p); r = p.ops.filter((o: any) => o.a !== 'pronto').map((o: any) => e.objs[o.id ?? o.b ?? o.o]?.n); return p.ops.findIndex((o: any) => o.a === 'pronto'); }); return r; };
const ehSoldado = (e: any, o: any) => { igual(pt(e, o), [1, 1], 'ficha 1/1'); igual(M.coresEntre(e, [o]), ['W']); ok(['Human', 'Soldier'].every(t => sub(e, o).includes(t)), 'Soldado Humano'); };
const ehCavaleiro = (e: any, o: any) => { igual(pt(e, o), [2, 2], 'ficha 2/2'); igual(M.coresEntre(e, [o]), ['R']); ok(['Human', 'Knight'].every(t => sub(e, o).includes(t)) && M.temKw(e, o, 'atropelar') && M.temKw(e, o, 'pressa'), 'Cavaleiro Humano com atropelar e ímpeto'); };

// ---------- terrenos ----------
prova('Castle Ardenvale', 'entra virado a menos que você controle uma Planície; {T}: {W}; {2}{W}{W},{T}: cria um Humano 1/1 branco', () => {
  const C = 'Castle Ardenvale'; igual(entraVirado([[0, 'Forest']], C)[0], true, 'sem Planície: virado'); igual(entraVirado([[0, 'Plains']], C)[0], false, 'com Planície: desvirado'); igual(entraVirado([[0, 'Prairie Stream']], C)[0], false, 'Prairie Stream é Planície');
  const m = cena({ campo: [[0, C]], mao: [[0, WW], A] }); ok(podeConjurar(m, WW), 'dá {W}'); const e = cena({ campo: [[0, C], ...terrenos(4, 0, 'Plains')], mao: [A] }); M.avancar(e); ativa(e, C); resolveTudo(e);
  const f = fichas(e); igual(f.length, 1, 'uma ficha'); igual(pt(e, f[0]), [1, 1]); igual(M.coresEntre(e, [f[0]]), ['W']); ok(sub(e, f[0]).includes('Human'), 'Humano'); igual(terras(e).filter((o: any) => !o.virada).length, 0, 'custou {2}{W}{W} + virar');
  const s = cena({ campo: [[0, C], ...terrenos(3, 0, 'Plains')], mao: [A] }); ok(!temAtivar(s, C), 'com 3 outros terrenos não ativa');
});
prova('Field of Ruin', '{T}: {C}; {2},{T}, sacrifique: destrói o terreno não-básico alvo de um oponente; cada jogador procura um terreno básico e põe no campo', () => {
  const F = 'Field of Ruin'; const e = cena({ campo: [[0, F], ...terrenos(2, 0, 'Wastes'), [0, 'Glacial Fortress'], [1, 'Glacial Fortress'], [1, 'Forest']], mao: [A] }); M.avancar(e); ativa(e, F);
  resolveTudo(e, loga((p: any) => { if (p.tipo === 'alvo') igual(p.ops.filter((o: any) => o.o !== undefined).map((o: any) => [e.objs[o.o].n, e.objs[o.o].ctrl]), [['Glacial Fortress', 1]], 'só não-básico do oponente'); return p.tipo === 'alvo' ? alvoN(e, 'Glacial Fortress', 1)(p) : p.ops.findIndex((o: any) => o.a === 'buscar'); }));
  ok(naZona(e, 1, 'cemiterio').includes('Glacial Fortress'), 'destruído'); ok(naZona(e, 0, 'cemiterio').includes(F), 'sacrificado'); igual(terras(e, 0).length, 4, 'eu: 2 Wastes + Fortress + um básico novo'); igual(terras(e, 1).length, 2, 'ele: Floresta + um básico novo');
  const m = cena({ campo: [[0, F], [0, 'Forest']], mao: [[0, 'Grizzly Bears'], A] }); ok(podeConjurar(m, 'Grizzly Bears'), 'dá {C}');
});
prova('Glacial Fortress', 'entra virado a menos que você controle uma Planície ou uma Ilha; {T}: {W} ou {U}', () => {
  const G = 'Glacial Fortress'; igual(entraVirado([[0, 'Forest']], G)[0], true, 'sem Planície/Ilha: virado'); igual(entraVirado([[0, 'Island']], G)[0], false, 'com Ilha'); igual(entraVirado([[0, 'Plains']], G)[0], false, 'com Planície');
  ok(podeConjurar(cena({ campo: [[0, G]], mao: [[0, WW], A] }), WW), 'dá {W}'); ok(podeConjurar(cena({ campo: [[0, G], ...terrenos(2, 0, 'Wastes')], mao: [[0, CS], A] }), CS), 'dá {U}'); ok(!podeConjurar(cena({ campo: [[0, G], [0, 'Wastes']], mao: [[0, 'Grizzly Bears'], A] }), 'Grizzly Bears'), 'não dá {G}');
});
prova('Port Town', 'ao entrar você pode revelar um card de Planície ou Ilha da mão; se não, entra virado; {T}: {W} ou {U}', () => {
  const P = 'Port Town'; igual(entraVirado([], P, [[0, 'Forest']], sim)[0], true, 'sem Planície/Ilha na mão: virado'); const [v, e] = entraVirado([], P, [[0, 'Island']], sim); igual(v, false, 'revelando a Ilha: desvirado'); ok(naZona(e, 0, 'mao').includes('Island'), 'a Ilha fica na mão');
  ok(podeConjurar(cena({ campo: [[0, P]], mao: [[0, WW], A] }), WW), 'dá {W}'); ok(podeConjurar(cena({ campo: [[0, P], ...terrenos(2, 0, 'Wastes')], mao: [[0, CS], A] }), CS), 'dá {U}');
});
prova('Prairie Stream', 'Terreno — Planície Ilha ({T}: {W} ou {U}); entra virado a menos que você controle dois ou mais terrenos básicos', () => {
  const P = 'Prairie Stream'; igual(entraVirado([[0, 'Forest'], [0, 'Glacial Fortress']], P)[0], true, 'um básico só: virado'); const [v, e] = entraVirado([[0, 'Forest'], [0, 'Wastes']], P); igual(v, false, 'dois básicos: desvirado'); ok(['Plains', 'Island'].every(t => sub(e, objN(e, 0, P)).includes(t)), 'Planície Ilha');
  ok(podeConjurar(cena({ campo: [[0, P]], mao: [[0, WW], A] }), WW), 'dá {W}'); ok(podeConjurar(cena({ campo: [[0, P], ...terrenos(2, 0, 'Wastes')], mao: [[0, CS], A] }), CS), 'dá {U}');
});
prova('Tranquil Cove', 'entra virado; entra: você ganha 1 de vida; {T}: {W} ou {U}', () => {
  const T = 'Tranquil Cove'; const [v, e] = entraVirado([[0, 'Plains'], [0, 'Island']], T); igual(v, true, 'sempre virado'); igual(vida(e, 0), 41, '+1 de vida');
  ok(podeConjurar(cena({ campo: [[0, T]], mao: [[0, WW], A] }), WW), 'dá {W}'); ok(podeConjurar(cena({ campo: [[0, T], ...terrenos(2, 0, 'Wastes')], mao: [[0, CS], A] }), CS), 'dá {U}');
});
prova('Wind-Scarred Crag', 'entra virado; entra: você ganha 1 de vida; {T}: {R} ou {W}', () => {
  const T = 'Wind-Scarred Crag'; const [v, e] = entraVirado([[0, 'Plains'], [0, 'Mountain']], T); igual(v, true, 'sempre virado'); igual(vida(e, 0), 41, '+1 de vida');
  ok(podeConjurar(cena({ campo: [[0, T]], mao: [[0, WW], A] }), WW), 'dá {W}'); ok(podeConjurar(cena({ campo: [[0, T], [1, 'Hill Giant']], mao: [[0, 'Shock'], A] }), 'Shock'), 'dá {R}'); ok(!podeConjurar(cena({ campo: [[0, T], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, CS], A] }), CS), 'não dá {U}');
});

// ---------- Humanos de Gondor e Rohan ----------
prova('Aragorn, King of Gondor', 'vigilância, vínculo com a vida; entra: você vira o monarca; ataca: até uma criatura alvo não pode bloquear; se você é o monarca, criaturas não podem bloquear neste turno', () => {
  const G = 'Aragorn, King of Gondor'; const e = cena({ campo: [[0, G], [1, 'Hill Giant'], [1, 'Grizzly Bears']] }); ok(M.temKw(e, objN(e, 0, G), 'vigilancia') && M.temKw(e, objN(e, 0, G), 'vinculoVida'), 'vigilância e vínculo'); igual(pt(e, objN(e, 0, G)), [4, 4]);
  igual(atacaVendo(e, [G], alvoN(e, 'Hill Giant', 1)), ['Grizzly Bears'], 'sem ser monarca: só o alvo não bloqueia'); igual([vida(e, 0), vida(e, 1)], [44, 36], '4 de dano com vínculo'); ok(!objN(e, 0, G).virada, 'vigilância');
  const m = cena({ campo: [[0, 'Island'], [0, 'Mountain'], [0, 'Plains'], [0, 'Wastes']], mao: [[0, G]] }); joga(m, G); const m0 = mao(m); passoFinal(m); igual(mao(m) - m0, 1, 'entrou: monarca, compra 1 na etapa final');
  /* o passoFinal já entra no turno do oponente */ igual(m.turno.ativo, 1, 'turno do oponente'); andaAte(m, 'manutencao'); andaAte(m, 'principal1'); igual(m.turno.ativo, 0, 'meu turno'); m.por(1, 'Hill Giant'); m.por(1, 'Grizzly Bears'); const v1 = vida(m, 1); igual(atacaVendo(m, [G], alvoN(m, 'Hill Giant', 1)), [], 'monarca: ninguém bloqueia'); igual(vida(m, 1), v1 - 4);
});
prova('Bard, King of Dale', 'alcance, vigilância; compra fora da 1ª da sua etapa de compra: compra duas em vez disso; fichas criadas sob seu controle: o dobro', () => {
  const B = 'Bard, King of Dale'; const e = cena({ campo: [[0, B], ...terrenos(3, 0, 'Island'), ...terrenos(3, 0, 'Wastes')], mao: [[0, CS], [0, 'Horn of Gondor'], A] }); ok(M.temKw(e, objN(e, 0, B), 'alcance') && M.temKw(e, objN(e, 0, B), 'vigilancia'), 'alcance e vigilância'); igual(pt(e, objN(e, 0, B)), [3, 5]);
  const m0 = mao(e); joga(e, CS); igual(mao(e) - m0, 1, '−1 +2 (compra em dobro)'); joga(e, 'Horn of Gondor'); igual(fichas(e).length, 2, 'ficha em dobro');
  const d = cena({ campo: [[0, B, { virada: true }]] }); const d0 = mao(d); meuProximo(d, 'principal1'); igual(mao(d) - d0, 1, 'a 1ª compra da etapa de compra é uma só');
});
prova('Beregond of the Guard', 'ele ou outro Humano seu entra: suas criaturas ganham +1/+1 e vigilância até o fim do turno', () => {
  const B = 'Beregond of the Guard'; const e = cena({ campo: [[0, B], [0, 'Grizzly Bears'], [1, 'Hill Giant'], ...terrenos(4, 0, 'Island'), ...terrenos(2, 0, 'Forest')], mao: [[0, AM], [0, 'Grizzly Bears']] }); igual(pt(e, objN(e, 0, B)), [3, 3]); joga(e, AM);
  igual([pt(e, objN(e, 0, B)), pt(e, bears(e)), pt(e, objN(e, 0, AM)), pt(e, objN(e, 1, 'Hill Giant'))], [[4, 4], [3, 3], [2, 3], [3, 3]], 'as minhas +1/+1'); ok(M.temKw(e, bears(e), 'vigilancia') && !M.temKw(e, objN(e, 1, 'Hill Giant'), 'vigilancia'), 'vigilância nas minhas');
  joga(e, 'Grizzly Bears'); igual(pt(e, objN(e, 0, B)), [4, 4], 'não-Humano entrando: não soma de novo');
  const s = cena({ campo: terrenos(4, 0, 'Plains'), mao: [[0, B], A] }); joga(s, B); igual(pt(s, objN(s, 0, B)), [4, 4], 'ele mesmo entrando');
});
prova("Boromir, Gondor's Hope", 'entra ou ataca: olha as seis do topo; pode revelar um Humano ou artefato e pôr na mão; o resto no fundo', () => {
  const B = "Boromir, Gondor's Hope"; const cava = (e: any, n: string) => (p: any) => p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === n) : -1;
  const e = cena({ campo: [[0, 'Plains'], [0, 'Island'], ...terrenos(2, 0, 'Wastes')], mao: [[0, B]] }); noGrim(e, AM); noGrim(e, 'Grizzly Bears'); const g0 = e.jogs[0].zonas.grimorio.length; joga(e, B, loga(cava(e, AM)));
  ok(naZona(e, 0, 'mao').includes(AM), 'Humano na mão'); ok(!naZona(e, 0, 'mao').includes('Grizzly Bears')); igual(e.jogs[0].zonas.grimorio.length, g0 - 1); igual(pt(e, objN(e, 0, B)), [3, 4]);
  const n = cena({ campo: [[0, 'Plains'], [0, 'Island'], ...terrenos(2, 0, 'Wastes')], mao: [[0, B]] }); noGrim(n, 'Grizzly Bears'); joga(n, B, loga(cava(n, 'Grizzly Bears'))); ok(!naZona(n, 0, 'mao').includes('Grizzly Bears'), 'não-Humano não-artefato não vem');
  const a = cena({ campo: [[0, B]] }); noGrim(a, 'Sol Ring'); ataca(a, [B], cava(a, 'Sol Ring')); ok(naZona(a, 0, 'mao').includes('Sol Ring'), 'atacando: artefato na mão'); igual(vida(a, 1), 37);
});
prova('Coppercoat Vanguard', 'cada outro Humano seu ganha +1/+0 e tem resguardo {1}', () => {
  const C = 'Coppercoat Vanguard'; const e = cena({ campo: [[0, C], [0, AM], [0, 'Grizzly Bears'], [1, AM]] }); M.avancar(e); igual([pt(e, objN(e, 0, C)), pt(e, objN(e, 0, AM)), pt(e, bears(e)), pt(e, objN(e, 1, AM))], [[2, 2], [2, 2], [2, 2], [1, 2]], 'só os meus outros Humanos');
  const w = cena({ campo: [[0, C], [0, AM]] }); oponenteMira(w, 'Shock', 'Mountain', 1, ou(alvoN(w, AM, 0), paga)); ok(objN(w, 0, AM), 'resguardo: sem {1} o Shock é anulado');
  const p = cena({ campo: [[0, C], [0, AM]] }); oponenteMira(p, 'Shock', 'Mountain', 2, ou(alvoN(p, AM, 0), paga)); ok(!objN(p, 0, AM), 'pagou {1}: resolve');
  const s = cena({ campo: [[0, C], [0, AM]] }); oponenteMira(s, 'Shock', 'Mountain', 1, ou(alvoN(s, C, 0), paga)); ok(!objN(s, 0, C), 'ele mesmo não tem resguardo');
});
prova('Erkenbrand, Lord of Westfold', 'ele ou outro Humano seu entra: suas criaturas ganham +1/+0 até o fim do turno', () => {
  const K = 'Erkenbrand, Lord of Westfold'; const e = cena({ campo: [[0, K], [0, 'Grizzly Bears'], [1, 'Hill Giant'], ...terrenos(4, 0, 'Island'), ...terrenos(2, 0, 'Forest')], mao: [[0, AM], [0, 'Grizzly Bears']] }); igual(pt(e, objN(e, 0, K)), [3, 3]); joga(e, AM);
  igual([pt(e, objN(e, 0, K)), pt(e, bears(e)), pt(e, objN(e, 0, AM)), pt(e, objN(e, 1, 'Hill Giant'))], [[4, 3], [3, 2], [2, 2], [3, 3]], 'as minhas +1/+0'); joga(e, 'Grizzly Bears'); igual(pt(e, objN(e, 0, K)), [4, 3], 'não-Humano: não soma');
  const t = cena({ campo: [[0, K, { virada: true }], ...terrenos(4, 0, 'Island')], mao: [[0, AM]] }); joga(t, AM); igual(pt(t, objN(t, 0, K)), [4, 3]); andaAte(t, 'manutencao'); igual(pt(t, objN(t, 0, K)), [3, 3], 'acaba no fim do turno');
});
prova('Faramir, Steward of Gondor', 'criatura lendária sua com VM 4+ entra: você vira o monarca; sua etapa final, se você é o monarca: cria dois Soldados Humanos 1/1 brancos', () => {
  const F = 'Faramir, Steward of Gondor', B = 'Kess, Dissident Mage'; const e = cena({ campo: [[0, F], [0, 'Island'], [0, 'Swamp'], [0, 'Mountain'], [0, 'Wastes']], mao: [[0, B]] }); igual(pt(e, objN(e, 0, F)), [2, 2]); joga(e, B); const m0 = mao(e); passoFinal(e); const f = fichas(e); igual(f.length, 2, 'monarca: duas fichas'); ehSoldado(e, f[0]); igual(mao(e) - m0, 1, 'e a compra do monarca');
  const n = cena({ campo: [[0, F], ...terrenos(2, 0, 'Island')], mao: [[0, NABAN]] }); joga(n, NABAN); const n0 = mao(n); passoFinal(n); igual(fichas(n).length, 0, 'lendária de VM 2: não vira monarca'); igual(mao(n) - n0, 0);
});
reprovada('Fiend Hunter', 'entra: pode exilar outra criatura alvo; sai do campo: o card exilado volta ao campo sob o controle do dono', 'o Hill Giant do oponente é exilado na entrada, mas quando o Fiend Hunter morre (Murder) o Gigante continua no exílio: o gat sai faz mover em {todos {lembrada, zona exilio}} para campo, e o exilar da entrada não deixa a carta lembrada. PROVADO: o exílio (opcional) na entrada, ele mesmo não é alvo, 1/3', () => {
  const F = 'Fiend Hunter'; const e = cena({ campo: [...terrenos(3, 0, 'Plains'), ...terrenos(3, 0, 'Swamp'), [1, 'Hill Giant']], mao: [[0, F], [0, 'Murder']] });
  joga(e, F, ou(sim, (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => e.objs[o.o]?.n === F), 'ele mesmo não é alvo'); return alvoN(e, 'Hill Giant', 1)(p); })); igual(naZona(e, 1, 'exilio'), ['Hill Giant'], 'exilada'); igual(pt(e, objN(e, 0, F)), [1, 3]);
  joga(e, 'Murder', alvoN(e, F, 0)); ok(objN(e, 1, 'Hill Giant'), 'saiu do campo: o Gigante volta para o dono'); igual(naZona(e, 1, 'exilio'), []);
});
prova('Lossarnach Captain', 'iniciativa; ele ou outro Humano seu entra: vira a criatura alvo de um oponente; sua manutenção: cria um Soldado Humano 1/1 branco', () => {
  const L = 'Lossarnach Captain'; const e = cena({ campo: [[0, L, { virada: true }], [0, 'Grizzly Bears'], [1, 'Hill Giant'], ...terrenos(4, 0, 'Island')], mao: [[0, AM]] }); ok(M.temKw(e, objN(e, 0, L), 'primeiroAtaque'), 'iniciativa'); igual(pt(e, objN(e, 0, L)), [3, 1]);
  joga(e, AM, (p: any) => { if (p.tipo === 'alvo' && p.ops.some((o: any) => e.objs[o.o]?.n === 'Hill Giant')) { ok(!p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].ctrl === 0 && e.objs[o.o].zona === 'campo'), 'só criatura do oponente'); return alvoN(e, 'Hill Giant', 1)(p); } return -1; }); ok(objN(e, 1, 'Hill Giant').virada, 'Gigante virado');
  const u = cena({ campo: [[0, L, { virada: true }]] }); minhaManutencao(u); const f = fichas(u); igual(f.length, 1, 'uma ficha na manutenção'); ehSoldado(u, f[0]);
});
prova('Prince Imrahil the Fair', 'você compra a segunda carta do turno: cria um Soldado Humano 1/1 branco', () => {
  const P = 'Prince Imrahil the Fair'; const e = cena({ campo: [[0, P], ...terrenos(6, 0, 'Island')], mao: [[0, 'Divination'], [0, CS], A] }); igual(pt(e, objN(e, 0, P)), [2, 2]); joga(e, 'Divination'); const f = fichas(e); igual(f.length, 1, 'segunda carta: uma ficha'); ehSoldado(e, f[0]);
  joga(e, CS); igual(fichas(e).length, 1, 'terceira carta: nada');
  const u = cena({ campo: [[0, P], ...terrenos(3, 0, 'Island')], mao: [[0, CS], A] }); joga(u, CS); igual(fichas(u).length, 0, 'só uma carta no turno: nada');
});
prova('Riders of Rohan', 'entra: cria dois Cavaleiros Humanos 2/2 vermelhos com atropelar e ímpeto (arremeter não foi provado)', () => {
  const R = 'Riders of Rohan'; const e = cena({ campo: [...terrenos(3, 0, 'Mountain'), ...terrenos(2, 0, 'Plains')], mao: [[0, R], A] }); joga(e, R); const f = fichas(e); igual(f.length, 2, 'duas fichas'); ehCavaleiro(e, f[0]); ehCavaleiro(e, f[1]); igual(pt(e, objN(e, 0, R)), [4, 4]);
  ate(e, 'atacar'); atacaCom(e, f[0]); atacaCom(e, f[1]); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 36, 'as fichas atacam já');
});
reprovada('Riders of the Mark', 'afinidade com Humanos; atropelar, ímpeto; sua etapa final, se atacou no turno: volta à mão do dono e cria Soldados Humanos 1/1 brancos igual à resistência dele', 'atacou e na etapa final volta à mão, mas nenhuma ficha é criada (esperado 4, resistência dele): o fx ficha conta {de este, o resist} depois do mover para a mão (não usa a última informação conhecida) ou o se {pagou} não vale para o mover. PROVADO: afinidade com Humanos (3 Humanos: custa 4), atropelar, ímpeto, 7/4, a volta à mão e que sem atacar ele fica', () => {
  const R = 'Riders of the Mark'; const hs: any[] = [[0, AM], [0, WW], [0, HUNT]]; ok(!podeConjurar(cena({ campo: [...hs, ...terrenos(3, 0, 'Mountain')], mao: [[0, R], A] }), R), 'três Humanos: custa 4, com 3 terrenos não');
  const e = cena({ campo: [...hs, ...terrenos(4, 0, 'Mountain')], mao: [[0, R]] }); joga(e, R); ok(M.temKw(e, objN(e, 0, R), 'atropelar') && M.temKw(e, objN(e, 0, R), 'pressa'), 'atropelar e ímpeto'); igual(pt(e, objN(e, 0, R)), [7, 4]);
  ataca(e, [R]); igual(vida(e, 1), 33); passoFinal(e); ok(naZona(e, 0, 'mao').includes(R), 'atacou: volta à mão'); const f = fichas(e); igual(f.length, 4, 'resistência 4: quatro fichas'); ehSoldado(e, f[0]);
  const n = cena({ campo: [[0, R], [0, 'Grizzly Bears']] }); ataca(n, ['Grizzly Bears']); passoFinal(n); ok(objN(n, 0, R), 'não atacou: fica'); igual(fichas(n).length, 0);
});
prova('Selfless Squire', 'lampejo; entra: previne todo o dano que seria causado a você neste turno; dano a você prevenido: essa quantidade de marcadores +1/+1 nele', () => {
  const S = 'Selfless Squire'; const l = cena({ campo: terrenos(4, 0, 'Plains'), mao: [[0, S]] }); turnoDele(l); ok(temOp(l, 'conjurar', S), 'lampejo: sai no turno dele');
  const e = cena({ campo: [...terrenos(4, 0, 'Plains'), [0, 'Mountain']], mao: [[0, S], [0, 'Shock'], A] }); joga(e, S); igual(pt(e, objN(e, 0, S)), [1, 1]); joga(e, 'Shock', alvoJ(0)); igual(vida(e, 0), 40, 'dano em mim prevenido'); igual(mais1(objN(e, 0, S)), 2, 'dois marcadores'); igual(pt(e, objN(e, 0, S)), [3, 3]);
});
prova("Thalia's Lieutenant", 'entra: um marcador +1/+1 em cada outro Humano seu; outro Humano seu entra: um marcador +1/+1 nele', () => {
  const T = "Thalia's Lieutenant"; const e = cena({ campo: [[0, AM], [0, 'Grizzly Bears'], [1, AM], ...terrenos(2, 0, 'Plains'), ...terrenos(3, 0, 'Island'), ...terrenos(2, 0, 'Forest')], mao: [[0, T], [0, CS], [0, SEER]] }); joga(e, T);
  igual([mais1(objN(e, 0, AM)), mais1(bears(e)), mais1(objN(e, 1, AM)), mais1(objN(e, 0, T))], [1, 0, 0, 0], 'só nos meus outros Humanos'); igual(pt(e, objN(e, 0, T)), [1, 1]); joga(e, CS); igual(mais1(objN(e, 0, T)), 0, 'não-Humano entrando: nada');
  const h = cena({ campo: [[0, T], [0, 'Forest'], [0, 'Plains'], [0, 'Wastes']], mao: [[0, SEER], A] }); joga(h, SEER); igual(mais1(objN(h, 0, T)), 1, 'Humano entrando: marcador no Tenente');
});
prova('Théoden, King of Rohan', 'ele ou outro Humano seu entra: a criatura alvo ganha golpe duplo até o fim do turno', () => {
  const T = 'Théoden, King of Rohan'; const e = cena({ campo: [[0, T, { virada: true }], [0, 'Hill Giant'], ...terrenos(4, 0, 'Island')], mao: [[0, AM]] }); igual(pt(e, objN(e, 0, T)), [2, 3]);
  joga(e, AM, (p: any) => p.tipo === 'alvo' && p.ops.some((o: any) => e.objs[o.o]?.n === 'Hill Giant' && e.objs[o.o].zona === 'campo') ? alvoN(e, 'Hill Giant', 0)(p) : -1); ok(M.temKw(e, objN(e, 0, 'Hill Giant'), 'golpeDuplo'), 'golpe duplo'); ataca(e, ['Hill Giant']); igual(vida(e, 1), 34, '3 + 3');
});
prova('Weathered Wayfarer', '{W},{T}: procura um card de terreno e põe na mão; só se um oponente controla mais terrenos que você', () => {
  const e = cena({ campo: [[0, WW], [0, 'Plains'], [1, 'Forest'], [1, 'Forest']], mao: [A] }); noGrim(e, 'Castle Ardenvale'); noGrim(e, 'Grizzly Bears'); M.avancar(e); ativa(e, WW); let viu = false;
  resolveTudo(e, (p: any) => { const k = pega(e, 'Castle Ardenvale')(p); if (k >= 0) { viu = true; ok(!p.ops.some((o: any) => e.objs[o.id]?.n === 'Grizzly Bears'), 'só terreno'); } return k; }); ok(viu && naZona(e, 0, 'mao').includes('Castle Ardenvale'), 'terreno (qualquer, não só básico) na mão'); igual(pt(e, objN(e, 0, WW)), [1, 1]);
  const s = cena({ campo: [[0, WW], [0, 'Plains'], [1, 'Forest']], mao: [A] }); ok(!temAtivar(s, WW), 'terrenos iguais: não ativa');
});
prova('Zealous Conscripts', 'ímpeto; entra: ganha o controle da permanente alvo até o fim do turno, desvira e ela ganha ímpeto', () => {
  const Z = 'Zealous Conscripts'; const e = cena({ campo: [...terrenos(5, 0, 'Mountain'), [1, 'Hill Giant', { virada: true }]], mao: [[0, Z]] }); joga(e, Z, alvoN(e, 'Hill Giant', 1)); const g = objN(e, 0, 'Hill Giant'); ok(g, 'o Gigante é meu'); ok(!g.virada, 'desvirado'); igual(pt(e, objN(e, 0, Z)), [3, 3]);
  ataca(e, [Z, 'Hill Giant']); igual(vida(e, 1), 34, 'os dois atacam já (ímpeto)'); andaAte(e, 'manutencao'); ok(objN(e, 1, 'Hill Giant'), 'no fim do turno volta para o dono');
});
prova('Éomer, King of Rohan', 'golpe duplo; entra com um marcador +1/+1 para cada outro Humano seu; entra: o jogador alvo vira o monarca e Éomer causa dano igual ao poder dele a qualquer alvo', () => {
  const E = 'Éomer, King of Rohan'; const e = cena({ campo: [[0, AM], [0, SEER], [0, 'Grizzly Bears'], [1, AM], ...terrenos(3, 0, 'Mountain'), ...terrenos(2, 0, 'Plains')], mao: [[0, E]] }); let k = 0;
  joga(e, E, (p: any) => p.tipo === 'alvo' ? alvoJ(k++ === 0 ? 0 : 1)(p) : -1); igual(mais1(objN(e, 0, E)), 2, 'dois outros Humanos meus'); igual(pt(e, objN(e, 0, E)), [4, 4]); ok(M.temKw(e, objN(e, 0, E), 'golpeDuplo'), 'golpe duplo');
  igual(vida(e, 1), 36, 'dano igual ao poder (4)'); const m0 = mao(e); passoFinal(e); igual(mao(e) - m0, 1, 'eu sou o monarca: compro 1');
});
prova('Éowyn, Fearless Knight', 'ímpeto; entra: exila a criatura alvo de um oponente com poder maior que o dela; suas lendárias ganham proteção contra as cores dela até o fim do turno (a proteção não foi provada)', () => {
  const E = 'Éowyn, Fearless Knight'; const e = cena({ campo: [[0, 'Mountain'], [0, 'Plains'], ...terrenos(2, 0, 'Wastes'), [1, CD], [1, 'Grizzly Bears'], [0, CD]], mao: [[0, E]] });
  joga(e, E, (p: any) => { if (p.tipo === 'alvo') igual(p.ops.filter((o: any) => o.o !== undefined).map((o: any) => [e.objs[o.o].n, e.objs[o.o].ctrl]), [[CD, 1]], 'só criatura do oponente com poder maior'); return alvoN(e, CD, 1)(p); });
  igual(naZona(e, 1, 'exilio'), [CD], 'exilada'); igual(pt(e, objN(e, 0, E)), [3, 4]); ataca(e, [E]); igual(vida(e, 1), 37, 'ímpeto');
});

// ---------- encantamentos e mágicas ----------
prova('Flowering of the White Tree', 'suas criaturas lendárias ganham +2/+1 e têm resguardo {1}; as não-lendárias ganham +1/+1', () => {
  const F = 'Flowering of the White Tree'; const e = cena({ campo: [[0, F], [0, NABAN], [0, 'Grizzly Bears'], [1, 'Grizzly Bears'], [1, NABAN]] }); M.avancar(e);
  igual([pt(e, objN(e, 0, NABAN)), pt(e, bears(e)), pt(e, bears(e, 1)), pt(e, objN(e, 1, NABAN))], [[4, 2], [3, 3], [2, 2], [2, 1]], 'lendária +2/+1, comum +1/+1, as dele nada');
  const w = cena({ campo: [[0, F], [0, NABAN]] }); oponenteMira(w, 'Shock', 'Mountain', 1, ou(alvoN(w, NABAN, 0), paga)); ok(objN(w, 0, NABAN), 'resguardo: sem {1} o Shock é anulado');
  const p = cena({ campo: [[0, F], [0, NABAN]] }); oponenteMira(p, 'Shock', 'Mountain', 2, ou(alvoN(p, NABAN, 0), paga)); ok(!objN(p, 0, NABAN), 'pagou {1}: resolve (resistência 2)');
});
prova('Unbreakable Formation', 'suas criaturas ganham indestrutível até o fim do turno; adendo (conjurada na sua fase principal): um marcador +1/+1 em cada uma e vigilância', () => {
  const U = 'Unbreakable Formation'; const e = cena({ campo: [...terrenos(3, 0, 'Plains'), ...terrenos(3, 0, 'Swamp'), [0, 'Grizzly Bears'], [0, 'Hill Giant'], [1, 'Grizzly Bears']], mao: [[0, U], [0, 'Murder']] }); joga(e, U);
  igual([mais1(bears(e)), mais1(objN(e, 0, 'Hill Giant')), mais1(bears(e, 1))], [1, 1, 0], 'adendo: marcador nas minhas'); ok(M.temKw(e, bears(e), 'vigilancia'), 'vigilância'); joga(e, 'Murder', alvoN(e, 'Grizzly Bears', 0)); ok(bears(e), 'indestrutível: Murder não mata');
});
prova('Forth Eorlingas!', 'cria X Cavaleiros Humanos 2/2 vermelhos com atropelar e ímpeto; criaturas suas causam dano de combate a jogador neste turno: você vira o monarca', () => {
  const F = 'Forth Eorlingas!'; const e = cena({ campo: [[0, 'Mountain'], [0, 'Plains'], ...terrenos(2, 0, 'Wastes')], mao: [[0, F]] }); joga(e, F, xIgual(2)); const f = fichas(e); igual(f.length, 2, 'X = 2: duas fichas'); ehCavaleiro(e, f[0]);
  ate(e, 'atacar'); atacaCom(e, f[0]); atacaCom(e, f[1]); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 36); const m0 = mao(e); passoFinal(e); igual(mao(e) - m0, 1, 'causaram dano: sou monarca, compro 1');
  const n = cena({ campo: [[0, 'Mountain'], [0, 'Plains'], ...terrenos(2, 0, 'Wastes')], mao: [[0, F]] }); joga(n, F, xIgual(2)); semAtacar(n); const n0 = mao(n); passoFinal(n); igual(mao(n) - n0, 0, 'sem dano: não vira monarca');
});
prova('Increasing Devotion', 'cria cinco Humanos 1/1 brancos; conjurada do cemitério: dez; recapitular {7}{W}{W}', () => {
  const I = 'Increasing Devotion'; const e = cena({ campo: terrenos(5, 0, 'Plains'), mao: [[0, I], A] }); joga(e, I); const f = fichas(e); igual(f.length, 5, 'cinco fichas'); igual(pt(e, f[0]), [1, 1]); igual(M.coresEntre(e, [f[0]]), ['W']); ok(sub(e, f[0]).includes('Human'), 'Humano');
  const r = cena({ campo: terrenos(9, 0, 'Plains'), mao: [A] }); noCemit(r, I); M.avancar(r); ok(temOp(r, 'conjurar', I), 'recapitular oferecido'); joga(r, I); igual(fichas(r).length, 10, 'do cemitério: dez'); igual(naZona(r, 0, 'exilio'), [I], 'depois é exilada');
  const s = cena({ campo: terrenos(8, 0, 'Plains'), mao: [A] }); noCemit(s, I); M.avancar(s); ok(!temOp(s, 'conjurar', I), 'com 8 terrenos não');
});
prova('Lost to Legend', 'põe a permanente histórica não-terreno alvo no grimório do dono, na quarta posição a partir do topo', () => {
  const L = 'Lost to Legend'; const e = cena({ campo: [...terrenos(2, 0, 'Plains'), [1, 'Sol Ring'], [1, 'Hill Giant'], [1, NABAN], [1, 'Forest']], mao: [[0, L], A] }); const marca = noGrim(e, 'Shock', 1); const g0 = e.jogs[1].zonas.grimorio; const topoNoFim = g0[g0.length - 1] === marca.id; const alvo = objN(e, 1, 'Sol Ring');
  joga(e, L, (p: any) => { if (p.tipo === 'alvo') igual(p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n).sort(), [NABAN, 'Sol Ring'], 'só histórica (artefato, lendária) não-terreno'); return alvoN(e, 'Sol Ring', 1)(p); });
  igual(alvo.zona, 'grimorio', 'foi para o grimório'); const g = e.jogs[1].zonas.grimorio; igual(topoNoFim ? g.length - 1 - g.indexOf(alvo.id) : g.indexOf(alvo.id), 3, 'quarta a partir do topo');
});
