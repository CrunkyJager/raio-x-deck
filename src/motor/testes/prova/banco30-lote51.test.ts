// src/motor/testes/prova/banco30-lote51.test.ts — T69 lote 51: banco de 30 por frequência (artefatos da Breya/Urza: Arcane Sanctum, Raffine's Tower,
// Urza's Saga, Uthros, Bronze Guardian, Chief of the Foundry, Cyberdrive Awakener, Cybermen Squadron, Digsite Engineer, Gold/Leaden/Silver Myr,
// Liberator, Losheel, Master of Etherium, Noxious Gearhulk, One Borg Evolved, Sharding Sphinx, Steel Overseer, Urza Prince of Kroog, Mirrodin
// Besieged, Tempered Steel, Dovin's Veto, Emergency Regeneration, Void Rend, March of Progress, One with the Machine, Vindicate; começo do Bello:
// Bello, Chimil, Esika's Chariot, Gilded Lotus, Hedron Archive, Rolling Hamsphere, Talisman of Impulse, Thran Dynamo, Copperline Gorge, Sheltered
// Thicket, Temple of Abandon, Thornspire Verge).
// O esperado vem do texto Oracle (cards-db.js; resistência conferida no Scryfall), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1. Apoio: Gold Myr (criatura artefato 1/1), Ornithopter (0/2), Sol Ring.
import { appendFileSync } from 'node:fs';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG51;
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
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => { const t0 = e.turno.n; ate(e, 'atacar'); igual(e.turno.n, t0, 'o ataque é no mesmo turno'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(loga(f))); };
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


const GM = 'Gold Myr', OR = 'Ornithopter', SR = 'Sol Ring', HG = 'Hill Giant', GB = 'Grizzly Bears';
const terras = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && M.temTipo(e, o, 'Land'));
const sub = (e: any, o: any) => M.dadoDe(e, o).sub || [];
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const comBloqueio = (e: any, quem: string[]) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1); };
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const entraVirado = (campo: any[], n: string, mais: any[] = [], f = (_p: any) => -1) => { const e = cena({ campo, mao: [[0, n], ...mais, A] }); e.turno.feito = false; jogaTerreno(e, n, f); const o = objN(e, 0, n); ok(o, n + ' entrou'); return [!!o.virada, e] as [boolean, any]; };
const ciclar = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'mao'); resolveTudo(e); };
/** terreno que entra virado e dá as cores cs */
const viradoCom = (n: string, cs: string[], f = (_p: any) => -1) => { const [v, e] = entraVirado([], n, [], f); igual(v, true, 'entra virado'); const o = objN(e, 0, n); o.virada = false; ok(tem(pacotes(e, o), ...cs), cs.join('/') + ': ' + JSON.stringify(pacotes(e, o))); return e; };
const escolhe = (e: any, ...ns: string[]) => (p: any) => { if (['acao', 'alvo', 'talvez', 'modo', 'bloquear', 'atacar'].includes(p.tipo)) return -1; const k = p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && ns.includes(e.objs[i]?.n))); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const soC = (ps: any[], q: number) => ps.length === 1 && ps[0].C === q && ['W', 'U', 'B', 'R', 'G'].every(c => !ps[0][c]);
const ehArtCriatura = (e: any, o: any) => M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature');

