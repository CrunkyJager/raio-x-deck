// src/motor/testes/prova/banco30-lote50.test.ts — T69 lote 50: banco de 30 por frequência (últimos Fractius: Syphon, Two-Headed, Venom, Virulent,
// Winged; gatos e cães: Patchwork Banner, Animal Sanctuary, Gavony Township, Arahbo, Brimaz, Enduring Courage, Feline Sovereign, Helpful Hunter,
// Hungry Lynx, Jazal Goldmane, Keeper of Fables, King of the Pride, Leonin Warleader, Loyal Warhound, Pack Leader, Prava, Pride Sovereign, Qasali
// Slingers, Regal Caracal, Rin and Seri, Selfless Savior, Skyknight Squire, Spirited Companion, Whitemane Lion, Cathars' Crusade, Crib Swap, White
// Sun's Zenith, Cranial Plating, Simulacrum Synthesizer).
// O esperado vem do texto Oracle (cards-db.js; resistência conferida no Scryfall), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1. Apoio: Helpful Hunter (Gato 1/1), Selfless Savior (Cão 1/1), Sentinel Sliver (2/2).
import { appendFileSync } from 'node:fs';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG50;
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

const S = 'Sentinel Sliver', HH = 'Helpful Hunter', SV = 'Selfless Savior', AM = 'Archaeomancer', CS = 'Cloudkin Seer';
const terras = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && M.temTipo(e, o, 'Land'));
const sub = (e: any, o: any) => M.dadoDe(e, o).sub || [];
const escolhe = (e: any, ...ns: string[]) => (p: any) => { if (['acao', 'alvo', 'talvez', 'modo', 'bloquear', 'atacar'].includes(p.tipo)) return -1; const k = p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && ns.includes(e.objs[i]?.n))); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const comSenhor = (L: string, mais: any[] = []) => { const e = cena({ campo: [[0, L], [0, S], [0, 'Grizzly Bears'], [1, S], ...mais], mao: [A] }); M.avancar(e); return e; };
const quemTem = (e: any, L: string, k: string) => [kw(e, objN(e, 0, L), k), kw(e, objN(e, 0, S), k), kw(e, bears(e), k), kw(e, objN(e, 1, S), k)];
/** cena com o senhor L, um Gato meu (Helpful Hunter), um Urso meu e um Gato do oponente: P/R de [senhor, meu Gato, Urso, Gato dele] */
const gatos = (L: string) => { const e = cena({ campo: [[0, L], [0, HH], [0, 'Grizzly Bears'], [1, HH]], mao: [A] }); M.avancar(e); return [e, [pt(e, objN(e, 0, L)), pt(e, objN(e, 0, HH)), pt(e, bears(e)), pt(e, objN(e, 1, HH))]] as [any, number[][]]; };
const ehGato = (e: any, o: any, p = [1, 1], cor = 'W') => { igual(pt(e, o), p, 'ficha de Gato'); igual(M.coresEntre(e, [o]), [cor]); ok(sub(e, o).includes('Cat'), 'Gato'); };
const comBloqueio = (e: any, quem: string[]) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1); };

