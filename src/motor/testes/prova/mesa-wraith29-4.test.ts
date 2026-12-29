// src/motor/testes/prova/mesa-wraith29-4.test.ts — WRAITHSEER nuvem 29/12: Chandra, Legacy of Fire; Comet, Stellar Pup; Warp World.
// O esperado vem do texto Oracle. O grimório da cena é só Wastes. "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, tipos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const leal = (o: any) => o.marc.loyalty || 0;
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const irAte = (e: any, n: number, passo: string) => { const pr = (x: any) => x.turno.n === n && x.turno.passo === passo;
  for (let g = 0; !pr(e) && !e.fim && g < 600; g++) { if (!e.perg) { M.avancar(e, pr); continue; } const p = e.perg; M.responder(e, p.tipo === 'acao' ? p.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, p), pr); }
  if (!e.perg && !e.fim) M.avancar(e); };
const WA = 'Wastes', GB = 'Grizzly Bears';

// ───────── Chandra, Legacy of Fire: 0: tire um marcador de lealdade de cada um de quantos permanentes seus quiser; exile esse tanto do topo; pode jogá-las neste turno.
const CH = 'Chandra, Legacy of Fire';
const escolheTodos = (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.a === 'escolha') : -1;
prova(CH, '0 com Chandra e outro planeswalker: escolhe os dois, cada um perde 1, exila 2 do topo e pode jogá-las neste turno', () => {
  const e = cena({ campo: [[0, CH], [0, 'Ajani, Inspiring Leader'], ...terrenos(2, 0, 'Forest')], mao: [A] }); noGrim(e, GB); noGrim(e, 'Mountain');
  const c = objN(e, 0, CH), aj = objN(e, 0, 'Ajani, Inspiring Leader'), l0 = leal(c), a0 = leal(aj), g0 = grim(e);
  ativa(e, CH, 1); console.log(tipos(e)); resolveTudo(e, escolheTodos);
  igual(leal(c), l0 - 1, 'Chandra perde 1'); igual(leal(aj), a0 - 1, 'Ajani perde 1'); igual(grim(e), g0 - 2, 'dois do topo'); ok(exilio(e).includes(GB) && exilio(e).includes('Mountain'));
  M.avancar(e); const pode = (n: string, a: string) => e.perg.ops.some((o: any) => o.a === a && e.objs[o.id]?.n === n && e.objs[o.id].zona === 'exilio');
  ok(pode('Mountain', 'terreno'), 'pode jogar o terreno exilado'); ok(pode(GB, 'conjurar'), 'pode conjurar o Urso exilado (2 Florestas)');
});
prova(CH, '0: o que foi exilado só pode ser jogado NESTE turno; no turno seguinte não', () => {
  const e = cena({ campo: [[0, CH], [0, 'Forest'], [0, 'Forest']], mao: [A] }); noGrim(e, GB);
  ativa(e, CH, 1); resolveTudo(e, escolheTodos); ok(exilio(e).includes(GB)); M.avancar(e);
  ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === GB), 'neste turno pode');
  const t0 = e.turno.n; irAte(e, t0 + 2, 'principal1'); igual(e.turno.n, t0 + 2, 'meu turno seguinte'); igual(e.turno.passo, 'principal1');
  ok(exilio(e).includes(GB), 'segue no exílio'); ok(!(e.perg?.ops || []).some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === GB), 'no meu turno seguinte não pode mais');
});
prova(CH, '0 escolhendo nenhum permanente: nada perde lealdade e nada é exilado (a lealdade 0 do custo não conta)', () => {
  const e = cena({ campo: [[0, CH]], mao: [A] }); const c = objN(e, 0, CH), l0 = leal(c), g0 = grim(e);
  ativa(e, CH, 1); resolveTudo(e, (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.a === 'nenhum') : -1);
  igual(leal(c), l0); igual(grim(e), g0, 'nada exilado'); igual(exilio(e).length, 0);
});
prova(CH, '+1 (controle): {R} para cada planeswalker meu; com dois planeswalkers = 2 vermelhos', () => {
  const e = cena({ campo: [[0, CH], [0, 'Ajani, Inspiring Leader']], mao: [A] }); ativa(e, CH, 0); resolveTudo(e); igual(e.jogs[0].reserva.R, 2);
});

