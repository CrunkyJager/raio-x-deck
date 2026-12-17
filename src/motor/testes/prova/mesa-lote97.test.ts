// src/motor/testes/prova/mesa-lote97.test.ts — T69 lote 97: 25 cartas da lista fixa (as mais jogadas do EDHREC sem prova; de Single Combat a Fierce Empath).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, mais1, ate, atacaCom, fecha } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
/** escolhe os jogadores na ordem dada e depois diz "pronto" (para "qualquer número de jogadores alvo") */
const jogsAlvo = (...js: number[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'alvo') return -1; if (k < js.length) { const i = p.ops.findIndex((o: any) => o.jog === js[k]); k++; if (i >= 0) return i; } return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum' || (o.o === undefined && o.jog === undefined)); }; };
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const A: any = [0, 'Ornithopter'];
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exil = (e: any, j = 0) => naZona(e, j, 'exilio');
const noMao = (e: any, j = 0) => naZona(e, j, 'mao');
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const terr = (n: number, t: string) => Array(n).fill([0, t]);
const virados = (e: any, n: string, j = 0) => e.campo.filter((i: number) => e.objs[i].n === n && e.objs[i].ctrl === j && e.objs[i].virada).length;
const conta = (e: any, n: string, j = 0) => noCampo(e, j).filter((x: string) => x === n).length;
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const subs = (e: any, o: any): string[] => M.dadoDe(e, o).sub;
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const naMaoDe = (e: any, j: number, ...ns: string[]) => { for (const n of ns) e.por(j, n, { zona: 'mao' }); };
const limpa = (e: any) => { e.perg = null!; e.vCamada = (e.vCamada || 0) + 1; };
const podeAtivar = (e: any, n: string, k?: number) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n && (k === undefined || o.k === k)); };
const meu = (e: any, n: string, f = (_p: any) => -1, k = 0) => { e.perg = null!; M.avancar(e); ativa(e, n, k); resolveTudo(e, f); };
const pacotes = (e: any, o: any, j = 0) => M.fontesDeMana(e, j).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const manaDe = (e: any, n: string, j = 0) => pacotes(e, objN(e, j, n), j);
const cores = (ps: any[]) => 'WUBRGC'.split('').filter(c => ps.some((p: any) => p[c] >= 1)).join('');
const ataca = (e: any, n: string, f = (_p: any) => -1) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
const talvez = (v: boolean) => (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => (o.a === 'sim') === v) : -1;
const TB = ['escolherCarta', 'buscar'];
const pegaB = (e: any, ...ns: string[]) => { const resto = [...ns]; return (p: any) => { if (!TB.includes(p.tipo)) return -1; const i = p.ops.findIndex((o: any) => o.id !== undefined && resto.includes(e.objs[o.id]?.n)); if (i >= 0) { resto.splice(resto.indexOf(e.objs[p.ops[i].id].n), 1); return i; } return p.ops.findIndex((o: any) => o.a === 'nenhum' || o.a === 'pronto'); }; };
const listaB = (e: any, l: string[]) => (p: any) => { if (TB.includes(p.tipo)) l.push(...p.ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id]?.n)); return -1; };
const noAlvo = (e: any, l: string[]) => (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : q.jog !== undefined ? 'j' + q.jog : '-')); return -1; };
const entra = (e: any, n: string, j = 0, f = (_p: any) => -1) => { const o = e.por(j, n, { zona: 'mao' }); e.perg = null!; M.mover(e, o.id, 'campo'); M.avancar(e); resolveTudo(e, f); return o; };
const proxTurnoMeu = (e: any, f = (_p: any) => -1) => { const n = e.turno.n; for (let g = 0; g < 8 && !e.fim && !(e.turno.ativo === 0 && e.turno.n > n && e.turno.passo === 'principal1'); g++) { if (e.turno.passo === 'manutencao' && e.turno.ativo === 0 && e.turno.n > n) andaAte(e, 'principal1', f); else andaAte(e, e.turno.passo === 'manutencao' ? 'principal1' : 'manutencao', f); } };
const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt', SA = 'Serra Angel', CT = 'Counterspell';
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', W = 'Wastes';

// ---------- Single Combat ----------
const SC = 'Single Combat';
const naPrincipalDele = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); igual(e.turno.ativo, 1, 'turno do oponente'); };
const naMinhaPrincipal = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', f); andaAte(e, 'principal1', f); igual(e.turno.ativo, 0, 'meu turno'); };
const eleOferece = (e: any, nome: string) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome); };
const sacrificaTodos = (e: any, mine: string, his: string) => ou((p: any) => p.tipo === 'escolherCarta' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === (p.j === 0 ? mine : his)) : -1);
prova('Single Combat', '{3}{W}{W} feitiço: custo e cor; precisa de dois brancos', () => {
  ok(podeConjurar(cena({ campo: [...terr(3, W), ...terr(2, PL)], mao: [[0, SC], A] }), SC), 'cinco com WW');
  ok(!podeConjurar(cena({ campo: [...terr(4, W), [0, PL]], mao: [[0, SC], A] }), SC), 'um branco só não');
  ok(!podeConjurar(cena({ campo: terr(4, PL), mao: [[0, SC], A] }), SC), 'quatro não');
  const e = cena({ campo: [...terr(3, W), ...terr(2, PL)], mao: [[0, SC], A] }); joga(e, SC); ok(cemit(e).includes(SC), 'feitiço vai ao cemitério');
});
reprovada('Single Combat', 'cada jogador escolhe UMA criatura que controla e sacrifica as outras', 'o motor ignora o sacrifício: o efeito usa ctrl "cadaAtual" fora de um repetirCada, e nenhuma criatura é sacrificada nem perguntada', () => {
  const e = cena({ campo: [...terr(3, W), ...terr(2, PL), [0, HG], [0, GB], [1, SA], [1, HG]], mao: [[0, SC], A] }); joga(e, SC);
  igual(noCampo(e, 0).filter((n: string) => n === HG || n === GB).length, 1); igual(noCampo(e, 1).filter((n: string) => n === SA || n === HG).length, 1);
});
const cenaSC = (comSC: boolean) => { const e = cena({ campo: [...terr(3, W), ...terr(2, PL), [0, FO], ...[FO, FO, FO, PL, PL].map(t => [1, t])], mao: [...(comSC ? [[0, SC]] : []), [0, GB], [0, 'Sol Ring'], A] }); naMaoDe(e, 1, SA, 'Garruk, Primal Hunter', 'Sol Ring'); return e; };
prova('Single Combat', 'depois: o oponente não conjura criatura nem planeswalker no turno dele (Serra Angel e Garruk não são oferecidos); sem a mágica seriam; Sol Ring continua', () => {
  const c = cenaSC(false); naPrincipalDele(c); M.avancar(c); ok(eleOferece(c, SA) && eleOferece(c, 'Garruk, Primal Hunter'), 'controle: sem Single Combat ele pode');
  const e = cenaSC(true); joga(e, SC); naPrincipalDele(e); M.avancar(e); ok(!eleOferece(e, SA), 'Serra Angel não'); ok(!eleOferece(e, 'Garruk, Primal Hunter'), 'Garruk não'); ok(eleOferece(e, 'Sol Ring'), 'artefato não-criatura sim');
});
prova('Single Combat', 'também vale para MIM: não conjuro criatura (Urso, Ornithopter) depois dela; artefato não-criatura (Sol Ring) eu conjuro', () => {
  const e = cenaSC(true); joga(e, SC); ok(podeConjurar(cenaSC(false), GB), 'controle: sem a trava o Urso é conjurável'); ok(!podeConjurar(e, GB), 'Urso não'); ok(!podeConjurar(e, 'Ornithopter'), 'Ornithopter (criatura artefato) não'); ok(podeConjurar(e, 'Sol Ring'), 'Sol Ring sim');
});
prova('Single Combat', 'a trava vai até o fim do meu PRÓXIMO turno: vale no turno dele e no meu seguinte, e acaba depois (no segundo turno do oponente ele conjura de novo)', () => {
  const e = cenaSC(true); joga(e, SC);
  naPrincipalDele(e); M.avancar(e); ok(!eleOferece(e, SA), 'primeiro turno dele: travado');
  naMinhaPrincipal(e); ok(!podeConjurar(e, GB), 'meu turno seguinte: o Urso ainda não');
  naPrincipalDele(e); M.avancar(e); ok(eleOferece(e, SA), 'depois do meu turno a trava acabou');
  naMinhaPrincipal(e); ok(podeConjurar(e, GB), 'e eu também volto a conjurar');
});

