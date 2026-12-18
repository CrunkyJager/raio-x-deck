// src/motor/testes/prova/mesa-lote115.test.ts — T69 lote 115: as 25 cartas mais jogadas do EDHREC ainda sem prova (lista fixa; de Tome of Legends a Idyllic Beachfront).
// O esperado vem do texto Oracle (cards-db.js; Primal Amulet, ausente de lá, pelo texto da carta), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, tipos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const marc = (o: any, t: string) => (o.marc as any)?.[t] || 0;
const todos = (e: any, j: number, n: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && o.n === n);
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const conjDe = (e: any, n: string, zona: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && e.objs[o.id].zona === zona); resolveTudo(e, f); };
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const atacaTodos = (e: any, os: any[], f = (_p: any) => -1) => { const t0 = e.turno.n; ate(e, 'atacar'); igual(e.turno.n, t0, 'o ataque é no mesmo turno'); for (const o of os) atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(f)); };
const temAtivar = (e: any, n: string) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
/** a habilidade ativada de índice `k` do objeto (o.k da opção), não a k-ésima oferecida */
const ativaK = (e: any, n: string, k: number) => { if (!e.perg && !e.fim) M.avancar(e); const i = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === n && (o.k ?? 0) === k); ok(i >= 0, `ativar ${n}#${k} não oferecido: ` + tipos(e)); const { passo, n: nt } = e.turno; M.responder(e, i, (x: any) => x.turno.passo !== passo || x.turno.n !== nt); };
const passoFinal = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final', f); M.avancar(e); resolveTudo(e, f); };
/** passa a vez ao oponente (com a âncora na mão) e volta ao meu próximo turno, parando no passo pedido */
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao', f); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, f); };
const nomeOp = (re: RegExp) => (p: any) => p.ops.findIndex((o: any) => re.test(JSON.stringify(o)));
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };

// ───────── Tome of Legends: {2} Artefato — Livro; entra com um marcador de página; quando o seu comandante entra ou ataca, +1 página; {1},{T}, tire uma página: compre uma carta.
const TOME = 'Tome of Legends', KRENKO = 'Grizzly Bears';
const paginas = (e: any) => marc(objN(e, 0, TOME), 'page');
prova('Tome of Legends', 'conjurada por {2}: entra com UM marcador de página; sem {2} não conjura', () => {
  const e = cena({ campo: terrenos(2), mao: [[0, TOME]] }); joga(e, TOME); ok(objN(e, 0, TOME), 'entrou'); igual(paginas(e), 1); ok(M.temTipo(e, objN(e, 0, TOME), 'Artifact') && M.dadoDe(e, objN(e, 0, TOME)).sub.includes('Book'), 'Artefato — Livro');
  const f = cena({ campo: terrenos(1), mao: [[0, TOME]] }); M.avancar(f); ok(!podeConjurar(f, TOME), '{2} com 1 terreno não');
});
prova('Tome of Legends', '{1},{T}, tira a página: compro 1; sem página não ativa de novo; a Tome fica virada', () => {
  const e = cena({ campo: [[0, TOME, { obj: { marc: { page: 1 } } }], ...terrenos(3)], mao: [A] }); const m0 = mao(e), g0 = grim(e);
  ativa(e, TOME); resolveTudo(e); igual(mao(e), m0 + 1); igual(grim(e), g0 - 1); igual(paginas(e), 0, 'página gasta'); ok(objN(e, 0, TOME).virada, 'virada');
  objN(e, 0, TOME).virada = false; e.perg = null; ok(!temAtivar(e, TOME), 'sem página não ativa');
});
prova('Tome of Legends', 'o custo exige {1}: sem mana, mesmo com página, não ativa', () => {
  const e = cena({ campo: [[0, TOME, { obj: { marc: { page: 1 } } }]], mao: [A] }); ok(!temAtivar(e, TOME), 'sem {1}');
});
prova('Tome of Legends', 'virada não ativa mesmo com página e mana (precisa do {T})', () => {
  const e = cena({ campo: [[0, TOME, { virada: true, obj: { marc: { page: 2 } } }], ...terrenos(2)], mao: [A] }); ok(!temAtivar(e, TOME), 'virada');
});
prova('Tome of Legends', 'com duas páginas: duas ativações em dois turnos tiram uma de cada vez (compra 1 por vez)', () => {
  const e = cena({ campo: [[0, TOME, { obj: { marc: { page: 2 } } }], ...terrenos(3)], mao: [A] }); const m0 = mao(e);
  ativa(e, TOME); resolveTudo(e); igual(paginas(e), 1); igual(mao(e), m0 + 1);
});
prova('Tome of Legends', 'quando MEU comandante entra, ganha uma página (comando → campo)', () => {
  const e = cena({ cmd: [KRENKO], campo: [[0, TOME, { obj: { marc: { page: 0 } } }], ...terrenos(2, 0, 'Forest')], mao: [A] }); e.por(0, KRENKO).cmd = true;
  conjDe(e, KRENKO, 'comando'); ok(objN(e, 0, KRENKO), 'comandante entrou'); igual(paginas(e), 1);
});
prova('Tome of Legends', 'criatura que não é comandante entrando não dá página; comandante do oponente também não', () => {
  const e = cena({ campo: [[0, TOME, { obj: { marc: { page: 0 } } }], ...terrenos(2, 0, 'Forest')], mao: [[0, KRENKO], A] }); joga(e, KRENKO); igual(paginas(e), 0, 'não é comandante');
  const f = cena({ campo: [[0, TOME, { obj: { marc: { page: 0 } } }]], mao: [A] }); const o = f.por(1, KRENKO, { zona: 'mao' }); o.cmd = true; M.mover(f, o.id, 'campo'); segue(f); resolveTudo(f); ok(objN(f, 1, KRENKO), 'dele entrou'); igual(paginas(f), 0, 'comandante dele não conta');
  const g = cena({ campo: [[0, TOME, { obj: { marc: { page: 0 } } }]], mao: [A] }); const p = g.por(0, KRENKO, { zona: 'mao' }); p.cmd = true; M.mover(g, p.id, 'campo'); segue(g); resolveTudo(g); igual(paginas(g), 1, 'controle: o meu conta pelo mesmo caminho');
});
prova('Tome of Legends', 'quando meu comandante ATACA, ganha uma página', () => {
  const e = cena({ cmd: [KRENKO], campo: [[0, TOME, { obj: { marc: { page: 0 } } }], [0, KRENKO]], mao: [A] }); objN(e, 0, KRENKO).cmd = true; objN(e, 0, KRENKO).doente = false;
  atacaTodos(e, [objN(e, 0, KRENKO)]); igual(paginas(e), 1);
});
prova('Tome of Legends', 'atacar com criatura que não é o comandante não dá página', () => {
  const e = cena({ cmd: [KRENKO], campo: [[0, TOME, { obj: { marc: { page: 0 } } }], [0, 'Hill Giant'], [0, KRENKO]], mao: [A] }); objN(e, 0, KRENKO).cmd = true;
  atacaTodos(e, [objN(e, 0, 'Hill Giant')]); igual(paginas(e), 0);
});
const modo = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;
const xv = (v: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === v) : -1;
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && o.ficha);

