// src/motor/testes/prova/mesa-wraith21-29.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena, M, ok, igual, naZona, noCampo, objN, conj, resolveTudo, ativa, podeConjurar } from './ajuda';
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const pega = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));

// ── família "buscar com soma de VM": vmTotal no buscar (o mesmo do mover, Lively Dirge; 601.2c não: é escolha na resolução) ──
const PH = 'Protean Hulk';
prova(PH, 'morre: busca quantas criaturas quiser com VM total 6 ou menos e põe no campo', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], [0, PH]], mao: [[0, 'Murder']] });
  for (const n of ['Grizzly Bears', 'Llanowar Elves', 'Hill Giant', 'Craterhoof Behemoth', 'Elvish Mystic']) e.por(0, n, { zona: 'grimorio' });
  e.por(0, 'Swamp', { zona: 'campo' }); M.avancar(e); conj(e, 'Murder'); resolveTudo(e, ou(pega(e, PH), sim));
  const veio = noCampo(e, 0).filter(n => !['Swamp', 'Murder'].includes(n)); const vm = (n: string) => ({ 'Grizzly Bears': 2, 'Llanowar Elves': 1, 'Hill Giant': 4, 'Elvish Mystic': 1 } as any)[n] ?? 99;
  ok(veio.length >= 2, 'mais de uma criatura: ' + veio); ok(veio.reduce((t, n) => t + vm(n), 0) <= 6, 'soma de VM até 6: ' + veio);
  ok(!veio.includes('Craterhoof Behemoth'), 'VM 8 não cabe'); ok(naZona(e, 0, 'cemiterio').includes(PH), 'o Hulk morreu');
});

// ── família "não pode conjurar a menos que" (601.3): conjurarSo.se com a condição (peça do Jace Reawakened; só faltava o dado) ──
const RK = 'Rakdos, Lord of Riots';
prova(RK, 'sem oponente ter perdido vida no turno não conjura; depois do Bolt no oponente conjura e custa {1} a menos por vida perdida', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, RK], [0, 'Lightning Bolt']] });
  e.por(0, 'Mountain', { zona: 'campo' });
  ok(!podeConjurar(e, RK), 'nenhum oponente perdeu vida: não conjura');
  conj(e, 'Lightning Bolt'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual(e.jogs[1].vida, 37, 'o oponente perdeu 3'); ok(podeConjurar(e, RK), 'agora conjura (com 4 terrenos, {B}{B}{R}{R})');
});

// ── família "cópia com supertipo a mais": maisSuper no comExceto (entrar como cópia, virar cópia e ficha; 707.9b) ──
const SK = 'Sakashima the Impostor';
prova(SK, 'entra como cópia de uma criatura, com o nome Sakashima, e é lendária além dos outros tipos; a habilidade de voltar à mão fica', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island'], [0, 'Island'], [0, 'Island'], [1, 'Hill Giant']], mao: [[0, SK]] });
  M.avancar(e); conj(e, SK); resolveTudo(e, ou(pega(e, 'Hill Giant'), sim));
  const o = objN(e, 0, SK); ok(!!o, 'tem o nome Sakashima'); const d = M.dadoDe(e, o);
  igual([d.pt, (d.super || []).includes('Legendary'), (d.sub || []).includes('Giant')], [[3, 3], true, true], 'cópia do Hill Giant, lendária');
  ok((d.atv || []).length >= 1, 'mantém a habilidade {2}{U}{U}');
  ok(!(M.dadoDe(e, objN(e, 1, 'Hill Giant')).super || []).includes('Legendary'), 'controle: o original continua não lendário');
});

// ── família "custo: tirar marcador de qualquer permanente sua" (tirarMarcadores {f, qtd}, a peça do Tekuthal; só faltava o dado) ──
const SN = 'Scholar of New Horizons';
prova(SN, 'tira um marcador de OUTRA permanente sua (qualquer tipo) para buscar Plains; sem marcador nenhum não ativa', () => {
  const e = cena({ campo: [[0, SN], [0, 'Hill Giant']] }); e.por(0, 'Plains', { zona: 'grimorio' }); e.por(0, 'Plains', { zona: 'grimorio' });
  const sc = objN(e, 0, SN), hg = objN(e, 0, 'Hill Giant'); sc.marc['+1/+1'] = 0; (hg.marc as any).oil = 1;
  M.avancar(e); ativa(e, SN); resolveTudo(e, ou(pega(e, 'Hill Giant'), sim));
  igual([(hg.marc as any).oil, naZona(e, 0, 'mao').includes('Plains')], [0, true], 'tirou o óleo do Hill Giant e pôs Plains na mão');
  const f = cena({ campo: [[0, SN]] }); const s2 = objN(f, 0, SN); s2.marc['+1/+1'] = 0; M.avancar(f);
  ok(!(f.perg?.ops || []).some((o: any) => o.a === 'ativar' && o.id === s2.id), 'controle: sem marcador não ativa');
});

