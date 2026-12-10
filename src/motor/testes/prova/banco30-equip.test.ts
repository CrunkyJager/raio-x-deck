// src/motor/testes/prova/banco30-equip.test.ts — T69 lote 10: banco de 30, deck de equipamentos (Cloud) — equipamentos,
// terrenos e criaturas que giram em torno deles. O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, andaAte, respE, podeConjurar, conj } from './ajuda';

const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => {
  ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar');
  andaAte(e, 'principal2', semBloqueio(f));
};
const W = (n: number) => terrenos(n, 0, 'Wastes');
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
// equipar é a última habilidade ativada oferecida (a Shadowspear tem a de {1} antes)
const equipa = (e: any, eq: string, alvo: string) => { M.avancar(e); ok(e.perg, 'sem pergunta'); const k = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === eq).length - 1; ativa(e, eq, Math.max(0, k)); resolveTudo(e, alvoN(e, alvo)); };
const fonte = (e: any, o: any) => { o.virada = false; return M.fontesDeMana(e, 0).find((x: any) => x.id === o.id); };
const cores = (e: any, n: string) => fonte(e, objN(e, 0, n)).pacotes.map((p: any) => Object.keys(p).filter(k => p[k]).join());
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); return objN(e, 0, n); };
const FAM = 'fonte de mana com custo ou efeito extra não entra no pagamento (mesma família do Gruul Signet / Talisman)';

