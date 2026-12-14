// src/motor/testes/prova/banco30-lote45.test.ts — T69 lote 45: banco de 30 por frequência (anjos e demônios da Kaalia que faltavam: Reya
// Dawnbringer, Rune-Scarred Demon, Vilis, Rakdos Patron of Chaos, Demonic Counsel, Avacyn Angel of Horror; dinossauros: Progenitor's Icon, The
// Skullspore Nexus, Apex Altisaur, Atzocan Seer, Bonehoard Dracosaur, Curious Altisaur, Earthshaker Dreadmaw, Ghalta and Mavren, Ghalta Primal
// Hunger, Ghalta Stampede Tyrant, Gishath, Hulking Raptor, Kinjalli's Sunwing, Marauding Raptor, Otepec Huntmaster, Quartzwood Crasher, Regal
// Behemoth, Regisaur Alpha, Ripjaw Raptor, Temple Altisaur, Thrashing Brontodon, Topiary Stomper, Trumpeting Carnosaur).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes (terreno básico).
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1. Dinossauros "de apoio": Ripjaw Raptor (4/5), Thrashing Brontodon (3/4), Colossal Dreadmaw (6/6 atropelar).
import { appendFileSync } from 'node:fs';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG45;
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

const naoPaga = (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1;
const RR = 'Ripjaw Raptor', TB = 'Thrashing Brontodon', CD = 'Colossal Dreadmaw';
const terras = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && M.temTipo(e, o, 'Land'));
const sub = (e: any, o: any) => M.dadoDe(e, o).sub || [];
/** em pergunta que não é de prioridade nem de alvo/sim-não, escolhe a primeira opção com um dos nomes; sem nenhuma, 'pronto' */
const escolhe = (e: any, ...ns: string[]) => (p: any) => { if (['acao', 'alvo', 'talvez', 'modo', 'bloquear', 'atacar'].includes(p.tipo)) return -1; const k = p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && ns.includes(e.objs[i]?.n) && e.objs[i].zona !== 'campo')); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };

