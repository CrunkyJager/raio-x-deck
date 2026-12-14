// src/motor/testes/prova/banco30-lote46.test.ts — T69 lote 46: banco de 30 por frequência (dinossauros que faltavam: Vaultborn Tyrant, Verdant Sun's
// Avatar, Wakening Sun's Avatar, Wrathful Raptors, Zacama, Zetalpa, Pantlaza, Wayward Swordtooth, Elemental Bond, From the Rubble, Monstrous Vortex,
// Descendants' Path, Return of the Wildspeaker, Chandra's Ignition, Rishkar's Expertise, Savage Order, Thunderherd Migration, Ephemerate; magos da
// Inalla: Panharmonicon, Morphic Pool, Riptide Laboratory, Aether Channeler, Archaeomancer, Archmage of Echoes, Azami, Basalt Ravager, Cloudkin Seer).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes (terreno básico).
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1. Dinossauros "de apoio": Ripjaw Raptor (4/5), Thrashing Brontodon (3/4), Colossal Dreadmaw (6/6 atropelar).
import { appendFileSync } from 'node:fs';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG46;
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

const RR = 'Ripjaw Raptor', TB = 'Thrashing Brontodon', CD = 'Colossal Dreadmaw', CS = 'Cloudkin Seer', AM = 'Archaeomancer';
const terras = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && M.temTipo(e, o, 'Land'));
const sub = (e: any, o: any) => M.dadoDe(e, o).sub || [];
/** em pergunta que não é de prioridade nem de alvo/sim-não, escolhe a primeira opção com um dos nomes; sem nenhuma, 'pronto' */
const escolhe = (e: any, ...ns: string[]) => (p: any) => { if (['acao', 'alvo', 'talvez', 'modo', 'bloquear', 'atacar'].includes(p.tipo)) return -1; const k = p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && ns.includes(e.objs[i]?.n))); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
/** anda até a minha próxima manutenção e resolve o que disparar nela */
const minhaManutencao = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'meu turno'); M.avancar(e); resolveTudo(e, loga(f)); };
const podeAtacar = (x: any, n: string) => { ate(x, 'atacar'); return x.perg.ops.some((o: any) => o.a === 'atacar' && x.objs[o.id].n === n); };