// ---------- equipamentos ----------
prova('Behemoth Sledge', 'equipada +2/+2, atropelar e vínculo com a vida; equipar {3}', () => {
  const e = cena({ campo: [[0, 'Behemoth Sledge'], ...W(3), [0, 'Grizzly Bears']] }); equipa(e, 'Behemoth Sledge', 'Grizzly Bears');
  const b = objN(e, 0, 'Grizzly Bears'); igual(pt(e, b), [4, 4]); ok(M.temKw(e, b, 'atropelar') && M.temKw(e, b, 'vinculoVida'), 'kw');
});
prova('Blackblade Reforged', '+1/+1 por terreno seu; equipar lendária {3}', () => {
  const e = cena({ campo: [[0, 'Blackblade Reforged'], ...W(3), [0, 'Sram, Senior Edificer']] }); equipa(e, 'Blackblade Reforged', 'Sram, Senior Edificer');
  igual(pt(e, objN(e, 0, 'Sram, Senior Edificer')), [5, 5]);
});
prova("Champion's Helm", '+2/+2; lendária equipada tem resistência a magia; equipar {1}', () => {
  const e = cena({ campo: [[0, "Champion's Helm"], ...W(1), [0, 'Sram, Senior Edificer']] }); equipa(e, "Champion's Helm", 'Sram, Senior Edificer');
  const i = objN(e, 0, 'Sram, Senior Edificer'); igual(pt(e, i), [4, 4]); ok(M.temKw(e, i, 'antimagia'), 'lendária com antimagia');
  const f = cena({ campo: [[0, "Champion's Helm"], ...W(1), [0, 'Grizzly Bears']] }); equipa(f, "Champion's Helm", 'Grizzly Bears');
  ok(!M.temKw(f, objN(f, 0, 'Grizzly Bears'), 'antimagia'), 'não lendária sem antimagia');
});
prova('Colossus Hammer', '+10/+10 e perde voar; equipar {8}', () => {
  const e = cena({ campo: [[0, 'Colossus Hammer'], ...W(8), [0, 'Serra Angel']] }); equipa(e, 'Colossus Hammer', 'Serra Angel');
  const s = objN(e, 0, 'Serra Angel'); igual(pt(e, s), [14, 14]); ok(!M.temKw(e, s, 'voar'), 'perdeu voar');
});
prova('Darksteel Plate', 'indestrutível; a equipada tem indestrutível; equipar {2}', () => {
  const e = cena({ campo: [[0, 'Darksteel Plate'], ...W(2), [0, 'Grizzly Bears']] }); ok(M.temKw(e, objN(e, 0, 'Darksteel Plate'), 'indestrutivel'), 'ela mesma');
  equipa(e, 'Darksteel Plate', 'Grizzly Bears'); ok(M.temKw(e, objN(e, 0, 'Grizzly Bears'), 'indestrutivel'), 'equipada');
});
prova('Hammer of Nazahn', 'ao entrar, pode prender em criatura sua; +2/+0 e indestrutível', () => {
  const e = cena({ campo: [...W(4), [0, 'Grizzly Bears']], mao: [[0, 'Hammer of Nazahn']] }); joga(e, 'Hammer of Nazahn', ou(sim, alvoN(e, 'Grizzly Bears')));
  const b = objN(e, 0, 'Grizzly Bears'); igual(pt(e, b), [4, 2]); ok(M.temKw(e, b, 'indestrutivel'), 'indestrutível');
});
prova('Hammer of Nazahn', 'outro Equipamento que entra também pode ser preso', () => {
  const e = cena({ campo: [[0, 'Hammer of Nazahn'], ...W(1), [0, 'Grizzly Bears']], mao: [[0, 'Shadowspear']] }); joga(e, 'Shadowspear', ou(sim, alvoN(e, 'Grizzly Bears')));
  igual(pt(e, objN(e, 0, 'Grizzly Bears')), [3, 3]);
});
prova('Shadowspear', '+1/+1, atropelar e vínculo; equipar {2}', () => {
  const e = cena({ campo: [[0, 'Shadowspear'], ...W(2), [0, 'Grizzly Bears']] }); equipa(e, 'Shadowspear', 'Grizzly Bears');
  const b = objN(e, 0, 'Grizzly Bears'); igual(pt(e, b), [3, 3]); ok(M.temKw(e, b, 'atropelar') && M.temKw(e, b, 'vinculoVida'), 'kw');
});
prova('Shadowspear', '{1}: permanentes dos oponentes perdem indestrutível até o fim do turno', () => {
  const e = cena({ campo: [[0, 'Shadowspear'], ...W(1), [1, 'Darksteel Myr']] }); ok(M.temKw(e, objN(e, 1, 'Darksteel Myr'), 'indestrutivel'), 'antes');
  M.avancar(e); ativa(e, 'Shadowspear', 0);   // com 1 terreno só a de {1} cabe (equipar pede {2}) resolveTudo(e); ok(!M.temKw(e, objN(e, 1, 'Darksteel Myr'), 'indestrutivel'), 'perdeu');
});
prova('Sword of Feast and Famine', '+2/+2; dano de combate ao jogador: ele descarta e você desvira seus terrenos', () => {
  const e = cena({ campo: [[0, 'Sword of Feast and Famine'], ...W(2), [0, 'Grizzly Bears']], mao: [[1, 'Island']] });
  equipa(e, 'Sword of Feast and Famine', 'Grizzly Bears'); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [4, 4]);
  ok(e.campo.some((id: number) => e.objs[id].n === 'Wastes' && e.objs[id].virada), 'pagou o equipar');
  ataca(e, ['Grizzly Bears']); igual(e.jogs[1].vida, 36); igual(mao(e, 1), 0);
  ok(!e.campo.some((id: number) => e.objs[id].n === 'Wastes' && e.objs[id].virada), 'desvirou os terrenos');
});
prova('Sword of Feast and Famine', 'proteção contra preto e verde', () => {
  const e = cena({ campo: [[0, 'Sword of Feast and Famine'], ...W(2), [0, 'Grizzly Bears']] }); equipa(e, 'Sword of Feast and Famine', 'Grizzly Bears');
  const b = objN(e, 0, 'Grizzly Bears'); ok(M.protegeDe(e, b, { cores: 'G' }) && M.protegeDe(e, b, { cores: 'B' }) && !M.protegeDe(e, b, { cores: 'R' }), 'G e B');
});
prova('Sword of the Animist', '+1/+1; ao atacar, busca terreno básico e põe virado', () => {
  const e = cena({ campo: [[0, 'Sword of the Animist'], ...W(2), [0, 'Grizzly Bears']] });   // o grimório da cena é de Wastes (básico)
  equipa(e, 'Sword of the Animist', 'Grizzly Bears'); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [3, 3]);
  ataca(e, ['Grizzly Bears'], sim); const w = e.campo.filter((id: number) => e.objs[id].ctrl === 0 && e.objs[id].n === 'Wastes');
  igual(w.length, 3, 'um básico a mais'); igual(e.jogs[1].vida, 37);
});
prova("Conqueror's Flail", '+1/+1 por cor entre suas permanentes', () => {
  const e = cena({ campo: [[0, "Conqueror's Flail"], ...W(2), [0, 'Grizzly Bears'], [0, 'Sram, Senior Edificer']] }); equipa(e, "Conqueror's Flail", 'Grizzly Bears');
  igual(pt(e, objN(e, 0, 'Grizzly Bears')), [4, 4]);
});
prova("Hero's Blade", '+3/+2; lendária sua que entra: pode prender nela', () => {
  const e = cena({ campo: [[0, "Hero's Blade"], [0, 'Plains'], [0, 'Wastes']], mao: [[0, 'Sram, Senior Edificer']] }); joga(e, 'Sram, Senior Edificer', sim);
  igual(pt(e, objN(e, 0, 'Sram, Senior Edificer')), [5, 4]);
});

