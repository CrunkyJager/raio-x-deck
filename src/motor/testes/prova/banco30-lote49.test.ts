// src/motor/testes/prova/banco30-lote49.test.ts — T69 lote 49: banco de 30 por frequência (resto de Gondor: Mass Appeal, Supreme Verdict, Visions of
// Glory; Fractius: Thrumming Hivepool, Sliver Hive, Blur, Bonescythe, Brood, Cloudshredder, Constricting, Crypt, Crystalline, Diffusion, Galerider,
// Gemhide, Harmonic, Heart, Hibernation, Homing, Lavabelly, Manaweft, Megantic, Muscle, Necrotic, Predatory, Quick, Sentinel, Shifting, Sinew, Sliver
// Hivelord, Sliver Legion, Sliver Overlord, Spiteful, Striking, Synapse).
// O esperado vem do texto Oracle (cards-db.js; resistência conferida no Scryfall), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1. Fractius "de apoio": Sentinel Sliver (2/2, vigilância), Galerider Sliver (1/1, voar).
import { appendFileSync } from 'node:fs';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG49;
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

const S = 'Sentinel Sliver', G = 'Galerider Sliver', AM = 'Archaeomancer', WW = 'Weathered Wayfarer';
const sub = (e: any, o: any) => M.dadoDe(e, o).sub || [];
const minhaManutencao = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'meu turno'); M.avancar(e); resolveTudo(e, loga(f)); };
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const ehFichaFractius = (e: any, o: any) => { igual(pt(e, o), [1, 1], 'ficha 1/1'); igual(M.coresEntre(e, [o]), [], 'incolor'); ok(sub(e, o).includes('Sliver'), 'Fractius'); };
/** cena com o senhor L, um Sentinel meu, um Urso meu e um Sentinel do oponente */
const comSenhor = (L: string, mais: any[] = []) => { const e = cena({ campo: [[0, L], [0, S], [0, 'Grizzly Bears'], [1, S], ...mais], mao: [A] }); M.avancar(e); return e; };
/** a palavra-chave k vale para: [senhor, meu Fractius, meu Urso, Fractius do oponente] */
const quemTem = (e: any, L: string, k: string) => [kw(e, objN(e, 0, L), k), kw(e, objN(e, 0, S), k), kw(e, bears(e), k), kw(e, objN(e, 1, S), k)];
const pts = (e: any, L: string) => [pt(e, objN(e, 0, L)), pt(e, objN(e, 0, S)), pt(e, bears(e)), pt(e, objN(e, 1, S))];

// ---------- resto de Gondor ----------
prova('Mass Appeal', 'compra uma carta para cada Humano que você controla', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), [0, AM], [0, WW], [0, 'Grizzly Bears'], [1, AM]], mao: [[0, 'Mass Appeal'], A] }); const m0 = mao(e); joga(e, 'Mass Appeal'); igual(mao(e) - m0, 1, '−1 +2 (dois Humanos meus)');
});
prova('Supreme Verdict', 'não pode ser anulada; destrói todas as criaturas (o "não pode ser anulada" não foi provado)', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Plains'], [0, 'Island'], [0, 'Wastes'], [0, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Sol Ring']], mao: [[0, 'Supreme Verdict'], A] }); joga(e, 'Supreme Verdict');
  igual([criaturas(e, 0), criaturas(e, 1)], [[], []], 'todas as criaturas morrem'); ok(objN(e, 1, 'Sol Ring'), 'o artefato fica'); ok(naZona(e, 0, 'cemiterio').includes('Grizzly Bears') && naZona(e, 1, 'cemiterio').includes('Hill Giant'));
});
prova('Visions of Glory', 'cria um Humano 1/1 branco para cada criatura que você controla (recapitular não foi provado)', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Plains'), [0, 'Grizzly Bears'], [0, 'Hill Giant'], [1, 'Hill Giant']], mao: [[0, 'Visions of Glory'], A] }); joga(e, 'Visions of Glory'); const f = fichas(e); igual(f.length, 2, 'duas criaturas minhas: duas fichas');
  igual(pt(e, f[0]), [1, 1]); igual(M.coresEntre(e, [f[0]]), ['W']); ok(sub(e, f[0]).includes('Human'), 'Humano');
});