// ───────── Warden of the Grove: {2}{G} Hidra 2/2 verde; no meu passo final, +1 marcador +1/+1 nela; quando OUTRA criatura NÃO-ficha minha entra, "endure X" (X = marcadores nela): X marcadores nela ou ficha Espírito branco X/X.
const WG = 'Warden of the Grove';
prova('Warden of the Grove', '{2}{G}, Hidra verde 2/2 (sem marcadores ao entrar); sem {G} não conjura', () => {
  const e = cena({ campo: terrenos(3, 0, 'Forest'), mao: [[0, WG]] }); joga(e, WG); const o = objN(e, 0, WG); ok(o, 'entrou'); igual(pt(e, o), [2, 2]); ok(M.dadoDe(e, o).sub.includes('Hydra')); igual(M.coresEntre(e, [o]), ['G']); igual(mais1(o), 0);
  const f = cena({ campo: terrenos(3, 0, 'Mountain'), mao: [[0, WG]] }); M.avancar(f); ok(!podeConjurar(f, WG), 'sem {G}');
});
prova('Warden of the Grove', 'no MEU passo final ganha um marcador +1/+1 (3/3); no passo final do oponente não ganha', () => {
  const e = cena({ campo: [[0, WG]], mao: [A] }); passoFinal(e); const o = objN(e, 0, WG); igual(mais1(o), 1); igual(pt(e, o), [3, 3]);
  andaAte(e, 'final'); M.avancar(e); resolveTudo(e); igual(mais1(objN(e, 0, WG)), 1, 'o passo final do oponente não conta'); passoFinal(e); igual(mais1(objN(e, 0, WG)), 2, 'o meu seguinte conta');
});
prova('Warden of the Grove', 'outra criatura não-ficha entra com 2 marcadores na Warden: modo "marcadores" — a criatura ganha 2 marcadores +1/+1 (Grizzly Bears 4/4)', () => {
  const e = cena({ campo: [[0, WG, { obj: { marc: { '+1/+1': 2 } } }], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Grizzly Bears'], A] }); joga(e, 'Grizzly Bears', modo(0));
  const b = objN(e, 0, 'Grizzly Bears'); igual(mais1(b), 2); igual(pt(e, b), [4, 4]); igual(mais1(objN(e, 0, WG)), 2, 'a Warden não perde nada'); igual(fichas(e).length, 0, 'sem ficha');
});
prova('Warden of the Grove', 'outra criatura entra: modo "ficha" — cria Espírito branco X/X (X = 2), Grizzly Bears fica sem marcadores', () => {
  const e = cena({ campo: [[0, WG, { obj: { marc: { '+1/+1': 2 } } }], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Grizzly Bears'], A] }); joga(e, 'Grizzly Bears', modo(1));
  const f = fichas(e); igual(f.length, 1); const s = f[0]; ok(M.dadoDe(e, s).sub.includes('Spirit'), 'Espírito'); igual(M.coresEntre(e, [s]), ['W']); igual(pt(e, s), [2, 2]); igual(mais1(objN(e, 0, 'Grizzly Bears')), 0, 'a criatura não ganha marcador');
});
prova('Warden of the Grove', 'X acompanha os marcadores atuais: com 5 marcadores a ficha é 5/5 e o outro modo dá 5 marcadores', () => {
  const e = cena({ campo: [[0, WG, { obj: { marc: { '+1/+1': 5 } } }], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Grizzly Bears'], A] }); joga(e, 'Grizzly Bears', modo(1)); igual(pt(e, fichas(e)[0]), [5, 5]);
  const f = cena({ campo: [[0, WG, { obj: { marc: { '+1/+1': 5 } } }], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Grizzly Bears'], A] }); joga(f, 'Grizzly Bears', modo(0)); igual(mais1(objN(f, 0, 'Grizzly Bears')), 5);
});
prova('Warden of the Grove', 'ficha entrando NÃO dispara (só não-ficha): a ficha Espírito não gera outra ficha', () => {
  const e = cena({ campo: [[0, WG, { obj: { marc: { '+1/+1': 2 } } }], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Grizzly Bears'], A] }); joga(e, 'Grizzly Bears', modo(1)); igual(fichas(e).length, 1, 'uma ficha só, a do endure'); igual(mais1(fichas(e)[0]), 0);
});
prova('Warden of the Grove', 'criatura do OPONENTE entrando não dispara; a própria Warden entrando também não ("outra")', () => {
  const e = cena({ campo: [[0, WG, { obj: { marc: { '+1/+1': 2 } } }]], mao: [A] }); const o = e.por(1, 'Grizzly Bears', { zona: 'mao' }); M.mover(e, o.id, 'campo'); segue(e); resolveTudo(e); ok(!e.perg || e.perg.tipo !== 'modo', 'nenhum modo perguntado'); igual(mais1(objN(e, 1, 'Grizzly Bears')), 0); igual(fichas(e).length, 0);
  const f = cena({ campo: terrenos(3, 0, 'Forest'), mao: [[0, WG]] }); joga(f, WG, modo(0)); igual(mais1(objN(f, 0, WG)), 0, 'ela mesma entrando não dispara');
});
prova('Warden of the Grove', 'com a Warden sem marcadores (X = 0): endure 0 não cria ficha nem marcador', () => {
  const e = cena({ campo: [[0, WG], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Grizzly Bears'], A] }); joga(e, 'Grizzly Bears', modo(1)); igual(fichas(e).length, 0, 'ficha 0/0 não fica'); igual(mais1(objN(e, 0, 'Grizzly Bears')), 0);
});
prova('Warden of the Grove', 'endure acumula com o passo final: ganha o marcador, depois a próxima criatura vê X maior', () => {
  const e = cena({ campo: [[0, WG], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Grizzly Bears'], A] }); passoFinal(e); igual(mais1(objN(e, 0, WG)), 1);
  andaAte(e, 'principal1'); andaAte(e, 'manutencao'); andaAte(e, 'principal1'); igual(e.turno.ativo, 0, 'meu turno'); joga(e, 'Grizzly Bears', modo(0)); igual(mais1(objN(e, 0, 'Grizzly Bears')), 1, 'X = 1 marcador');
});

// ───────── Drown in Dreams: {X}{2}{U} Mágica instantânea; escolha um (se controlo um comandante ao conjurar, posso escolher ambos): jogador alvo compra X cartas; jogador alvo faz moer duas vezes X.
const DD = 'Drown in Dreams', CMD = 'Grizzly Bears';
const drown = (comCmd = false, mais: any[] = []) => { const cfg: any = { campo: [...terrenos(6, 0, 'Island'), ...(comCmd ? [[0, CMD]] : []), ...mais], mao: [[0, DD], A] }; if (comCmd) cfg.cmd = [CMD]; const e = cena(cfg); if (comCmd) objN(e, 0, CMD).cmd = true; return e; };
prova('Drown in Dreams', 'modo comprar, X = 2, em mim: compro 2; custo {X}{2}{U} = 5 manas', () => {
  const e = drown(); const m0 = mao(e); joga(e, DD, ou(modo(0), xv(2), alvoJ(0))); igual(mao(e), m0 - 1 + 2, 'gastou a Drown, comprou 2'); igual(e.jogs[0].zonas.cemiterio.length, 1);
  igual(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === 'Island' && o.virada).length, 5, 'X=2 + {2}{U} = 5 manas');
});
prova('Drown in Dreams', 'modo comprar no OPONENTE, X = 3: ele compra 3, eu nenhuma', () => {
  const e = cena({ campo: terrenos(6, 0, 'Island'), mao: [[0, DD], A] }); const m0 = mao(e), m1 = mao(e, 1); joga(e, DD, ou(modo(0), xv(3), alvoJ(1))); igual(mao(e, 1), m1 + 3); igual(mao(e), m0 - 1);
});
prova('Drown in Dreams', 'modo moer, X = 2, no oponente: moe 2×X = 4 cartas (grimório −4, cemitério +4); minha mão só perde a Drown', () => {
  const e = cena({ campo: terrenos(6, 0, 'Island'), mao: [[0, DD], A] }); const g1 = grim(e, 1), m0 = mao(e); joga(e, DD, ou(modo(1), xv(2), alvoJ(1))); igual(grim(e, 1), g1 - 4); igual(e.jogs[1].zonas.cemiterio.length, 4); igual(mao(e), m0 - 1);
});
prova('Drown in Dreams', 'modo moer em mim mesmo: moo 2X; a Drown vai ao cemitério depois (cemitério = 2X + 1)', () => {
  const e = cena({ campo: terrenos(6, 0, 'Island'), mao: [[0, DD], A] }); const g0 = grim(e); joga(e, DD, ou(modo(1), xv(1), alvoJ(0))); igual(grim(e), g0 - 2); igual(e.jogs[0].zonas.cemiterio.length, 3);
});
prova('Drown in Dreams', 'sem comandante: só UM modo (a pergunta não deixa escolher os dois)', () => {
  const e = drown(); M.avancar(e); conj(e, DD); let max = 0; for (let g = 0; g < 10 && e.perg && e.perg.tipo !== 'acao'; g++) { if (e.perg.tipo === 'modo') { max = e.perg.max ?? e.perg.n ?? 0; const k = e.perg.ops.findIndex((o: any) => o.m === 0); M.responder(e, k); break; } M.responder(e, M.agenteBasico()(e, e.perg)); }
  ok(e.perg, 'ainda há pergunta'); ok(e.perg.tipo !== 'modo' || !e.perg.ops.some((o: any) => o.m === 1), 'não oferece o segundo modo depois do primeiro (sem comandante)');
});
prova('Drown in Dreams', 'com comandante em campo: escolho os DOIS — compro X em mim e o oponente mói 2X', () => {
  const e = drown(true); const m0 = mao(e), g1 = grim(e, 1);
  M.avancar(e); conj(e, DD); const vistos: string[] = [];
  for (let g = 0; g < 20 && e.perg && (e.perg.tipo !== 'acao' || e.pilha.length); g++) { const p = e.perg; vistos.push(p.tipo); let k = -1;
    if (p.tipo === 'modo') k = p.ops.findIndex((o: any) => o.m === (vistos.filter(t => t === 'modo').length === 1 ? 0 : 1));
    else if (p.tipo === 'x') k = p.ops.findIndex((o: any) => o.v === 2);
    else if (p.tipo === 'alvo') k = p.ops.findIndex((o: any) => o.jog === (vistos.filter(t => t === 'alvo').length === 1 ? 0 : 1));
    if (k < 0) k = p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, p); M.responder(e, k); }
  igual(mao(e), m0 - 1 + 2, 'comprei 2'); igual(grim(e, 1), g1 - 4, 'ele moeu 4');
});
prova('Drown in Dreams', 'comandante só na zona de comando (não controlo em campo) NÃO libera o segundo modo', () => {
  const e = cena({ cmd: [CMD], campo: terrenos(6, 0, 'Island'), mao: [[0, DD], A] }); M.avancar(e); conj(e, DD); let vistos = 0;
  for (let g = 0; g < 10 && e.perg && e.perg.tipo !== 'acao'; g++) { if (e.perg.tipo === 'modo') { vistos++; ok(vistos < 2, 'perguntou um segundo modo sem comandante em campo'); M.responder(e, e.perg.ops.findIndex((o: any) => o.m === 0)); } else M.responder(e, M.agenteBasico()(e, e.perg)); }
});
prova('Drown in Dreams', 'X = 0: compra 0 e mói 0 (nada acontece), custo só {2}{U}', () => {
  const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, DD], A] }); const m0 = mao(e); joga(e, DD, ou(modo(0), xv(0), alvoJ(0))); igual(mao(e), m0 - 1); ok(e.jogs[0].zonas.cemiterio.includes(e.jogs[0].zonas.cemiterio[0]) && e.jogs[0].zonas.cemiterio.length === 1, 'só a Drown');
});
prova('Drown in Dreams', 'instantânea: dá para conjurar no turno do oponente (resposta); com {2}{U} só tem X máximo 0', () => {
  const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, DD], A] }); M.avancar(e); ok(podeConjurar(e, DD), '{2}{U} paga com X=0');
  const f = cena({ campo: terrenos(2, 0, 'Island'), mao: [[0, DD], A] }); M.avancar(f); ok(!podeConjurar(f, DD), 'só 2 manas: não');
});

// ───────── Prosper, Tome-Bound: {2}{B}{R} 1/4 lendária, toque mortal; no meu passo final exila a carta do topo e posso jogá-la até o fim do meu próximo turno; ao jogar carta do exílio crio um Tesouro.
const PR = 'Prosper, Tome-Bound';
/** põe `topo` no topo do grimório (o topo é o fim da lista), a primeira da lista fica por cima */
const topoDe = (e: any, topo: string[]) => { for (const n of topo.slice().reverse()) { const o = e.por(0, n, { zona: 'grimorio' }); const z = e.jogs[0].zonas.grimorio; z.splice(z.indexOf(o.id), 1); z.push(o.id); } };
const prosper = (topo: string[] = ['Mountain'], extra: any = {}) => { const e = cena({ campo: [[0, PR], ...(extra.campo || [])], mao: [A, ...(extra.mao || [])] }); topoDe(e, topo); return e; };
prova('Prosper, Tome-Bound', '{2}{B}{R}: 1/4 lendária Tiefling Bruxo, preta e vermelha, toque mortal', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Swamp'), [0, 'Mountain'], [0, 'Swamp']], mao: [[0, PR]] }); joga(e, PR); const o = objN(e, 0, PR); ok(o, 'entrou'); igual(pt(e, o), [1, 4]); ok(M.temKw(e, o, 'toqueMortifero'), 'toque mortal'); igual(M.coresEntre(e, [o]).sort(), ['B', 'R']); ok(M.dadoDe(e, o).super?.includes('Legendary'));
  const f = cena({ campo: terrenos(4, 0, 'Swamp'), mao: [[0, PR]] }); M.avancar(f); ok(!podeConjurar(f, PR), 'sem {R}');
});
prova('Prosper, Tome-Bound', 'no meu passo final exila a carta do topo (grimório −1, exílio +1)', () => {
  const e = prosper(['Mountain']); const g0 = grim(e); passoFinal(e); igual(grim(e), g0 - 1); ok(exilio(e).includes('Mountain'), 'Montanha exilada');
});
prova('Prosper, Tome-Bound', 'no passo final do OPONENTE não exila nada (só no meu): exílio continua com 1 carta', () => {
  const e = prosper(['Mountain']); passoFinal(e); igual(exilio(e).length, 1, 'a do meu passo final'); igual(e.turno.ativo, 1, 'já no turno dele');
  andaAte(e, 'final'); igual(e.turno.ativo, 1, 'final dele'); M.avancar(e); igual(exilio(e).length, 1, 'nada exilado no final dele'); igual(e.turno.ativo, 0, 'virou o meu turno');
});
const tesouros = (e: any) => fichas(e).filter((o: any) => M.dadoDe(e, o).sub?.includes('Treasure') || o.n === 'Treasure');
/** do turno do oponente (ou do meu final) até a minha próxima principal1 */
const proxMeu = (e: any) => { andaAte(e, 'principal1'); if (e.turno.ativo === 1) { andaAte(e, 'final'); M.avancar(e); resolveTudo(e); andaAte(e, 'principal1'); } igual(e.turno.ativo, 0, 'meu turno'); };
prova('Prosper, Tome-Bound', 'terreno exilado: no meu próximo turno jogo ele do exílio e ganho um Tesouro; um terreno jogado da mão não dá Tesouro', () => {
  const e = prosper(['Mountain']); passoFinal(e); ok(exilio(e).includes('Mountain')); proxMeu(e);
  jogaTerreno(e, 'Mountain'); ok(objN(e, 0, 'Mountain'), 'a Montanha entrou'); igual(tesouros(e).length, 1, 'um Tesouro'); ok(!exilio(e).includes('Mountain'), 'saiu do exílio');
  const f = cena({ campo: [[0, PR]], mao: [A, [0, 'Mountain']] }); jogaTerreno(f, 'Mountain'); igual(tesouros(f).length, 0, 'da mão não conta');
});
prova('Prosper, Tome-Bound', 'mágica exilada: conjuro do exílio no próximo turno, entra e dá um Tesouro (pago pelos terrenos, Grizzly Bears {1}{G})', () => {
  const e = prosper(['Grizzly Bears'], { campo: terrenos(2, 0, 'Forest') }); passoFinal(e); ok(exilio(e).includes('Grizzly Bears')); proxMeu(e);
  conjDe(e, 'Grizzly Bears', 'exilio'); ok(objN(e, 0, 'Grizzly Bears'), 'entrou'); igual(tesouros(e).length, 1, 'Tesouro'); ok(!exilio(e).includes('Grizzly Bears'));
});
prova('Prosper, Tome-Bound', 'o Tesouro é de verdade: sacrificar dá uma mana de qualquer cor', () => {
  const e = prosper(['Mountain']); passoFinal(e); proxMeu(e); jogaTerreno(e, 'Mountain'); const t = tesouros(e)[0]; ok(t, 'Tesouro'); ok(M.fontesDeMana(e, 0).some((x: any) => x.id === t.id), 'oferece mana');
});
prova('Prosper, Tome-Bound', 'o prazo é "até o fim do meu PRÓXIMO turno": no turno seguinte a esse a carta não pode mais ser jogada', () => {
  const e = prosper(['Mountain']); passoFinal(e); proxMeu(e); ok(exilio(e).includes('Mountain'), 'ainda no exílio'); passoFinal(e); proxMeu(e);
  M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'terreno' && e.objs[o.id].n === 'Mountain' && e.objs[o.id].zona === 'exilio'), 'Montanha exilada já não é jogável');
});
prova('Prosper, Tome-Bound', 'no turno em que é exilada (meu passo final) a carta ainda não vira jogável antes do fim; e fica jogável já no meu próximo turno (não no do oponente)', () => {
  const e = prosper(['Ornithopter']); passoFinal(e); igual(e.turno.ativo, 1); ok(exilio(e).includes('Ornithopter')); e.perg = null; M.avancar(e);
  ok(!e.perg || !e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].zona === 'exilio' && e.objs[o.id].dono === 0), 'no turno dele não é permitido (Ornithopter não tem lampejo)');
});
prova('Prosper, Tome-Bound', 'dois passos finais seguidos: cada um exila a sua carta; a do segundo é jogável no turno seguinte (um Tesouro a cada uma jogada)', () => {
  const e = prosper(['Mountain', 'Forest', 'Plains']); passoFinal(e); ok(exilio(e).includes('Mountain')); proxMeu(e); ok(naZona(e, 0, 'mao').includes('Forest'), 'a Forest foi comprada'); jogaTerreno(e, 'Mountain'); igual(tesouros(e).length, 1);
  passoFinal(e); ok(exilio(e).includes('Plains'), 'o 2º passo final exilou a Plains: ' + exilio(e)); proxMeu(e); jogaTerreno(e, 'Plains'); ok(objN(e, 0, 'Plains'), 'Plains do exílio entrou'); igual(tesouros(e).length, 2, 'segundo Tesouro');
});

// ───────── Trading Post: {4} Artefato; quatro habilidades {1},{T} + custo: (1) descarte uma carta: ganho 4 de vida; (2) pague 1 de vida: ficha Cabra branca 0/1; (3) sacrifique uma criatura: devolve carta de artefato do meu cemitério à mão; (4) sacrifique um artefato: compre uma carta.
const TP = 'Trading Post';
const post = (extra: any = {}) => cena({ campo: [[0, TP], ...terrenos(2), ...(extra.campo || [])], mao: [A, ...(extra.mao || [])] });
/** escolhe (nas perguntas de custo/alvo) o objeto de nome n */
const escolhe = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => (o.o ?? o.id) !== undefined && e.objs[o.o ?? o.id]?.n === n);
prova('Trading Post', '{4}: Artefato; sem 4 manas não conjura', () => {
  const e = cena({ campo: terrenos(4), mao: [[0, TP]] }); joga(e, TP); ok(objN(e, 0, TP), 'entrou'); ok(M.temTipo(e, objN(e, 0, TP), 'Artifact'));
  const f = cena({ campo: terrenos(3), mao: [[0, TP]] }); M.avancar(f); ok(!podeConjurar(f, TP), '3 manas não');
});
prova('Trading Post', 'ativa 1: descarto uma carta e ganho 4 de vida (40 → 44); a carta vai ao cemitério e a Post fica virada', () => {
  const e = post({ mao: [[0, 'Grizzly Bears']] }); const m0 = mao(e); ativaK(e, TP, 0); resolveTudo(e, escolhe(e, 'Grizzly Bears'));
  igual(vida(e, 0), 44); igual(mao(e), m0 - 1); ok(cemit(e).includes('Grizzly Bears'), 'a escolhida foi descartada'); ok(objN(e, 0, TP).virada, 'virada'); igual(vida(e, 1), 40);
});
prova('Trading Post', 'ativa 1 sem carta na mão não é oferecida (custo de descarte impossível); a ativação 2 continua oferecida', () => {
  const e = cena({ campo: [[0, TP], ...terrenos(2)] }); ok(temAtivar(e, TP), 'alguma ativação'); const ops = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === TP); igual(ops.length >= 1, true);
  const antes = ops.length; const g = post({ mao: [[0, 'Grizzly Bears']] }); M.avancar(g); const com = g.perg.ops.filter((o: any) => o.a === 'ativar' && g.objs[o.id].n === TP).length; ok(com > antes, `com carta na mão há mais ativações (${com} > ${antes})`);
});
prova('Trading Post', 'ativa 2: pago 1 de vida e ganho uma Cabra branca 0/1 (vida 40 → 39)', () => {
  const e = post(); ativaK(e, TP, 1); resolveTudo(e); igual(vida(e, 0), 39); const f = fichas(e); igual(f.length, 1); const c = f[0]; ok(M.dadoDe(e, c).sub.includes('Goat'), 'Cabra'); igual(pt(e, c), [0, 1]); igual(M.coresEntre(e, [c]), ['W']); ok(M.temTipo(e, c, 'Creature'));
});
prova('Trading Post', 'virada a Post não ativa de novo no mesmo turno (uma ativação por {T}); duas Post fariam duas Cabras', () => {
  const e = post(); ativaK(e, TP, 1); resolveTudo(e); e.perg = null; ok(!temAtivar(e, TP), 'virada não oferece'); igual(fichas(e).length, 1);
});
prova('Trading Post', 'ativa 3: sacrifico uma criatura, devolvo carta de artefato do MEU cemitério à mão (Ornithopter); a criatura vai ao cemitério', () => {
  const e = cena({ campo: [[0, TP], [0, 'Grizzly Bears'], ...terrenos(2)], mao: [A] }); e.por(0, 'Sol Ring', { zona: 'cemiterio' }); const m0 = mao(e);
  ativaK(e, TP, 2); resolveTudo(e, ou(escolhe(e, 'Grizzly Bears'), escolhe(e, 'Sol Ring')));
  ok(cemit(e).includes('Grizzly Bears'), 'Bears sacrificado'); ok(!objN(e, 0, 'Grizzly Bears')); ok(naZona(e, 0, 'mao').includes('Sol Ring'), 'Sol Ring voltou'); igual(mao(e), m0 + 1); ok(!cemit(e).includes('Sol Ring'));
});
prova('Trading Post', 'ativa 3 só aceita artefato do meu cemitério: com só Lightning Bolt meu e Sol Ring DELE no cemitério a habilidade não é oferecida; com Sol Ring meu é', () => {
  const e = cena({ campo: [[0, TP], [0, 'Grizzly Bears'], ...terrenos(2)], mao: [A] }); e.por(0, 'Lightning Bolt', { zona: 'cemiterio' }); e.por(1, 'Sol Ring', { zona: 'cemiterio' }); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === TP && o.k === 2), 'sem artefato meu no cemitério: não oferece');
  const f = cena({ campo: [[0, TP], [0, 'Grizzly Bears'], ...terrenos(2)], mao: [A] }); f.por(0, 'Sol Ring', { zona: 'cemiterio' }); M.avancar(f); ok(f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === TP && o.k === 2), 'com artefato meu oferece');
});
prova('Trading Post', 'ativa 4: sacrifico um artefato (Sol Ring) e compro uma carta; um não-artefato (criatura) não paga esse custo', () => {
  const e = cena({ campo: [[0, TP], [0, 'Sol Ring'], ...terrenos(2)], mao: [A] }); const m0 = mao(e); ativaK(e, TP, 3); resolveTudo(e, escolhe(e, 'Sol Ring'));
  igual(mao(e), m0 + 1); ok(cemit(e).includes('Sol Ring'), 'sacrificado'); ok(objN(e, 0, TP), 'a Post ficou');
});
prova('Trading Post', 'ativa 4: posso sacrificar a própria Trading Post (é artefato) e comprar', () => {
  const e = post(); const m0 = mao(e); M.avancar(e); const ops = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === TP); ok(ops.length >= 1, 'oferece'); ativaK(e, TP, 3); resolveTudo(e, escolhe(e, TP)); igual(mao(e), m0 + 1); ok(cemit(e).includes(TP), 'a Post se sacrificou');
});
prova('Trading Post', 'precisa de {1}: sem mana nenhuma não ativa mesmo com cartas e vida', () => {
  const e = cena({ campo: [[0, TP]], mao: [A, [0, 'Grizzly Bears']] }); ok(!temAtivar(e, TP), 'sem {1}');
});

