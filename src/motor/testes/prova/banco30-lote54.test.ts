// src/motor/testes/prova/banco30-lote54.test.ts — T69 lote 54: banco de 30, cartas que tinham ficado de fora dos lotes 38 a 50 (Realmwalker, Roaming
// Throne, Past in Flames, Twinflame, Isshin, Karlach, Forced Fruition, Scalelord Reckoner, The Ur-Dragon, Carmen, Charismatic Conqueror, Dusk Legion
// Sergeant, Preacher of the Schism, Redemption Choir, Twilight Prophet, Voldaren Estate, Frontier Warmonger, Frontline Medic, Gilraen, Verge Rangers,
// Marshal's Anthem, Oath of Eorl, Outlaws' Merriment, Mirri, Ocelot Pride, Ajani the Greathearted, Kaheera, Jinnie Fay, Patriarch's Bidding,
// Champions of Minas Tirith, Flamerush Rider).
// O esperado vem do texto Oracle (cards-db.js; resistência conferida no Scryfall), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1. Apoio: Grizzly Bears (2/2), Hill Giant (3/3), Helpful Hunter (Gato 1/1).
import { appendFileSync } from 'node:fs';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG54;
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

const CD = 'Colossal Dreadmaw', LB = 'Lightning Bolt', GG = 'Giant Growth';
const HH = 'Helpful Hunter', CS = 'Cloudkin Seer', KH = 'Kalonian Hydra';
/** conjura escolhendo o custo cheio (iminente = false) ou o iminente */
const jogaOpc = (e: any, n: string, iminente: boolean, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, loga(ou((p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !!o.v?.iminente === iminente) : -1, f))); };
/** eu ataco e o oponente tenta bloquear uma vez com o primeiro que puder; depois fecha */
const tentaBloqueio = (e: any, quem: string[]) => { let n = 0; ate(e, 'atacar'); for (const a of quem) atacaCom(e, objN(e, 0, a)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; const k = p.ops.findIndex((o: any) => o.a === 'bloquear'); return k >= 0 && n++ === 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); }); };
const tempo = (o: any) => (o.marc as any)?.time || 0;
const doGrimorio = (e: any, n: string) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => ['conjurar', 'terreno'].includes(o.a) && e.objs[o.id].n === n && e.objs[o.id].zona === 'grimorio'); };

const DV = 'Divination', AS = 'Asceticism', GP = 'Ghostly Prison', AC = 'Authority of the Consuls', PV = 'Prava of the Steel Legion';
const reserva = (e: any) => JSON.stringify(e.jogs[0].reserva);
const marc = (o: any, t: string) => (o.marc as any)?.[t] || 0;
/** saga: anda até o capítulo seguinte no meu próximo turno */
const capitulo = (e: any, f = (_p: any) => -1) => { if (e.turno.ativo === 0) { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); } andaAte(e, 'compra'); andaAte(e, 'manutencao', loga(f)); igual(e.turno.ativo, 0, 'meu turno'); andaAte(e, 'principal1', loga(f)); segue(e); resolveTudo(e, loga(f)); };

const VN = 'Vampire Nighthawk', RW = 'Realmwalker', SV = 'Selfless Savior';
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');