// ---------- Fractius: apoio ----------
prova('Thrumming Hivepool', 'afinidade com Fractius; seus Fractius têm golpe duplo e ímpeto; sua manutenção: cria dois Fractius 1/1 incolores', () => {
  const H = 'Thrumming Hivepool'; ok(podeConjurar(cena({ campo: [[0, S], [0, G], ...terrenos(4, 0, 'Wastes')], mao: [[0, H], A] }), H), 'dois Fractius: custa 4'); ok(!podeConjurar(cena({ campo: [[0, S], [0, G], [0, 'Grizzly Bears'], ...terrenos(3, 0, 'Wastes')], mao: [[0, H], A] }), H), 'com 3 não');
  const e = comSenhor(H); igual([kw(e, objN(e, 0, S), 'golpeDuplo'), kw(e, bears(e), 'golpeDuplo'), kw(e, objN(e, 1, S), 'golpeDuplo')], [true, false, false], 'golpe duplo só nos meus Fractius'); igual([kw(e, objN(e, 0, S), 'pressa'), kw(e, objN(e, 1, S), 'pressa')], [true, false], 'ímpeto');
  const u = cena({ campo: [[0, H]] }); minhaManutencao(u); const f = fichas(u); igual(f.length, 2, 'duas fichas na manutenção'); ehFichaFractius(u, f[0]);
});
prova('Sliver Hive', '{T}: {C}; {T}: um mana de qualquer cor, só para mágica de Fractius; {5},{T}: cria um Fractius 1/1 incolor, só se você controla um Fractius', () => {
  const H = 'Sliver Hive'; ok(podeConjurar(cena({ campo: [[0, H]], mao: [[0, G], A] }), G), 'paga o {U} de um Fractius'); ok(!podeConjurar(cena({ campo: [[0, H]], mao: [[0, WW], A] }), WW), 'não paga a cor de não-Fractius');
  ok(podeConjurar(cena({ campo: [[0, H], [0, 'Forest']], mao: [[0, 'Grizzly Bears'], A] }), 'Grizzly Bears'), 'dá {C} para o genérico');
  const e = cena({ campo: [[0, H], [0, S], ...terrenos(5, 0, 'Wastes')], mao: [A] }); M.avancar(e); ativa(e, H); resolveTudo(e); const f = fichas(e); igual(f.length, 1, 'uma ficha'); ehFichaFractius(e, f[0]);
  const n = cena({ campo: [[0, H], [0, 'Grizzly Bears'], ...terrenos(5, 0, 'Wastes')], mao: [A] }); ok(!temAtivar(n, H), 'sem Fractius não ativa');
});