// ---------- Singularity Rupture ----------
const SR = 'Singularity Rupture';
const triste = (campo: any[] = [], extra: any = {}) => cena({ campo: [...terr(3, W), [0, IS], ...terr(2, SW), ...campo], mao: [[0, SR], A], ...extra });
prova('Singularity Rupture', '{3}{U}{B}{B} feitiço: custo e cores (precisa de U e BB)', () => {
  ok(podeConjurar(triste(), SR), 'seis com U e BB'); ok(!podeConjurar(cena({ campo: [...terr(3, W), [0, IS], [0, SW], [0, W]], mao: [[0, SR], A] }), SR), 'um preto só não');
  ok(!podeConjurar(cena({ campo: [...terr(4, W), ...terr(2, SW)], mao: [[0, SR], A] }), SR), 'sem azul não'); ok(!podeConjurar(cena({ campo: [...terr(2, W), [0, IS], ...terr(2, SW)], mao: [[0, SR], A] }), SR), 'cinco não');
});
prova('Singularity Rupture', 'destrói TODAS as criaturas (minhas e do oponente); terrenos e artefatos não-criatura ficam', () => {
  const e = triste([[0, HG], [0, GB], [1, SA], [1, HG], [1, 'Sol Ring'], [1, FO]]); joga(e, SR, jogsAlvo());
  ok(!noCampo(e).some((n: string) => [HG, GB, SA].includes(n)), 'nenhuma criatura'); ok(noCampo(e, 1).includes('Sol Ring') && noCampo(e, 1).includes(FO), 'o que não é criatura fica'); ok(cemit(e).includes(HG) && cemit(e, 1).includes(SA), 'foram ao cemitério dos donos');
});
reprovada('Singularity Rupture', 'mói metade do grimório de cada jogador ALVO: os dois alvos com 30 → 15 cada', 'o 2º jogador mói metade do grimório do PRIMEIRO alvo já moído (conta alvo 0): com dois alvos o oponente perde 7 em vez de 15', () => {
  const e = triste([[0, HG]]); joga(e, SR, jogsAlvo(0, 1)); igual(grim(e, 0), 15, 'eu: 30 → 15'); igual(grim(e, 1), 15, 'ele: 30 → 15'); igual(cemit(e, 1).length, 15, '15 cartas no cemitério dele');
});
prova('Singularity Rupture', 'só os alvos moem: escolhendo só o oponente eu não perco carta; escolhendo só eu, ele não perde', () => {
  const e = triste(); joga(e, SR, jogsAlvo(1)); igual(grim(e, 0), 30, 'meu grimório intacto'); igual(grim(e, 1), 15);
  const f = triste(); joga(f, SR, jogsAlvo(0)); igual(grim(f, 0), 15); igual(grim(f, 1), 30);
});
prova('Singularity Rupture', '"qualquer número de jogadores alvo": zero alvos é permitido (só destrói criaturas, ninguém mói)', () => {
  const e = triste([[1, SA]]); joga(e, SR, jogsAlvo()); ok(!noCampo(e, 1).includes(SA), 'criatura destruída'); igual(grim(e, 0), 30); igual(grim(e, 1), 30);
});
prova('Singularity Rupture', 'metade é arredondada para BAIXO: grimório com 7 → mói 3 (sobram 4); com 1 → mói 0', () => {
  const e = triste([], { grimorio: 7 }); joga(e, SR, jogsAlvo(1)); igual(grim(e, 1), 4); igual(grim(e, 0), 7);
  const f = triste([], { grimorio: 1 }); joga(f, SR, jogsAlvo(1)); igual(grim(f, 1), 1, 'metade de 1 arredondada para baixo é 0');
});
reprovada('Singularity Rupture', 'a metade é de CADA grimório: tamanhos diferentes dão metades diferentes (eu 30 → 15, ele 40 → 20)', 'a mesma conta do alvo 0: o oponente com 40 perde 7 (metade do meu grimório já moído) e não 20', () => {
  const e = triste(); for (let i = 0; i < 10; i++) noGrim(e, W, 1); joga(e, SR, jogsAlvo(0, 1)); igual(grim(e, 0), 15, 'eu 30 → 15'); igual(grim(e, 1), 20, 'ele 40 → 20');
});

// ---------- Sudden Spoiling ----------
const SS = 'Sudden Spoiling';
const spoil = (campo: any[], alvo: number, extra: any = {}) => { const e = cena({ campo: [...terr(3, SW), ...campo], mao: [[0, SS], A], ...extra }); joga(e, SS, alvoJ(alvo)); return e; };
prova('Sudden Spoiling', '{1}{B}{B} instantânea com segundo dividido: custo e cor', () => {
  ok(podeConjurar(cena({ campo: terr(3, SW), mao: [[0, SS], A] }), SS), 'três pretos'); ok(!podeConjurar(cena({ campo: [...terr(2, W), [0, SW]], mao: [[0, SS], A] }), SS), 'um preto só não'); ok(!podeConjurar(cena({ campo: terr(2, SW), mao: [[0, SS], A] }), SS), 'dois não');
  const e = cena({ campo: terr(3, SW), mao: [[0, SS], A] }); const o = e.objs[e.jogs[0].zonas.mao[0]]; ok(M.temTipo(e, o, 'Instant'), 'é instantânea'); ok(kw(e, o, 'segundoDividido'), 'segundo dividido');
});
reprovada('Sudden Spoiling', 'criaturas do jogador alvo perdem todas as habilidades e viram 0/2 de base até o fim do turno (Serra Angel 4/4 voadora → 0/2 sem voar/vigilância)', 'o efeito temporário guarda a estática com ctrl "alvo" literal (não resolve para o jogador mirado): nenhuma criatura muda (Serra Angel segue 4/4 voadora)', () => {
  const e = spoil([[1, SA], [1, HG]], 1); const s = objN(e, 1, SA); igual(pt(e, s), [0, 2]); ok(!kw(e, s, 'voar') && !kw(e, s, 'vigilancia'), 'sem voar nem vigilância'); igual(pt(e, objN(e, 1, HG)), [0, 2]);
});
reprovada('Sudden Spoiling', 'só as do jogador alvo: se miro o oponente as minhas não mudam; se miro a mim as minhas viram 0/2', 'o efeito temporário guarda a estática com ctrl "alvo" literal (não resolve para o jogador mirado): nenhuma criatura muda (Serra Angel segue 4/4 voadora)', () => {
  const e = spoil([[0, SA], [1, HG]], 1); igual(pt(e, objN(e, 0, SA)), [4, 4], 'minha Serra intacta'); ok(kw(e, objN(e, 0, SA), 'voar'));
  const f = spoil([[0, SA], [1, HG]], 0); igual(pt(f, objN(f, 0, SA)), [0, 2], 'mirei a mim'); igual(pt(f, objN(f, 1, HG)), [3, 3], 'a dele intacta');
});
reprovada('Sudden Spoiling', 'marcadores +1/+1 ainda se somam sobre o 0/2 de base (Hill Giant com dois marcadores vira 2/4)', 'o efeito temporário guarda a estática com ctrl "alvo" literal (não resolve para o jogador mirado): nenhuma criatura muda (Serra Angel segue 4/4 voadora)', () => {
  const e = cena({ campo: [...terr(3, SW), [1, HG, { obj: { marc: { '+1/+1': 2 } } }]], mao: [[0, SS], A] }); joga(e, SS, alvoJ(1)); igual(pt(e, objN(e, 1, HG)), [2, 4]);
});
reprovada('Sudden Spoiling', 'dura só até o fim do turno: no turno seguinte a Serra Angel volta a 4/4 voadora', 'o efeito temporário guarda a estática com ctrl "alvo" literal (não resolve para o jogador mirado): nenhuma criatura muda (Serra Angel segue 4/4 voadora)', () => {
  const e = spoil([[1, SA]], 1); igual(pt(e, objN(e, 1, SA)), [0, 2]); andaAte(e, 'principal1'); andaAte(e, 'principal1'); igual(pt(e, objN(e, 1, SA)), [4, 4], 'voltou'); ok(kw(e, objN(e, 1, SA), 'voar'));
});
reprovada('Sudden Spoiling', 'o conjunto de criaturas é fixado na resolução (611.2c): uma criatura que entra DEPOIS não é afetada', 'o efeito temporário guarda a estática com ctrl "alvo" literal (não resolve para o jogador mirado): nenhuma criatura muda (Serra Angel segue 4/4 voadora)', () => {
  const e = spoil([[1, SA]], 1); const novo = entra(e, HG, 1); igual(pt(e, novo), [3, 3], 'Gigante que entrou depois fica 3/3'); igual(pt(e, objN(e, 1, SA)), [0, 2]);
});
prova('Sudden Spoiling', 'segundo dividido: com a mágica na pilha o oponente não pode conjurar nada (nem Lightning Bolt com mana sobrando)', () => {
  const e = cena({ campo: [...terr(3, SW), [1, MT], [1, MT], [1, SA]], mao: [[0, SS], A] }); naMaoDe(e, 1, LB); M.avancar(e); conj(e, SS); if (e.perg.tipo === 'alvo') respE(e, (o: any) => o.a === 'alvo' && o.jog === 1);
  let viu = false; for (let g = 0; e.pilha.length && e.perg && g < 6; g++) { if (e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar')) viu = true; M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar')); }
  ok(!viu, 'ele nunca recebeu opção de conjurar'); igual(vida(e, 0), 40, 'sem Raio em mim');
});