// ---------- últimos Fractius ----------
prova('Syphon Sliver', 'seus Fractius têm vínculo com a vida', () => {
  const L = 'Syphon Sliver'; const e = comSenhor(L); igual(quemTem(e, L, 'vinculoVida'), [true, true, false, false]); igual(pt(e, objN(e, 0, L)), [2, 2]);
  const a = cena({ campo: [[0, L], [0, S], [0, 'Grizzly Bears']] }); ataca(a, [S, 'Grizzly Bears']); igual([vida(a, 0), vida(a, 1)], [42, 36], 'só o dano do Fractius dá vida');
});
prova('Two-Headed Sliver', 'todos os Fractius têm ameaçar', () => { const L = 'Two-Headed Sliver'; const e = comSenhor(L); igual(quemTem(e, L, 'ameaca'), [true, true, false, true], 'os do oponente também'); igual(pt(e, objN(e, 0, L)), [1, 1]); });
prova('Venom Sliver', 'seus Fractius têm toque mortífero', () => { const L = 'Venom Sliver'; const e = comSenhor(L); igual(quemTem(e, L, 'toqueMortifero'), [true, true, false, false]); igual(pt(e, objN(e, 0, L)), [1, 1]); });
prova('Winged Sliver', 'todos os Fractius têm voar', () => { const L = 'Winged Sliver'; const e = comSenhor(L); igual(quemTem(e, L, 'voar'), [true, true, false, true], 'os do oponente também'); igual(pt(e, objN(e, 0, L)), [1, 1]); });
prova('Virulent Sliver', 'todos os Fractius têm venenoso 1 (dano de combate a jogador: um marcador de veneno)', () => {
  const L = 'Virulent Sliver'; const e = cena({ campo: [[0, L, { virada: true }], [0, S], [0, 'Grizzly Bears']] }); igual(pt(e, objN(e, 0, L)), [1, 1]); const veneno = (x: any) => { const m = /"(poison|veneno)":(\d+)/.exec(JSON.stringify(x.jogs[1])); return m ? +m[2] : 0; };
  igual(veneno(e), 0); ataca(e, [S, 'Grizzly Bears']); igual(veneno(e), 1, 'um Fractius causou dano: 1 de veneno (o Urso não dá)'); igual(vida(e, 1), 36);
});