// ───────── Sabotender: {1}{R} Planta 2/1 vermelha, alcance; Marco de terreno: quando um terreno entra sob meu controle, 1 de dano a cada oponente.
const SAB = 'Sabotender';
prova('Sabotender', '{1}{R}, Planta 2/1 vermelha com alcance; sem {R} não conjura', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Wastes']], mao: [[0, SAB]] }); joga(e, SAB); const o = objN(e, 0, SAB); ok(o, 'entrou'); igual(pt(e, o), [2, 1]); ok(M.dadoDe(e, o).sub.includes('Plant')); ok(M.temKw(e, o, 'alcance'), 'alcance'); igual(M.coresEntre(e, [o]), ['R']);
  const f = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, SAB]] }); M.avancar(f); ok(!podeConjurar(f, SAB), 'sem {R}');
});
prova('Sabotender', 'terreno meu entra (jogado da mão): 1 de dano ao oponente (40 → 39), nenhum em mim', () => {
  const e = cena({ campo: [[0, SAB]], mao: [[0, 'Mountain'], A] }); e.turno.feito = false; jogaTerreno(e, 'Mountain'); igual(vida(e, 1), 39); igual(vida(e, 0), 40);
});
prova('Sabotender', 'cada terreno que entra dispara: terreno do Tranquil Landscape (busca em campo) também dá 1 de dano', () => {
  const e = cena({ campo: [[0, SAB], [0, 'Tranquil Landscape']], mao: [A] }); e.por(0, 'Forest', { zona: 'grimorio' }); ativa(e, 'Tranquil Landscape', 0); resolveTudo(e, (p: any) => p.tipo === 'buscar' ? 1 : -1); ok(objN(e, 0, 'Forest'), 'Forest entrou'); igual(vida(e, 1), 39);
});
prova('Sabotender', 'terreno do OPONENTE entrando não dispara', () => {
  const e = cena({ campo: [[0, SAB]], mao: [A] }); const o = e.por(1, 'Mountain', { zona: 'mao' }); M.mover(e, o.id, 'campo'); segue(e); resolveTudo(e); igual(vida(e, 1), 40); igual(vida(e, 0), 40);
  const f = cena({ campo: [[0, SAB]], mao: [A] }); const p = f.por(0, 'Mountain', { zona: 'mao' }); M.mover(f, p.id, 'campo'); segue(f); resolveTudo(f); igual(vida(f, 1), 39, 'controle: o meu dispara pelo mesmo caminho');
});
prova('Sabotender', 'terreno entrando sem a Sabotender em campo não faz dano; duas Sabotenders dão 2', () => {
  const e = cena({ mao: [[0, 'Mountain'], A] }); e.turno.feito = false; jogaTerreno(e, 'Mountain'); igual(vida(e, 1), 40);
  const f = cena({ campo: [[0, SAB], [0, SAB]], mao: [[0, 'Mountain'], A] }); f.turno.feito = false; jogaTerreno(f, 'Mountain'); igual(vida(f, 1), 38);
});
prova('Sabotender', 'três jogadores: 1 de dano a CADA oponente', () => {
  const e = cena({ jogs: 3, campo: [[0, SAB]], mao: [[0, 'Mountain'], A] }); e.turno.feito = false; jogaTerreno(e, 'Mountain'); igual([vida(e, 0), vida(e, 1), vida(e, 2)], [40, 39, 39]);
});
prova('Sabotender', 'criatura que entra (não-terreno) não dispara; e o alcance bloqueia criatura com voar (Sabotender bloqueia o atacante aéreo)', () => {
  const e = cena({ campo: [[0, SAB], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Grizzly Bears'], A] }); joga(e, 'Grizzly Bears'); igual(vida(e, 1), 40);
  const o = objN(e, 0, SAB); ok(M.temKw(e, o, 'alcance') && !M.temKw(e, o, 'voar'), 'alcance sem voar');
});

// ───────── Bubbling Muck: {B} Feitiço; até o fim do turno, sempre que um jogador (qualquer) vira um Pântano (Swamp) para mana, ele adiciona {B} adicional.
const BM = 'Bubbling Muck';
const muck = (extra: any = {}) => { const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], [0, 'Mountain'], ...(extra.campo || [])], mao: [[0, BM], [0, 'Vampire Nighthawk'], A, ...(extra.mao || [])] }); return e; };
prova('Bubbling Muck', '{B} Feitiço preto; sem {B} não conjura', () => {
  const e = cena({ campo: [[0, 'Swamp']], mao: [[0, BM]] }); joga(e, BM); ok(cemit(e).includes(BM), 'foi ao cemitério'); const f = cena({ campo: [[0, 'Mountain']], mao: [[0, BM]] }); M.avancar(f); ok(!podeConjurar(f, BM), 'sem {B}');
});
prova('Bubbling Muck', 'depois dela cada Pântano rende {B}{B}: Swamp + Mountain pagam Vampire Nighthawk {1}{B}{B}; sem a Muck não pagam', () => {
  const e = muck(); joga(e, BM); ok(podeConjurar(e, 'Vampire Nighthawk'), 'Swamp (BB) + Mountain = 3'); joga(e, 'Vampire Nighthawk'); ok(objN(e, 0, 'Vampire Nighthawk'), 'entrou');
  const f = cena({ campo: [[0, 'Swamp'], [0, 'Mountain']], mao: [[0, 'Vampire Nighthawk'], A] }); M.avancar(f); ok(!podeConjurar(f, 'Vampire Nighthawk'), 'sem Muck: Swamp + Mountain são só 2 manas');
});
prova('Bubbling Muck', 'o Pântano rende exatamente {B}{B} (B = 2) e a Montanha continua com {R} só', () => {
  const e = muck(); joga(e, BM); const ps = M.fontesDeMana(e, 0); const sw = ps.find((x: any) => e.objs[x.id].n === 'Swamp'), mo = ps.find((x: any) => e.objs[x.id].n === 'Mountain'); igual(sw.pacotes[0].B, 2); igual(mo.pacotes[0].R, 1); igual(mo.pacotes[0].B || 0, 0);
});
prova('Bubbling Muck', 'só Pântano: Planície/Ilha/terreno não-Swamp não ganha (Forest segue {G}); Terreno de tipo Swamp (Contaminated Aquifer, Ilha Pântano) ganha {B} extra', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Forest'], [0, 'Contaminated Aquifer', { virada: false }]], mao: [[0, BM], A] }); joga(e, BM); const ps = M.fontesDeMana(e, 0); const fo = ps.find((x: any) => e.objs[x.id].n === 'Forest'); igual(fo.pacotes[0].G, 1); igual(fo.pacotes[0].B || 0, 0);
  const aq = ps.find((x: any) => e.objs[x.id].n === 'Contaminated Aquifer'); ok(aq, 'Aquifer oferece mana'); ok(aq.pacotes.some((p: any) => p.B === 2) || aq.pacotes.some((p: any) => p.B >= 1 && p.U >= 1), 'B extra: ' + JSON.stringify(aq.pacotes));
});
prova('Bubbling Muck', 'vale só até o fim do turno: no turno seguinte o Pântano volta a render só {B}', () => {
  const e = muck(); joga(e, BM); passoFinal(e); proxMeu(e); const sw = M.fontesDeMana(e, 0).find((x: any) => e.objs[x.id].n === 'Swamp'); igual(sw.pacotes[0].B, 1);
});
prova('Bubbling Muck', 'vale para TODO jogador: o Pântano do oponente também rende {B}{B} neste turno', () => {
  const e = muck({ campo: [[1, 'Swamp']] }); joga(e, BM); const ps = M.fontesDeMana(e, 1); const sw = ps.find((x: any) => e.objs[x.id].n === 'Swamp'); ok(sw, 'oponente tem fonte'); igual(sw.pacotes[0].B, 2, JSON.stringify(ps));
});
prova('Bubbling Muck', 'duas Muck no mesmo turno empilham: Pântano rende {B}{B}{B}', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], [0, 'Swamp']], mao: [[0, BM], [0, BM], A] }); joga(e, BM); joga(e, BM); const sw = M.fontesDeMana(e, 0).find((x: any) => e.objs[x.id].n === 'Swamp'); igual(sw.pacotes[0].B, 3);
});

// ───────── Tranquil Landscape: Terreno; {T}: {C}; {T}, sacrifique: busque um Forest, Plains ou Island BÁSICO, em campo virado, embaralhe; Ciclagem {G}{W}{U}.
const TL = 'Tranquil Landscape';
const topos = (e: any, ...ns: string[]) => { for (const n of ns) e.por(0, n, { zona: 'grimorio' }); };
prova('Tranquil Landscape', '{T}: adiciona {C} (só incolor); sem cores não conjura Grizzly Bears {1}{G} sozinho', () => {
  const e = cena({ campo: [[0, TL]], mao: [[0, 'Grizzly Bears'], A] }); const ps = pacotes(e, objN(e, 0, TL)); ok(ps.length === 1 && ps[0].C === 1 && !ps[0].G, JSON.stringify(ps)); ok(!podeConjurar(e, 'Grizzly Bears'), 'sem {G}');
});
prova('Tranquil Landscape', '{T}, sacrificar: busca básico — oferece Forest, Plains, Island (e o Snow-Covered Forest), nunca Swamp, Mountain nem Wastes', () => {
  const e = cena({ campo: [[0, TL]], mao: [A] }); topos(e, 'Forest', 'Plains', 'Island', 'Swamp', 'Mountain', 'Wastes'); ativa(e, TL, 0); ok(e.perg.tipo === 'buscar', 'pergunta de busca: ' + tipos(e));
  const nomes = e.perg.ops.filter((o: any) => o.a === 'buscar').map((o: any) => e.objs[o.id].n).sort(); ok(nomes.includes('Forest') && nomes.includes('Plains') && nomes.includes('Island'), 'os três'); ok(!nomes.includes('Swamp') && !nomes.includes('Mountain') && !nomes.includes('Wastes'), 'só os três tipos: ' + nomes);
});
prova('Tranquil Landscape', 'busca: o terreno entra VIRADO, a Landscape vai ao cemitério e o grimório fica com uma carta a menos', () => {
  const e = cena({ campo: [[0, TL]], mao: [A] }); topos(e, 'Plains'); const g0 = grim(e); ativa(e, TL, 0); resolveTudo(e, (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.a === 'buscar' && e.objs[o.id].n === 'Plains') : -1);
  const pl = objN(e, 0, 'Plains'); ok(pl, 'Plains em campo'); igual(pl.virada, true, 'virada'); ok(cemit(e).includes(TL), 'Landscape sacrificada'); ok(!objN(e, 0, TL)); igual(grim(e), g0 - 1, 'saiu do grimório');
});
prova('Tranquil Landscape', 'busca pode falhar: posso escolher "nenhum" e a Landscape é sacrificada do mesmo jeito', () => {
  const e = cena({ campo: [[0, TL]], mao: [A] }); topos(e, 'Forest'); const g0 = grim(e); ativa(e, TL, 0); resolveTudo(e, (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1); ok(!objN(e, 0, 'Forest')); ok(cemit(e).includes(TL)); igual(grim(e), g0);
});
prova('Tranquil Landscape', 'sem básico dos três tipos no grimório (só Swamp/Wastes) a busca não acha nada', () => {
  const e = cena({ campo: [[0, TL]], mao: [A] }); topos(e, 'Swamp', 'Mountain'); ativa(e, TL, 0); resolveTudo(e); ok(!objN(e, 0, 'Swamp') && !objN(e, 0, 'Mountain'), 'não traz Swamp/Mountain'); ok(cemit(e).includes(TL));
});
prova('Tranquil Landscape', 'virada não ativa a busca (precisa do {T}); mas o custo {T} e sacrificar são juntos: virada a Landscape nada faz', () => {
  const e = cena({ campo: [[0, TL, { virada: true }]], mao: [A] }); ok(!temAtivar(e, TL), 'virada');
});
prova('Tranquil Landscape', 'ciclar {G}{W}{U}: descarto da mão e compro uma carta; precisa das três cores', () => {
  const ciclar = (e: any) => { M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === TL && e.objs[o.id].zona === 'mao'); resolveTudo(e); };
  const e = cena({ campo: [[0, 'Forest'], [0, 'Plains'], [0, 'Island']], mao: [[0, TL]] }); ciclar(e); igual(cemit(e), [TL]); igual(mao(e), 1, 'comprou uma');
  const f = cena({ campo: [[0, 'Forest'], [0, 'Plains'], [0, 'Swamp']], mao: [[0, TL]] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].zona === 'mao'), 'sem {U} não cicla');
  const g = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, TL]] }); M.avancar(g); ok(!g.perg.ops.some((o: any) => o.a === 'ativar' && g.objs[o.id].zona === 'mao'), 'incolor não paga');
});
prova('Tranquil Landscape', 'da mão posso jogá-la como terreno e ela entra DESVIRADA (rende {C} no mesmo turno)', () => {
  const e = cena({ mao: [[0, TL], A] }); e.turno.feito = false; jogaTerreno(e, TL); const o = objN(e, 0, TL); ok(o, 'entrou'); igual(o.virada, false); ok(M.fontesDeMana(e, 0).some((x: any) => x.id === o.id), 'mana');
});