// ---------- anjos e demônios da Kaalia (resto) ----------
prova('Reya Dawnbringer', 'voar; no início da sua manutenção, você pode devolver a carta de criatura alvo do seu cemitério ao campo', () => {
  const R = 'Reya Dawnbringer'; const e = cena({ campo: [[0, R]] }); noCemit(e, 'Hill Giant'); noCemit(e, 'Shock'); ok(M.temKw(e, objN(e, 0, R), 'voar'), 'voar'); igual(pt(e, objN(e, 0, R)), [4, 6]);
  semAtacar(e); doOponente(e, 'compra'); ok(naZona(e, 0, 'cemiterio').includes('Hill Giant'), 'na manutenção do oponente nada');
  const f = ou(sim, (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => e.objs[o.o]?.n === 'Shock'), 'só carta de criatura é alvo'); return alvoN(e, 'Hill Giant')(p); });
  andaAte(e, 'manutencao', loga(f)); igual(e.turno.ativo, 0, 'minha manutenção'); andaAte(e, 'compra', loga(f)); ok(objN(e, 0, 'Hill Giant'), 'Gigante de volta ao campo'); igual(naZona(e, 0, 'cemiterio'), ['Shock']);
});
prova('Rune-Scarred Demon', 'voar; entra: procura qualquer carta no grimório e põe na mão', () => {
  const D = 'Rune-Scarred Demon'; const e = cena({ campo: terrenos(7, 0, 'Swamp'), mao: [[0, D], A] }); noGrim(e, 'Wastes'); const alvo = e.por(0, 'Shock', { zona: 'grimorio' }); noGrim(e, 'Wastes'); const g0 = e.jogs[0].zonas.grimorio.length;
  joga(e, D, pega(e, 'Shock')); ok(naZona(e, 0, 'mao').includes('Shock'), 'a carta procurada na mão: ' + naZona(e, 0, 'mao')); igual(alvo.zona, 'mao'); igual(e.jogs[0].zonas.grimorio.length, g0 - 1); ok(M.temKw(e, objN(e, 0, D), 'voar'), 'voar'); igual(pt(e, objN(e, 0, D)), [6, 6]);
});
prova('Vilis, Broker of Blood', 'voar; {B}, pague 2 de vida: criatura alvo −1/−1 até o fim do turno; sempre que você perde vida, compra essa quantidade', () => {
  const V = 'Vilis, Broker of Blood'; const e = cena({ campo: [[0, V], [0, 'Swamp'], [1, 'Llanowar Elves']], mao: [A] }); M.avancar(e); const m0 = mao(e); ativa(e, V); resolveTudo(e, loga(alvoN(e, 'Llanowar Elves', 1)));
  igual(vida(e, 0), 38, 'pagou 2 de vida'); ok(naZona(e, 1, 'cemiterio').includes('Llanowar Elves'), '1/1 com −1/−1 morre'); igual(mao(e) - m0, 2, 'perdeu 2: compra 2'); ok(M.temKw(e, objN(e, 0, V), 'voar'), 'voar'); igual(pt(e, objN(e, 0, V)), [8, 8]);
  const g = cena({ campo: [[0, V], [0, 'Swamp'], [1, 'Hill Giant']], mao: [A] }); M.avancar(g); ativa(g, V); resolveTudo(g, alvoN(g, 'Hill Giant', 1)); igual(pt(g, objN(g, 1, 'Hill Giant')), [2, 2], '−1/−1');
  const d = cena({ campo: [[0, V]] }); const d0 = mao(d); oponenteMira(d, 'Lightning Bolt', 'Mountain', 1, alvoJ(0)); igual(vida(d, 0), 37); igual(mao(d) - d0, 3, 'dano é perda de vida: compra 3');
  const o = cena({ campo: [[0, V]] }); M.avancar(o); const o0 = mao(o); M.ganharVida(o, 0, 3); segue(o); resolveTudo(o); igual(mao(o) - o0, 0, 'ganhar vida não compra');
});
prova('Rakdos, Patron of Chaos', 'voar, atropelar; no início da sua etapa final, o oponente alvo pode sacrificar duas permanentes não-terreno e não-ficha; se não, você compra duas', () => {
  const R = 'Rakdos, Patron of Chaos'; const base: any[] = [[0, R], [1, 'Sol Ring'], [1, 'Hill Giant'], [1, 'Forest']];
  const n = cena({ campo: base }); ok(M.temKw(n, objN(n, 0, R), 'voar') && M.temKw(n, objN(n, 0, R), 'atropelar'), 'voar e atropelar'); igual(pt(n, objN(n, 0, R)), [6, 6]); semAtacar(n); const n0 = mao(n); passoFinal(n, ou(alvoJ(1), naoPaga));
  igual(mao(n) - n0, 2, 'não sacrificou: compro duas'); ok(objN(n, 1, 'Sol Ring') && objN(n, 1, 'Hill Giant'), 'as permanentes ficam');
  const s = cena({ campo: base }); semAtacar(s); const s0 = mao(s); passoFinal(s, ou(alvoJ(1), paga)); igual(mao(s) - s0, 0, 'sacrificou: não compro'); igual(naZona(s, 1, 'cemiterio').sort(), ['Hill Giant', 'Sol Ring'], 'as duas não-terreno sacrificadas'); ok(objN(s, 1, 'Forest'), 'terreno não conta');
  const u = cena({ campo: [[0, R], [1, 'Sol Ring'], [1, 'Forest']] }); semAtacar(u); const u0 = mao(u); passoFinal(u, ou(alvoJ(1), paga)); igual(mao(u) - u0, 2, 'só uma permanente: não dá para sacrificar duas, compro duas'); ok(objN(u, 1, 'Sol Ring'), 'e nada é sacrificado');
});
prova('Demonic Counsel', 'procura um card de Demônio e põe na mão; delírio (4+ tipos no cemitério): procura qualquer card', () => {
  const C = 'Demonic Counsel', D = 'Rune-Scarred Demon'; const e = cena({ campo: terrenos(2, 0, 'Swamp'), mao: [[0, C], A] }); noGrim(e, D); noGrim(e, 'Hill Giant'); let viu = false;
  joga(e, C, (p: any) => { const k = pega(e, D)(p); if (k >= 0) { viu = true; ok(!p.ops.some((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === 'Hill Giant')), 'sem delírio só Demônio'); } return k; });
  ok(viu, 'ofereceu o Demônio'); ok(naZona(e, 0, 'mao').includes(D), 'Demônio na mão'); ok(!naZona(e, 0, 'mao').includes('Hill Giant'));
  const d = cena({ campo: terrenos(2, 0, 'Swamp'), mao: [[0, C], A] }); noGrim(d, D); noGrim(d, 'Hill Giant'); for (const n of ['Grizzly Bears', 'Shock', 'Forest', 'Sol Ring']) noCemit(d, n);
  joga(d, C, pega(d, 'Hill Giant')); ok(naZona(d, 0, 'mao').includes('Hill Giant'), 'delírio: qualquer card');
});
reprovada('Avacyn, Angel of Horror', 'voar, toque mortífero; ela ou outra criatura não-ficha sua morre: volta ao campo sob seu controle no início da próxima etapa final', 'meu Grizzly Bears morre (Murder) na principal e continua no cemitério depois da etapa final do mesmo turno: o gatilhoAtrasado de fase final (mover doEvento de cemiterio para campo) não dispara. Mesmo defeito da Liesa, Forgotten Archangel (lote 44). PROVADO: voar, toque mortífero e 8/8', () => {
  const V = 'Avacyn, Angel of Horror'; const e = cena({ campo: [[0, V], [0, 'Grizzly Bears'], ...terrenos(3, 0, 'Swamp')], mao: [[0, 'Murder'], A] }); ok(M.temKw(e, objN(e, 0, V), 'voar') && M.temKw(e, objN(e, 0, V), 'toqueMortifero'), 'voar e toque mortífero'); igual(pt(e, objN(e, 0, V)), [8, 8]);
  joga(e, 'Murder', alvoN(e, 'Grizzly Bears', 0)); ok(naZona(e, 0, 'cemiterio').includes('Grizzly Bears'), 'Urso no cemitério por enquanto'); semAtacar(e); passoFinal(e); ok(bears(e), 'Urso volta ao campo na etapa final'); ok(!naZona(e, 0, 'cemiterio').includes('Grizzly Bears'));
  const a = cena({ campo: [[0, V], ...terrenos(3, 0, 'Swamp')], mao: [[0, 'Murder'], [0, 'Grizzly Bears']] }); joga(a, 'Murder', alvoN(a, V, 0)); ok(naZona(a, 0, 'cemiterio').includes(V), 'ela morre'); passoFinal(a); ok(objN(a, 0, V), 'ela mesma volta');
});

