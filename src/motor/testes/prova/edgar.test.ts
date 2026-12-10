// src/motor/testes/prova/edgar.test.ts — T69: deck de exemplo do Edgar Markov, jogadas de verdade.
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas.
import { prova, reprovada, cena, M, ok, igual, conj, ativa, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, andaAte, respE, mais1, podeConjurar } from './ajuda';

const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => {
  ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar');
  andaAte(e, 'principal2', semBloqueio(f));
};
const sw = (n: number) => terrenos(n, 0, 'Swamp'), pl = (n: number) => terrenos(n, 0, 'Plains'), mt = (n: number) => terrenos(n, 0, 'Mountain');
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const vamp = (n = 'Vampire of the Dire Moon') => [0, n];
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const fonte = (e: any, o: any) => { o.virada = false; return M.fontesDeMana(e, 0).find((x: any) => x.id === o.id); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); return objN(e, 0, n); };
const bolt = (e: any, alvo: string, f = (_p: any) => -1) => { e.perg = null; e.por(0, 'Mountain'); e.por(0, 'Lightning Bolt', { zona: 'mao' }); joga(e, 'Lightning Bolt', ou(alvoN(e, alvo), f)); };
const pagar = (p: any) => p.tipo === 'aMenosQue' ? p.ops.findIndex((o: any) => o.a === 'pagar') : -1;
const FAM = 'fonte de mana com custo ou efeito extra não entra no pagamento (mesma família do Gruul Signet / Talisman)';

prova('Edgar Markov', 'iniciativa e pressa; ao atacar +1/+1 em cada Vampiro seu', () => {
  const e = cena({ campo: [[0, 'Edgar Markov', { doente: true }], vamp()] }); const g = objN(e, 0, 'Edgar Markov');
  ok(M.temKw(e, g, 'primeiroAtaque') && M.temKw(e, g, 'pressa'), 'kw'); ataca(e, ['Edgar Markov']);
  igual([mais1(g), mais1(objN(e, 0, 'Vampire of the Dire Moon'))], [1, 1]);
});
prova('Edgar Markov', 'eminência: no campo, conjurar outro Vampiro cria Vampiro 1/1', () => {
  const e = cena({ campo: [[0, 'Edgar Markov'], ...sw(1)], mao: [[0, 'Vampire of the Dire Moon']] }); joga(e, 'Vampire of the Dire Moon'); igual(fichas(e).length, 1);
});
prova('Blade of the Bloodchief', 'criatura morre: +1/+1 na equipada (+2 se Vampiro)', () => {
  const e = cena({ campo: [[0, 'Blade of the Bloodchief'], [0, 'Wastes'], vamp(), [1, 'Grizzly Bears']], mao: [[0, 'Swamp']] });
  M.avancar(e); ativa(e, 'Blade of the Bloodchief'); resolveTudo(e, alvoN(e, 'Vampire of the Dire Moon')); bolt(e, 'Grizzly Bears');
  igual(mais1(objN(e, 0, 'Vampire of the Dire Moon')), 2);
});
prova("Herald's Horn", 'criatura do tipo escolhido custa {1} a menos', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Wastes'), ...sw(1)], mao: [[0, "Herald's Horn"], [0, 'Legion Lieutenant']] });
  joga(e, "Herald's Horn", (p: any) => p.tipo !== 'acao' && p.ops.some((o: any) => JSON.stringify(o).includes('Vampire')) ? p.ops.findIndex((o: any) => JSON.stringify(o).includes('"Vampire"')) : -1);
  e.por(0, 'Plains'); ok(podeConjurar(e, 'Legion Lieutenant'), '{W}{B} → {W}? (custo genérico 0: só as cores) ');
});
reprovada('Orzhov Signet', '{1}, {T}: {W}{B} (paga Legion Lieutenant)', FAM, () => { const e = cena({ campo: [[0, 'Orzhov Signet'], [0, 'Wastes']], mao: [[0, 'Legion Lieutenant']] }); ok(podeConjurar(e, 'Legion Lieutenant'), 'W B'); });
reprovada('Rakdos Signet', '{1}, {T}: {B}{R} (paga Vampire Socialite)', FAM, () => { const e = cena({ campo: [[0, 'Rakdos Signet'], [0, 'Wastes']], mao: [[0, 'Vampire Socialite']] }); ok(podeConjurar(e, 'Vampire Socialite'), 'B R'); });
reprovada('Talisman of Hierarchy', '{T}: {W}/{B} com 1 de dano (paga Vampire of the Dire Moon)', FAM, () => { const e = cena({ campo: [[0, 'Talisman of Hierarchy']], mao: [[0, 'Vampire of the Dire Moon']] }); ok(podeConjurar(e, 'Vampire of the Dire Moon'), 'B'); });
reprovada('Caves of Koilos', '{T}: {W}/{B} com 1 de dano (paga Vampire of the Dire Moon)', FAM, () => { const e = cena({ campo: [[0, 'Caves of Koilos']], mao: [[0, 'Vampire of the Dire Moon']] }); ok(podeConjurar(e, 'Vampire of the Dire Moon'), 'B'); });
prova("Vanquisher's Banner", 'tipo escolhido +1/+1; conjurar criatura do tipo: compra 1', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Wastes'), ...sw(1), vamp()], mao: [[0, "Vanquisher's Banner"], [0, 'Vampire of the Dire Moon']] });
  joga(e, "Vanquisher's Banner", (p: any) => p.tipo !== 'acao' && p.ops.some((o: any) => JSON.stringify(o).includes('Vampire')) ? p.ops.findIndex((o: any) => JSON.stringify(o).includes('"Vampire"')) : -1);
  igual(pt(e, objN(e, 0, 'Vampire of the Dire Moon')), [2, 2]); joga(e, 'Vampire of the Dire Moon'); igual(mao(e), 1);
});
for (const t of ['Blood Crypt', 'Godless Shrine', 'Sacred Foundry'])
  prova(t, 'pode pagar 2 de vida para entrar desvirado', () => { const e = cena({ mao: [[0, t]] }); const o = jogaTerreno(e, t, pagar); ok(!o.virada && e.jogs[0].vida === 38, 'pagou'); });