// ---------- terrenos ----------
prova('Arcane Sanctum', 'entra virado; {T}: {W}, {U} ou {B}', () => { viradoCom('Arcane Sanctum', ['W', 'U', 'B']); });
prova("Raffine's Tower", 'Planície Ilha Pântano; entra virado; {W}, {U} ou {B}; ciclagem {3}', () => {
  const R = "Raffine's Tower"; const e = viradoCom(R, ['W', 'U', 'B']); ok(['Plains', 'Island', 'Swamp'].every(t => sub(e, objN(e, 0, R)).includes(t)), 'os três tipos');
  const c = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, R]] }); ciclar(c, R); ok(naZona(c, 0, 'cemiterio').includes(R), 'ciclou'); igual(mao(c), 1, 'comprou 1');
  const s = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, R], A] }); M.avancar(s); ok(!temOp(s, 'ativar', R), 'com {2} não cicla');
});
prova('Sheltered Thicket', 'Montanha Floresta; entra virado; {R} ou {G}; ciclagem {2}', () => {
  const R = 'Sheltered Thicket'; const e = viradoCom(R, ['R', 'G']); ok(['Mountain', 'Forest'].every(t => sub(e, objN(e, 0, R)).includes(t)), 'os dois tipos');
  const c = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, R]] }); ciclar(c, R); ok(naZona(c, 0, 'cemiterio').includes(R), 'ciclou'); igual(mao(c), 1, 'comprou 1');
});
prova('Temple of Abandon', 'entra virado; ao entrar, vidência 1; {T}: {R} ou {G}', () => { const perg: string[] = []; viradoCom('Temple of Abandon', ['R', 'G'], (p: any) => { perg.push(p.tipo); return -1; }); ok(perg.some(t => t !== 'acao'), 'a vidência perguntou: ' + perg); });
prova('Copperline Gorge', 'entra virado a menos que você controle dois ou menos outros terrenos; {T}: {R} ou {G}', () => {
  const C = 'Copperline Gorge'; const [v, e] = entraVirado(terrenos(2, 0, 'Wastes'), C); igual(v, false, 'dois outros: desvirado'); ok(tem(pacotes(e, objN(e, 0, C)), 'R', 'G'), 'R e G'); igual(entraVirado([], C)[0], false, 'nenhum outro: desvirado');
  igual(entraVirado(terrenos(3, 0, 'Wastes'), C)[0], true, 'três outros: virado');
});
prova('Thornspire Verge', '{T}: {R}; {T}: {G}, só se você controla uma Montanha ou uma Floresta', () => {
  const V = 'Thornspire Verge'; const G1 = 'Llanowar Elves'; const s = cena({ campo: [[0, V]], mao: [[0, G1], [0, 'Shock'], A] }); M.avancar(s); ok(!podeConjurar(s, G1), 'sozinho não dá {G}'); ok(podeConjurar(s, 'Shock'), 'dá {R}');
  const m = cena({ campo: [[0, V], [0, 'Mountain', { virada: true }]], mao: [[0, G1], A] }); ok(podeConjurar(m, G1), 'com Montanha dá {G}');
  const t = cena({ campo: [[0, V], [0, 'Sheltered Thicket', { virada: true }]], mao: [[0, G1], A] }); ok(podeConjurar(t, G1), 'Sheltered Thicket é Floresta');
  const i = cena({ campo: [[0, V], [0, 'Island', { virada: true }]], mao: [[0, G1], A] }); ok(!podeConjurar(i, G1), 'com Ilha não');
});
prova('Uthros, Titanic Godcore', 'entra virado; {T}: {U}; com 12+ marcadores de carga, {U},{T}: {U} para cada artefato seu (estacionar não foi provado)', () => {
  const U = 'Uthros, Titanic Godcore'; viradoCom(U, ['U']); const CS4 = 'Cloudkin Seer';
  const e = cena({ campo: [[0, U, { obj: { marc: { charge: 12 } } }], [0, 'Island'], [0, SR, { virada: true }], [0, OR], [0, GM, { virada: true }], [0, 'Mind Stone', { virada: true }]], mao: [[0, CS4], A] }); objN(e, 0, U).marc = { charge: 12 };
  ok(podeConjurar(e, CS4), '12 marcadores, 4 artefatos: a Ilha paga o {U} e saem {U}{U}{U}{U} (Cloudkin Seer custa {2}{U})');
  const n = cena({ campo: [[0, U, { obj: { marc: { charge: 11 } } }], [0, 'Island'], [0, SR, { virada: true }], [0, OR], [0, GM, { virada: true }], [0, 'Mind Stone', { virada: true }]], mao: [[0, CS4], A] }); objN(n, 0, U).marc = { charge: 11 };
  ok(!podeConjurar(n, CS4), 'com 11 marcadores são só {U}{U} (Ilha + Uthros)');
});
prova("Urza's Saga", 'I: ganha "{T}: {C}"; II: ganha "{2},{T}: cria um Construto 0/0 com +1/+1 para cada artefato seu"; III: procura um artefato de custo {0} ou {1} e põe no campo; sacrifica depois do III', () => {
  const U = "Urza's Saga"; const e = cena({ campo: [...terrenos(2, 0, 'Wastes'), [0, SR, { virada: true }]], mao: [[0, U], A, A] }); e.turno.feito = false; jogaTerreno(e, U); const s = objN(e, 0, U); igual((s.marc as any).lore, 1, 'entra com um marcador de história'); ok(!s.virada, 'desvirado');
  ok(tem(pacotes(e, s), 'C'), 'capítulo I: dá {C}'); meuProximo(e, 'principal1'); segue(e); resolveTudo(e); igual((s.marc as any).lore, 2, 'capítulo II depois da compra'); ativa(e, U); resolveTudo(e); const f = fichas(e); igual(f.length, 1, 'um Construto');
  ok(ehArtCriatura(e, f[0]) && sub(e, f[0]).includes('Construct'), 'Construto artefato'); igual(pt(e, f[0]), [2, 2], 'dois artefatos meus (Sol Ring e ele)');
  noGrim(e, SR); noGrim(e, 'Mind Stone'); noGrim(e, 'Wastes'); /* a Wastes do topo é a compra do turno */ let buscou = false; meuProximo(e, 'principal1', (p: any) => { if (p.tipo !== 'buscar') return -1; buscou = true; ok(!p.ops.some((o: any) => o.id !== undefined && e.objs[o.id]?.n === 'Mind Stone'), 'custo {2} não serve'); return pega(e, SR)(p); }); segue(e); resolveTudo(e, loga((p: any) => { if (p.tipo !== 'buscar') return -1; buscou = true; ok(!p.ops.some((o: any) => o.id !== undefined && e.objs[o.id]?.n === 'Mind Stone'), 'custo {2} não serve'); return pega(e, SR)(p); })); ok(buscou, 'a busca foi oferecida');
  igual(quantos(e, 0, SR), 2, 'capítulo III: outro Sol Ring ({1}) no campo'); ok(naZona(e, 0, 'cemiterio').includes(U), 'sacrificada depois do III');
});

