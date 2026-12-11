// src/motor/testes/prova/banco30-lote18.test.ts — T69 lote 18: banco de 30 por frequência (terrenos, moer, cemitério,
// artefatos de mana e sacrifício). O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
import { prova, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, andaAte, mais1, podeConjurar, ate, atacaCom, fecha } from './ajuda';

const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); if (!e.perg && !e.fim) { M.avancar(e); resolveTudo(e, f); } };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const pega = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const grim = (e: any, j: number) => e.jogs[j].zonas.grimorio.length;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const terrenosDe = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === j && M.temTipo(e, o, 'Land'));
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const noTopo = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const naMaoTem = (e: any, n: string) => naZona(e, 0, 'mao').includes(n);
const cinco = (ps: any[]) => tem(ps, 'W', 'U', 'B', 'R', 'G');
/** habilidade de mana com escolha (sacrificar): responde sem deixar a etapa andar e escolhe quem sai */
const manaEsc = (e: any, n: string, quem: string) => {
  M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'manaEsc' && e.objs[o.id].n === n); ok(k >= 0, 'manaEsc de ' + n + ' não oferecido');
  M.responder(e, k, () => true); for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 5; g++) M.responder(e, Math.max(0, pega(e, quem)(e.perg)), () => true);
};
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
/** Tortured Existence: {B}, descarta Hill Giant da mão, Grizzly Bears do cemitério volta à mão (carta sai do cemitério) */
const tortura = (e: any) => { M.avancar(e); ativa(e, 'Tortured Existence'); resolveTudo(e, ou(alvoN(e, 'Grizzly Bears'), pega(e, 'Hill Giant'))); };

// ---------- terrenos ----------
prova('Dreamroot Cascade', 'entra virado se você controla menos de dois outros terrenos', () => {
  const e = cena({ campo: [[0, 'Forest']], mao: [[0, 'Dreamroot Cascade']] }); jogaTerreno(e, 'Dreamroot Cascade'); ok(objN(e, 0, 'Dreamroot Cascade').virada, 'virado');
});
prova('Dreamroot Cascade', 'com dois outros terrenos entra desvirado; {G} ou {U}', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Island']], mao: [[0, 'Dreamroot Cascade']] }); jogaTerreno(e, 'Dreamroot Cascade');
  const d = objN(e, 0, 'Dreamroot Cascade'); ok(!d.virada, 'desvirado'); ok(tem(pacotes(e, d), 'G', 'U'), 'G e U');
});
prova('Field of the Dead', 'entra virado; {T}: {C}', () => {
  const e = cena({ mao: [[0, 'Field of the Dead']] }); jogaTerreno(e, 'Field of the Dead'); const f = objN(e, 0, 'Field of the Dead'); ok(f.virada, 'virado');
  f.virada = false; ok(tem(pacotes(e, f), 'C'), '{C}');
});
prova('Field of the Dead', 'terreno entra com sete ou mais terrenos de nomes diferentes: Zumbi 2/2', () => {
  const e = cena({ campo: ['Forest', 'Island', 'Swamp', 'Mountain', 'Plains', 'Wastes'].map(n => [0, n]), mao: [[0, 'Field of the Dead']] });
  jogaTerreno(e, 'Field of the Dead'); const z = fichas(e); igual(z.length, 1); igual(pt(e, z[0]), [2, 2]); ok(M.temTipo(e, z[0], 'Creature'), 'criatura');
});
prova('Field of the Dead', 'com menos de sete nomes diferentes não cria', () => {
  const e = cena({ campo: terrenos(6, 0, 'Forest'), mao: [[0, 'Field of the Dead']] }); jogaTerreno(e, 'Field of the Dead'); igual(fichas(e).length, 0);
});