// ---------- Garruk, Primal Hunter ----------
const GK = 'Garruk, Primal Hunter';
const loy = (e: any, n = GK) => (objN(e, 0, n).marc as any).loyalty;
const garruk = (campo: any[] = [], leal = 3, mao: any[] = [A]) => cena({ campo: [[0, GK, { obj: { marc: { loyalty: leal } } }], ...campo], mao });
const hab = (e: any, k: number, f = (_p: any) => -1, n = GK) => meu(e, n, f, k);
prova('Garruk, Primal Hunter', '{2}{G}{G}{G} planeswalker lendário (Garruk), lealdade 3: custo e cor (precisa de GGG)', () => {
  ok(podeConjurar(cena({ campo: [...terr(3, FO), ...terr(2, W)], mao: [[0, GK], A] }), GK), 'cinco com GGG'); ok(!podeConjurar(cena({ campo: [...terr(2, FO), ...terr(3, W)], mao: [[0, GK], A] }), GK), 'dois verdes não'); ok(!podeConjurar(cena({ campo: terr(4, FO), mao: [[0, GK], A] }), GK), 'quatro não');
  const e = cena({ campo: terr(5, FO), mao: [[0, GK], A] }); joga(e, GK); const o = objN(e, 0, GK); ok(M.temTipo(e, o, 'Planeswalker'), 'planeswalker'); ok(M.dadoDe(e, o).super.includes('Legendary'), 'lendária'); ok(subs(e, o).includes('Garruk')); igual(loy(e), 3, 'entra com 3');
});
prova('Garruk, Primal Hunter', '+1: cria uma ficha Beast 3/3 verde; a lealdade sobe de 3 para 4', () => {
  const e = garruk(); hab(e, 0); igual(loy(e), 4); const f = fichas(e); igual(f.length, 1, 'uma ficha'); igual(pt(e, f[0]), [3, 3]); ok(subs(e, f[0]).includes('Beast'), 'Beast'); igual(M.dadoDe(e, f[0]).cores, 'G', 'verde'); ok(M.temTipo(e, f[0], 'Creature'));
});
prova('Garruk, Primal Hunter', '+1 em turnos seguintes: duas Beasts depois de dois usos (lealdade 3 → 4 → 5)', () => {
  const e = garruk(); hab(e, 0); proxTurnoMeu(e); hab(e, 0); igual(fichas(e).length, 2); igual(loy(e), 5);
});
prova('Garruk, Primal Hunter', '−3: compro cartas iguais ao MAIOR poder entre minhas criaturas (Hill Giant 3, Urso 2 → 3 cartas); lealdade 4 → 1; criaturas do oponente não contam', () => {
  const e = garruk([[0, HG], [0, GB], [1, SA]], 4); const m0 = mao(e); hab(e, 1); igual(mao(e), m0 + 3, 'três cartas (não 4 da Serra dele)'); igual(loy(e), 1);
});
prova('Garruk, Primal Hunter', '−3: o poder conta com marcadores (Hill Giant com dois marcadores +1/+1 = 5 → compro 5)', () => {
  const e = garruk([[0, HG, { obj: { marc: { '+1/+1': 2 } } }], [0, GB]], 4); const m0 = mao(e); hab(e, 1); igual(mao(e), m0 + 5);
});
prova('Garruk, Primal Hunter', '−3 sem criaturas minhas: compro zero cartas, mas o custo é pago (lealdade 4 → 1)', () => {
  const e = garruk([[1, SA]], 4); const m0 = mao(e); hab(e, 1); igual(mao(e), m0, 'zero cartas'); igual(loy(e), 1);
});
prova('Garruk, Primal Hunter', '−3 com lealdade 3 deixa Garruk em 0: ele vai ao cemitério, mas a compra acontece', () => {
  const e = garruk([[0, HG]], 3); const m0 = mao(e); hab(e, 1); igual(mao(e), m0 + 3); ok(cemit(e).includes(GK), 'Garruk morreu'); ok(!noCampo(e, 0).includes(GK));
});
prova('Garruk, Primal Hunter', '−3 não é oferecida com lealdade 2; −6 não é oferecida com 5 (e com 6 sim)', () => {
  ok(!podeAtivar(garruk([], 2), GK, 1), '−3 com 2 não'); ok(podeAtivar(garruk([], 3), GK, 1), '−3 com 3 sim'); ok(!podeAtivar(garruk([], 5), GK, 2), '−6 com 5 não'); ok(podeAtivar(garruk([], 6), GK, 2), '−6 com 6 sim');
});
prova('Garruk, Primal Hunter', '−6: uma ficha Wurm 6/6 verde para cada terreno que EU controlo (4 terrenos meus + 2 dele → 4 Wurms); Garruk vai a 0 e morre', () => {
  const e = garruk([...terr(4, FO), [1, FO], [1, FO], [0, HG]], 6); hab(e, 2); const f = fichas(e); igual(f.length, 4, 'um por terreno meu'); for (const w of f) { igual(pt(e, w), [6, 6]); ok(subs(e, w).includes('Wurm'), 'Wurm'); igual(M.dadoDe(e, w).cores, 'G'); }
  ok(cemit(e).includes(GK), 'Garruk no cemitério'); igual(fichas(e, 1).length, 0, 'nada para o oponente');
});
prova('Garruk, Primal Hunter', '−6 com lealdade 8: sobra 2 e Garruk fica; sem terrenos criaria zero Wurms', () => {
  const e = garruk([...terr(2, FO)], 8); hab(e, 2); igual(fichas(e).length, 2); igual(loy(e), 2); ok(noCampo(e, 0).includes(GK));
  const f = garruk([], 6); hab(f, 2); igual(fichas(f).length, 0, 'sem terrenos nenhum Wurm');
});
prova('Garruk, Primal Hunter', 'só uma habilidade de lealdade por turno: depois do +1 nenhuma outra é oferecida', () => {
  const e = garruk([], 7); hab(e, 0); ok(!podeAtivar(e, GK), 'nenhuma mais neste turno'); proxTurnoMeu(e); ok(podeAtivar(e, GK), 'no turno seguinte volta');
});
prova('Garruk, Primal Hunter', 'só no meu turno e só na principal com a pilha vazia (planeswalker comum): no turno do oponente não é oferecida', () => {
  const e = garruk([], 4); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); e.perg = null!; M.avancar(e); ok(!(e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === GK)), 'sem ativar no turno dele');
});

