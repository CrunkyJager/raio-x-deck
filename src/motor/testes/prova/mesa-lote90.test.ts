// src/motor/testes/prova/mesa-lote90.test.ts — T69 lote 90: 24 cartas da lista fixa (as mais jogadas do EDHREC sem prova; de Smuggler's Surprise a Soul of the Harvest).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. "Âncora": Ornithopter na mão.
import { appendFileSync } from 'node:fs';
import { beforeEach } from 'vitest';
import { prova, reprovada, resolvePilha, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, respE, conj, andaAte, podeConjurar, mais1, ate, atacaCom, fecha, mana } from './ajuda';
const LOG = process.env.LOG90;
const loga = (f: (p: any) => number) => (p: any) => { const k = f(p); if (LOG) appendFileSync(LOG, `${p.tipo} j${p.j} -> ${k} :: ${JSON.stringify(p.ops).slice(0, 300)}\n`); return k; };
beforeEach((ctx: any) => { if (LOG) appendFileSync(LOG, '=== ' + ctx.task.name.slice(0, 40) + '\n'); });
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, loga(f)); };
const A: any = [0, 'Ornithopter'];
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exil = (e: any, j = 0) => naZona(e, j, 'exilio');
const naMaoTem = (e: any, n: string, j = 0) => naZona(e, j, 'mao').includes(n);
const escolhe = (e: any, ...ns: string[]) => (p: any) => { if (['acao', 'alvo', 'talvez', 'modo', 'bloquear', 'atacar'].includes(p.tipo)) return -1; const k = p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && ns.includes(e.objs[i]?.n))); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const manaDe = (e: any, n: string, j = 0) => pacotes(e, objN(e, j, n));
const cores = (ps: any[]) => 'WUBRG'.split('').filter(c => ps.some((p: any) => p[c] >= 1)).join('');
const podeAtivar = (e: any, n: string) => { e.perg = null!; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const meu = (e: any, n: string, f = (_p: any) => -1, k = 0) => { e.perg = null!; M.avancar(e); ativa(e, n, k); resolveTudo(e, loga(f)); };
const terreno = (e: any, n: string, f = (_p: any) => -1) => { e.turno.feito = false; M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
const passa = (e: any) => e.perg.ops.findIndex((o: any) => o.a === 'passar');
const conta = (e: any, n: string, j = 0) => noCampo(e, j).filter((x: string) => x === n).length;
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const marc = (o: any, k = '+1/+1') => (o.marc as any)?.[k] || 0;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const ataca = (e: any, n: string, f = (_p: any) => -1) => { ate(e, 'atacar'); atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', loga(f)); };
const entra = (e: any, n: string, j = 0, f = (_p: any) => -1) => { const o = e.por(j, n, { zona: 'mao' }); e.perg = null!; M.mover(e, o.id, 'campo'); M.avancar(e); resolveTudo(e, loga(f)); return o; };
const morre = (e: any, o: any) => { e.perg = null!; M.mover(e, o.id, 'cemiterio'); M.avancar(e); resolveTudo(e); };
const virados = (e: any, n: string, j = 0) => e.campo.filter((i: number) => e.objs[i].n === n && e.objs[i].ctrl === j && e.objs[i].virada).length;
const terr = (n: number, t: string) => Array(n).fill([0, t]);
const talvez = (v: boolean) => (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => (o.a === 'sim') === v) : -1;
const alvos = (e: any, ...ns: string[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'alvo') return -1; while (k < ns.length) { const i = p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === ns[k]); k++; if (i >= 0) return i; } return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum' || (o.o === undefined && o.jog === undefined)); }; };
const noAlvo = (e: any, l: string[]) => (p: any) => { if (p.tipo === 'alvo') l.push(...p.ops.map((q: any) => q.o !== undefined ? e.objs[q.o].n : q.jog !== undefined ? 'j' + q.jog : '-')); return -1; };
const nada = (p: any) => !['acao', 'alvo'].includes(p.tipo) ? p.ops.findIndex((o: any) => ['nenhum', 'pronto', 'nao', 'naoPagar'].includes(o.a)) : -1;
const vis = (e: any, l: string[]) => (p: any) => { if (!['acao', 'alvo'].includes(p.tipo)) l.push(...p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n).filter(Boolean)); return -1; };
const total = (ps: any[], c: string) => Math.max(0, ...ps.map((p: any) => p[c] || 0));
const opJogar = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : -1;
const naoJogar = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a !== 'jogar') : -1;
const naoBloq = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const limpa = (e: any) => { e.perg = null!; e.vCamada = (e.vCamada || 0) + 1; };
const ofertas = (e: any, a: string) => { e.perg = null!; M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === a).map((o: any) => e.objs[o.id]?.n) : []; };
const conjuraveis = (e: any) => ofertas(e, 'conjurar');
const bloqueadores = (e: any, n: string) => { const l: string[] = []; const atk = objN(e, 0, n); ate(e, 'atacar'); atacaCom(e, atk); fecha(e, 'atacar'); andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { l.push(...p.ops.filter((o: any) => o.a === 'bloquear' && o.atk === atk.id).map((o: any) => e.objs[o.id].n)); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return -1; }); return l; };
/** o oponente (jogador 1) conjura `nome` e eu fico com a prioridade */
const oponenteConjura = (e: any, nome: string, ilhas = 4, terra = 'Island', f = (_p: any) => -1) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < ilhas; i++) e.por(1, terra); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    let k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    if (e.perg.tipo !== 'acao') k = f(e.perg);
    M.responder(e, k >= 0 ? k : passa(e), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; e.perg && e.perg.tipo === 'acao' && e.perg.j !== 0 && e.pilha.length && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
};
const minhaVezDe = (e: any, j: number) => { e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.tipo === 'acao' && e.perg.j !== j && g < 3; g++) respE(e, (o: any) => o.a === 'passar'); return e.perg && e.perg.j === j ? e.perg.ops.filter((o: any) => o.a === 'conjurar').map((o: any) => e.objs[o.id].n) : []; };
const proximoMeu = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', loga(f)); andaAte(e, 'principal1', loga(f)); andaAte(e, 'manutencao', loga(f)); andaAte(e, 'principal1', loga(f)); };
const ciclar = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'mao'); resolveTudo(e); };
const HG = 'Hill Giant', GB = 'Grizzly Bears', LB = 'Lightning Bolt', DV = 'Divination', SR = 'Sol Ring', LE = 'Llanowar Elves', OT = 'Ornithopter';
const SW = 'Swamp', IS = 'Island', FO = 'Forest', PL = 'Plains', MT = 'Mountain', W = 'Wastes', DM = 'Colossal Dreadmaw';
const face = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && o.face === 0 && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
const xis = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const subs = (e: any, o: any): string[] => M.dadoDe(e, o).sub;
const sai = (e: any, o: any, z: 'cemiterio' | 'exilio' = 'cemiterio') => { e.perg = null!; M.mover(e, o.id, z); M.avancar(e); resolveTudo(e, loga(() => -1)); };
const tesouros = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Treasure');
const venci = (e: any) => !!e.fim && (e.fim.vencedor === 0 || e.fim.v === 0);
const veOps = (e: any, l: string[]) => (p: any) => { if (!['acao', 'alvo'].includes(p.tipo)) l.push(...p.ops.map((o: any) => e.objs[o.id ?? o.o]?.n).filter(Boolean)); return -1; };


const MV = 'Mountain', SOL = 'Sol Ring', SP = 'Serra Angel';
const ofertaNoTurnoDele = (e: any) => { e.turno.ativo = 1; e.perg = null!; M.avancar(e); for (let g = 0; e.perg && e.perg.tipo === 'acao' && e.perg.j !== 0 && e.turno.ativo === 1 && g < 3; g++) respE(e, (o: any) => o.a === 'passar'); return e.perg && e.perg.j === 0 && e.turno.ativo === 1 ? e.perg.ops.filter((o: any) => o.a === 'conjurar').map((o: any) => e.objs[o.id].n) : []; };
const IL = (n: number) => terr(n, IS);
const nCriat = (e: any, j = 0) => e.campo.filter((i: number) => e.objs[i].ctrl === j && M.dadoDe(e, e.objs[i]).tipos.includes('Creature')).length;
const aoAlvo = (j: number) => (p: any) => p.tipo === 'alvo' ? Math.max(0, p.ops.findIndex((o: any) => o.jog === j)) : -1;

const tipoEsc = (re: RegExp) => (p: any) => /tipo|escolh/i.test(p.tipo) ? Math.max(0, p.ops.findIndex((o: any) => re.test(String(o.nome ?? o.v ?? o.t ?? o.id ?? JSON.stringify(o))))) : -1;
const oponenteMira = (e: any, nome: string, terreno: string, n: number, f: (p: any) => number) => { e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < n; i++) e.por(1, terreno); e.turno.ativo = 1; e.perg = null!; M.avancar(e);
  for (let g = 0; e.perg && e.perg.j !== 1 && g < 6; g++) respE(e, (o: any) => o.a === 'passar'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome); resolveTudo(e, loga(f)); };