// ---------- pedras de mana ----------
for (const [n, c] of [['Gold Myr', 'W'], ['Leaden Myr', 'B'], ['Silver Myr', 'U']] as const)
  prova(n, '{T}: {' + c + '}; criatura artefato 1/1', () => { const e = cena({ campo: [[0, n]] }); const o = objN(e, 0, n); ok(tem(pacotes(e, o), c), c); igual(pacotes(e, o).length, 1, 'só uma cor'); igual(pt(e, o), [1, 1]); ok(ehArtCriatura(e, o), 'criatura artefato'); });
prova('Gilded Lotus', '{T}: três manas de uma mesma cor qualquer', () => {
  const e = cena({ campo: [[0, 'Gilded Lotus']] }); const ps = pacotes(e, objN(e, 0, 'Gilded Lotus')); ok(['W', 'U', 'B', 'R', 'G'].every(c => ps.some((p: any) => p[c] === 3)), 'três de cada cor: ' + JSON.stringify(ps));
  ok(podeConjurar(cena({ campo: [[0, 'Gilded Lotus']], mao: [[0, 'Vampire Nighthawk'], A] }), 'Vampire Nighthawk'), 'paga {1}{B}{B} sozinha');
});
prova('Thran Dynamo', '{T}: {C}{C}{C}', () => { const e = cena({ campo: [[0, 'Thran Dynamo']] }); const ps = pacotes(e, objN(e, 0, 'Thran Dynamo')); ok(soC(ps, 3), JSON.stringify(ps)); });
prova('Hedron Archive', '{T}: {C}{C}; {2},{T}, sacrifique: compra duas', () => {
  const H = 'Hedron Archive'; const e = cena({ campo: [[0, H], ...terrenos(2, 0, 'Wastes')], mao: [A] }); ok(soC(pacotes(e, objN(e, 0, H)), 2), 'CC'); M.avancar(e); const m0 = mao(e); ativa(e, H); resolveTudo(e); igual(mao(e) - m0, 2, 'comprou duas'); ok(naZona(e, 0, 'cemiterio').includes(H), 'sacrificado');
});
prova('Talisman of Impulse', '{T}: {C}; {T}: {R} ou {G} com 1 de dano em você', () => {
  const T = 'Talisman of Impulse'; const e = cena({ campo: [[0, T]] }); const ps = pacotes(e, objN(e, 0, T)); ok(['C', 'R', 'G'].every(c => ps.some((p: any) => p[c] === 1)), 'C, R, G: ' + JSON.stringify(ps));
  const r = cena({ campo: [[0, T]], mao: [[0, 'Lightning Bolt']] }); joga(r, 'Lightning Bolt', alvoJ(1)); igual([vida(r, 0), vida(r, 1)], [39, 37], '{R} dói 1');
});