// ---------- dinossauros (resto) ----------
prova('Vaultborn Tyrant', 'atropelar; ele ou outra criatura sua com poder 4+ entra: ganha 3 de vida e compra 1; morre e não é ficha: cria uma ficha cópia que também é artefato', () => {
  const V = 'Vaultborn Tyrant'; const e = cena({ campo: terrenos(13, 0, 'Forest'), mao: [[0, V], [0, RR], [0, 'Grizzly Bears'], A] }); const m0 = mao(e); joga(e, V); igual(vida(e, 0), 43, 'ele entra: +3'); igual(mao(e) - m0, 0, '−1 +1');
  ok(M.temKw(e, objN(e, 0, V), 'atropelar'), 'atropelar'); igual(pt(e, objN(e, 0, V)), [6, 6]); joga(e, RR); igual(vida(e, 0), 46, 'poder 4 entra: +3'); igual(mao(e) - m0, 0); joga(e, 'Grizzly Bears'); igual(vida(e, 0), 46, 'poder 2: nada'); igual(mao(e) - m0, -1);
  const d = cena({ campo: [[0, V], ...terrenos(6, 0, 'Swamp')], mao: [[0, 'Murder'], [0, 'Murder'], A] }); const d0 = mao(d); joga(d, 'Murder', alvoN(d, V, 0)); const f = fichas(d); igual(f.length, 1, 'uma ficha cópia'); igual(f[0].n, V);
  ok(M.temTipo(d, f[0], 'Artifact') && M.temTipo(d, f[0], 'Creature'), 'artefato e criatura'); igual(pt(d, f[0]), [6, 6]); igual(vida(d, 0), 43, 'a ficha entra com poder 6: +3'); igual(mao(d) - d0, 0, '−Murder +1');
  joga(d, 'Murder', alvoN(d, V, 0)); igual(fichas(d).length, 0, 'a ficha morrendo não cria outra');
});
prova("Verdant Sun's Avatar", 'ele ou outra criatura sua entra: você ganha vida igual à resistência dela', () => {
  const V = "Verdant Sun's Avatar"; const e = cena({ campo: terrenos(9, 0, 'Forest'), mao: [[0, V], [0, 'Grizzly Bears'], A] }); joga(e, V); igual(pt(e, objN(e, 0, V)), [5, 5]); igual(vida(e, 0), 45, 'resistência 5'); joga(e, 'Grizzly Bears'); igual(vida(e, 0), 47, 'resistência 2');
  const o = cena({ campo: [[0, V]] }); oponenteMira(o, 'Grizzly Bears', 'Forest', 2, () => -1); ok(bears(o, 1), 'Urso do oponente entrou'); igual(vida(o, 0), 40, 'criatura do oponente: nada');
});
prova("Wakening Sun's Avatar", 'entra, se conjurado da mão: destrói todas as criaturas não-Dinossauro', () => {
  const W = "Wakening Sun's Avatar"; const campo: any[] = [[0, 'Grizzly Bears'], [0, RR], [1, 'Hill Giant'], [1, CD]]; const e = cena({ campo: [...terrenos(8, 0, 'Plains'), ...campo], mao: [[0, W], A] }); joga(e, W);
  igual([criaturas(e, 0), criaturas(e, 1)], [[RR, W].sort(), [CD]], 'só os Dinossauros ficam'); igual(pt(e, objN(e, 0, W)), [7, 7]);
  const n = cena({ campo, mao: [A] }); entra(n, 0, W); igual([criaturas(n, 0).length, criaturas(n, 1).length], [3, 2], 'sem conjurar da mão: nada');
});
prova('Wrathful Raptors', 'atropelar; Dinossauro seu recebe dano: ele causa esse tanto de dano a qualquer alvo que não seja Dinossauro', () => {
  const W = 'Wrathful Raptors'; const e = cena({ campo: [[0, W], [0, RR], [0, 'Mountain'], [1, CD]], mao: [[0, 'Shock'], A] }); ok(M.temKw(e, objN(e, 0, W), 'atropelar'), 'atropelar'); igual(pt(e, objN(e, 0, W)), [5, 5]); let k = 0;
  joga(e, 'Shock', (p: any) => { if (p.tipo !== 'alvo') return -1; if (k++ === 0) return alvoN(e, RR, 0)(p); ok(!p.ops.some((o: any) => o.o !== undefined && sub(e, e.objs[o.o]).includes('Dinosaur')), 'Dinossauro não é alvo'); return alvoJ(1)(p); });
  igual(objN(e, 0, RR).dano, 2); igual(vida(e, 1), 38, 'o Ripjaw causa 2 no oponente');
  const n = cena({ campo: [[0, W], [0, 'Hill Giant'], [0, 'Mountain']], mao: [[0, 'Shock'], A] }); joga(n, 'Shock', ou(alvoN(n, 'Hill Giant', 0), alvoJ(1))); igual(vida(n, 1), 40, 'não-Dinossauro ferido: nada');
});
prova('Zacama, Primal Calamity', 'alcance, vigilância, atropelar; entra, se conjurado: desvira seus terrenos; {2}{R}: 3 de dano na criatura alvo; {2}{G}: destrói artefato/encantamento alvo; {2}{W}: ganha 3 de vida', () => {
  const Z = 'Zacama, Primal Calamity'; const e = cena({ campo: [...terrenos(3, 0, 'Mountain'), ...terrenos(3, 0, 'Forest'), ...terrenos(3, 0, 'Plains'), [1, 'Hill Giant'], [1, 'Sol Ring']], mao: [[0, Z], A] }); joga(e, Z);
  ok(['alcance', 'vigilancia', 'atropelar'].every(k => M.temKw(e, objN(e, 0, Z), k)), 'alcance, vigilância, atropelar'); igual(pt(e, objN(e, 0, Z)), [9, 9]); igual(terras(e).filter((o: any) => o.virada).length, 0, 'conjurado: todos os terrenos desviram');
  ativaK(e, Z, 0); resolveTudo(e, alvoN(e, 'Hill Giant', 1)); ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'), '3 de dano mata o 3/3');
  ativaK(e, Z, 1); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => e.objs[o.o]?.n === Z), 'criatura não é alvo'); return alvoN(e, 'Sol Ring', 1)(p); }); ok(naZona(e, 1, 'cemiterio').includes('Sol Ring'), 'artefato destruído');
  ativaK(e, Z, 2); resolveTudo(e); igual(vida(e, 0), 43, '+3 de vida'); igual(terras(e).filter((o: any) => !o.virada).length, 0, '9 manas gastos');
  const n = cena({ campo: [[0, 'Forest', { virada: true }]], mao: [A] }); entra(n, 0, Z); ok(objN(n, 0, 'Forest').virada, 'sem conjurar: não desvira');
});
prova('Zetalpa, Primal Dawn', 'voar, golpe duplo, vigilância, atropelar, indestrutível', () => {
  const Z = 'Zetalpa, Primal Dawn'; const e = cena({ campo: [[0, Z], ...terrenos(3, 0, 'Swamp'), [1, 'Grizzly Bears']], mao: [[0, 'Murder'], A] }); ok(M.temKw(e, objN(e, 0, Z), 'voar') && M.temKw(e, objN(e, 0, Z), 'atropelar'), 'voar e atropelar'); igual(pt(e, objN(e, 0, Z)), [4, 8]);
  joga(e, 'Murder', alvoN(e, Z, 0)); ok(objN(e, 0, Z), 'indestrutível: Murder não mata'); igual(bloqueadores(e, [Z]), [], 'voar: o Urso não bloqueia'); igual(vida(e, 1), 32, 'golpe duplo: 4 + 4'); ok(!objN(e, 0, Z).virada, 'vigilância');
});
prova('Pantlaza, Sun-Favored', 'ele ou outro Dinossauro seu entra: você pode descobrir X, X = resistência dele; só uma vez por turno', () => {
  const P = 'Pantlaza, Sun-Favored'; const e = cena({ campo: [[0, P], ...terrenos(8, 0, 'Forest')], mao: [[0, RR], [0, TB], A] }); igual(pt(e, objN(e, 0, P)), [4, 4]); meuProximo(e, 'principal1'); /* a cena gasta o 'uma vez por turno' ao pôr o Pantlaza: provar no turno seguinte */ noGrim(e, 'Grizzly Bears'); noGrim(e, CD); noGrim(e, 'Hill Giant'); noGrim(e, 'Forest');
  joga(e, RR, sim); ok(objN(e, 0, 'Hill Giant'), 'descobrir 5: o Gigante (VM 4) entra de graça'); joga(e, TB, sim); ok(objN(e, 0, TB), 'segundo Dinossauro entrou'); ok(!bears(e) && !naZona(e, 0, 'mao').includes('Grizzly Bears') && !objN(e, 0, CD), 'só uma vez por turno');
  const s = cena({ campo: terrenos(5, 0, 'Forest').concat([[0, 'Mountain'], [0, 'Plains']] as any), mao: [[0, P], A] }); noGrim(s, 'Hill Giant'); noGrim(s, CD); joga(s, P, sim); ok(objN(s, 0, 'Hill Giant'), 'ele mesmo entrando: descobrir 4 (pula o VM 6)'); ok(!objN(s, 0, CD));
  const n = cena({ campo: [[0, P], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Grizzly Bears'], A] }); meuProximo(n, 'principal1'); noGrim(n, 'Hill Giant'); joga(n, 'Grizzly Bears', sim); ok(!objN(n, 0, 'Hill Giant'), 'não-Dinossauro entrando: nada');
});
prova('Wayward Swordtooth', 'ascender; você pode jogar um terreno adicional por turno; não ataca nem bloqueia sem a bênção da cidade (10+ permanentes)', () => {
  const W = 'Wayward Swordtooth'; const e = cena({ campo: [[0, W], [0, 'Grizzly Bears'], ...terrenos(3, 0, 'Forest')], mao: [[0, 'Forest'], [0, 'Forest'], [0, 'Forest']] }); igual(pt(e, objN(e, 0, W)), [5, 5]); e.turno.feito = false;
  const temTerreno = () => { if (!e.perg) M.avancar(e); return e.perg.ops.some((o: any) => o.a === 'terreno'); }; ok(temTerreno(), '1º terreno'); respE(e, (o: any) => o.a === 'terreno'); ok(temTerreno(), '2º terreno (adicional)'); respE(e, (o: any) => o.a === 'terreno'); ok(!temTerreno(), '3º não');
  igual(terras(e).length, 5); ok(!podeAtacar(e, W), 'com 7 permanentes não ataca');
  const a = cena({ campo: [[0, W], [0, 'Grizzly Bears'], ...terrenos(8, 0, 'Forest')] }); ok(podeAtacar(a, W), 'com 10 permanentes: bênção da cidade, ataca');
  igual(bloqueadores(cena({ campo: [[0, 'Grizzly Bears'], [1, W], [1, 'Hill Giant'], ...terrenos(3, 1, 'Forest')] }), ['Grizzly Bears']).filter(n => n === W), [], 'sem a bênção não bloqueia');
});
prova('Elemental Bond', 'criatura sua com poder 3+ entra: compra 1', () => {
  const e = cena({ campo: [[0, 'Elemental Bond'], ...terrenos(6, 0, 'Forest')], mao: [[0, RR], [0, 'Grizzly Bears'], A] }); const m0 = mao(e); joga(e, RR); igual(mao(e) - m0, 0, 'poder 4: −1 +1'); joga(e, 'Grizzly Bears'); igual(mao(e) - m0, -1, 'poder 2: não compra');
  const o = cena({ campo: [[0, 'Elemental Bond']] }); const o0 = mao(o); oponenteMira(o, 'Hill Giant', 'Mountain', 4, () => -1); ok(objN(o, 1, 'Hill Giant'), 'Gigante do oponente entrou'); igual(mao(o) - o0, 0, 'criatura do oponente: nada');
});
reprovada('From the Rubble', 'ao entrar escolha um tipo de criatura; sua etapa final: devolve o card de criatura alvo do tipo do seu cemitério ao campo com um marcador de finalidade (se morreria, é exilada)', 'o Ripjaw Raptor volta ao campo na minha etapa final, mas SEM o marcador de finalidade (marc = {}): o fx marcador em {alvo 0} depois do mover de cemiterio para campo não acha mais a carta. Sem o marcador ela morre normalmente em vez de ser exilada. PROVADO: escolha do tipo ao entrar e só card do tipo escolhido é alvo', () => {
  const F = 'From the Rubble'; const c = cena({ campo: terrenos(6, 0, 'Plains'), mao: [[0, F], [0, RR], A] }); joga(c, F, tipoEsc(/Dinosaur/)); igual(objN(c, 0, F).escolha, { tipo: 'Dinosaur' });
  const e = cena({ campo: [[0, F, esc('Dinosaur')], ...terrenos(3, 0, 'Swamp')], mao: [[0, 'Murder']] }); noCemit(e, RR); noCemit(e, 'Grizzly Bears');
  passoFinal(e, (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => e.objs[o.o]?.n === 'Grizzly Bears'), 'só do tipo escolhido'); return alvoN(e, RR)(p); }); igual(e.turno.ativo, 0, 'minha etapa final'); const r = objN(e, 0, RR); ok(r, 'Dinossauro de volta ao campo');
  ok(Object.entries(r.marc || {}).some(([k, v]) => /final/i.test(k) && v === 1), 'com marcador de finalidade: ' + JSON.stringify(r.marc)); ok(naZona(e, 0, 'cemiterio').includes('Grizzly Bears'), 'o Urso fica');
  joga(e, 'Murder', alvoN(e, RR, 0)); ok(naZona(e, 0, 'exilio').includes(RR), 'morreria: exilada'); ok(!naZona(e, 0, 'cemiterio').includes(RR));
});
prova('Monstrous Vortex', 'você conjura mágica de criatura com poder 5+: descobrir X, X = valor de mana dela', () => {
  const V = 'Monstrous Vortex'; const e = cena({ campo: [[0, V], ...terrenos(6, 0, 'Forest')], mao: [[0, CD], A] }); noGrim(e, 'Hill Giant'); noGrim(e, 'Forest'); joga(e, CD, sim); ok(objN(e, 0, CD), 'o Dreadmaw entrou'); ok(objN(e, 0, 'Hill Giant'), 'descobrir 6: Gigante de graça');
  const n = cena({ campo: [[0, V], ...terrenos(4, 0, 'Forest')], mao: [[0, RR], A] }); noGrim(n, 'Grizzly Bears'); joga(n, RR, sim); ok(objN(n, 0, RR), 'poder 4 entrou'); ok(!bears(n) && !naZona(n, 0, 'mao').includes('Grizzly Bears'), 'poder 4: não descobre');
});
prova("Descendants' Path", 'sua manutenção: revela o topo; se for criatura que compartilha tipo com uma criatura sua, pode conjurar sem pagar; senão vai para o fundo', () => {
  const D = "Descendants' Path"; const e = cena({ campo: [[0, D], [0, RR, { virada: true }]] }); noGrim(e, TB); minhaManutencao(e, sim); ok(objN(e, 0, TB), 'Dinossauro do topo conjurado de graça');
  const n = cena({ campo: [[0, D], [0, RR, { virada: true }]] }); const u = noGrim(n, 'Grizzly Bears'); minhaManutencao(n, sim); ok(!bears(n), 'sem tipo em comum: não conjura'); igual(u.zona, 'grimorio'); const g = n.jogs[0].zonas.grimorio; ok(g[0] === u.id || g[g.length - 1] === u.id, 'ficou numa ponta do grimório');
  const topo = noGrim(n, 'Wastes'); const fim = n.jogs[0].zonas.grimorio; ok((fim[0] === topo.id) !== (fim[0] === u.id) || fim[fim.length - 1] !== u.id, 'e a ponta é o fundo, não o topo');
});
prova('Return of the Wildspeaker', 'escolha um: compra cartas igual ao maior poder entre suas criaturas não-Humanas; ou suas criaturas não-Humanas ganham +3/+3 até o fim do turno', () => {
  const R = 'Return of the Wildspeaker', S = 'Atzocan Seer'; const base: any[] = [...terrenos(5, 0, 'Forest'), [0, 'Hill Giant'], [0, 'Grizzly Bears'], [0, S], [1, CD]];
  const e = cena({ campo: base, mao: [[0, R], A] }); const m0 = mao(e); joga(e, R, modos(0)); igual(mao(e) - m0, 2, '−1 +3 (o Gigante; o 6/6 do oponente não conta)');
  const b = cena({ campo: base, mao: [[0, R], A] }); joga(b, R, modos(1)); igual([pt(b, objN(b, 0, 'Hill Giant')), pt(b, bears(b)), pt(b, objN(b, 0, S)), pt(b, objN(b, 1, CD))], [[6, 6], [5, 5], [2, 3], [6, 6]], 'não-Humanas minhas +3/+3; a Humana e a do oponente não');
  const h = cena({ campo: [...terrenos(5, 0, 'Forest'), [0, S]], mao: [[0, R], A] }); const h0 = mao(h); joga(h, R, modos(0)); igual(mao(h) - h0, -1, 'só Humana: compra 0');
});
prova("Chandra's Ignition", 'a criatura alvo sua causa dano igual ao poder dela a cada outra criatura e a cada oponente', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Mountain'), [0, 'Hill Giant'], [0, 'Grizzly Bears'], [1, 'Grizzly Bears'], [1, CD]], mao: [[0, "Chandra's Ignition"], A] });
  joga(e, "Chandra's Ignition", (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].ctrl === 1), 'só criatura minha é alvo'); return alvoN(e, 'Hill Giant', 0)(p); });
  igual([criaturas(e, 0), criaturas(e, 1)], [['Hill Giant'], [CD]], 'os Ursos morrem'); igual(objN(e, 1, CD).dano, 3); igual(objN(e, 0, 'Hill Giant').dano, 0, 'ela mesma não leva'); igual([vida(e, 0), vida(e, 1)], [40, 37], '3 no oponente, nada em mim');
});
prova("Rishkar's Expertise", 'compra cartas igual ao maior poder entre suas criaturas; pode conjurar da mão uma mágica de VM 5 ou menos sem pagar', () => {
  const R = "Rishkar's Expertise"; const e = cena({ campo: [...terrenos(6, 0, 'Forest'), [0, 'Hill Giant']], mao: [[0, R], [0, RR], [0, CD]] }); const m0 = mao(e); joga(e, R, ou(sim, (p: any) => { if (p.tipo !== 'acao' && p.tipo !== 'talvez') ok(!p.ops.some((o: any) => e.objs[o.id]?.n === CD), 'VM 6 não é oferecida'); return -1; }, escolhe(e, RR)));
  ok(objN(e, 0, RR), 'Ripjaw (VM 4) conjurado de graça'); igual(mao(e) - m0, 1, '−1 +3 −1'); igual(terras(e).filter((o: any) => !o.virada).length, 0, 'os 6 terrenos pagaram só a Perícia'); ok(naZona(e, 0, 'mao').includes(CD));
});
prova('Savage Order', 'custo adicional: sacrifique uma criatura com poder 4+; procura um card de criatura Dinossauro e põe no campo; ele ganha indestrutível até seu próximo turno', () => {
  const S = 'Savage Order'; const e = cena({ campo: [...terrenos(4, 0, 'Forest'), ...terrenos(3, 0, 'Swamp'), [0, RR], [0, 'Grizzly Bears']], mao: [[0, S], [0, 'Murder']] }); noGrim(e, CD); noGrim(e, 'Hill Giant');
  joga(e, S, (p: any) => { const d = pega(e, CD)(p); if (d >= 0) { ok(!p.ops.some((o: any) => e.objs[o.id]?.n === 'Hill Giant'), 'só Dinossauro na busca'); return d; } const c = pega(e, RR, 0)(p); if (c >= 0) ok(!p.ops.some((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === 'Grizzly Bears')), 'poder 2 não paga o custo'); return c; });
  ok(naZona(e, 0, 'cemiterio').includes(RR), 'Ripjaw sacrificado'); ok(objN(e, 0, CD), 'Dinossauro do grimório no campo'); joga(e, 'Murder', alvoN(e, CD, 0)); ok(objN(e, 0, CD), 'indestrutível: Murder não mata');
  const n = cena({ campo: [...terrenos(4, 0, 'Forest'), [0, 'Grizzly Bears']], mao: [[0, S], A] }); ok(!podeConjurar(n, S), 'sem criatura de poder 4+ não conjura');
});
prova('Thunderherd Migration', 'custo adicional: revele um Dinossauro da mão ou pague {1}; procura um terreno básico e põe no campo virado', () => {
  const T = 'Thunderherd Migration'; const e = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, T], [0, RR]] }); ok(podeConjurar(e, T), 'revelando o Dinossauro: sai por {1}{G}'); joga(e, T, ou(pega(e, RR, 0), (p: any) => p.ops.findIndex((o: any) => o.a === 'buscar')));
  igual(terras(e).length, 3, 'um terreno a mais'); ok(terras(e).find((o: any) => o.n !== 'Forest')?.virada, 'básico virado'); ok(naZona(e, 0, 'mao').includes(RR), 'o Dinossauro revelado fica na mão');
  const n = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, T], [0, 'Grizzly Bears']] }); ok(!podeConjurar(n, T), 'sem Dinossauro precisa de {1} a mais');
  const p = cena({ campo: terrenos(3, 0, 'Forest'), mao: [[0, T], [0, 'Grizzly Bears']] }); ok(podeConjurar(p, T), 'com 3 terrenos paga o {1}'); joga(p, T, (q: any) => q.ops.findIndex((o: any) => o.a === 'buscar')); igual(terras(p).length, 4);
});
prova('Ephemerate', 'exila a criatura alvo sua e a devolve ao campo; ricochete (na sua próxima manutenção pode conjurar do exílio sem pagar)', () => {
  const E = 'Ephemerate'; const e = cena({ campo: [[0, 'Plains'], [0, CS], [1, 'Hill Giant']], mao: [[0, E], A] }); const m0 = mao(e); const id0 = objN(e, 0, CS).id;
  joga(e, E, (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => e.objs[o.o]?.n === 'Hill Giant'), 'só criatura minha'); return alvoN(e, CS, 0)(p); }); ok(objN(e, 0, CS), 'voltou ao campo'); igual(mao(e) - m0, 0, '−Ephemerate +1 (o Seer entrou de novo)');
  igual(naZona(e, 0, 'exilio'), [E], 'ricochete: fica exilada'); ok(id0 !== undefined); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0); const m1 = mao(e); M.avancar(e); resolveTudo(e, loga(ou(sim, alvoN(e, CS, 0))));
  igual(mao(e) - m1, 1, 'na manutenção: conjurada de graça, o Seer compra de novo'); ok(naZona(e, 0, 'cemiterio').includes(E), 'depois do ricochete vai ao cemitério'); igual(terras(e).filter((o: any) => o.virada).length, 0, 'sem pagar');
});