// ---------- moer ----------
prova('Aftermath Analyst', 'entra: mói três', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Wastes']], mao: [[0, 'Aftermath Analyst']] }); const g0 = grim(e, 0); joga(e, 'Aftermath Analyst'); igual(g0 - grim(e, 0), 3);
});
prova('Aftermath Analyst', '{3}{G}, sacrifique: todos os terrenos do seu cemitério voltam ao campo virados', () => {
  const e = cena({ campo: [[0, 'Aftermath Analyst'], [0, 'Forest'], ...terrenos(3, 0, 'Wastes')] }); noCemit(e, 'Swamp'); noCemit(e, 'Island'); noCemit(e, 'Lightning Bolt');
  M.avancar(e); ativa(e, 'Aftermath Analyst'); resolveTudo(e);
  for (const n of ['Swamp', 'Island']) { ok(noCampo(e, 0).includes(n), n + ' voltou'); ok(objN(e, 0, n).virada, n + ' virado'); }
  ok(naZona(e, 0, 'cemiterio').includes('Lightning Bolt'), 'Bolt fica'); ok(naZona(e, 0, 'cemiterio').includes('Aftermath Analyst'), 'sacrificado');
});
prova('Skull Prophet', '{T}: {B} ou {G}', () => { const e = cena({ campo: [[0, 'Skull Prophet']] }); ok(tem(pacotes(e, objN(e, 0, 'Skull Prophet')), 'B', 'G'), 'B e G'); });
prova('Skull Prophet', '{T}: mói dois', () => {
  const e = cena({ campo: [[0, 'Skull Prophet']] }); const g0 = grim(e, 0); M.avancar(e); ativa(e, 'Skull Prophet'); resolveTudo(e); igual(g0 - grim(e, 0), 2); ok(objN(e, 0, 'Skull Prophet').virada, 'virado');
});
prova('Sidisi, Brood Tyrant', 'entra: mói três; criatura moída cria Zumbi 2/2', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Forest'], [0, 'Island'], [0, 'Wastes']], mao: [[0, 'Sidisi, Brood Tyrant']] }); noTopo(e, 'Grizzly Bears'); const g0 = grim(e, 0);
  joga(e, 'Sidisi, Brood Tyrant'); igual(g0 - grim(e, 0), 3); const z = fichas(e); igual(z.length, 1); igual(pt(e, z[0]), [2, 2]);
});
prova('Nyx Weaver', 'na sua manutenção: mói dois', () => {
  const e = cena({ campo: [[0, 'Nyx Weaver']] }); andaAte(e, 'compra'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1);
  const g0 = grim(e, 0); andaAte(e, 'manutencao'); andaAte(e, 'compra'); igual(e.turno.ativo, 0); igual(g0 - grim(e, 0), 2);
});
prova('Nyx Weaver', '{1}{B}{G}, exile-a: carta alvo do seu cemitério volta à mão', () => {
  const e = cena({ campo: [[0, 'Nyx Weaver'], [0, 'Swamp'], [0, 'Forest'], [0, 'Wastes']] }); noCemit(e, 'Lightning Bolt');
  M.avancar(e); ativa(e, 'Nyx Weaver'); resolveTudo(e, alvoN(e, 'Lightning Bolt')); ok(naMaoTem(e, 'Lightning Bolt'), 'Bolt na mão'); igual(naZona(e, 0, 'exilio'), ['Nyx Weaver']);
});