// ---------- criaturas artefato e senhores ----------
prova('Chief of the Foundry', 'outras criaturas artefato suas ganham +1/+1', () => {
  const C = 'Chief of the Foundry'; const e = cena({ campo: [[0, C], [0, OR], [0, GB], [0, SR], [1, OR]], mao: [A] }); M.avancar(e); igual([pt(e, objN(e, 0, C)), pt(e, objN(e, 0, OR)), pt(e, bears(e)), pt(e, objN(e, 1, OR))], [[2, 3], [1, 3], [2, 2], [0, 2]]);
});
prova('Tempered Steel', 'criaturas artefato suas ganham +2/+2', () => {
  const e = cena({ campo: [[0, 'Tempered Steel'], [0, OR], [0, GB], [1, OR]], mao: [A] }); M.avancar(e); igual([pt(e, objN(e, 0, OR)), pt(e, bears(e)), pt(e, objN(e, 1, OR))], [[2, 4], [2, 2], [0, 2]]);
});
prova('Master of Etherium', 'poder e resistência iguais ao número de artefatos seus; outras criaturas artefato suas ganham +1/+1', () => {
  const X = 'Master of Etherium'; const e = cena({ campo: [[0, X], [0, OR], [0, SR], [0, GB], [1, SR], [1, OR]], mao: [A] }); M.avancar(e); igual([pt(e, objN(e, 0, X)), pt(e, objN(e, 0, OR)), pt(e, bears(e)), pt(e, objN(e, 1, OR))], [[3, 3], [1, 3], [2, 2], [0, 2]], 'três artefatos meus');
});
prova('Bronze Guardian', 'golpe duplo; resguardo {2}; outros artefatos seus têm resguardo {2}; poder igual ao número de artefatos seus', () => {
  const B = 'Bronze Guardian'; const e = cena({ campo: [[0, B], [0, SR], [0, OR], [1, SR]], mao: [A] }); M.avancar(e); igual(pt(e, objN(e, 0, B)), [3, 5], 'três artefatos'); ok(kw(e, objN(e, 0, B), 'golpeDuplo'), 'golpe duplo');
  igual([kw(e, objN(e, 0, B), 'resguardo'), kw(e, objN(e, 0, SR), 'resguardo'), kw(e, objN(e, 1, SR), 'resguardo')], [true, true, false], 'resguardo nele e nos meus artefatos');
  const w = cena({ campo: [[0, B], [0, SR]] }); oponenteMira(w, 'Naturalize', 'Forest', 2, ou(alvoN(w, SR, 0), paga)); ok(objN(w, 0, SR), 'Naturalize no meu Sol Ring sem {2}: anulada'); ok(naZona(w, 1, 'cemiterio').includes('Naturalize'));
  const p = cena({ campo: [[0, B], [0, SR]] }); oponenteMira(p, 'Naturalize', 'Forest', 4, ou(alvoN(p, SR, 0), paga)); ok(!objN(p, 0, SR), 'pagando {2}: destrói');
  const a = cena({ campo: [[0, B], [0, SR]] }); ataca(a, [B]); igual(vida(a, 1), 36, 'dois artefatos, golpe duplo: 2 + 2');
});
prova('Cyberdrive Awakener', 'voar; outras criaturas artefato suas têm voar; entra: cada artefato não-criatura seu vira criatura artefato 4/4 até o fim do turno', () => {
  const C = 'Cyberdrive Awakener'; const e = cena({ campo: [...terrenos(6, 0, 'Island'), [0, SR, { virada: true }], [0, GM, { virada: true }], [0, GB], [1, SR], [1, GM]], mao: [[0, C], A] }); joga(e, C); const o = objN(e, 0, C); igual(pt(e, o), [4, 4]);
  igual([kw(e, o, 'voar'), kw(e, objN(e, 0, GM), 'voar'), kw(e, bears(e), 'voar'), kw(e, objN(e, 1, GM), 'voar')], [true, true, false, false], 'voar nele e nas minhas criaturas artefato');
  ok(M.temTipo(e, objN(e, 0, SR), 'Creature'), 'Sol Ring virou criatura'); igual(pt(e, objN(e, 0, SR)), [4, 4]); ok(kw(e, objN(e, 0, SR), 'voar'), 'e voa'); igual(pt(e, objN(e, 0, GM)), [1, 1], 'quem já era criatura não muda'); ok(!M.temTipo(e, objN(e, 1, SR), 'Creature'), 'o do oponente não');
  andaAte(e, 'manutencao'); ok(!M.temTipo(e, objN(e, 0, SR), 'Creature'), 'no turno seguinte volta a não ser criatura');
});
prova('Cybermen Squadron', 'criaturas artefato não-lendárias suas têm miríade (ataca: cópia virada e atacando cada outro oponente, exilada no fim do combate)', () => {
  const C = 'Cybermen Squadron'; const e = cena({ jogs: 3, campo: [[0, C, { virada: true }], [0, GM], [0, GB]] }); igual(pt(e, objN(e, 0, C)), [5, 5]); igual([kw(e, objN(e, 0, C), 'miriade'), kw(e, objN(e, 0, GM), 'miriade'), kw(e, bears(e), 'miriade')], [true, true, false]);
  ataca(e, [GM], sim); igual([vida(e, 1), vida(e, 2)], [39, 39], 'o Myr bate em um e a cópia no outro'); igual(fichas(e).length, 0, 'a cópia é exilada no fim do combate');
});
prova('Digsite Engineer', 'você conjura mágica de artefato: pode pagar {2}; se pagar, cria um Construto 0/0 incolor com +1/+1 para cada artefato seu', () => {
  const D = 'Digsite Engineer'; const e = cena({ campo: [[0, D], ...terrenos(5, 0, 'Forest')], mao: [[0, SR], [0, GB], A] }); igual(pt(e, objN(e, 0, D)), [3, 3]); joga(e, SR, ou(sim, paga)); const f = fichas(e); igual(f.length, 1, 'pagou {2}: um Construto');
  ok(ehArtCriatura(e, f[0]) && sub(e, f[0]).includes('Construct'), 'Construto artefato'); igual(M.coresEntre(e, [f[0]]), []); igual(pt(e, f[0]), [2, 2], 'dois artefatos'); joga(e, GB, ou(sim, paga)); igual(fichas(e).length, 1, 'mágica não-artefato: nada');
  const s = cena({ campo: [[0, D], [0, 'Wastes']], mao: [[0, SR], A] }); joga(s, SR, ou(sim, paga)); igual(fichas(s).length, 0, 'sem os {2}: nada');
});
prova("Liberator, Urza's Battlethopter", 'lampejo; voar; mágicas incolores e de artefato suas saem como se tivessem lampejo; você conjura mágica com mana gasta maior que o poder dele: um marcador +1/+1', () => {
  const L = "Liberator, Urza's Battlethopter"; const e = cena({ campo: [[0, L], ...terrenos(6, 0, 'Forest')], mao: [[0, GB], [0, GB], [0, SR], A] }); const o = objN(e, 0, L); igual(pt(e, o), [1, 2]); ok(kw(e, o, 'voar'), 'voar');
  joga(e, SR); igual(mais1(o), 0, '1 de mana não é maior que 1'); joga(e, GB); igual(mais1(o), 1, '2 > 1: marcador'); joga(e, GB); igual(mais1(o), 1, '2 não é maior que 2');
  const t = cena({ campo: [[0, L], ...terrenos(3, 0, 'Forest')], mao: [[0, SR], [0, GB], [0, 'Giant Growth']] }); turnoDele(t); ok(temOp(t, 'conjurar', SR), 'artefato sai no turno dele'); ok(!temOp(t, 'conjurar', GB), 'criatura verde não');
  const s = cena({ campo: terrenos(3, 0, 'Forest'), mao: [[0, L], [0, SR], [0, 'Giant Growth']] }); turnoDele(s); ok(temOp(s, 'conjurar', L), 'lampejo'); ok(!temOp(s, 'conjurar', SR), 'sem ele o Sol Ring não sai no turno do oponente');
});
prova('Losheel, Clockwork Scholar', 'previne o dano de combate às suas criaturas artefato atacantes; uma ou mais criaturas artefato suas entram: compra 1, uma vez por turno', () => {
  const L = 'Losheel, Clockwork Scholar'; const e = cena({ campo: [[0, L], ...terrenos(3, 0, 'Forest')], mao: [[0, OR], [0, OR], [0, GB], [0, SR]] }); igual(pt(e, objN(e, 0, L)), [2, 4]); let m0 = mao(e); joga(e, GB); joga(e, SR); igual(mao(e) - m0, -2, 'criatura comum e artefato comum: nada');
  m0 = mao(e); joga(e, OR); igual(mao(e) - m0, 0, 'criatura artefato entrou: −1 +1'); joga(e, OR); igual(mao(e) - m0, -1, 'a segunda no turno não compra');
  const b = cena({ campo: [[0, L, { virada: true }], [0, GM], [1, HG]] }); comBloqueio(b, [GM]); ok(objN(b, 0, GM), 'Myr atacante bloqueado pelo Gigante: dano prevenido'); igual(objN(b, 0, GM).dano, 0); igual(objN(b, 1, HG).dano, 1);
  const c = cena({ campo: [[0, L, { virada: true }], [0, GB], [1, HG]] }); comBloqueio(c, [GB]); ok(!bears(c), 'atacante que não é artefato morre');
});
prova('Noxious Gearhulk', 'ameaçar; entra: você pode destruir outra criatura alvo; se destruir, ganha vida igual à resistência dela', () => {
  const N = 'Noxious Gearhulk'; const e = cena({ campo: [...terrenos(6, 0, 'Swamp'), [1, HG]], mao: [[0, N], A] }); joga(e, N, ou(sim, alvoN(e, HG, 1))); ok(naZona(e, 1, 'cemiterio').includes(HG), 'destruída'); igual(vida(e, 0), 43, 'resistência 3');
  const o = objN(e, 0, N); igual(pt(e, o), [5, 4]); ok(kw(e, o, 'ameaca'), 'ameaçar');
  const s = cena({ campo: terrenos(6, 0, 'Swamp'), mao: [[0, N], A] }); joga(s, N, ou(sim, umAlvo)); ok(objN(s, 0, N), 'sozinha não se destrói'); igual(vida(s, 0), 40);
});
prova('One, Borg Evolved', 'suas criaturas artefato têm voar, golpe duplo, vigilância, ameaçar, vínculo com a vida e resguardo {2}', () => {
  const X = 'One, Borg Evolved'; const e = cena({ campo: [[0, X], [0, GM], [0, GB], [1, GM]], mao: [A] }); M.avancar(e); igual(pt(e, objN(e, 0, X)), [3, 3]); const ks = ['voar', 'golpeDuplo', 'vigilancia', 'ameaca', 'vinculoVida', 'resguardo'];
  for (const k of ks) igual([kw(e, objN(e, 0, X), k), kw(e, objN(e, 0, GM), k), kw(e, bears(e), k), kw(e, objN(e, 1, GM), k)], [true, true, false, false], k);
  const a = cena({ campo: [[0, X, { virada: true }], [0, GM]] }); ataca(a, [GM]); igual([vida(a, 0), vida(a, 1)], [42, 38], 'golpe duplo e vínculo no Myr'); ok(!objN(a, 0, GM).virada, 'vigilância');
});
prova('Sharding Sphinx', 'voar; criatura artefato sua causa dano de combate a jogador: você pode criar um Tóptero 1/1 azul artefato com voar', () => {
  const X = 'Sharding Sphinx'; const e = cena({ campo: [[0, X], [0, GM], [0, GB]] }); const o = objN(e, 0, X); igual(pt(e, o), [4, 4]); ok(kw(e, o, 'voar'), 'voar'); ataca(e, [X, GM, GB], sim); const f = fichas(e); igual(f.length, 2, 'duas criaturas artefato causaram dano (o Urso não conta)');
  igual(pt(e, f[0]), [1, 1]); igual(M.coresEntre(e, [f[0]]), ['U']); ok(ehArtCriatura(e, f[0]) && sub(e, f[0]).includes('Thopter') && kw(e, f[0], 'voar'), 'Tóptero artefato com voar');
});
prova('Steel Overseer', '{T}: um marcador +1/+1 em cada criatura artefato que você controla', () => {
  const X = 'Steel Overseer'; const e = cena({ campo: [[0, X], [0, GM], [0, GB], [0, SR], [1, GM]], mao: [A] }); igual(pt(e, objN(e, 0, X)), [1, 1]); M.avancar(e); ativa(e, X); resolveTudo(e);
  igual([mais1(objN(e, 0, X)), mais1(objN(e, 0, GM)), mais1(bears(e)), mais1(objN(e, 0, SR)), mais1(objN(e, 1, GM))], [1, 1, 0, 0, 0], 'só minhas criaturas artefato, ele inclusive'); ok(objN(e, 0, X).virada, 'virou');
});
prova('Urza, Prince of Kroog', 'suas criaturas artefato ganham +2/+2; {6}: cria uma cópia do artefato alvo seu, que é também criatura Soldado 1/1', () => {
  const U = 'Urza, Prince of Kroog'; const e = cena({ campo: [[0, U], [0, GM, { virada: true }], [0, GB], [0, SR, { virada: true }], [1, GM], [1, SR], ...terrenos(6, 0, 'Wastes')], mao: [A] }); M.avancar(e);
  igual([pt(e, objN(e, 0, U)), pt(e, objN(e, 0, GM)), pt(e, bears(e)), pt(e, objN(e, 1, GM))], [[2, 3], [3, 3], [2, 2], [1, 1]]); ativa(e, U);
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => o.o !== undefined && (e.objs[o.o].ctrl === 1 || e.objs[o.o].n === GB)), 'só artefato meu'); return alvoN(e, SR, 0)(p); });
  const f = fichas(e); igual(f.length, 1, 'uma cópia'); igual(f[0].n, SR); ok(ehArtCriatura(e, f[0]) && sub(e, f[0]).includes('Soldier'), 'artefato e criatura Soldado'); igual(pt(e, f[0]), [3, 3], '1/1 + 2/+2 do Urza');
});