for (const [t, pede] of [['Bloodstained Mire', 'Swamp'], ['Marsh Flats', 'Plains']] as const)
  prova(t, '{T}, 1 de vida, sacrifica: busca terreno do tipo e põe no campo', () => {
    const e = cena({ campo: [[0, t]], mao: [[0, 'Forest']] }); e.por(0, pede, { zona: 'grimorio' });
    M.avancar(e); ativa(e, t); resolveTudo(e); igual(noCampo(e, 0), [pede]); igual(e.jogs[0].vida, 39);
  });
reprovada('Bojuka Bog', 'entra virado; exila o cemitério do jogador alvo', 'mirando o oponente, o Grizzly Bears continua no cemitério dele (exilar todos com dono: "alvo")', () => {
  const e = cena({ mao: [[0, 'Bojuka Bog']] }); e.por(1, 'Grizzly Bears', { zona: 'cemiterio' }); const o = jogaTerreno(e, 'Bojuka Bog', alvoJ(1)); ok(o.virada, 'virado'); igual(naZona(e, 1, 'exilio'), ['Grizzly Bears']);
});
prova('Dragonskull Summit', 'entra virado a menos que Pântano ou Montanha', () => {
  const e = cena({ mao: [[0, 'Dragonskull Summit']] }); ok(jogaTerreno(e, 'Dragonskull Summit').virada, 'virado');
  const f = cena({ campo: sw(1), mao: [[0, 'Dragonskull Summit']] }); ok(!jogaTerreno(f, 'Dragonskull Summit').virada, 'desvirado');
});
prova('Isolated Chapel', 'entra virado a menos que Planície ou Pântano', () => {
  const e = cena({ mao: [[0, 'Isolated Chapel']] }); ok(jogaTerreno(e, 'Isolated Chapel').virada, 'virado');
  const f = cena({ campo: pl(1), mao: [[0, 'Isolated Chapel']] }); ok(!jogaTerreno(f, 'Isolated Chapel').virada, 'desvirado');
});
for (const t of ['Luxury Suite', 'Vault of Champions'])
  prova(t, 'entra virado a menos que 2+ oponentes', () => {
    const e = cena({ mao: [[0, t]] }); ok(jogaTerreno(e, t).virada, 'virado'); const f = cena({ jogs: 3, mao: [[0, t]] }); ok(!jogaTerreno(f, t).virada, 'desvirado');
  });