// ---------- cemitério ----------
prova('Jarad, Golgari Lich Lord', '+1/+1 por card de criatura no seu cemitério', () => {
  const e = cena({ campo: [[0, 'Jarad, Golgari Lich Lord']] }); noCemit(e, 'Grizzly Bears'); noCemit(e, 'Hill Giant'); noCemit(e, 'Swamp');
  igual(pt(e, objN(e, 0, 'Jarad, Golgari Lich Lord')), [4, 4]);
});
prova('Jarad, Golgari Lich Lord', '{1}{B}{G}, sacrifique outra criatura: cada oponente perde vida igual ao poder dela', () => {
  const e = cena({ campo: [[0, 'Jarad, Golgari Lich Lord'], [0, 'Hill Giant'], [0, 'Swamp'], [0, 'Forest'], [0, 'Wastes']] });
  M.avancar(e); ativa(e, 'Jarad, Golgari Lich Lord'); resolveTudo(e, pega(e, 'Hill Giant')); igual(e.jogs[1].vida, 37); ok(naZona(e, 0, 'cemiterio').includes('Hill Giant'), 'sacrificado');
});
prova('Jarad, Golgari Lich Lord', 'sacrifique um Swamp e um Forest: volta do cemitério à mão', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Forest']] }); noCemit(e, 'Jarad, Golgari Lich Lord');
  M.avancar(e); ativa(e, 'Jarad, Golgari Lich Lord'); resolveTudo(e); ok(naMaoTem(e, 'Jarad, Golgari Lich Lord'), 'na mão'); igual(noCampo(e, 0), [], 'os dois terrenos sacrificados');
});
prova('Wight of the Reliquary', '+1/+1 por card de criatura no seu cemitério', () => {
  const e = cena({ campo: [[0, 'Wight of the Reliquary']] }); noCemit(e, 'Grizzly Bears'); noCemit(e, 'Hill Giant'); noCemit(e, 'Swamp');
  igual(pt(e, objN(e, 0, 'Wight of the Reliquary')), [4, 4]); ok(M.temKw(e, objN(e, 0, 'Wight of the Reliquary'), 'vigilancia'), 'vigilância');
});
prova('Wight of the Reliquary', '{T}, sacrifique outra criatura: busca um terreno e põe no campo virado', () => {
  const e = cena({ campo: [[0, 'Wight of the Reliquary'], [0, 'Llanowar Elves']] }); M.avancar(e); ativa(e, 'Wight of the Reliquary'); resolveTudo(e, pega(e, 'Llanowar Elves'));
  ok(naZona(e, 0, 'cemiterio').includes('Llanowar Elves'), 'Elves sacrificado'); const t = terrenosDe(e); igual(t.length, 1); ok(t[0].virada, 'virado');
});
prova('Tortured Existence', '{B}, descarte um card de criatura: criatura alvo do seu cemitério volta à mão', () => {
  const e = cena({ campo: [[0, 'Tortured Existence'], [0, 'Swamp']], mao: [[0, 'Hill Giant']] }); noCemit(e, 'Grizzly Bears');
  tortura(e); ok(naMaoTem(e, 'Grizzly Bears'), 'Bears na mão'); ok(naZona(e, 0, 'cemiterio').includes('Hill Giant'), 'Hill Giant descartado');
});
prova('Insidious Roots', 'card de criatura sai do seu cemitério: Planta 0/1 e +1/+1 em cada Planta', () => {
  const e = cena({ campo: [[0, 'Insidious Roots'], [0, 'Tortured Existence'], [0, 'Swamp']], mao: [[0, 'Hill Giant']] }); noCemit(e, 'Grizzly Bears');
  tortura(e); const p = fichas(e); igual(p.length, 1); igual(pt(e, p[0]), [1, 2]);
});
prova('Insidious Roots', 'fichas de criatura suas: {T}: mana de qualquer cor', () => {
  const e = cena({ campo: [[0, 'Insidious Roots'], [0, 'Tortured Existence'], [0, 'Swamp']], mao: [[0, 'Hill Giant']] }); noCemit(e, 'Grizzly Bears');
  tortura(e); const p = fichas(e)[0]; p.doente = false; ok(cinco(pacotes(e, p)), 'Planta dá qualquer cor');
});
prova('Kishla Skimmer', 'card sai do seu cemitério no seu turno: compra (uma vez por turno)', () => {
  const e = cena({ campo: [[0, 'Kishla Skimmer'], [0, 'Tortured Existence'], [0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Hill Giant'], [0, 'Colossal Dreadmaw']] }); noCemit(e, 'Grizzly Bears');
  tortura(e); igual(mao(e), 1 + 1 + 1, 'Dreadmaw + Bears + a compra');
  M.avancar(e); ativa(e, 'Tortured Existence'); resolveTudo(e, ou(alvoN(e, 'Hill Giant'), pega(e, 'Colossal Dreadmaw'))); igual(mao(e), 3, 'segunda vez no turno não compra');
});
prova('Kheru Goldkeeper', 'cards saem do seu cemitério no seu turno: cria Tesouro', () => {
  const e = cena({ campo: [[0, 'Kheru Goldkeeper'], [0, 'Tortured Existence'], [0, 'Swamp']], mao: [[0, 'Hill Giant']] }); noCemit(e, 'Grizzly Bears');
  tortura(e); const t = fichas(e); igual(t.length, 1); ok(M.temTipo(e, t[0], 'Artifact'), 'Tesouro'); ok(M.temKw(e, objN(e, 0, 'Kheru Goldkeeper'), 'voar'), 'voa');
});
prova("Teval's Judgment", 'cards saem do seu cemitério: escolhe um modo (compra)', () => {
  const e = cena({ campo: [[0, "Teval's Judgment"], [0, 'Tortured Existence'], [0, 'Swamp']], mao: [[0, 'Hill Giant']] }); noCemit(e, 'Grizzly Bears');
  const ganhou = () => mao(e) - 1 + fichas(e).length;   // a compra, o Tesouro ou o Zumbi
  tortura(e); igual(ganhou(), 1, 'um dos três modos');
});

// ---------- vida / landfall ----------
prova('Ob Nixilis, the Fallen', 'landfall: pode fazer jogador alvo perder 3; se fizer, três +1/+1 nele', () => {
  const e = cena({ campo: [[0, 'Ob Nixilis, the Fallen']], mao: [[0, 'Forest']] }); jogaTerreno(e, 'Forest', ou(sim, alvoJ(1)));
  igual(e.jogs[1].vida, 37); igual(mais1(objN(e, 0, 'Ob Nixilis, the Fallen')), 3);
});
prova('Guardian Project', 'criatura não-ficha entra com nome novo: compra', () => {
  const e = cena({ campo: [[0, 'Guardian Project'], [0, 'Forest'], [0, 'Wastes']], mao: [[0, 'Grizzly Bears']] }); joga(e, 'Grizzly Bears'); igual(mao(e), 1);
});
prova('Guardian Project', 'mesmo nome de outra criatura sua: não compra', () => {
  const e = cena({ campo: [[0, 'Guardian Project'], [0, 'Grizzly Bears'], [0, 'Forest'], [0, 'Wastes']], mao: [[0, 'Grizzly Bears']] }); joga(e, 'Grizzly Bears'); igual(mao(e), 0);
});

// ---------- artefatos ----------
prova('Azorius Signet', '{1}, {T}: {W}{U} (paga Crystalline Sliver com um Wastes)', () => {
  const e = cena({ campo: [[0, 'Azorius Signet'], [0, 'Wastes']], mao: [[0, 'Crystalline Sliver']] }); ok(podeConjurar(e, 'Crystalline Sliver'), 'Signet + Wastes pagam {W}{U}');
  const s = cena({ campo: [[0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Crystalline Sliver']] }); ok(!podeConjurar(s, 'Crystalline Sliver'), 'sem o Signet não');
});
prova('Mox Opal', 'metalcraft: só com três ou mais artefatos', () => {
  const e = cena({ campo: [[0, 'Mox Opal'], [0, 'Ornithopter']] }); ok(!pacotes(e, objN(e, 0, 'Mox Opal')).length, 'dois artefatos: não');
  e.por(0, 'Mind Stone'); ok(cinco(pacotes(e, objN(e, 0, 'Mox Opal'))), 'três: qualquer cor');
});
prova('Ichor Wellspring', 'entra: compra', () => {
  const e = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, 'Ichor Wellspring']] }); joga(e, 'Ichor Wellspring'); igual(mao(e), 1);
});
prova('Krark-Clan Ironworks', 'sacrifique um artefato: {C}{C}', () => {
  const e = cena({ campo: [[0, 'Krark-Clan Ironworks'], [0, 'Ornithopter']] }); manaEsc(e, 'Krark-Clan Ironworks', 'Ornithopter');
  igual(e.jogs[0].reserva.C || 0, 2); ok(naZona(e, 0, 'cemiterio').includes('Ornithopter'), 'sacrificado');
});
prova('Ichor Wellspring', 'vai do campo ao cemitério: compra', () => {
  const e = cena({ campo: [[0, 'Krark-Clan Ironworks'], [0, 'Ichor Wellspring']] }); manaEsc(e, 'Krark-Clan Ironworks', 'Ichor Wellspring'); if (!e.perg) M.avancar(e); resolveTudo(e);
  ok(naZona(e, 0, 'cemiterio').includes('Ichor Wellspring'), 'sacrificado'); igual(mao(e), 1);
});
prova("Ashnod's Altar", 'sacrifique uma criatura: {C}{C}', () => {
  const e = cena({ campo: [[0, "Ashnod's Altar"], [0, 'Grizzly Bears']] }); manaEsc(e, "Ashnod's Altar", 'Grizzly Bears');
  igual(e.jogs[0].reserva.C || 0, 2); ok(naZona(e, 0, 'cemiterio').includes('Grizzly Bears'), 'sacrificado');
});
prova('Breya, Etherium Shaper', 'entra: duas fichas Tóptero 1/1 artefato voadoras', () => {
  const e = cena({ campo: ['Plains', 'Island', 'Swamp', 'Mountain'].map(n => [0, n]), mao: [[0, 'Breya, Etherium Shaper']] }); joga(e, 'Breya, Etherium Shaper');
  const t = fichas(e); igual(t.length, 2); ok(t.every((o: any) => M.temTipo(e, o, 'Artifact') && M.temKw(e, o, 'voar') && M.poder(e, o) === 1 && M.resistencia(e, o) === 1), 'Tópteros 1/1 voadores');
});
const breya = (m: number, alvo = (_e: any) => (_p: any) => -1) => {
  const e = cena({ campo: [[0, 'Breya, Etherium Shaper'], [0, 'Ornithopter'], [0, 'Mox Opal'], ...terrenos(2, 0, 'Wastes'), [1, 'Hill Giant']] });
  M.avancar(e); ativa(e, 'Breya, Etherium Shaper'); resolveTudo(e, ou((p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1, alvo(e), pega(e, 'Ornithopter'), pega(e, 'Mox Opal')));
  ok(naZona(e, 0, 'cemiterio').includes('Ornithopter') && naZona(e, 0, 'cemiterio').includes('Mox Opal'), 'os dois sacrificados'); return e;
};
prova('Breya, Etherium Shaper', '{2}, sacrifique dois artefatos: você ganha 5 de vida', () => { igual(breya(2).jogs[0].vida, 45); });
prova('Breya, Etherium Shaper', '{2}, sacrifique dois artefatos: 3 de dano no jogador alvo', () => { const e = breya(0, () => alvoJ(1)); igual(e.jogs[1].vida, 37); igual(e.jogs[0].vida, 40); });
prova('Breya, Etherium Shaper', '{2}, sacrifique dois artefatos: criatura alvo −4/−4 (Hill Giant 3/3 morre)', () => {
  const e = breya(1, (x: any) => alvoN(x, 'Hill Giant', 1)); ok(!noCampo(e, 1).includes('Hill Giant'), 'Hill Giant morreu');
});

// ---------- mágicas ----------
prova('Will of the Sultai', 'X marcadores +1/+1 em criatura alvo (X = seus terrenos) e atropelar', () => {
  const e = cena({ campo: [[0, 'Forest'], ...terrenos(4, 0, 'Wastes'), [0, 'Grizzly Bears']], mao: [[0, 'Will of the Sultai']] });
  joga(e, 'Will of the Sultai', ou((p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === 1) : -1, alvoN(e, 'Grizzly Bears')));
  const b = objN(e, 0, 'Grizzly Bears'); igual(mais1(b), 5); ok(M.temKw(e, b, 'atropelar'), 'atropelar');
});

// ---------- Gilded Goose no plano automático (WRAITHSEER, conserto-lacunas-1 @ bfcbf542) ----------
prova('Gilded Goose', '{T}, sacrifique uma Comida: mana de qualquer cor — paga a mágica sozinha (plano automático)', () => {
  const e = cena({ campo: [[0, 'Gilded Goose'], ...terrenos(2, 0, 'Forest')], mao: [[0, 'Lightning Bolt'], [0, 'Plains']] });
  ok(!podeConjurar(e, 'Lightning Bolt'), 'sem Comida o Bolt não aparece');
  ativa(e, 'Gilded Goose', 0); resolveTudo(e); igual(fichas(e).map((o: any) => o.n), ['Food']); objN(e, 0, 'Gilded Goose').virada = false;
  e.perg = null as any; ok(podeConjurar(e, 'Lightning Bolt'), 'Goose + Comida pagam {R}');
  conj(e, 'Lightning Bolt'); resolveTudo(e, alvoJ(1)); igual(e.jogs[1].vida, 37); igual(fichas(e).length, 0, 'a Comida foi sacrificada');
});

// ---------- dano excedente / fora de combate (conserto-lacunas-1 @ 7d3aa4ef) ----------
const tesouros = (e: any) => fichas(e).filter((o: any) => M.temTipo(e, o, 'Artifact')).length;
prova('Magmatic Galleon', 'entra: 5 de dano em criatura alvo de oponente; o excesso dá um Tesouro', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Mountain'), ...terrenos(3, 0, 'Wastes'), [1, 'Hill Giant']], mao: [[0, 'Magmatic Galleon']] });
  joga(e, 'Magmatic Galleon', alvoN(e, 'Hill Giant', 1)); ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'), 'Hill Giant morreu'); igual(tesouros(e), 1);
});
prova('Magmatic Galleon', 'dano fora de combate sem excesso não dá Tesouro; com excesso dá', () => {
  const e = cena({ campo: [[0, 'Magmatic Galleon'], ...terrenos(2, 0, 'Mountain'), [1, 'Hill Giant'], [1, 'Grizzly Bears']], mao: [[0, 'Lightning Bolt'], [0, 'Lightning Bolt']] });
  joga(e, 'Lightning Bolt', alvoN(e, 'Hill Giant', 1)); ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'), '3 em 3/3 mata'); igual(tesouros(e), 0, 'sem excesso');
  joga(e, 'Lightning Bolt', alvoN(e, 'Grizzly Bears', 1)); igual(tesouros(e), 1, '3 em 2/2: 1 de excesso');
});
prova('Niv-Mizzet, Visionary', 'fonte sua causa dano fora de combate a oponente: compra essa quantidade', () => {
  const e = cena({ campo: [[0, 'Niv-Mizzet, Visionary'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt']] }); joga(e, 'Lightning Bolt', alvoJ(1));
  igual(e.jogs[1].vida, 37); igual(mao(e), 3);
});
prova('Niv-Mizzet, Visionary', 'dano de combate não compra', () => {
  const e = cena({ campo: [[0, 'Niv-Mizzet, Visionary']] });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Niv-Mizzet, Visionary')); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1);
  igual(e.jogs[1].vida, 35); igual(mao(e), 0);
});
prova('Magmatic Galleon', 'várias criaturas de oponente com excesso na mesma ação: um Tesouro só; a sua não conta', () => {
  const e = cena({ campo: [[0, 'Magmatic Galleon'], [0, 'Mountain'], ...terrenos(8, 0, 'Wastes'), [0, 'Llanowar Elves'], [1, 'Hill Giant'], [1, 'Grizzly Bears']], mao: [[0, 'Blasphemous Act']] });
  joga(e, 'Blasphemous Act'); ok(!noCampo(e, 1).includes('Hill Giant') && !noCampo(e, 1).includes('Grizzly Bears'), 'as duas morreram'); igual(tesouros(e), 1);
});
prova('Magmatic Galleon', 'excesso na sua própria criatura não dá Tesouro', () => {
  const e = cena({ campo: [[0, 'Magmatic Galleon'], [0, 'Mountain'], [0, 'Llanowar Elves']], mao: [[0, 'Lightning Bolt']] });
  joga(e, 'Lightning Bolt', alvoN(e, 'Llanowar Elves', 0)); ok(naZona(e, 0, 'cemiterio').includes('Llanowar Elves'), 'Elves morreu'); igual(tesouros(e), 0);
});