// ---------- Rhonas's Monument ----------
const RM = "Rhonas's Monument";
const monu = (campo: any[] = [], mao: any[] = [A]) => cena({ campo: [[0, RM], ...campo], mao });
prova("Rhonas's Monument", '{3} artefato lendário: custo 3 incolor (qualquer terreno paga), não é criatura', () => {
  ok(podeConjurar(cena({ campo: terr(3, W), mao: [[0, RM], A] }), RM), 'três'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, RM], A] }), RM), 'dois não');
  const e = cena({ campo: terr(3, W), mao: [[0, RM], A] }); joga(e, RM); const o = objN(e, 0, RM); ok(M.temTipo(e, o, 'Artifact') && !M.temTipo(e, o, 'Creature'), 'artefato'); ok(M.dadoDe(e, o).super.includes('Legendary'), 'lendário');
});
prova("Rhonas's Monument", 'criaturas VERDES custam {1} a menos: Grizzly Bears {1}{G} sai só com uma Floresta; sem o Monumento não', () => {
  ok(podeConjurar(monu([[0, FO]], [[0, GB], A]), GB), 'com Monumento: uma Floresta'); ok(!podeConjurar(cena({ campo: [[0, FO]], mao: [[0, GB], A] }), GB), 'sem: precisa de dois');
  const e = monu([[0, FO], [0, W]], [[0, GB], A]); joga(e, GB); ok(noCampo(e, 0).includes(GB)); igual(virados(e, FO) + virados(e, W), 1, 'paguei só {G}');
});
prova("Rhonas's Monument", 'a redução é só de genérico e só de criatura verde: Hill Giant (vermelha) continua {3}{R}; Elvish Mystic {G} continua {G} (pago com Floresta, sobra o resto); feitiço verde não-criatura não muda', () => {
  ok(!podeConjurar(monu([[0, MT], ...terr(2, W)], [[0, HG], A]), HG), 'Gigante com 3 terrenos não'); ok(podeConjurar(monu([[0, MT], ...terr(3, W)], [[0, HG], A]), HG), 'Gigante com 4 sim');
  ok(!podeConjurar(monu([[0, W]], [[0, 'Elvish Mystic'], A]), 'Elvish Mystic'), 'o {G} não some'); ok(podeConjurar(monu([[0, FO]], [[0, 'Elvish Mystic'], A]), 'Elvish Mystic'));
  ok(!podeConjurar(monu([[0, FO]], [[0, 'Rampant Growth'], A]), 'Rampant Growth'), 'Rampant Growth {1}{G} (feitiço) não é reduzida');
});
prova("Rhonas's Monument", 'ao conjurar criatura: outra criatura MINHA ganha +2/+2 e atropelar até o fim do turno (Hill Giant 3/3 → 5/5 com atropelar) e depois volta', () => {
  const e = monu([[0, FO], [0, HG]], [[0, GB], A]); joga(e, GB, alvoN(e, HG)); const h = objN(e, 0, HG); igual(pt(e, h), [5, 5]); ok(kw(e, h, 'atropelar'), 'atropelar');
  andaAte(e, 'manutencao'); igual(pt(e, h), [3, 3], 'voltou no fim do turno'); ok(!kw(e, h, 'atropelar'));
});
prova("Rhonas's Monument", 'dispara com QUALQUER criatura que eu conjuro (Hill Giant vermelha também), mas não com mágica que não é criatura (Lightning Bolt)', () => {
  const e = monu([...terr(4, MT), [0, GB]], [[0, HG], A]); joga(e, HG, alvoN(e, GB)); igual(pt(e, objN(e, 0, GB)), [4, 4], 'Urso 2/2 → 4/4 pela Hill Giant');
  const f = monu([[0, MT], [0, GB]], [[0, LB], A]); joga(f, LB, ou(alvoJ(1))); igual(pt(f, objN(f, 0, GB)), [2, 2], 'Raio não dispara');
});
prova("Rhonas's Monument", 'o alvo é só criatura que EU controlo: a lista traz a minha e não a do oponente; sem criatura minha o gatilho não faz nada (a mágica resolve)', () => {
  const l: string[] = []; const e = monu([[0, FO], [0, HG], [0, SA], [1, HG], [1, 'Hill Giant']], [[0, GB], A]); joga(e, GB, ou(noAlvo(e, l), alvoN(e, HG, 0))); igual(l.sort(), [HG, SA], 'só as minhas (duas): ' + l);
  const f = monu([[0, FO], [1, SA]], [[0, GB], A]); joga(f, GB); ok(noCampo(f, 0).includes(GB), 'Urso entrou'); igual(pt(f, objN(f, 1, SA)), [4, 4], 'a do oponente não mudou');
});
prova("Rhonas's Monument", 'o gatilho acontece na CONJURAÇÃO (antes de resolver): cada criatura conjurada dá +2/+2 de novo (duas conjurações = +4/+4 acumulados no mesmo turno)', () => {
  const e = monu([[0, FO], [0, FO], [0, HG]], [[0, GB], [0, GB], A]); joga(e, GB, alvoN(e, HG)); joga(e, GB, alvoN(e, HG)); igual(pt(e, objN(e, 0, HG)), [7, 7], '3/3 + 2×(+2/+2)');
});

// ---------- Mana Tithe ----------
const MTH = 'Mana Tithe';
/** o oponente conjura `nome` na principal dele com `n` terrenos; eu respondo com Mana Tithe e ele paga ou não (pagar = true/false) */
const tithe = (n: number, nome: string, pagar: boolean, terra = W) => {
  const e = cena({ campo: [...terr(3, W), [0, PL]], mao: [[0, MTH], A] }); for (let i = 0; i < n; i++) e.por(1, terra); e.por(1, nome, { zona: 'mao' });
  andaAte(e, 'manutencao'); andaAte(e, 'principal1'); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === MTH);
  for (let g = 0; e.pilha.length && e.perg && g < 8; g++) { const k = e.perg.tipo === 'aMenosQuePagar' ? e.perg.ops.findIndex((o: any) => o.a === (pagar ? 'pagar' : 'naoPagar')) : e.perg.ops.findIndex((o: any) => o.a === 'alvo' || o.a === 'passar'); M.responder(e, Math.max(0, k)); }
  return e;
};
prova('Mana Tithe', '{W} instantânea: custo e cor (um Plains paga; Wastes não); pode ser conjurada com uma mágica na pilha', () => {
  ok(podeConjurar(cena({ campo: [[0, PL]], mao: [[0, MTH], A] }), MTH) === false, 'sem mágica na pilha não há alvo');
  const e = cena({ campo: [...terr(3, W), [0, PL]], mao: [[0, GB], [0, MTH], A] }); e.por(0, FO); M.avancar(e); conj(e, GB); ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === MTH), 'ofereço Mana Tithe com o Urso na pilha');
  const f = cena({ campo: terr(4, W), mao: [[0, GB], [0, MTH], A] }); f.por(0, FO); M.avancar(f); conj(f, GB); ok(!f.perg.ops.some((o: any) => o.a === 'conjurar' && f.objs[o.id].n === MTH), 'sem branco não');
});
prova('Mana Tithe', 'o controlador da mágica alvo sem mana sobrando não consegue pagar {1}: ela é anulada e vai ao cemitério dele (Sol Ring do oponente)', () => {
  const e = tithe(1, 'Sol Ring', false); ok(!noCampo(e, 1).includes('Sol Ring'), 'Sol Ring não entrou'); ok(cemit(e, 1).includes('Sol Ring'), 'está no cemitério dele'); ok(cemit(e).includes(MTH), 'Mana Tithe no meu cemitério');
});
prova('Mana Tithe', 'com mana sobrando o controlador PAGA {1} e a mágica resolve (e ele gasta o terreno); se ele escolhe não pagar, é anulada', () => {
  const e = tithe(2, 'Sol Ring', true); ok(noCampo(e, 1).includes('Sol Ring'), 'resolveu'); igual(virados(e, W, 1), 2, 'os dois terrenos dele viraram (um pelo Sol Ring, um por Mana Tithe)');
  const f = tithe(2, 'Sol Ring', false); ok(!noCampo(f, 1).includes('Sol Ring') && cemit(f, 1).includes('Sol Ring'), 'recusou: anulada'); igual(virados(f, W, 1), 1, 'só gastou o do Sol Ring');
});
prova('Mana Tithe', 'o pagamento é do CONTROLADOR da mágica, não do alvo de Mana Tithe: uma mágica minha com mana sobrando também escolhe pagar ou não', () => {
  for (const pagar of [true, false]) {
    const e = cena({ campo: [...terr(3, W), [0, PL], [0, FO]], mao: [[0, MTH], [0, GB], A] }); M.avancar(e); conj(e, GB);
    respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === MTH); for (let g = 0; e.pilha.length && e.perg && g < 8; g++) { const k = e.perg.tipo === 'aMenosQuePagar' ? e.perg.ops.findIndex((o: any) => o.a === (pagar ? 'pagar' : 'naoPagar')) : e.perg.ops.findIndex((o: any) => o.a === 'alvo' || o.a === 'passar'); M.responder(e, Math.max(0, k)); }
    igual(noCampo(e, 0).includes(GB), pagar, pagar ? 'paguei {1}: Urso entrou' : 'recusei: Urso anulado'); igual(cemit(e).includes(GB), !pagar);
  }
});
prova('Mana Tithe', 'qualquer mágica serve de alvo, não só criatura: feitiço do oponente (Rampant Growth) sem mana de sobra também é anulado; e só custa um (não o custo total)', () => {
  const e = tithe(2, 'Rampant Growth', false, FO); ok(cemit(e, 1).includes('Rampant Growth')); ok(!e.jogs[1].zonas.mao.some((i: number) => e.objs[i].n === 'Rampant Growth'), 'não voltou à mão');
});
prova('Mana Tithe', 'anulada pelo Mana Tithe uma criatura não entra no campo nem dispara "entra" (Fierce Empath do oponente não busca)', () => {
  const e = tithe(3, 'Fierce Empath', false, FO); ok(!noCampo(e, 1).includes('Fierce Empath')); ok(cemit(e, 1).includes('Fierce Empath')); const g = tithe(4, 'Rampant Growth', true, FO); ok(cemit(g, 1).includes('Rampant Growth') && conta(g, FO, 1) >= 4, 'controle: pagando, o feitiço resolve (busca terreno básico)');
});