// ---------- encantamentos e mágicas ----------
prova('Mirrodin Besieged', 'ao entrar escolha Mirran ou Phyrexian. Mirran: você conjura mágica de artefato: cria um Myr 1/1 incolor artefato. Phyrexian: sua etapa final: compra 1 e descarta 1; com 15+ artefatos no cemitério o oponente alvo perde', () => {
  const B = 'Mirrodin Besieged'; const modo = (re: RegExp) => (p: any) => p.tipo === 'acao' || p.tipo === 'alvo' ? -1 : nomeOp(re)(p);
  const e = cena({ campo: terrenos(5, 0, 'Island'), mao: [[0, B], [0, OR], [0, 'Divination'], A] }); joga(e, B, modo(/Mirran/)); joga(e, OR); const f = fichas(e); igual(f.length, 1, 'artefato conjurado: um Myr'); igual(pt(e, f[0]), [1, 1]); igual(M.coresEntre(e, [f[0]]), []);
  ok(ehArtCriatura(e, f[0]) && sub(e, f[0]).includes('Myr'), 'Myr artefato'); const m0 = mao(e), c0 = naZona(e, 0, 'cemiterio').length; passoFinal(e, alvoJ(1)); igual([mao(e) - m0, naZona(e, 0, 'cemiterio').length - c0], [0, 0], 'Mirran: nada na etapa final');
  const p = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, B], [0, OR], A, A] }); joga(p, B, modo(/Phyrexian/)); joga(p, OR); igual(fichas(p).length, 0, 'Phyrexian: sem Myr'); const m1 = mao(p), c1 = naZona(p, 0, 'cemiterio').length; passoFinal(p, alvoJ(1));
  igual([mao(p) - m1, naZona(p, 0, 'cemiterio').length - c1], [0, 1], 'comprou 1 e descartou 1'); ok(!p.fim, 'sem 15 artefatos ninguém perde');
  const q = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, B], A, A] }); for (let i = 0; i < 15; i++) noCemit(q, SR); joga(q, B, modo(/Phyrexian/)); passoFinal(q, alvoJ(1)); ok(q.fim || q.jogs[1].perdeu, '15 artefatos no cemitério: o oponente perde');
});
prova("Dovin's Veto", 'não pode ser anulada; anula a mágica não-criatura alvo (o "não pode ser anulada" não foi provado)', () => {
  const V = "Dovin's Veto"; const e = cena({ campo: [[0, 'Plains'], [0, 'Island']], mao: [[0, V]] }); oponenteConjura(e, 'Divination', 3); const m1 = mao(e, 1); conj(e, V); resolveTudo(e, loga(umAlvo)); ok(naZona(e, 1, 'cemiterio').includes('Divination'), 'anulada'); igual(mao(e, 1), m1, 'não comprou');
  const c = cena({ campo: [[0, 'Plains'], [0, 'Island']], mao: [[0, V]] }); oponenteConjura(c, 'Cloudkin Seer', 3); ok(!temOp(c, 'conjurar', V), 'mágica de criatura não é alvo');
});
prova('Void Rend', 'não pode ser anulada; destrói a permanente não-terreno alvo (o "não pode ser anulada" não foi provado)', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Island'], [0, 'Swamp'], [1, SR], [1, 'Forest']], mao: [[0, 'Void Rend'], A] });
  joga(e, 'Void Rend', (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => o.o !== undefined && M.temTipo(e, e.objs[o.o], 'Land')), 'terreno não é alvo'); return alvoN(e, SR, 1)(p); }); ok(naZona(e, 1, 'cemiterio').includes(SR), 'destruída');
});
prova('Vindicate', 'destrói a permanente alvo (terreno inclusive)', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Swamp'], [0, 'Wastes'], [1, SR], [1, 'Forest']], mao: [[0, 'Vindicate'], A] }); joga(e, 'Vindicate', alvoN(e, 'Forest', 1)); ok(naZona(e, 1, 'cemiterio').includes('Forest'), 'terreno destruído'); ok(objN(e, 1, SR));
});
prova('Emergency Regeneration', 'seus artefatos ganham antimagia e indestrutível até o fim do turno', () => {
  const R = 'Emergency Regeneration'; const e = cena({ campo: [[0, 'Plains'], [0, 'Plains'], ...terrenos(2, 0, 'Forest'), [0, SR, { virada: true }], [0, GM, { virada: true }], [0, GB], [1, SR]], mao: [[0, R], [0, 'Naturalize'], A] }); joga(e, R);
  for (const k of ['antimagia', 'indestrutivel']) igual([kw(e, objN(e, 0, SR), k), kw(e, objN(e, 0, GM), k), kw(e, bears(e), k), kw(e, objN(e, 1, SR), k)], [true, true, false, false], k);
  joga(e, 'Naturalize', alvoN(e, SR, 0)); ok(objN(e, 0, SR), 'indestrutível: Naturalize não destrói'); andaAte(e, 'manutencao'); ok(!kw(e, objN(e, 0, SR), 'indestrutivel'), 'acaba no fim do turno');
});
prova('March of Progress', 'cria uma cópia da criatura artefato alvo sua; sobrecarga {6}{U}: de cada uma', () => {
  const X = 'March of Progress'; const e = cena({ campo: [...terrenos(3, 0, 'Island'), [0, GM, { virada: true }], [0, OR], [0, GB], [1, GM]], mao: [[0, X], A] });
  joga(e, X, (p: any) => { if (p.tipo === 'alvo') igual(p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n + e.objs[o.o].ctrl).sort(), [GM + 0, OR + 0], 'só criatura artefato minha'); return alvoN(e, GM, 0)(p); });
  igual([quantos(e, 0, GM), quantos(e, 0, OR)], [2, 1], 'uma cópia do Myr'); igual(fichas(e).length, 1);
  const s = cena({ campo: [...terrenos(7, 0, 'Island'), [0, GM, { virada: true }], [0, OR], [0, GB], [1, GM]], mao: [[0, X], A] }); jogaCusto(s, X, false); igual([quantos(s, 0, GM), quantos(s, 0, OR), quantos(s, 0, GB), quantos(s, 1, GM)], [2, 2, 1, 1], 'sobrecarga: uma cópia de cada criatura artefato minha');
});
prova('One with the Machine', 'compra cartas iguais ao maior valor de mana entre os artefatos seus', () => {
  const X = 'One with the Machine'; const e = cena({ campo: [...terrenos(4, 0, 'Island'), [0, 'Thran Dynamo', { virada: true }], [0, SR, { virada: true }], [1, 'Gilded Lotus']], mao: [[0, X], A] }); const m0 = mao(e); joga(e, X); igual(mao(e) - m0, 3, '−1 +4 (Thran Dynamo; a Gilded Lotus do oponente não conta)');
  const s = cena({ campo: terrenos(4, 0, 'Island'), mao: [[0, X], A] }); const s0 = mao(s); joga(s, X); igual(mao(s) - s0, -1, 'sem artefato: nada');
});