prova('Realmwalker', 'morfolóide; ao entrar escolha um tipo de criatura; você pode conjurar criaturas do tipo escolhido do topo do grimório', () => {
  const k = cena({ campo: [[0, 'King of the Pride'], [0, RW]], mao: [A] }); M.avancar(k); igual(pt(k, objN(k, 0, RW)), [4, 4], 'morfolóide: é Gato (2/3 + 2/+1 do King of the Pride)');
  const e = cena({ campo: [[0, RW, esc('Cat')], ...terrenos(2, 0, 'Plains')], mao: [A] }); noGrim(e, GB); ok(!doGrimorio(e, GB), 'Urso no topo: não é do tipo'); const c = cena({ campo: [[0, RW, esc('Cat')], ...terrenos(2, 0, 'Plains')], mao: [A] }); noGrim(c, HH); ok(doGrimorio(c, HH), 'Gato no topo: conjurável');
  respE(c, (o: any) => o.a === 'conjurar' && c.objs[o.id].n === HH); resolveTudo(c); ok(objN(c, 0, HH), 'o Gato veio do topo');
});
prova('Roaming Throne', 'resguardo {2}; ao entrar escolha um tipo de criatura; é do tipo escolhido; habilidade disparada de outra criatura sua do tipo dispara mais uma vez', () => {
  const T = 'Roaming Throne'; const e = cena({ campo: [[0, T, esc('Cat')], [0, 'King of the Pride'], ...terrenos(4, 0, 'Plains')], mao: [[0, HH], [0, 'Spirited Companion'], A] }); M.avancar(e); const o = objN(e, 0, T); ok(kw(e, o, 'resguardo'), 'resguardo'); igual(pt(e, o), [6, 5], 'é Gato: 4/4 + 2/+1');
  let m0 = mao(e); joga(e, HH); igual(mao(e) - m0, 1, 'Gato entra: o "compra 1" dispara duas vezes (−1 +2)'); m0 = mao(e); joga(e, 'Spirited Companion'); igual(mao(e) - m0, 0, 'Cão não é do tipo: uma vez só (−1 +1)');
});
prova('Past in Flames', 'cada instantânea e feitiço do seu cemitério ganha recapitular (custo = custo de mana) até o fim do turno; recapitular {4}{R}', () => {
  const X = 'Past in Flames'; const e = cena({ campo: terrenos(5, 0, 'Mountain'), mao: [[0, X], A] }); noCemit(e, LB); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB), 'antes: o Bolt do cemitério não sai');
  joga(e, X); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === LB); resolveTudo(e, alvoJ(1)); igual(vida(e, 1), 37, 'Bolt por recapitular'); ok(naZona(e, 0, 'exilio').includes(LB), 'exilado depois'); ok(cemit(e).includes(X), 'ela vai ao cemitério');
  const f = cena({ campo: terrenos(5, 0, 'Mountain'), mao: [A] }); noCemit(f, X); M.avancar(f); respE(f, (o: any) => o.a === 'conjurar' && f.objs[o.id].n === X); resolveTudo(f); ok(naZona(f, 0, 'exilio').includes(X), 'recapitular {4}{R} dela mesma: exilada');
});
prova('Twinflame', 'cria uma cópia com ímpeto de cada criatura alvo sua; exila as fichas no início da próxima etapa final (o esforçar com mais alvos não foi provado)', () => {
  const X = 'Twinflame'; const e = cena({ campo: [...terrenos(2, 0, 'Mountain'), [0, GB, { virada: true }], [1, HG]], mao: [[0, X], A] });
  joga(e, X, (p: any) => { if (p.tipo !== 'alvo') return -1; ok(!p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].ctrl === 1), 'só criatura minha'); const k = alvoN(e, GB, 0)(p); const jaFoi = p.ops.some((o: any) => o.a === 'pronto'); return jaFoi ? p.ops.findIndex((o: any) => o.a === 'pronto') : k; });
  const f = fichas(e); igual(f.length, 1, 'uma cópia'); igual(f[0].n, GB); ok(kw(e, f[0], 'pressa'), 'com ímpeto'); const t0 = e.turno.n; ate(e, 'atacar'); igual(e.turno.n, t0, 'ataca no mesmo turno'); atacaCom(e, f[0]); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 38);
  passoFinal(e); igual(fichas(e).length, 0, 'exilada na etapa final'); ok(bears(e), 'o original fica');
});
prova('Isshin, Two Heavens as One', 'criatura atacando faz disparar habilidade de uma permanente sua: ela dispara mais uma vez', () => {
  const I = 'Isshin, Two Heavens as One', H = 'Hero of Bladehold'; const e = cena({ campo: [[0, I, { virada: true }], [0, H]] }); igual(pt(e, objN(e, 0, I)), [3, 4]); ataca(e, [H]); igual(fichas(e).length, 4, 'o gatilho de ataque do Herói dispara duas vezes: quatro Soldados');
  const c = cena({ campo: [[0, H]] }); ataca(c, [H]); igual(fichas(c).length, 2, 'controle: sem Isshin são dois');
});
prova('Karlach, Fury of Avernus', 'você ataca na primeira fase de combate do turno: desvira as atacantes, elas ganham iniciativa e há uma fase de combate adicional', () => {
  const K = 'Karlach, Fury of Avernus'; const e = cena({ campo: [[0, K], [0, GB]] }); igual(pt(e, objN(e, 0, K)), [5, 4]); const t0 = e.turno.n; ate(e, 'atacar'); igual(e.turno.n, t0); atacaCom(e, objN(e, 0, K)); atacaCom(e, bears(e)); /* com todas declaradas o motor fecha sozinho e corre o primeiro combate */
  ok(e.perg && e.perg.tipo === 'atacar', 'segunda declaração de atacantes'); igual(e.turno.n, t0, 'no mesmo turno'); igual(vida(e, 1), 33, 'o primeiro combate já causou 5 + 2'); ok(!bears(e).virada && !objN(e, 0, K).virada, 'desviradas'); ok(kw(e, bears(e), 'primeiroAtaque'), 'iniciativa');
  atacaCom(e, objN(e, 0, K)); atacaCom(e, bears(e)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 26, 'bateram de novo'); igual(e.turno.n, t0, 'tudo no mesmo turno'); ok(bears(e).virada, 'no segundo combate não desvira de novo');
});
prova('Forced Fruition', 'um oponente conjura uma mágica: ele compra sete cartas', () => {
  const e = cena({ campo: [[0, 'Forced Fruition']], mao: [A] }); const m0 = mao(e); joga(e, OR); igual(mao(e) - m0, -1, 'a minha mágica não conta'); const m1 = mao(e, 1); oponenteConjura(e, OR, 0); if (e.pilha.length) { for (let g = 0; e.pilha.length && e.perg && g < 20; g++) M.responder(e, e.perg.ops.findIndex((q: any) => q.a === 'passar'), (x: any) => !x.pilha.length); }
  igual(mao(e, 1) - m1, 7, 'conjurou o Ornithopter (+1 −1) e comprou sete');
});
reprovada('Scalelord Reckoner', 'voar; um Dragão seu vira alvo de mágica ou habilidade de um oponente: destrói a permanente não-terreno alvo desse jogador', 'o oponente mira o Reckoner com Shock tendo um Sol Ring: o registro diz "gatilho sem alvo legal: sai (603.3d)". O filtro do alvo {ctrl: doEvento} não acha o jogador que conjurou a mágica', () => {
  const X = 'Scalelord Reckoner'; const e = cena({ campo: [[0, X], [1, SR]] }); const o = objN(e, 0, X); igual(pt(e, o), [4, 4]); ok(kw(e, o, 'voar'), 'voar'); oponenteMira(e, 'Shock', 'Mountain', 1, ou(alvoN(e, X, 0), (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((q: any) => q.o !== undefined && M.temTipo(e, e.objs[q.o], 'Land')), 'terreno não é alvo'); return alvoN(e, SR, 1)(p); }));
  ok(cemit(e, 1).includes(SR), 'o Sol Ring dele é destruído'); igual(o.dano, 2, 'o Shock resolve');
  const n = cena({ campo: [[0, X], [0, GB], [1, SR]] }); oponenteMira(n, 'Shock', 'Mountain', 1, ou(alvoN(n, GB, 0), alvoN(n, SR, 1))); ok(objN(n, 1, SR), 'alvo que não é Dragão: nada');
});
prova('The Ur-Dragon', 'eminência: outras mágicas de Dragão custam {1} a menos; voar; um ou mais Dragões seus atacam: compra essa quantidade e pode pôr um card de permanente da mão no campo (a eminência na zona de comando não foi provada)', () => {
  const U = 'The Ur-Dragon', BD = 'Balefire Dragon'; const e = cena({ campo: [[0, U], [0, RW]], mao: [[0, CD]] }); const o = objN(e, 0, U); igual(pt(e, o), [10, 10]); ok(kw(e, o, 'voar'), 'voar'); const m0 = mao(e); ataca(e, [U, RW], ou(sim, escolhe(e, CD)));
  ok(objN(e, 0, CD), 'pôs o Dreadmaw da mão no campo'); igual(mao(e) - m0, 1, 'dois Dragões atacando (o Realmwalker é Dragão): +2, −1 que foi ao campo'); igual(vida(e, 1), 28);
  ok(podeConjurar(cena({ campo: [[0, U], ...terrenos(6, 0, 'Mountain')], mao: [[0, BD], A] }), BD), 'Balefire Dragon ({5}{R}{R}) sai com seis Montanhas'); ok(!podeConjurar(cena({ campo: terrenos(6, 0, 'Mountain'), mao: [[0, BD], A] }), BD), 'sem ele não');
});
prova('Carmen, Cruel Skymarcher', 'voar; um jogador sacrifica uma permanente: um marcador +1/+1 nela e você ganha 1; ataca: devolve até um card de permanente alvo com VM ≤ poder dela do seu cemitério ao campo', () => {
  const C = 'Carmen, Cruel Skymarcher'; const e = cena({ campo: [[0, C], [0, SV]], mao: [A] }); const o = objN(e, 0, C); igual(pt(e, o), [2, 2]); ok(kw(e, o, 'voar'), 'voar'); M.avancar(e); ativa(e, SV); resolveTudo(e, alvoN(e, C, 0)); igual(mais1(o), 1, 'sacrifício: marcador'); igual(vida(e, 0), 41);
  noCemit(e, CD); ataca(e, [C], (p: any) => { if (p.tipo === 'alvo') ok(alvoN(e, CD)(p) < 0, 'VM 6 > poder 3: não é alvo'); return alvoN(e, SV)(p); }); ok(objN(e, 0, SV), 'atacou: o Savior (VM 1) volta ao campo'); igual(vida(e, 1), 37);
});
/** o oponente conjura um Ornithopter no turno dele; k = resposta dele ao 'talvez' (0 sim, 1 não) */
const entraDele = (e: any, k: number) => { e.por(1, OR, { zona: 'mao' }); e.turno.ativo = 1; e.perg = null; const para = (x: any) => !!x.perg || x.turno.passo !== 'principal1'; M.avancar(e, para);
  for (let g = 0; g < 10 && e.perg && e.turno.ativo === 1 && e.turno.passo === 'principal1'; g++) { const c = e.perg.tipo === 'talvez' ? k : e.perg.ops.findIndex((o: any) => o.a === 'conjurar'); M.responder(e, c >= 0 ? c : e.perg.ops.findIndex((o: any) => o.a === 'passar'), para); if (!e.perg) M.avancar(e, para); }
  ok(objN(e, 1, OR), 'o Ornithopter dele entrou'); };