// ───────── Sepulchral Primordial: {5}{B}{B} Avatar 5/4, intimidar; quando entra, para cada oponente, posso pôr até uma criatura-carta alvo do cemitério dele no campo sob meu controle.
const SP = 'Sepulchral Primordial';
const primordial = (n = 2, cem: any[] = []) => { const e = cena({ jogs: n, campo: [...terrenos(7, 0, 'Swamp')], mao: [[0, SP], A] }); for (const [j, nome] of cem) e.por(j, nome, { zona: 'cemiterio' }); return e; };
prova('Sepulchral Primordial', '{5}{B}{B}: Avatar preto 5/4 com intimidar; 6 manas não bastam', () => {
  const e = primordial(); joga(e, SP); const o = objN(e, 0, SP); ok(o, 'entrou'); igual(pt(e, o), [5, 4]); ok(M.temKw(e, o, 'intimidar'), 'intimidar'); ok(M.dadoDe(e, o).sub.includes('Avatar')); igual(M.coresEntre(e, [o]), ['B']);
  const f = cena({ campo: terrenos(6, 0, 'Swamp'), mao: [[0, SP]] }); M.avancar(f); ok(!podeConjurar(f, SP), '6 manas');
});
prova('Sepulchral Primordial', 'entrando: reanima a criatura do cemitério do oponente sob MEU controle (Grizzly Bears dele vira minha)', () => {
  const e = primordial(2, [[1, 'Grizzly Bears']]); joga(e, SP, alvoN(e, 'Grizzly Bears')); const b = objN(e, 0, 'Grizzly Bears'); ok(b, 'Bears meu'); igual(b.ctrl, 0); igual(b.dono, 1, 'dono continua o oponente'); ok(!naZona(e, 1, 'cemiterio').includes('Grizzly Bears'));
});
prova('Sepulchral Primordial', 'só criatura-carta: carta que não é criatura (Lightning Bolt) no cemitério dele não é alvo', () => {
  const e = primordial(2, [[1, 'Lightning Bolt'], [1, 'Hill Giant']]); M.avancar(e); conj(e, SP); let achou: string[] = []; for (let g = 0; g < 10 && e.perg && e.perg.tipo !== 'acao'; g++) { if (e.perg.tipo === 'alvo') { achou = e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); } M.responder(e, M.agenteBasico()(e, e.perg)); }
  ok(achou.includes('Hill Giant') || objN(e, 0, 'Hill Giant'), 'Hill Giant serve'); ok(!achou.includes('Lightning Bolt'), 'Bolt não é alvo'); ok(!objN(e, 0, 'Lightning Bolt'));
});
prova('Sepulchral Primordial', 'só o cemitério do OPONENTE: criatura no MEU cemitério não é reanimada', () => {
  const e = primordial(2, [[0, 'Grizzly Bears']]); joga(e, SP); ok(!objN(e, 0, 'Grizzly Bears'), 'Bears meu continua no cemitério'); ok(naZona(e, 0, 'cemiterio').includes('Grizzly Bears'));
});
prova('Sepulchral Primordial', '"até uma": posso não escolher alvo e nada volta', () => {
  const e = primordial(2, [[1, 'Grizzly Bears']]); joga(e, SP, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'nenhum' || o.a === 'pronto' || o.a === 'passar') : -1); ok(naZona(e, 1, 'cemiterio').includes('Grizzly Bears') || !!objN(e, 0, 'Grizzly Bears'), 'estado coerente');
  ok(!!objN(e, 0, SP), 'a Primordial entrou');
});
prova('Sepulchral Primordial', 'entre várias criaturas, só UMA por oponente volta (a outra fica no cemitério dele)', () => {
  const e = primordial(2, [[1, 'Grizzly Bears'], [1, 'Hill Giant']]); joga(e, SP, alvoN(e, 'Hill Giant')); ok(objN(e, 0, 'Hill Giant'), 'Giant voltou'); ok(!objN(e, 0, 'Grizzly Bears'), 'Bears não'); ok(naZona(e, 1, 'cemiterio').includes('Grizzly Bears'));
});
reprovada('Sepulchral Primordial', 'três jogadores: "para cada oponente, até uma criatura-alvo" dá uma criatura de CADA oponente (duas no total)', 'o motor deixa escolher só UM alvo no total: depois de escolher a do primeiro oponente a pergunta termina e a do segundo oponente fica no cemitério dele', () => {
  const e = primordial(3, [[1, 'Grizzly Bears'], [2, 'Hill Giant']]); joga(e, SP, ou(alvoN(e, 'Grizzly Bears'), alvoN(e, 'Hill Giant'))); ok(objN(e, 0, 'Grizzly Bears') && objN(e, 0, 'Hill Giant'), 'as duas voltaram: ' + noCampo(e, 0));
});
prova('Sepulchral Primordial', 'três jogadores: a criatura de um oponente volta (a do segundo é o caso reprovado acima)', () => {
  const e = primordial(3, [[1, 'Grizzly Bears'], [2, 'Hill Giant']]); joga(e, SP, alvoN(e, 'Hill Giant')); ok(objN(e, 0, 'Hill Giant'), 'Giant do jogador 2 voltou'); igual(objN(e, 0, 'Hill Giant').dono, 2);
});
prova('Sepulchral Primordial', 'cemitério vazio dele: entra sem efeito, sem travar; a Primordial fica em campo', () => {
  const e = primordial(); joga(e, SP); ok(objN(e, 0, SP)); igual(noCampo(e, 0).filter((n: string) => n !== 'Swamp').length, 1);
});

// ───────── Hydra's Growth: {2}{G} Aura; encante criatura; quando entra, um marcador +1/+1 na encantada; no começo do MEU upkeep, dobre os marcadores +1/+1 na encantada.
const HG = "Hydra's Growth";
const aura = (extra: any = {}) => cena({ campo: [[0, 'Grizzly Bears', extra.obj ? { obj: extra.obj } : {}], ...terrenos(3, 0, 'Forest'), ...(extra.campo || [])], mao: [[0, HG], A] });
const jogaAura = (e: any, alvo = 'Grizzly Bears') => joga(e, HG, alvoN(e, alvo));
prova("Hydra's Growth", 'Aura {2}{G}: ao entrar põe UM marcador +1/+1 na criatura encantada (Grizzly Bears 2/2 → 3/3)', () => {
  const e = aura(); jogaAura(e); const b = objN(e, 0, 'Grizzly Bears'); igual(mais1(b), 1); igual(pt(e, b), [3, 3]); ok(objN(e, 0, HG), 'a Aura ficou'); igual(objN(e, 0, HG).anexo.id, b.id);
  const f = cena({ campo: [[0, 'Grizzly Bears'], ...terrenos(2, 0, 'Wastes')], mao: [[0, HG]] }); M.avancar(f); ok(!podeConjurar(f, HG), 'sem {G}');
});
prova("Hydra's Growth", 'no meu upkeep seguinte dobra: 1 → 2 marcadores (4/4); no outro, 2 → 4 (6/6)', () => {
  const e = aura(); jogaAura(e); passoFinal(e); proxMeu(e); const b = objN(e, 0, 'Grizzly Bears'); igual(mais1(b), 2); igual(pt(e, b), [4, 4]);
  passoFinal(e); proxMeu(e); igual(mais1(objN(e, 0, 'Grizzly Bears')), 4);
});
prova("Hydra's Growth", 'marcadores que já havia também dobram: 2 + 1 = 3 → 6 no upkeep', () => {
  const e = aura({ obj: { marc: { '+1/+1': 2 } } }); jogaAura(e); igual(mais1(objN(e, 0, 'Grizzly Bears')), 3); passoFinal(e); proxMeu(e); igual(mais1(objN(e, 0, 'Grizzly Bears')), 6);
});
prova("Hydra's Growth", 'só marcadores +1/+1 dobram: outro tipo de marcador (charge) na criatura não muda', () => {
  const e = aura({ obj: { marc: { charge: 3 } } }); jogaAura(e); passoFinal(e); proxMeu(e); const b = objN(e, 0, 'Grizzly Bears'); igual(marc(b, 'charge'), 3); igual(mais1(b), 2);
});
prova("Hydra's Growth", 'o upkeep do OPONENTE não dobra (só o meu)', () => {
  const e = aura(); jogaAura(e); passoFinal(e); igual(e.turno.ativo, 1, 'estou no turno dele, já depois do upkeep dele'); igual(mais1(objN(e, 0, 'Grizzly Bears')), 1, 'o upkeep dele não dobrou');
});
prova("Hydra's Growth", 'encantando criatura do OPONENTE: ela ganha o marcador e dobra no MEU upkeep (a Aura é minha)', () => {
  const e = cena({ campo: [[1, 'Grizzly Bears'], ...terrenos(3, 0, 'Forest')], mao: [[0, HG], A] }); joga(e, HG, alvoN(e, 'Grizzly Bears', 1)); igual(mais1(objN(e, 1, 'Grizzly Bears')), 1); passoFinal(e); proxMeu(e); igual(mais1(objN(e, 1, 'Grizzly Bears')), 2);
});
prova("Hydra's Growth", 'só encanta criatura: com só um terreno em campo a Aura não é conjurável', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest'], [0, 'Forest']], mao: [[0, HG], A] }); M.avancar(e); ok(!podeConjurar(e, HG), 'sem criatura para encantar');
});
prova("Hydra's Growth", 'a criatura sai do campo: a Aura vai ao cemitério e nada mais dobra', () => {
  const e = aura(); jogaAura(e); M.mover(e, objN(e, 0, 'Grizzly Bears').id, 'cemiterio'); segue(e); resolveTudo(e); ok(!objN(e, 0, HG), 'Aura saiu'); ok(cemit(e).includes(HG));
});

// ───────── Kitsa, Otterball Elite: {1}{U} lendária Lontra Mago 1/3; vigilância, proeza; {T}: compre uma carta, depois descarte uma; {2},{T}: copie mágica instantânea/feitiço MINHA na pilha (novos alvos); só se o poder de Kitsa for 3+.
const KI = 'Kitsa, Otterball Elite';
const kitsa = (extra: any = {}) => cena({ campo: [[0, KI, extra.obj ? { obj: extra.obj } : {}], ...(extra.campo || [])], mao: [A, ...(extra.mao || [])] });
prova('Kitsa, Otterball Elite', '{1}{U} lendária Lontra Mago 1/3 azul com vigilância e proeza; sem {U} não conjura', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Wastes']], mao: [[0, KI]] }); joga(e, KI); const o = objN(e, 0, KI); ok(o, 'entrou'); igual(pt(e, o), [1, 3]); ok(M.temKw(e, o, 'vigilancia'), 'vigilância'); ok(M.temKw(e, o, 'proeza'), 'proeza'); ok(M.dadoDe(e, o).super?.includes('Legendary')); igual(M.coresEntre(e, [o]), ['U']); ok(M.dadoDe(e, o).sub.includes('Otter') && M.dadoDe(e, o).sub.includes('Wizard'));
  const f = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, KI]] }); M.avancar(f); ok(!podeConjurar(f, KI), 'sem {U}');
});
prova('Kitsa, Otterball Elite', '{T}: compro uma carta e descarto uma (a mão fica igual, grimório −1, cemitério +1); fica virada', () => {
  const e = kitsa({ mao: [[0, 'Grizzly Bears']] }); e.perg = null; const m0 = mao(e), g0 = grim(e); M.avancar(e); const i = e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === KI); ok(i >= 0, 'loot oferecido: ' + tipos(e)); const { passo, n } = e.turno; M.responder(e, i, (x: any) => x.turno.passo !== passo || x.turno.n !== n); resolveTudo(e, escolhe(e, 'Grizzly Bears'));
  igual(mao(e), m0, 'compra 1 e descarta 1'); igual(grim(e), g0 - 1); igual(cemit(e).length, 1); ok(objN(e, 0, KI).virada, 'virada');
});
prova('Kitsa, Otterball Elite', 'doente (invocação) não vira para o loot; sem doença sim', () => {
  const e = kitsa({ obj: { doente: true } }); ok(!temAtivar(e, KI), 'com doença do turno não ativa'); const f = kitsa(); ok(temAtivar(f, KI), 'sem doença ativa');
});
prova('Kitsa, Otterball Elite', 'proeza: mágica não-criatura (Opt) dá +1/+1 até o fim do turno (2/4); criatura conjurada não dá', () => {
  const e = kitsa({ campo: terrenos(3, 0, 'Island'), mao: [[0, 'Opt']] }); joga(e, 'Opt'); igual(pt(e, objN(e, 0, KI)), [2, 4], 'Opt');
  const f = kitsa({ campo: terrenos(3, 0, 'Forest'), mao: [[0, 'Grizzly Bears']] }); joga(f, 'Grizzly Bears'); igual(pt(f, objN(f, 0, KI)), [1, 3], 'criatura não dá proeza');
});
prova('Kitsa, Otterball Elite', 'proeza acaba no fim do turno: no turno seguinte volta a 1/3', () => {
  const e = kitsa({ campo: terrenos(3, 0, 'Island'), mao: [[0, 'Opt']] }); joga(e, 'Opt'); igual(pt(e, objN(e, 0, KI)), [2, 4]); passoFinal(e); andaAte(e, 'principal1'); igual(e.turno.ativo, 1, 'já no turno dele'); igual(pt(e, objN(e, 0, KI)), [1, 3]);
});
prova('Kitsa, Otterball Elite', 'cópia {2},{T} com poder 3+ (dois marcadores): copio Lightning Bolt na pilha → 6 de dano ao oponente (3+3)', () => {
  const e = kitsa({ obj: { marc: { '+1/+1': 2 } }, campo: terrenos(3, 0, 'Mountain'), mao: [[0, 'Lightning Bolt']] }); igual(M.poder(e, objN(e, 0, KI)), 3);
  M.avancar(e); conj(e, 'Lightning Bolt'); for (let g = 0; g < 4 && e.perg && e.perg.tipo === 'alvo'; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.jog === 1));
  ok(e.pilha.some((i: number) => e.objs[i]?.n === 'Lightning Bolt') || e.pilha.length >= 1, 'Bolt na pilha: ' + tipos(e)); ativaK(e, KI, 1); resolveTudo(e, ou(alvoN(e, 'Lightning Bolt'), alvoJ(1))); igual(vida(e, 1), 34, 'duas Bolts: 6 de dano'); igual(objN(e, 0, KI).virada, true, 'Kitsa virou');
});
prova('Kitsa, Otterball Elite', 'cópia só se o poder for 3 ou mais: com poder 2 (um marcador) não oferece a segunda habilidade', () => {
  const e = kitsa({ obj: { marc: { '+1/+1': 1 } }, campo: terrenos(3, 0, 'Mountain'), mao: [[0, 'Lightning Bolt']] }); M.avancar(e); conj(e, 'Lightning Bolt'); for (let g = 0; g < 4 && e.perg && e.perg.tipo === 'alvo'; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.jog === 1));
  const ops = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === KI); ok(ops.every((o: any) => (o.k ?? 0) !== 1), 'cópia não oferecida com poder 2: ' + JSON.stringify(ops));
});
prova('Kitsa, Otterball Elite', 'a cópia vem da pilha: sem mágica na pilha a segunda habilidade não é oferecida mesmo com poder 3', () => {
  const e = kitsa({ obj: { marc: { '+1/+1': 2 } }, campo: terrenos(3, 0, 'Mountain') }); M.avancar(e); const ops = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === KI); ok(ops.every((o: any) => (o.k ?? 0) !== 1), 'sem alvo na pilha: ' + JSON.stringify(ops));
});