// ---------- terrenos ----------
for (const [t, c] of [['Forest', 'G'], ['Mountain', 'R'], ['Plains', 'W']] as const)
  prova(t, `{T}: {${c}}`, () => { const e = cena({ campo: [[0, t]] }); igual(cores(e, t), [c]); });
prova('Furycalm Snarl', 'revela Montanha ou Planície da mão para entrar desvirado', () => {
  const e = cena({ mao: [[0, 'Furycalm Snarl']] }); ok(jogaTerreno(e, 'Furycalm Snarl', sim).virada, 'virado');
  const f = cena({ mao: [[0, 'Furycalm Snarl'], [0, 'Plains']] }); ok(!jogaTerreno(f, 'Furycalm Snarl', sim).virada, 'desvirado');
});
prova('Rugged Prairie', '{R/W}, {T}: {W}{W} (Montanha + Prairie pagam {W}{W})', () => {
  const e = cena({ campo: [[0, 'Rugged Prairie'], [0, 'Mountain']], mao: [[0, 'Puresteel Paladin']] }); ok(podeConjurar(e, 'Puresteel Paladin'), 'WW');
});
prova('Fire-Lit Thicket', '{R/G}, {T}: {G}{G} (Montanha + Thicket pagam {1}{G})', () => {
  const e = cena({ campo: [[0, 'Fire-Lit Thicket'], [0, 'Mountain']], mao: [[0, 'Grizzly Bears']] }); ok(podeConjurar(e, 'Grizzly Bears'), 'G');
});
prova('Sunscorched Divide', '{1}, {T}: {R}{W} (paga Boros Charm com um Wastes)', () => {
  const e = cena({ campo: [[0, 'Sunscorched Divide'], [0, 'Wastes']], mao: [[0, 'Boros Charm']] }); ok(podeConjurar(e, 'Boros Charm'), 'R W');
});
prova('Sungrass Prairie', '{1}, {T}: {G}{W} (paga Jukai Naturalist com um Wastes)', () => {
  const e = cena({ campo: [[0, 'Sungrass Prairie'], [0, 'Wastes']], mao: [[0, 'Jukai Naturalist']] }); ok(podeConjurar(e, 'Jukai Naturalist'), 'G W');
});
prova('Mossfire Valley', "{1}, {T}: {R}{G} (paga Goblin Anarchomancer com um Wastes)", () => {
  const e = cena({ campo: [[0, 'Mossfire Valley'], [0, 'Wastes']], mao: [[0, "Goblin Anarchomancer"]] }); ok(podeConjurar(e, "Goblin Anarchomancer"), 'R G');
});
prova('Brushland', '{T}: {G} ou {W} com 1 de dano (paga Sram com um Wastes)', () => {
  const e = cena({ campo: [[0, 'Brushland'], [0, 'Wastes']], mao: [[0, 'Sram, Senior Edificer']] }); ok(podeConjurar(e, 'Sram, Senior Edificer'), 'W');
});
reprovada('Spire of Industry', '{T}, 1 de vida: qualquer cor se você controla artefato (paga Sram com um Wastes)', 'com Shadowspear no campo, fontesDeMana mostra a habilidade k=1 com as 5 cores, mas o Sram ({1}{W}) não aparece para conjurar com Spire + Wastes (custo de vida na mana não entra no pagamento?)', () => {
  const e = cena({ campo: [[0, 'Spire of Industry'], [0, 'Wastes'], [0, 'Shadowspear']], mao: [[0, 'Sram, Senior Edificer']] }); ok(podeConjurar(e, 'Sram, Senior Edificer'), 'W com artefato');
  const f = cena({ campo: [[0, 'Spire of Industry'], [0, 'Wastes']], mao: [[0, 'Sram, Senior Edificer']] }); ok(!podeConjurar(f, 'Sram, Senior Edificer'), 'sem artefato só {C}');
});
prova("Slayers' Stronghold", '{R}{W}, {T}: criatura alvo +2/+0, vigilância e pressa até o fim do turno', () => {
  const e = cena({ campo: [[0, "Slayers' Stronghold"], [0, 'Mountain'], [0, 'Plains'], [0, 'Grizzly Bears', { doente: true }]] });
  M.avancar(e); ativa(e, "Slayers' Stronghold"); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  const b = objN(e, 0, 'Grizzly Bears'); igual(pt(e, b), [4, 2]); ok(M.temKw(e, b, 'vigilancia') && M.temKw(e, b, 'pressa'), 'kw');
});