// ───────── Comet, Stellar Pup: 0: role um d6. 1-2: [+2] e duas fichas Esquilo 1/1 verdes com pressa até o fim do turno; 3: [−1] e volte uma
// carta de VM ≤ 2 do cemitério para a mão; 4-5: Comet causa dano igual à sua lealdade a uma criatura ou jogador, depois [−2];
// 6: [+1] e você pode ativar a habilidade de lealdade do Comet mais duas vezes neste turno. (lealdade inicial 5)
const CO = 'Comet, Stellar Pup';
const comDado = (v: number, fn: () => void) => { const a = M.aleat; M.aleat = () => (v - 0.5) / 6; try { fn(); } finally { M.aleat = a; } };
const esquilos = (e: any) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === 0 && M.dadoDe(e, o).sub?.includes('Squirrel'));
const rola = (e: any, v: number, f = (_p: any) => -1) => comDado(v, () => { ativa(e, CO, 0); resolveTudo(e, f); });
for (const v of [1, 2]) prova(CO, `d6 = ${v}: +2 de lealdade (5 → 7) e duas fichas Esquilo 1/1 verdes com pressa`, () => {
  const e = cena({ campo: [[0, CO]], mao: [A] }); const c = objN(e, 0, CO); igual(leal(c), 5, 'lealdade inicial');
  rola(e, v); igual(leal(c), 7); const s = esquilos(e); igual(s.length, 2, 'dois Esquilos');
  ok(s.every((o: any) => M.poder(e, o) === 1 && M.resistencia(e, o) === 1 && M.temKw(e, o, 'pressa')), '1/1 com pressa'); igual(M.coresEntre(e, s), ['G']);
});
prova(CO, 'd6 = 1: a pressa dos Esquilos acaba no fim do turno', () => {
  const e = cena({ campo: [[0, CO]], mao: [A] }); rola(e, 1); const t0 = e.turno.n; irAte(e, t0 + 1, 'principal1'); ok(esquilos(e).every((o: any) => !M.temKw(e, o, 'pressa')), 'sem pressa no turno seguinte');
});
prova(CO, 'd6 = 3: −1 de lealdade (5 → 4) e volta UMA carta de VM ≤ 2 do cemitério para a mão (o Hill Giant de VM 4 não pode)', () => {
  const e = cena({ campo: [[0, CO]], mao: [A] }); e.por(0, GB, { zona: 'cemiterio' }); e.por(0, 'Hill Giant', { zona: 'cemiterio' }); const c = objN(e, 0, CO);
  const vistos: string[] = []; rola(e, 3, (p: any) => { if (p.tipo === 'escolherCarta' || p.tipo === 'escolha') p.ops.forEach((o: any) => o.id !== undefined && vistos.push(e.objs[o.id].n)); return -1; });
  igual(leal(c), 4); ok(naZona(e, 0, 'mao').includes(GB), 'o Urso volta'); ok(naZona(e, 0, 'cemiterio').includes('Hill Giant'), 'o Gigante fica'); ok(!vistos.includes('Hill Giant'), 'VM 4 nem é oferecido');
});
prova(CO, 'd6 = 4 ou 5: dano igual à lealdade (5) num jogador ou criatura à escolha, depois −2 (5 → 3)', () => {
  const e = cena({ campo: [[0, CO], [1, 'Hill Giant']], mao: [A] }); const c = objN(e, 0, CO); const v0 = e.jogs[1].vida;
  rola(e, 4, (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); igual(e.jogs[1].vida, v0 - 5, '5 no oponente'); igual(leal(c), 3);
  const f = cena({ campo: [[0, CO], [1, 'Hill Giant']], mao: [A] }); const g = objN(f, 1, 'Hill Giant');
  rola(f, 5, (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.id === g.id) : -1); ok(!noCampo(f, 1).includes('Hill Giant'), '5 de dano mata o 3/3'); igual(f.jogs[1].vida, v0); igual(leal(objN(f, 0, CO)), 3);
});
prova(CO, 'd6 = 4: sem a palavra alvo — criatura com manto (Argothian Enchantress, 0/1) pode ser escolhida', () => {
  const e = cena({ campo: [[0, CO], [1, 'Argothian Enchantress']], mao: [A] }); const g = objN(e, 1, 'Argothian Enchantress'); let viu = false;
  rola(e, 4, (p: any) => { if (p.tipo !== 'escolha') return -1; const k = p.ops.findIndex((o: any) => o.id === g.id); viu = k >= 0; return k; }); ok(viu, 'oferecida'); ok(!noCampo(e, 1).includes('Argothian Enchantress'), 'morreu');
});
prova(CO, 'd6 = 6: +1 (5 → 6) e pode ativar o 0 mais duas vezes neste turno (três no total), não uma quarta', () => {
  const e = cena({ campo: [[0, CO]], mao: [A] }); const c = objN(e, 0, CO); rola(e, 6); igual(leal(c), 6);
  rola(e, 1); rola(e, 1); igual(leal(c), 10, 'três ativações: 6 → 8 → 10'); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === CO), 'a quarta não é oferecida');
});
prova(CO, 'controle: sem o 6, uma ativação só por turno (d6 = 1 não dá outra)', () => {
  const e = cena({ campo: [[0, CO]], mao: [A] }); rola(e, 1); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === CO));
});