const KP = 'Kambal, Profiteering Mayor';
const pontos = (e: any, o: any) => (o.marc as any)?.['+1/+1'] || 0;
const nFichas = (e: any, n: string, j = 0) => fichas(e, j).filter((o: any) => o.n === n + ' Token').length;

const modoSel = (v: string) => (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === v) : -1;
const ataca2 = (e: any, os: any[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const o of os) atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', loga(f)); };
const bloqueia = (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1;


const sim1 = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
/** escolhe cartas pelo nome (id das opções de escolherCarta é o nome ou o objeto) */
const pegaCarta = (e: any, ...ns: string[]) => (p: any) => p.tipo === 'escolherCarta' ? p.ops.findIndex((o: any) => o.a === 'escolherCarta' && ns.includes(e.objs[o.id]?.n ?? o.id)) : -1;
const primeira = (p: any) => p.tipo === 'escolherCarta' ? Math.max(0, p.ops.findIndex((o: any) => o.a !== 'nenhum')) : -1;
const ofEscolher = (e: any, l: string[]) => (p: any) => { if (p.tipo === 'escolherCarta') l.push(...p.ops.filter((o: any) => o.a === 'escolherCarta').map((o: any) => e.objs[o.id]?.n ?? String(o.id))); return -1; };

// ---------- Smuggler's Surprise ----------
const SS = "Smuggler's Surprise", DR = 'Colossal Dreadmaw';
const surpresa = (campo: any[], modos: number[], f = (_p: any) => -1, mao: any[] = []) => { const e = cena({ campo, mao: [[0, SS], A, ...mao] }); joga(e, SS, ou(modosSeq(...modos), f)); return e; };
const modosSeq = (...ms: number[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'modo') return -1; if (k < ms.length) { const i = p.ops.findIndex((o: any) => o.m === ms[k]); k++; return i; } return p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum'); }; };
prova(SS, 'Spree: cada modo soma o seu custo — +{1} (proteção) com 2 terrenos; +{2} (moer) com 3; +{4}{G} (pôr criaturas) só com 6; os três com 9', () => {
  ok(podeConjurar(cena({ campo: terr(2, FO), mao: [[0, SS], A] }), SS), 'dois: {G}+{1}');
  const oferta = (n: number, ...antes: number[]) => { const e: any = cena({ campo: terr(n, FO), mao: [[0, SS], A] }); M.avancar(e); conj(e, SS); for (const m of antes) M.responder(e, e.perg.ops.findIndex((o: any) => o.m === m)); return e.perg.ops.filter((o: any) => o.a === 'modo').map((o: any) => o.m); };
  { const e = cena({ campo: [...terr(2, FO), [0, DR]], mao: [[0, SS], A] }); joga(e, SS); ok(kw(e, objN(e, 0, DR), 'antimagia'), 'com 2 terrenos só cabe a proteção ({G}+{1}): é o único modo'); }
  igual(oferta(3), [0, 2], 'com 3: moer {2} e proteção {1}'); igual(oferta(5), [0, 2], 'com 5 ainda não paga {G}+{4}{G}'); igual(oferta(6), [0, 1, 2], 'com 6: os três modos aparecem');
  igual(oferta(9, 0, 1), [2], 'moer + pôr criaturas ({G}+{2}+{4}{G} = 8) deixa 1: a proteção cabe'); igual(oferta(8, 0, 1), [], 'com 8 depois de moer e pôr criaturas não sobra nada');
});
reprovada(SS, 'Spree exige escolher ao menos um modo: com um terreno só ({G}) não deveria conjurar', 'conjura por {G} com zero modos e resolve sem efeito', () => {
  ok(!podeConjurar(cena({ campo: terr(1, FO), mao: [[0, SS], A] }), SS), 'um terreno: sem modo pago não conjura');
});
prova(SS, 'modo 1: moer 4 e pegar até duas cartas de criatura e/ou terreno do que foi moído; o resto fica no cemitério', () => {
  const e = cena({ campo: terr(3, FO), mao: [[0, SS], A] }); noGrim(e, LB); noGrim(e, GB); noGrim(e, HG); noGrim(e, DV); const gr = grim(e); const vistas: string[] = [];
  joga(e, SS, ou(modosSeq(0), ofEscolher(e, vistas), pegaCarta(e, GB, HG)));
  igual(grim(e), gr - 4, 'quatro moídas'); igual([...new Set(vistas)].sort(), [GB, HG], 'só criatura/terreno são oferecidas (Bolt e Divination não)');
  ok(naMaoTem(e, GB) && naMaoTem(e, HG), 'Urso e Gigante na mão'); ok(cemit(e).includes(LB) && cemit(e).includes(DV), 'Bolt e Divination ficam no cemitério');
});
prova(SS, 'modo 1: no máximo duas cartas (de três elegíveis pego duas); terreno também vale; posso pegar nenhuma', () => {
  const e = cena({ campo: terr(3, FO), mao: [[0, SS], A] }); noGrim(e, GB); noGrim(e, HG); noGrim(e, 'Forest'); noGrim(e, LB); joga(e, SS, ou(modosSeq(0), primeira));
  igual(cemit(e).length, 2 + 1, 'moeu quatro; duas foram para a mão (a mágica também está no cemitério)'); igual(mao(e), 3, 'mão: Âncora + duas pegas'); 
  const f = cena({ campo: terr(3, FO), mao: [[0, SS], A] }); noGrim(f, GB); noGrim(f, 'Forest'); noGrim(f, HG); noGrim(f, LB);
  joga(f, SS, ou(modosSeq(0), (p: any) => p.tipo === 'escolherCarta' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1)); igual(mao(f), 1, 'nenhuma pega'); ok(cemit(f).includes(GB) && cemit(f).includes('Forest'), 'tudo no cemitério');
});
prova(SS, 'modo 2: ponho até duas criaturas da MÃO no campo (não pago o custo); carta que não é criatura não vale', () => {
  const e = cena({ campo: terr(7, FO), mao: [[0, SS], A, [0, GB], [0, HG], [0, LE], [0, DV]] });
  const vistas: string[] = []; joga(e, SS, ou(modosSeq(1), ofEscolher(e, vistas), pegaCarta(e, GB, LE)));
  ok(noCampo(e, 0).includes(GB) && noCampo(e, 0).includes(LE), 'Urso e Elfo entraram'); ok(!noCampo(e, 0).includes(HG), 'só duas'); ok(naMaoTem(e, HG) && naMaoTem(e, DV), 'Gigante e Divination ficam');
  ok(!vistas.includes(DV) && !vistas.includes('Divination'), 'Divination nunca foi oferecida: ' + vistas);
  const f = cena({ campo: terr(7, FO), mao: [[0, SS], A, [0, GB]] }); joga(f, SS, ou(modosSeq(1), pegaCarta(f, GB))); ok(noCampo(f, 0).includes(GB), 'uma só criatura na mão: entra');
});
prova(SS, 'modo 3: minhas criaturas com poder 4 ou mais ganham antimagia e indestrutível até o fim do turno; as de poder menor e as do oponente não', () => {
  const e = surpresa([...terr(2, FO), [0, DR], [0, GB], [1, DR]], [2]);
  const d = objN(e, 0, DR); ok(kw(e, d, 'antimagia') && kw(e, d, 'indestrutivel'), 'Dreadmaw 6/6 ganhou'); ok(!kw(e, objN(e, 0, GB), 'antimagia') && !kw(e, objN(e, 0, GB), 'indestrutivel'), 'Urso 2/2 não');
  ok(!kw(e, objN(e, 1, DR), 'antimagia') && !kw(e, objN(e, 1, DR), 'indestrutivel'), 'o do oponente não');
  e.perg = null!; andaAte(e, 'manutencao'); ok(!kw(e, objN(e, 0, DR), 'antimagia') && !kw(e, objN(e, 0, DR), 'indestrutivel'), 'no fim do turno acaba');
});
prova(SS, 'modo 3 decide ao resolver: criatura com poder 4+ nesse momento (Urso 2/2 com +2 de Giant Growth... sem poder 4, nada); o dano letal não a mata', () => {
  const e = surpresa([...terr(2, FO), [0, DR]], [2]); const d = objN(e, 0, DR); e.perg = null!; M.avancar(e); e.jogs[0].zonas.mao.length; d.dano = 9; M.avancar(e); ok(noCampo(e, 0).includes(DR), 'indestrutível: sobrevive a 9 de dano num 6/6');
});
prova(SS, 'três modos juntos: moer, pôr criatura da mão e dar a proteção (9 terrenos)', () => {
  const e = cena({ campo: [...terr(9, FO), [0, DR]], mao: [[0, SS], A, [0, HG]] }); noGrim(e, LE); noGrim(e, GB); noGrim(e, LB); noGrim(e, DV);
  joga(e, SS, ou(modosSeq(0, 1, 2), pegaCarta(e, LE, GB, HG)));
  ok(cemit(e).includes(SS) && cemit(e).includes(LB), 'moeu'); ok(kw(e, objN(e, 0, DR), 'indestrutivel'), 'Dreadmaw protegido'); ok(noCampo(e, 0).includes(LE) || noCampo(e, 0).includes(HG) || noCampo(e, 0).includes(GB), 'ao menos uma criatura entrou');
});

// ---------- Fiery Confluence ----------
const FC = 'Fiery Confluence';
const confluencia = (campo: any[], modos: number[], f: (e: any) => (p: any) => number = () => () => -1, jogs = 2) => { const e = cena({ jogs, campo: [...terr(4, MT), ...campo, ...(campo.some((c: any) => ['Sol Ring', OT].includes(c[1])) ? [] : [[1, 'Sol Ring']])], mao: [[0, FC], A] }); joga(e, FC, ou(modosSeq(...modos), f(e))); return e; };
const semAlvo = () => () => -1;
reprovada(FC, 'pode ser conjurada sem artefato no campo (os outros dois modos não precisam de alvo)', 'sem artefato em jogo a mágica nem é oferecida (o modo destruir exige alvo e o banco não deixa escolher só os outros)', () => {
  ok(podeConjurar(cena({ campo: terr(4, MT), mao: [[0, FC], A] }), FC), 'quatro Montanhas, nenhum artefato');
});
prova(FC, '{2}{R}{R} feitiço: custo e cor (com um artefato qualquer em jogo)', () => {
  ok(podeConjurar(cena({ campo: [...terr(4, MT), [1, 'Sol Ring']], mao: [[0, FC], A] }), FC), 'quatro Montanhas'); ok(!podeConjurar(cena({ campo: [...terr(3, MT), [1, 'Sol Ring']], mao: [[0, FC], A] }), FC), 'três não');
  ok(!podeConjurar(cena({ campo: [...terr(3, W), [0, MT], [1, 'Sol Ring']], mao: [[0, FC], A] }), FC), 'só um vermelho não');
});
prova(FC, 'um de cada modo: 1 de dano em CADA criatura (as minhas e as dele), 2 de dano no oponente e destruo o artefato alvo', () => {
  const e = confluencia([[0, HG], [0, GB], [1, 'Wall of Omens'], [1, GB], [1, 'Sol Ring']], [0, 1, 2], e => alvoN(e, 'Sol Ring'));
  igual(vida(e, 1), 38, 'oponente leva 2'); igual(vida(e, 0), 40, 'eu não'); ok(cemit(e, 1).includes('Sol Ring'), 'Sol Ring destruído'); ok(cemit(e).includes(FC));
  ok(noCampo(e, 0).includes(HG) && noCampo(e, 0).includes(GB) && noCampo(e, 1).includes(GB), 'ninguém morre com 1 de dano'); igual(objN(e, 0, GB).dano, 1, 'o dano fica marcado na minha criatura também'); igual(objN(e, 1, GB).dano, 1, 'e na dele');
});
reprovada(FC, 'mesmo modo mais de uma vez: três vezes o dano em criaturas = 3 de dano mata Hill Giant 3/3 e os Ursos; as minhas também', 'repetir o mesmo modo não funciona: depois de escolhido, o modo some da lista (o banco tem repete só para [0,1] e o motor não oferece de novo); com três escolhas iguais só uma vale', () => {
  const e = confluencia([[0, HG], [1, GB], [1, HG]], [0, 0, 0]);
  ok(cemit(e).includes(HG) && cemit(e, 1).includes(GB) && cemit(e, 1).includes(HG), 'três danos de 1 em todas as criaturas: ' + cemit(e) + '|' + cemit(e, 1));
});
reprovada(FC, 'mesmo modo mais de uma vez: três vezes 2 de dano = 6 no oponente (e só nele)', 'repetir o mesmo modo não funciona: depois de escolhido, o modo some da lista (o banco tem repete só para [0,1] e o motor não oferece de novo); com três escolhas iguais só uma vale', () => {
  const e = confluencia([], [1, 1, 1]); igual(vida(e, 1), 34, 'seis'); igual(vida(e, 0), 40);
});
reprovada(FC, 'dois danos de criatura + um de jogador (repetição parcial): Hill Giant 3/3 sobrevive a 2, Urso 2/2 morre; oponente leva 2', 'repetir o mesmo modo não funciona: depois de escolhido, o modo some da lista (o banco tem repete só para [0,1] e o motor não oferece de novo); com três escolhas iguais só uma vale', () => {
  const e = confluencia([[0, HG], [1, GB]], [0, 0, 1]); ok(noCampo(e, 0).includes(HG), 'Gigante vive'); ok(cemit(e, 1).includes(GB), 'Urso morre'); igual(vida(e, 1), 38);
});
reprovada(FC, 'destruir artefato duas vezes (dois alvos distintos) e um dano: o modo repetido pede um alvo para cada escolha', 'o mesmo modo escolhido duas vezes só destrói um artefato (a repetição não vale)', () => {
  const e = confluencia([[1, 'Sol Ring'], [1, 'Mind Stone'], [1, 'Wall of Omens']], [2, 2, 1], e => alvos(e, 'Sol Ring', 'Mind Stone')); ok(cemit(e, 1).includes('Sol Ring') && cemit(e, 1).includes('Mind Stone'), 'os dois artefatos: ' + cemit(e, 1)); igual(vida(e, 1), 38);
});
prova(FC, 'destruir artefato pode mirar o MEU artefato e criatura-artefato; só artefato é alvo (Wall of Omens não está na lista)', () => {
  const l: string[] = []; confluencia([[0, 'Sol Ring'], [1, OT], [1, 'Wall of Omens']], [2, 1, 1], e => noAlvo(e, l)); ok(l.includes('Sol Ring') && l.includes(OT), 'lista: ' + l); ok(!l.includes('Wall of Omens'), 'não-artefato fora');
});
prova(FC, 'três jogadores: cada oponente leva 2 por modo de dano ao jogador', () => {
  const e = confluencia([], [1, 0, 2], e => alvoN(e, 'Sol Ring'), 3); igual(vida(e, 1), 38, 'oponente 1'); igual(vida(e, 2), 38, 'oponente 2'); igual(vida(e, 0), 40);
});
prova(FC, 'são exatamente três modos: depois da terceira escolha não há mais pergunta de modo', () => {
  const e = cena({ campo: [...terr(4, MT), [1, 'Sol Ring']], mao: [[0, FC], A] }); M.avancar(e); conj(e, FC); let n = 0; resolveTudo(e, (p: any) => { if (p.tipo === 'modo') { n++; return p.ops.findIndex((o: any) => o.m === [1, 0, 2][n - 1]); } return p.tipo === 'alvo' ? 0 : -1; }); igual(n, 3, 'três perguntas'); igual(vida(e, 1), 38);
});

// ---------- Sunscorch Regent ----------
const SRG = 'Sunscorch Regent';
const regente = () => cena({ campo: [[0, SRG], ...terr(2, W)], mao: [A] });
prova(SRG, '{3}{W}{W} dragão 4/3 com voar', () => {
  ok(podeConjurar(cena({ campo: [...terr(3, W), ...terr(2, PL)], mao: [[0, SRG], A] }), SRG), 'cinco terras com WW'); ok(!podeConjurar(cena({ campo: [...terr(4, W), [0, PL]], mao: [[0, SRG], A] }), SRG), 'um branco só não');
  ok(!podeConjurar(cena({ campo: [...terr(2, W), ...terr(2, PL)], mao: [[0, SRG], A] }), SRG), 'quatro não');
  const e = regente(); const o = objN(e, 0, SRG); igual(pt(e, o), [4, 3]); ok(kw(e, o, 'voar'), 'voa'); ok(subs(e, o).includes('Dragon'), 'Dragão');
});
prova(SRG, 'oponente conjura uma mágica: um marcador +1/+1 na Regente e eu ganho 1 de vida (o gatilho dispara na conjuração)', () => {
  const e = regente(); oponenteConjura(e, DV, 4, IS); resolvePilha(e); igual(mais1(objN(e, 0, SRG)), 1, 'um marcador'); igual(pt(e, objN(e, 0, SRG)), [5, 4]); igual(vida(e, 0), 41, 'ganhei 1');
});
prova(SRG, 'duas mágicas do oponente: dois marcadores e 2 de vida; mágica minha não conta', () => {
  const e = regente(); oponenteConjura(e, DV, 4, IS); resolvePilha(e); igual(mais1(objN(e, 0, SRG)), 1);
  oponenteConjura(e, DV, 4, IS); resolvePilha(e); igual(mais1(objN(e, 0, SRG)), 2, 'dois'); igual(vida(e, 0), 42);
  const f = cena({ campo: [[0, SRG], ...terr(3, IS)], mao: [[0, DV], A] }); joga(f, DV); igual(mais1(objN(f, 0, SRG)), 0, 'minha mágica não'); igual(vida(f, 0), 40);
});
prova(SRG, 'só mágicas: jogar terreno do oponente não dispara', () => {
  const e = regente(); e.por(1, 'Wastes', { zona: 'mao' }); e.turno.ativo = 1; e.turno.feito = false; e.perg = null!; M.avancar(e); let jogou = false;
  for (let g = 0; g < 6 && e.perg && e.turno.ativo === 1 && e.turno.passo !== 'final'; g++) { const t = e.perg.ops.findIndex((o: any) => o.a === 'terreno'); if (e.perg.j === 1 && t >= 0) { M.responder(e, t); jogou = true; } else M.responder(e, Math.max(0, passa(e))); }
  ok(jogou, 'o oponente jogou o terreno'); igual(mais1(objN(e, 0, SRG)), 0); igual(vida(e, 0), 40);
});
prova(SRG, 'o marcador fica mesmo com a mágica anulada: gatilho de conjuração conta (Counterspell meu na mágica dele)', () => {
  const e = cena({ campo: [[0, SRG], ...terr(2, IS)], mao: [[0, 'Counterspell'], A] }); oponenteConjura(e, DV, 4, IS); conj(e, 'Counterspell'); resolveTudo(e);
  ok(cemit(e, 1).includes(DV), 'anulada'); igual(mais1(objN(e, 0, SRG)), 1, 'marcador mesmo assim'); igual(vida(e, 0), 41);
});

// ---------- Felidar Sovereign ----------
const FEL = 'Felidar Sovereign';
const proxManut = (e: any) => { const n = e.turno.n; for (let g = 0; g < 6 && !e.fim && !(e.turno.passo === 'manutencao' && e.turno.n !== n); g++) { if (e.turno.passo === 'manutencao' && e.turno.n === n) andaAte(e, 'principal1'); else andaAte(e, 'manutencao'); } };
prova(FEL, '{4}{W}{W} gato 4/6 com vigilância e vínculo com a vida', () => {
  ok(podeConjurar(cena({ campo: [...terr(4, W), ...terr(2, PL)], mao: [[0, FEL], A] }), FEL), 'seis terras'); ok(!podeConjurar(cena({ campo: [...terr(5, W), [0, PL]], mao: [[0, FEL], A] }), FEL), 'um branco só não');
  const e = cena({ campo: [[0, FEL]], mao: [A] }); const o = objN(e, 0, FEL); igual(pt(e, o), [4, 6]); ok(kw(e, o, 'vigilancia') && kw(e, o, 'vinculoVida'), 'vigilância e vínculo');
});
prova(FEL, 'ataca sem virar (vigilância) e o dano de combate me dá 4 de vida (vínculo)', () => {
  const e = cena({ campo: [[0, FEL]], mao: [A] }); e.jogs[0].vida = 30; ataca(e, FEL); igual(vida(e, 1), 36); igual(vida(e, 0), 34, 'vínculo'); ok(!objN(e, 0, FEL).virada, 'não virou');
});
prova(FEL, 'na MINHA manutenção com 40 ou mais de vida: venço o jogo (40 e 41 valem)', () => {
  for (const v of [40, 41, 60]) { const e = cena({ campo: [[0, FEL]], mao: [A] }); e.jogs[0].vida = v; proxManut(e); proxManut(e); if (!e.perg && !e.fim) M.avancar(e); resolveTudo(e); ok(venci(e), 'venci com ' + v + ' de vida'); }
});
prova(FEL, 'com 39 de vida não venço (a condição confere na manutenção)', () => {
  const e = cena({ campo: [[0, FEL, { doente: true }]], mao: [A] }); e.jogs[0].vida = 39; proxManut(e); proxManut(e); if (!e.perg && !e.fim) M.avancar(e); resolveTudo(e); ok(!venci(e) && !e.fim, 'ainda jogando ' + JSON.stringify(e.fim) + ' vida ' + vida(e, 0)); igual(e.turno.ativo, 0, 'chegou ao meu turno');
});
prova(FEL, 'só na manutenção de quem controla: na do oponente, com meus 40 de vida, não venço; a Felidar dele só o faz vencer na dele', () => {
  const e = cena({ campo: [[0, FEL]], mao: [A] }); e.jogs[0].vida = 40; proxManut(e); ok(e.turno.ativo === 1 && !e.fim, 'manutenção dele: sem vitória');
  const f = cena({ campo: [[1, FEL]], mao: [A] }); f.jogs[0].vida = 40; f.jogs[1].vida = 30; proxManut(f); ok(!f.fim, 'a Felidar dele na manutenção dele com 30 de vida: nada'); proxManut(f); ok(!f.fim, 'e na minha, meus 40 não me dão vitória');
});

const noFinal = (e: any) => { andaAte(e, 'final'); if (!e.perg && !e.fim) M.avancar(e); resolveTudo(e); };
// ---------- Parting Gust ----------
const PG = 'Parting Gust';
const presente = (v: boolean) => (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !!o.v?.presente === v) : -1;
const gust = (campo: any[], v: boolean, alvo: (e: any) => (p: any) => number, mao: any[] = []) => { const e = cena({ campo: [...terr(2, PL), ...campo], mao: [[0, PG], A, ...mao] }); joga(e, PG, ou(presente(v), alvo(e))); return e; };
const noExilio = (e: any, n: string, j = 0) => exil(e, j).includes(n);
prova(PG, '{W}{W} instantânea: custo; a pergunta do presente oferece prometer ou não', () => {
  ok(podeConjurar(cena({ campo: [...terr(2, PL), [1, GB]], mao: [[0, PG], A] }), PG), 'duas Planícies'); ok(!podeConjurar(cena({ campo: [[0, PL], [0, W], [1, GB]], mao: [[0, PG], A] }), PG), 'só um branco não'); ok(!podeConjurar(cena({ campo: [[0, PL], [1, GB]], mao: [[0, PG], A] }), PG), 'uma terra não');
  const e = cena({ campo: [...terr(2, PL), [1, GB]], mao: [[0, PG], A] }); M.avancar(e); conj(e, PG); igual(e.perg.tipo, 'opcao'); igual(e.perg.ops.map((o: any) => !!o.v?.presente).sort(), [false, true], 'prometer / não prometer');
});
prova(PG, 'com presente: o oponente cria um Peixe 1/1 azul VIRADO e a criatura alvo fica exilada para sempre', () => {
  const e = gust([[1, GB]], true, e => alvoN(e, GB)); const f = fichas(e, 1); igual(f.length, 1, 'uma ficha dele'); const o = f[0]; ok(subs(e, o).includes('Fish') && M.temTipo(e, o, 'Creature'), 'Peixe criatura'); igual(pt(e, o), [1, 1]); igual(M.dadoDe(e, o).cores, 'U', 'azul'); ok(o.virada, 'virado');
  ok(noExilio(e, GB, 1), 'Urso exilado'); igual(fichas(e, 0).length, 0, 'eu não ganho ficha');
  andaAte(e, 'manutencao'); ok(noExilio(e, GB, 1) && !noCampo(e, 1).includes(GB), 'não volta no fim do turno nem depois');
});
prova(PG, 'sem presente: nenhuma ficha; o exilado volta no começo do próximo fim de turno com um marcador +1/+1, sob controle do dono', () => {
  const e = gust([[1, GB]], false, e => alvoN(e, GB)); igual(fichas(e, 1).length, 0, 'sem Peixe'); ok(noExilio(e, GB, 1) && !noCampo(e).includes(GB), 'exilada agora');
  noFinal(e); ok(noCampo(e, 1).includes(GB), 'voltou para o dono'); const o = objN(e, 1, GB); igual(mais1(o), 1, 'marcador'); igual(pt(e, o), [3, 3]); ok(!noExilio(e, GB, 1));
});
prova(PG, 'qualquer criatura que não seja ficha: minha também (volta com marcador); a lista de alvos não traz fichas', () => {
  const l: string[] = []; const e = cena({ campo: [...terr(3, MT), ...terr(2, PL), [1, GB]], mao: [[0, 'Goblin Instigator'], [0, PG], A] }); joga(e, 'Goblin Instigator'); ok(nFichas(e, 'Goblin') === 1, 'ficha Goblin');
  M.avancar(e); conj(e, PG); resolveTudo(e, ou(presente(false), noAlvo(e, l), alvoN(e, 'Goblin Instigator')));
  ok(l.includes(GB) && l.includes('Goblin Instigator'), 'nãoficha: ' + l); ok(!l.includes('Goblin Token'), 'a ficha não é alvo: ' + l);
  noFinal(e); ok(noCampo(e, 0).includes('Goblin Instigator'), 'voltou'); igual(mais1(objN(e, 0, 'Goblin Instigator')), 1);
});
prova(PG, 'com presente e criatura minha: fica exilada (o presente vai ao oponente do mesmo jeito)', () => {
  const e = gust([[0, GB]], true, e => alvoN(e, GB)); ok(noExilio(e, GB, 0), 'minha criatura exilada'); igual(fichas(e, 1).length, 1, 'ele recebe o Peixe');
  andaAte(e, 'manutencao'); ok(noExilio(e, GB, 0), 'não volta');
});
prova(PG, 'só criatura: um artefato não é alvo', () => {
  const l: string[] = []; gust([[1, GB], [1, 'Sol Ring']], false, e => noAlvo(e, l)); ok(!l.includes('Sol Ring'), 'Sol Ring fora: ' + l);
});
prova(PG, 'o marcador +1/+1 vem junto da volta: criatura que volta é um objeto novo (o dano e os marcadores antigos somem)', () => {
  const e = cena({ campo: [...terr(2, PL), [1, GB]], mao: [[0, PG], A] }); objN(e, 1, GB).marc = { '+1/+1': 2 } as any; M.avancar(e); conj(e, PG); resolveTudo(e, ou(presente(false), alvoN(e, GB))); noFinal(e);
  igual(mais1(objN(e, 1, GB)), 1, 'só o novo marcador: o antigo se perdeu no exílio');
});

// ---------- Pirate's Pillage ----------
const PP = "Pirate's Pillage";
const pilhagem = (extraMao: any[] = [[0, HG]], campo: any[] = terr(4, MT)) => { const e = cena({ campo, mao: [[0, PP], ...extraMao] }); return e; };
prova(PP, '{3}{R} feitiço: custo de descartar uma carta — sem outra carta na mão não pode ser conjurada', () => {
  ok(!podeConjurar(pilhagem([]), PP), 'mão só com a Pilhagem'); ok(podeConjurar(pilhagem([[0, HG]]), PP), 'com outra carta'); ok(!podeConjurar(pilhagem([[0, HG]], terr(3, MT)), PP), 'três terrenos não');
  ok(!podeConjurar(pilhagem([[0, HG]], terr(4, W)), PP), 'sem vermelho não');
});
prova(PP, 'descarto uma carta (a que escolho), compro duas e crio dois Tesouros', () => {
  const e = pilhagem([[0, HG], [0, GB], [0, LB]]); const m = mao(e); joga(e, PP, (p: any) => p.tipo !== 'acao' ? p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === GB)) : -1);
  ok(cemit(e).includes(GB), 'o Urso foi descartado'); ok(cemit(e).includes(PP)); igual(mao(e), m - 1 - 1 + 2, 'mão: -mágica -descarte +2'); ok(naMaoTem(e, HG) && naMaoTem(e, LB), 'as outras ficam');
  igual(tesouros(e).length, 2, 'dois Tesouros'); ok(M.temTipo(e, tesouros(e)[0], 'Artifact'), 'artefato');
});
prova(PP, 'os Tesouros dão mana de qualquer cor: pago um Lightning Bolt com um deles (sacrifica)', () => {
  const e = pilhagem([[0, HG]]); e.por(0, LB, { zona: 'mao' }); joga(e, PP, escolhe(e, HG)); igual(tesouros(e).length, 2); ok(podeConjurar(e, LB), 'o Tesouro paga {R}'); joga(e, LB, alvoJ(1)); igual(vida(e, 1), 37, 'Bolt resolveu'); igual(tesouros(e).length, 1, 'um Tesouro sacrificado');
});
prova(PP, 'só no meu turno e com a pilha vazia (feitiço): no turno do oponente não é oferecida, o instantâneo sim', () => {
  const e = cena({ campo: terr(6, MT), mao: [[0, PP], [0, LB], [0, HG], A] }); const o = ofertaNoTurnoDele(e); ok(o.includes(LB), 'Bolt é oferecida: ' + o); ok(!o.includes(PP), 'Pilhagem não: ' + o);
});
prova(PP, 'descartar é custo: pagar com a única outra carta (Âncora) esvazia a mão antes de comprar', () => {
  const e = pilhagem([[0, HG]]); const comprar = grim(e); joga(e, PP); igual(grim(e), comprar - 2, 'duas compras'); igual(mao(e), 2, 'a mão: duas cartas novas'); ok(cemit(e).includes(HG), 'descartei a única');
});

// ---------- Galadriel's Dismissal ----------
const GDI = "Galadriel's Dismissal";
const chuteGD = (v: boolean) => (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !!o.v?.chute === v) : -1;
const faseada = (e: any, n: string, j = 0) => Object.values(e.objs).some((x: any) => x.n === n && x.dono === j && x.zona === 'faseado');
prova(GDI, '{W} instantânea; kicker {2}{W}: com 1 terreno só sem chute; com 4, ambos os modos', () => {
  ok(podeConjurar(cena({ campo: [[0, PL], [1, GB]], mao: [[0, GDI], A] }), GDI), 'uma Planície'); ok(!podeConjurar(cena({ campo: [[0, W]], mao: [[0, GDI], A] }), GDI), 'sem branco não');
  const e = cena({ campo: [...terr(3, PL), [1, GB]], mao: [[0, GDI], A] }); M.avancar(e); conj(e, GDI); ok(e.perg.tipo !== 'opcao' || !e.perg.ops.some((o: any) => o.v?.chute), 'com 3 terrenos não oferece o chute ({W}+{2}{W} = 4)');
  const f = cena({ campo: [...terr(4, PL), [1, GB]], mao: [[0, GDI], A] }); M.avancar(f); conj(f, GDI); igual(f.perg.ops.map((o: any) => !!o.v?.chute).sort(), [false, true], 'com 4 oferece o chute');
});
prova(GDI, 'sem chute: a criatura alvo sai de jogo (faseada), não ataca nem bloqueia, e volta na MINHA/DELA próxima desvirar', () => {
  const e = cena({ campo: [[0, PL], [1, GB], [0, HG]], mao: [[0, GDI], A] }); joga(e, GDI, ou(chuteGD(false), alvoN(e, GB))); ok(faseada(e, GB, 1), 'Urso faseado'); ok(!noCampo(e, 1).includes(GB), 'fora do campo'); ok(noCampo(e, 0).includes(HG), 'a minha fica');
  ataca(e, HG); igual(vida(e, 1), 37, 'ninguém bloqueou'); andaAte(e, 'manutencao'); ok(!faseada(e, GB, 1) && noCampo(e, 1).includes(GB), 'volta no desvirar dele (próximo turno do dono)');
});
prova(GDI, 'criatura MINHA faseada volta só no MEU próximo turno (não no do oponente)', () => {
  const e = cena({ campo: [[0, PL], [0, GB]], mao: [[0, GDI], A] }); joga(e, GDI, ou(chuteGD(false), alvoN(e, GB))); ok(faseada(e, GB, 0)); andaAte(e, 'manutencao'); ok(e.turno.ativo === 1 && faseada(e, GB, 0), 'na vez dele continua faseada'); proxManut(e); ok(!faseada(e, GB, 0) && noCampo(e, 0).includes(GB), 'volta no meu desvirar');
});
prova(GDI, 'com chute: o jogador alvo (o oponente) tem todas as criaturas faseadas; as minhas e as de um terceiro não', () => {
  const e = cena({ jogs: 3, campo: [...terr(4, PL), [1, GB], [1, HG], [2, GB], [0, LE]], mao: [[0, GDI], A] }); joga(e, GDI, ou(chuteGD(true), alvoJ(1)));
  ok(faseada(e, GB, 1) && faseada(e, HG, 1), 'as duas dele'); ok(noCampo(e, 2).includes(GB), 'do jogador 2 não'); ok(noCampo(e, 0).includes(LE), 'a minha não');
});
prova(GDI, 'com chute posso mirar a mim mesmo: minhas criaturas faseiam (defesa contra varredor)', () => {
  const e = cena({ campo: [...terr(4, PL), [0, GB], [0, HG], [1, GB]], mao: [[0, GDI], A] }); joga(e, GDI, ou(chuteGD(true), alvoJ(0))); ok(faseada(e, GB, 0) && faseada(e, HG, 0), 'minhas'); ok(noCampo(e, 1).includes(GB), 'a dele fica');
});
prova(GDI, 'o que está ligado à criatura faseia junto (equipamento) e volta com ela', () => {
  const e = cena({ campo: [...terr(3, PL), [0, GB], [0, 'Bonesplitter']], mao: [[0, GDI], A] }); M.avancar(e); ativa(e, 'Bonesplitter'); resolveTudo(e, alvoN(e, GB)); ok(M.poder(e, objN(e, 0, GB)) === 4, 'equipado: 4 de poder');
  e.perg = null!; M.avancar(e); conj(e, GDI); resolveTudo(e, ou(chuteGD(false), alvoN(e, GB))); ok(faseada(e, GB, 0), 'Urso faseado'); ok(!noCampo(e, 0).includes('Bonesplitter'), 'Bonesplitter fase junto');
  proxManut(e); proxManut(e); ok(noCampo(e, 0).includes(GB) && noCampo(e, 0).includes('Bonesplitter'), 'voltam');
});

// ---------- Urza's Ruinous Blast ----------
const URB = "Urza's Ruinous Blast", MAZ = 'Mazirek, Kraul Death Priest', URBG = 'Urborg, Tomb of Yawgmoth';
const pw = (n: string, l: number) => [0, n, { obj: { marc: { loyalty: l } } }];
prova(URB, '{4}{W} feitiço lendário: só conjuro se controlo criatura ou planeswalker lendário (terreno/artefato lendário e a lenda do oponente não bastam)', () => {
  const base = [...terr(4, W), [0, PL]];
  ok(!podeConjurar(cena({ campo: [...base, [0, GB]], mao: [[0, URB], A] }), URB), 'só criatura comum');
  ok(podeConjurar(cena({ campo: [...base, [0, KP]], mao: [[0, URB], A] }), URB), 'criatura lendária minha');
  ok(podeConjurar(cena({ campo: [...base, pw('Chandra, Torch of Defiance', 4)], mao: [[0, URB], A] }), URB), 'planeswalker lendário meu');
  ok(!podeConjurar(cena({ campo: [...base, [1, KP]], mao: [[0, URB], A] }), URB), 'a lenda é do oponente: não');
  ok(!podeConjurar(cena({ campo: [...base, [0, URBG]], mao: [[0, URB], A] }), URB), 'terreno lendário não conta');
  ok(!podeConjurar(cena({ campo: [...terr(4, W), [0, KP]], mao: [[0, URB], A] }), URB), 'sem branco não');
});
prova(URB, 'exila TODA permanente não terreno e não lendária (minhas e dele: criaturas, artefatos, encantamentos); lendárias e terrenos ficam', () => {
  const e = cena({ campo: [...terr(4, W), [0, PL], [0, KP], [0, GB], [0, 'Sol Ring'], [0, 'Rhystic Study'], [1, GB], [1, HG], [1, MAZ], [1, 'Mind Stone'], [1, URBG], [1, 'Wall of Omens']], mao: [[0, URB], A] }); joga(e, URB);
  igual(noCampo(e, 0).filter((n: string) => ![W, PL].includes(n)).sort(), [KP], 'só a minha lenda'); igual(noCampo(e, 1).sort(), [MAZ, URBG].sort(), 'a lenda e o terreno dele');
  igual(exil(e).sort(), [GB, 'Rhystic Study', 'Sol Ring'].sort(), 'meu exílio: Urso, Rhystic, Sol Ring'); igual(exil(e, 1).sort(), ['Mind Stone', GB, HG, 'Wall of Omens'].sort(), 'o dele'); ok(!cemit(e).includes(GB) && !cemit(e, 1).includes(HG), 'exilar, não destruir'); ok(cemit(e).includes(URB), 'a mágica vai ao cemitério');
});
prova(URB, 'planeswalker lendário fica; criatura-artefato comum (a minha e a dele) é exilada', () => {
  const e = cena({ campo: [...terr(4, W), [0, PL], pw('Chandra, Torch of Defiance', 4), [1, OT], [0, OT]], mao: [[0, URB], A] }); joga(e, URB);
  ok(noCampo(e, 0).includes('Chandra, Torch of Defiance'), 'Chandra fica'); ok(!noCampo(e, 1).includes(OT) && exil(e, 1).includes(OT), 'Ornithopter dele exilado'); ok(!noCampo(e, 0).includes(OT) && exil(e).includes(OT), 'o meu também');
});

// ---------- Overprotect ----------
const OV = 'Overprotect';
prova(OV, '{1}{G} instantânea: criatura MINHA ganha +3/+3, atropelar, antimagia e indestrutível até o fim do turno; só minhas criaturas são alvo', () => {
  const l: string[] = []; const e = cena({ campo: [...terr(2, FO), [0, GB], [1, HG]], mao: [[0, OV], A] }); M.avancar(e); conj(e, OV); resolveTudo(e, ou(noAlvo(e, l), alvoN(e, GB))); ok(l.length === 0 || !l.includes(HG), 'lista: ' + l);
  const o = objN(e, 0, GB); igual(pt(e, o), [5, 5]); ok(kw(e, o, 'atropelar') && kw(e, o, 'antimagia') && kw(e, o, 'indestrutivel'), 'atropelar, antimagia, indestrutível'); igual(pt(e, objN(e, 1, HG)), [3, 3], 'a dele sem bônus');
});
prova(OV, 'dois alvos legais: a lista só traz a minha criatura (a dele nunca); custo {1}{G}', () => {
  const l: string[] = []; const e = cena({ campo: [...terr(2, FO), [0, GB], [0, LE], [1, HG]], mao: [[0, OV], A] }); M.avancar(e); conj(e, OV); resolveTudo(e, ou(noAlvo(e, l), alvoN(e, GB))); igual(l.sort(), [GB, LE].sort(), 'as duas minhas');
  ok(podeConjurar(cena({ campo: [...terr(2, FO), [0, GB]], mao: [[0, OV], A] }), OV)); ok(!podeConjurar(cena({ campo: [[0, FO], [0, GB]], mao: [[0, OV], A] }), OV), 'um terreno não'); ok(!podeConjurar(cena({ campo: [...terr(2, W), [0, GB]], mao: [[0, OV], A] }), OV), 'sem verde não');
});
prova(OV, 'indestrutível de verdade: sobrevive a dano letal; no fim do turno o bônus e as palavras somem', () => {
  const e = cena({ campo: [...terr(2, FO), [0, GB]], mao: [[0, OV], A] }); joga(e, OV); const o = objN(e, 0, GB); o.dano = 9; M.avancar(e); ok(noCampo(e, 0).includes(GB), 'sobreviveu a 9 de dano num 5/5');
  andaAte(e, 'manutencao'); const p = objN(e, 0, GB); igual(pt(e, p), [2, 2], 'voltou ao normal'); ok(!kw(e, p, 'atropelar') && !kw(e, p, 'antimagia') && !kw(e, p, 'indestrutivel'), 'palavras acabaram');
});
prova(OV, 'em resposta a um Lightning Bolt do oponente: antimagia deixa o alvo ilegal e o Bolt é anulado', () => {
  const e = cena({ campo: [...terr(2, FO), [0, GB]], mao: [[0, OV], A] }); oponenteConjura(e, LB, 1, MT, alvoN(e, GB)); conj(e, OV); resolveTudo(e, alvoN(e, GB)); ok(noCampo(e, 0).includes(GB), 'Urso vivo'); igual(objN(e, 0, GB).dano, 0, 'sem dano'); ok(cemit(e, 1).includes(LB), 'o Bolt foi para o cemitério dele');
});
prova(OV, 'atropelar de verdade: Urso 5/5 contra Fog Bank 0/2 passa 3 de dano ao jogador', () => {
  const e = cena({ campo: [...terr(2, FO), [0, GB], [1, 'Fog Bank']], mao: [[0, OV], A] }); joga(e, OV); ataca2(e, [objN(e, 0, GB)], bloqueia); igual(vida(e, 1), 37, '5 - 2 de resistência = 3');
});

// ---------- Ugin, Eye of the Storms ----------
const UGN = 'Ugin, Eye of the Storms';
const uloy = (e: any) => objN(e, 0, UGN).marc.loyalty;
const ugin = (campo: any[] = [], l = 7) => cena({ campo: [pw(UGN, l), ...campo], mao: [A] });
prova(UGN, '{7} planeswalker lendário (Ugin), lealdade 7; incolor: qualquer terreno paga', () => {
  ok(podeConjurar(cena({ campo: terr(7, W), mao: [[0, UGN], A] }), UGN), 'sete terrenos'); ok(!podeConjurar(cena({ campo: terr(6, W), mao: [[0, UGN], A] }), UGN), 'seis não');
  const e = cena({ campo: terr(7, W), mao: [[0, UGN], A] }); joga(e, UGN); const o = objN(e, 0, UGN); ok(M.temTipo(e, o, 'Planeswalker'), 'planeswalker'); igual(uloy(e), 7, 'lealdade 7'); ok(M.dadoDe(e, o).super.includes('Legendary'), 'lendária'); ok(subs(e, o).includes('Ugin'), 'Ugin');
});
prova(UGN, 'ao conjurar: exila até uma permanente de qualquer jogador que tenha cor (Urso sim; Sol Ring e terreno nunca)', () => {
  const l: string[] = []; const e = cena({ campo: [...terr(7, W), [1, GB], [1, 'Sol Ring'], [0, LE]], mao: [[0, UGN], A] }); M.avancar(e); conj(e, UGN); resolveTudo(e, ou(noAlvo(e, l), alvoN(e, GB)));
  ok(l.includes(GB) && l.includes(LE), 'coloridas: ' + l); ok(!l.includes('Sol Ring') && !l.includes(W), 'incolores fora: ' + l); ok(exil(e, 1).includes(GB), 'Urso exilado'); ok(noCampo(e, 0).includes(UGN), 'Ugin entrou');
});
prova(UGN, 'ao conjurar o alvo é "até um": posso não exilar nada', () => {
  const e = cena({ campo: [...terr(7, W), [1, GB]], mao: [[0, UGN], A] }); joga(e, UGN, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum') : -1); ok(noCampo(e, 1).includes(GB), 'Urso fica'); ok(noCampo(e, 0).includes(UGN));
});
prova(UGN, 'sempre que EU conjuro uma mágica incolor: exila até uma permanente colorida; mágica colorida ou do oponente não dispara', () => {
  const e = ugin([...terr(3, W), [1, GB], [1, HG]]); e.por(0, 'Sol Ring', { zona: 'mao' }); joga(e, 'Sol Ring', alvoN(e, GB)); ok(exil(e, 1).includes(GB) && noCampo(e, 1).includes(HG), 'exilou só o Urso');
  const f = ugin([...terr(3, W), [1, GB]]); f.por(0, LE, { zona: 'mao' }); f.por(0, FO); joga(f, LE); ok(noCampo(f, 1).includes(GB), 'mágica colorida não dispara');
  const g = ugin([...terr(3, W), [1, GB]]); g.por(1, 'Sol Ring', { zona: 'mao' }); g.por(1, W); g.turno.ativo = 1; g.perg = null!; M.avancar(g); for (let i = 0; i < 4 && g.perg && g.perg.j !== 1; i++) respE(g, (o: any) => o.a === 'passar'); if (g.perg && g.perg.j === 1) { const k = g.perg.ops.findIndex((o: any) => o.a === 'conjurar' && g.objs[o.id].n === 'Sol Ring'); if (k >= 0) { M.responder(g, k); resolveTudo(g); } }
  ok(noCampo(g, 1).includes(GB), 'mágica incolor do oponente não dispara');
});
prova(UGN, '+2: ganho 3 de vida e compro uma carta; lealdade 7 → 9; só uma habilidade de lealdade por turno', () => {
  const e = ugin(); const m = mao(e); meu(e, UGN, undefined, 0); igual(vida(e, 0), 43); igual(mao(e), m + 1); igual(uloy(e), 9); e.perg = null!; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === UGN), 'uma só por turno');
});
prova(UGN, '0: adiciono {C}{C}{C} (pago Mind Stone {2} e Sol Ring {1} com isso); a lealdade fica em 7', () => {
  const e = ugin(); e.por(0, 'Mind Stone', { zona: 'mao' }); e.por(0, 'Sol Ring', { zona: 'mao' }); meu(e, UGN, undefined, 1); igual(uloy(e), 7, 'lealdade igual'); joga(e, 'Mind Stone'); joga(e, 'Sol Ring'); ok(noCampo(e, 0).includes('Mind Stone') && noCampo(e, 0).includes('Sol Ring'), 'paguei {2}+{1} só com o 0 do Ugin');
});
prova(UGN, '−11 com lealdade 7 não é oferecida; com 11 sim: busco qualquer número de incolores não terreno, exilo, embaralho e conjuro de graça neste turno; Ugin morre', () => {
  const a = ugin(); M.avancar(a); ok(a.perg.ops.filter((o: any) => o.a === 'ativar' && a.objs[o.id].n === UGN).length === 2, 'com 7 só +2 e 0');
  const e = ugin([], 11); noGrim(e, 'Sol Ring'); noGrim(e, 'Mind Stone'); noGrim(e, GB); noGrim(e, OT); const vistas: string[] = [];
  M.avancar(e); ativa(e, UGN, 2); resolveTudo(e, ou(ofEscolher(e, vistas), (p: any) => p.tipo === 'escolherCarta' ? p.ops.findIndex((o: any) => o.a === 'escolherCarta' && ['Sol Ring', 'Mind Stone'].includes(e.objs[o.id]?.n ?? '')) : -1));
  ok(!vistas.includes(GB) && !vistas.includes('Wastes'), 'colorida e terreno não aparecem: ' + [...new Set(vistas)]); ok(exil(e).includes('Sol Ring') && exil(e).includes('Mind Stone'), 'exiladas: ' + exil(e)); ok(!noCampo(e, 0).includes(UGN), 'Ugin morreu (11 de 11)');
  if (!e.perg) M.avancar(e); const ofer = conjuraveis(e); ok(ofer.includes('Sol Ring') && ofer.includes('Mind Stone'), 'sem terreno nenhum, as duas são oferecidas de graça: ' + ofer); conj(e, 'Sol Ring'); resolveTudo(e); ok(noCampo(e, 0).includes('Sol Ring'), 'Sol Ring conjurada sem pagar');
});