prova('Charismatic Conqueror', 'vigilância; artefato ou criatura de um oponente entra desvirado: ele pode virar; se não virar, você cria um Vampiro 1/1 branco com vínculo com a vida', () => {
  const X = 'Charismatic Conqueror'; const e = cena({ campo: [[0, X]] }); const o = objN(e, 0, X); igual(pt(e, o), [2, 2]); ok(kw(e, o, 'vigilancia'), 'vigilância'); entraDele(e, 1); const f = fichas(e); igual(f.length, 1, 'ele não virou: um Vampiro');
  igual(pt(e, f[0]), [1, 1]); igual(M.coresEntre(e, [f[0]]), ['W']); ok(sub(e, f[0]).includes('Vampire') && kw(e, f[0], 'vinculoVida'), 'Vampiro com vínculo'); ok(!objN(e, 1, OR).virada);
  const v = cena({ campo: [[0, X]] }); entraDele(v, 0); igual(fichas(v).length, 0, 'ele virou: nada'); ok(objN(v, 1, OR).virada, 'virado');
});
prova('Dusk Legion Sergeant', 'ameaçar; {1}{B}, sacrifique: cada Vampiro não-ficha seu ganha persistir até o fim do turno', () => {
  const X = 'Dusk Legion Sergeant'; const e = cena({ campo: [[0, X], [0, VN], [0, GB], ...terrenos(5, 0, 'Swamp')], mao: [[0, 'Murder'], [0, 'Murder'], A] }); const o = objN(e, 0, X); igual(pt(e, o), [2, 2]); ok(kw(e, o, 'ameaca'), 'ameaçar'); M.avancar(e); ativa(e, X); resolveTudo(e); ok(cemit(e).includes(X), 'sacrificado');
  joga(e, 'Murder', alvoN(e, VN, 0)); const v = objN(e, 0, VN); ok(v, 'o Vampiro morreu e voltou (persistir)'); igual(marc(v, '-1/-1'), 1, 'com um marcador −1/−1'); igual(pt(e, v), [1, 2]);
});
prova('Preacher of the Schism', 'toque mortífero; ataca o jogador com mais vida (ou empatado): cria um Vampiro 1/1 branco com vínculo; ataca quando você tem mais vida (ou empatado): compra 1 e perde 1', () => {
  const X = 'Preacher of the Schism'; const e = cena({ campo: [[0, X]], mao: [[0, CD]] }); const o = objN(e, 0, X); igual(pt(e, o), [2, 4]); ok(kw(e, o, 'toqueMortifero'), 'toque mortífero'); const m0 = mao(e); ataca(e, [X]); const f = fichas(e); igual(f.length, 1, 'empate em 40: Vampiro');
  ok(sub(e, f[0]).includes('Vampire') && kw(e, f[0], 'vinculoVida'), 'Vampiro com vínculo'); igual(mao(e) - m0, 1, 'e compra 1'); igual(vida(e, 0), 39, 'perde 1');
  const b = cena({ campo: [[0, X]], mao: [[0, CD]] }); b.jogs[0].vida = 30; const b0 = mao(b); ataca(b, [X]); igual(fichas(b).length, 1, 'ele tem mais vida: Vampiro'); igual(mao(b) - b0, 0, 'eu tenho menos: não compro'); igual(vida(b, 0), 30);
  const c = cena({ campo: [[0, X]], mao: [[0, CD]] }); c.jogs[1].vida = 30; const c0 = mao(c); ataca(c, [X]); igual(fichas(c).length, 0, 'ele tem menos vida: sem Vampiro'); igual(mao(c) - c0, 1); igual(vida(c, 0), 39);
});
prova('Redemption Choir', 'vínculo com a vida; conciliábulo: entra ou ataca com três ou mais criaturas de poderes diferentes: devolve o card de permanente alvo de VM 3 ou menos do seu cemitério ao campo', () => {
  const X = 'Redemption Choir'; const e = cena({ campo: [...terrenos(4, 0, 'Plains'), [0, GB, { virada: true }], [0, OR, { virada: true }]], mao: [[0, X], [0, CD]] }); noCemit(e, SR); noCemit(e, 'Thran Dynamo');
  joga(e, X, (p: any) => { if (p.tipo === 'alvo') ok(alvoN(e, 'Thran Dynamo')(p) < 0, 'VM 4 não é alvo'); return alvoN(e, SR)(p); }); ok(objN(e, 0, SR), 'poderes 0, 2 e 3: o Sol Ring volta'); const o = objN(e, 0, X); igual(pt(e, o), [3, 3]); ok(kw(e, o, 'vinculoVida'), 'vínculo');
  const n = cena({ campo: [...terrenos(4, 0, 'Plains'), [0, GB, { virada: true }]], mao: [[0, X], [0, CD]] }); noCemit(n, SR); joga(n, X, alvoN(n, SR)); ok(!objN(n, 0, SR), 'só dois poderes diferentes: nada');
});
prova('Twilight Prophet', 'voar; ascender; sua manutenção com a bênção da cidade: revela o topo e põe na mão; cada oponente perde X e você ganha X, X = valor de mana da carta', () => {
  const X = 'Twilight Prophet'; const e = cena({ campo: [[0, X, { virada: true }], ...terrenos(9, 0, 'Wastes')], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [2, 4]); ok(kw(e, o, 'voar'), 'voar'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); noGrim(e, GB); noGrim(e, CD);
  andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'minha manutenção'); M.avancar(e); resolveTudo(e); ok(naZona(e, 0, 'mao').includes(CD), 'o Dreadmaw do topo vai para a mão'); igual([vida(e, 0), vida(e, 1)], [46, 34], 'VM 6: dreno de 6');
  const n = cena({ campo: [[0, X, { virada: true }], ...terrenos(8, 0, 'Wastes')], mao: [A] }); andaAte(n, 'manutencao'); noGrim(n, GB); noGrim(n, CD); andaAte(n, 'compra'); andaAte(n, 'manutencao'); M.avancar(n); resolveTudo(n); igual([vida(n, 0), vida(n, 1)], [40, 40], 'nove permanentes: sem a bênção, nada');
});
reprovada('Voldaren Estate', '{T}: {C}; {T}, pague 1 de vida: um mana de qualquer cor, só para mágica de Vampiro; {5},{T}: cria uma ficha de Sangue, {1} a menos para cada Vampiro seu', 'Estate + Wastes não conjuram Dusk Legion Sergeant ({1}{B}): a habilidade "{T}, pague 1 de vida: qualquer cor só para Vampiro" não aparece em fontesDeMana nem como opção de mana (só o {C}). O {C} passa; o Sangue não conferi', () => {
  const X = 'Voldaren Estate', DS = 'Dusk Legion Sergeant'; const e = cena({ campo: [[0, X], [0, 'Wastes']], mao: [[0, DS], [0, GB], A] }); ok(tem(pacotes(e, objN(e, 0, X)), 'C'), '{C}'); ok(podeConjurar(e, DS), 'paga o {B} de um Vampiro'); ok(!podeConjurar(e, GB), 'não paga o {G} de um Urso');
  joga(e, DS); ok(objN(e, 0, DS), 'Vampiro conjurado'); igual(vida(e, 0), 39, 'pagou 1 de vida');
  const b = cena({ campo: [[0, X], ...terrenos(3, 0, 'Wastes'), [0, VN], [0, DS]], mao: [A] }); M.avancar(b); ativa(b, X); resolveTudo(b); const f = fichas(b); igual(f.length, 1, 'dois Vampiros: custa {3}'); igual(f[0].n, 'Blood'); ok(M.temTipo(b, f[0], 'Artifact'), 'artefato');
  const s = cena({ campo: [[0, X], ...terrenos(3, 0, 'Wastes')], mao: [A] }); M.avancar(s); ok(!temOp(s, 'ativar', X), 'sem Vampiro custa {5}');
});
prova('Frontier Warmonger', 'uma ou mais criaturas atacam um oponente seu: elas ganham ameaçar até o fim do turno', () => {
  const X = 'Frontier Warmonger'; const e = cena({ campo: [[0, X, { virada: true }], [0, GB], [1, HG]] }); igual(pt(e, objN(e, 0, X)), [4, 4]); tentaBloqueio(e, [GB]); igual(vida(e, 1), 38, 'ameaçar: um bloqueador só não bloqueia'); igual(objN(e, 1, HG).dano, 0);
});
prova('Frontline Medic', 'batalhão: ele e pelo menos duas outras criaturas atacam: suas criaturas ganham indestrutível até o fim do turno (o sacrifício que anula mágica com {X} não foi provado)', () => {
  const X = 'Frontline Medic'; const e = cena({ campo: [[0, X], [0, GB], [0, HH], [1, CD]] }); igual(pt(e, objN(e, 0, X)), [3, 3]); comBloqueio(e, [X, GB, HH]); igual(criaturas(e, 0).length, 3, 'três atacam, o Dreadmaw bloqueia uma: ninguém morre (indestrutível)');
  const d = cena({ campo: [[0, X], [0, GB], [1, CD]] }); comBloqueio(d, [X, GB]); igual(criaturas(d, 0).length, 1, 'só duas atacando: a bloqueada morre');
});
prova('Gilraen, Dúnedain Protector', '{2},{T}: exila outra criatura alvo sua; pode devolvê-la já ao campo; se não, ela volta no início da próxima etapa final com um marcador de vigilância e um de vínculo com a vida', () => {
  const G = 'Gilraen, Dúnedain Protector'; const e = cena({ campo: [[0, G], [0, HH, { virada: true }], ...terrenos(2, 0, 'Wastes')], mao: [A] }); igual(pt(e, objN(e, 0, G)), [2, 3]); M.avancar(e); const m0 = mao(e); ativa(e, G); resolveTudo(e, ou(alvoN(e, HH, 0), sim));
  ok(objN(e, 0, HH), 'voltou na hora'); igual(mao(e) - m0, 1, 'entrou de novo: compra 1'); ok(!kw(e, objN(e, 0, HH), 'vigilancia'), 'sem marcadores');
  const d = cena({ campo: [[0, G], [0, HH, { virada: true }], ...terrenos(2, 0, 'Wastes')], mao: [A] }); M.avancar(d); ativa(d, G); resolveTudo(d, ou(alvoN(d, HH, 0), (p: any) => p.tipo === 'talvez' ? 1 : -1)); ok(!objN(d, 0, HH), 'recusei: fica no exílio'); ok(naZona(d, 0, 'exilio').includes(HH));
  passoFinal(d); const h = objN(d, 0, HH); ok(h, 'volta na etapa final'); ok(kw(d, h, 'vigilancia') && kw(d, h, 'vinculoVida'), 'com vigilância e vínculo com a vida');
});
prova('Verge Rangers', 'iniciativa; enquanto um oponente controlar mais terrenos que você, pode jogar terrenos do topo do grimório', () => {
  const X = 'Verge Rangers'; const e = cena({ campo: [[0, X], [0, 'Plains'], ...terrenos(2, 1, 'Island')], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [3, 3]); ok(kw(e, o, 'primeiroAtaque'), 'iniciativa'); e.turno.feito = false; ok(doGrimorio(e, 'Wastes'), 'ele tem mais terrenos: o terreno do topo é jogável');
  respE(e, (q: any) => q.a === 'terreno' && e.objs[q.id].zona === 'grimorio'); resolveTudo(e); igual(terras(e).length, 2, 'jogou do topo');
  const n = cena({ campo: [[0, X], [0, 'Plains'], [1, 'Island']], mao: [A] }); n.turno.feito = false; ok(!doGrimorio(n, 'Wastes'), 'terrenos iguais: não');
});
prova("Marshal's Anthem", 'multirreforçar {1}{W}; suas criaturas ganham +1/+1; entra: devolve até X cards de criatura alvo do seu cemitério ao campo, X = vezes reforçada', () => {
  const X = "Marshal's Anthem"; const e = cena({ campo: [...terrenos(8, 0, 'Plains'), [0, HG], [1, HG]], mao: [[0, X], [0, CD]] }); noCemit(e, GB); noCemit(e, HH); noCemit(e, SV); M.avancar(e); conj(e, X); let n = 0;
  resolveTudo(e, loga((p: any) => { if (p.tipo === 'alvo') { const k = n === 0 ? alvoN(e, GB)(p) : n === 1 ? alvoN(e, HH)(p) : -1; n++; return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); } if (p.tipo === 'acao' || p.tipo === 'talvez') return -1; const k = p.ops.findIndex((o: any) => o.x === 2 || o.v === 2 || o.n === 2 || o.v?.chute === 2 || o.v?.kicker === 2); return k; }));
  ok(objN(e, 0, X), 'entrou'); igual([!!bears(e), !!objN(e, 0, HH), !!objN(e, 0, SV)], [true, true, false], 'reforçada duas vezes: duas criaturas voltam'); igual([pt(e, objN(e, 0, HG)), pt(e, bears(e)), pt(e, objN(e, 1, HG))], [[4, 4], [3, 3], [3, 3]], '+1/+1 nas minhas');
  igual(terras(e).filter((t: any) => t.virada).length, 8, 'pagou {2}{W}{W} + 2 × {1}{W}');
});
prova('Oath of Eorl', 'I: cria dois Soldados Humanos 1/1 brancos; II: cria dois Cavaleiros Humanos 2/2 vermelhos com atropelar e ímpeto; III: um marcador de indestrutível em até um Humano alvo e você vira o monarca', () => {
  const X = 'Oath of Eorl'; const e = cena({ campo: [...terrenos(3, 0, 'Plains'), ...terrenos(2, 0, 'Mountain')], mao: [[0, X], [0, CD]] }); joga(e, X); let f = fichas(e); igual(f.length, 2, 'I: dois Soldados'); igual(pt(e, f[0]), [1, 1]); igual(M.coresEntre(e, [f[0]]), ['W']);
  ok(['Human', 'Soldier'].every(t => sub(e, f[0]).includes(t)), 'Soldado Humano'); f.forEach((o: any) => { o.virada = true; }); capitulo(e); f = fichas(e).filter((o: any) => sub(e, o).includes('Knight')); igual(f.length, 2, 'II: dois Cavaleiros'); igual(pt(e, f[0]), [2, 2]); igual(M.coresEntre(e, [f[0]]), ['R']);
  ok(kw(e, f[0], 'atropelar') && kw(e, f[0], 'pressa') && sub(e, f[0]).includes('Human'), 'Humano com atropelar e ímpeto'); fichas(e).forEach((o: any) => { o.virada = true; }); capitulo(e, umAlvo); igual(e.monarca, 0, 'III: monarca');
  ok(fichas(e).some((o: any) => kw(e, o, 'indestrutivel')), 'um Humano com indestrutível'); ok(cemit(e).includes(X), 'sacrificada depois do III');
});
prova("Outlaws' Merriment", 'sua manutenção: cria ao acaso uma ficha vermelha e branca: Guerreiro Humano 3/1 atropelar e ímpeto, Clérigo Humano 2/1 vínculo e ímpeto, ou Ladino Humano 1/2 com ímpeto que causa 1 de dano ao entrar', () => {
  const X = "Outlaws' Merriment"; const e = cena({ campo: [[0, X]], mao: [A] }); meuProximo(e, 'principal1', alvoJ(1)); const f = fichas(e); igual(f.length, 1, 'uma ficha'); igual(M.coresEntre(e, [f[0]]).sort(), ['R', 'W']); ok(kw(e, f[0], 'pressa') && sub(e, f[0]).includes('Human'), 'Humano com ímpeto');
  const p = JSON.stringify(pt(e, f[0])); const s = sub(e, f[0]); ok((p === '[3,1]' && s.includes('Warrior') && kw(e, f[0], 'atropelar')) || (p === '[2,1]' && s.includes('Cleric') && kw(e, f[0], 'vinculoVida')) || (p === '[1,2]' && s.includes('Rogue') && vida(e, 1) === 39), 'uma das três: ' + p + s);
});
prova('Mirri, Weatherlight Duelist', 'iniciativa; enquanto estiver virada, só uma criatura pode atacar você por combate (o limite de um bloqueador quando ela ataca não foi provado)', () => {
  const X = 'Mirri, Weatherlight Duelist'; const e = cena({ campo: [[0, X], [1, CD], [1, CD]], mao: [[0, CD]] }); const o = objN(e, 0, X); igual(pt(e, o), [3, 2]); ok(kw(e, o, 'primeiroAtaque'), 'iniciativa'); doOponente(e, 'principal1'); o.virada = true; andaAte(e, 'principal2', semBloqueio());
  igual(e.turno.ativo, 1); igual(vida(e, 0), 34, 'virada: só um Dreadmaw me ataca'); const c = cena({ campo: [[0, X], [1, CD], [1, CD]], mao: [[0, CD]] }); doOponente(c, 'principal1'); andaAte(c, 'principal2', semBloqueio()); igual(vida(c, 0), 28, 'desvirada: os dois atacam');
});
prova('Ocelot Pride', 'iniciativa, vínculo com a vida; ascender; sua etapa final, se você ganhou vida no turno: cria um Gato 1/1 branco (a cópia das fichas com a bênção da cidade não foi provada)', () => {
  const X = 'Ocelot Pride'; const e = cena({ campo: [[0, X, { virada: true }]], mao: [A] }); const o = objN(e, 0, X); igual(pt(e, o), [1, 1]); ok(kw(e, o, 'primeiroAtaque') && kw(e, o, 'vinculoVida'), 'iniciativa e vínculo'); M.avancar(e); ganha(e, 1); passoFinal(e); const f = fichas(e); igual(f.length, 1, 'ganhei vida: um Gato');
  igual(pt(e, f[0]), [1, 1]); igual(M.coresEntre(e, [f[0]]), ['W']); ok(sub(e, f[0]).includes('Cat'), 'Gato'); const n = cena({ campo: [[0, X, { virada: true }]], mao: [A] }); passoFinal(n); igual(fichas(n).length, 0, 'sem ganhar vida: nada');
});
prova('Ajani, the Greathearted', 'suas criaturas têm vigilância; +1: ganha 3 de vida; −2: um marcador +1/+1 em cada criatura sua (e um de lealdade em cada outro planeswalker seu, não provado)', () => {
  const X = 'Ajani, the Greathearted'; const e = cena({ campo: [[0, X], [0, GB], [1, GB]], mao: [A] }); M.avancar(e); igual([kw(e, bears(e), 'vigilancia'), kw(e, bears(e, 1), 'vigilancia')], [true, false]); ativa(e, X, 0); resolveTudo(e); igual(vida(e, 0), 43, '+1');
  const d = cena({ campo: [[0, X], [0, GB], [0, HG], [1, GB]], mao: [A] }); M.avancar(d); ativa(d, X, 1); resolveTudo(d); igual([mais1(bears(d)), mais1(objN(d, 0, HG)), mais1(bears(d, 1))], [1, 1, 0], '−2: só as minhas');
});
prova('Kaheera, the Orphanguard', 'vigilância; cada outra criatura sua que é Gato, Elemental, Pesadelo, Dinossauro ou Besta ganha +1/+1 e tem vigilância (companheiro não foi provado)', () => {
  const X = 'Kaheera, the Orphanguard'; const e = cena({ campo: [[0, X], [0, HH], [0, CD], [0, GB], [1, HH]], mao: [A] }); M.avancar(e); const o = objN(e, 0, X); igual(pt(e, o), [3, 2]); ok(kw(e, o, 'vigilancia'), 'vigilância');
  igual([pt(e, objN(e, 0, HH)), pt(e, objN(e, 0, CD)), pt(e, bears(e)), pt(e, objN(e, 1, HH))], [[2, 2], [7, 7], [2, 2], [1, 1]], 'Gato e Dinossauro meus'); igual([kw(e, objN(e, 0, HH), 'vigilancia'), kw(e, objN(e, 0, CD), 'vigilancia'), kw(e, bears(e), 'vigilancia')], [true, true, false]);
});
prova("Jinnie Fay, Jetmir's Second", 'se você criaria uma ou mais fichas, pode criar em vez disso essa quantidade de Gatos 2/2 verdes com ímpeto ou de Cães 3/1 verdes com vigilância', () => {
  const X = "Jinnie Fay, Jetmir's Second"; const mk = () => { const c = cena({ campo: [[0, X], [0, PV, { virada: true }], ...terrenos(4, 0, 'Plains')], mao: [A] }); M.avancar(c); return c; }; const e = mk(); igual(pt(e, objN(e, 0, X)), [3, 3]); let q = 0; ativa(e, PV); resolveTudo(e, loga((p: any) => p.tipo === 'talvez' ? (q++ === 0 ? 0 : 1) : p.tipo === 'acao' ? -1 : 0));
  let f = fichas(e); igual(f.length, 1, 'uma ficha no lugar do Soldado'); ok(sub(e, f[0]).includes('Cat') && kw(e, f[0], 'pressa'), 'Gato com ímpeto'); igual(M.coresEntre(e, [f[0]]), ['G']); igual(M.poder(e, f[0]) - (e.turno.ativo === 0 ? 1 : 0), 2, 'poder 2 (+1 da Prava no meu turno)');
  const d = mk(); q = 0; ativa(d, PV); resolveTudo(d, loga((p: any) => p.tipo === 'talvez' ? (q++ === 0 ? 1 : 0) : p.tipo === 'acao' ? -1 : p.ops.length - 1)); f = fichas(d); igual(f.length, 1); ok(sub(d, f[0]).includes('Dog') && kw(d, f[0], 'vigilancia'), 'Cão com vigilância');
  const n = mk(); ativa(n, PV); resolveTudo(n, (p: any) => p.tipo === 'talvez' ? 1 : -1); f = fichas(n); ok(sub(n, f[0]).includes('Soldier'), 'recusando as duas: o Soldado normal');
});
prova("Patriarch's Bidding", 'cada jogador escolhe um tipo de criatura; cada jogador devolve do próprio cemitério ao campo todos os cards de criatura de um tipo escolhido', () => {
  const X = "Patriarch's Bidding"; const e = cena({ campo: terrenos(5, 0, 'Swamp'), mao: [[0, X], [0, HH], [0, GB], [0, CD]] }); noCemit(e, HH); noCemit(e, HH); noCemit(e, HG); noCemit(e, HH, 1); noCemit(e, SV, 1);
  joga(e, X, loga((p: any) => p.tipo === 'acao' ? -1 : Math.max(0, nomeOp(/Cat/)(p)))); igual(quantos(e, 0, HH), 2, 'meus dois Gatos voltam'); igual(quantos(e, 1, HH), 1, 'o Gato dele também (tipo escolhido por qualquer jogador)'); ok(!objN(e, 0, HG), 'o Gigante fica no cemitério'); ok(!objN(e, 1, SV), 'o Cão dele também');
});
prova('Champions of Minas Tirith', 'entra: você vira o monarca; início do combate no turno de cada oponente, se você é o monarca: ele pode pagar {X}, X = cartas na mão dele; se não pagar, não pode atacar você', () => {
  const X = 'Champions of Minas Tirith'; const e = cena({ campo: [...terrenos(6, 0, 'Plains'), [1, HG]], mao: [[0, X], [0, CD]] }); e.por(1, GG, { zona: 'mao' }); joga(e, X); igual(e.monarca, 0, 'monarca'); igual(pt(e, objN(e, 0, X)), [4, 6]); objN(e, 0, X).virada = true;
  doOponente(e, 'principal1'); andaAte(e, 'principal2', semBloqueio((p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : p.tipo === 'talvez' ? 1 : -1)); igual(e.turno.ativo, 1); igual(vida(e, 0), 40, 'sem mana para pagar: o Gigante não me ataca');
  const c = cena({ campo: [[1, HG]], mao: [[0, CD]] }); doOponente(c, 'principal1'); andaAte(c, 'principal2', semBloqueio()); igual(vida(c, 0), 37, 'controle: sem ela o Gigante ataca');
});
prova('Flamerush Rider', 'ataca: cria uma cópia de outra criatura atacante alvo, virada e atacando; exila a ficha no fim do combate (o arremeter não foi provado)', () => {
  const X = 'Flamerush Rider'; const e = cena({ campo: [[0, X], [0, GB]] }); igual(pt(e, objN(e, 0, X)), [3, 3]); ataca(e, [X, GB], (p: any) => { if (p.tipo === 'alvo') ok(alvoN(e, X, 0)(p) < 0, 'ele mesmo não é alvo'); return alvoN(e, GB, 0)(p); }); igual(vida(e, 1), 33, '3 + 2 + 2 da cópia'); igual(fichas(e).length, 0, 'exilada no fim do combate');
});