// ---------- Fractius: palavras-chave ----------
prova('Blur Sliver', 'seus Fractius têm ímpeto', () => {
  const L = 'Blur Sliver'; const e = comSenhor(L); igual(quemTem(e, L, 'pressa'), [true, true, false, false]); igual(pt(e, objN(e, 0, L)), [2, 2]);
  const a = cena({ campo: [[0, L], ...terrenos(2, 0, 'Plains')], mao: [[0, S]] }); joga(a, S); ataca(a, [S]); igual(vida(a, 1), 38, 'ataca no turno em que entrou');
});
prova('Heart Sliver', 'todos os Fractius têm ímpeto', () => { const L = 'Heart Sliver'; const e = comSenhor(L); igual(quemTem(e, L, 'pressa'), [true, true, false, true], 'os do oponente também'); igual(pt(e, objN(e, 0, L)), [1, 1]); });
prova('Bonescythe Sliver', 'seus Fractius têm golpe duplo', () => {
  const L = 'Bonescythe Sliver'; const e = comSenhor(L); igual(quemTem(e, L, 'golpeDuplo'), [true, true, false, false]); igual(pt(e, objN(e, 0, L)), [2, 2]);
  const a = cena({ campo: [[0, L], [0, S], [0, 'Grizzly Bears']] }); ataca(a, [S, 'Grizzly Bears']); igual(vida(a, 1), 34, 'Fractius 2 + 2, Urso 2');
});
prova('Cloudshredder Sliver', 'seus Fractius têm voar e ímpeto', () => { const L = 'Cloudshredder Sliver'; const e = comSenhor(L); igual(quemTem(e, L, 'voar'), [true, true, false, false]); igual(quemTem(e, L, 'pressa'), [true, true, false, false]); igual(pt(e, objN(e, 0, L)), [1, 1]); });
prova('Galerider Sliver', 'seus Fractius têm voar', () => {
  const e = comSenhor(G); igual(quemTem(e, G, 'voar'), [true, true, false, false]); igual(pt(e, objN(e, 0, G)), [1, 1]);
  const a = cena({ campo: [[0, G], [0, S], [0, 'Grizzly Bears'], [1, 'Hill Giant']] }); igual(bloqueadores(a, [S]), [], 'voando: o Gigante não bloqueia');
});
prova('Sentinel Sliver', 'seus Fractius têm vigilância', () => {
  const e = cena({ campo: [[0, S], [0, G], [0, 'Grizzly Bears'], [1, G]], mao: [A] }); M.avancar(e); igual([kw(e, objN(e, 0, S), 'vigilancia'), kw(e, objN(e, 0, G), 'vigilancia'), kw(e, bears(e), 'vigilancia'), kw(e, objN(e, 1, G), 'vigilancia')], [true, true, false, false]); igual(pt(e, objN(e, 0, S)), [2, 2]);
  ataca(e, [G, 'Grizzly Bears']); ok(!objN(e, 0, G).virada && bears(e).virada, 'o Fractius não vira, o Urso vira');
});
prova('Striking Sliver', 'seus Fractius têm iniciativa', () => { const L = 'Striking Sliver'; const e = comSenhor(L); igual(quemTem(e, L, 'primeiroAtaque'), [true, true, false, false]); igual(pt(e, objN(e, 0, L)), [1, 1]); });
prova('Sliver Hivelord', 'seus Fractius têm indestrutível', () => {
  const L = 'Sliver Hivelord'; const e = cena({ campo: [[0, L], [0, S], [1, S], ...terrenos(6, 0, 'Swamp')], mao: [[0, 'Murder'], [0, 'Murder'], A] }); igual(pt(e, objN(e, 0, L)), [5, 5]); joga(e, 'Murder', alvoN(e, S, 0)); ok(objN(e, 0, S), 'o meu sobrevive ao Murder');
  joga(e, 'Murder', alvoN(e, S, 1)); ok(!objN(e, 1, S), 'o do oponente morre');
});
prova('Crystalline Sliver', 'todos os Fractius têm manto (não podem ser alvo)', () => {
  const L = 'Crystalline Sliver'; const e = cena({ campo: [[0, L], [0, S], [0, 'Grizzly Bears'], [1, S], [0, 'Mountain']], mao: [[0, 'Shock'], A] }); igual(pt(e, objN(e, 0, L)), [2, 2]);
  joga(e, 'Shock', (p: any) => { if (p.tipo === 'alvo') igual(p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n), ['Grizzly Bears'], 'nenhum Fractius é alvo, nem os meus'); return alvoN(e, 'Grizzly Bears', 0)(p); }); ok(!bears(e), 'o Urso levou o Shock');
});
prova('Shifting Sliver', 'Fractius só podem ser bloqueados por Fractius', () => {
  const L = 'Shifting Sliver'; const e = cena({ campo: [[0, L], [0, S], [1, 'Hill Giant'], [1, G]] }); igual(pt(e, objN(e, 0, L)), [2, 2]); igual(bloqueadores(e, [S]), [G], 'só o Fractius dele pode bloquear');
  const u = cena({ campo: [[0, L], [0, 'Grizzly Bears'], [1, 'Hill Giant']] }); igual(bloqueadores(u, ['Grizzly Bears']), ['Hill Giant'], 'não-Fractius é bloqueado normalmente');
});
prova('Quick Sliver', 'lampejo; qualquer jogador pode conjurar mágicas de Fractius como se tivessem lampejo', () => {
  const L = 'Quick Sliver'; const l = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, L]] }); turnoDele(l); ok(temOp(l, 'conjurar', L), 'lampejo: sai no turno dele'); conj(l, L); resolveTudo(l); igual(pt(l, objN(l, 0, L)), [1, 1]);
  const e = cena({ campo: [[0, L], ...terrenos(2, 0, 'Plains')], mao: [[0, S], [0, WW]] }); turnoDele(e); ok(temOp(e, 'conjurar', S), 'Fractius com lampejo'); ok(!temOp(e, 'conjurar', WW), 'não-Fractius não');
  const s = cena({ campo: [[0, 'Forest'], [0, 'Plains']], mao: [[0, S], [0, L]] }); turnoDele(s); ok(temOp(s, 'conjurar', L), 'ele na mão sai (lampejo)'); ok(!temOp(s, 'conjurar', S), 'mas na mão ele não dá lampejo aos outros');
});

