// src/motor/testes/prova/banco30-lote47.test.ts — T69 lote 47: banco de 30 por frequência (magos da Inalla que faltavam: Cyclone Summoner, Dour
// Port-Mage, Dualcaster Mage, Galecaster Colossus, Kess, Mysidian Elder, Naban, Naru Meha, Puppeteer Clique, Ruthless Technomancer, Sea Gate Oracle,
// Spellseeker, Timestream Navigator, Vedalken Aethermage, Venser Shaper Savant, Watcher for Tomorrow, Molten Echoes, Displace, Ghostly Flicker,
// Wizard's Retort, Circle of Power, Cornered by Black Mages, Step Through, Unearth; começo de Gondor/Rohan: Éowyn Shieldmaiden, Crown of Gondor,
// Door of Destinies, Horn of Gondor).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes (terreno básico).
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1. Magos "de apoio": Archaeomancer (1/2 Humano Mago), Cloudkin Seer (2/1 voar, compra 1 ao entrar).
import { appendFileSync } from 'node:fs';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG47;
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

const RR = 'Ripjaw Raptor', CS = 'Cloudkin Seer', AM = 'Archaeomancer';
const terras = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && M.temTipo(e, o, 'Land'));
const sub = (e: any, o: any) => M.dadoDe(e, o).sub || [];
/** em pergunta que não é de prioridade nem de alvo/sim-não, escolhe a primeira opção com um dos nomes; sem nenhuma, 'pronto' */
const escolhe = (e: any, ...ns: string[]) => (p: any) => { if (['acao', 'alvo', 'talvez', 'modo', 'bloquear', 'atacar'].includes(p.tipo)) return -1; const k = p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && ns.includes(e.objs[i]?.n))); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
/** conjura e responde só as perguntas da conjuração (alvo, custo): a mágica fica na pilha e a prioridade volta para mim */
const lanca = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); conj(e, n); const { passo, n: t } = e.turno; for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 10; g++) { const k = loga(f)(e.perg); M.responder(e, k >= 0 ? k : M.agenteBasico()(e, e.perg), (x: any) => x.turno.passo !== passo || x.turno.n !== t); } ok(e.pilha.length, n + ' na pilha'); };
/** alvo: o oponente se ele for opção; senão a primeira opção (a mágica na pilha) */
const opOuPrimeiro = (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.jog === 1)) : -1;
/** alvos diferentes a cada pergunta */
const distintos = (e: any, n?: string) => { const usados: number[] = []; return (p: any) => { if (p.tipo !== 'alvo') return -1; const i = p.ops.findIndex((o: any) => o.o !== undefined && !usados.includes(o.o) && (!n || e.objs[o.o].n === n)); if (i >= 0) usados.push(p.ops[i].o); return i; }; };
const ehMagoFicha = (e: any, o: any) => { igual(pt(e, o), [0, 1], 'ficha 0/1'); igual(M.coresEntre(e, [o]), ['B']); ok(sub(e, o).includes('Wizard'), 'Mago'); };