// ---------- Renewed Solidarity ----------
const RS = 'Renewed Solidarity', GI = 'Goblin Instigator';
const solidariedade = (campo: any[], mao: any[] = []) => { const e = cena({ campo: [...terr(3, PL), ...campo], mao: [[0, RS], A, ...mao] }); joga(e, RS, tipoEsc(/Goblin/)); return e; };
prova(RS, '{2}{W} encantamento: ao entrar escolho um tipo de criatura; minhas criaturas desse tipo ganham +1/+0 (as de outro tipo e as do oponente não)', () => {
  ok(podeConjurar(cena({ campo: terr(3, PL), mao: [[0, RS], A] }), RS), 'três Planícies'); ok(!podeConjurar(cena({ campo: [...terr(2, PL)], mao: [[0, RS], A] }), RS), 'duas não'); ok(!podeConjurar(cena({ campo: terr(3, W), mao: [[0, RS], A] }), RS), 'sem branco não');
  const e = solidariedade([[0, GI], [0, GB], [1, GI]]); igual(pt(e, objN(e, 0, GI)), [2, 1], 'Goblin meu +1/+0 (1/1 → 2/1)'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'Urso (Urso, não Goblin) não'); igual(pt(e, objN(e, 1, GI)), [1, 1], 'o Goblin do oponente não');
});
prova(RS, 'o tipo escolhido vale: escolhendo Bear o Urso ganha e o Goblin não; criaturas que entrarem depois também ganham', () => {
  const e = cena({ campo: [...terr(3, PL), [0, GB], [0, GI]], mao: [[0, RS], A] }); joga(e, RS, tipoEsc(/^Bear$/)); igual(pt(e, objN(e, 0, GB)), [3, 2], 'Urso +1/+0'); igual(pt(e, objN(e, 0, GI)), [1, 1], 'Goblin sem');
  const f = solidariedade([...terr(3, MT)], [[0, GI]]); joga(f, GI); const g = fichas(f, 0).find((o: any) => o.n === 'Goblin Token')!; igual(pt(f, g), [2, 1], 'a ficha Goblin 1/1 vira 2/1');
});
prova(RS, 'no meu fim de turno, para cada ficha do tipo escolhido que ENTROU NESTE TURNO eu crio uma cópia (a ficha do Goblin Instigator gera mais uma)', () => {
  const e = solidariedade([...terr(3, MT)], [[0, GI]]); joga(e, GI); igual(nFichas(e, 'Goblin'), 1, 'uma ficha'); noFinal(e); igual(nFichas(e, 'Goblin'), 2, 'cópia no fim do turno'); igual(pt(e, fichas(e, 0)[1]), [2, 1], 'a cópia também ganha +1/+0');
});
prova(RS, 'a ficha que entrou em turno anterior não é copiada de novo; outro tipo de ficha (Tesouro) e ficha do oponente também não', () => {
  const e = solidariedade([...terr(3, MT)], [[0, GI]]); joga(e, GI); noFinal(e); igual(nFichas(e, 'Goblin'), 2); proxManut(e); proxManut(e); noFinal(e); igual(nFichas(e, 'Goblin'), 2, 'sem novas cópias no turno seguinte');
  const f = solidariedade([...terr(4, MT)], [[0, PP], [0, HG], [0, GB]]); joga(f, PP, escolhe(f, HG)); igual(tesouros(f).length, 2); noFinal(f); igual(tesouros(f).length, 2, 'Tesouro não é do tipo');
});
prova(RS, 'duas fichas do tipo entrando no mesmo turno: duas cópias no fim do turno (uma por ficha)', () => {
  const e = solidariedade([...terr(6, MT)], [[0, GI], [0, GI]]); joga(e, GI); joga(e, GI); igual(nFichas(e, 'Goblin'), 2); noFinal(e); igual(nFichas(e, 'Goblin'), 4, 'uma cópia por ficha');
});