// ---------- Fractius: poder e resistência ----------
prova('Megantic Sliver', 'seus Fractius ganham +3/+3', () => { const L = 'Megantic Sliver'; igual(pts(comSenhor(L), L), [[6, 6], [5, 5], [2, 2], [2, 2]]); });
prova('Muscle Sliver', 'todos os Fractius ganham +1/+1', () => { const L = 'Muscle Sliver'; igual(pts(comSenhor(L), L), [[2, 2], [3, 3], [2, 2], [3, 3]], 'os do oponente também'); });
prova('Sinew Sliver', 'todos os Fractius ganham +1/+1', () => { const L = 'Sinew Sliver'; igual(pts(comSenhor(L), L), [[2, 2], [3, 3], [2, 2], [3, 3]], 'os do oponente também'); });
prova('Predatory Sliver', 'seus Fractius ganham +1/+1', () => { const L = 'Predatory Sliver'; igual(pts(comSenhor(L), L), [[2, 2], [3, 3], [2, 2], [2, 2]]); });
prova('Sliver Legion', 'todos os Fractius ganham +1/+1 para cada outro Fractius no campo', () => { const L = 'Sliver Legion'; igual(pts(comSenhor(L), L), [[9, 9], [4, 4], [2, 2], [4, 4]], 'três Fractius: +2/+2 em cada'); });

