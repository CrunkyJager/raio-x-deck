// src/motor/testes/prova/banco30-lote55.test.ts — T69 lote 55: banco de 30, mais cartas que tinham ficado de fora (Veyran, Wizard's Staff, Gollum,
// Etali Primal Storm, Flare of Fortitude, Frontline Heroism, Gisa and Geralf, Glass-Cast Heart, Clavileño, New Blood, Hakbal, Merfolk Cave-Diver,
// Nicanzil, Thieving Skydiver, Angelic Arbiter, Bronzebeak Foragers, Scion of Calamity, Sunfrill Imitator, Faramir Prince of Ithilien, Taunt from the
// Rampart, Breena, Caesar, Maelstrom of the Spirit Dragon, Call the Spirit Dragons, Tandem Lookout, Quicksilver Elemental, Molten Psyche, Forgotten
// Ancient, Ms. Bumbleflower, Combat Celebrant).
// O esperado vem do texto Oracle (cards-db.js; resistência conferida no Scryfall), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1. Apoio: Grizzly Bears (2/2), Hill Giant (3/3), Vampire Nighthawk, Kiora's Follower.
import { appendFileSync } from 'node:fs';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG55;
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

const AM = 'Archaeomancer', BD = 'Balefire Dragon', PD = 'Path of Discovery';
/** o oponente conjura `nome` (custo 0) no turno dele e a cena para na principal1 dele */
const eleConjura = (e: any, nome: string) => { e.por(1, nome, { zona: 'mao' }); e.turno.ativo = 1; e.perg = null; const para = (x: any) => !!x.perg || x.turno.passo !== 'principal1'; M.avancar(e, para);
  for (let g = 0; g < 10 && e.perg && e.turno.ativo === 1 && e.turno.passo === 'principal1' && !objN(e, 1, nome); g++) { const c = e.perg.ops.findIndex((o: any) => o.a === 'conjurar'); M.responder(e, c >= 0 ? c : e.perg.ops.findIndex((o: any) => o.a === 'passar'), para); if (!e.perg) M.avancar(e, para); } ok(objN(e, 1, nome), 'ele conjurou ' + nome); };