// ---------- começo do deck do Bello ----------
prova('Bello, Bard of the Brambles', 'no seu turno, cada artefato não-Equipamento e encantamento não-Aura seu com VM 4+ é criatura Elemental 4/4 com indestrutível, ímpeto e "causa dano de combate a jogador: compra 1"', () => {
  const B = 'Bello, Bard of the Brambles'; const TD = 'Thran Dynamo', TS = 'Mirrodin Besieged'; const e = cena({ campo: [[0, B, { virada: true }], [0, TD], [0, SR], [0, TS], [0, "Cathars' Crusade"], [1, TD]], mao: [A] }); M.avancar(e); igual(pt(e, objN(e, 0, B)), [3, 3]);
  const d = objN(e, 0, TD), c = objN(e, 0, "Cathars' Crusade"); for (const o of [d, c]) { ok(M.temTipo(e, o, 'Creature') && sub(e, o).includes('Elemental'), o.n + ' é criatura Elemental'); igual(pt(e, o), [4, 4]); ok(kw(e, o, 'indestrutivel') && kw(e, o, 'pressa'), 'indestrutível e ímpeto'); }
  ok(M.temTipo(e, d, 'Artifact'), 'continua artefato'); igual([M.temTipo(e, objN(e, 0, SR), 'Creature'), M.temTipo(e, objN(e, 0, TS), 'Creature'), M.temTipo(e, objN(e, 1, TD), 'Creature')], [false, false, false], 'VM 1, VM 3 e o do oponente não');
  const m0 = mao(e); ataca(e, [TD]); igual(vida(e, 1), 36, 'o Dínamo bate com 4'); igual(mao(e) - m0, 1, 'e compra 1'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); ok(!M.temTipo(e, d, 'Creature'), 'no turno dele não é criatura');
});
prova('Chimil, the Inner Sun', 'suas mágicas não podem ser anuladas; sua etapa final: descobrir 5 (o "não podem ser anuladas" não foi provado)', () => {
  const C = 'Chimil, the Inner Sun'; const e = cena({ campo: [[0, C]], mao: [A] }); noGrim(e, GB); noGrim(e, 'Colossal Dreadmaw'); noGrim(e, 'Forest'); const g0 = e.jogs[0].zonas.grimorio.length; passoFinal(e, sim);
  ok(objN(e, 0, GB) || naZona(e, 0, 'mao').includes(GB), 'o Urso (VM 2) é descoberto'); ok(objN(e, 0, GB), 'conjurado de graça'); igual(e.jogs[0].zonas.grimorio.length, g0 - 1, 'a Floresta e o Dreadmaw (VM 6) voltam para o fundo'); ok(!objN(e, 0, 'Colossal Dreadmaw') && !naZona(e, 0, 'mao').includes('Colossal Dreadmaw'), 'VM 6 não serve');
});
prova("Esika's Chariot", 'entra: cria dois Gatos 2/2 verdes; ataca: cria uma cópia da ficha alvo sua; tripular 4', () => {
  const C = "Esika's Chariot"; const e = cena({ campo: terrenos(4, 0, 'Forest'), mao: [[0, C], A, A] }); joga(e, C); let f = fichas(e); igual(f.length, 2, 'dois Gatos'); igual(pt(e, f[0]), [2, 2]); igual(M.coresEntre(e, [f[0]]), ['G']); ok(sub(e, f[0]).includes('Cat'), 'Gato');
  const v = objN(e, 0, C); ok(!M.temTipo(e, v, 'Creature'), 'Veículo parado não é criatura'); meuProximo(e, 'principal1'); ativa(e, C); resolveTudo(e, escolhe(e, 'Cat Token', 'Cat')); ok(M.temTipo(e, v, 'Creature'), 'tripulado pelos dois Gatos (2 + 2)'); igual(pt(e, v), [4, 4]);
  ok(f.every((o: any) => o.virada), 'os dois Gatos viraram'); ataca(e, [C], umAlvo); f = fichas(e); igual(f.length, 3, 'atacou: cópia de uma ficha'); igual(vida(e, 1), 36);
});
prova('Rolling Hamsphere', 'ganha +1/+1 para cada Hamster seu; ataca: cria três Hamsters 1/1 vermelhos e causa X de dano a qualquer alvo, X = Hamsters seus; tripular 3', () => {
  const R = 'Rolling Hamsphere'; const e = cena({ campo: [[0, R], [0, HG]], mao: [A] }); M.avancar(e); const v = objN(e, 0, R); ativa(e, R); resolveTudo(e, escolhe(e, HG)); ok(M.temTipo(e, v, 'Creature'), 'tripulado pelo Gigante (3)'); igual(pt(e, v), [4, 4]);
  ataca(e, [R], alvoJ(1)); const f = fichas(e); igual(f.length, 3, 'três Hamsters'); igual(pt(e, f[0]), [1, 1]); igual(M.coresEntre(e, [f[0]]), ['R']); ok(sub(e, f[0]).includes('Hamster'), 'Hamster'); igual(vida(e, 1), 30, '3 do gatilho + 7 do Veículo (4 + 3 Hamsters)');
});