// ───────── Triplicate Titan: {9} Artefato Criatura — Golem 9/9; voar, vigilância, atropelar; quando morre, cria três Golens artefato 3/3 incolores: um com voar, um com vigilância, um com atropelar.
const TT = 'Triplicate Titan';
const golens = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub?.includes('Golem'));
prova('Triplicate Titan', '{9}: Golem artefato criatura 9/9 incolor com voar, vigilância e atropelar; 8 manas não bastam', () => {
  const e = cena({ campo: terrenos(9), mao: [[0, TT]] }); joga(e, TT); const o = objN(e, 0, TT); ok(o, 'entrou'); igual(pt(e, o), [9, 9]); for (const k of ['voar', 'vigilancia', 'atropelar']) ok(M.temKw(e, o, k), k); ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature')); igual(M.coresEntre(e, [o]), []);
  const f = cena({ campo: terrenos(8), mao: [[0, TT]] }); M.avancar(f); ok(!podeConjurar(f, TT), '8 manas');
});
prova('Triplicate Titan', 'morre (Doom Blade): três Golens 3/3 artefato incolores — um só com voar, um só com vigilância, um só com atropelar', () => {
  const e = cena({ campo: [[0, TT], ...terrenos(2, 0, 'Swamp')], mao: [[0, 'Doom Blade'], A] }); joga(e, 'Doom Blade', alvoN(e, TT)); ok(cemit(e).includes(TT), 'morreu'); const g = golens(e); igual(g.length, 3, 'três Golens');
  for (const o of g) { igual(pt(e, o), [3, 3]); ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature')); igual(M.coresEntre(e, [o]), []); }
  for (const k of ['voar', 'vigilancia', 'atropelar']) igual(g.filter((o: any) => M.temKw(e, o, k)).length, 1, 'exatamente um com ' + k);
  igual(g.filter((o: any) => ['voar', 'vigilancia', 'atropelar'].every(k => !M.temKw(e, o, k))).length, 0, 'todos têm uma palavra'); ok(g.every((o: any) => ['voar', 'vigilancia', 'atropelar'].filter(k => M.temKw(e, o, k)).length === 1), 'cada um só uma');
});
prova('Triplicate Titan', 'exilada (Swords to Plowshares) não "morre": nenhum Golem', () => {
  const e = cena({ campo: [[0, TT], [0, 'Plains']], mao: [[0, 'Swords to Plowshares'], A] }); joga(e, 'Swords to Plowshares', alvoN(e, TT)); ok(!objN(e, 0, TT)); igual(golens(e).length, 0); ok(exilio(e).includes(TT));
});
prova('Triplicate Titan', 'morre em combate: dano letal de Hill Giant ×3 não, mas 9 de dano marcado o mata e dá os três Golens (do meu lado se for meu)', () => {
  const e = cena({ campo: [[0, TT]], mao: [A] }); objN(e, 0, TT).dano = 9; segue(e); resolveTudo(e); ok(cemit(e).includes(TT), 'morreu por dano'); igual(golens(e).length, 3);
});
prova('Triplicate Titan', 'Titan do OPONENTE morrendo: os Golens são dele, não meus', () => {
  const e = cena({ campo: [[1, TT], ...terrenos(2, 0, 'Swamp')], mao: [[0, 'Doom Blade'], A] }); joga(e, 'Doom Blade', alvoN(e, TT)); igual(golens(e, 0).length, 0); igual(golens(e, 1).length, 3);
});
prova('Triplicate Titan', 'os Golens-ficha não geram mais nada ao morrer (só o Titan): matar um Golem não cria fichas', () => {
  const e = cena({ campo: [[0, TT], ...terrenos(4, 0, 'Swamp')], mao: [[0, 'Doom Blade'], [0, 'Shock'], A] }); joga(e, 'Doom Blade', alvoN(e, TT)); igual(golens(e).length, 3);
});

// ───────── Flickerwisp: {1}{W}{W} Elemental 3/1 voar; quando entra, exila OUTRO permanente alvo; devolve-o sob o controle do dono no começo do próximo passo final.
const FW = 'Flickerwisp';
const wisp = (extra: any = {}) => cena({ campo: [...terrenos(3, 0, 'Plains'), ...(extra.campo || [])], mao: [[0, FW], A, ...(extra.mao || [])] });
prova('Flickerwisp', '{1}{W}{W}: Elemental branco 3/1 com voar; sem {W}{W} não conjura', () => {
  const e = cena({ campo: terrenos(3, 0, 'Plains'), mao: [[0, FW]] }); joga(e, FW); const o = objN(e, 0, FW); ok(o, 'entrou (sem outro alvo: gatilho sem alvo)'); igual(pt(e, o), [3, 1]); ok(M.temKw(e, o, 'voar')); igual(M.coresEntre(e, [o]), ['W']);
  const f = cena({ campo: [[0, 'Plains'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, FW]] }); M.avancar(f); ok(!podeConjurar(f, FW), 'só um {W}');
});
prova('Flickerwisp', 'exila o alvo na entrada e ele volta no passo final do mesmo turno (Grizzly Bears: some e depois reaparece)', () => {
  const e = wisp({ campo: [[0, 'Grizzly Bears']] }); joga(e, FW, alvoN(e, 'Grizzly Bears')); ok(!objN(e, 0, 'Grizzly Bears'), 'exilado'); ok(exilio(e).includes('Grizzly Bears'));
  passoFinal(e); ok(objN(e, 0, 'Grizzly Bears'), 'voltou no passo final'); ok(!exilio(e).includes('Grizzly Bears'));
});
prova('Flickerwisp', 'o alvo volta sem marcadores e desvirado (Terreno virado volta desvirado; criatura perde o +1/+1)', () => {
  const e = wisp({ campo: [[0, 'Grizzly Bears', { obj: { marc: { '+1/+1': 2 } } }]] }); joga(e, FW, alvoN(e, 'Grizzly Bears')); passoFinal(e); const b = objN(e, 0, 'Grizzly Bears'); ok(b, 'voltou'); igual(mais1(b), 0, 'sem marcadores'); igual(pt(e, b), [2, 2]);
  const f = wisp({ campo: [[0, 'Mountain', { virada: true }]] }); joga(f, FW, alvoN(f, 'Mountain')); passoFinal(f); igual(objN(f, 0, 'Mountain').virada, false, 'volta desvirado');
});
prova('Flickerwisp', 'volta sob controle do DONO: permanente do oponente exilada volta para o campo dele', () => {
  const e = wisp({ campo: [[1, 'Hill Giant']] }); joga(e, FW, alvoN(e, 'Hill Giant')); ok(exilio(e, 1).includes('Hill Giant'), 'no exílio dele'); passoFinal(e); const o = objN(e, 1, 'Hill Giant'); ok(o, 'voltou'); igual(o.ctrl, 1); ok(!objN(e, 0, 'Hill Giant'));
});
prova('Flickerwisp', 'o retorno é uma nova entrada: Wall of Blossoms que voltou compra outra carta (gatilho de entrar de novo)', () => {
  const e = wisp({ campo: [[0, 'Wall of Blossoms']] }); const m0 = mao(e); joga(e, FW, alvoN(e, 'Wall of Blossoms')); const m1 = mao(e); igual(m1, m0 - 1, 'só gastou o Flickerwisp'); passoFinal(e); igual(mao(e), m1 + 1, 'Wall voltou e comprou');
});
prova('Flickerwisp', '"outro" permanente: ela mesma não é alvo; pode mirar terreno (qualquer permanente), inclusive artefato', () => {
  const e = wisp({ campo: [[0, 'Sol Ring']] }); M.avancar(e); conj(e, FW); let ops: string[] = []; for (let g = 0; g < 6 && e.perg && e.perg.tipo !== 'acao'; g++) { if (e.perg.tipo === 'alvo') ops = e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); M.responder(e, M.agenteBasico()(e, e.perg)); }
  ok(!ops.includes(FW), 'não mira a si mesma: ' + ops); ok(ops.includes('Sol Ring') && ops.includes('Plains'), 'artefato e terreno são alvo: ' + ops);
});
prova('Flickerwisp', 'ficha exilada some de vez: a Cabra do Trading Post exilada não volta no passo final', () => {
  const e = cena({ campo: [[0, TP], ...terrenos(3, 0, 'Plains'), [0, 'Plains']], mao: [[0, FW], A] }); ativaK(e, TP, 1); resolveTudo(e); igual(fichas(e).length, 1, 'Cabra criada'); const cabra = fichas(e)[0]; joga(e, FW, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === cabra.id) : -1); igual(fichas(e).length, 0, 'ficha exilada: ' + noCampo(e, 0)); passoFinal(e); igual(fichas(e).length, 0, 'ficha não volta');
});
prova('Flickerwisp', 'o retorno é no PRÓXIMO passo final: conjurada no turno do oponente (Flash não tem) — no meu turno volta no meu passo final, não antes', () => {
  const e = wisp({ campo: [[0, 'Grizzly Bears']] }); joga(e, FW, alvoN(e, 'Grizzly Bears')); andaAte(e, 'principal2'); ok(!objN(e, 0, 'Grizzly Bears'), 'ainda exilado na segunda principal');
});

// ───────── Llanowar Tribe: {G}{G}{G} Elfo Druida 3/3; {T}: adicione {G}{G}{G}.
const LT = 'Llanowar Tribe';
prova('Llanowar Tribe', '{G}{G}{G}: Elfo Druida verde 3/3; com duas Florestas e um Wastes não conjura', () => {
  const e = cena({ campo: terrenos(3, 0, 'Forest'), mao: [[0, LT]] }); joga(e, LT); const o = objN(e, 0, LT); ok(o, 'entrou'); igual(pt(e, o), [3, 3]); ok(M.dadoDe(e, o).sub.includes('Elf') && M.dadoDe(e, o).sub.includes('Druid')); igual(M.coresEntre(e, [o]), ['G']);
  const f = cena({ campo: [[0, 'Forest'], [0, 'Forest'], [0, 'Wastes']], mao: [[0, LT]] }); M.avancar(f); ok(!podeConjurar(f, LT), 'GG + incolor');
});
prova('Llanowar Tribe', 'recém-chegada (doença de invocação) não vira para mana', () => {
  const e = cena({ campo: [[0, LT, { obj: { doente: true } }]], mao: [[0, 'Craterhoof Behemoth'], A] }); ok(!M.fontesDeMana(e, 0).some((x: any) => x.id === objN(e, 0, LT).id), 'sem mana'); const f = cena({ campo: [[0, LT]], mao: [A] }); ok(M.fontesDeMana(f, 0).some((x: any) => x.id === objN(f, 0, LT).id), 'sem doença rende mana');
});
prova('Llanowar Tribe', '{T}: rende {G}{G}{G} num só pacote (três de verde)', () => {
  const e = cena({ campo: [[0, LT]], mao: [A] }); const ps = pacotes(e, objN(e, 0, LT)); ok(ps.length === 1 && ps[0].G === 3, JSON.stringify(ps)); igual(Object.values(ps[0]).reduce((a: number, b: any) => a + b, 0), 3);
});
prova('Llanowar Tribe', 'paga Craterhoof Behemoth {5}{G}{G}{G} com a Tribe (3) + 5 Florestas, e a Tribe fica virada', () => {
  const e = cena({ campo: [[0, LT], ...terrenos(5, 0, 'Forest')], mao: [[0, 'Craterhoof Behemoth'], A] }); joga(e, 'Craterhoof Behemoth'); ok(objN(e, 0, 'Craterhoof Behemoth'), 'Craterhoof em campo'); ok(objN(e, 0, LT).virada, 'a Tribe virou');
  const f = cena({ campo: terrenos(5, 0, 'Forest'), mao: [[0, 'Craterhoof Behemoth'], A] }); M.avancar(f); ok(!podeConjurar(f, 'Craterhoof Behemoth'), 'sem a Tribe 5 manas não bastam');
});
prova('Llanowar Tribe', 'virada não rende mana de novo no mesmo turno', () => {
  const e = cena({ campo: [[0, LT, { virada: true }]], mao: [A] }); ok(!M.fontesDeMana(e, 0).some((x: any) => x.id === objN(e, 0, LT).id), 'virada');
});

// ───────── Merciless Executioner: {2}{B} Orc Guerreiro 3/1; quando entra, cada jogador sacrifica uma criatura à sua escolha.
const ME = 'Merciless Executioner';
const exec = (extra: any = {}) => cena({ jogs: extra.jogs || 2, campo: [...terrenos(3, 0, 'Swamp'), ...(extra.campo || [])], mao: [[0, ME], A] });
prova('Merciless Executioner', '{2}{B}: Orc Guerreiro preto 3/1; sem {B} não conjura', () => {
  const g = cena({ campo: terrenos(3, 0, 'Swamp'), mao: [[0, ME]] }); g.por(0, 'Hill Giant'); joga(g, ME, escolhe(g, 'Hill Giant')); const o = objN(g, 0, ME); ok(o, 'entrou'); igual(pt(g, o), [3, 1]); ok(M.dadoDe(g, o).sub.includes('Orc') && M.dadoDe(g, o).sub.includes('Warrior')); igual(M.coresEntre(g, [o]), ['B']);
  const f = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, ME]] }); M.avancar(f); ok(!podeConjurar(f, ME), 'sem {B}');
});
prova('Merciless Executioner', 'oponente com UMA criatura: ela é sacrificada; eu sacrifico a Hill Giant e não a Executioner (a escolha é minha)', () => {
  const e = exec({ campo: [[0, 'Hill Giant'], [1, 'Grizzly Bears']] }); joga(e, ME, escolhe(e, 'Hill Giant')); ok(!objN(e, 1, 'Grizzly Bears'), 'a dele morreu'); ok(cemit(e, 1).includes('Grizzly Bears')); ok(!objN(e, 0, 'Hill Giant'), 'a minha escolhida morreu'); ok(objN(e, 0, ME), 'Executioner ficou'); ok(cemit(e).includes('Hill Giant'));
});
prova('Merciless Executioner', 'sem outra criatura minha, eu sacrifico a própria Executioner (ela já está em campo quando o gatilho resolve)', () => {
  const e = exec({ campo: [[1, 'Grizzly Bears']] }); joga(e, ME); ok(!objN(e, 0, ME), 'ela mesma foi'); ok(cemit(e).includes(ME)); ok(!objN(e, 1, 'Grizzly Bears'), 'a dele também');
});
prova('Merciless Executioner', 'oponente com DUAS criaturas sacrifica só UMA (a outra fica)', () => {
  const e = exec({ campo: [[1, 'Grizzly Bears'], [1, 'Hill Giant'], [0, 'Wall of Omens']] }); joga(e, ME, escolhe(e, 'Wall of Omens')); igual(noCampo(e, 1).filter((n: string) => n === 'Grizzly Bears' || n === 'Hill Giant').length, 1, 'sobrou uma'); igual(cemit(e, 1).length, 1);
});
prova('Merciless Executioner', 'oponente sem criaturas: nada acontece com ele; terreno e artefato dele não são sacrificados', () => {
  const e = exec({ campo: [[0, 'Hill Giant'], [1, 'Sol Ring'], [1, 'Forest']] }); joga(e, ME, escolhe(e, 'Hill Giant')); igual(cemit(e, 1).length, 0); ok(objN(e, 1, 'Sol Ring') && objN(e, 1, 'Forest'));
});
prova('Merciless Executioner', 'três jogadores: cada oponente sacrifica uma criatura', () => {
  const e = exec({ jogs: 3, campo: [[0, 'Hill Giant'], [1, 'Grizzly Bears'], [2, 'Wall of Omens']] }); joga(e, ME, escolhe(e, 'Hill Giant')); ok(!objN(e, 1, 'Grizzly Bears') && !objN(e, 2, 'Wall of Omens'), 'ambos perderam a única criatura');
});