// ---------- gatos e cães: apoio ----------
prova('Patchwork Banner', 'ao entrar escolha um tipo de criatura; suas criaturas do tipo ganham +1/+1; {T}: um mana de qualquer cor', () => {
  const B = 'Patchwork Banner'; const c = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, B], [0, HH], A] }); joga(c, B, tipoEsc(/Cat/)); igual(objN(c, 0, B).escolha, { tipo: 'Cat' });
  const e = cena({ campo: [[0, B, esc('Cat')], [0, HH], [0, 'Grizzly Bears'], [1, HH]], mao: [A] }); M.avancar(e); igual([pt(e, objN(e, 0, HH)), pt(e, bears(e)), pt(e, objN(e, 1, HH))], [[2, 2], [2, 2], [1, 1]], 'só os meus Gatos');
  ok(podeConjurar(cena({ campo: [[0, B, esc('Cat')], ...terrenos(2, 0, 'Wastes')], mao: [[0, CS], A] }), CS), 'dá {U}');
});
prova('Animal Sanctuary', '{T}: {C}; {2},{T}: um marcador +1/+1 no Pássaro, Gato, Cão, Cabra, Boi ou Cobra alvo', () => {
  const X = 'Animal Sanctuary'; const e = cena({ campo: [[0, X], ...terrenos(2, 0, 'Wastes'), [0, HH], [0, SV], [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [A] }); M.avancar(e); ativa(e, X);
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') igual(p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n).sort(), [HH, SV], 'só Gato e Cão (o Urso e o Gigante não)'); return alvoN(e, HH, 0)(p); }); igual(mais1(objN(e, 0, HH)), 1); igual(pt(e, objN(e, 0, HH)), [2, 2]);
  ok(podeConjurar(cena({ campo: [[0, X], [0, 'Forest']], mao: [[0, 'Grizzly Bears'], A] }), 'Grizzly Bears'), 'dá {C}');
});
prova('Gavony Township', '{T}: {C}; {2}{G}{W},{T}: um marcador +1/+1 em cada criatura que você controla', () => {
  const X = 'Gavony Township'; const e = cena({ campo: [[0, X], [0, 'Forest'], [0, 'Plains'], ...terrenos(2, 0, 'Wastes'), [0, 'Grizzly Bears'], [0, 'Hill Giant'], [1, 'Grizzly Bears']], mao: [A] }); M.avancar(e); ativa(e, X); resolveTudo(e);
  igual([mais1(bears(e)), mais1(objN(e, 0, 'Hill Giant')), mais1(bears(e, 1))], [1, 1, 0], 'só as minhas'); ok(podeConjurar(cena({ campo: [[0, X], [0, 'Forest']], mao: [[0, 'Grizzly Bears'], A] }), 'Grizzly Bears'), 'dá {C}');
});
prova('Cranial Plating', 'a equipada ganha +1/+0 para cada artefato seu; {B}{B}: anexa à criatura alvo sua; equipar {1}', () => {
  const C = 'Cranial Plating'; const e = cena({ campo: [[0, C], [0, 'Ornithopter'], [0, 'Grizzly Bears'], [0, 'Wastes'], [1, 'Sol Ring']], mao: [A] }); M.avancar(e); ativa(e, C); resolveTudo(e, alvoN(e, 'Grizzly Bears', 0)); igual(pt(e, bears(e)), [4, 2], 'dois artefatos meus: +2/+0');
  const b = cena({ campo: [[0, C], [0, 'Grizzly Bears'], [0, 'Hill Giant'], ...terrenos(2, 0, 'Swamp')], mao: [A] }); M.avancar(b); ativaK(b, C, 0); resolveTudo(b, alvoN(b, 'Hill Giant', 0)); igual(pt(b, objN(b, 0, 'Hill Giant')), [4, 3], '{B}{B} anexa: +1/+0');
});
prova('Simulacrum Synthesizer', 'entra: vidência 2; outro artefato seu com VM 3+ entra: cria um Construto 0/0 incolor artefato com +1/+1 para cada artefato seu', () => {
  const Y = 'Simulacrum Synthesizer'; const e = cena({ campo: [[0, Y], ...terrenos(4, 0, 'Wastes')], mao: [[0, 'Patchwork Banner'], [0, 'Sol Ring'], [0, HH]] }); joga(e, 'Patchwork Banner'); const f = fichas(e); igual(f.length, 1, 'artefato de VM 3: uma ficha');
  ok(M.temTipo(e, f[0], 'Artifact') && M.temTipo(e, f[0], 'Creature') && sub(e, f[0]).includes('Construct'), 'Construto artefato'); igual(M.coresEntre(e, [f[0]]), []); igual(pt(e, f[0]), [3, 3], 'três artefatos meus'); joga(e, 'Sol Ring'); igual(fichas(e).length, 1, 'VM 1 não cria'); igual(pt(e, f[0]), [4, 4], 'quatro artefatos');
});
prova("Cathars' Crusade", 'criatura sua entra: um marcador +1/+1 em cada criatura que você controla', () => {
  const C = "Cathars' Crusade"; const e = cena({ campo: [[0, C], [0, 'Hill Giant'], [1, 'Grizzly Bears'], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Grizzly Bears'], A] }); joga(e, 'Grizzly Bears'); igual([mais1(bears(e)), mais1(objN(e, 0, 'Hill Giant')), mais1(bears(e, 1))], [1, 1, 0], 'nas minhas, inclusive a que entrou');
});
prova('Crib Swap', 'exila a criatura alvo; o controlador dela cria um Metamorfo 1/1 incolor com morfolóide (o morfolóide não foi provado)', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), [1, 'Hill Giant']], mao: [[0, 'Crib Swap'], A] }); joga(e, 'Crib Swap', alvoN(e, 'Hill Giant', 1)); igual(naZona(e, 1, 'exilio'), ['Hill Giant'], 'exilada'); const f = fichas(e, 1); igual(f.length, 1, 'ficha para o controlador'); igual(fichas(e, 0).length, 0);
  igual(pt(e, f[0]), [1, 1]); igual(M.coresEntre(e, [f[0]]), [], 'incolor');
});
prova("White Sun's Zenith", 'cria X Gatos 2/2 brancos; embaralha-se no grimório do dono', () => {
  const Z = "White Sun's Zenith"; const e = cena({ campo: terrenos(5, 0, 'Plains'), mao: [[0, Z], A] }); const g0 = e.jogs[0].zonas.grimorio.length; joga(e, Z, xIgual(2)); const f = fichas(e); igual(f.length, 2, 'X = 2'); ehGato(e, f[0], [2, 2]);
  ok(!naZona(e, 0, 'cemiterio').includes(Z), 'não vai ao cemitério'); igual(e.jogs[0].zonas.grimorio.length, g0 + 1, 'volta ao grimório'); ok(naZona(e, 0, 'grimorio').includes(Z));
});

