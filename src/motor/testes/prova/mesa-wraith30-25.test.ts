// src/motor/testes/prova/mesa-wraith30-25.test.ts — provas de mesa das cartas consertadas no ramo wraith30-25 (WRAITHSEER nuvem 30/12),
// cada uma conferida com o texto Oracle.
import { prova, cena, M, ok, igual, resolveTudo, naZona, noCampo, conj, podeConjurar, objN, ativa, andaAte, ate, atacaCom, fecha } from './ajuda';

const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const modo = (k: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === k) : -1;

// ───────── Pick Your Poison — {G} Sorcery. "Choose one — • Each opponent sacrifices an artifact of their choice.
// • Each opponent sacrifices an enchantment of their choice. • Each opponent sacrifices a creature with flying of their choice."
const PY = 'Pick Your Poison';
prova(PY, 'Oracle: {G}, valor 1, feitiço verde; cada modo faz CADA oponente sacrificar um do tipo pedido e nada mais', () => {
  const c = M.carta(PY); igual(c.vm, 1, 'valor 1'); igual(String(c.cores), 'G', 'verde'); ok(c.tipos.includes('Sorcery'), 'feitiço');
  ok(!podeConjurar(cena({ campo: [[0, 'Wastes']], mao: [[0, PY]] }), PY), 'sem {G} não paga');
  const e = cena({ campo: [[0, 'Forest'], [1, 'Sol Ring'], [1, 'Propaganda'], [2, 'Mind Stone'], [2, 'Serra Angel']], mao: [[0, PY]], jogs: 3 });
  joga(e, PY, modo(0));
  ok(!noCampo(e, 1).includes('Sol Ring') && !noCampo(e, 2).includes('Mind Stone'), 'os dois oponentes sacrificaram um artefato');
  ok(noCampo(e, 1).includes('Propaganda') && noCampo(e, 2).includes('Serra Angel'), 'encantamento e criatura ficam');
  ok(naZona(e, 0, 'cemiterio').includes(PY), 'feitiço no cemitério');
  const f = cena({ campo: [[0, 'Forest'], [0, 'Serra Angel'], [1, 'Serra Angel'], [1, 'Hill Giant']], mao: [[0, PY]] });
  joga(f, PY, modo(2));
  ok(!noCampo(f, 1).includes('Serra Angel') && noCampo(f, 1).includes('Hill Giant'), 'só a voadora do oponente saiu');
  ok(noCampo(f, 0).includes('Serra Angel'), 'a minha voadora fica (só oponentes)');
});

// ───────── Basri, Devoted Paladin — "−1: Whenever a creature attacks this turn, put a +1/+1 counter on it." (gatilho com prazo:
// 611.2b, some na limpeza 514.2)
const BD = 'Basri, Devoted Paladin', GB = 'Grizzly Bears', HG = 'Hill Giant';
const semAtaque = (p: any) => p.tipo === 'atacar' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const semBloqueio = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const ataca = (e: any, quem: string[]) => { e.jogs[0].zonas.mao.length = 0; ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio); };
const mais = (e: any, n: string) => (objN(e, 0, n).marc as any)?.['+1/+1'] || 0;
prova(BD, '−1: no mesmo turno quem ataca ganha +1/+1 (quem fica não); no turno seguinte, sem novo −1, atacar não dá contador', () => {
  const e: any = cena({ campo: [[0, BD, { obj: { marc: { loyalty: 4 } } }], [0, GB], [0, HG]], mao: [[0, 'Ornithopter']] });
  e.perg = null; M.avancar(e); ativa(e, BD, 1); resolveTudo(e); igual((objN(e, 0, BD).marc as any).loyalty, 3, 'lealdade 4 → 3');
  ataca(e, [GB]); igual(mais(e, GB), 1, 'o Urso atacou: +1/+1'); igual(mais(e, HG), 0, 'o Gigante não atacou');
  const f: any = cena({ campo: [[0, BD, { obj: { marc: { loyalty: 4 } } }], [0, GB]], mao: [[0, 'Ornithopter']] });
  f.perg = null; M.avancar(f); ativa(f, BD, 1); resolveTudo(f);
  for (const p of ['final', 'manutencao', 'principal1', 'final', 'manutencao', 'principal1']) andaAte(f, p, semAtaque);
  igual(f.turno.ativo, 0, 'meu turno de novo'); ataca(f, [GB]); igual(mais(f, GB), 0, 'o "this turn" acabou');
});

// ───────── Leyline of Mutation — "You may pay {W}{U}{B}{R}{G} rather than pay the mana cost for spells you cast." (sem "from
// your hand": vale para toda mágica que eu conjurar, de qualquer zona — comandante na zona de comando; 903.8 o imposto soma)
const LM = 'Leyline of Mutation', SA = 'Serra Angel';
const cinco: any[] = [[0, 'Plains'], [0, 'Island'], [0, 'Swamp'], [0, 'Mountain'], [0, 'Forest']];
prova(LM, 'comandante da zona de comando ({3}{W}{W}) sai pagando {W}{U}{B}{R}{G} com os cinco terrenos; sem a Leyline não; Leyline do oponente não', () => {
  const e: any = cena({ cmd: [SA], campo: [[0, LM], ...cinco] }); ok(podeConjurar(e, SA), 'com a Leyline');
  e.perg = null; M.avancar(e); conj(e, SA); resolveTudo(e); ok(noCampo(e, 0).includes(SA), 'o comandante entrou');
  igual(cinco.map(([, n]) => objN(e, 0, n).virada).filter(Boolean).length, 5, 'os cinco terrenos pagaram');
  ok(!podeConjurar(cena({ cmd: [SA], campo: cinco }), SA), 'sem a Leyline');
  ok(!podeConjurar(cena({ cmd: [SA], campo: [[1, LM], ...cinco] }), SA), 'a do oponente não vale para mim');
});