// ---------- Fractius: mana e habilidades ativadas ----------
prova('Gemhide Sliver', 'todos os Fractius têm "{T}: um mana de qualquer cor"', () => {
  const L = 'Gemhide Sliver'; ok(podeConjurar(cena({ campo: [[0, L], [0, S]], mao: [[0, 'Hill Giant'], A] }), 'Hill Giant') === false, 'dois Fractius: só 2 manas'); ok(podeConjurar(cena({ campo: [[0, L], [0, S]], mao: [[0, 'Grizzly Bears'], A] }), 'Grizzly Bears'), 'dois Fractius pagam {1}{G}');
  ok(!podeConjurar(cena({ campo: [[0, L], [0, 'Hill Giant']], mao: [[0, 'Grizzly Bears'], A] }), 'Grizzly Bears'), 'não-Fractius não dá mana'); igual(pt(cena({ campo: [[0, L]] }), objN(cena({ campo: [[0, L]] }), 0, L)), [1, 1]);
});
prova('Manaweft Sliver', 'seus Fractius têm "{T}: um mana de qualquer cor"', () => {
  const L = 'Manaweft Sliver'; ok(podeConjurar(cena({ campo: [[0, L], [0, S]], mao: [[0, 'Grizzly Bears'], A] }), 'Grizzly Bears'), 'dois Fractius pagam {1}{G}'); ok(podeConjurar(cena({ campo: [[0, L], [0, S], [0, G]], mao: [[0, 'Hill Giant'], A] }), 'Hill Giant') === false, 'três manas não pagam {3}{R}');
  ok(podeConjurar(cena({ campo: [[0, L], [0, S], [0, G], [0, 'Wastes']], mao: [[0, 'Hill Giant'], A] }), 'Hill Giant'), 'qualquer cor: dá o {R}'); ok(!podeConjurar(cena({ campo: [[0, L], [0, 'Hill Giant']], mao: [[0, 'Grizzly Bears'], A] }), 'Grizzly Bears'), 'não-Fractius não dá mana');
});
prova('Hibernation Sliver', 'todos os Fractius têm "Pague 2 de vida: devolve esta permanente à mão do dono"', () => {
  const L = 'Hibernation Sliver'; const e = cena({ campo: [[0, L], [0, S], [0, 'Grizzly Bears']], mao: [A] }); igual(pt(e, objN(e, 0, L)), [2, 2]); M.avancar(e); ok(!temAtivar(e, 'Grizzly Bears'), 'o Urso não ganha a habilidade'); ativa(e, S); resolveTudo(e);
  ok(naZona(e, 0, 'mao').includes(S), 'o Fractius volta à mão'); igual(vida(e, 0), 38, 'pagou 2 de vida');
});
prova('Necrotic Sliver', 'todos os Fractius têm "{3}, sacrifique esta permanente: destrói a permanente alvo"', () => {
  const L = 'Necrotic Sliver'; const e = cena({ campo: [[0, L], [0, S], ...terrenos(3, 0, 'Wastes'), [1, 'Sol Ring']], mao: [A] }); igual(pt(e, objN(e, 0, L)), [2, 2]); M.avancar(e); ativa(e, S); resolveTudo(e, alvoN(e, 'Sol Ring', 1));
  ok(naZona(e, 1, 'cemiterio').includes('Sol Ring'), 'permanente destruída'); ok(naZona(e, 0, 'cemiterio').includes(S), 'o Fractius foi sacrificado'); ok(objN(e, 0, L), 'o Necrotic fica');
});
prova('Crypt Sliver', 'todos os Fractius têm "{T}: regenera o Fractius alvo"', () => {
  const L = 'Crypt Sliver'; const e = cena({ campo: [[0, L], [0, S], [0, 'Grizzly Bears'], ...terrenos(3, 0, 'Swamp')], mao: [[0, 'Murder'], A] }); igual(pt(e, objN(e, 0, L)), [1, 1]); M.avancar(e); ativa(e, L);
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => e.objs[o.o]?.n === 'Grizzly Bears'), 'só Fractius é alvo'); return alvoN(e, S, 0)(p); }); ok(objN(e, 0, L).virada, 'virou para ativar');
  joga(e, 'Murder', alvoN(e, S, 0)); ok(objN(e, 0, S), 'regenerado: sobrevive ao Murder'); ok(objN(e, 0, S).virada, 'e fica virado');
});
prova('Sliver Overlord', '{3}: procura um card de Fractius e põe na mão; {3}: ganha o controle do Fractius alvo', () => {
  const L = 'Sliver Overlord'; const e = cena({ campo: [[0, L], ...terrenos(6, 0, 'Wastes'), [1, S], [1, 'Grizzly Bears']], mao: [A] }); igual(pt(e, objN(e, 0, L)), [7, 7]); noGrim(e, G); noGrim(e, 'Hill Giant'); M.avancar(e); ativaK(e, L, 0); let viu = false;
  resolveTudo(e, (p: any) => { const k = pega(e, G)(p); if (k >= 0) { viu = true; ok(!p.ops.some((o: any) => e.objs[o.id]?.n === 'Hill Giant'), 'só Fractius na busca'); } return k; }); ok(viu && naZona(e, 0, 'mao').includes(G), 'Fractius na mão');
  ativaK(e, L, 1); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => e.objs[o.o]?.n === 'Grizzly Bears'), 'só Fractius é alvo'); return alvoN(e, S, 1)(p); }); ok(objN(e, 0, S), 'o Fractius dele é meu');
  andaAte(e, 'manutencao'); ok(objN(e, 0, S), 'e continua meu depois do turno');
});
prova('Homing Sliver', 'cada card de Fractius na mão de cada jogador tem reciclar-fractius {3}; ele mesmo tem', () => {
  const L = 'Homing Sliver'; const busca = (e: any, n: string) => { let viu = false; M.avancar(e); ativa(e, n); resolveTudo(e, (p: any) => { const k = pega(e, G)(p); if (k >= 0) { viu = true; ok(!p.ops.some((o: any) => e.objs[o.id]?.n === 'Hill Giant'), 'só Fractius na busca'); } return k; }); ok(viu && naZona(e, 0, 'mao').includes(G), 'Fractius na mão'); ok(naZona(e, 0, 'cemiterio').includes(n), 'descartado'); };
  const e = cena({ campo: [[0, L], ...terrenos(3, 0, 'Wastes')], mao: [[0, S]] }); noGrim(e, G); noGrim(e, 'Hill Giant'); busca(e, S); igual(pt(e, objN(e, 0, L)), [2, 2]);
  const p = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, L]] }); noGrim(p, G); noGrim(p, 'Hill Giant'); busca(p, L);
  const s = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, S], A] }); ok(!temAtivar(s, S), 'sem o Homing o Fractius da mão não recicla');
});