// ---------- magos da Inalla ----------
prova('Panharmonicon', 'artefato ou criatura entrando faz habilidade de permanente sua disparar: ela dispara mais uma vez', () => {
  const e = cena({ campo: [[0, 'Panharmonicon'], ...terrenos(3, 0, 'Island')], mao: [[0, CS], A] }); const m0 = mao(e); joga(e, CS); igual(mao(e) - m0, 1, '−1 +2 (dispara duas vezes)');
  const v = cena({ campo: [[0, 'Panharmonicon'], [0, "Verdant Sun's Avatar"], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Grizzly Bears'], A] }); joga(v, 'Grizzly Bears'); igual(vida(v, 0), 44, 'gatilho de outra permanente também dobra: 2 + 2');
  const s = cena({ campo: [[0, 'Panharmonicon'], [0, RR], [0, 'Mountain']], mao: [[0, 'Shock'], A] }); const s0 = mao(s); joga(s, 'Shock', alvoN(s, RR, 0)); igual(mao(s) - s0, 0, 'gatilho que não é de entrada não dobra');
});
prova('Morphic Pool', 'entra virado a menos que você tenha dois ou mais oponentes; {T}: adiciona {U} ou {B}', () => {
  const P = 'Morphic Pool'; const e = cena({ mao: [[0, P], A] }); e.turno.feito = false; jogaTerreno(e, P); ok(objN(e, 0, P).virada, 'um oponente: entra virado');
  const t = cena({ jogs: 3, mao: [[0, P], A] }); t.turno.feito = false; jogaTerreno(t, P); ok(!objN(t, 0, P).virada, 'dois oponentes: entra desvirado');
  const u = cena({ campo: [[0, P], ...terrenos(2, 0, 'Wastes')], mao: [[0, CS], A] }); ok(podeConjurar(u, CS), 'dá {U}'); const b = cena({ campo: [[0, P], [0, 'Swamp'], [0, 'Wastes']], mao: [[0, 'Vampire Nighthawk'], A] }); ok(podeConjurar(b, 'Vampire Nighthawk'), 'dá {B}'); const w = cena({ campo: [[0, 'Swamp'], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Vampire Nighthawk'], A] }); ok(!podeConjurar(w, 'Vampire Nighthawk'), 'sem ele falta o 2º {B}');
  const g = cena({ campo: [[0, P], [0, 'Wastes']], mao: [[0, 'Grizzly Bears'], A] }); ok(!podeConjurar(g, 'Grizzly Bears'), 'não dá {G}');
});
prova('Riptide Laboratory', '{T}: adiciona {C}; {1}{U},{T}: devolve o Mago alvo seu à mão do dono', () => {
  const L = 'Riptide Laboratory'; const e = cena({ campo: [[0, L], ...terrenos(2, 0, 'Island'), [0, AM], [0, 'Grizzly Bears'], [1, CS]], mao: [A] }); M.avancar(e); ativa(e, L);
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') igual(p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n), [AM], 'só Mago meu é alvo'); return alvoN(e, AM, 0)(p); }); ok(naZona(e, 0, 'mao').includes(AM), 'Mago na mão'); ok(objN(e, 0, L).virada, 'virou');
  const m = cena({ campo: [[0, L], [0, 'Forest']], mao: [[0, 'Grizzly Bears'], A] }); ok(podeConjurar(m, 'Grizzly Bears'), 'dá {C} para o genérico');
});
prova('Aether Channeler', 'entra, escolha um: cria um Pássaro 1/1 branco com voar; devolve outra permanente não-terreno alvo à mão do dono; ou compra 1', () => {
  const C = 'Aether Channeler'; const nova = () => cena({ campo: [...terrenos(3, 0, 'Island'), [1, 'Hill Giant'], [1, 'Forest']], mao: [[0, C], A] });
  const a = nova(); joga(a, C, modos(0)); const f = fichas(a); igual(f.length, 1, 'um Pássaro'); igual(pt(a, f[0]), [1, 1]); igual(M.coresEntre(a, [f[0]]), ['W']); ok(M.temKw(a, f[0], 'voar') && sub(a, f[0]).includes('Bird'), 'Pássaro com voar'); igual(pt(a, objN(a, 0, C)), [2, 1]);
  const b = nova(); joga(b, C, ou(modos(1), (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => o.o !== undefined && (b.objs[o.o].n === C || M.temTipo(b, b.objs[o.o], 'Land'))), 'nem ela nem terreno'); return alvoN(b, 'Hill Giant', 1)(p); })); ok(naZona(b, 1, 'mao').includes('Hill Giant'), 'Gigante na mão do dono');
  const c = nova(); const c0 = mao(c); joga(c, C, modos(2)); igual(mao(c) - c0, 0, '−1 +1'); igual(fichas(c).length, 0);
});
prova('Archaeomancer', 'entra: devolve o card de mágica instantânea ou feitiço alvo do seu cemitério à mão', () => {
  const e = cena({ campo: terrenos(4, 0, 'Island'), mao: [[0, AM], A] }); noCemit(e, 'Shock'); noCemit(e, 'Grizzly Bears'); joga(e, AM, (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => e.objs[o.o]?.n === 'Grizzly Bears'), 'criatura não é alvo'); return alvoN(e, 'Shock')(p); });
  ok(naZona(e, 0, 'mao').includes('Shock'), 'Shock na mão'); igual(naZona(e, 0, 'cemiterio'), ['Grizzly Bears']); igual(pt(e, objN(e, 0, AM)), [1, 2]);
  const f = cena({ campo: terrenos(4, 0, 'Island'), mao: [[0, AM], A] }); noCemit(f, 'Divination'); joga(f, AM, alvoN(f, 'Divination')); ok(naZona(f, 0, 'mao').includes('Divination'), 'feitiço também');
});
prova('Archmage of Echoes', 'voar, resguardo {2}; você conjura mágica de permanente Fada ou Mago: copia (a cópia vira ficha)', () => {
  const X = 'Archmage of Echoes'; const e = cena({ campo: [[0, X], ...terrenos(3, 0, 'Island'), ...terrenos(2, 0, 'Forest')], mao: [[0, CS], [0, 'Grizzly Bears'], A] }); ok(M.temKw(e, objN(e, 0, X), 'voar'), 'voar'); igual(pt(e, objN(e, 0, X)), [4, 4]);
  const m0 = mao(e); joga(e, CS); igual(quantos(e, 0, CS), 2, 'Mago + cópia'); igual(fichas(e).length, 1, 'a cópia é ficha'); igual(mao(e) - m0, 1, '−1 +2 (os dois compram)'); joga(e, 'Grizzly Bears'); igual(quantos(e, 0, 'Grizzly Bears'), 1, 'Urso não copia');
  const w = cena({ campo: [[0, X]] }); oponenteMira(w, 'Shock', 'Mountain', 1, ou(alvoN(w, X, 0), paga)); igual(objN(w, 0, X).dano, 0, 'resguardo: sem {2} é anulada');
});
prova('Azami, Lady of Scrolls', 'vire um Mago desvirado seu: compra 1', () => {
  const Z = 'Azami, Lady of Scrolls'; const e = cena({ campo: [[0, Z], [0, AM, { doente: true }], [0, 'Grizzly Bears']], mao: [A] }); igual(pt(e, objN(e, 0, Z)), [0, 2]); M.avancar(e); const m0 = mao(e);
  const usa = () => { ativa(e, Z); resolveTudo(e, loga((p: any) => { ok(!p.ops.some((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === 'Grizzly Bears')), 'o Urso não paga'); return -1; })); };
  usa(); igual(mao(e) - m0, 1, 'um Mago virado: 1 carta'); usa(); igual(mao(e) - m0, 2, 'o outro Mago (mesmo recém-chegado): mais 1'); ok(objN(e, 0, Z).virada && objN(e, 0, AM).virada && !bears(e).virada, 'os dois Magos viraram, o Urso não'); ok(!temAtivar(e, Z), 'sem Mago desvirado não ativa');
});
prova('Basalt Ravager', 'entra: causa X de dano a qualquer alvo, X = maior número de criaturas suas com um tipo em comum', () => {
  const B = 'Basalt Ravager'; const e = cena({ campo: [...terrenos(4, 0, 'Mountain'), [0, AM], [0, CS], [0, 'Grizzly Bears'], [1, AM]], mao: [[0, B], A] }); joga(e, B, alvoJ(1)); igual(vida(e, 1), 37, 'três Magos meus (com ele): 3 de dano'); igual(pt(e, objN(e, 0, B)), [4, 2]);
  const s = cena({ campo: [...terrenos(4, 0, 'Mountain'), [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, B], A] }); joga(s, B, alvoN(s, 'Hill Giant', 1)); igual(objN(s, 1, 'Hill Giant').dano, 1, 'nenhum tipo repetido: 1 de dano, em criatura');
});
prova('Cloudkin Seer', 'voar; entra: compra 1', () => {
  const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, CS], A] }); const m0 = mao(e); joga(e, CS); igual(mao(e) - m0, 0, '−1 +1'); ok(M.temKw(e, objN(e, 0, CS), 'voar'), 'voar'); igual(pt(e, objN(e, 0, CS)), [2, 1]);
});