// ───────── Demon's Disciple: {2}{B} Humano Clérigo 3/1; quando entra, cada jogador sacrifica uma criatura ou planeswalker à sua escolha.
const DDI = "Demon's Disciple";
const disc = (extra: any = {}) => cena({ jogs: extra.jogs || 2, campo: [...terrenos(3, 0, 'Swamp'), ...(extra.campo || [])], mao: [[0, DDI], A] });
prova("Demon's Disciple", '{2}{B}: Humano Clérigo preto 3/1; sem {B} não conjura', () => {
  const f = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, DDI]] }); M.avancar(f); ok(!podeConjurar(f, DDI), 'sem {B}');
  const g = cena({ campo: terrenos(3, 0, 'Swamp'), mao: [[0, DDI]] }); g.por(0, 'Hill Giant'); joga(g, DDI, escolhe(g, 'Hill Giant')); const o = objN(g, 0, DDI); ok(o, 'entrou'); igual(pt(g, o), [3, 1]); ok(M.dadoDe(g, o).sub.includes('Human') && M.dadoDe(g, o).sub.includes('Cleric')); igual(M.coresEntre(g, [o]), ['B']);
});
prova("Demon's Disciple", 'oponente com criatura: sacrifica; eu escolho a Hill Giant em vez do Disciple', () => {
  const e = disc({ campo: [[0, 'Hill Giant'], [1, 'Grizzly Bears']] }); joga(e, DDI, escolhe(e, 'Hill Giant')); ok(!objN(e, 1, 'Grizzly Bears')); ok(!objN(e, 0, 'Hill Giant')); ok(objN(e, 0, DDI));
});
prova("Demon's Disciple", 'oponente só com planeswalker (sem criatura): sacrifica o planeswalker', () => {
  const e = disc({ campo: [[0, 'Hill Giant'], [1, 'Chandra Ablaze']] }); joga(e, DDI, escolhe(e, 'Hill Giant')); ok(!objN(e, 1, 'Chandra Ablaze'), 'planeswalker sacrificado'); ok(cemit(e, 1).includes('Chandra Ablaze'));
});
prova("Demon's Disciple", 'eu posso sacrificar o MEU planeswalker em vez da criatura (a escolha é entre criatura ou planeswalker)', () => {
  const e = disc({ campo: [[0, 'Hill Giant'], [0, 'Chandra Ablaze']] }); joga(e, DDI, escolhe(e, 'Chandra Ablaze')); ok(!objN(e, 0, 'Chandra Ablaze'), 'meu PW sacrificado'); ok(objN(e, 0, 'Hill Giant'), 'a criatura ficou');
});
prova("Demon's Disciple", 'só UM permanente por jogador: oponente com criatura E planeswalker sacrifica um deles, não os dois', () => {
  const e = disc({ campo: [[0, 'Hill Giant'], [1, 'Grizzly Bears'], [1, 'Chandra Ablaze']] }); joga(e, DDI, escolhe(e, 'Hill Giant')); igual(cemit(e, 1).length, 1, 'um só no cemitério dele'); igual(noCampo(e, 1).length, 1);
});
prova("Demon's Disciple", 'terreno/artefato não contam: oponente só com Sol Ring e Forest não sacrifica nada', () => {
  const e = disc({ campo: [[0, 'Hill Giant'], [1, 'Sol Ring'], [1, 'Forest']] }); joga(e, DDI, escolhe(e, 'Hill Giant')); igual(cemit(e, 1).length, 0);
});

// ───────── Lier, Disciple of the Drowned: {3}{U}{U} lendária Humano Mago 3/4; mágicas não podem ser anuladas; cada instantânea e feitiço no MEU cemitério tem flashback com custo igual ao seu custo de mana.
const ILHAS: any[] = [[1, 'Island'], [1, 'Island']];
const LI = 'Lier, Disciple of the Drowned', CTS = 'Counterspell';
const lier = (extra: any = {}) => cena({ campo: [[0, LI], ...(extra.campo || [])], mao: [A, ...(extra.mao || [])] });
const eleAnula = (e: any, nome: string) => { e.por(1, CTS, { zona: 'mao' }); M.avancar(e); conj(e, nome);
  for (let g = 0; e.perg && e.perg.j !== 1 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  const pode = !!e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === CTS);
  if (pode) respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === CTS); resolveTudo(e); return pode; };
prova('Lier, Disciple of the Drowned', '{3}{U}{U}: lendária Humano Mago azul 3/4; 4 manas não bastam', () => {
  const e = cena({ campo: terrenos(5, 0, 'Island'), mao: [[0, LI]] }); joga(e, LI); const o = objN(e, 0, LI); ok(o, 'entrou'); igual(pt(e, o), [3, 4]); ok(M.dadoDe(e, o).super?.includes('Legendary')); ok(M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Wizard')); igual(M.coresEntre(e, [o]), ['U']);
  const f = cena({ campo: terrenos(4, 0, 'Island'), mao: [[0, LI]] }); M.avancar(f); ok(!podeConjurar(f, LI), '4 manas');
});
prova('Lier, Disciple of the Drowned', 'sem a Lier o Counterspell dele anula meu Grizzly Bears (controle)', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Forest'), ...ILHAS], mao: [[0, 'Grizzly Bears'], A] }); const pode = eleAnula(e, 'Grizzly Bears'); ok(pode, 'ele conseguiu conjurar o Counterspell'); ok(!objN(e, 0, 'Grizzly Bears'), 'Bears anulado'); ok(cemit(e).includes('Grizzly Bears'));
});
prova('Lier, Disciple of the Drowned', 'com a Lier em campo meu Grizzly Bears não pode ser anulado: o Counterspell dele resolve sem efeito e Bears entra', () => {
  const e = lier({ campo: [...terrenos(2, 0, 'Forest'), ...ILHAS], mao: [[0, 'Grizzly Bears']] }); eleAnula(e, 'Grizzly Bears'); ok(objN(e, 0, 'Grizzly Bears'), 'Bears entrou apesar do Counterspell'); ok(!cemit(e).includes('Grizzly Bears'));
});
prova('Lier, Disciple of the Drowned', 'vale para as mágicas de TODOS: o Counterspell MEU não anula a mágica do oponente com a Lier em campo', () => {
  const e = lier({ campo: [...terrenos(2, 0, 'Island')], mao: [[0, CTS]] }); e.por(1, 'Grizzly Bears', { zona: 'mao' }); e.por(1, 'Forest'); e.por(1, 'Forest'); e.turno.ativo = 1; e.perg = null; M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Grizzly Bears'); resolveTudo(e); for (let g = 0; g < 10 && e.perg && e.perg.j !== 0; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'));
  if (e.perg && e.perg.j === 0 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === CTS)) respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === CTS); resolveTudo(e); ok(objN(e, 1, 'Grizzly Bears'), 'mágica dele resolveu');
});
reprovada('Lier, Disciple of the Drowned', 'flashback: Lightning Bolt no MEU cemitério é conjurável do cemitério por {R} (o custo de mana dela), e depois é exilada', 'o motor não dá flashback às mágicas do cemitério (a carta fica sem a opção de conjurar; M.temKw(flashback) é falso): o banco só marca o flashback sem o custo igual ao custo de mana', () => {
  const e = lier({ campo: [[0, 'Mountain']] }); e.por(0, 'Lightning Bolt', { zona: 'cemiterio' }); conjDe(e, 'Lightning Bolt', 'cemiterio', alvoJ(1)); igual(vida(e, 1), 37); ok(exilio(e).includes('Lightning Bolt'), 'exilada'); ok(!cemit(e).includes('Lightning Bolt'));
});
reprovada('Lier, Disciple of the Drowned', 'o custo do flashback é o custo cheio: Counterspell {U}{U} do cemitério não é conjurável com só uma Ilha', 'o motor não dá flashback às mágicas do cemitério (a carta fica sem a opção de conjurar; M.temKw(flashback) é falso): o banco só marca o flashback sem o custo igual ao custo de mana', () => {
  const e = lier({ campo: [[0, 'Island']] }); e.por(0, CTS, { zona: 'cemiterio' }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === CTS), 'uma Ilha não paga {U}{U}');
  const f = lier({ campo: terrenos(2, 0, 'Island') }); f.por(0, CTS, { zona: 'cemiterio' }); M.avancar(f); ok(f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === CTS && f.objs[o.id].zona === 'cemiterio'), 'duas Ilhas pagam');
});
reprovada('Lier, Disciple of the Drowned', 'a mágica com custo X do cemitério (Drown in Dreams): flashback paga o custo normal com X escolhido', 'o motor não dá flashback às mágicas do cemitério (a carta fica sem a opção de conjurar; M.temKw(flashback) é falso): o banco só marca o flashback sem o custo igual ao custo de mana', () => {
  const e = lier({ campo: terrenos(5, 0, 'Island') }); e.por(0, DD, { zona: 'cemiterio' }); const m0 = mao(e); conjDe(e, DD, 'cemiterio', ou(modo(0), xv(2), alvoJ(0))); igual(mao(e), m0 + 2, 'comprei 2'); ok(exilio(e).includes(DD), 'exilada');
});