// ---------- Sword of Vengeance ----------
const SV = 'Sword of Vengeance';
const equipaSV = (e: any, alvo: string) => { e.perg = null!; M.avancar(e); const k = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === SV).length - 1; ativa(e, SV, Math.max(0, k)); resolveTudo(e, alvoN(e, alvo)); };
prova(SV, '{3} equipamento: custo; equipar {3} (só com três terrenos livres)', () => {
  ok(podeConjurar(cena({ campo: terr(3, W), mao: [[0, SV], A] }), SV), 'três terrenos'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, SV], A] }), SV), 'dois não');
  ok(!podeAtivar(cena({ campo: [...terr(2, W), [0, SV], [0, GB]], mao: [A] }), SV), 'equipar com 2 não'); ok(podeAtivar(cena({ campo: [...terr(3, W), [0, SV], [0, GB]], mao: [A] }), SV), 'equipar com 3');
  const e = cena({ campo: terr(3, W), mao: [[0, SV], A] }); joga(e, SV); const o = objN(e, 0, SV); ok(M.temTipo(e, o, 'Artifact') && subs(e, o).includes('Equipment'), 'artefato equipamento');
});
prova(SV, 'equipada: +2/+0, vigilância, atropelar, rapidez e ataque primeiro; a criatura sem a espada não tem nada disso', () => {
  const e = cena({ campo: [...terr(3, W), [0, SV], [0, GB], [0, HG]], mao: [A] }); equipaSV(e, GB); const o = objN(e, 0, GB); igual(pt(e, o), [4, 2]); for (const k of ['primeiroAtaque', 'vigilancia', 'atropelar', 'pressa']) ok(kw(e, o, k), 'tem ' + k);
  const h = objN(e, 0, HG); igual(pt(e, h), [3, 3]); ok(!kw(e, h, 'primeiroAtaque') && !kw(e, h, 'pressa'), 'o Gigante não');
});
prova(SV, 'rapidez de verdade: criatura recém-chegada equipada ataca no mesmo turno e a vigilância a mantém desvirada', () => {
  const e = cena({ campo: [...terr(3, W), [0, SV], [0, GB, { doente: true }]], mao: [A] }); equipaSV(e, GB); ataca(e, GB); igual(vida(e, 1), 36, '4 de dano'); ok(!objN(e, 0, GB).virada, 'vigilância: não virou');
});
prova(SV, 'ataque primeiro: Urso 4/2 equipado bloqueado por Hill Giant 3/3 mata o Gigante antes e sobrevive', () => {
  const e = cena({ campo: [...terr(3, W), [0, SV], [0, GB], [1, HG]], mao: [A] }); equipaSV(e, GB); ataca2(e, [objN(e, 0, GB)], bloqueia); ok(cemit(e, 1).includes(HG), 'Gigante morreu'); ok(noCampo(e, 0).includes(GB), 'o Urso vive');
});
prova(SV, 'atropelar de verdade: 4 de poder contra Fog Bank 0/2 passa 2 ao jogador', () => {
  const e = cena({ campo: [...terr(3, W), [0, SV], [0, GB], [1, 'Fog Bank']], mao: [A] }); equipaSV(e, GB); ataca2(e, [objN(e, 0, GB)], bloqueia); igual(vida(e, 1), 38);
});
prova(SV, 'reequipar em outra criatura: a primeira perde tudo; só criatura minha pode ser alvo', () => {
  const l: string[] = []; const e = cena({ campo: [...terr(6, W), [0, SV], [0, GB], [0, HG], [1, LE]], mao: [A] }); equipaSV(e, GB); e.perg = null!; M.avancar(e); const k = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === SV).length - 1; ativa(e, SV, Math.max(0, k)); resolveTudo(e, ou(noAlvo(e, l), alvoN(e, HG)));
  ok(!l.includes(LE), 'criatura do oponente não é alvo: ' + l); igual(pt(e, objN(e, 0, GB)), [2, 2], 'Urso sem espada'); igual(pt(e, objN(e, 0, HG)), [5, 3], 'Gigante com +2'); ok(kw(e, objN(e, 0, HG), 'pressa') && !kw(e, objN(e, 0, GB), 'pressa'));
});
prova(SV, 'a criatura morre: a espada fica no campo, desequipada', () => {
  const e = cena({ campo: [...terr(3, W), [0, SV], [0, GB]], mao: [A] }); equipaSV(e, GB); morre(e, objN(e, 0, GB)); ok(noCampo(e, 0).includes(SV), 'a espada fica'); ok(cemit(e).includes(GB));
});