// ---------- magos da Inalla (resto) ----------
prova('Cyclone Summoner', 'entra, se conjurado da mão: devolve todas as permanentes às mãos dos donos, menos Gigantes, Magos e terrenos', () => {
  const C = 'Cyclone Summoner'; const campo: any[] = [[0, 'Grizzly Bears'], [0, 'Sol Ring'], [0, AM], [1, 'Hill Giant'], [1, 'Grizzly Bears'], [1, 'Sol Ring'], [1, 'Forest']];
  const e = cena({ campo: [...terrenos(7, 0, 'Island'), ...campo], mao: [[0, C]] }); joga(e, C); igual(noCampo(e, 0).filter((n: string) => n !== 'Island').sort(), [AM, C], 'meus: só os Magos (ele é Gigante Mago)'); igual(noCampo(e, 1).sort(), ['Forest', 'Hill Giant'], 'dele: Gigante e terreno');
  ok(['Grizzly Bears', 'Sol Ring'].every(n => naZona(e, 0, 'mao').includes(n) && naZona(e, 1, 'mao').includes(n)), 'cada uma na mão do dono'); igual(terras(e).length, 7); igual(pt(e, objN(e, 0, C)), [7, 7]);
  const n = cena({ campo, mao: [A] }); entra(n, 0, C); igual(n.campo.length, campo.length + 1, 'sem conjurar da mão: nada');
});
prova('Dour Port-Mage', 'uma ou mais outras criaturas suas saem do campo sem morrer: compra 1; {1}{U},{T}: devolve outra criatura alvo sua à mão do dono', () => {
  const D = 'Dour Port-Mage'; const e = cena({ campo: [[0, D], ...terrenos(2, 0, 'Island'), [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [A] }); igual(pt(e, objN(e, 0, D)), [1, 3]); M.avancar(e); const m0 = mao(e); ativa(e, D);
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') igual(p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n), ['Grizzly Bears'], 'só outra criatura minha'); return alvoN(e, 'Grizzly Bears', 0)(p); }); igual(mao(e) - m0, 2, 'o Urso volta à mão e compro 1');
  const m = cena({ campo: [[0, D], ...terrenos(3, 0, 'Swamp'), [0, 'Grizzly Bears']], mao: [[0, 'Murder'], A] }); const k0 = mao(m); joga(m, 'Murder', alvoN(m, 'Grizzly Bears', 0)); igual(mao(m) - k0, -1, 'morrendo não compra');
});
prova('Dualcaster Mage', 'lampejo; entra: copia a mágica instantânea ou feitiço alvo; pode escolher novos alvos', () => {
  const D = 'Dualcaster Mage'; const e = cena({ campo: terrenos(4, 0, 'Mountain'), mao: [[0, 'Shock'], [0, D]] }); lanca(e, 'Shock', alvoJ(1)); ok(temOp(e, 'conjurar', D), 'lampejo: com mágica na pilha'); conj(e, D); resolveTudo(e, loga(opOuPrimeiro));
  igual(vida(e, 1), 36, 'Shock + cópia: 4 de dano'); igual(pt(e, objN(e, 0, D)), [2, 2]); igual(naZona(e, 0, 'cemiterio'), ['Shock'], 'só o original vai ao cemitério');
});
prova('Galecaster Colossus', 'vire um Mago desvirado seu: devolve a permanente não-terreno alvo que você não controla à mão do dono', () => {
  const G = 'Galecaster Colossus'; const e = cena({ campo: [[0, G], [0, 'Grizzly Bears'], [0, 'Sol Ring'], [1, 'Hill Giant'], [1, 'Forest']], mao: [A] }); igual(pt(e, objN(e, 0, G)), [5, 6]); M.avancar(e); ativa(e, G);
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') igual(p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n), ['Hill Giant'], 'só não-terreno que não controlo'); return alvoN(e, 'Hill Giant', 1)(p); });
  ok(naZona(e, 1, 'mao').includes('Hill Giant'), 'Gigante na mão do dono'); ok(objN(e, 0, G).virada, 'o Mago (ele mesmo) virou'); ok(!bears(e).virada, 'o Urso não paga'); ok(!temAtivar(e, G), 'sem Mago desvirado não ativa');
});
prova('Kess, Dissident Mage', 'voar; uma vez em cada turno seu, pode conjurar uma mágica instantânea ou feitiço do seu cemitério; ela é exilada em vez de voltar ao cemitério', () => {
  const K = 'Kess, Dissident Mage'; const e = cena({ campo: [[0, K], ...terrenos(2, 0, 'Mountain')], mao: [A] }); noCemit(e, 'Shock'); noCemit(e, 'Shock'); noCemit(e, 'Grizzly Bears'); ok(M.temKw(e, objN(e, 0, K), 'voar'), 'voar'); igual(pt(e, objN(e, 0, K)), [3, 4]);
  M.avancar(e); ok(temOp(e, 'conjurar', 'Shock'), 'Shock do cemitério oferecido'); ok(!temOp(e, 'conjurar', 'Grizzly Bears'), 'criatura do cemitério não'); joga(e, 'Shock', alvoJ(1)); igual(vida(e, 1), 38); igual(naZona(e, 0, 'exilio'), ['Shock'], 'exilada');
  igual(naZona(e, 0, 'cemiterio').sort(), ['Grizzly Bears', 'Shock']); M.avancar(e); ok(!temOp(e, 'conjurar', 'Shock'), 'só uma vez por turno (ainda há uma Montanha)');
  const s = cena({ campo: terrenos(2, 0, 'Mountain'), mao: [A] }); noCemit(s, 'Shock'); M.avancar(s); ok(!temOp(s, 'conjurar', 'Shock'), 'sem a Kess não');
});
prova('Mysidian Elder', 'entra: cria um Mago 0/1 preto com "você conjura mágica não-criatura: esta ficha causa 1 de dano a cada oponente"', () => {
  const E = 'Mysidian Elder'; const e = cena({ campo: terrenos(4, 0, 'Mountain'), mao: [[0, E], [0, 'Shock'], A] }); joga(e, E); const f = fichas(e); igual(f.length, 1, 'uma ficha'); ehMagoFicha(e, f[0]);
  joga(e, 'Shock', alvoJ(1)); igual(vida(e, 1), 37, 'Shock 2 + 1 da ficha'); igual(vida(e, 0), 40); joga(e, 'Ornithopter'); igual(vida(e, 1), 37, 'mágica de criatura não dispara');
});
prova('Naban, Dean of Iteration', 'Mago seu entrando faz habilidade de permanente sua disparar: ela dispara mais uma vez', () => {
  const N = 'Naban, Dean of Iteration'; const e = cena({ campo: [[0, N], ...terrenos(3, 0, 'Island')], mao: [[0, CS], A] }); igual(pt(e, objN(e, 0, N)), [2, 1]); const m0 = mao(e); joga(e, CS); igual(mao(e) - m0, 1, 'Mago entrando: −1 +2');
  const b = cena({ campo: [[0, N], [0, 'Elemental Bond'], ...terrenos(4, 0, 'Forest')], mao: [[0, RR], A] }); const b0 = mao(b); joga(b, RR); igual(mao(b) - b0, 0, 'não-Mago entrando: dispara uma vez só');
});
prova('Naru Meha, Master Wizard', 'lampejo; entra: copia a mágica instantânea ou feitiço alvo que você controla; outros Magos seus +1/+1', () => {
  const N = 'Naru Meha, Master Wizard'; const e = cena({ campo: [[0, 'Mountain'], ...terrenos(4, 0, 'Island'), [0, AM], [0, 'Grizzly Bears'], [1, AM]], mao: [[0, 'Shock'], [0, N]] }); lanca(e, 'Shock', alvoJ(1)); ok(temOp(e, 'conjurar', N), 'lampejo'); conj(e, N); resolveTudo(e, loga(opOuPrimeiro));
  igual(vida(e, 1), 36, 'Shock + cópia'); igual([pt(e, objN(e, 0, N)), pt(e, objN(e, 0, AM)), pt(e, bears(e)), pt(e, objN(e, 1, AM))], [[3, 3], [2, 3], [2, 2], [1, 2]], 'só os meus outros Magos +1/+1');
});
reprovada('Puppeteer Clique', 'voar; entra: põe o card de criatura alvo do cemitério de um oponente no campo sob seu controle com ímpeto, exilado na sua próxima etapa final; persistir', 'o Hill Giant do cemitério do oponente vem para o meu campo com ímpeto e ataca, mas na minha etapa final do mesmo turno continua no campo: o gatilhoAtrasado {fase final deQuem voce, fx exilar em {alvo 0}} não exila (o alvo 0 era a carta no cemitério; depois do mover não é mais achada). PROVADO: voar, 3/2, alvo só no cemitério do oponente, ímpeto e persistir (volta com −1/−1; com o marcador não volta)', () => {
  const P = 'Puppeteer Clique'; const e = cena({ campo: terrenos(5, 0, 'Swamp'), mao: [[0, P]] }); noCemit(e, 'Hill Giant', 1); noCemit(e, 'Grizzly Bears', 0);
  joga(e, P, (p: any) => { if (p.tipo === 'alvo') igual(p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n), ['Hill Giant'], 'só do cemitério do oponente'); return alvoN(e, 'Hill Giant')(p); }); const g = objN(e, 0, 'Hill Giant'); ok(g, 'Gigante dele no meu campo');
  ok(M.temKw(e, objN(e, 0, P), 'voar'), 'voar'); igual(pt(e, objN(e, 0, P)), [3, 2]); ataca(e, ['Hill Giant']); igual(vida(e, 1), 37, 'ímpeto: ataca já'); passoFinal(e); ok(!objN(e, 0, 'Hill Giant'), 'saiu na etapa final'); igual(naZona(e, 1, 'exilio'), ['Hill Giant'], 'exilado');
  const m = cena({ campo: [[0, P], ...terrenos(6, 0, 'Swamp')], mao: [[0, 'Murder'], [0, 'Murder'], A] }); joga(m, 'Murder', alvoN(m, P, 0)); ok(objN(m, 0, P), 'persistir: volta'); igual(pt(m, objN(m, 0, P)), [2, 1], 'com um −1/−1');
  joga(m, 'Murder', alvoN(m, P, 0)); ok(!objN(m, 0, P) && naZona(m, 0, 'cemiterio').includes(P), 'com marcador −1/−1 não volta');
});
prova('Ruthless Technomancer', 'entra: pode sacrificar outra criatura sua; se sim, cria Tesouros igual ao poder dela; {2}{B}, sacrifique X artefatos: devolve ao campo o card de criatura alvo com poder X ou menos do seu cemitério', () => {
  const T = 'Ruthless Technomancer'; const e = cena({ campo: [...terrenos(4, 0, 'Swamp'), [0, 'Hill Giant']], mao: [[0, T], A] }); joga(e, T, ou(sim, pega(e, 'Hill Giant', 0))); igual(tesouros(e).length, 3, 'poder 3: três Tesouros'); ok(naZona(e, 0, 'cemiterio').includes('Hill Giant'), 'sacrificada'); igual(pt(e, objN(e, 0, T)), [2, 4]);
  const n = cena({ campo: [...terrenos(4, 0, 'Swamp'), [0, 'Hill Giant']], mao: [[0, T], A] }); joga(n, T, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : pega(n, '???')(p)); if (objN(n, 0, 'Hill Giant')) igual(tesouros(n).length, 0, 'sem sacrificar: sem Tesouro');
  const r = cena({ campo: [[0, T], ...terrenos(3, 0, 'Swamp'), [0, 'Ornithopter'], [0, 'Ornithopter'], [0, 'Ornithopter']], mao: [A] }); noCemit(r, 'Hill Giant'); M.avancar(r); ativa(r, T); resolveTudo(r, loga(ou(xIgual(3), alvoN(r, 'Hill Giant'), escolhe(r, 'Ornithopter'))));
  ok(objN(r, 0, 'Hill Giant'), 'X = 3: o Gigante (poder 3) volta'); igual(quantos(r, 0, 'Ornithopter'), 0, 'três artefatos sacrificados');
  const x = cena({ campo: [[0, T], ...terrenos(3, 0, 'Swamp'), [0, 'Ornithopter'], [0, 'Ornithopter']], mao: [A] }); noCemit(x, 'Hill Giant'); M.avancar(x); if (temAtivar(x, T)) { ativa(x, T); resolveTudo(x, loga(ou(xIgual(2), alvoN(x, 'Hill Giant'), escolhe(x, 'Ornithopter')))); } ok(!objN(x, 0, 'Hill Giant'), 'com dois artefatos o poder 3 não volta');
});
prova('Sea Gate Oracle', 'entra: olha as duas do topo; uma na mão, a outra no fundo', () => {
  const S = 'Sea Gate Oracle'; const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, S], A] }); const u = noGrim(e, 'Grizzly Bears'); noGrim(e, 'Shock'); const g0 = e.jogs[0].zonas.grimorio.length; const topo = e.jogs[0].zonas.grimorio.indexOf(u.id) > g0 / 2 ? 'fim' : 'inicio';
  joga(e, S, escolhe(e, 'Shock')); ok(naZona(e, 0, 'mao').includes('Shock'), 'a escolhida na mão'); igual(u.zona, 'grimorio', 'a outra fica no grimório'); const g = e.jogs[0].zonas.grimorio; igual(g.length, g0 - 1); igual(g.indexOf(u.id), topo === 'fim' ? 0 : g.length - 1, 'no fundo'); igual(pt(e, objN(e, 0, S)), [1, 3]);
});
prova('Spellseeker', 'entra: pode procurar um card de mágica instantânea ou feitiço com VM 2 ou menos e pôr na mão', () => {
  const S = 'Spellseeker'; const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, S], A] }); noGrim(e, 'Shock'); noGrim(e, 'Divination'); noGrim(e, 'Grizzly Bears'); let viu = false;
  joga(e, S, ou(sim, (p: any) => { const k = pega(e, 'Shock')(p); if (k >= 0) { viu = true; ok(!p.ops.some((o: any) => ['Divination', 'Grizzly Bears'].includes(e.objs[o.id]?.n)), 'VM 3 e criatura não são opção'); } return k; }));
  ok(viu && naZona(e, 0, 'mao').includes('Shock'), 'Shock na mão'); igual(pt(e, objN(e, 0, S)), [1, 1]);
});
prova('Timestream Navigator', 'ascender; {2}{U}{U},{T}, ponha-o no fundo do grimório do dono: turno extra depois deste; só com a bênção da cidade', () => {
  const T = 'Timestream Navigator'; const e = cena({ campo: [[0, T], ...terrenos(9, 0, 'Island')], mao: [A] }); M.avancar(e); const t0 = e.turno.n; ativa(e, T); resolveTudo(e); igual(e.objs[e.jogs[0].zonas.grimorio.find((i: number) => e.objs[i].n === T)!]?.n, T, 'foi para o grimório');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'o próximo turno é meu de novo'); ok(e.turno.n > t0, 'turno novo'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'depois do extra, o do oponente');
  const s = cena({ campo: [[0, T], ...terrenos(4, 0, 'Island')], mao: [A] }); ok(!temAtivar(s, T), 'sem a bênção (5 permanentes) não ativa');
});
prova('Vedalken Aethermage', 'lampejo; entra: devolve o Fractius alvo à mão; reciclar-mago {3}: procura um card de Mago (a parte do Fractius não foi provada)', () => {
  const V = 'Vedalken Aethermage'; const l = cena({ campo: terrenos(2, 0, 'Island'), mao: [[0, V]] }); turnoDele(l); ok(temOp(l, 'conjurar', V), 'lampejo: sai no turno dele'); conj(l, V); resolveTudo(l); ok(objN(l, 0, V), 'entrou'); igual(pt(l, objN(l, 0, V)), [1, 2]);
  const e = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, V]] }); noGrim(e, AM); noGrim(e, 'Grizzly Bears'); M.avancar(e); ativa(e, V); let viu = false;
  resolveTudo(e, (p: any) => { const k = pega(e, AM)(p); if (k >= 0) { viu = true; ok(!p.ops.some((o: any) => e.objs[o.id]?.n === 'Grizzly Bears'), 'só Mago'); } return k; }); ok(viu && naZona(e, 0, 'mao').includes(AM), 'Mago na mão'); ok(naZona(e, 0, 'cemiterio').includes(V), 'ela foi descartada');
});
prova('Venser, Shaper Savant', 'lampejo; entra: devolve a mágica ou permanente alvo à mão do dono', () => {
  const V = 'Venser, Shaper Savant'; const e = cena({ campo: [...terrenos(4, 0, 'Island'), [1, 'Hill Giant']], mao: [[0, V], A] }); joga(e, V, alvoN(e, 'Hill Giant', 1)); ok(naZona(e, 1, 'mao').includes('Hill Giant'), 'permanente na mão do dono'); igual(pt(e, objN(e, 0, V)), [2, 2]);
  const s = cena({ campo: terrenos(4, 0, 'Island'), mao: [[0, V]] }); oponenteConjura(s, 'Divination', 3); const m1 = mao(s, 1); ok(temOp(s, 'conjurar', V), 'lampejo: em resposta'); conj(s, V);
  resolveTudo(s, loga((p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => [o.o, o.id, o.p].some((i: any) => i !== undefined && s.objs[i]?.n === 'Divination')) : -1)); igual(mao(s, 1), m1 + 1, 'a mágica volta à mão dele (sem comprar 2)'); ok(naZona(s, 1, 'mao').includes('Divination')); ok(!naZona(s, 1, 'cemiterio').includes('Divination'));
});
prova('Watcher for Tomorrow', 'esconderijo 4; entra virado; sai do campo: o card exilado vai para a mão do dono', () => {
  const W = 'Watcher for Tomorrow'; const e = cena({ campo: [...terrenos(2, 0, 'Island'), ...terrenos(3, 0, 'Swamp')], mao: [[0, W], [0, 'Murder']] }); noGrim(e, 'Shock'); const g0 = e.jogs[0].zonas.grimorio.length; joga(e, W, escolhe(e, 'Shock'));
  ok(objN(e, 0, W).virada, 'entra virado'); igual(naZona(e, 0, 'exilio'), ['Shock'], 'uma das quatro do topo exilada'); igual(e.jogs[0].zonas.grimorio.length, g0 - 1, 'as outras três ficam no grimório'); igual(pt(e, objN(e, 0, W)), [2, 1]);
  joga(e, 'Murder', alvoN(e, W, 0)); ok(naZona(e, 0, 'mao').includes('Shock'), 'saiu do campo: o exilado vem para a mão'); igual(naZona(e, 0, 'exilio'), []);
});
prova('Molten Echoes', 'ao entrar escolha um tipo; criatura não-ficha sua do tipo entra: cria uma ficha cópia com ímpeto, exilada no início da próxima etapa final', () => {
  const X = 'Molten Echoes'; const c = cena({ campo: terrenos(4, 0, 'Mountain'), mao: [[0, X], [0, CS], A] }); joga(c, X, tipoEsc(/Wizard/)); igual(objN(c, 0, X).escolha, { tipo: 'Wizard' });
  const e = cena({ campo: [[0, X, esc('Wizard')], ...terrenos(3, 0, 'Island'), ...terrenos(2, 0, 'Forest')], mao: [[0, CS], [0, 'Grizzly Bears'], A] }); const m0 = mao(e); joga(e, CS); igual(quantos(e, 0, CS), 2, 'Mago + cópia'); const f = fichas(e); igual(f.length, 1, 'uma ficha (a ficha não gera outra)');
  ok(M.temKw(e, f[0], 'pressa'), 'ficha com ímpeto'); igual(mao(e) - m0, 1, '−1 +2 (a cópia também compra)'); joga(e, 'Grizzly Bears'); igual(quantos(e, 0, 'Grizzly Bears'), 1, 'outro tipo não copia'); ate(e, 'atacar'); atacaCom(e, f[0]); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual(vida(e, 1), 38, 'a ficha ataca já');
  passoFinal(e); igual(fichas(e).length, 0, 'ficha exilada na etapa final'); igual(quantos(e, 0, CS), 1);
});
prova('Displace', 'exila até duas criaturas alvo suas e as devolve ao campo sob o controle dos donos', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), [0, CS], [0, CS, { virada: true }], [1, 'Hill Giant']], mao: [[0, 'Displace'], A] }); const m0 = mao(e);
  joga(e, 'Displace', (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].ctrl === 1), 'só criatura minha'); return distintos(e, CS)(p); }); igual(quantos(e, 0, CS), 2, 'as duas voltaram');
});
prova('Ghostly Flicker', 'exila dois artefatos, criaturas e/ou terrenos alvo seus e os devolve ao campo sob seu controle', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), [0, CS], [1, 'Hill Giant']], mao: [[0, 'Ghostly Flicker'], A] }); const m0 = mao(e); let k = 0;
  joga(e, 'Ghostly Flicker', (p: any) => { if (p.tipo !== 'alvo') return -1; ok(!p.ops.some((o: any) => o.o !== undefined && e.objs[o.o].ctrl === 1), 'só permanente minha'); return k++ === 0 ? alvoN(e, CS, 0)(p) : alvoN(e, 'Island', 0)(p); });
  igual(mao(e) - m0, 0, '−1 +1 (o Seer entrou de novo)'); igual(terras(e).filter((o: any) => !o.virada).length, 1, 'a Ilha piscada volta desvirada'); igual(quantos(e, 0, CS), 1);
});
prova("Wizard's Retort", 'custa {1} a menos se você controla um Mago; anula a mágica alvo', () => {
  const R = "Wizard's Retort"; const e = cena({ campo: [[0, AM], ...terrenos(2, 0, 'Island')], mao: [[0, R]] }); oponenteConjura(e, 'Divination', 3); const m1 = mao(e, 1); ok(temOp(e, 'conjurar', R), 'com Mago sai por {U}{U}'); conj(e, R); resolveTudo(e, loga(umAlvo));
  ok(naZona(e, 1, 'cemiterio').includes('Divination'), 'anulada'); igual(mao(e, 1), m1, 'não comprou');
  const s = cena({ campo: terrenos(2, 0, 'Island'), mao: [[0, R]] }); oponenteConjura(s, 'Divination', 3); ok(!temOp(s, 'conjurar', R), 'sem Mago custa {1}{U}{U}');
});
prova('Circle of Power', 'você compra duas e perde 2 de vida; cria um Mago 0/1 preto (dano em mágica não-criatura); seus Magos ganham +1/+0 e vínculo com a vida até o fim do turno', () => {
  const C = 'Circle of Power'; const e = cena({ campo: [...terrenos(4, 0, 'Swamp'), [0, AM], [0, 'Grizzly Bears']], mao: [[0, C], A] }); const m0 = mao(e); joga(e, C); igual(mao(e) - m0, 1, '−1 +2'); igual(vida(e, 0), 38, 'perde 2'); igual(vida(e, 1), 40);
  const f = fichas(e); igual(f.length, 1, 'uma ficha'); igual(M.coresEntre(e, [f[0]]), ['B']); ok(sub(e, f[0]).includes('Wizard'), 'Mago'); igual([pt(e, f[0]), pt(e, objN(e, 0, AM)), pt(e, bears(e))], [[1, 1], [2, 2], [2, 2]], 'Magos +1/+0 (a ficha também), o Urso não');
  ok(M.temKw(e, objN(e, 0, AM), 'vinculoVida') && !M.temKw(e, bears(e), 'vinculoVida'), 'vínculo só nos Magos'); ataca(e, [AM]); igual([vida(e, 0), vida(e, 1)], [40, 38], 'vínculo: +2');
});
prova('Cornered by Black Mages', 'o oponente alvo sacrifica uma criatura à escolha dele; cria um Mago 0/1 preto (dano em mágica não-criatura)', () => {
  const C = 'Cornered by Black Mages'; const e = cena({ campo: [...terrenos(4, 0, 'Swamp'), [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, C], [0, 'Unearth'], A] }); noCemit(e, 'Grizzly Bears'); joga(e, C, alvoJ(1));
  ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'), 'ele sacrificou'); igual(quantos(e, 0, 'Grizzly Bears'), 1, 'a minha fica'); const f = fichas(e); igual(f.length, 1); ehMagoFicha(e, f[0]);
  joga(e, 'Unearth', distintos(e, 'Grizzly Bears')); igual(vida(e, 1), 39, 'a ficha causa 1 quando conjuro mágica não-criatura');
});
prova('Step Through', 'devolve duas criaturas alvo às mãos dos donos; reciclar-mago {2}: procura um card de Mago', () => {
  const S = 'Step Through'; const e = cena({ campo: [...terrenos(5, 0, 'Island'), [1, 'Hill Giant'], [1, 'Grizzly Bears'], [0, CS]], mao: [[0, S], A] }); const usados: number[] = []; joga(e, S, (p: any) => { if (p.tipo !== 'alvo') return -1; const i = p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].ctrl === 1 && !usados.includes(o.o)); if (i >= 0) usados.push(p.ops[i].o); return i; });
  igual(criaturas(e, 1), [], 'as duas dele saem'); ok(['Hill Giant', 'Grizzly Bears'].every(n => naZona(e, 1, 'mao').includes(n)), 'na mão do dono'); ok(objN(e, 0, CS), 'a minha fica');
  const c = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, S]] }); noGrim(c, AM); noGrim(c, 'Grizzly Bears'); M.avancar(c); ativa(c, S); resolveTudo(c, pega(c, AM)); ok(naZona(c, 0, 'mao').includes(AM), 'Mago na mão'); ok(naZona(c, 0, 'cemiterio').includes(S), 'descartada');
});
prova('Unearth', 'devolve o card de criatura alvo com VM 3 ou menos do seu cemitério ao campo; reciclar {2}', () => {
  const e = cena({ campo: [[0, 'Swamp']], mao: [[0, 'Unearth'], A] }); noCemit(e, 'Grizzly Bears'); noCemit(e, 'Hill Giant'); joga(e, 'Unearth', (p: any) => { if (p.tipo === 'alvo') ok(!p.ops.some((o: any) => e.objs[o.o]?.n === 'Hill Giant'), 'VM 4 não é alvo'); return alvoN(e, 'Grizzly Bears')(p); });
  ok(bears(e), 'Urso de volta ao campo'); ok(naZona(e, 0, 'cemiterio').includes('Hill Giant'));
  const c = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, 'Unearth'], A] }); M.avancar(c); const c0 = mao(c); ativa(c, 'Unearth'); resolveTudo(c); igual(mao(c) - c0, 0, 'reciclar: −1 +1'); ok(naZona(c, 0, 'cemiterio').includes('Unearth'));
});