prova('Nomad Outpost', 'entra virado; {R}, {W} ou {B}', () => { const e = cena({ mao: [[0, 'Nomad Outpost']] }); const o = jogaTerreno(e, 'Nomad Outpost'); ok(o.virada, 'virado'); igual(fonte(e, o).pacotes.length, 3); });
prova('Savai Triome', 'entra virado; {R}, {W} ou {B}', () => { const e = cena({ mao: [[0, 'Savai Triome']] }); const o = jogaTerreno(e, 'Savai Triome'); ok(o.virada, 'virado'); igual(fonte(e, o).pacotes.length, 3); });
prova('Exotic Orchard', 'mana de uma cor que terreno de oponente produz', () => {
  const e = cena({ campo: [[0, 'Exotic Orchard'], [1, 'Island']] }); igual(fonte(e, objN(e, 0, 'Exotic Orchard')).pacotes.map((p: any) => Object.keys(p).filter(k => p[k]).join()), ['U']);
});
prova('Vault of the Archangel', '{2}{W}{B}, {T}: suas criaturas ganham toque mortífero e vínculo', () => {
  const e = cena({ campo: [[0, 'Vault of the Archangel'], ...pl(2), ...sw(2), [0, 'Grizzly Bears']], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Vault of the Archangel', e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Vault of the Archangel').length - 1); resolveTudo(e);
  const b = objN(e, 0, 'Grizzly Bears'); ok(M.temKw(e, b, 'toqueMortifero') && M.temKw(e, b, 'vinculoVida'), 'kw');
});
prova('Blood Artist', 'ele ou outra criatura morre: jogador alvo perde 1, você ganha 1', () => {
  const e = cena({ campo: [[0, 'Blood Artist'], [1, 'Grizzly Bears']] }); bolt(e, 'Grizzly Bears', alvoJ(1)); igual([e.jogs[1].vida, e.jogs[0].vida], [39, 41]);
});
prova('Bloodletter of Aclazotz', 'no seu turno oponente perde o dobro', () => {
  const e = cena({ campo: [[0, 'Bloodletter of Aclazotz']] }); bolt(e, '', alvoJ(1)); igual(e.jogs[1].vida, 34);
});
prova('Bloodline Keeper', 'voar; {T}: Vampiro 2/2 voador', () => {
  const e = cena({ campo: [[0, 'Bloodline Keeper']], mao: [[0, 'Forest']] }); M.avancar(e); ativa(e, 'Bloodline Keeper'); resolveTudo(e);
  const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [2, 2]); ok(M.temKw(e, f[0], 'voar'), 'voa');
});
prova('Bloodthirsty Conqueror', 'oponente perde vida: você ganha o mesmo', () => {
  const e = cena({ campo: [[0, 'Bloodthirsty Conqueror']] }); bolt(e, '', alvoJ(1)); igual(e.jogs[0].vida, 43);
});
prova('Captivating Vampire', 'outros Vampiros seus +1/+1', () => { const e = cena({ campo: [[0, 'Captivating Vampire'], vamp()] }); igual(pt(e, objN(e, 0, 'Vampire of the Dire Moon')), [2, 2]); });
prova('Legion Lieutenant', 'outros Vampiros seus +1/+1', () => { const e = cena({ campo: [[0, 'Legion Lieutenant'], vamp()] }); igual(pt(e, objN(e, 0, 'Vampire of the Dire Moon')), [2, 2]); });
prova('Stromkirk Captain', 'outros Vampiros +1/+1 e iniciativa', () => {
  const e = cena({ campo: [[0, 'Stromkirk Captain'], vamp()] }); const v = objN(e, 0, 'Vampire of the Dire Moon'); igual(pt(e, v), [2, 2]); ok(M.temKw(e, v, 'primeiroAtaque'), 'iniciativa');
});
prova('Champion of Dusk', 'ao entrar compra X e perde X (X = Vampiros seus)', () => {
  const e = cena({ campo: [...sw(5), vamp()], mao: [[0, 'Champion of Dusk']] }); joga(e, 'Champion of Dusk'); igual([mao(e), e.jogs[0].vida], [2, 38]);
});
prova('Cordial Vampire', 'ele ou outra criatura morre: +1/+1 em cada Vampiro seu', () => {
  const e = cena({ campo: [[0, 'Cordial Vampire'], vamp(), [1, 'Grizzly Bears']] }); bolt(e, 'Grizzly Bears');
  igual([mais1(objN(e, 0, 'Cordial Vampire')), mais1(objN(e, 0, 'Vampire of the Dire Moon'))], [1, 1]);
});
prova('Cruel Celebrant', 'criatura sua morre: oponentes perdem 1, você ganha 1', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Cruel Celebrant'], vamp()] }); bolt(e, 'Vampire of the Dire Moon'); igual([e.jogs[1].vida, e.jogs[2].vida, e.jogs[0].vida], [39, 39, 41]);
});
prova('Drana, Liberator of Malakir', 'voar, iniciativa; dano de combate em jogador: +1/+1 em cada atacante seu', () => {
  const e = cena({ campo: [[0, 'Drana, Liberator of Malakir'], vamp()] }); ataca(e, ['Drana, Liberator of Malakir', 'Vampire of the Dire Moon']);
  igual(mais1(objN(e, 0, 'Vampire of the Dire Moon')), 1); igual(e.jogs[1].vida, 40 - 2 - 2, 'Drana bate primeiro e o Vampiro já com +1');
});
prova('Edgar, Charmed Groom', 'outros Vampiros seus +1/+1', () => { const e = cena({ campo: [[0, 'Edgar, Charmed Groom'], vamp()] }); igual(pt(e, objN(e, 0, 'Vampire of the Dire Moon')), [2, 2]); });
prova('Elenda, the Dusk Rose', 'vínculo; outra criatura morre: +1/+1 nela', () => {
  const e = cena({ campo: [[0, 'Elenda, the Dusk Rose'], [1, 'Grizzly Bears']] }); bolt(e, 'Grizzly Bears'); igual(mais1(objN(e, 0, 'Elenda, the Dusk Rose')), 1);
});
prova('Forerunner of the Legion', 'outro Vampiro seu entra: criatura alvo +1/+1', () => {
  const e = cena({ campo: [[0, 'Forerunner of the Legion'], ...sw(1)], mao: [[0, 'Vampire of the Dire Moon']] }); joga(e, 'Vampire of the Dire Moon', alvoN(e, 'Forerunner of the Legion'));
  igual(M.poder(e, objN(e, 0, 'Forerunner of the Legion')), 3);
});
prova('Indulgent Aristocrat', 'vínculo; {2}, sacrifica criatura: +1/+1 em cada Vampiro seu', () => {
  const e = cena({ campo: [[0, 'Indulgent Aristocrat'], vamp(), [0, 'Grizzly Bears'], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Forest']] });
  M.avancar(e); ativa(e, 'Indulgent Aristocrat'); resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => (o.id ?? o.o) !== undefined && e.objs[o.id ?? o.o].n === 'Grizzly Bears'));
  igual([mais1(objN(e, 0, 'Indulgent Aristocrat')), mais1(objN(e, 0, 'Vampire of the Dire Moon'))], [1, 1]);
});
prova('Knight of the Ebon Legion', '{2}{B}: +3/+3 e toque mortífero', () => {
  const e = cena({ campo: [[0, 'Knight of the Ebon Legion'], ...sw(3)], mao: [[0, 'Forest']] }); M.avancar(e); ativa(e, 'Knight of the Ebon Legion'); resolveTudo(e);
  const k = objN(e, 0, 'Knight of the Ebon Legion'); igual(pt(e, k), [4, 5]); ok(M.temKw(e, k, 'toqueMortifero'), 'toque');
});
prova('Malakir Bloodwitch', 'ao entrar oponentes perdem = Vampiros seus e você ganha o total', () => {
  const e = cena({ campo: [...sw(5), vamp()], mao: [[0, 'Malakir Bloodwitch']] }); joga(e, 'Malakir Bloodwitch'); igual([e.jogs[1].vida, e.jogs[0].vida], [38, 42]);
});
prova('Markov Baron', 'vínculo; outros Vampiros seus +1/+1', () => { const e = cena({ campo: [[0, 'Markov Baron'], vamp()] }); igual(pt(e, objN(e, 0, 'Vampire of the Dire Moon')), [2, 2]); });
prova('Mavren Fein, Dusk Apostle', 'Vampiros não ficha atacam: Vampiro 1/1 com vínculo', () => {
  const e = cena({ campo: [[0, 'Mavren Fein, Dusk Apostle'], vamp()] }); ataca(e, ['Vampire of the Dire Moon']); igual(fichas(e).length, 1);
});
prova('Patron of the Vein', 'voar; ao entrar destrói criatura de oponente', () => {
  const e = cena({ campo: sw(6), mao: [[0, 'Patron of the Vein']] }); e.por(1, 'Grizzly Bears'); joga(e, 'Patron of the Vein', alvoN(e, 'Grizzly Bears'));
  ok(!noCampo(e, 1).includes('Grizzly Bears'), 'destruiu');
});
prova('Sanctum Seeker', 'Vampiro seu ataca: oponentes perdem 1, você ganha 1', () => {
  const e = cena({ campo: [[0, 'Sanctum Seeker'], vamp()] }); ataca(e, ['Vampire of the Dire Moon']); igual(e.jogs[0].vida, 42, '1 do Seeker + 1 do vínculo');
});
prova('Vampire Nighthawk', 'voar, toque mortífero, vínculo', () => {
  const e = cena({ campo: [[0, 'Vampire Nighthawk']] }); ataca(e, ['Vampire Nighthawk']); igual([e.jogs[1].vida, e.jogs[0].vida], [38, 42]);
});
prova('Vampire of the Dire Moon', 'toque mortífero, vínculo', () => { const e = cena({ campo: [vamp()] }); ataca(e, ['Vampire of the Dire Moon']); igual(e.jogs[0].vida, 41); });
prova('Vengeful Bloodwitch', 'criatura sua morre: oponente alvo perde 1 e você ganha 1', () => {
  const e = cena({ campo: [[0, 'Vengeful Bloodwitch'], vamp()] }); bolt(e, 'Vampire of the Dire Moon', alvoJ(1)); igual([e.jogs[1].vida, e.jogs[0].vida], [39, 41]);
});
prova('Viscera Seer', 'sacrifica criatura: vidência 1', () => {
  const e = cena({ campo: [[0, 'Viscera Seer'], vamp()], mao: [[0, 'Forest']] }); M.avancar(e); ativa(e, 'Viscera Seer'); resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => (o.id ?? o.o) !== undefined && e.objs[o.id ?? o.o].n === 'Vampire of the Dire Moon'));
  igual(naZona(e, 0, 'cemiterio'), ['Vampire of the Dire Moon']);
});
prova('Vito, Thorn of the Dusk Rose', 'você ganha vida: oponente alvo perde o mesmo', () => {
  const e = cena({ campo: [[0, 'Vito, Thorn of the Dusk Rose'], vamp()] }); ataca(e, ['Vampire of the Dire Moon'], alvoJ(1)); igual(e.jogs[1].vida, 38);
});
prova('Welcoming Vampire', 'criatura sua de poder ≤ 2 entra: compra 1 (uma vez por turno)', () => {
  const e = cena({ campo: [[0, 'Welcoming Vampire'], ...sw(2)], mao: [[0, 'Vampire of the Dire Moon'], [0, 'Indulgent Aristocrat']] });
  joga(e, 'Vampire of the Dire Moon'); joga(e, 'Indulgent Aristocrat'); igual(mao(e), 1);
});
prova('Yahenni, Undying Partisan', 'pressa; criatura de oponente morre: +1/+1', () => {
  const e = cena({ campo: [[0, 'Yahenni, Undying Partisan'], [1, 'Grizzly Bears']] }); bolt(e, 'Grizzly Bears'); igual(mais1(objN(e, 0, 'Yahenni, Undying Partisan')), 1);
});
prova('Anointed Procession', 'fichas em dobro', () => { const e = cena({ campo: [[0, 'Anointed Procession'], ...mt(2)], mao: [[0, 'Dragon Fodder']] }); joga(e, 'Dragon Fodder'); igual(fichas(e).length, 4); });
prova('Exquisite Blood', 'oponente perde vida: você ganha o mesmo', () => { const e = cena({ campo: [[0, 'Exquisite Blood']] }); bolt(e, '', alvoJ(1)); igual(e.jogs[0].vida, 43); });
prova('Phyrexian Arena', 'na manutenção compra 1 e perde 1', () => {
  const e = cena({ campo: [[0, 'Phyrexian Arena']], passo: 'desvirar' }); e.turno.feito = false; andaAte(e, 'compra'); igual([mao(e), e.jogs[0].vida], [1, 39]);
});
prova('Sanguine Bond', 'você ganha vida: oponente alvo perde o mesmo', () => { const e = cena({ campo: [[0, 'Sanguine Bond'], vamp()] }); ataca(e, ['Vampire of the Dire Moon'], alvoJ(1)); igual(e.jogs[1].vida, 38); });
prova('Anguished Unmaking', 'exila permanente não-terreno; você perde 3', () => {
  const e = cena({ campo: [...pl(1), ...sw(2)], mao: [[0, 'Anguished Unmaking']] }); e.por(1, 'Sol Ring'); joga(e, 'Anguished Unmaking', alvoN(e, 'Sol Ring')); igual([naZona(e, 1, 'exilio'), e.jogs[0].vida], [['Sol Ring'], 37]);
});
prova('Boros Charm', 'modo: 4 de dano em jogador', () => {
  const e = cena({ campo: [...mt(1), ...pl(1)], mao: [[0, 'Boros Charm']] }); joga(e, 'Boros Charm', ou((p: any) => p.tipo === 'modo' ? 0 : -1, alvoJ(1))); igual(e.jogs[1].vida, 36);
});
prova('Vampiric Tutor', 'busca uma carta e põe no topo; perde 2', () => { const e = cena({ campo: sw(1), mao: [[0, 'Vampiric Tutor']] }); joga(e, 'Vampiric Tutor'); igual(e.jogs[0].vida, 38); });
prova('Village Rites', 'custo: sacrificar criatura; compra 2', () => {
  const e = cena({ campo: [...sw(1), vamp()], mao: [[0, 'Village Rites']] }); joga(e, 'Village Rites'); igual(mao(e), 2); ok(!noCampo(e, 0).includes('Vampire of the Dire Moon'), 'sacrificou');
});
prova('Demonic Tutor', 'busca uma carta para a mão', () => { const e = cena({ campo: sw(2), mao: [[0, 'Demonic Tutor']] }); joga(e, 'Demonic Tutor'); igual(mao(e), 1); });
prova('Damn', 'destrói criatura alvo', () => { const e = cena({ campo: sw(2), mao: [[0, 'Damn']] }); e.por(1, 'Grizzly Bears'); joga(e, 'Damn', alvoN(e, 'Grizzly Bears')); igual(naZona(e, 1, 'cemiterio'), ['Grizzly Bears']); });
prova("Olivia's Wrath", 'criaturas não-Vampiro −X/−X (X = Vampiros seus)', () => {
  const e = cena({ campo: [...sw(5), vamp(), vamp()], mao: [[0, "Olivia's Wrath"]] }); e.por(1, 'Grizzly Bears'); joga(e, "Olivia's Wrath");
  ok(!noCampo(e, 1).includes('Grizzly Bears'), 'urso morreu'); igual(noCampo(e, 0).filter(n => n === 'Vampire of the Dire Moon').length, 2);
});
prova('Ruinous Ultimatum', 'destrói todos os permanentes não-terreno dos oponentes', () => {
  const e = cena({ campo: [...mt(2), ...pl(3), ...sw(2)], mao: [[0, 'Ruinous Ultimatum']] }); e.por(1, 'Sol Ring'); e.por(1, 'Grizzly Bears'); e.por(1, 'Island');
  joga(e, 'Ruinous Ultimatum'); igual(noCampo(e, 1), ['Island']);
});
prova('Sorin, Imperious Bloodlord', '+1: criatura sua ganha toque mortífero e vínculo; Vampiro +1/+1', () => {
  const e = cena({ campo: [[0, 'Sorin, Imperious Bloodlord'], vamp()], mao: [[0, 'Forest']] }); M.avancar(e); ativa(e, 'Sorin, Imperious Bloodlord', 0); resolveTudo(e, alvoN(e, 'Vampire of the Dire Moon'));
  igual(mais1(objN(e, 0, 'Vampire of the Dire Moon')), 1);
});
prova('Black Market Connections', 'na 1ª principal escolhe modos (ex.: Tesouro e perde 1)', () => {
  const e = cena({ campo: [[0, 'Black Market Connections']], passo: 'compra' }); andaAte(e, 'inicioCombate'); ok(e.jogs[0].vida < 40, 'pagou vida por algum modo');
});