// ── família "dano não pode ser prevenido, só de combate / só de certas fontes": danoNaoPrevenivel como estática no campo ──
// (antes só efeito com prazo e todo dano: Bonecrusher Giant); afeta = filtro da fonte; combate: true = só o de combate (615.12)
const QB = 'Questing Beast';
const escudoLeva = (e: any, de: string, j: number, combate: boolean) => { const hg = objN(e, 1, 'Hill Giant'); hg.marc.shield = 1;
  return [M.substDano(e, 3, { fonte: objN(e, j, de), combate, o: hg }), hg.marc.shield]; };
prova(QB, 'dano de combate das suas criaturas não é prevenido (o marcador de escudo não segura); dano fora de combate e do oponente sim', () => {
  const e = cena({ campo: [[0, QB], [0, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Grizzly Bears']] });
  igual(escudoLeva(e, 'Grizzly Bears', 0, true), [3, 1], 'combate, criatura sua: passa e o escudo fica');
  igual(escudoLeva(e, 'Grizzly Bears', 0, false), [0, 0], 'fora de combate: prevenido');
  igual(escudoLeva(e, 'Grizzly Bears', 1, true), [0, 0], 'combate, criatura do oponente: prevenido');
});
prova('Frenzied Baloth', 'dano de combate (de qualquer um) não pode ser prevenido; fora de combate pode', () => {
  const e = cena({ campo: [[0, 'Frenzied Baloth'], [1, 'Hill Giant'], [1, 'Grizzly Bears']] });
  igual(escudoLeva(e, 'Grizzly Bears', 1, true), [3, 1], 'combate do oponente também'); igual(escudoLeva(e, 'Grizzly Bears', 1, false), [0, 0]);
});

// ── família "P/R base vira uma contagem até o fim do turno, só nesta" (efeitoTemporario ptDefinido com afeta 'este' e contagem,
// lida ao resolver; 7b sobre o P/R impresso; só pBase: a resistência fica) ──
const PU = 'PuPu UFO';
prova(PU, '{3}: até o fim do turno o poder base vira o número de Towns que você controla (a resistência fica 4)', () => {
  const e = cena({ campo: [[0, PU], [0, "Adventurer's Inn"], [0, "Clive's Hideaway"], [0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain']] });
  const o = objN(e, 0, PU); igual([M.poder(e, o), M.resistencia(e, o)], [0, 4], 'impresso 0/4');
  M.avancar(e); ativa(e, PU, 1); resolveTudo(e, sim);
  igual([M.poder(e, o), M.resistencia(e, o)], [2, 4], 'duas Towns: 2/4');
  e.por(0, "Adventurer's Inn", { zona: 'campo' }); igual(M.poder(e, o), 2, 'contado ao resolver: Town nova não muda');
});

// ── família "custo adicional de tirar marcadores entre as suas permanentes ao conjurar" (tirarMarcadores no custo de mágica:
// escolher/pagar em pilha/pagar.ts, conferir em custos.ts; antes só na habilidade ativada, Tekuthal) ──
const QG = 'Quilled Greatwurm', URSO_ = 'Grizzly Bears';
const cenaQG = (marcs: number) => { const e = cena({ campo: [...Array(6).fill(0).map(() => [0, 'Forest']), [0, URSO_], [0, 'Hill Giant']] });
  e.por(0, QG, { zona: 'cemiterio' }); objN(e, 0, URSO_).marc['+1/+1'] = Math.min(marcs, 4); (objN(e, 0, 'Hill Giant').marc as any).oil = Math.max(0, marcs - 4);
  return e; };
prova(QG, 'conjura do cemitério tirando seis marcadores (de tipos e criaturas diferentes) além do custo de mana', () => {
  const e = cenaQG(6); ok(podeConjurar(e, QG), 'seis marcadores: oferece'); conj(e, QG); resolveTudo(e, sim);
  ok(noCampo(e, 0).includes(QG), 'entrou do cemitério');
  igual([objN(e, 0, URSO_).marc['+1/+1'] || 0, (objN(e, 0, 'Hill Giant').marc as any).oil || 0], [0, 0], 'os seis marcadores saíram');
});
prova(QG, 'controle: com cinco marcadores não conjura do cemitério', () => { ok(!podeConjurar(cenaQG(5), QG)); });