// regra genérica da família "tirar marcador de cada escolhido → esse tanto": escolherObjeto {ate:'qualquer'} + marcador tirar em 'anterior'
// dá ctx.resultado = quantos marcadores saíram de fato (um de cada escolhido); o efeito seguinte usa esse número (CR 122.8 / 608.2c)
prova('regra: tirar marcador de quantos quiser conta os que saíram', 'escolhe só UM dos dois planeswalkers: só ele perde 1 e só 1 carta é exilada', () => {
  const e = cena({ campo: [[0, CH], [0, 'Ajani, Inspiring Leader']], mao: [A] }); const c = objN(e, 0, CH), aj = objN(e, 0, 'Ajani, Inspiring Leader'), l0 = leal(c), a0 = leal(aj), g0 = grim(e);
  let k = 0; ativa(e, CH, 1); resolveTudo(e, (p: any) => p.tipo !== 'escolha' ? -1 : k++ === 0 ? p.ops.findIndex((o: any) => o.a === 'escolha' && o.id === aj.id) : p.ops.findIndex((o: any) => o.a === 'nenhum' || o.a === 'pronto'));
  igual(leal(c), l0, 'Chandra não escolhida'); igual(leal(aj), a0 - 1); igual(grim(e), g0 - 1, 'uma do topo');
});

// ───────── Warp World: {5}{R}{R}{R} feitiço; cada jogador embaralha no grimório todas as permanentes que possui, revela esse tanto do topo,
// põe no campo os artefatos, criaturas e terrenos revelados, depois os encantamentos; o resto revelado vai para o fundo.
const WW = 'Warp World', IS = 'Impostor Syndrome', BO = 'Lightning Bolt';
const semEmbaralhar = (fn: () => void, topo?: string) => { const a = M.embaralhar; (M as any).embaralhar = (e: any, arr: any[]) => {
  if (topo) { const k = arr.findIndex((id: any) => e.objs[id]?.n === topo); if (k >= 0) arr.push(arr.splice(k, 1)[0]); } return arr; }; try { fn(); } finally { (M as any).embaralhar = a; } };
const conjWW = (e: any, f = (_p: any) => -1) => { M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === WW); ok(k >= 0, 'conjura');
  M.responder(e, k); resolveTudo(e, f); };