// ---------- Will of the Mardu ----------
const WM = 'Will of the Mardu';
const modosSeq = (...ms: number[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'modo') return -1; if (k < ms.length) { const i = p.ops.findIndex((o: any) => o.m === ms[k]); k++; return i; } return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum'); }; };
const guerreiros = (e: any, j = 0) => fichas(e, j).filter((o: any) => subs(e, o).includes('Warrior'));
const vontade = (campo: any[], modos: number[], f: (e: any) => (p: any) => number = () => () => -1, cmd = false) => { const e = cena({ campo: [...terr(2, W), [0, PL], ...campo], mao: [[0, WM], A] }); if (cmd) e.por(0, 'Elvish Mystic', { obj: { cmd: true } }); joga(e, WM, ou(modosSeq(...modos), f(e))); return e; };
prova('Will of the Mardu', '{2}{W} instantânea: custo e cor', () => {
  ok(podeConjurar(cena({ campo: [...terr(2, W), [0, PL]], mao: [[0, WM], A] }), WM), 'três com W'); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, WM], A] }), WM), 'sem branco não'); ok(!podeConjurar(cena({ campo: [...terr(1, W), [0, PL]], mao: [[0, WM], A] }), WM), 'dois não');
});
prova('Will of the Mardu', 'modo 1: crio fichas Warrior 1/1 vermelhas em número igual às criaturas que o jogador ALVO controla (oponente com 2 → 2 Warriors para MIM)', () => {
  const e = vontade([[1, SA], [1, HG], [0, GB]], [0], () => alvoJ(1)); const g = guerreiros(e, 0); igual(g.length, 2, 'duas fichas minhas'); for (const o of g) { igual(pt(e, o), [1, 1]); igual(M.dadoDe(e, o).cores, 'R', 'vermelhas'); ok(M.temTipo(e, o, 'Creature')); } igual(guerreiros(e, 1).length, 0, 'nenhuma para ele');
});
prova('Will of the Mardu', 'modo 1 mirando a mim mesmo: conta as MINHAS criaturas (3 → 3 Warriors); sem criaturas no alvo cria zero', () => {
  const e = vontade([[0, GB], [0, HG], [0, SA]], [0], () => alvoJ(0)); igual(guerreiros(e).length, 3);
  const f = vontade([[0, GB]], [0], () => alvoJ(1)); igual(guerreiros(f).length, 0, 'oponente sem criaturas');
});
prova('Will of the Mardu', 'modo 2: causa dano a uma criatura alvo igual ao número de criaturas que EU controlo (3 minhas → 3 de dano mata o Hill Giant dele; Serra Angel 4/4 sobrevive com 3)', () => {
  const e = vontade([[0, GB], [0, 'Wall of Omens'], [0, 'Elvish Mystic'], [1, HG]], [1], e => alvoN(e, HG, 1)); ok(cemit(e, 1).includes(HG), 'Gigante morreu');
  const f = vontade([[0, GB], [0, 'Wall of Omens'], [0, 'Elvish Mystic'], [1, SA]], [1], e => alvoN(e, SA, 1)); ok(noCampo(f, 1).includes(SA), 'Serra sobrevive'); igual(objN(f, 1, SA).dano, 3, 'com 3 de dano');
});
prova('Will of the Mardu', 'modo 2: pode mirar também a MINHA criatura (qualquer criatura); o dano usa a contagem das minhas criaturas na resolução', () => {
  const e = vontade([[0, GB], [0, HG]], [1], e => alvoN(e, GB, 0)); ok(cemit(e).includes(GB), 'Urso 2/2 com 2 de dano morre'); ok(noCampo(e, 0).includes(HG));
});
prova('Will of the Mardu', 'sem comandante só UM modo: depois de escolher o primeiro não é oferecido o segundo (só "pronto")', () => {
  const e = cena({ campo: [...terr(2, W), [0, PL], [0, GB], [1, HG]], mao: [[0, WM], A] }); M.avancar(e); conj(e, WM); const ops: string[] = [];
  resolveTudo(e, (p: any) => { if (p.tipo === 'modo') ops.push(JSON.stringify(p.ops)); return p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === 0) : alvoJ(1)(p); }); igual(ops.length, 1, 'uma só pergunta de modo'); ok(guerreiros(e).length === 1, 'só o modo 1 (criaturas: 1 do oponente)');
});
prova('Will of the Mardu', 'com um comandante meu em campo posso escolher OS DOIS: tokens primeiro (modo 1), depois o dano conta as fichas novas (comandante + 2 fichas = 3 de dano)', () => {
  const e = vontade([[1, SA], [1, HG]], [0, 1], e => ou(alvoJ(1), alvoN(e, HG, 1)), true); igual(guerreiros(e).length, 2, 'dois Warriors (ele tem 2 criaturas)'); ok(cemit(e, 1).includes(HG), 'dano 3 (comandante + 2 fichas) mata o Gigante'); ok(noCampo(e, 1).includes(SA));
});
prova('Will of the Mardu', 'sem comandante em campo, dois modos NÃO são permitidos: com a criatura comum no campo a pergunta de modo não oferece o segundo depois do primeiro; com comandante oferece', () => {
  const sem = cena({ campo: [...terr(2, W), [0, PL], [0, GB]], mao: [[0, WM], A] }); M.avancar(sem); conj(sem, WM); respE(sem, (o: any) => o.a === 'modo' && o.m === 0); ok(!(sem.perg && sem.perg.ops.some((o: any) => o.a === 'modo')), 'sem segundo modo');
  const com = cena({ campo: [...terr(2, W), [0, PL]], mao: [[0, WM], A] }); com.por(0, 'Elvish Mystic', { obj: { cmd: true } }); M.avancar(com); conj(com, WM); respE(com, (o: any) => o.a === 'modo' && o.m === 0); ok(com.perg.ops.some((o: any) => o.a === 'modo' && o.m === 1), 'com comandante oferece o segundo');
});