// ---------- dinossauros ----------
prova("Progenitor's Icon", 'ao entrar escolha um tipo de criatura; {T}: um mana de qualquer cor; {T}: a próxima mágica do tipo neste turno pode ser conjurada como se tivesse lampejo', () => {
  const I = "Progenitor's Icon", K = "Kinjalli's Sunwing"; const e = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, I], [0, RR], A] }); joga(e, I, tipoEsc(/Dinosaur/)); igual(objN(e, 0, I).escolha, { tipo: 'Dinosaur' });
  const m = cena({ campo: [[0, I, esc('Dinosaur')], ...terrenos(2, 0, 'Wastes')], mao: [[0, K], A] }); ok(podeConjurar(m, K), 'o Ícone dá o {W}'); const s = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, K], A] }); ok(!podeConjurar(s, K), 'sem ele não há branco');
  const l = cena({ campo: [[0, I, esc('Dinosaur')], ...terrenos(4, 0, 'Forest')], mao: [[0, RR], [0, 'Grizzly Bears']] }); turnoDele(l); ok(!temOp(l, 'conjurar', RR), 'antes de ativar: sem lampejo'); ativa(l, I); resolveTudo(l);
  ok(temOp(l, 'conjurar', RR), 'Dinossauro como se tivesse lampejo'); ok(!temOp(l, 'conjurar', 'Grizzly Bears'), 'o Urso não'); conj(l, RR); resolveTudo(l); ok(objN(l, 0, RR), 'entrou no turno dele');
});
prova('The Skullspore Nexus', 'custa {X} a menos (X = maior poder entre suas criaturas); criaturas não-ficha suas morrem: cria um Fungo Dinossauro verde com P/R base = poder total delas; {2},{T}: dobra o poder da criatura alvo', () => {
  const N = 'The Skullspore Nexus'; const c = cena({ campo: [...terrenos(5, 0, 'Forest'), [0, 'Hill Giant'], [0, 'Grizzly Bears']], mao: [[0, N], A] }); ok(podeConjurar(c, N), 'maior poder 3: custa {3}{G}{G}');
  const x = cena({ campo: [...terrenos(4, 0, 'Forest'), [0, 'Hill Giant'], [0, 'Grizzly Bears']], mao: [[0, N], A] }); ok(!podeConjurar(x, N), 'com 4 terrenos não (não soma os poderes)');
  const e = cena({ campo: [[0, N], [0, 'Hill Giant'], ...terrenos(3, 0, 'Swamp')], mao: [[0, 'Murder'], A] }); joga(e, 'Murder', alvoN(e, 'Hill Giant', 0)); const f = fichas(e); igual(f.length, 1, 'uma ficha'); igual(pt(e, f[0]), [3, 3], 'P/R = poder da que morreu');
  igual(M.coresEntre(e, [f[0]]), ['G']); ok(['Fungus', 'Dinosaur'].every(t => sub(e, f[0]).includes(t)), 'Fungo Dinossauro: ' + sub(e, f[0]));
  const d = cena({ campo: [[0, N], [0, 'Hill Giant'], ...terrenos(2, 0, 'Wastes')], mao: [A] }); M.avancar(d); ativa(d, N); resolveTudo(d, alvoN(d, 'Hill Giant', 0)); igual(pt(d, objN(d, 0, 'Hill Giant')), [6, 3], 'poder dobrado'); ok(objN(d, 0, N).virada, 'virou');
  const o = cena({ campo: [[0, N], [1, 'Hill Giant'], ...terrenos(3, 0, 'Swamp')], mao: [[0, 'Murder'], A] }); joga(o, 'Murder', alvoN(o, 'Hill Giant', 1)); igual(fichas(o).length, 0, 'criatura do oponente morrendo: nada');
});
prova('Apex Altisaur', 'entra: luta com até uma criatura alvo que você não controla; enfurecer (recebe dano): luta de novo', () => {
  const X = 'Apex Altisaur'; const e = cena({ campo: [...terrenos(9, 0, 'Forest'), [1, 'Hill Giant'], [1, 'Grizzly Bears'], [1, 'Llanowar Elves'], [0, 'Serra Angel']], mao: [[0, X], A] });
  joga(e, X, (p: any) => { if (p.tipo !== 'alvo') return -1; ok(!p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].ctrl === 0), 'só criatura que não controlo'); return p.ops.findIndex((o: any) => o.o !== undefined); });
  igual(criaturas(e, 1), [], 'as três morrem em cadeia (cada dano recebido dispara outra luta)'); igual(objN(e, 0, X).dano, 6, '3 + 2 + 1 de dano'); igual(pt(e, objN(e, 0, X)), [10, 10]); ok(objN(e, 0, 'Serra Angel'), 'a minha intacta');
});
prova('Atzocan Seer', '{T}: um mana de qualquer cor; sacrifique: devolve o card de Dinossauro alvo do seu cemitério à mão', () => {
  const S = 'Atzocan Seer', K = "Kinjalli's Sunwing"; const m = cena({ campo: [[0, S], ...terrenos(2, 0, 'Wastes')], mao: [[0, K], A] }); ok(podeConjurar(m, K), 'dá o {W}'); igual(pt(m, objN(m, 0, S)), [2, 3]);
  const e = cena({ campo: [[0, S]], mao: [A] }); noCemit(e, RR); noCemit(e, 'Grizzly Bears'); M.avancar(e); ativa(e, S); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => e.objs[o.o]?.n === 'Grizzly Bears'), 'só Dinossauro'); return alvoN(e, RR)(p); });
  ok(naZona(e, 0, 'mao').includes(RR), 'Dinossauro na mão'); ok(naZona(e, 0, 'cemiterio').includes(S), 'ela foi sacrificada'); ok(naZona(e, 0, 'cemiterio').includes('Grizzly Bears'));
});
prova('Bonehoard Dracosaur', 'voar, iniciativa; sua manutenção: exila as duas do topo, pode jogá-las neste turno; terreno exilado: Dinossauro 3/1 vermelho; não-terreno: Tesouro', () => {
  const B = 'Bonehoard Dracosaur'; const e = cena({ campo: [[0, B]] }); ok(M.temKw(e, objN(e, 0, B), 'voar') && M.temKw(e, objN(e, 0, B), 'primeiroAtaque'), 'voar e iniciativa'); igual(pt(e, objN(e, 0, B)), [5, 5]);
  noGrim(e, 'Wastes'); noGrim(e, 'Forest'); noGrim(e, 'Grizzly Bears'); semAtacar(e); meuProximo(e, 'principal1'); M.avancar(e);
  const f = fichas(e); igual(tesouros(e).length, 1, 'não-terreno: um Tesouro'); const d = f.filter((o: any) => o.n !== 'Treasure'); igual(d.length, 1, 'terreno: um Dinossauro'); igual(pt(e, d[0]), [3, 1]); igual(M.coresEntre(e, [d[0]]), ['R']); ok(sub(e, d[0]).includes('Dinosaur'), 'Dinossauro');
  igual(naZona(e, 0, 'exilio').sort(), ['Forest', 'Grizzly Bears'], 'as duas do topo exiladas'); jogaTerreno(e, 'Forest'); ok(objN(e, 0, 'Forest'), 'terreno jogado do exílio'); joga(e, 'Grizzly Bears'); ok(bears(e), 'Urso conjurado do exílio (Floresta + Tesouro)');
  const o = cena({ campo: [[0, B]] }); semAtacar(o); doOponente(o, 'compra'); igual(naZona(o, 0, 'exilio'), [], 'na manutenção do oponente nada');
});
prova('Curious Altisaur', 'alcance, vigilância; Dinossauro seu causa dano de combate a jogador: compra 1', () => {
  const C = 'Curious Altisaur'; const e = cena({ campo: [[0, C], [0, TB], [0, 'Grizzly Bears']] }); ok(M.temKw(e, objN(e, 0, C), 'alcance') && M.temKw(e, objN(e, 0, C), 'vigilancia'), 'alcance e vigilância'); const m0 = mao(e);
  ataca(e, [C, TB, 'Grizzly Bears']); igual(mao(e) - m0, 2, 'dois Dinossauros causaram dano: 2 cartas (o Urso não)'); ok(!objN(e, 0, C).virada, 'vigilância: não vira'); igual(vida(e, 1), 40 - pt(e, objN(e, 0, C))[0] - 3 - 2);
});
prova('Earthshaker Dreadmaw', 'atropelar; entra: compra 1 para cada outro Dinossauro seu', () => {
  const D = 'Earthshaker Dreadmaw'; const e = cena({ campo: [...terrenos(6, 0, 'Forest'), [0, RR], [0, TB], [0, 'Grizzly Bears'], [1, CD]], mao: [[0, D], A] }); const m0 = mao(e); joga(e, D); igual(mao(e) - m0, 1, '−1 +2 (dois outros Dinossauros meus)');
  ok(M.temKw(e, objN(e, 0, D), 'atropelar'), 'atropelar'); igual(pt(e, objN(e, 0, D)), [6, 6]);
});
prova('Ghalta and Mavren', 'atropelar; sempre que você ataca, escolha: Dinossauro X/X verde atropelar virado e atacando (X = maior poder entre as outras atacantes) ou X Vampiros 1/1 brancos com vínculo (X = nº das outras atacantes)', () => {
  const G = 'Ghalta and Mavren'; const e = cena({ campo: [[0, G], [0, 'Hill Giant'], [0, 'Grizzly Bears']] }); ok(M.temKw(e, objN(e, 0, G), 'atropelar'), 'atropelar'); igual(pt(e, objN(e, 0, G)), [12, 12]);
  ataca(e, [G, 'Hill Giant', 'Grizzly Bears'], modos(0)); const f = fichas(e); igual(f.length, 1, 'um Dinossauro'); igual(pt(e, f[0]), [3, 3], 'X = 3 (o Gigante; ela mesma não conta)'); igual(M.coresEntre(e, [f[0]]), ['G']);
  ok(M.temKw(e, f[0], 'atropelar') && sub(e, f[0]).includes('Dinosaur') && f[0].virada, 'Dinossauro atropelar virado'); igual(vida(e, 1), 40 - 12 - 3 - 2 - 3, 'a ficha entra atacando');
  const v = cena({ campo: [[0, G], [0, 'Hill Giant'], [0, 'Grizzly Bears']] }); ataca(v, [G, 'Hill Giant', 'Grizzly Bears'], modos(1)); const w = fichas(v); igual(w.length, 2, 'dois Vampiros (duas outras atacantes)'); igual(pt(v, w[0]), [1, 1]); igual(M.coresEntre(v, [w[0]]), ['W']);
  ok(M.temKw(v, w[0], 'vinculoVida') && sub(v, w[0]).includes('Vampire'), 'Vampiro com vínculo'); igual(vida(v, 1), 40 - 17, 'os Vampiros não atacam');
  const s = cena({ campo: [[0, G], [0, 'Hill Giant']] }); ataca(s, ['Hill Giant'], modos(0)); igual(fichas(s).length, 1, 'dispara mesmo sem ela atacar'); igual(vida(s, 1), 34, 'Gigante 3 + ficha 3/3');
});
prova('Ghalta, Primal Hunger', 'custa {X} a menos, X = poder total das suas criaturas; atropelar', () => {
  const G = 'Ghalta, Primal Hunger'; const a = cena({ campo: [...terrenos(2, 0, 'Forest'), [0, CD], [0, 'Hill Giant'], [0, 'Grizzly Bears'], [1, CD]], mao: [[0, G], A] }); ok(podeConjurar(a, G), 'poder 11: sobra {G}{G}');
  joga(a, G); ok(objN(a, 0, G) && M.temKw(a, objN(a, 0, G), 'atropelar'), 'entrou e atropela'); igual(pt(a, objN(a, 0, G)), [12, 12]);
  const b = cena({ campo: [...terrenos(6, 0, 'Forest'), [0, 'Hill Giant'], [0, 'Grizzly Bears'], [1, CD]], mao: [[0, G], A] }); ok(!podeConjurar(b, G), 'poder 5: custa 7, com 6 não (as do oponente não contam)');
  const c = cena({ campo: [...terrenos(7, 0, 'Forest'), [0, 'Hill Giant'], [0, 'Grizzly Bears']], mao: [[0, G], A] }); ok(podeConjurar(c, G), 'com 7 sim');
});
prova('Ghalta, Stampede Tyrant', 'atropelar; entra: põe qualquer número de cards de criatura da mão no campo', () => {
  const G = 'Ghalta, Stampede Tyrant'; const e = cena({ campo: terrenos(8, 0, 'Forest'), mao: [[0, G], [0, 'Hill Giant'], [0, 'Grizzly Bears'], [0, 'Shock']] }); joga(e, G, ou(sim, escolhe(e, 'Hill Giant', 'Grizzly Bears')));
  ok(objN(e, 0, 'Hill Giant') && bears(e), 'as duas criaturas da mão no campo'); ok(naZona(e, 0, 'mao').includes('Shock'), 'o Shock fica'); ok(M.temKw(e, objN(e, 0, G), 'atropelar'), 'atropelar'); igual(pt(e, objN(e, 0, G)), [12, 12]); igual(terras(e).filter((o: any) => !o.virada).length, 0, 'sem pagar por elas');
});
prova("Gishath, Sun's Avatar", 'vigilância, atropelar, ímpeto; causa dano de combate a jogador: revela essa quantidade do topo, põe os Dinossauros no campo e o resto no fundo', () => {
  const G = "Gishath, Sun's Avatar"; const e = cena({ campo: [[0, G, { doente: true }]] }); ok(['vigilancia', 'atropelar', 'pressa'].every(k => M.temKw(e, objN(e, 0, G), k)), 'vigilância, atropelar, ímpeto');
  noGrim(e, RR); noGrim(e, 'Hill Giant'); noGrim(e, TB); const g0 = e.jogs[0].zonas.grimorio.length; ataca(e, [G], ou(sim, escolhe(e, RR, TB))); igual(vida(e, 1), 33, 'ímpeto: ataca no turno em que entrou; 7 de dano');
  ok(objN(e, 0, RR) && objN(e, 0, TB), 'os dois Dinossauros no campo'); ok(!objN(e, 0, 'Hill Giant'), 'o Gigante não'); const g = naZona(e, 0, 'grimorio'); igual(g.length, g0 - 2); ok(g.includes('Hill Giant'), 'Gigante no grimório');
  ok(!objN(e, 0, G).virada, 'vigilância');
});
prova('Hulking Raptor', 'resguardo {2}; no início da sua 1ª fase principal, adiciona {G}{G}', () => {
  const H = 'Hulking Raptor'; const e = cena({ campo: [[0, H]], mao: [[0, 'Grizzly Bears']] }); igual(pt(e, objN(e, 0, H)), [5, 3]); semAtacar(e); meuProximo(e, 'principal1'); ok(podeConjurar(e, 'Grizzly Bears'), '{G}{G} na reserva paga o Urso sem terreno'); joga(e, 'Grizzly Bears'); ok(bears(e), 'Urso entrou');
  const w = cena({ campo: [[0, H]] }); oponenteMira(w, 'Shock', 'Mountain', 1, ou(alvoN(w, H, 0), paga)); igual(objN(w, 0, H).dano, 0, 'sem {2}: anulada'); ok(naZona(w, 1, 'cemiterio').includes('Shock'));
  const p = cena({ campo: [[0, H]] }); oponenteMira(p, 'Shock', 'Mountain', 3, ou(alvoN(p, H, 0), paga)); igual(objN(p, 0, H).dano, 2, 'pagou {2}: resolve');
});
prova("Kinjalli's Sunwing", 'voar; criaturas dos oponentes entram viradas', () => {
  const K = "Kinjalli's Sunwing"; const e = cena({ campo: [[0, K], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Grizzly Bears'], A] }); ok(M.temKw(e, objN(e, 0, K), 'voar'), 'voar'); igual(pt(e, objN(e, 0, K)), [2, 3]); joga(e, 'Grizzly Bears'); ok(!bears(e).virada, 'a minha entra desvirada');
  const o = cena({ campo: [[0, K]] }); oponenteMira(o, 'Grizzly Bears', 'Forest', 2, () => -1); ok(bears(o, 1), 'Urso do oponente entrou'); ok(bears(o, 1).virada, 'virado');
  const a = cena({ campo: [[0, K]] }); oponenteMira(a, 'Sol Ring', 'Forest', 1, () => -1); ok(objN(a, 1, 'Sol Ring') && !objN(a, 1, 'Sol Ring').virada, 'artefato não');
});
prova('Marauding Raptor', 'suas mágicas de criatura custam {1} a menos; outra criatura sua entra: 2 de dano nela; se for Dinossauro, o Raptor ganha +2/+0 até o fim do turno', () => {
  const R = 'Marauding Raptor'; const e = cena({ campo: [[0, R], ...terrenos(3, 0, 'Mountain')], mao: [[0, 'Hill Giant'], A] }); igual(pt(e, objN(e, 0, R)), [2, 3]); ok(podeConjurar(e, 'Hill Giant'), '{3}{R} sai por 3'); joga(e, 'Hill Giant');
  igual(objN(e, 0, 'Hill Giant').dano, 2, '2 de dano na que entrou'); igual(pt(e, objN(e, 0, R)), [2, 3], 'não-Dinossauro: sem bônus');
  const d = cena({ campo: [[0, R], ...terrenos(3, 0, 'Forest')], mao: [[0, RR], A] }); const d0 = mao(d); joga(d, RR); igual(objN(d, 0, RR).dano, 2); igual(pt(d, objN(d, 0, R)), [4, 3], 'Dinossauro: +2/+0'); igual(mao(d) - d0, 0, 'e o Ripjaw enfurece (compra 1)');
  const o = cena({ campo: [[0, R]] }); oponenteMira(o, 'Grizzly Bears', 'Forest', 2, () => -1); ok(bears(o, 1) && bears(o, 1).dano === 0, 'criatura do oponente: nada (e sem desconto)');
  const s = cena({ campo: [[0, R], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Sol Ring'], [0, 'Hill Giant']] }); M.avancar(s); ok(!temOp(s, 'conjurar', 'Hill Giant'), 'sem vermelho não sai');
});
prova('Otepec Huntmaster', 'suas mágicas de Dinossauro custam {1} a menos; {T}: o Dinossauro alvo ganha ímpeto até o fim do turno', () => {
  const H = 'Otepec Huntmaster'; const e = cena({ campo: [[0, H], [0, 'Forest'], [0, 'Forest'], [0, 'Mountain'], [1, 'Hill Giant']], mao: [[0, RR], [0, 'Hill Giant']] }); M.avancar(e); ok(temOp(e, 'conjurar', RR), 'Dinossauro {2}{G}{G} sai por 3'); ok(!temOp(e, 'conjurar', 'Hill Giant'), 'o Gigante não tem desconto');
  joga(e, RR); ativa(e, H); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => o.o !== undefined && ['Hill Giant', H].includes(e.objs[o.o].n)), 'só Dinossauro é alvo'); return alvoN(e, RR, 0)(p); });
  ok(M.temKw(e, objN(e, 0, RR), 'pressa'), 'ímpeto'); ataca(e, [RR]); igual(vida(e, 1), 36, 'ataca no turno em que entrou');
});
prova('Quartzwood Crasher', 'atropelar; uma ou mais criaturas suas com atropelar causam dano de combate a um jogador: cria um Dinossauro Fera X/X verde com atropelar, X = dano causado por elas', () => {
  const Q = 'Quartzwood Crasher'; const e = cena({ campo: [[0, Q], [0, CD], [0, 'Grizzly Bears']] }); ok(M.temKw(e, objN(e, 0, Q), 'atropelar'), 'atropelar'); igual(pt(e, objN(e, 0, Q)), [6, 6]); ataca(e, [Q, CD, 'Grizzly Bears']);
  const f = fichas(e); igual(f.length, 1, 'uma ficha só'); igual(pt(e, f[0]), [12, 12], '6 + 6 (o Urso não tem atropelar)'); igual(M.coresEntre(e, [f[0]]), ['G']); ok(M.temKw(e, f[0], 'atropelar') && ['Dinosaur', 'Beast'].every(t => sub(e, f[0]).includes(t)), 'Dinossauro Fera com atropelar'); igual(vida(e, 1), 26);
  const s = cena({ campo: [[0, Q], [0, 'Grizzly Bears']] }); ataca(s, ['Grizzly Bears']); igual(fichas(s).length, 0, 'só criatura sem atropelar: nada');
});
prova('Regal Behemoth', 'atropelar; entra: você vira o monarca; virar terreno para mana sendo monarca: um mana a mais de qualquer cor', () => {
  const B = 'Regal Behemoth'; const e = cena({ campo: terrenos(8, 0, 'Forest'), mao: [[0, B], [0, 'Hill Giant'], A] }); joga(e, B); ok(M.temKw(e, objN(e, 0, B), 'atropelar'), 'atropelar'); igual(pt(e, objN(e, 0, B)), [5, 5]);
  igual(terras(e).filter((o: any) => !o.virada).length, 2, 'sobram 2 Florestas'); ok(podeConjurar(e, 'Hill Giant'), '2 Florestas dão 4 manas, com vermelho'); joga(e, 'Hill Giant'); ok(objN(e, 0, 'Hill Giant'), 'Gigante entrou');
  semAtacar(e); const m0 = mao(e); passoFinal(e); igual(mao(e) - m0, 1, 'monarca: compra 1 na etapa final');
  const s = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, 'Hill Giant'], A] }); ok(!podeConjurar(s, 'Hill Giant'), 'sem ser monarca não');
});
prova('Regisaur Alpha', 'outros Dinossauros seus têm ímpeto; entra: cria um Dinossauro 3/3 verde com atropelar', () => {
  const R = 'Regisaur Alpha'; const e = cena({ campo: [[0, 'Mountain'], [0, 'Forest'], ...terrenos(3, 0, 'Wastes'), [0, 'Grizzly Bears', { doente: true }]], mao: [[0, R]] }); joga(e, R); const f = fichas(e); igual(f.length, 1, 'uma ficha'); igual(pt(e, f[0]), [3, 3]); igual(M.coresEntre(e, [f[0]]), ['G']);
  ok(M.temKw(e, f[0], 'atropelar') && sub(e, f[0]).includes('Dinosaur'), 'Dinossauro com atropelar'); ok(M.temKw(e, f[0], 'pressa'), 'a ficha tem ímpeto'); ok(!M.temKw(e, objN(e, 0, R), 'pressa'), 'ele mesmo não'); ok(!M.temKw(e, bears(e), 'pressa'), 'o Urso não'); igual(pt(e, objN(e, 0, R)), [4, 4]);
  ate(e, 'atacar'); igual(e.perg.ops.filter((o: any) => o.a === 'atacar').map((o: any) => e.objs[o.id].n).filter((n: string, i: number, a: string[]) => a.indexOf(n) === i), [f[0].n], 'só a ficha pode atacar'); atacaCom(e, f[0]); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 37);
});
prova('Ripjaw Raptor', 'enfurecer: sempre que recebe dano, compra 1', () => {
  const e = cena({ campo: [[0, RR], ...terrenos(2, 0, 'Mountain')], mao: [[0, 'Shock'], [0, 'Shock'], A] }); igual(pt(e, objN(e, 0, RR)), [4, 5]); const m0 = mao(e); joga(e, 'Shock', alvoN(e, RR, 0)); igual(mao(e) - m0, 0, '−Shock +1'); joga(e, 'Shock', alvoN(e, RR, 0)); igual(mao(e) - m0, 0, 'de novo');
  const b = cena({ campo: [[0, RR], [1, 'Hill Giant']] }); const b0 = mao(b); ate(b, 'atacar'); atacaCom(b, objN(b, 0, RR)); fecha(b, 'atacar'); andaAte(b, 'principal2', (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1);
  igual(mao(b) - b0, 1, 'dano de combate do bloqueador também'); igual(vida(b, 1), 40);
});
prova('Temple Altisaur', 'fonte causaria dano a outro Dinossauro seu: previne tudo menos 1', () => {
  const T = 'Temple Altisaur'; const e = cena({ campo: [[0, T], [0, CD], [0, 'Hill Giant'], ...terrenos(3, 0, 'Mountain')], mao: [[0, 'Lightning Bolt'], [0, 'Lightning Bolt'], [0, 'Lightning Bolt'], A] }); igual(pt(e, objN(e, 0, T)), [3, 4]);
  joga(e, 'Lightning Bolt', alvoN(e, CD, 0)); igual(objN(e, 0, CD).dano, 1, 'outro Dinossauro: só 1'); joga(e, 'Lightning Bolt', alvoN(e, T, 0)); igual(objN(e, 0, T).dano, 3, 'ele mesmo leva tudo');
  joga(e, 'Lightning Bolt', alvoN(e, 'Hill Giant', 0)); ok(naZona(e, 0, 'cemiterio').includes('Hill Giant'), 'não-Dinossauro leva tudo');
  const o = cena({ campo: [[0, T], [1, CD], [0, 'Mountain']], mao: [[0, 'Lightning Bolt'], A] }); joga(o, 'Lightning Bolt', alvoN(o, CD, 1)); igual(objN(o, 1, CD).dano, 3, 'Dinossauro do oponente leva tudo');
});
prova('Thrashing Brontodon', '{1}, sacrifique: destrói o artefato ou encantamento alvo', () => {
  const e = cena({ campo: [[0, TB], [0, 'Forest'], [1, 'Sol Ring'], [1, 'Hill Giant']], mao: [A] }); igual(pt(e, objN(e, 0, TB)), [3, 4]); M.avancar(e); ativa(e, TB);
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => e.objs[o.o]?.n === 'Hill Giant'), 'criatura não é alvo'); return alvoN(e, 'Sol Ring', 1)(p); }); ok(naZona(e, 1, 'cemiterio').includes('Sol Ring'), 'artefato destruído'); ok(naZona(e, 0, 'cemiterio').includes(TB), 'ele foi sacrificado'); ok(objN(e, 0, 'Forest').virada, 'pagou {1}');
  const c = cena({ campo: [[0, TB], [0, 'Forest'], [1, 'Deeproot Waters']], mao: [A] }); M.avancar(c); ativa(c, TB); resolveTudo(c, alvoN(c, 'Deeproot Waters', 1)); ok(naZona(c, 1, 'cemiterio').includes('Deeproot Waters'), 'encantamento também');
});
prova('Topiary Stomper', 'vigilância; entra: procura um terreno básico e põe no campo virado; não ataca nem bloqueia sem sete ou mais terrenos seus', () => {
  const T = 'Topiary Stomper'; const e = cena({ campo: terrenos(3, 0, 'Forest'), mao: [[0, T], A] }); joga(e, T); igual(terras(e).length, 4, 'um terreno a mais'); const novo = terras(e).find((o: any) => o.n !== 'Forest'); ok(novo && novo.virada, 'básico do grimório, virado'); igual(pt(e, objN(e, 0, T)), [4, 4]);
  const podeAtacar = (x: any) => { ate(x, 'atacar'); return x.perg.ops.some((o: any) => o.a === 'atacar' && x.objs[o.id].n === T); };
  const s = cena({ campo: [[0, T], [0, 'Grizzly Bears'], ...terrenos(6, 0, 'Forest')] }); ok(!podeAtacar(s), 'com 6 terrenos não ataca');
  const a = cena({ campo: [[0, T], [0, 'Grizzly Bears'], ...terrenos(7, 0, 'Forest')] }); ok(podeAtacar(a), 'com 7 ataca'); atacaCom(a, objN(a, 0, T)); fecha(a, 'atacar'); andaAte(a, 'principal2', semBloqueio()); igual(vida(a, 1), 36); ok(!objN(a, 0, T).virada, 'vigilância');
  igual(bloqueadores(cena({ campo: [[0, 'Grizzly Bears'], [1, T], [1, 'Hill Giant'], ...terrenos(6, 1, 'Forest')] }), ['Grizzly Bears']).filter(n => n === T), [], 'com 6 não bloqueia');
});
prova('Trumpeting Carnosaur', 'atropelar; entra: descobrir 5; {2}{R}, descarte este card: 3 de dano na criatura ou planeswalker alvo', () => {
  const C = 'Trumpeting Carnosaur'; const e = cena({ campo: terrenos(6, 0, 'Mountain'), mao: [[0, C], A] }); noGrim(e, CD); noGrim(e, 'Hill Giant'); noGrim(e, 'Forest'); joga(e, C, sim);
  ok(M.temKw(e, objN(e, 0, C), 'atropelar'), 'atropelar'); igual(pt(e, objN(e, 0, C)), [7, 6]); ok(objN(e, 0, 'Hill Giant'), 'descobriu o Gigante (VM 4) e conjurou de graça'); ok(!objN(e, 0, 'Forest'), 'o terreno do caminho não entra'); igual(terras(e).filter((o: any) => !o.virada).length, 0, 'sem mana sobrando: foi de graça');
  const m = cena({ campo: terrenos(6, 0, 'Mountain'), mao: [[0, C], A] }); noGrim(m, 'Hill Giant'); noGrim(m, CD); joga(m, C, sim); ok(!objN(m, 0, CD), 'VM 6 passa direto'); ok(objN(m, 0, 'Hill Giant'), 'pega o próximo com VM ≤ 5');
  const d = cena({ campo: [...terrenos(3, 0, 'Mountain'), [1, 'Hill Giant']], mao: [[0, C], A] }); M.avancar(d); ativa(d, C); resolveTudo(d, alvoN(d, 'Hill Giant', 1)); ok(naZona(d, 1, 'cemiterio').includes('Hill Giant'), '3 de dano mata o 3/3'); ok(naZona(d, 0, 'cemiterio').includes(C), 'ele foi descartado');
});