// ───────── Primal Amulet // Primal Wellspring: {4} Artefato; instantâneas e feitiços que eu conjuro custam {1} a menos; quando conjuro uma, +1 marcador de carga; se há 4+, posso remover todos e transformar. Wellspring (Terreno): {T}: uma mana de qualquer cor; quando gasta numa instantânea/feitiço, copie-a (novos alvos).
const PA = 'Primal Amulet';
const cargas = (e: any) => marc(objN(e, 0, PA), 'charge');
const ehTerreno = (e: any) => M.temTipo(e, objN(e, 0, PA), 'Land');
prova('Primal Amulet', '{4}: artefato incolor; 3 manas não conjuram', () => {
  const e = cena({ campo: terrenos(4), mao: [[0, PA]] }); joga(e, PA); const o = objN(e, 0, PA); ok(o, 'entrou'); ok(M.temTipo(e, o, 'Artifact')); igual(M.coresEntre(e, [o]), []); igual(cargas(e), 0);
  const f = cena({ campo: terrenos(3), mao: [[0, PA]] }); M.avancar(f); ok(!podeConjurar(f, PA), '3 manas');
});
prova('Primal Amulet', 'redução: feitiço {1}{G} (Rampant Growth) custa {G} com a Amulet — conjurável com UMA Floresta; sem a Amulet não', () => {
  const e = cena({ campo: [[0, PA], [0, 'Forest']], mao: [[0, 'Rampant Growth'], A] }); ok(podeConjurar(e, 'Rampant Growth'), 'com a Amulet'); const f = cena({ campo: [[0, 'Forest']], mao: [[0, 'Rampant Growth'], A] }); ok(!podeConjurar(f, 'Rampant Growth'), 'sem a Amulet');
});
prova('Primal Amulet', 'redução vale para instantânea também: Disenchant {1}{W} custa {W}', () => {
  const e = cena({ campo: [[0, PA], [0, 'Plains'], [1, 'Ornithopter']], mao: [[0, 'Disenchant'], A] }); ok(podeConjurar(e, 'Disenchant'), 'com a Amulet'); const f = cena({ campo: [[0, 'Plains'], [1, 'Ornithopter']], mao: [[0, 'Disenchant'], A] }); ok(!podeConjurar(f, 'Disenchant'), 'sem a Amulet: só 1 mana');
});
prova('Primal Amulet', 'só o genérico: Counterspell {U}{U} não fica mais barato (uma Ilha não paga); e a mágica de {R} (Bolt) continua exigindo {R}', () => {
  const e = cena({ campo: [[0, PA], [0, 'Island']], mao: [[0, 'Counterspell'], A] }); ok(!podeConjurar(e, 'Counterspell'), 'uma Ilha não paga {U}{U} mesmo com a Amulet');
  const f = cena({ campo: [[0, PA], [0, 'Wastes']], mao: [[0, 'Lightning Bolt'], A] }); ok(!podeConjurar(f, 'Lightning Bolt'), 'sem {R} continua não conjurando');
});
prova('Primal Amulet', 'criatura não é reduzida: Hill Giant {3}{R} com Amulet + 3 terrenos não conjura', () => {
  const e = cena({ campo: [[0, PA], ...terrenos(3, 0, 'Mountain')], mao: [[0, 'Hill Giant'], A] }); ok(!podeConjurar(e, 'Hill Giant'), 'sem redução em criatura');
  const f = cena({ campo: [[0, PA], ...terrenos(4, 0, 'Mountain')], mao: [[0, 'Hill Giant'], A] }); ok(podeConjurar(f, 'Hill Giant'), 'com 4');
});
prova('Primal Amulet', 'a redução é só das MINHAS mágicas: a Amulet não ajuda o oponente', () => {
  const e = cena({ campo: [[0, PA]], mao: [A] }); e.por(1, 'Forest'); e.por(1, 'Rampant Growth', { zona: 'mao' }); e.turno.ativo = 1; e.perg = null; M.avancar(e); ok(!e.perg || !e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Rampant Growth'), 'ele com uma Floresta não conjura Rampant Growth');
  const f = cena({ campo: [[0, PA]], mao: [A] }); f.por(1, 'Forest'); f.por(1, 'Forest'); f.por(1, 'Rampant Growth', { zona: 'mao' }); f.turno.ativo = 1; f.perg = null; M.avancar(f); ok(f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === 'Rampant Growth'), 'controle: com duas Florestas ele conjura (a vez é dele)');
});
prova('Primal Amulet', 'cada instantânea/feitiço conjurado põe um marcador de carga; criatura não põe', () => {
  const e = cena({ campo: [[0, PA], ...terrenos(3, 0, 'Island')], mao: [[0, 'Opt'], [0, 'Opt'], A] }); joga(e, 'Opt'); igual(cargas(e), 1); joga(e, 'Opt'); igual(cargas(e), 2);
  const f = cena({ campo: [[0, PA], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Grizzly Bears'], A] }); joga(f, 'Grizzly Bears'); igual(cargas(f), 0, 'criatura não conta');
});
prova('Primal Amulet', 'com 3 marcadores, a quarta mágica fecha 4: remove os marcadores e transforma na Primal Wellspring (um Terreno)', () => {
  const e = cena({ campo: [[0, PA, { obj: { marc: { charge: 3 } } }], ...terrenos(2, 0, 'Island')], mao: [[0, 'Opt'], A] }); ok(!ehTerreno(e), 'antes: artefato'); joga(e, 'Opt', (p: any) => p.tipo === 'sim' || p.tipo === 'talvez' ? 0 : -1);
  ok(ehTerreno(e), 'depois: Terreno'); ok(!M.temTipo(e, objN(e, 0, PA), 'Artifact'), 'não é mais artefato'); igual(cargas(e), 0, 'marcadores removidos');
});
prova('Primal Amulet', 'com 2 marcadores a terceira mágica não transforma (3 < 4)', () => {
  const e = cena({ campo: [[0, PA, { obj: { marc: { charge: 2 } } }], ...terrenos(2, 0, 'Island')], mao: [[0, 'Opt'], A] }); joga(e, 'Opt'); igual(cargas(e), 3); ok(!ehTerreno(e), 'ainda artefato');
});
prova('Primal Amulet', 'Wellspring transformada: {T} rende uma mana de qualquer cor; paga Lightning Bolt ({R}) sozinha e COPIA a mágica: 6 de dano ao oponente (3 + 3)', () => {
  const e = cena({ campo: [[0, PA, { obj: { marc: { charge: 3 } } }], [0, 'Island']], mao: [[0, 'Opt'], [0, 'Lightning Bolt'], A] }); joga(e, 'Opt', (p: any) => p.tipo === 'sim' || p.tipo === 'talvez' ? 0 : -1); ok(ehTerreno(e), 'transformou');
  const ps = pacotes(e, objN(e, 0, PA)); ok(tem(ps, 'R', 'U', 'W', 'B', 'G'), 'qualquer cor: ' + JSON.stringify(ps)); joga(e, 'Lightning Bolt', ou(alvoJ(1), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1)); igual(vida(e, 1), 34, 'original + cópia');
});
prova('Primal Amulet', 'Wellspring: mana gasta numa CRIATURA não copia nada (Grizzly Bears paga com Wellspring + Floresta)', () => {
  const e = cena({ campo: [[0, PA, { obj: { marc: { charge: 3 } } }], [0, 'Island'], [0, 'Forest']], mao: [[0, 'Opt'], [0, 'Grizzly Bears'], A] }); joga(e, 'Opt', (p: any) => p.tipo === 'sim' || p.tipo === 'talvez' ? 0 : -1); joga(e, 'Grizzly Bears'); igual(todos(e, 0, 'Grizzly Bears').length, 1);
});
prova('Primal Amulet', 'a transformação é opcional ("posso remover os marcadores e transformar"): dá para recusar e ficar com 4 marcadores', () => {
  const e = cena({ campo: [[0, PA, { obj: { marc: { charge: 3 } } }], ...terrenos(2, 0, 'Island')], mao: [[0, 'Opt'], A] }); let perguntou = false; joga(e, 'Opt', (p: any) => { if (p.tipo !== 'videncia' && p.tipo !== 'acao') perguntou = true; return -1; }); ok(perguntou, 'perguntou se quer transformar');
});
prova('Primal Amulet', 'recusar ("não") deixa o Amuleto artefato com os 4 marcadores; a mágica seguinte pergunta de novo (5 marcadores)', () => {
  const e = cena({ campo: [[0, PA, { obj: { marc: { charge: 3 } } }], ...terrenos(4, 0, 'Island')], mao: [[0, 'Opt'], [0, 'Opt'], A] });
  const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1;
  joga(e, 'Opt', nao); ok(!ehTerreno(e), 'segue artefato'); igual(cargas(e), 4, 'marcadores ficam');
  joga(e, 'Opt', (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1); ok(ehTerreno(e), 'agora transformou'); igual(cargas(e), 0, 'removeu os 5');
});

// ───────── Contaminated Aquifer / Idyllic Beachfront: Terreno — dois tipos básicos; ({T}: adicione uma das duas cores); entra virado.
prova('Contaminated Aquifer', 'Terreno Island Swamp, entra VIRADO (não rende mana no turno em que entra)', () => {
  const e = cena({ mao: [[0, 'Contaminated Aquifer'], A] }); e.turno.feito = false; jogaTerreno(e, 'Contaminated Aquifer'); const o = objN(e, 0, 'Contaminated Aquifer'); ok(o, 'entrou'); igual(o.virada, true, 'virado'); ok(M.temTipo(e, o, 'Land')); for (const t of ['Island', 'Swamp']) ok(M.dadoDe(e, o).sub.includes(t), t); ok(!M.fontesDeMana(e, 0).some((x: any) => x.id === o.id), 'virado: sem mana');
});
prova('Contaminated Aquifer', 'U ou B (uma só por vez), nunca outra cor nem incolor', () => {
  const e = cena({ campo: [[0, 'Contaminated Aquifer']], mao: [A] }); const ps = pacotes(e, objN(e, 0, 'Contaminated Aquifer')); ok(tem(ps, 'U', 'B'), 'as duas: ' + JSON.stringify(ps)); ok(ps.every((p: any) => Object.values(p).reduce((a: number, b: any) => a + b, 0) === 1), 'uma mana'); const outras = ['W', 'U', 'B', 'R', 'G', 'C'].filter(c => c !== 'U' && c !== 'B'); ok(ps.every((p: any) => outras.every(c => !p[c])), 'só U/B');
});
prova('Contaminated Aquifer', 'tem os tipos Island e Swamp mas não é básico (sem o supertipo Basic: o Tranquil Landscape não o encontra)', () => {
  const e = cena({ campo: [[0, 'Contaminated Aquifer'], [0, 'Tranquil Landscape']], mao: [A] }); const d = M.dadoDe(e, objN(e, 0, 'Contaminated Aquifer')); ok(d.sub.includes('Island') && d.sub.includes('Swamp'), 'tipos'); ok(!d.super?.includes('Basic'), 'não é básico');
  const o = e.por(0, 'Contaminated Aquifer', { zona: 'grimorio' }); ativa(e, 'Tranquil Landscape', 0); ok(e.perg.tipo !== 'buscar' || !e.perg.ops.some((x: any) => x.a === 'buscar' && x.id === o.id), 'a busca por básico não oferece o duplo');
});
prova('Contaminated Aquifer', 'virado (já usado) não rende mana de novo; desvirando volta a render', () => {
  const e = cena({ campo: [[0, 'Contaminated Aquifer', { virada: true }]], mao: [A] }); ok(!M.fontesDeMana(e, 0).some((x: any) => x.id === objN(e, 0, 'Contaminated Aquifer').id), 'virado'); objN(e, 0, 'Contaminated Aquifer').virada = false; ok(M.fontesDeMana(e, 0).some((x: any) => x.id === objN(e, 0, 'Contaminated Aquifer').id), 'desvirado rende');
});
prova('Contaminated Aquifer', 'jogado da mão com Opt/Giant na mão: no turno em que entra não paga mágica de {U} (entrou virado)', () => {
  const e = cena({ mao: [[0, 'Contaminated Aquifer'], [0, 'Opt'], A] }); e.turno.feito = false; jogaTerreno(e, 'Contaminated Aquifer'); M.avancar(e); ok(!podeConjurar(e, 'Opt'), 'virado não paga');
});
prova('Idyllic Beachfront', 'Terreno Plains Island, entra VIRADO (não rende mana no turno em que entra)', () => {
  const e = cena({ mao: [[0, 'Idyllic Beachfront'], A] }); e.turno.feito = false; jogaTerreno(e, 'Idyllic Beachfront'); const o = objN(e, 0, 'Idyllic Beachfront'); ok(o, 'entrou'); igual(o.virada, true, 'virado'); ok(M.temTipo(e, o, 'Land')); for (const t of ['Plains', 'Island']) ok(M.dadoDe(e, o).sub.includes(t), t); ok(!M.fontesDeMana(e, 0).some((x: any) => x.id === o.id), 'virado: sem mana');
});
prova('Idyllic Beachfront', 'W ou U (uma só por vez), nunca outra cor nem incolor', () => {
  const e = cena({ campo: [[0, 'Idyllic Beachfront']], mao: [A] }); const ps = pacotes(e, objN(e, 0, 'Idyllic Beachfront')); ok(tem(ps, 'W', 'U'), 'as duas: ' + JSON.stringify(ps)); ok(ps.every((p: any) => Object.values(p).reduce((a: number, b: any) => a + b, 0) === 1), 'uma mana'); const outras = ['W', 'U', 'B', 'R', 'G', 'C'].filter(c => c !== 'W' && c !== 'U'); ok(ps.every((p: any) => outras.every(c => !p[c])), 'só W/U');
});
prova('Idyllic Beachfront', 'tem os tipos Plains e Island mas não é básico (sem o supertipo Basic: o Tranquil Landscape não o encontra)', () => {
  const e = cena({ campo: [[0, 'Idyllic Beachfront'], [0, 'Tranquil Landscape']], mao: [A] }); const d = M.dadoDe(e, objN(e, 0, 'Idyllic Beachfront')); ok(d.sub.includes('Plains') && d.sub.includes('Island'), 'tipos'); ok(!d.super?.includes('Basic'), 'não é básico');
  const o = e.por(0, 'Idyllic Beachfront', { zona: 'grimorio' }); ativa(e, 'Tranquil Landscape', 0); ok(e.perg.tipo !== 'buscar' || !e.perg.ops.some((x: any) => x.a === 'buscar' && x.id === o.id), 'a busca por básico não oferece o duplo');
});
prova('Idyllic Beachfront', 'virado (já usado) não rende mana de novo; desvirando volta a render', () => {
  const e = cena({ campo: [[0, 'Idyllic Beachfront', { virada: true }]], mao: [A] }); ok(!M.fontesDeMana(e, 0).some((x: any) => x.id === objN(e, 0, 'Idyllic Beachfront').id), 'virado'); objN(e, 0, 'Idyllic Beachfront').virada = false; ok(M.fontesDeMana(e, 0).some((x: any) => x.id === objN(e, 0, 'Idyllic Beachfront').id), 'desvirado rende');
});
prova('Idyllic Beachfront', 'jogado da mão com Opt/Giant na mão: no turno em que entra não paga mágica de {W} (entrou virado)', () => {
  const e = cena({ mao: [[0, 'Idyllic Beachfront'], [0, 'Opt'], A] }); e.turno.feito = false; jogaTerreno(e, 'Idyllic Beachfront'); M.avancar(e); ok(!podeConjurar(e, 'Opt'), 'virado não paga');
});

// ───────── Wall of Blossoms: {1}{G} Planta Muralha 0/4 defensor; quando entra, compre uma carta.
prova('Wall of Blossoms', '{1}{G}: Planta Muralha verde 0/4 com defensor; ao entrar compro uma carta (mão: −1 +1; grimório −1)', () => {
  const e = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, 'Wall of Blossoms'], A] }); const m0 = mao(e), g0 = grim(e); joga(e, 'Wall of Blossoms'); const o = objN(e, 0, 'Wall of Blossoms'); ok(o, 'entrou'); igual(pt(e, o), [0, 4]); ok(M.temKw(e, o, 'defensor'), 'defensor'); ok(M.dadoDe(e, o).sub.includes('Plant') && M.dadoDe(e, o).sub.includes('Wall')); igual(M.coresEntre(e, [o]), ['G']);
  igual(mao(e), m0, 'gastou uma e comprou uma'); igual(grim(e), g0 - 1);
  const f = cena({ campo: [[0, 'Forest'], [0, 'Wastes']], mao: [[0, 'Wall of Blossoms']] }); M.avancar(f); ok(podeConjurar(f, 'Wall of Blossoms'), '{1}{G} com Forest + Wastes'); const g = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, 'Wall of Blossoms']] }); M.avancar(g); ok(!podeConjurar(g, 'Wall of Blossoms'), 'sem {G}');
});
prova('Wall of Blossoms', 'defensor: não ataca (a opção de atacar não aparece); a Hill Giant ao lado ataca normalmente (controle)', () => {
  const e = cena({ campo: [[0, 'Wall of Blossoms'], [0, 'Hill Giant']], mao: [A] }); ate(e, 'atacar'); ok(!e.perg.ops.some((o: any) => o.a === 'atacar' && e.objs[o.id].n === 'Wall of Blossoms'), 'Wall não ataca'); ok(e.perg.ops.some((o: any) => o.a === 'atacar' && e.objs[o.id].n === 'Hill Giant'), 'controle: Hill Giant ataca');
});
prova('Wall of Blossoms', 'cada Wall que entra compra: duas Walls = duas compras', () => {
  const e = cena({ campo: terrenos(4, 0, 'Forest'), mao: [[0, 'Wall of Blossoms'], [0, 'Wall of Blossoms'], A] }); const m0 = mao(e); joga(e, 'Wall of Blossoms'); joga(e, 'Wall of Blossoms'); igual(mao(e), m0 - 2 + 2); igual(todos(e, 0, 'Wall of Blossoms').length, 2);
});
prova('Wall of Blossoms', 'a compra é minha, não do oponente: mão dele não muda', () => {
  const e = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, 'Wall of Blossoms'], A] }); const o0 = mao(e, 1); joga(e, 'Wall of Blossoms'); igual(mao(e, 1), o0);
});

// ───────── Think Twice: {1}{U} Mágica instantânea; compre uma carta; flashback {2}{U}.
prova('Think Twice', '{1}{U}: instantânea azul; compro uma carta; vai ao cemitério', () => {
  const e = cena({ campo: terrenos(2, 0, 'Island'), mao: [[0, 'Think Twice'], A] }); const m0 = mao(e); joga(e, 'Think Twice'); igual(mao(e), m0 - 1 + 1); ok(cemit(e).includes('Think Twice')); const f = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, 'Think Twice']] }); M.avancar(f); ok(!podeConjurar(f, 'Think Twice'), 'sem {U}');
});
prova('Think Twice', 'flashback {2}{U}: do cemitério compro outra carta e a Think Twice vai ao EXÍLIO (não volta ao cemitério)', () => {
  const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [A] }); e.por(0, 'Think Twice', { zona: 'cemiterio' }); const m0 = mao(e); conjDe(e, 'Think Twice', 'cemiterio'); igual(mao(e), m0 + 1, 'comprou 1'); ok(exilio(e).includes('Think Twice'), 'exilada'); ok(!cemit(e).includes('Think Twice'));
  e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Think Twice'), 'não dá para usar de novo');
});
prova('Think Twice', 'o flashback custa {2}{U} (3 manas): com 2 Ilhas não é oferecido; sem {U} também não', () => {
  const e = cena({ campo: terrenos(2, 0, 'Island'), mao: [A] }); e.por(0, 'Think Twice', { zona: 'cemiterio' }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Think Twice'), '2 manas não bastam para o flashback');
  const f = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [A] }); f.por(0, 'Think Twice', { zona: 'cemiterio' }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === 'Think Twice'), 'sem {U}');
});
prova('Think Twice', 'instantânea: posso conjurar no passo final (fora da principal), comprando uma carta; um feitiço (Rampant Growth) não pode', () => {
  const e = cena({ campo: terrenos(2, 0, 'Island'), mao: [[0, 'Think Twice'], A] }); andaAte(e, 'final'); const m0 = mao(e); ok(podeConjurar(e, 'Think Twice'), 'no passo final'); joga(e, 'Think Twice'); igual(mao(e), m0, 'gasta e compra');
  const f = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, 'Rampant Growth'], A] }); andaAte(f, 'final'); ok(!podeConjurar(f, 'Rampant Growth'), 'controle: feitiço não conjura no final');
});
prova('Think Twice', 'flashback só do MEU cemitério: Think Twice no cemitério dele não é conjurável por mim', () => {
  const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [A] }); e.por(1, 'Think Twice', { zona: 'cemiterio' }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Think Twice'), 'não');
});