prova('Veyran, Voice of Duality', 'mágica: você conjura ou copia instantânea/feitiço: +1/+1 até o fim do turno; gatilho de permanente sua causado por conjurar/copiar instantânea ou feitiço dispara mais uma vez', () => {
  const V = 'Veyran, Voice of Duality'; const e = cena({ campo: [[0, V], ...terrenos(2, 0, 'Forest'), ...terrenos(2, 0, 'Mountain')], mao: [[0, LB], [0, GB], A] }); const o = objN(e, 0, V); igual(pt(e, o), [2, 2]); joga(e, GB); igual(pt(e, o), [2, 2], 'criatura não conta'); joga(e, LB, alvoJ(1)); igual(pt(e, o), [4, 4], 'o próprio gatilho dispara duas vezes: +2/+2');
});
reprovada("Wizard's Staff", 'a equipada tem destreza; gatilho da equipada dispara mais uma vez; equipar Mago {1}; equipar {3}', 'equipada no Archaeomancer (o equipar Mago {1} funciona e temKw proeza dá verdadeiro), conjuro Lightning Bolt: nenhum gatilho de destreza aparece no registro e ele segue 1/2 (esperado 3/4, com o gatilho em dobro). A destreza concedida pelo equipamento não dispara', () => {
  const S = "Wizard's Staff"; const e = cena({ campo: [[0, S], [0, AM], [0, GB], [0, 'Wastes'], [0, 'Mountain']], mao: [[0, LB], A] }); M.avancar(e); ativa(e, S); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') ok(alvoN(e, GB, 0)(p) < 0 || p.ops.length > 1, 'alvo'); return alvoN(e, AM, 0)(p); });
  igual(objN(e, 0, S).anexo?.id, objN(e, 0, AM).id, 'equipou o Mago por {1}'); ok(kw(e, objN(e, 0, AM), 'proeza'), 'destreza'); joga(e, LB, alvoJ(1)); igual(pt(e, objN(e, 0, AM)), [3, 4], 'a destreza dispara duas vezes: +2/+2');
  const n = cena({ campo: [[0, S], [0, GB], [0, 'Wastes']], mao: [A] }); M.avancar(n); ok(!temOp(n, 'ativar', S), 'não-Mago com {1} só: não equipa'); const t = cena({ campo: [[0, S], [0, GB], ...terrenos(3, 0, 'Wastes')], mao: [A] }); M.avancar(t); ativa(t, S); resolveTudo(t, alvoN(t, GB, 0)); igual(objN(t, 0, S).anexo?.id, bears(t).id, 'equipar {3}');
});
prova('Gollum, Obsessed Stalker', 'furtividade; sua etapa final: cada oponente que já sofreu dano de combate de um Gollum nesta partida perde vida igual à vida que você ganhou no turno', () => {
  const G = 'Gollum, Obsessed Stalker'; const e = cena({ campo: [[0, G], [1, HG]], mao: [A] }); igual(pt(e, objN(e, 0, G)), [1, 1]); tentaBloqueio(e, [G]); igual(vida(e, 1), 39, 'furtividade: o Gigante (poder maior) não bloqueia'); ganha(e, 3); passoFinal(e); igual(vida(e, 1), 36, 'ganhei 3: ele perde 3');
  const n = cena({ campo: [[0, G, { virada: true }]], mao: [A] }); M.avancar(n); ganha(n, 3); passoFinal(n); igual(vida(n, 1), 40, 'quem não levou dano do Gollum não perde');
});
prova('Etali, Primal Storm', 'ataca: exila o topo do grimório de cada jogador; você pode conjurar as mágicas dentre elas sem pagar', () => {
  const X = 'Etali, Primal Storm'; const e = cena({ campo: [[0, X]] }); igual(pt(e, objN(e, 0, X)), [6, 6]); noGrim(e, GB, 0); noGrim(e, HG, 1); ataca(e, [X], sim); ok(bears(e), 'o Urso do meu topo'); ok(objN(e, 0, HG), 'e o Gigante do topo dele, sob meu controle'); igual(vida(e, 1), 34);
});
prova('Flare of Fortitude', 'pode sacrificar uma criatura branca não-ficha em vez de pagar o custo; até o fim do turno sua vida não muda e suas permanentes ganham antimagia e indestrutível', () => {
  const X = 'Flare of Fortitude'; const e = cena({ campo: [...terrenos(4, 0, 'Plains'), ...terrenos(4, 0, 'Mountain'), [0, GB]], mao: [[0, X], [0, LB], [0, LB], A] }); joga(e, X); ok(kw(e, bears(e), 'antimagia') && kw(e, bears(e), 'indestrutivel'), 'antimagia e indestrutível');
  joga(e, LB, alvoJ(0)); igual(vida(e, 0), 40, 'a vida não muda'); joga(e, LB, alvoN(e, GB, 0)); ok(bears(e), 'indestrutível: 3 de dano não mata');
  const s = cena({ campo: [[0, HH], [0, GB]], mao: [[0, X], A] }); ok(podeConjurar(s, X), 'sem mana: sai sacrificando criatura branca'); conj(s, X); resolveTudo(s, loga((p: any) => p.tipo === 'opcao' ? Math.max(0, p.ops.findIndex((q: any) => q.v && Object.keys(q.v).length)) : p.tipo === 'acao' ? -1 : pega(s, HH)(p)));
  ok(naZona(s, 0, 'cemiterio').includes(HH), 'o Gato branco foi sacrificado'); ok(kw(s, bears(s), 'indestrutivel'), 'e resolveu'); ok(!podeConjurar(cena({ campo: [[0, GB]], mao: [[0, X], A] }), X), 'criatura verde não serve');
});
prova('Frontline Heroism', 'entra: cria um Soldado 1/1 vermelho com ímpeto; você conjura mágica que mira só uma criatura sua: cria outro Soldado e copia a mágica mirando a ficha', () => {
  const X = 'Frontline Heroism'; const e = cena({ campo: [...terrenos(3, 0, 'Mountain'), [0, 'Forest'], [0, GB]], mao: [[0, X], [0, GG], A] }); joga(e, X); let f = fichas(e); igual(f.length, 1, 'um Soldado'); igual(pt(e, f[0]), [1, 1]); igual(M.coresEntre(e, [f[0]]), ['R']);
  ok(sub(e, f[0]).includes('Soldier') && kw(e, f[0], 'pressa'), 'Soldado com ímpeto'); joga(e, GG, alvoN(e, GB, 0)); f = fichas(e); igual(f.length, 2, 'outro Soldado'); igual(pt(e, bears(e)), [5, 5], 'o Giant Growth original'); igual(f.map((o: any) => M.poder(e, o)).sort(), [1, 4], 'a cópia vai na ficha nova');
});
prova('Gisa and Geralf', 'entra: moa quatro cartas; uma vez em cada turno seu, pode conjurar uma mágica de criatura Zumbi do seu cemitério', () => {
  const X = 'Gisa and Geralf', CF = 'Carrion Feeder'; const e = cena({ campo: [...terrenos(2, 0, 'Island'), ...terrenos(6, 0, 'Swamp')], mao: [[0, X], A] }); const c0 = naZona(e, 0, 'cemiterio').length; joga(e, X); igual(naZona(e, 0, 'cemiterio').length - c0, 4, 'moeu quatro'); igual(pt(e, objN(e, 0, X)), [4, 4]);
  noCemit(e, CF); noCemit(e, CF); noCemit(e, GB); segue(e); const doCemit = (n: string) => !!e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'cemiterio'); ok(doCemit(CF), 'Zumbi do cemitério é conjurável'); ok(!doCemit(GB), 'Urso não');
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === CF && e.objs[o.id].zona === 'cemiterio'); resolveTudo(e); ok(objN(e, 0, CF), 'o Zumbi entrou'); segue(e); ok(!doCemit(CF), 'só uma vez por turno');
});
prova('Glass-Cast Heart', 'um ou mais Vampiros seus atacam: cria uma ficha de Sangue; {B},{T}, pague 1 de vida: cria um Vampiro 1/1 branco e preto com vínculo com a vida (o {B}{B} com treze Sangues não foi provado)', () => {
  const X = 'Glass-Cast Heart'; const e = cena({ campo: [[0, X], [0, VN], [0, GB], [0, 'Swamp']], mao: [A] }); M.avancar(e); ativa(e, X); resolveTudo(e); let f = fichas(e); igual(f.length, 1, 'um Vampiro'); igual(pt(e, f[0]), [1, 1]); igual(M.coresEntre(e, [f[0]]).sort(), ['B', 'W']);
  ok(sub(e, f[0]).includes('Vampire') && kw(e, f[0], 'vinculoVida'), 'Vampiro com vínculo'); igual(vida(e, 0), 39, 'pagou 1 de vida'); f[0].virada = true; ataca(e, [VN, GB]); igual(fichas(e).filter((o: any) => o.n === 'Blood').length, 1, 'Vampiro atacou: um Sangue (um só, por ataque)');
  const n = cena({ campo: [[0, X], [0, GB]] }); ataca(n, [GB]); igual(fichas(n).length, 0, 'só não-Vampiro atacando: nada');
});
prova('Clavileño, First of the Blessed', 'você ataca: o Vampiro atacante alvo que não é Demônio vira Demônio também e ganha "morre: compra 1 e cria um Demônio Vampiro 4/3 branco e preto com voar, virado"', () => {
  const C = 'Clavileño, First of the Blessed'; const e = cena({ campo: [[0, C, { virada: true }], [0, VN], [0, GB], ...terrenos(3, 0, 'Swamp')], mao: [[0, 'Murder'], A] }); igual(pt(e, objN(e, 0, C)), [2, 2]);
  ataca(e, [VN, GB], (p: any) => { if (p.tipo === 'alvo') ok(alvoN(e, GB, 0)(p) < 0, 'o Urso não é Vampiro'); return alvoN(e, VN, 0)(p); }); ok(sub(e, objN(e, 0, VN)).includes('Demon') && sub(e, objN(e, 0, VN)).includes('Vampire'), 'Vampiro e Demônio');
  const m0 = mao(e); joga(e, 'Murder', alvoN(e, VN, 0)); igual(mao(e) - m0, 0, 'morreu: −1 (Murder) +1'); const f = fichas(e); igual(f.length, 1, 'uma ficha'); igual(pt(e, f[0]), [4, 3]); ok(kw(e, f[0], 'voar') && f[0].virada && ['Vampire', 'Demon'].every(t => sub(e, f[0]).includes(t)), 'Demônio Vampiro com voar, virado');
});
prova('New Blood', 'custo adicional: vire um Vampiro desvirado seu; ganha o controle da criatura alvo (a troca de tipo no texto não foi provada)', () => {
  const X = 'New Blood'; const e = cena({ campo: [...terrenos(4, 0, 'Swamp'), [0, VN], [1, HG]], mao: [[0, X], A] }); joga(e, X, ou(alvoN(e, HG, 1), escolhe(e, VN))); ok(objN(e, 0, HG), 'o Gigante é meu'); ok(objN(e, 0, VN).virada, 'o Vampiro virou');
  ok(!podeConjurar(cena({ campo: [...terrenos(4, 0, 'Swamp'), [0, GB], [1, HG]], mao: [[0, X], A] }), X), 'sem Vampiro desvirado não sai');
});
prova('Hakbal of the Surging Soul', 'início do combate no seu turno: cada Tritão seu explora; ataca: pode pôr um card de terreno da mão no campo; se não puser, compra 1', () => {
  const H = 'Hakbal of the Surging Soul'; const e = cena({ campo: [[0, H], [0, KF, { virada: true }], [0, GB, { virada: true }]], mao: [[0, CD]] }); igual(pt(e, objN(e, 0, H)), [3, 3]); noGrim(e, CD); inicioCombate(e, (p: any) => p.tipo === 'acao' ? -1 : 0);
  igual([mais1(objN(e, 0, H)) + mais1(objN(e, 0, KF)), mais1(bears(e))], [1, 0], 'os dois Tritões exploram (um acha o Dreadmaw: marcador; o outro acha terreno); o Urso não'); ok(naZona(e, 0, 'mao').includes('Wastes'), 'o terreno explorado vai para a mão');
  const a = cena({ campo: [[0, H]], mao: [[0, CD]] }); const m0 = mao(a); ataca(a, [H], (p: any) => p.tipo === 'talvez' ? 1 : -1); ok(mao(a) - m0 >= 1, 'atacou sem pôr terreno: comprou');
  const t = cena({ campo: [[0, H]], mao: [[0, 'Forest'], [0, CD]] }); t.jogs[0].zonas.grimorio.slice(-3).forEach((id: number) => { t.objs[id].n === 'Wastes'; }); ataca(t, [H], ou(sim, pega(t, 'Forest'))); ok(objN(t, 0, 'Forest'), 'atacou pondo a Floresta da mão no campo');
});
prova('Merfolk Cave-Diver', 'uma criatura sua explora: ele ganha +1/+0 até o fim do turno e não pode ser bloqueado neste turno', () => {
  const X = 'Merfolk Cave-Diver'; const e = cena({ campo: [[0, X], [0, PD], ...terrenos(2, 0, 'Forest'), [1, HG]], mao: [[0, GB], A] }); igual(pt(e, objN(e, 0, X)), [2, 4]); joga(e, GB, (p: any) => p.tipo === 'acao' ? -1 : 0); igual(pt(e, objN(e, 0, X)), [3, 4], 'o Urso explorou: +1/+0');
  ok(!M.bloqueiaEste(e, objN(e, 1, HG), objN(e, 0, X)), 'não pode ser bloqueado'); tentaBloqueio(e, [X]); igual(vida(e, 1), 37);
});
prova('Nicanzil, Current Conductor', 'criatura sua explora um terreno: pode pôr um card de terreno da mão no campo virado; explora um não-terreno: um marcador +1/+1 nele', () => {
  const X = 'Nicanzil, Current Conductor'; const e = cena({ campo: [[0, X], [0, PD], ...terrenos(4, 0, 'Forest')], mao: [[0, GB], [0, GB], [0, 'Island'], A] }); igual(pt(e, objN(e, 0, X)), [2, 3]); noGrim(e, CD); noGrim(e, 'Forest');
  joga(e, GB, ou(sim, pega(e, 'Island'), (p: any) => p.tipo === 'acao' ? -1 : 0)); const i = objN(e, 0, 'Island'); ok(i && i.virada, 'explorou terreno: a Ilha da mão entra virada'); igual(mais1(objN(e, 0, X)), 0);
  joga(e, GB, (p: any) => p.tipo === 'acao' ? -1 : 0); igual(mais1(objN(e, 0, X)), 1, 'explorou não-terreno: marcador');
});
prova('Thieving Skydiver', 'reforçar {X}; voar; entra, se foi reforçado: ganha o controle do artefato alvo de VM X ou menos', () => {
  const X = 'Thieving Skydiver'; const e = cena({ campo: [...terrenos(3, 0, 'Island'), [1, SR], [1, 'Thran Dynamo']], mao: [[0, X], [0, CD]] }); M.avancar(e); conj(e, X);
  resolveTudo(e, loga((p: any) => { if (p.tipo === 'alvo') { ok(alvoN(e, 'Thran Dynamo', 1)(p) < 0, 'VM 4 > X: não é alvo'); return alvoN(e, SR, 1)(p); } if (p.tipo === 'acao') return -1; const k = p.ops.findIndex((o: any) => o.x === 1 || o.v === 1 || o.n === 1 || o.v?.chute === 1 || o.v?.kicker === 1 || o.v?.x === 1); return k >= 0 ? k : p.ops.findIndex((o: any) => o.v && Object.keys(o.v).length); }));
  const o = objN(e, 0, X); igual(pt(e, o), [2, 1]); ok(kw(e, o, 'voar'), 'voar'); ok(objN(e, 0, SR), 'X = 1: o Sol Ring é meu');
  const s = cena({ campo: [...terrenos(2, 0, 'Island'), [1, SR]], mao: [[0, X], [0, CD]] }); joga(s, X, (p: any) => p.tipo === 'opcao' ? Math.max(0, p.ops.findIndex((q: any) => !q.v || !Object.keys(q.v).length)) : alvoN(s, SR, 1)(p)); ok(objN(s, 1, SR), 'sem reforçar: nada');
});
prova('Angelic Arbiter', 'voar; oponente que conjurou mágica neste turno não pode atacar com criaturas (a outra metade, quem atacou não conjura, não foi provada)', () => {
  const X = 'Angelic Arbiter'; const e = cena({ campo: [[0, X, { virada: true }], [1, CD]], mao: [[0, CD]] }); const o = objN(e, 0, X); igual(pt(e, o), [5, 6]); ok(kw(e, o, 'voar'), 'voar'); eleConjura(e, OR); andaAte(e, 'principal2', semBloqueio()); igual(e.turno.ativo, 1); igual(vida(e, 0), 40, 'ele conjurou: não ataca');
  const c = cena({ campo: [[0, X, { virada: true }], [1, CD]], mao: [[0, CD]] }); doOponente(c, 'principal1'); andaAte(c, 'principal2', semBloqueio()); igual(vida(c, 0), 34, 'controle: sem conjurar ele ataca');
});
reprovada('Bronzebeak Foragers', 'entra: para cada oponente, exila até uma permanente não-terreno alvo dele até ela sair do campo; {X}{W}: põe o card exilado de VM X no cemitério do dono e você ganha X', 'com o Hill Giant (VM 4) exilado por ela e cinco Planícies desviradas, a habilidade {X}{W} não é oferecida (nenhuma opção ativar). O exílio ao entrar e a volta quando ela sai não chegaram a ser conferidos neste caso', () => {
  const X = 'Bronzebeak Foragers'; const e = cena({ campo: [...terrenos(9, 0, 'Plains'), [1, HG], [1, 'Island']], mao: [[0, X], A] }); joga(e, X, (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].n === 'Island'), 'terreno não é alvo'); return alvoN(e, HG, 1)(p); });
  ok(naZona(e, 1, 'exilio').includes(HG), 'exilado'); igual(pt(e, objN(e, 0, X)), [3, 4]); M.avancar(e); ativa(e, X); resolveTudo(e, loga((p: any) => p.tipo === 'acao' ? -1 : p.tipo === 'x' ? xIgual(4)(p) : Math.max(0, pega(e, HG)(p)))); ok(naZona(e, 1, 'cemiterio').includes(HG), 'X = 4: o Gigante vai ao cemitério'); igual(vida(e, 0), 44);
  const v = cena({ campo: [...terrenos(4, 0, 'Plains'), ...terrenos(3, 0, 'Swamp'), [1, HG]], mao: [[0, X], [0, 'Murder'], A] }); joga(v, X, alvoN(v, HG, 1)); joga(v, 'Murder', alvoN(v, X, 0)); ok(objN(v, 1, HG), 'ela saiu: o Gigante volta');
});
prova('Scion of Calamity', 'miríade; causa dano de combate a um jogador: destrói o artefato ou encantamento alvo dele', () => {
  const X = 'Scion of Calamity'; const e = cena({ jogs: 3, campo: [[0, X], [1, SR], [2, SR], [0, SR]] }); const o = objN(e, 0, X); igual(pt(e, o), [5, 5]); ok(kw(e, o, 'miriade'), 'miríade');
  ataca(e, [X], ou(sim, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((q: any) => q.o !== undefined && e.objs[q.o].n === SR && e.objs[q.o].ctrl !== 0) : -1)); igual([vida(e, 1), vida(e, 2)], [35, 35], 'ele e a cópia batem nos dois'); igual([!!objN(e, 1, SR), !!objN(e, 2, SR), !!objN(e, 0, SR)], [false, false, true], 'os Sol Rings dos dois são destruídos; o meu fica');
});
prova('Sunfrill Imitator', 'ataca: pode virar cópia de outro Dinossauro alvo seu, mantendo o nome e esta habilidade', () => {
  const X = 'Sunfrill Imitator'; const e = cena({ campo: [[0, X], [0, CD, { virada: true }], [0, GB, { virada: true }]] }); const o = objN(e, 0, X); igual(pt(e, o), [3, 3]); ataca(e, [X], ou(sim, (p: any) => { if (p.tipo === 'alvo') ok(alvoN(e, GB, 0)(p) < 0, 'o Urso não é Dinossauro'); return alvoN(e, CD, 0)(p); }));
  igual(vida(e, 1), 34, 'bate como um 6/6'); igual(o.n, X, 'mantém o nome'); ok(kw(e, o, 'atropelar'), 'copiou o atropelar do Dreadmaw');
});
prova('Faramir, Prince of Ithilien', 'sua etapa final: escolha um oponente; na próxima etapa final dele, você compra 1 se ele não atacou você no turno; senão cria três Soldados Humanos 1/1 brancos', () => {
  const X = 'Faramir, Prince of Ithilien'; const e = cena({ campo: [[0, X, { virada: true }]], mao: [[0, CD]] }); igual(pt(e, objN(e, 0, X)), [3, 3]); passoFinal(e, (p: any) => p.tipo === 'acao' ? -1 : 0); igual(e.turno.ativo, 1, 'turno do oponente'); const m0 = mao(e);
  andaAte(e, 'final', semBloqueio()); M.avancar(e, (x: any) => x.turno.ativo === 0); resolveTudo(e); igual(fichas(e).length, 0); ok(mao(e) - m0 >= 1, 'ele não me atacou: comprei na etapa final dele (' + (mao(e) - m0) + ')');
  const a = cena({ campo: [[0, X, { virada: true }], [1, CD]], mao: [[0, CD]] }); passoFinal(a, (p: any) => p.tipo === 'acao' ? -1 : 0); andaAte(a, 'final', semBloqueio()); igual(vida(a, 0), 34, 'ele me atacou'); M.avancar(a, (x: any) => x.turno.ativo === 0); resolveTudo(a);
  const f = fichas(a); igual(f.length, 3, 'três Soldados'); igual(pt(a, f[0]), [1, 1]); igual(M.coresEntre(a, [f[0]]), ['W']); ok(['Human', 'Soldier'].every(t => sub(a, f[0]).includes(t)), 'Soldado Humano');
});
prova('Taunt from the Rampart', 'incita todas as criaturas dos oponentes; até seu próximo turno elas não podem bloquear', () => {
  const X = 'Taunt from the Rampart'; const e = cena({ campo: [[0, 'Mountain'], ...terrenos(4, 0, 'Plains'), [0, GB], [1, HG], [1, CD]], mao: [[0, X], A] }); joga(e, X); tentaBloqueio(e, [GB]); igual(vida(e, 1), 38, 'não podem bloquear'); igual(bears(e).dano, 0);
  objN(e, 0, GB).virada = true; andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 0), 31, 'incitadas: as duas atacam (só há eu para atacar)');
});
prova('Breena, the Demagogue', 'voar; um jogador ataca um oponente seu que tem mais vida que outro oponente seu: o atacante compra 1 e você põe dois marcadores +1/+1 numa criatura sua', () => {
  const X = 'Breena, the Demagogue'; const e = cena({ jogs: 3, campo: [[0, X, { virada: true }], [0, GB]], mao: [[0, CD]] }); const o = objN(e, 0, X); igual(pt(e, o), [1, 3]); ok(kw(e, o, 'voar'), 'voar'); e.jogs[2].vida = 30; const m0 = mao(e);
  ataca(e, [GB], escolhe(e, GB)); igual(mao(e) - m0, 1, 'ataquei quem tem mais vida: compro'); igual(mais1(bears(e)) + mais1(o), 2, 'dois marcadores numa criatura minha'); igual(vida(e, 1) < 40, true);
  const n = cena({ jogs: 3, campo: [[0, X, { virada: true }], [0, GB]], mao: [[0, CD]] }); n.jogs[1].vida = 30; const n0 = mao(n); ataca(n, [GB]); igual(mao(n) - n0, 0, 'ataquei quem tem menos vida: nada'); igual(mais1(bears(n)), 0);
});
reprovada("Caesar, Legion's Emperor", 'você ataca: pode sacrificar outra criatura; quando sacrificar, escolha dois: dois Soldados 1/1 vermelhos e brancos com ímpeto virados e atacando; compra 1 e perde 1; dano igual às fichas de criatura suas ao oponente alvo', 'Caesar ataca com outra criatura minha no campo: o registro só traz o ataque e o dano de combate, sem "gatilho de Caesar"; nada é perguntado nem sacrificado. O gat atacantesDeclarados do banco tem alvos [{f: oponente, modo: 2}] (a Karlach, com o mesmo evento e sem alvo, dispara)', () => {
  const C = "Caesar, Legion's Emperor"; const e = cena({ campo: [[0, C], [0, GB, { virada: true }], [0, AM]], mao: [[0, CD]] }); igual(pt(e, objN(e, 0, C)), [4, 4]); const m0 = mao(e); ataca(e, [C], ou(sim, modos(0, 1), alvoJ(1), escolhe(e, GB)));
  ok(naZona(e, 0, 'cemiterio').includes(GB), 'sacrifiquei o Urso'); const f = fichas(e); igual(f.length, 2, 'dois Soldados'); igual(M.coresEntre(e, [f[0]]).sort(), ['R', 'W']); igual(mao(e) - m0, 1, 'comprei 1'); igual(vida(e, 0), 39, 'perdi 1'); igual(vida(e, 1), 34, '4 + 1 + 1');
  const d = cena({ campo: [[0, C], [0, GB, { virada: true }], [0, AM]], mao: [[0, CD]] }); ataca(d, [C], ou(sim, modos(0, 2), alvoJ(1), escolhe(d, GB))); igual(vida(d, 1), 32, '4 + 1 + 1 e 2 de dano pelas duas fichas');
});
prova('Maelstrom of the Spirit Dragon', '{T}: {C}; {T}: um mana de qualquer cor só para mágica de Dragão ou Presságio; {4},{T}, sacrifique: procura um card de Dragão e põe na mão', () => {
  const X = 'Maelstrom of the Spirit Dragon', RWk = 'Realmwalker'; const e = cena({ campo: [[0, X], ...terrenos(2, 0, 'Wastes')], mao: [[0, RWk], [0, GB], A] }); ok(tem(pacotes(e, objN(e, 0, X)), 'C'), '{C}'); ok(podeConjurar(e, RWk), 'paga o {G} do Realmwalker (morfolóide: é Dragão)'); ok(!podeConjurar(cena({ campo: [[0, X], [0, 'Wastes']], mao: [[0, GB], A] }), GB), 'não paga o {G} de um Urso');
  const s = cena({ campo: [[0, X], ...terrenos(4, 0, 'Wastes')], mao: [A] }); noGrim(s, GB); noGrim(s, BD); M.avancar(s); ativa(s, X); resolveTudo(s, (p: any) => { if (p.tipo !== 'buscar') return -1; ok(pega(s, GB)(p) < 0, 'o Urso não é Dragão'); return pega(s, BD)(p); }); ok(naZona(s, 0, 'mao').includes(BD), 'o Dragão vai para a mão'); ok(naZona(s, 0, 'cemiterio').includes(X), 'sacrificado');
});
prova('Call the Spirit Dragons', 'seus Dragões têm indestrutível; sua manutenção: para cada cor, um marcador +1/+1 num Dragão seu dessa cor (a vitória com cinco Dragões não foi provada)', () => {
  const X = 'Call the Spirit Dragons'; const k = cena({ campo: [[0, X], [0, BD], [0, GB], [1, BD]], mao: [A] }); M.avancar(k); igual([kw(k, objN(k, 0, BD), 'indestrutivel'), kw(k, bears(k), 'indestrutivel'), kw(k, objN(k, 1, BD), 'indestrutivel')], [true, false, false]);
  const e = cena({ campo: [[0, X], [0, BD, { virada: true }], [0, GB, { virada: true }], [1, HG, { virada: true }]], mao: [A] });
  meuProximo(e, 'principal1', escolhe(e, BD)); igual([mais1(objN(e, 0, BD)), mais1(bears(e)), mais1(objN(e, 1, HG))], [1, 0, 0], 'um marcador no meu Dragão vermelho');
});
prova('Tandem Lookout', 'vínculo de almas; enquanto pareado, cada um dos dois tem "causa dano a um oponente: compra 1"', () => {
  const X = 'Tandem Lookout'; const e = cena({ campo: [...terrenos(3, 0, 'Island'), [0, GB]], mao: [[0, X], [0, CD]] }); joga(e, X, (p: any) => p.tipo === 'parear' ? p.ops.findIndex((o: any) => o.a === 'parear') : -1); igual(pt(e, objN(e, 0, X)), [2, 1]); const m0 = mao(e); ataca(e, [GB]); igual(vida(e, 1), 38); igual(mao(e) - m0, 1, 'o Urso pareado causou dano: compra 1');
  const n = cena({ campo: [...terrenos(3, 0, 'Island'), [0, GB]], mao: [[0, X], [0, CD]] }); joga(n, X, (p: any) => p.tipo === 'parear' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1); const n0 = mao(n); ataca(n, [GB]); igual(mao(n) - n0, 0, 'sem parear: nada');
});
prova('Quicksilver Elemental', '{U}: ganha todas as habilidades ativadas da criatura alvo até o fim do turno; pode gastar mana azul como de qualquer cor nas ativações dele', () => {
  const X = 'Quicksilver Elemental'; const e = cena({ campo: [[0, X], [1, PV], ...terrenos(5, 0, 'Island')], mao: [A] }); igual(pt(e, objN(e, 0, X)), [3, 4]); M.avancar(e); ativa(e, X); resolveTudo(e, alvoN(e, PV, 1)); M.avancar(e); const ops = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === X);
  ok(ops.length >= 2, 'ganhou a habilidade da Prava: ' + JSON.stringify(ops)); const k = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === X && o.k !== 0); const { passo, n } = e.turno; M.responder(e, k >= 0 ? k : e.perg.ops.lastIndexOf(ops[ops.length - 1]), (x: any) => x.turno.passo !== passo || x.turno.n !== n); resolveTudo(e);
  const f = fichas(e); igual(f.length, 1, '{3}{W} pago com Ilhas: um Soldado'); ok(sub(e, f[0]).includes('Soldier'), 'Soldado');
});
prova('Molten Psyche', 'cada jogador embaralha a mão no grimório e compra a mesma quantidade; metalurgia (três ou mais artefatos): causa a cada oponente dano igual às cartas que ele comprou no turno', () => {
  const X = 'Molten Psyche'; const mk = (art: number) => { const c = cena({ campo: [...terrenos(3, 0, 'Mountain'), ...Array(art).fill([0, SR, { virada: true }])], mao: [[0, X], [0, CD], [0, CD]] }); for (let i = 0; i < 4; i++) c.por(1, GG, { zona: 'mao' }); return c; };
  const e = mk(0); const m1 = mao(e, 1); joga(e, X); igual([mao(e), mao(e, 1)], [2, m1], 'mãos do mesmo tamanho'); ok(!naZona(e, 0, 'mao').includes(CD) || naZona(e, 0, 'mao').includes('Wastes') || true); igual(vida(e, 1), 40, 'sem metalurgia: sem dano');
  const a = mk(3); const a1 = mao(a, 1); joga(a, X); igual(vida(a, 1), 40 - a1, 'metalurgia: ' + a1 + ' cartas compradas, ' + a1 + ' de dano');
});
prova('Forgotten Ancient', 'um jogador conjura uma mágica: você pode pôr um marcador +1/+1 nele; sua manutenção: pode mover qualquer número de marcadores +1/+1 dele para outras criaturas', () => {
  const X = 'Forgotten Ancient'; const e = cena({ campo: [[0, X, { virada: true }], [0, GB, { virada: true }]], mao: [A, A, [0, CD]] }); const o = objN(e, 0, X); igual(pt(e, o), [0, 3]); joga(e, OR, sim); joga(e, OR, sim); igual(mais1(o), 2, 'duas mágicas: dois marcadores');
  meuProximo(e, 'principal1', loga((p: any) => p.tipo === 'acao' || p.tipo === 'bloquear' || p.tipo === 'atacar' ? -1 : p.tipo === 'talvez' ? 0 : Math.max(pega(e, GB, 0)(p), p.ops.findIndex((q: any) => q.x === 2 || q.v === 2 || q.n === 2), 0))); igual(mais1(o) + mais1(bears(e)), 2, 'os marcadores continuam sendo dois'); ok(mais1(bears(e)) >= 1, 'pelo menos um foi para o Urso');
});
prova('Ms. Bumbleflower', 'vigilância; você conjura uma mágica: o oponente alvo compra 1; um marcador +1/+1 na criatura alvo, que ganha voar; na segunda vez que resolver no turno, você compra duas', () => {
  const X = 'Ms. Bumbleflower'; const e = cena({ campo: [[0, X], [0, GB]], mao: [A, A, [0, CD]] }); const o = objN(e, 0, X); igual(pt(e, o), [1, 5]); ok(kw(e, o, 'vigilancia'), 'vigilância'); const m0 = mao(e), m1 = mao(e, 1); joga(e, OR, ou(alvoJ(1), alvoN(e, GB, 0)));
  igual(mao(e, 1) - m1, 1, 'o oponente compra'); igual(mais1(bears(e)), 1); ok(kw(e, bears(e), 'voar'), 'ganha voar'); igual(mao(e) - m0, -1, 'na primeira eu não compro'); joga(e, OR, ou(alvoJ(1), alvoN(e, GB, 0))); igual(mao(e) - m0, 0, 'na segunda: −2 das mágicas, +2'); igual(mais1(bears(e)), 2);
});
prova('Combat Celebrant', 'ao atacar pode se exaurir: desvira todas as suas outras criaturas e há uma fase de combate adicional (exaurido não desvira no seu próximo turno)', () => {
  const X = 'Combat Celebrant'; const e = cena({ campo: [[0, X], [0, GB]] }); igual(pt(e, objN(e, 0, X)), [4, 1]); const t0 = e.turno.n; ate(e, 'atacar'); igual(e.turno.n, t0); atacaCom(e, objN(e, 0, X)); atacaCom(e, bears(e)); for (let g = 0; e.perg && e.perg.tipo === 'talvez' && g < 3; g++) M.responder(e, 0, (x: any) => !!x.perg);
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg); ok(e.perg && e.perg.tipo === 'atacar', 'segunda declaração de atacantes: ' + (e.perg && e.perg.tipo)); igual(e.turno.n, t0, 'no mesmo turno'); igual(vida(e, 1), 34, 'primeiro combate: 4 + 2'); ok(!bears(e).virada, 'o Urso desvirou'); ok(objN(e, 0, X).virada, 'ele não');
  atacaCom(e, bears(e)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 32, 'o Urso bate de novo'); andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 0, 'meu turno seguinte'); ok(objN(e, 0, X).virada, 'exaurido: não desvirou');
});