// ---------- Teferi, Master of Time ----------
const TF = 'Teferi, Master of Time';
const teferi = (campo: any[] = [], leal = 3, mao: any[] = [A]) => cena({ campo: [[0, TF, { obj: { marc: { loyalty: leal } } }], ...campo], mao });
const faseada = (e: any, n: string, j = 1) => Object.values(e.objs).some((x: any) => x.n === n && x.dono === j && x.zona === 'faseado');
prova('Teferi, Master of Time', '{2}{U}{U} planeswalker lendário (Teferi), lealdade 3: custo e cor (precisa de UU)', () => {
  ok(podeConjurar(cena({ campo: [...terr(2, IS), ...terr(2, W)], mao: [[0, TF], A] }), TF), 'quatro com UU'); ok(!podeConjurar(cena({ campo: [[0, IS], ...terr(3, W)], mao: [[0, TF], A] }), TF), 'um azul não'); ok(!podeConjurar(cena({ campo: terr(3, IS), mao: [[0, TF], A] }), TF), 'três não');
  const e = cena({ campo: terr(4, IS), mao: [[0, TF], A] }); joga(e, TF); const o = objN(e, 0, TF); ok(M.temTipo(e, o, 'Planeswalker')); ok(M.dadoDe(e, o).super.includes('Legendary')); ok(subs(e, o).includes('Teferi')); igual(loy(e, TF), 3);
});
prova('Teferi, Master of Time', '+1: compro uma carta e depois descarto uma (mão com o mesmo tamanho; a descartada vai ao cemitério); lealdade 3 → 4', () => {
  const e = teferi([], 3, [A, [0, GB]]); const m0 = mao(e), g0 = grim(e); hab(e, 0, undefined, TF); igual(loy(e, TF), 4); igual(mao(e), m0, 'mesmo tamanho'); igual(grim(e), g0 - 1, 'comprei uma'); igual(cemit(e).length, 1, 'descartei uma');
});
prova('Teferi, Master of Time', '+1 compra ANTES de descartar: com a mão vazia compro a carta e descarto ela mesma (cemitério +1, mão 0)', () => {
  const e = teferi([], 3, []); hab(e, 0, undefined, TF); igual(mao(e), 0); igual(cemit(e).length, 1); igual(grim(e), 29);
});
prova('Teferi, Master of Time', '−3: a criatura alvo que EU NÃO controlo sai de fase (zona faseado, fora do campo); minhas criaturas não são alvo; lealdade 4 → 1', () => {
  const l: string[] = []; const e = teferi([[0, GB], [1, HG], [1, SA]], 4); hab(e, 1, ou(noAlvo(e, l), alvoN(e, HG, 1)), TF); ok(faseada(e, HG), 'Gigante faseado'); ok(!noCampo(e, 1).includes(HG), 'fora do campo'); ok(noCampo(e, 1).includes(SA), 'a Serra fica');
  igual(l.sort(), [HG, SA], 'só as do oponente: ' + l); igual(loy(e, TF), 1); ok(noCampo(e, 0).includes(GB), 'minha criatura intacta');
});
prova('Teferi, Master of Time', '−3: a criatura fasada volta no desvirar do controlador dela (no próximo turno dele) e não pode atacar/bloquear enquanto está fora', () => {
  const e = teferi([[1, HG], [1, SA]], 4); hab(e, 1, alvoN(e, HG, 1), TF); ok(faseada(e, HG)); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); ok(!faseada(e, HG) && noCampo(e, 1).includes(HG), 'voltou no turno dele');
});
prova('Teferi, Master of Time', '−3 não é oferecida com lealdade 2 nem sem criatura do oponente; −10 só com 10 ou mais', () => {
  ok(!podeAtivar(teferi([[1, HG]], 2), TF, 1), 'lealdade 2'); ok(podeAtivar(teferi([[1, HG]], 3), TF, 1), 'lealdade 3 com alvo'); ok(!podeAtivar(teferi([[0, GB]], 5), TF, 1), 'só criatura minha: sem alvo, não oferece');
  ok(!podeAtivar(teferi([], 9), TF, 2), '−10 com 9 não'); ok(podeAtivar(teferi([], 10), TF, 2), '−10 com 10 sim');
});
prova('Teferi, Master of Time', '−10: dois turnos extras meus depois deste (eu, eu, e só depois o oponente); Teferi vai a 0 e morre', () => {
  const e = teferi([[1, HG]], 10); hab(e, 2, undefined, TF); ok(cemit(e).includes(TF), 'Teferi morreu');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'extra 1'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'extra 2'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'agora o oponente');
});
prova('Teferi, Master of Time', 'só uma habilidade de lealdade por turno MEU; no turno seguinte volta a ser oferecida', () => {
  const e = teferi([], 5); hab(e, 0, undefined, TF); ok(!podeAtivar(e, TF), 'nenhuma mais neste turno'); proxTurnoMeu(e); ok(podeAtivar(e, TF), 'de novo no turno seguinte');
});
reprovada('Teferi, Master of Time', 'ativar as habilidades de lealdade de Teferi no turno de qualquer jogador, a qualquer hora em que eu poderia conjurar uma instantânea (com uma mágica na pilha)', 'a estática nunca vale: com uma mágica na pilha (no meu turno ou no do oponente, depois de Sol Ring dele) o motor só oferece conjurar/mana e nenhum "ativar" de Teferi', () => {
  const e = cena({ campo: [[0, TF, { obj: { marc: { loyalty: 3 } } }], [1, HG], ...terr(4, W)], mao: [[0, GB], A] }); e.por(1, 'Sol Ring', { zona: 'mao' }); e.por(0, FO);
  andaAte(e, 'manutencao'); andaAte(e, 'principal1'); M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Sol Ring');
  ok(e.perg.j === 0 && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === TF), 'Teferi oferecido no turno do oponente');
});

// ---------- Coldsteel Heart ----------
const CH = 'Coldsteel Heart';
const escolheCor = (c: string) => (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.a === 'cor' && o.v === c) : -1;
const coracao = (c: string, campo: any[] = [], extra: any[] = []) => { const e = cena({ campo: [...terr(2, W), ...campo], mao: [[0, CH], A, ...extra] }); joga(e, CH, escolheCor(c)); return e; };
prova('Coldsteel Heart', '{2} artefato nevado: custo dois genéricos (qualquer terreno), supertipo Snow', () => {
  ok(podeConjurar(cena({ campo: terr(2, W), mao: [[0, CH], A] }), CH), 'dois terrenos'); ok(!podeConjurar(cena({ campo: terr(1, W), mao: [[0, CH], A] }), CH), 'um não');
  const e = coracao('R'); const o = objN(e, 0, CH); ok(M.temTipo(e, o, 'Artifact') && !M.temTipo(e, o, 'Creature')); ok(M.dadoDe(e, o).super.includes('Snow'), 'nevado');
});
prova('Coldsteel Heart', 'entra virado: não dá mana no turno em que entra (nem para pagar outra mágica)', () => {
  const e = coracao('G', [], [[0, GB]]); ok(objN(e, 0, CH).virada, 'entrou virado'); ok(!podeConjurar(e, GB), 'o Urso {1}{G} não sai: o Coração está virado'); igual(manaDe(e, CH).length, 0, 'sem mana');
});
prova('Coldsteel Heart', 'ao entrar escolho uma cor entre as cinco (W, U, B, R, G — sem incolor)', () => {
  const e = cena({ campo: terr(2, W), mao: [[0, CH], A] }); M.avancar(e); conj(e, CH); ok(e.perg && e.perg.tipo === 'escolha', 'perguntou a cor'); igual(e.perg.ops.map((o: any) => o.v).sort(), ['B', 'G', 'R', 'U', 'W']);
});
prova('Coldsteel Heart', '{T}: adiciona UM mana da cor escolhida (vermelho): depois de desvirar só dá {R}, uma unidade', () => {
  const e = coracao('R'); proxTurnoMeu(e); ok(!objN(e, 0, CH).virada, 'desvirou'); const ps = manaDe(e, CH); ok(ps.length > 0, 'produz'); igual(cores(ps), 'R', 'só vermelho'); ok(ps.every((p: any) => Object.values(p).reduce((a: number, b: any) => a + (b as number), 0) === 1), 'uma unidade');
});
prova('Coldsteel Heart', 'a cor é a que escolhi: com G o Urso ({1}{G}) é conjurável com o Coração e um Wastes; com R não (a cor não casa)', () => {
  const g = coracao('G', [], [[0, GB]]); proxTurnoMeu(g); ok(podeConjurar(g, GB), 'verde: sim'); const r = coracao('R', [], [[0, GB]]); proxTurnoMeu(r); ok(!podeConjurar(r, GB), 'vermelho: o Urso precisa de G, não sai');
});
prova('Coldsteel Heart', 'cada cor escolhida dá só aquela cor: W, U, B, R, G rendem exatamente a sua', () => {
  for (const c of ['W', 'U', 'B', 'R', 'G']) { const e = coracao(c); proxTurnoMeu(e); igual(cores(manaDe(e, CH)), c, 'cor ' + c); }
});
prova('Coldsteel Heart', 'pagar uma mágica com o Coração o vira (Hill Giant vermelha com Coração R + 3 Wastes)', () => {
  const e = coracao('R', [...terr(1, W)], [[0, HG]]); proxTurnoMeu(e); ok(podeConjurar(e, HG), 'sim'); joga(e, HG); ok(noCampo(e, 0).includes(HG)); ok(objN(e, 0, CH).virada, 'Coração virado ao pagar');
});