// ---------- Gondor e Rohan (começo) ----------
prova('Éowyn, Shieldmaiden', 'iniciativa; início do combate no seu turno, se outro Humano entrou sob seu controle no turno: cria dois Humanos Cavaleiros 2/2 vermelhos com atropelar e ímpeto; depois, com seis ou mais Humanos, compra 1', () => {
  const E = 'Éowyn, Shieldmaiden'; const e = cena({ campo: [[0, E], ...terrenos(4, 0, 'Island')], mao: [[0, AM]] }); ok(M.temKw(e, objN(e, 0, E), 'primeiroAtaque'), 'iniciativa'); joga(e, AM); const m0 = mao(e); inicioCombate(e);
  const f = fichas(e); igual(f.length, 2, 'duas fichas'); igual(pt(e, f[0]), [2, 2]); igual(M.coresEntre(e, [f[0]]), ['R']); ok(['Human', 'Knight'].every(t => sub(e, f[0]).includes(t)) && M.temKw(e, f[0], 'atropelar') && M.temKw(e, f[0], 'pressa'), 'Humano Cavaleiro, atropelar e ímpeto'); igual(mao(e) - m0, 0, 'quatro Humanos: não compra');
  const s = cena({ campo: [[0, E], [0, 'Atzocan Seer'], [0, 'Otepec Huntmaster'], ...terrenos(4, 0, 'Island')], mao: [[0, AM]] }); joga(s, AM); const s0 = mao(s); inicioCombate(s); igual(fichas(s).length, 2); igual(mao(s) - s0, 1, 'seis Humanos: compra 1');
  const n = cena({ campo: [[0, E], [0, AM], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Grizzly Bears']] }); n.turno.entraram = null; /* pôr o Mago na cena conta como 'entrou neste turno': zerar a lista */ joga(n, 'Grizzly Bears'); inicioCombate(n); igual(fichas(n).length, 0, 'nenhum Humano entrou no turno: nada');
});
prova('Crown of Gondor', 'a equipada ganha +1/+1 para cada criatura sua; criatura lendária sua entra sem haver monarca: você vira o monarca; equipar {4}, {3} a menos se você é o monarca', () => {
  const C = 'Crown of Gondor', N = 'Naban, Dean of Iteration'; const e = cena({ campo: [[0, C], [0, 'Grizzly Bears'], [0, 'Hill Giant'], [1, 'Hill Giant'], ...terrenos(4, 0, 'Wastes')], mao: [A] }); M.avancar(e); ativa(e, C); resolveTudo(e, alvoN(e, 'Grizzly Bears', 0));
  igual(pt(e, bears(e)), [4, 4], '+1/+1 por criatura minha (duas)'); igual(pt(e, objN(e, 0, 'Hill Giant')), [3, 3]);
  const m = cena({ campo: [[0, C], ...terrenos(2, 0, 'Island'), [0, 'Wastes']], mao: [[0, N], A] }); ok(!temAtivar(m, C), 'sem monarca: equipar custa {4}'); joga(m, N); ok(temAtivar(m, C), 'lendária entrou: sou monarca, equipar por {1}'); ativa(m, C); resolveTudo(m, alvoN(m, N, 0));
  igual(pt(m, objN(m, 0, N)), [3, 2], '+1/+1 (uma criatura)'); const m0 = mao(m); passoFinal(m); igual(mao(m) - m0, 1, 'monarca: compra 1 na etapa final');
});
prova('Door of Destinies', 'ao entrar escolha um tipo; você conjura mágica do tipo: um marcador de carga; suas criaturas do tipo ganham +1/+1 para cada marcador', () => {
  const D = 'Door of Destinies'; const c = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, D], [0, CS], A] }); joga(c, D, tipoEsc(/Wizard/)); igual(objN(c, 0, D).escolha, { tipo: 'Wizard' });
  const e = cena({ campo: [[0, D, esc('Wizard')], [0, AM], [1, AM], ...terrenos(3, 0, 'Island'), ...terrenos(2, 0, 'Forest')], mao: [[0, CS], [0, 'Grizzly Bears'], A] }); joga(e, CS); const carga = () => Object.values(objN(e, 0, D).marc || {}).reduce((a: number, b: any) => a + b, 0);
  igual(carga(), 1, 'um marcador de carga'); igual([pt(e, objN(e, 0, AM)), pt(e, objN(e, 0, CS)), pt(e, objN(e, 1, AM))], [[2, 3], [3, 2], [1, 2]], 'meus Magos +1/+1'); joga(e, 'Grizzly Bears'); igual(carga(), 1, 'outro tipo não põe'); igual(pt(e, bears(e)), [2, 2]);
});
prova('Horn of Gondor', 'entra: cria um Soldado Humano 1/1 branco; {3},{T}: cria X deles, X = número de Humanos seus', () => {
  const H = 'Horn of Gondor'; const e = cena({ campo: [...terrenos(6, 0, 'Wastes'), [0, AM], [0, 'Grizzly Bears']], mao: [[0, H], A] }); joga(e, H); const f = fichas(e); igual(f.length, 1, 'uma ficha ao entrar'); igual(pt(e, f[0]), [1, 1]); igual(M.coresEntre(e, [f[0]]), ['W']);
  ok(['Human', 'Soldier'].every(t => sub(e, f[0]).includes(t)), 'Soldado Humano'); ativa(e, H); resolveTudo(e); igual(fichas(e).length, 3, 'dois Humanos (Mago + ficha): mais duas'); ok(objN(e, 0, H).virada, 'virou');
});