prova(WW, 'grimórios vazios: cada um recebe de volta exatamente as permanentes que tinha (as cartas), sob o dono; Warp World vai ao cemitério', () => {
  const e = cena({ grimorio: 0, campo: [...terrenos(8, 0), [0, GB], [1, 'Hill Giant'], [1, 'Forest'], [1, IS]], mao: [[0, WW], A] }); conjWW(e);
  ok(naZona(e, 0, 'cemiterio').includes(WW)); igual(noCampo(e, 1).sort(), ['Forest', 'Hill Giant', IS].sort(), 'o oponente: Gigante, Floresta e o encantamento');
  igual(noCampo(e, 0).filter((n: string) => n === 'Mountain').length, 8); ok(noCampo(e, 0).includes(GB)); ok(objN(e, 1, 'Hill Giant').dono === 1);
  ok(objN(e, 0, GB).ts > 0 && objN(e, 0, GB).doente !== undefined, 'objeto novo');
});
prova(WW, 'revela SÓ esse tanto do topo: 2 permanentes = 2 cartas; uma instantânea revelada (Lightning Bolt) vai ao FUNDO, não ao campo', () => {
  const e = cena({ grimorio: 0, campo: [...terrenos(8, 0), [1, 'Hill Giant'], [1, 'Forest']], mao: [[0, WW], A] });
  e.por(1, BO, { zona: 'grimorio' }); e.por(1, 'Grizzly Bears', { zona: 'grimorio' }); e.por(1, 'Mountain', { zona: 'grimorio' });
  semEmbaralhar(() => conjWW(e), BO);
  const g = e.jogs[1].zonas.grimorio.map((id: number) => e.objs[id].n); igual(g[0], BO, 'Bolt no fundo'); igual(g.length, 4, 'revelou 2 (Bolt + Floresta): 3 sem revelar + o Bolt');
  igual(noCampo(e, 1), ['Forest'], 'só a Floresta (revelada) entra; o Gigante não foi revelado');
});
prova(WW, 'ficha embaralhada some, mas conta para o "esse tanto"; o encantamento entra DEPOIS (2ª leva)', () => {
  const e = cena({ grimorio: 0, campo: [...terrenos(8, 0), [1, IS]], mao: [[0, WW], A] }); M.criarFicha(e, 1, { pt: [1, 1], cores: 'G', tipos: ['Creature'], sub: ['Elf'] } as any);
  e.por(1, GB, { zona: 'grimorio' }); semEmbaralhar(() => conjWW(e));
  igual(noCampo(e, 1).sort(), [GB, IS].sort(), 'Urso (contou a ficha) + o encantamento'); ok(!e.campo.some((i: number) => e.objs[i].ficha && e.objs[i].ctrl === 1), 'a ficha sumiu');
  ok(objN(e, 1, IS).ts > objN(e, 1, GB).ts, 'encantamento entrou depois da criatura (carimbo de tempo maior)');
});
prova(WW, 'controle: {5}{R}{R}{R} — com 7 terrenos não conjura', () => { const e = cena({ campo: terrenos(7, 0), mao: [[0, WW], A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === WW)); });

// regra genérica da família "dano a uma criatura ou jogador, sem alvo" (115.10: sem "target" a escolha é na resolução):
// dano com escolhe {f, jogador} oferece TODAS as criaturas (as minhas também) e todos os jogadores (eu também); a 1ª opção é o oponente
prova('regra: dano escolhido na resolução, sem alvo', 'oferece os dois jogadores e as criaturas dos dois lados; sem resposta vai no oponente', () => {
  const e = cena({ campo: [[0, CO], [0, GB], [1, 'Hill Giant']], mao: [A] }); let ops: any[] = []; const v1 = e.jogs[1].vida;
  rola(e, 4, (p: any) => { if (p.tipo === 'escolha') ops = p.ops; return -1; });
  igual(ops.filter((o: any) => o.jog !== undefined).map((o: any) => o.jog), [1, 0], 'oponente primeiro, eu por último'); igual(ops.filter((o: any) => o.id !== undefined).map((o: any) => e.objs[o.id].n).sort(), [GB, 'Hill Giant'].sort());
  igual(e.jogs[1].vida, v1 - 5, 'IA: no oponente');
  const f = cena({ campo: [[0, CO]], mao: [A] }); const v0 = f.jogs[0].vida; rola(f, 5, (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.jog === 0) : -1); igual(f.jogs[0].vida, v0 - 5, 'pode ser em mim mesmo');
});

// regra genérica da família "revelar esse tanto e pôr no campo em levas" (revelarLevas): uma leva entra inteira, de TODOS os jogadores,
// antes da leva seguinte começar (as Auras/encantamentos da 2ª leva chegam depois de qualquer criatura/terreno da 1ª)
prova('regra: revelar e pôr no campo em levas', 'dois jogadores com criatura e encantamento: todos os da 1ª leva têm carimbo menor que todos os da 2ª', () => {
  const e = cena({ grimorio: 0, campo: [...terrenos(8, 0), [0, IS], [1, 'Hill Giant'], [1, IS]], mao: [[0, WW], A] }); semEmbaralhar(() => conjWW(e));
  const obs = e.campo.map((i: number) => e.objs[i]), ench = obs.filter((o: any) => o.n === IS), resto = obs.filter((o: any) => o.n !== IS);
  igual(ench.length, 2); ok(Math.max(...resto.map((o: any) => o.ts)) < Math.min(...ench.map((o: any) => o.ts)), 'a 2ª leva depois da 1ª inteira');
});