// ---------- Balmor, Battlemage Captain ----------
const BM = 'Balmor, Battlemage Captain';
const balmor = (campo: any[] = [], mao: any[] = [A]) => cena({ campo: [[0, BM], ...campo], mao });
prova('Balmor, Battlemage Captain', '{U}{R} criatura lendária Bird Wizard 1/3 com voar: custo, cores e tipo', () => {
  ok(podeConjurar(cena({ campo: [[0, IS], [0, MT]], mao: [[0, BM], A] }), BM), 'U e R'); ok(!podeConjurar(cena({ campo: [[0, IS], [0, W]], mao: [[0, BM], A] }), BM), 'sem vermelho não'); ok(!podeConjurar(cena({ campo: [[0, MT], [0, W]], mao: [[0, BM], A] }), BM), 'sem azul não');
  const e = cena({ campo: [[0, IS], [0, MT]], mao: [[0, BM], A] }); joga(e, BM); const o = objN(e, 0, BM); igual(pt(e, o), [1, 3]); ok(kw(e, o, 'voar'), 'voar'); ok(subs(e, o).includes('Bird') && subs(e, o).includes('Wizard')); ok(M.dadoDe(e, o).super.includes('Legendary'));
});
prova('Balmor, Battlemage Captain', 'ao conjurar instantânea: minhas criaturas (ele e o Urso) ganham +1/+0 e atropelar até o fim do turno; a do oponente não', () => {
  const e = balmor([[0, MT], [0, GB], [1, HG]], [[0, LB], A]); joga(e, LB, alvoJ(1)); igual(pt(e, objN(e, 0, BM)), [2, 3]); ok(kw(e, objN(e, 0, BM), 'atropelar')); igual(pt(e, objN(e, 0, GB)), [3, 2]); ok(kw(e, objN(e, 0, GB), 'atropelar')); igual(pt(e, objN(e, 1, HG)), [3, 3], 'a dele igual'); ok(!kw(e, objN(e, 1, HG), 'atropelar'));
});
prova('Balmor, Battlemage Captain', 'também com feitiço (Rampant Growth), mas NÃO com mágica de criatura nem de artefato', () => {
  const e = balmor([[0, FO], [0, W], [0, GB]], [[0, 'Rampant Growth'], A]); joga(e, 'Rampant Growth'); igual(pt(e, objN(e, 0, BM)), [2, 3], 'feitiço dispara');
  const f = balmor([[0, FO], [0, W]], [[0, GB], A]); joga(f, GB); igual(pt(f, objN(f, 0, BM)), [1, 3], 'criatura não dispara'); const g = balmor([], [[0, 'Sol Ring'], A]); g.por(0, W); joga(g, 'Sol Ring'); igual(pt(g, objN(g, 0, BM)), [1, 3], 'artefato não');
});
prova('Balmor, Battlemage Captain', 'acumula: duas mágicas no mesmo turno dão +2/+0 (Balmor 3/3); no fim do turno tudo volta', () => {
  const e = balmor([[0, MT], [0, MT]], [[0, LB], [0, LB], A]); joga(e, LB, alvoJ(1)); joga(e, LB, alvoJ(1)); igual(pt(e, objN(e, 0, BM)), [3, 3]); andaAte(e, 'manutencao'); igual(pt(e, objN(e, 0, BM)), [1, 3]); ok(!kw(e, objN(e, 0, BM), 'atropelar'));
});
const CT2 = CT;
prova('Balmor, Battlemage Captain', 'o gatilho é por CONJURAR: o Raio anulado pelo Counterspell do oponente já deu o bônus; a mágica do oponente (Raio dele) não dá nada para mim', () => {
  const e = balmor([[0, MT]], [[0, LB], A]); e.por(1, CT2, { zona: 'mao' }); e.por(1, IS); e.por(1, IS); M.avancar(e); conj(e, LB); if (e.perg.tipo === 'alvo') respE(e, (o: any) => o.a === 'alvo' && o.jog === 1);
  for (let g = 0; e.perg && e.perg.j !== 1 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  ok(e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === CT2), 'ele pode responder'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === CT2); resolveTudo(e);
  igual(vida(e, 1), 40, 'o Raio foi anulado'); ok(cemit(e, 1).includes(CT2), 'o Counterspell dele resolveu'); igual(pt(e, objN(e, 0, BM)), [2, 3], 'bônus mesmo anulada');
  const f = balmor([], [A]); f.por(1, MT); f.por(1, LB, { zona: 'mao' }); andaAte(f, 'manutencao'); andaAte(f, 'principal1'); M.avancar(f); respE(f, (o: any) => o.a === 'conjurar' && f.objs[o.id].n === LB); resolveTudo(f, alvoJ(0)); igual(vida(f, 0), 37, 'o Raio dele me acertou'); igual(pt(f, objN(f, 0, BM)), [1, 3], 'sem bônus');
});
prova('Balmor, Battlemage Captain', 'criatura que entra DEPOIS de o gatilho resolver não ganha o bônus (611.2c): o Urso conjurado depois do Raio fica 2/2', () => {
  const e = balmor([[0, MT], [0, FO], [0, W]], [[0, LB], [0, GB], A]); joga(e, LB, alvoJ(1)); igual(pt(e, objN(e, 0, BM)), [2, 3]); joga(e, GB); igual(pt(e, objN(e, 0, GB)), [2, 2], 'Urso novo sem bônus');
});
prova('Balmor, Battlemage Captain', 'o bônus soma ao combate: Balmor com atropelar e +1/+0 ataca com 2 de dano depois do Raio', () => {
  const e = balmor([[0, MT]], [[0, LB], A]); objN(e, 0, BM).doente = false; joga(e, LB, alvoJ(1)); igual(vida(e, 1), 37, 'o Raio tirou 3'); ataca(e, BM); igual(vida(e, 1), 35, 'Balmor 2/3 com +1/+0 bateu 2');
});

// ---------- Arboreal Grazer ----------
const AG = 'Arboreal Grazer';
const grazer = (mao: any[], f: (e: any) => (p: any) => number = () => () => -1, campo: any[] = [[0, FO]]) => { const e = cena({ campo, mao: [[0, AG], ...mao] }); joga(e, AG, f(e)); return e; };
prova('Arboreal Grazer', '{G} criatura Sloth Beast 0/3 com alcance: custo e cor', () => {
  ok(podeConjurar(cena({ campo: [[0, FO]], mao: [[0, AG], A] }), AG), 'Floresta'); ok(!podeConjurar(cena({ campo: [[0, W]], mao: [[0, AG], A] }), AG), 'sem verde não');
  const e = grazer([]); const o = objN(e, 0, AG); igual(pt(e, o), [0, 3]); ok(kw(e, o, 'alcance'), 'alcance'); ok(subs(e, o).includes('Sloth') && subs(e, o).includes('Beast'));
});
prova('Arboreal Grazer', 'ao entrar: posso pôr um terreno da mão no campo VIRADO (a Floresta da mão entra virada)', () => {
  const e = grazer([[0, FO]], () => talvez(true)); igual(conta(e, FO), 2, 'duas Florestas'); ok(e.campo.map((i: number) => e.objs[i]).some((o: any) => o.n === FO && o.virada && o.dono === 0), 'a nova está virada'); ok(!noMao(e).includes(FO), 'saiu da mão');
});
prova('Arboreal Grazer', '"pode": recusando, o terreno fica na mão', () => {
  const e = grazer([[0, FO]], () => talvez(false)); igual(conta(e, FO), 1); ok(noMao(e).includes(FO), 'continua na mão');
});
prova('Arboreal Grazer', 'só cartas de TERRENO da mão: o Urso não é oferecido; escolho entre dois terrenos (Pântano) e o outro fica na mão', () => {
  const l: string[] = []; const e = grazer([[0, FO], [0, SW], [0, GB]], e => ou(talvez(true), listaB(e, l), pegaB(e, SW))); ok(l.includes(FO) && l.includes(SW), 'terrenos ofertados: ' + l); ok(!l.includes(GB), 'Urso não: ' + l); ok(noCampo(e, 0).includes(SW), 'Pântano entrou'); ok(noMao(e).includes(FO) && noMao(e).includes(GB), 'o resto fica');
  ok(e.campo.map((i: number) => e.objs[i]).some((o: any) => o.n === SW && o.virada), 'virado');
});
prova('Arboreal Grazer', 'só da MÃO: terreno no cemitério ou no grimório não vale; sem terreno na mão nada entra', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, AG], [0, GB]] }); noCemit(e, FO); noGrim(e, FO); const antes = conta(e, FO); joga(e, AG, talvez(true)); igual(conta(e, FO), antes, 'nenhum terreno entrou'); ok(noCampo(e, 0).includes(AG)); ok(cemit(e).includes(FO) && grim(e) === 31, 'o do cemitério e o do grimório ficam onde estavam');
});
prova('Arboreal Grazer', 'o terreno que entra NÃO conta como jogada de terreno do turno: depois dele ainda posso jogar um terreno da mão', () => {
  const e = cena({ campo: [[0, FO]], mao: [[0, AG], [0, SW], [0, FO]] }); e.turno.feito = false; joga(e, AG, ou(talvez(true), pegaB(e, SW))); ok(noCampo(e, 0).includes(SW), 'Pântano veio pela Grazer'); e.perg = null!; M.avancar(e); ok(e.perg.ops.some((o: any) => o.a === 'terreno'), 'ainda posso jogar um terreno normal');
});
prova('Arboreal Grazer', 'terreno que vem tapped aciona "entra" dele: Hagra Mauling (face de trás) entra virada normalmente sem pagar nada', () => {
  const e = grazer([[0, 'Minas Morgul, Dark Fortress']], e => ou(talvez(true), pegaB(e, 'Minas Morgul, Dark Fortress'))); ok(noCampo(e, 0).includes('Minas Morgul, Dark Fortress'), 'o terreno lendário entrou'); ok(objN(e, 0, 'Minas Morgul, Dark Fortress').virada);
});