// ---------- criaturas ----------
prova('Puresteel Paladin', 'Equipamento seu entra: pode comprar 1', () => {
  const e = cena({ campo: [[0, 'Puresteel Paladin'], ...W(1)], mao: [[0, 'Shadowspear']] }); joga(e, 'Shadowspear', sim); igual(mao(e), 1);
});
reprovada('Puresteel Paladin', 'metalurgia: com 3+ artefatos, equipar custa {0}', 'com Paladin + Shadowspear + Mind Stone + Sol Ring (4 artefatos) e nenhum terreno, o equipar {0} não é oferecido (vai direto ao ataque)', () => {
  const e = cena({ campo: [[0, 'Puresteel Paladin'], [0, 'Shadowspear'], [0, 'Mind Stone', { virada: true }], [0, 'Sol Ring', { virada: true }]] });
  equipa(e, 'Shadowspear', 'Puresteel Paladin'); igual(pt(e, objN(e, 0, 'Puresteel Paladin')), [3, 3]);
});
prova('Sram, Senior Edificer', 'conjurar Aura, Equipamento ou Veículo: compra 1', () => {
  const e = cena({ campo: [[0, 'Sram, Senior Edificer'], ...W(1)], mao: [[0, 'Shadowspear']] }); joga(e, 'Shadowspear'); igual(mao(e), 1);
});
prova('Stoneforge Mystic', 'ao entrar, busca Equipamento e põe na mão', () => {
  const e = cena({ campo: [[0, 'Plains'], ...W(1)], mao: [[0, 'Stoneforge Mystic']] }); e.por(0, 'Colossus Hammer', { zona: 'grimorio' });
  joga(e, 'Stoneforge Mystic', sim); igual(naZona(e, 0, 'mao'), ['Colossus Hammer']);
});
prova('Stoneforge Mystic', '{1}{W}, {T}: põe Equipamento da mão no campo', () => {
  const e = cena({ campo: [[0, 'Stoneforge Mystic'], [0, 'Plains'], ...W(1)], mao: [[0, 'Colossus Hammer']] });
  M.avancar(e); ativa(e, 'Stoneforge Mystic'); resolveTudo(e, ou(sim, (p: any) => p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Colossus Hammer')));
  ok(noCampo(e, 0).includes('Colossus Hammer'), 'no campo'); igual(mao(e), 0);
});
prova('Danitha Capashen, Paragon', 'iniciativa, vigilância, vínculo; Aura e Equipamento custam {1} a menos', () => {
  const e = cena({ campo: [[0, 'Danitha Capashen, Paragon']], mao: [[0, 'Shadowspear']] }); const d = objN(e, 0, 'Danitha Capashen, Paragon');
  ok(M.temKw(e, d, 'primeiroAtaque') && M.temKw(e, d, 'vigilancia') && M.temKw(e, d, 'vinculoVida'), 'kw'); ok(podeConjurar(e, 'Shadowspear'), 'Shadowspear de graça');
});
prova('Bastion Protector', 'criaturas comandante suas +2/+2 e indestrutível', () => {
  const e = cena({ cmd: ['Sram, Senior Edificer'], campo: [[0, 'Bastion Protector'], [0, 'Grizzly Bears']] }); const i = e.por(0, 'Sram, Senior Edificer'); i.cmd = true;
  igual(pt(e, i), [4, 4]); ok(M.temKw(e, i, 'indestrutivel'), 'indestrutível'); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [2, 2]);
});
reprovada('Akiri, Fearless Voyager', 'atacar um jogador com criatura equipada: compra 1', 'ataquei o oponente com o urso equipado (Shadowspear, 3/3, 3 de dano) e não comprei: mão 0', () => {
  const e = cena({ campo: [[0, 'Akiri, Fearless Voyager'], [0, 'Shadowspear'], ...W(2), [0, 'Grizzly Bears']] }); equipa(e, 'Shadowspear', 'Grizzly Bears');
  const m0 = mao(e); ataca(e, ['Grizzly Bears']); igual(mao(e), m0 + 1);
});

// ---------- mágicas ----------
prova('Path to Exile', 'exila criatura alvo; o controlador pode buscar básico virado', () => {
  const e = cena({ campo: [[0, 'Plains'], [1, 'Grizzly Bears']], mao: [[0, 'Path to Exile']] });   // grimório da cena: Wastes (básico)
  joga(e, 'Path to Exile', ou(alvoN(e, 'Grizzly Bears'), sim)); igual(naZona(e, 1, 'exilio'), ['Grizzly Bears']);
  const t = noCampo(e, 1); igual(t, ['Wastes'], 'básico para o oponente'); ok(objN(e, 1, 'Wastes').virada, 'virado');
});
prova("Sigarda's Aid", 'Equipamento seu entra: pode prender em criatura sua', () => {
  const e = cena({ campo: [[0, "Sigarda's Aid"], ...W(1), [0, 'Grizzly Bears']], mao: [[0, 'Shadowspear']] }); joga(e, 'Shadowspear', ou(sim, alvoN(e, 'Grizzly Bears')));
  igual(pt(e, objN(e, 0, 'Grizzly Bears')), [3, 3]);
});
prova('Forge Anew', 'ao entrar, devolve Equipamento do cemitério ao campo; primeiro equipar do turno custa {0}', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), [0, 'Grizzly Bears']], mao: [[0, 'Forge Anew']] }); e.por(0, 'Colossus Hammer', { zona: 'cemiterio' });
  joga(e, 'Forge Anew', alvoN(e, 'Colossus Hammer')); ok(noCampo(e, 0).includes('Colossus Hammer'), 'voltou');
  equipa(e, 'Colossus Hammer', 'Grizzly Bears'); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [12, 12]);
});
prova('Austere Command', 'escolhe dois: destrói artefatos e criaturas de VM 3 ou menos', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Plains'), [1, 'Sol Ring'], [1, 'Grizzly Bears'], [1, 'Serra Angel'], [1, 'Smothering Tithe']], mao: [[0, 'Austere Command']] });
  let n = 0; joga(e, 'Austere Command', (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === (n++ ? 2 : 0)) : -1);   // modos 0 (artefatos) e 2 (VM ≤ 3)
  igual(noCampo(e, 1).sort(), ['Serra Angel', 'Smothering Tithe']);
});