// ---------- Fractius: disparadas ----------
reprovada('Diffusion Sliver', 'Fractius seu vira alvo de mágica ou habilidade de um oponente: anula a menos que o controlador pague {2}', 'o oponente com 3 Montanhas mira o meu Sentinel Sliver com Shock: a pergunta aMenosQuePagar não aparece e o Shock é anulado mesmo com {2} sobrando (com resguardo a mesma cena pergunta e paga). O banco usa gat alvoDe com fx anular em doEvento aMenosQue {quem doEvento, custo mana g 2}: o pagador doEvento não é resolvido. PROVADO: sem {2} o Shock é anulado; 1/1', () => {
  const L = 'Diffusion Sliver'; const w = cena({ campo: [[0, L], [0, S]] }); igual(pt(w, objN(w, 0, L)), [1, 1]); oponenteMira(w, 'Shock', 'Mountain', 1, ou(alvoN(w, S, 0), paga)); ok(objN(w, 0, S), 'sem {2}: o Shock é anulado');
  const p = cena({ campo: [[0, L], [0, S]] }); oponenteMira(p, 'Shock', 'Mountain', 3, ou(alvoN(p, S, 0), paga)); ok(!objN(p, 0, S), 'pagou {2}: resolve');
  const n = cena({ campo: [[0, L], [0, 'Grizzly Bears']] }); oponenteMira(n, 'Shock', 'Mountain', 1, ou(alvoN(n, 'Grizzly Bears', 0), paga)); ok(!bears(n), 'não-Fractius não é protegido');
});
prova('Brood Sliver', 'um Fractius causa dano de combate a um jogador: o controlador pode criar um Fractius 1/1 incolor', () => {
  const L = 'Brood Sliver'; const e = cena({ campo: [[0, L, { virada: true }], [0, G], [0, 'Grizzly Bears']] }); igual(pt(e, objN(e, 0, L)), [3, 3]); ataca(e, [G, 'Grizzly Bears'], sim); const f = fichas(e); igual(f.length, 1, 'um Fractius causou dano: uma ficha (o Urso não conta)'); ehFichaFractius(e, f[0]);
});
prova('Synapse Sliver', 'um Fractius causa dano de combate a um jogador: o controlador pode comprar uma carta', () => {
  const L = 'Synapse Sliver'; const e = cena({ campo: [[0, L, { virada: true }], [0, G], [0, 'Grizzly Bears']] }); igual(pt(e, objN(e, 0, L)), [3, 3]); const m0 = mao(e); ataca(e, [G, 'Grizzly Bears'], sim); igual(mao(e) - m0, 1, 'um Fractius causou dano: 1 carta (o Urso não conta)');
});
prova('Spiteful Sliver', 'seus Fractius têm "sempre que recebe dano, causa esse tanto de dano ao jogador ou planeswalker alvo"', () => {
  const L = 'Spiteful Sliver'; const e = cena({ campo: [[0, L], [0, S], [0, 'Grizzly Bears'], ...terrenos(2, 0, 'Mountain')], mao: [[0, 'Shock'], [0, 'Shock'], A] }); igual(pt(e, objN(e, 0, L)), [2, 2]); let k = 0;
  joga(e, 'Shock', (p: any) => p.tipo === 'alvo' ? (k++ === 0 ? alvoN(e, S, 0)(p) : alvoJ(1)(p)) : -1); igual(vida(e, 1), 38, 'o Fractius ferido causa 2 no oponente'); joga(e, 'Shock', ou(alvoN(e, 'Grizzly Bears', 0), alvoJ(1))); igual(vida(e, 1), 38, 'o Urso ferido: nada');
});
prova('Lavabelly Sliver', 'seus Fractius têm "entra: causa 1 de dano ao jogador ou planeswalker alvo e você ganha 1 de vida"', () => {
  const L = 'Lavabelly Sliver'; const e = cena({ campo: [[0, L], ...terrenos(2, 0, 'Plains'), ...terrenos(2, 0, 'Forest')], mao: [[0, S], [0, 'Grizzly Bears']] }); igual(pt(e, objN(e, 0, L)), [2, 2]); joga(e, S, alvoJ(1)); igual([vida(e, 0), vida(e, 1)], [41, 39], '1 de dano nele, +1 para mim');
  joga(e, 'Grizzly Bears', alvoJ(1)); igual([vida(e, 0), vida(e, 1)], [41, 39], 'não-Fractius entrando: nada');
});
prova('Harmonic Sliver', 'todos os Fractius têm "entra: destrói o artefato ou encantamento alvo"', () => {
  const L = 'Harmonic Sliver'; const e = cena({ campo: [[0, L], ...terrenos(2, 0, 'Plains'), [1, 'Sol Ring'], [1, 'Hill Giant']], mao: [[0, S]] }); igual(pt(e, objN(e, 0, L)), [1, 1]);
  joga(e, S, (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => e.objs[o.o]?.n === 'Hill Giant'), 'criatura não é alvo'); return alvoN(e, 'Sol Ring', 1)(p); }); ok(naZona(e, 1, 'cemiterio').includes('Sol Ring'), 'artefato destruído');
  const s = cena({ campo: [...terrenos(3, 0, 'Forest').slice(0, 2), [0, 'Plains'], [1, 'Sol Ring']], mao: [[0, L]] }); joga(s, L, alvoN(s, 'Sol Ring', 1)); ok(naZona(s, 1, 'cemiterio').includes('Sol Ring'), 'ele mesmo entrando também');
});
reprovada('Constricting Sliver', 'seus Fractius têm "entra: pode exilar a criatura alvo de um oponente até este sair do campo"', 'o Sentinel Sliver exila o Hill Giant do oponente ao entrar, mas quando o Sentinel morre (Murder) o Gigante continua no exílio: mesma forma e mesmo defeito do Fiend Hunter (gat sai com mover em {todos {lembrada, zona exilio}}; o exilar da entrada não deixa a carta lembrada). PROVADO: o exílio opcional na entrada, só criatura do oponente é alvo, 3/3', () => {
  const L = 'Constricting Sliver'; const e = cena({ campo: [[0, L], ...terrenos(2, 0, 'Plains'), ...terrenos(3, 0, 'Swamp'), [1, 'Hill Giant'], [0, 'Grizzly Bears']], mao: [[0, S], [0, 'Murder']] }); igual(pt(e, objN(e, 0, L)), [3, 3]);
  joga(e, S, ou(sim, (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].ctrl === 0), 'só criatura do oponente'); return alvoN(e, 'Hill Giant', 1)(p); })); igual(naZona(e, 1, 'exilio'), ['Hill Giant'], 'exilada');
  joga(e, 'Murder', alvoN(e, S, 0)); ok(objN(e, 1, 'Hill Giant'), 'o Fractius saiu: o Gigante volta'); igual(naZona(e, 1, 'exilio'), []);
});