// ---------- Minas Morgul, Dark Fortress ----------
const MM = 'Minas Morgul, Dark Fortress';
const sombra = (e: any, n: string, j = 0) => e.objs[Object.values(e.objs).find((o: any) => o.n === n && o.ctrl === j && o.zona === 'campo').id];
prova('Minas Morgul, Dark Fortress', 'terreno lendário que entra virado; não custa mana e conta como a jogada de terreno', () => {
  const e = cena({ campo: [], mao: [[0, MM], A] }); e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === MM); const o = objN(e, 0, MM); ok(M.temTipo(e, o, 'Land')); ok(M.dadoDe(e, o).super.includes('Legendary')); ok(o.virada, 'virado'); igual(manaDe(e, MM).length, 0, 'virado não produz');
});
prova('Minas Morgul, Dark Fortress', '{T}: adiciona {B} (só preto, uma unidade) depois de desvirar', () => {
  const e = cena({ campo: [[0, MM, { virada: false }]], mao: [A] }); const ps = manaDe(e, MM); igual(cores(ps), 'B'); ok(ps.every((p: any) => Object.values(p).reduce((a: number, b: any) => a + (b as number), 0) === 1));
});
prova('Minas Morgul, Dark Fortress', '{3}{B},{T}: ponho um marcador shadow na criatura alvo, que vira Wraith além dos outros tipos e ganha sombra', () => {
  const e = cena({ campo: [[0, MM, { virada: false }], [0, SW], ...terr(3, W), [1, HG]], mao: [A] }); meu(e, MM, alvoN(e, HG, 1)); const h = objN(e, 1, HG); igual((h.marc as any).shadow, 1, 'marcador shadow'); ok(subs(e, h).includes('Wraith'), 'Wraith'); ok(subs(e, h).includes('Giant'), 'ainda Giant'); ok(kw(e, h, 'sombra'), 'sombra'); ok(objN(e, 0, MM).virada, 'o terreno virou como parte do custo');
});
prova('Minas Morgul, Dark Fortress', 'precisa de {3}{B} além de virar o próprio terreno: com o Pântano sozinho + dois Wastes não; sem preto não', () => {
  ok(!podeAtivar(cena({ campo: [[0, MM, { virada: false }], [0, SW], ...terr(2, W), [1, HG]], mao: [A] }), MM), 'só 3 de mana'); ok(!podeAtivar(cena({ campo: [[0, MM, { virada: false }], ...terr(4, W), [1, HG]], mao: [A] }), MM), 'sem {B} de outra fonte não'); ok(podeAtivar(cena({ campo: [[0, MM, { virada: false }], [0, SW], ...terr(3, W), [1, HG]], mao: [A] }), MM), 'quatro: sim');
  ok(!podeAtivar(cena({ campo: [[0, MM, { virada: true }], [0, SW], ...terr(3, W), [1, HG]], mao: [A] }), MM), 'virado não ativa');
});
prova('Minas Morgul, Dark Fortress', 'qualquer criatura é alvo (a minha também); o marcador dá sombra: a criatura com sombra não pode ser bloqueada por criatura sem sombra', () => {
  const l: string[] = []; const e = cena({ campo: [[0, MM, { virada: false }], [0, SW], ...terr(3, W), [0, GB, { doente: false }], [1, HG], [1, SA]], mao: [A] }); meu(e, MM, ou(noAlvo(e, l), alvoN(e, GB, 0))); igual(l.sort(), [GB, HG, SA].sort(), 'todas as criaturas: ' + l);
  const v = vida(e, 1); const bl: string[] = []; ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') bl.push(...p.ops.filter((o: any) => o.a === 'bloquear').map((o: any) => e.objs[o.id].n)); return -1; }); igual(bl, [], 'ninguém pode bloquear a criatura com sombra'); igual(vida(e, 1), v - 2, 'Urso 2/2 passou');
});
prova('Minas Morgul, Dark Fortress', 'a criatura com sombra só bloqueia criatura com sombra: o Gigante marcado do oponente não bloqueia o meu Urso (sem a marca bloquearia)', () => {
  const e = cena({ campo: [[0, MM, { virada: false }], [0, SW], ...terr(3, W), [0, GB], [1, HG]], mao: [A] }); ok(M.bloqueiaEste(e, objN(e, 1, HG), objN(e, 0, GB)), 'antes: bloqueia'); meu(e, MM, alvoN(e, HG, 1)); ok(!M.bloqueiaEste(e, objN(e, 1, HG), objN(e, 0, GB)), 'depois: não bloqueia');
});
prova('Minas Morgul, Dark Fortress', 'o marcador é permanente (segue no turno seguinte) e dois marcadores em criaturas diferentes são independentes', () => {
  const e = cena({ campo: [[0, MM, { virada: false }], [0, SW], ...terr(3, W), [1, HG], [1, SA]], mao: [A] }); meu(e, MM, alvoN(e, HG, 1)); proxTurnoMeu(e); ok(kw(e, objN(e, 1, HG), 'sombra'), 'segue'); ok(!kw(e, objN(e, 1, SA), 'sombra'), 'a outra não'); ok(subs(e, objN(e, 1, HG)).includes('Wraith'));
});
// ---------- Grim Backwoods ----------
const GW = 'Grim Backwoods';
prova('Grim Backwoods', '{T}: adiciona {C} (incolor, uma unidade)', () => {
  const e = cena({ campo: [[0, GW]], mao: [A] }); const ps = manaDe(e, GW); igual(cores(ps), 'C'); ok(ps.every((p: any) => Object.values(p).reduce((a: number, b: any) => a + (b as number), 0) === 1)); ok(M.temTipo(e, objN(e, 0, GW), 'Land'));
});
prova('Grim Backwoods', '{2}{B}{G},{T}, sacrifico uma criatura: compro uma carta (Urso sacrificado, mão +1)', () => {
  const e = cena({ campo: [[0, GW], [0, SW], [0, FO], ...terr(2, W), [0, GB]], mao: [A] }); const m0 = mao(e); meu(e, GW, alvoN(e, GB)); igual(mao(e), m0 + 1, 'comprei'); ok(cemit(e).includes(GB), 'Urso sacrificado'); ok(objN(e, 0, GW).virada, 'terreno virou');
});
prova('Grim Backwoods', 'sacrifico a criatura que EU escolho entre as MINHAS (a oferta não traz a do oponente); sem criatura minha não ativa', () => {
  const e = cena({ campo: [[0, GW], [0, SW], [0, FO], ...terr(2, W), [0, GB], [0, HG], [1, SA]], mao: [A] }); const of: string[] = [];
  meu(e, GW, (p: any) => { if (p.tipo === 'custo') { of.push(...p.ops.map((o: any) => e.objs[o.id].n)); return p.ops.findIndex((o: any) => e.objs[o.id].n === HG); } return -1; });
  igual(of.sort(), [GB, HG].sort(), 'só as minhas: ' + of); ok(cemit(e).includes(HG) && noCampo(e, 0).includes(GB), 'o Gigante foi, o Urso ficou'); ok(noCampo(e, 1).includes(SA), 'a do oponente fica');
  ok(!podeAtivar(cena({ campo: [[0, GW], [0, SW], [0, FO], ...terr(2, W), [1, SA]], mao: [A] }), GW), 'sem criatura minha não');
});
prova('Grim Backwoods', 'precisa de {B} e de {G} na mana: sem os dois não ativa; os Wastes só cobrem o genérico', () => {
  ok(!podeAtivar(cena({ campo: [[0, GW], ...terr(4, W), [0, GB]], mao: [A] }), GW), 'sem cores não'); ok(!podeAtivar(cena({ campo: [[0, GW], [0, SW], ...terr(3, W), [0, GB]], mao: [A] }), GW), 'sem verde não'); ok(!podeAtivar(cena({ campo: [[0, GW], [0, FO], ...terr(3, W), [0, GB]], mao: [A] }), GW), 'sem preto não');
  ok(!podeAtivar(cena({ campo: [[0, GW], [0, SW], [0, FO], [0, W], [0, GB]], mao: [A] }), GW), 'só 3 de mana não'); ok(podeAtivar(cena({ campo: [[0, GW], [0, SW], [0, FO], ...terr(2, W), [0, GB]], mao: [A] }), GW), 'quatro: sim');
});
prova('Grim Backwoods', 'o próprio terreno vira como custo: virado antes não ativa, e não pode pagar a si mesmo o {2} (precisa de quatro OUTRAS fontes)', () => {
  ok(!podeAtivar(cena({ campo: [[0, GW, { virada: true }], [0, SW], [0, FO], ...terr(2, W), [0, GB]], mao: [A] }), GW), 'virado não'); ok(!podeAtivar(cena({ campo: [[0, GW], [0, SW], [0, FO], [0, W], [0, GB]], mao: [A] }), GW), 'o Backwoods não paga o próprio custo');
});