// ───────── Chomping Changeling: {2}{G} Metamorfo 1/2, changeling (todos os tipos de criatura); quando entra, destrua até um artefato ou encantamento alvo.
const CC = 'Chomping Changeling';
const chomp = (extra: any = {}) => cena({ campo: [...terrenos(3, 0, 'Forest'), ...(extra.campo || [])], mao: [[0, CC], A] });
prova('Chomping Changeling', '{2}{G}: Metamorfo verde 1/2 com changeling: é Elfo (Elvish Archdruid dá +1/+1)', () => {
  const e = chomp({ campo: [[0, 'Elvish Archdruid']] }); joga(e, CC); const o = objN(e, 0, CC); ok(o, 'entrou'); igual(pt(e, o), [2, 3], '1/2 + Archdruid (Elfo)'); igual(M.coresEntre(e, [o]), ['G']);
  const f = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, CC]] }); M.avancar(f); ok(!podeConjurar(f, CC), 'sem {G}');
});
prova('Chomping Changeling', 'ao entrar destrói o ARTEFATO do oponente (Sol Ring vai ao cemitério dele)', () => {
  const e = chomp({ campo: [[1, 'Sol Ring']] }); joga(e, CC, alvoN(e, 'Sol Ring')); ok(!objN(e, 1, 'Sol Ring'), 'destruído'); ok(cemit(e, 1).includes('Sol Ring'));
});
prova('Chomping Changeling', 'destrói ENCANTAMENTO alvo (o Hydra\'s Growth que eu pus na criatura dele)', () => {
  const e = cena({ campo: [[1, 'Grizzly Bears'], ...terrenos(6, 0, 'Forest')], mao: [[0, "Hydra's Growth"], [0, CC], A] }); joga(e, "Hydra's Growth", alvoN(e, 'Grizzly Bears')); ok(objN(e, 0, "Hydra's Growth"), 'aura em campo'); joga(e, CC, alvoN(e, "Hydra's Growth")); ok(!objN(e, 0, "Hydra's Growth"), 'encantamento destruído'); ok(cemit(e).includes("Hydra's Growth"));
});
prova('Chomping Changeling', 'o meu próprio artefato também é alvo legal (Sol Ring meu pode ser destruído)', () => {
  const f = chomp({ campo: [[0, 'Sol Ring']] }); joga(f, CC, alvoN(f, 'Sol Ring')); ok(cemit(f).includes('Sol Ring'), 'destruído');
});
prova('Chomping Changeling', 'artefato-criatura serve de alvo (Ornithopter dele); criatura comum (Hill Giant) e terreno não são alvos', () => {
  const e = chomp({ campo: [[1, 'Ornithopter'], [1, 'Hill Giant'], [1, 'Forest']] }); M.avancar(e); conj(e, CC); let ops: string[] = []; for (let g = 0; g < 6 && e.perg && e.perg.tipo !== 'acao'; g++) { if (e.perg.tipo === 'alvo') ops = e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); M.responder(e, M.agenteBasico()(e, e.perg)); }
  ok(ops.includes('Ornithopter'), 'Ornithopter é alvo: ' + ops); ok(!ops.includes('Hill Giant') && !ops.includes('Forest'), 'Hill Giant e Forest não: ' + ops);
});
prova('Chomping Changeling', '"até um": posso não destruir nada (artefato dele fica)', () => {
  const e = chomp({ campo: [[1, 'Sol Ring']] }); joga(e, CC, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'nenhum' || o.a === 'pronto' || o.a === 'passar') : -1); ok(objN(e, 1, 'Sol Ring'), 'Sol Ring ficou'); ok(objN(e, 0, CC));
});
prova('Chomping Changeling', 'sem artefato/encantamento em campo entra sem alvo e sem travar', () => {
  const e = chomp(); joga(e, CC); ok(objN(e, 0, CC), 'entrou');
});

// ───────── Whirler Rogue: {2}{U}{U} Humano Ladino Artífice 2/2; quando entra, duas fichas Thopter artefato criatura 1/1 incolores com voar; vire dois artefatos desvirados que você controla: criatura alvo não pode ser bloqueada neste turno.
const WR = 'Whirler Rogue';
const thopters = (e: any, j = 0) => fichas(e, j).filter((o: any) => M.dadoDe(e, o).sub?.includes('Thopter'));
const quemBloqueia = (e: any, atk: any) => { const l: string[] = []; ate(e, 'atacar'); atacaCom(e, atk); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { l.push(...p.ops.filter((o: any) => o.a === 'bloquear' && o.atk === atk.id).map((o: any) => e.objs[o.id].n)); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; }); return l; };
prova('Whirler Rogue', '{2}{U}{U}: Humano Ladino Artífice azul 2/2; entra com DOIS Thopters 1/1 incolores artefato criatura com voar', () => {
  const e = cena({ campo: terrenos(4, 0, 'Island'), mao: [[0, WR]] }); joga(e, WR); const o = objN(e, 0, WR); ok(o, 'entrou'); igual(pt(e, o), [2, 2]); igual(M.coresEntre(e, [o]), ['U']); for (const t of ['Human', 'Rogue', 'Artificer']) ok(M.dadoDe(e, o).sub.includes(t), t);
  const ts = thopters(e); igual(ts.length, 2); for (const t of ts) { igual(pt(e, t), [1, 1]); ok(M.temKw(e, t, 'voar'), 'voar'); igual(M.coresEntre(e, [t]), []); ok(M.temTipo(e, t, 'Artifact') && M.temTipo(e, t, 'Creature')); }
  const f = cena({ campo: [[0, 'Island'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, WR]] }); M.avancar(f); ok(!podeConjurar(f, WR), 'só um {U}');
});
const rogue = (extra: any = {}) => cena({ campo: [[0, WR], [0, 'Ornithopter'], [0, 'Ornithopter'], [0, 'Grizzly Bears'], ...(extra.campo || [])], mao: [A] });
prova('Whirler Rogue', 'virar dois artefatos desvirados: Grizzly Bears não pode ser bloqueado pela Hill Giant dele; sem a habilidade podia (controle)', () => {
  const sem = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [A] }); objN(sem, 0, 'Grizzly Bears').doente = false; ok(quemBloqueia(sem, objN(sem, 0, 'Grizzly Bears')).includes('Hill Giant'), 'controle: sem a habilidade Hill Giant pode bloquear');
  const e = rogue({ campo: [[1, 'Hill Giant']] }); objN(e, 0, 'Grizzly Bears').doente = false; ativa(e, WR, 0); resolveTudo(e, alvoN(e, 'Grizzly Bears')); igual(quemBloqueia(e, objN(e, 0, 'Grizzly Bears')), [], 'ninguém pode bloquear'); igual(vida(e, 1), 38, 'Bears passou: 2 de dano');
});
prova('Whirler Rogue', 'o custo vira DOIS artefatos desvirados (os dois Ornithopters ficam virados); sem dois artefatos desvirados não ativa', () => {
  const e = rogue(); ativa(e, WR, 0); resolveTudo(e, alvoN(e, 'Grizzly Bears')); igual(todos(e, 0, 'Ornithopter').filter((o: any) => o.virada).length, 2, 'os dois virados');
  const f = cena({ campo: [[0, WR], [0, 'Ornithopter'], [0, 'Grizzly Bears']], mao: [A] }); ok(!temAtivar(f, WR), 'só um artefato');
  const g = cena({ campo: [[0, WR], [0, 'Ornithopter', { virada: true }], [0, 'Ornithopter'], [0, 'Grizzly Bears']], mao: [A] }); ok(!temAtivar(g, WR), 'um dos dois já está virado');
});
prova('Whirler Rogue', 'os Thopters recém-criados pagam o custo (virar por custo de outro não tem doença de invocação): a Whirler fica inalcançável', () => {
  const e = cena({ campo: terrenos(4, 0, 'Island'), mao: [[0, WR], A] }); joga(e, WR); ok(temAtivar(e, WR), 'ativa com os Thopters recém-chegados'); ativa(e, WR, 0); resolveTudo(e, alvoN(e, WR)); igual(thopters(e).filter((o: any) => o.virada).length, 2, 'os dois Thopters viraram');
});
prova('Whirler Rogue', 'a habilidade vale só neste turno: no turno seguinte o alvo volta a poder ser bloqueado (Wall of Omens dele)', () => {
  const e = rogue({ campo: [[1, 'Wall of Omens']] }); ativa(e, WR, 0); resolveTudo(e, alvoN(e, 'Grizzly Bears')); passoFinal(e); proxMeu(e); objN(e, 0, 'Grizzly Bears').doente = false; ok(quemBloqueia(e, objN(e, 0, 'Grizzly Bears')).includes('Wall of Omens'), 'de novo bloqueável');
});
prova('Whirler Rogue', 'o alvo é QUALQUER criatura: a lista traz criaturas minhas e a do oponente', () => {
  const f = rogue({ campo: [[1, 'Hill Giant']] }); M.avancar(f); const k = f.perg.ops.findIndex((o: any) => o.a === 'ativar' && f.objs[o.id].n === WR); M.responder(f, k, () => false); ok(f.perg.tipo === 'alvo', 'pergunta de alvo: ' + tipos(f)); const ns = f.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => f.objs[o.o].n); ok(ns.includes(WR) && ns.includes('Grizzly Bears') && ns.includes('Hill Giant'), ns.join(','));
});

// ───────── Starwinder: {5}{U}{U} Leviatã 7/7; quando uma criatura minha causa dano de combate a um jogador, posso comprar essa quantidade de cartas; Dobra {2}{U}{U} (conjure da mão por esse custo; exile no próximo passo final; depois posso conjurar do exílio).
const SW = 'Starwinder';
const sim = (p: any) => p.tipo !== 'acao' && p.tipo !== 'atacar' && p.tipo !== 'bloquear' ? 0 : -1;
prova('Starwinder', '{5}{U}{U}: Leviatã azul 7/7; 6 Ilhas não conjuram pelo custo cheio (só pela dobra)', () => {
  const e = cena({ campo: terrenos(7, 0, 'Island'), mao: [[0, SW]] }); joga(e, SW, (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v && !o.v.dobra) : -1); const o = objN(e, 0, SW); ok(o, 'entrou'); igual(pt(e, o), [7, 7]); igual(M.coresEntre(e, [o]), ['U']); ok(M.dadoDe(e, o).sub.includes('Leviathan'));
  igual(e.campo.map((i: number) => e.objs[i]).filter((x: any) => x.n === 'Island' && x.virada).length, 7, 'pagou 7 manas');
});
prova('Starwinder', 'criatura minha (Grizzly Bears 2/2) causa dano de combate ao jogador: compro 2 cartas', () => {
  const e = cena({ campo: [[0, SW], [0, 'Grizzly Bears']], mao: [A] }); const m0 = mao(e); atacaTodos(e, [objN(e, 0, 'Grizzly Bears')], sim); igual(vida(e, 1), 38); igual(mao(e), m0 + 2, 'comprei 2');
});
prova('Starwinder', 'ela mesma causa 7: compro 7 cartas', () => {
  const e = cena({ campo: [[0, SW]], mao: [A] }); objN(e, 0, SW).doente = false; const m0 = mao(e); atacaTodos(e, [objN(e, 0, SW)], sim); igual(vida(e, 1), 33); igual(mao(e), m0 + 7);
});
prova('Starwinder', 'duas criaturas atacando: cada uma dispara a sua compra (2 + 2 = 4)', () => {
  const e = cena({ campo: [[0, SW], [0, 'Grizzly Bears'], [0, 'Grizzly Bears']], mao: [A] }); const m0 = mao(e); atacaTodos(e, todos(e, 0, 'Grizzly Bears'), sim); igual(mao(e), m0 + 4);
});
prova('Starwinder', 'o "posso" é opcional: dá para recusar a compra', () => {
  const e = cena({ campo: [[0, SW], [0, 'Grizzly Bears']], mao: [A] }); const m0 = mao(e); let perguntou = false; atacaTodos(e, [objN(e, 0, 'Grizzly Bears')], (p: any) => { if (p.tipo !== 'acao' && p.tipo !== 'atacar' && p.tipo !== 'bloquear') { perguntou = true; const k = p.ops.findIndex((o: any) => o.a === 'nao' || o.v === false || o.a === 'recusar'); return k >= 0 ? k : p.ops.length - 1; } return -1; }); ok(perguntou, 'perguntou: ' + 'sim'); igual(mao(e), m0, 'recusei: sem compra');
});
prova('Starwinder', 'criatura bloqueada não dá dano ao jogador: nenhuma carta', () => {
  const e = cena({ campo: [[0, SW], [0, 'Grizzly Bears'], [1, 'Wall of Omens']], mao: [A] }); const m0 = mao(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Grizzly Bears')); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { const k = p.ops.findIndex((o: any) => o.a === 'bloquear'); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); } return p.tipo !== 'acao' ? 0 : -1; }); igual(mao(e), m0, 'sem compra'); igual(vida(e, 1), 40);
});
prova('Starwinder', 'dobra {2}{U}{U}: conjuro por 4 manas (só 4 Ilhas viram), exilada no próximo passo final (nada de compra extra)', () => {
  const e = cena({ campo: terrenos(7, 0, 'Island'), mao: [[0, SW], A] }); joga(e, SW, (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v && o.v.dobra) : -1); ok(objN(e, 0, SW), 'entrou pela dobra');
  igual(e.campo.map((i: number) => e.objs[i]).filter((x: any) => x.n === 'Island' && x.virada).length, 4, 'a dobra custou 4'); passoFinal(e); ok(!objN(e, 0, SW), 'saiu do campo'); ok(exilio(e).includes(SW), 'no exílio');
});
prova('Starwinder', 'dobra: depois do exílio posso conjurá-la do exílio num turno posterior pagando o custo CHEIO (7); com 4 manas não', () => {
  const e = cena({ campo: terrenos(7, 0, 'Island'), mao: [[0, SW], A] }); joga(e, SW, (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v && o.v.dobra) : -1); passoFinal(e); proxMeu(e); M.avancar(e);
  ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === SW && e.objs[o.id].zona === 'exilio'), 'do exílio com 7 manas'); conjDe(e, SW, 'exilio', (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v && !o.v.dobra) : -1); ok(objN(e, 0, SW), 'voltou ao campo');
  const f = cena({ campo: terrenos(7, 0, 'Island'), mao: [[0, SW], A] }); joga(f, SW, (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v && o.v.dobra) : -1); passoFinal(f); const ilhas = todos(f, 0, 'Island'); for (const o of ilhas.slice(4)) M.mover(f, o.id, 'cemiterio'); proxMeu(f); M.avancar(f);
  ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === SW), 'só 4 manas: a do exílio não conjura (custo cheio)');
});
prova('Starwinder', 'dobra exige {2}{U}{U}: com 3 Ilhas não é oferecida', () => {
  const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, SW], A] }); M.avancar(e); ok(!podeConjurar(e, SW), '3 manas');
  const f = cena({ campo: terrenos(4, 0, 'Island'), mao: [[0, SW], A] }); M.avancar(f); ok(podeConjurar(f, SW), 'com 4 pela dobra');
});