// ---------- Unmarked Grave ----------
const buscaN = (e: any, n: string) => (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.a === 'buscar' && e.objs[o.id]?.n === n) : -1;
const buscaVe = (e: any, l: string[]) => (p: any) => { if (p.tipo === 'buscar') l.push(...p.ops.filter((o: any) => o.a === 'buscar').map((o: any) => e.objs[o.id]?.n)); return -1; };
const buscaNada = (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1;
const UMG = 'Unmarked Grave';
prova(UMG, '{1}{B} feitiço: custo; procuro uma carta NÃO lendária e a ponho no cemitério (a mágica também vai ao cemitério)', () => {
  ok(podeConjurar(cena({ campo: [[0, SW], [0, W]], mao: [[0, UMG], A] }), UMG), 'duas terras com preto'); ok(!podeConjurar(cena({ campo: [[0, SW]], mao: [[0, UMG], A] }), UMG), 'uma não'); ok(!podeConjurar(cena({ campo: terr(2, W), mao: [[0, UMG], A] }), UMG), 'sem preto não');
  const e = cena({ campo: [[0, SW], [0, W]], mao: [[0, UMG], A] }); noGrim(e, LB); const g = grim(e); joga(e, UMG, buscaN(e, LB)); ok(cemit(e).includes(LB) && cemit(e).includes(UMG), 'Bolt no cemitério'); igual(grim(e), g - 1, 'uma carta a menos no grimório'); igual(mao(e), 1, 'nada vai para a mão');
});
prova(UMG, 'lendárias não aparecem na busca (criatura, terreno e planeswalker lendários); as comuns sim', () => {
  const e = cena({ campo: [[0, SW], [0, W]], mao: [[0, UMG], A] }); noGrim(e, MAZ); noGrim(e, URBG); noGrim(e, 'Chandra, Torch of Defiance'); noGrim(e, GB); noGrim(e, 'Sol Ring'); const v: string[] = [];
  joga(e, UMG, ou(buscaVe(e, v), buscaN(e, 'Sol Ring'))); const u = new Set(v); ok(u.has(GB) && u.has('Sol Ring') && u.has('Wastes'), 'comuns: ' + [...u]); ok(!u.has(MAZ) && !u.has(URBG) && !u.has('Chandra, Torch of Defiance'), 'lendárias fora: ' + [...u]); ok(cemit(e).includes('Sol Ring'));
});
prova(UMG, 'posso procurar uma criatura para animar depois ou não achar nada (recusar); embaralha o grimório', () => {
  const e = cena({ campo: [[0, SW], [0, W]], mao: [[0, UMG], A] }); const topo = ['Sol Ring', 'Mind Stone', GB, HG, LE]; for (const n of [...topo].reverse()) noGrim(e, n); const antes = e.jogs[0].zonas.grimorio.map((i: number) => e.objs[i].n).slice(-5);
  joga(e, UMG, buscaN(e, HG)); const depois = e.jogs[0].zonas.grimorio.map((i: number) => e.objs[i].n); ok(cemit(e).includes(HG), 'Gigante no cemitério'); ok(JSON.stringify(depois.slice(-4)) !== JSON.stringify(antes.filter((n: string) => n !== HG)) || JSON.stringify(depois.slice(0, 4)) !== JSON.stringify(antes.filter((n: string) => n !== HG)), 'a ordem mudou (embaralhou)');
  const f = cena({ campo: [[0, SW], [0, W]], mao: [[0, UMG], A] }); noGrim(f, LB); const g = grim(f); joga(f, UMG, buscaNada); igual(grim(f), g, 'nada tirado'); ok(!cemit(f).includes(LB));
});