// ---------- gatos ----------
prova('Arahbo, the First Fang', 'outros Gatos seus ganham +1/+1; ele ou outro Gato não-ficha seu entra: cria um Gato 1/1 branco', () => {
  const L = 'Arahbo, the First Fang'; const [, ps] = gatos(L); igual(ps, [[2, 2], [2, 2], [2, 2], [1, 1]]);
  const e = cena({ campo: [[0, L], ...terrenos(2, 0, 'Plains'), ...terrenos(2, 0, 'Forest')], mao: [[0, HH], [0, 'Grizzly Bears']] }); joga(e, HH); const f = fichas(e); igual(f.length, 1, 'um Gato não-ficha entrou: uma ficha (a ficha não gera outra)'); ehGato(e, f[0], [2, 2]);
  joga(e, 'Grizzly Bears'); igual(fichas(e).length, 1, 'não-Gato: nada'); const s = cena({ campo: terrenos(3, 0, 'Plains'), mao: [[0, L], A] }); joga(s, L); igual(fichas(s).length, 1, 'ele mesmo entrando');
});
prova('Brimaz, King of Oreskos', 'vigilância; ataca: cria um Gato Soldado 1/1 branco com vigilância atacando (a ficha ao bloquear não foi provada)', () => {
  const B = 'Brimaz, King of Oreskos'; const e = cena({ campo: [[0, B]] }); ok(kw(e, objN(e, 0, B), 'vigilancia'), 'vigilância'); igual(pt(e, objN(e, 0, B)), [3, 4]); ataca(e, [B]); const f = fichas(e); igual(f.length, 1, 'uma ficha'); ehGato(e, f[0]);
  ok(sub(e, f[0]).includes('Soldier') && kw(e, f[0], 'vigilancia'), 'Soldado com vigilância'); igual(vida(e, 1), 36, '3 + 1 da ficha atacando'); ok(!objN(e, 0, B).virada, 'vigilância');
});
prova('Feline Sovereign', 'outros Gatos seus ganham +1/+1 e proteção contra Cães; Gatos seus causam dano de combate a jogador: destrói até um artefato ou encantamento alvo dele (a proteção não foi provada)', () => {
  const L = 'Feline Sovereign'; const [, ps] = gatos(L); igual(ps, [[2, 3], [2, 2], [2, 2], [1, 1]]);
  const e = cena({ campo: [[0, L, { virada: true }], [0, HH], [0, 'Sol Ring'], [1, 'Sol Ring'], [1, 'Forest']] }); ataca(e, [HH], (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].ctrl === 0), 'só permanente do jogador atingido'); return alvoN(e, 'Sol Ring', 1)(p); });
  ok(naZona(e, 1, 'cemiterio').includes('Sol Ring'), 'artefato dele destruído'); ok(objN(e, 0, 'Sol Ring'), 'o meu fica');
  const n = cena({ campo: [[0, L, { virada: true }], [0, 'Grizzly Bears'], [1, 'Sol Ring']] }); ataca(n, ['Grizzly Bears'], alvoN(n, 'Sol Ring', 1)); ok(objN(n, 1, 'Sol Ring'), 'não-Gato causando dano: nada');
});
prova('Helpful Hunter', 'entra: compra 1', () => { const e = cena({ campo: terrenos(2, 0, 'Plains'), mao: [[0, HH], A] }); const m0 = mao(e); joga(e, HH); igual(mao(e) - m0, 0, '−1 +1'); igual(pt(e, objN(e, 0, HH)), [1, 1]); });
prova('Hungry Lynx', 'seus Gatos têm proteção contra Ratos; sua etapa final: o oponente alvo cria um Rato 1/1 preto com toque mortífero; um Rato morre: um marcador +1/+1 em cada Gato seu (a proteção não foi provada)', () => {
  const L = 'Hungry Lynx'; const e = cena({ campo: [[0, L, { virada: true }], [0, HH], [0, 'Grizzly Bears'], [1, 'Typhoid Rats'], ...terrenos(3, 0, 'Swamp')], mao: [[0, 'Murder'], A] }); igual(pt(e, objN(e, 0, L)), [2, 2]);
  joga(e, 'Murder', alvoN(e, 'Typhoid Rats', 1)); igual([mais1(objN(e, 0, L)), mais1(objN(e, 0, HH)), mais1(bears(e))], [1, 1, 0], 'Rato morreu: marcador nos meus Gatos'); passoFinal(e, alvoJ(1));
  const f = fichas(e, 1); igual(f.length, 1, 'o oponente cria um Rato'); igual(pt(e, f[0]), [1, 1]); igual(M.coresEntre(e, [f[0]]), ['B']); ok(sub(e, f[0]).includes('Rat') && kw(e, f[0], 'toqueMortifero'), 'Rato com toque mortífero');
});
prova('Jazal Goldmane', 'iniciativa; {3}{W}{W}: suas criaturas atacantes ganham +X/+X até o fim do turno, X = número de criaturas atacantes', () => {
  const J = 'Jazal Goldmane'; const e = cena({ campo: [[0, J], [0, 'Grizzly Bears'], [0, 'Hill Giant'], ...terrenos(5, 0, 'Plains')] }); ok(kw(e, objN(e, 0, J), 'primeiroAtaque'), 'iniciativa'); igual(pt(e, objN(e, 0, J)), [4, 4]);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, J)); atacaCom(e, bears(e)); fecha(e, 'atacar'); ativa(e, J); resolveTudo(e); igual([pt(e, objN(e, 0, J)), pt(e, bears(e)), pt(e, objN(e, 0, 'Hill Giant'))], [[6, 6], [4, 4], [3, 3]], 'duas atacantes: +2/+2 nelas; quem não ataca não');
  andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 30, '6 + 4');
});
prova('Keeper of Fables', 'uma ou mais criaturas não-Humanas suas causam dano de combate a um jogador: compra 1', () => {
  const K = 'Keeper of Fables'; const e = cena({ campo: [[0, K], [0, 'Grizzly Bears'], [0, AM]] }); igual(pt(e, objN(e, 0, K)), [4, 5]); const m0 = mao(e); ataca(e, [K, 'Grizzly Bears', AM]); igual(mao(e) - m0, 1, 'uma carta só, mesmo com duas não-Humanas');
  const h = cena({ campo: [[0, K, { virada: true }], [0, AM]] }); const h0 = mao(h); ataca(h, [AM]); igual(mao(h) - h0, 0, 'só Humano causando dano: nada');
});
prova('King of the Pride', 'outros Gatos seus ganham +2/+1', () => { const [, ps] = gatos('King of the Pride'); igual(ps, [[2, 1], [3, 2], [2, 2], [1, 1]]); });
prova('Leonin Warleader', 'ataca: cria dois Gatos 1/1 brancos com vínculo com a vida, virados e atacando', () => {
  const W = 'Leonin Warleader'; const e = cena({ campo: [[0, W]] }); igual(pt(e, objN(e, 0, W)), [4, 4]); ataca(e, [W]); const f = fichas(e); igual(f.length, 2, 'duas fichas'); ehGato(e, f[0]); ok(kw(e, f[0], 'vinculoVida') && f[0].virada && f[1].virada, 'vínculo, viradas');
  igual([vida(e, 0), vida(e, 1)], [42, 34], '4 + 1 + 1; vínculo das fichas: +2');
});
prova('Prava of the Steel Legion', 'no seu turno, suas fichas de criatura ganham +1/+4; {3}{W}: cria um Soldado 1/1 branco', () => {
  const P = 'Prava of the Steel Legion'; const e = cena({ campo: [[0, P, { virada: true }], [0, 'Grizzly Bears'], ...terrenos(4, 0, 'Plains')], mao: [A] }); igual(pt(e, objN(e, 0, P)), [1, 4]); M.avancar(e); ativa(e, P); resolveTudo(e); const f = fichas(e); igual(f.length, 1, 'uma ficha');
  igual(M.coresEntre(e, [f[0]]), ['W']); ok(sub(e, f[0]).includes('Soldier'), 'Soldado'); igual(pt(e, f[0]), [2, 5], 'no meu turno: 1/1 + 1/+4'); igual(pt(e, bears(e)), [2, 2], 'não-ficha não');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); if (objN(e, 0, f[0].n)) igual(pt(e, f[0]), [1, 1], 'no turno dele: 1/1');
});
prova('Pride Sovereign', 'ganha +1/+1 para cada outro Gato seu; {W},{T}, exaurir: cria dois Gatos 1/1 brancos com vínculo com a vida', () => {
  const P = 'Pride Sovereign'; const e = cena({ campo: [[0, P], [0, HH], [0, 'Grizzly Bears'], [1, HH], [0, 'Plains']], mao: [A] }); M.avancar(e); igual(pt(e, objN(e, 0, P)), [3, 3], 'um outro Gato meu'); ativa(e, P); resolveTudo(e);
  const f = fichas(e); igual(f.length, 2, 'duas fichas'); ehGato(e, f[0]); ok(kw(e, f[0], 'vinculoVida'), 'vínculo'); igual(pt(e, objN(e, 0, P)), [5, 5], 'três outros Gatos'); ok(objN(e, 0, P).virada, 'virou');
  andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 0, 'meu turno seguinte'); if (objN(e, 0, P)) ok(objN(e, 0, P).virada, 'exaurido: não desvira no próximo turno');
});
prova('Qasali Slingers', 'alcance; ele ou outro Gato seu entra: você pode destruir o artefato ou encantamento alvo', () => {
  const Q = 'Qasali Slingers'; const e = cena({ campo: [[0, Q], ...terrenos(2, 0, 'Plains'), ...terrenos(2, 0, 'Forest'), [1, 'Sol Ring'], [1, "Cathars' Crusade"], [1, 'Hill Giant']], mao: [[0, HH], [0, 'Grizzly Bears']] }); ok(kw(e, objN(e, 0, Q), 'alcance'), 'alcance'); igual(pt(e, objN(e, 0, Q)), [3, 5]);
  joga(e, HH, ou(sim, (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => e.objs[o.o]?.n === 'Hill Giant'), 'criatura não é alvo'); return alvoN(e, 'Sol Ring', 1)(p); })); ok(naZona(e, 1, 'cemiterio').includes('Sol Ring'), 'Gato entrou: artefato destruído');
  joga(e, 'Grizzly Bears', ou(sim, alvoN(e, "Cathars' Crusade", 1))); ok(objN(e, 1, "Cathars' Crusade"), 'não-Gato entrando: nada');
  const s = cena({ campo: [...terrenos(5, 0, 'Forest'), [1, "Cathars' Crusade"]], mao: [[0, Q], A] }); joga(s, Q, ou(sim, alvoN(s, "Cathars' Crusade", 1))); ok(naZona(s, 1, 'cemiterio').includes("Cathars' Crusade"), 'ele mesmo entrando: encantamento destruído');
});
prova('Regal Caracal', 'outros Gatos seus ganham +1/+1 e têm vínculo com a vida; entra: cria dois Gatos 1/1 brancos com vínculo com a vida', () => {
  const R = 'Regal Caracal'; const e = cena({ campo: [...terrenos(5, 0, 'Plains'), [0, HH], [0, 'Grizzly Bears'], [1, HH]], mao: [[0, R], A] }); joga(e, R); const f = fichas(e); igual(f.length, 2, 'duas fichas'); ehGato(e, f[0], [2, 2]); ok(kw(e, f[0], 'vinculoVida'), 'vínculo');
  igual([pt(e, objN(e, 0, R)), pt(e, objN(e, 0, HH)), pt(e, bears(e)), pt(e, objN(e, 1, HH))], [[3, 3], [2, 2], [2, 2], [1, 1]], 'outros Gatos meus +1/+1'); igual([kw(e, objN(e, 0, HH), 'vinculoVida'), kw(e, objN(e, 0, R), 'vinculoVida'), kw(e, bears(e), 'vinculoVida')], [true, false, false], 'vínculo só nos outros Gatos');
});
prova('Skyknight Squire', 'outra criatura sua entra: um marcador +1/+1 nele; com três ou mais marcadores tem voar e é Cavaleiro (o tipo Cavaleiro não foi provado)', () => {
  const Q = 'Skyknight Squire'; const e = cena({ campo: [[0, Q], ...terrenos(6, 0, 'Forest')], mao: [[0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears'], A] }); igual(pt(e, objN(e, 0, Q)), [1, 1]); joga(e, 'Grizzly Bears'); joga(e, 'Grizzly Bears');
  igual(mais1(objN(e, 0, Q)), 2); ok(!kw(e, objN(e, 0, Q), 'voar'), 'com dois ainda não voa'); joga(e, 'Grizzly Bears'); igual(mais1(objN(e, 0, Q)), 3); ok(kw(e, objN(e, 0, Q), 'voar'), 'com três voa'); igual(pt(e, objN(e, 0, Q)), [4, 4]);
  const o = cena({ campo: [[0, Q]] }); oponenteMira(o, 'Grizzly Bears', 'Forest', 2, () => -1); igual(mais1(objN(o, 0, Q)), 0, 'criatura do oponente: nada');
});
prova('Whitemane Lion', 'lampejo; entra: devolve uma criatura que você controla à mão do dono', () => {
  const W = 'Whitemane Lion'; const l = cena({ campo: terrenos(2, 0, 'Plains'), mao: [[0, W]] }); turnoDele(l); ok(temOp(l, 'conjurar', W), 'lampejo: sai no turno dele');
  const e = cena({ campo: [...terrenos(2, 0, 'Plains'), [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, W], A] }); joga(e, W, loga((p: any) => { if (p.tipo === 'acao') return -1; ok(!p.ops.some((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === 'Hill Giant')), 'só criatura minha'); return pega(e, 'Grizzly Bears', 0)(p); }));
  ok(naZona(e, 0, 'mao').includes('Grizzly Bears'), 'o Urso volta à mão'); ok(objN(e, 0, W), 'o Leão fica'); igual(pt(e, objN(e, 0, W)), [2, 2]);
  const s = cena({ campo: terrenos(2, 0, 'Plains'), mao: [[0, W], A] }); joga(s, W); ok(naZona(s, 0, 'mao').includes(W), 'sozinho: devolve a si mesmo');
});

// ---------- cães ----------
prova('Enduring Courage', 'outra criatura sua entra: ela ganha +2/+0 e ímpeto até o fim do turno; morre, se era criatura: volta ao campo sob o controle do dono como encantamento (não é criatura)', () => {
  const C = 'Enduring Courage'; const e = cena({ campo: [[0, C, { virada: true }], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Grizzly Bears']] }); igual(pt(e, objN(e, 0, C)), [3, 3]); joga(e, 'Grizzly Bears'); igual(pt(e, bears(e)), [4, 2], '+2/+0'); ok(kw(e, bears(e), 'pressa'), 'ímpeto');
  ataca(e, ['Grizzly Bears']); igual(vida(e, 1), 36, 'ataca já, com 4');
  const m = cena({ campo: [[0, C], ...terrenos(3, 0, 'Swamp')], mao: [[0, 'Murder'], A] }); joga(m, 'Murder', alvoN(m, C, 0)); const v = objN(m, 0, C); ok(v, 'volta ao campo'); ok(M.temTipo(m, v, 'Enchantment') && !M.temTipo(m, v, 'Creature'), 'encantamento, não criatura');
});
prova('Loyal Warhound', 'vigilância; entra, se um oponente controla mais terrenos que você: procura uma Planície básica e põe no campo virada', () => {
  const W = 'Loyal Warhound'; const e = cena({ campo: [[0, 'Plains'], [0, 'Wastes'], ...terrenos(3, 1, 'Forest')], mao: [[0, W], A] }); noGrim(e, 'Plains'); joga(e, W, (p: any) => p.ops.findIndex((o: any) => o.a === 'buscar'));
  igual(terras(e).length, 3, 'um terreno a mais'); igual(terras(e).filter((o: any) => o.n === 'Plains').length, 2, 'é Planície'); ok(terras(e).some((o: any) => o.n === 'Plains' && o.virada), 'virada'); ok(kw(e, objN(e, 0, W), 'vigilancia'), 'vigilância'); igual(pt(e, objN(e, 0, W)), [3, 1]);
  const n = cena({ campo: [[0, 'Plains'], [0, 'Wastes'], ...terrenos(2, 1, 'Forest')], mao: [[0, W], A] }); noGrim(n, 'Plains'); joga(n, W, (p: any) => p.ops.findIndex((o: any) => o.a === 'buscar')); igual(terras(n).length, 2, 'terrenos iguais: nada');
});
prova('Pack Leader', 'outros Cães seus ganham +1/+1; ataca: previne todo o dano de combate que seria causado neste turno aos seus Cães', () => {
  const L = 'Pack Leader'; const e = cena({ campo: [[0, L], [0, SV], [0, 'Grizzly Bears'], [1, SV], [1, 'Hill Giant']] }); M.avancar(e); igual([pt(e, objN(e, 0, L)), pt(e, objN(e, 0, SV)), pt(e, bears(e)), pt(e, objN(e, 1, SV))], [[2, 2], [2, 2], [2, 2], [1, 1]], 'só os meus outros Cães');
  const b = cena({ campo: [[0, L], [1, 'Hill Giant']] }); comBloqueio(b, [L]); ok(objN(b, 0, L), 'bloqueado pelo Gigante: o dano nele é prevenido'); igual(objN(b, 0, L).dano, 0); igual(objN(b, 1, 'Hill Giant').dano, 2, 'ele causa o dano normalmente'); igual(vida(b, 1), 40);
});
prova('Rin and Seri, Inseparable', 'você conjura mágica de Cão: cria um Gato 1/1 verde; mágica de Gato: cria um Cão 1/1 branco; {R}{G}{W},{T}: causa dano igual ao nº de Cães seus a qualquer alvo e você ganha vida igual ao nº de Gatos seus', () => {
  const R = 'Rin and Seri, Inseparable'; const e = cena({ campo: [[0, R], ...terrenos(4, 0, 'Plains'), [0, 'Mountain'], [0, 'Forest']], mao: [[0, SV], [0, HH], A] }); igual(pt(e, objN(e, 0, R)), [4, 4]); joga(e, SV); let f = fichas(e); igual(f.length, 1, 'Cão conjurado: uma ficha'); ehGato(e, f[0], [1, 1], 'G');
  joga(e, HH); f = fichas(e); igual(f.length, 2, 'Gato conjurado: outra ficha'); const d = f.find((o: any) => sub(e, o).includes('Dog')); ok(d, 'um Cão'); igual(pt(e, d), [1, 1]); igual(M.coresEntre(e, [d]), ['W']);
  ativa(e, R); resolveTudo(e, alvoJ(1)); igual(vida(e, 1), 37, 'três Cães (ela, o Savior, a ficha)'); igual(vida(e, 0), 43, 'três Gatos (ela, o Hunter, a ficha)');
});
prova('Selfless Savior', 'sacrifique: outra criatura alvo sua ganha indestrutível até o fim do turno', () => {
  const e = cena({ campo: [[0, SV], [0, 'Grizzly Bears'], [1, 'Hill Giant'], ...terrenos(3, 0, 'Swamp')], mao: [[0, 'Murder'], A] }); igual(pt(e, objN(e, 0, SV)), [1, 1]); M.avancar(e); ativa(e, SV);
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') igual(p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n), ['Grizzly Bears'], 'só outra criatura minha'); return alvoN(e, 'Grizzly Bears', 0)(p); }); ok(naZona(e, 0, 'cemiterio').includes(SV), 'sacrificado');
  joga(e, 'Murder', alvoN(e, 'Grizzly Bears', 0)); ok(bears(e), 'indestrutível: Murder não mata');
});
prova('Spirited Companion', 'entra: compra 1 (criatura encantamento)', () => {
  const C = 'Spirited Companion'; const e = cena({ campo: terrenos(2, 0, 'Plains'), mao: [[0, C], A] }); const m0 = mao(e); joga(e, C); igual(mao(e) - m0, 0, '−1 +1'); igual(pt(e, objN(e, 0, C)), [1, 1]); ok(M.temTipo(e, objN(e, 0, C), 'Enchantment') && M.temTipo(e, objN(e, 0, C), 'Creature'), 'criatura encantamento');
});
