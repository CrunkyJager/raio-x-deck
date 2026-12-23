// src/motor/testes/prova/mesa-spirit23-49.test.ts — SPIRITSEER nuvem 23/12: 10 cartas novas entre as mais jogadas no Commander (EDHREC).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. O grimório da cena é só Wastes. Parte em `falta` não se testa.
import { prova, cena, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const SW = 'Swamp', IS = 'Island', FO = 'Forest', MT = 'Mountain', PL = 'Plains', GB = 'Grizzly Bears', HG = 'Hill Giant';
const sim = (p: any) => p.tipo === 'sim' || p.tipo === 'talvez' || p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v === true || o.a === 'sim' || o.sim) : -1;
const nao = (p: any) => p.tipo === 'sim' || p.tipo === 'talvez' || p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v === false || o.a === 'nao' || o.nao) : -1;
/** anda do meu turno até a minha próxima manutenção (passa o turno do oponente) e para na principal 1 */
const minhaManut = (e: any, f = (_p: any) => -1) => { andaAte(e, 'manutencao', f); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra', f); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); andaAte(e, 'principal1', f); };
const modo = (m: number) => (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === m) : -1;
const e2 = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };

// ── Forgotten Creation ({3}{U} Zombie Horror 3/3, furtividade) ──
const FC = 'Forgotten Creation';
prova(FC, 'Skulk: 3/3 com furtividade', () => {
  const e = cena({ campo: [[0, FC]] }); const o = objN(e, 0, FC); igual(pt(e, o), [3, 3]); ok(kw(e, o, 'furtividade'));
});
prova(FC, 'At the beginning of your upkeep, you may discard all the cards in your hand. If you do, draw that many cards: 3 na mão, descarto as 3 e compro 3', () => {
  const e = cena({ campo: [[0, FC]] }); for (const n of [GB, HG, FO]) e.por(0, n, { zona: 'mao' });
  minhaManut(e, sim); igual(naZona(e, 0, 'cemiterio').sort(), [FO, GB, HG].sort(), 'descartou as 3');
  ok(!naZona(e, 0, 'mao').some((n: string) => [GB, HG, FO].includes(n)), 'nenhuma das antigas na mão');
  ok(mao(e) >= 3, 'comprou 3 (mais a do passo de compra): ' + mao(e));
});
prova(FC, 'controle: dizendo não, a mão fica', () => {
  const e = cena({ campo: [[0, FC]] }); for (const n of [GB, HG]) e.por(0, n, { zona: 'mao' });
  minhaManut(e, nao); igual(naZona(e, 0, 'cemiterio'), [], 'nada descartado'); ok(naZona(e, 0, 'mao').includes(GB) && naZona(e, 0, 'mao').includes(HG));
});

// ── Charming Scoundrel ({1}{R} Human Rogue 1/1, pressa) ──
const CS = 'Charming Scoundrel';
const terrCS = () => terrenos(2, 0, MT);
prova(CS, 'Haste: 1/1 com pressa', () => {
  const e = cena({ campo: [[0, CS]] }); const o = objN(e, 0, CS); igual(pt(e, o), [1, 1]); ok(kw(e, o, 'pressa'));
});
prova(CS, 'modo 1 — Discard a card, then draw a card: descarto o Gigante e compro 1', () => {
  const e = cena({ campo: terrCS(), mao: [[0, CS], [0, HG]] });
  conjura(e, CS, e2(modo(0), (p: any) => p.tipo === 'descartar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === HG) : -1));
  ok(noCampo(e, 0).includes(CS)); igual(naZona(e, 0, 'cemiterio'), [HG], 'descartou'); igual(mao(e), 1, 'comprou uma');
});
prova(CS, 'modo 2 — Create a Treasure token', () => {
  const e = cena({ campo: terrCS(), mao: [[0, CS]] }); conjura(e, CS, modo(1)); ok(noCampo(e, 0).includes('Treasure'), 'Tesouro');
});
prova(CS, 'modo 3 — Wicked Role attached to target creature you control: o Urso fica 3/3; quando o Role vai ao cemitério, cada oponente perde 1', () => {
  const e = cena({ campo: [...terrCS(), [0, GB], [1, HG]], mao: [[0, CS]] }); conjura(e, CS, e2(modo(2), alvoN(e, GB, 0)));
  const u = objN(e, 0, GB); igual(pt(e, u), [3, 3], 'Urso +1/+1'); const r = objN(e, 0, 'Wicked Role'); ok(r && r.anexo && r.anexo.id === u.id, 'anexado ao Urso');
  const v1 = vida(e, 1); M.mover(e, u.id, 'cemiterio'); resolveTudo(e); M.avancar(e); resolveTudo(e);
  igual(vida(e, 1), v1 - 1, 'o oponente perdeu 1');
});

// ── Eidolon of Countless Battles ({1}{W}{W} 0/0, concessão {2}{W}{W}) ──
const EI = 'Eidolon of Countless Battles';
prova(EI, '+1/+1 for each creature you control and +1/+1 for each Aura you control: com o Urso e o Gigante dele = 2/2 (ele mesmo e o Urso)', () => {
  const e = cena({ campo: [[0, EI], [0, GB], [1, HG]] }); igual(pt(e, objN(e, 0, EI)), [2, 2]);
});
prova(EI, 'Bestow {2}{W}{W}: conjurada presa ao Urso, ele ganha +1/+1 por criatura (1) e por Aura (1): 4/4', () => {
  const e = cena({ campo: [...terrenos(4, 0, PL), [0, GB]], mao: [[0, EI]] });
  conjura(e, EI, (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v && o.v.concessao) : p.tipo === 'concessao' || p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB) : -1);
  const ei = objN(e, 0, EI); ok(ei && ei.anexo, 'presa'); igual(pt(e, objN(e, 0, GB)), [4, 4], 'Urso 2/2 +1 (criatura) +1 (Aura)');
});

// ── Smile at Death ({3}{W}{W} encantamento) ──
const SD = 'Smile at Death';
prova(SD, 'At the beginning of your upkeep, return up to two target creature cards with power 2 or less … Put a +1/+1 counter on each: os dois Ursos voltam 3/3; o Gigante (poder 3) fica', () => {
  const e = cena({ campo: [[0, SD]] }); for (const n of [GB, GB, HG]) e.por(0, n, { zona: 'cemiterio' });
  minhaManut(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === GB && !(p.ja || []).includes(o.o)) : -1);
  const ursos = e.campo.map((id: any) => e.objs[id]).filter((o: any) => o.n === GB);
  igual(ursos.length, 2, 'dois Ursos voltaram'); for (const u of ursos) igual(pt(e, u), [3, 3], 'com +1/+1');
  ok(naZona(e, 0, 'cemiterio').includes(HG), 'o Gigante fica');
});
prova(SD, 'controle: o Gigante (poder 3) não é alvo válido', () => {
  const e = cena({ campo: [[0, SD]] }); e.por(0, HG, { zona: 'cemiterio' }); minhaManut(e);
  ok(!noCampo(e, 0).includes(HG)); ok(naZona(e, 0, 'cemiterio').includes(HG));
});

// ── Wirewood Symbiote ({G} Insect 1/1) ──
const WS = 'Wirewood Symbiote', LE = 'Llanowar Elves';
prova(WS, 'Return an Elf you control to its owner\'s hand: Untap target creature: devolvo o Llanowar e desviro o Urso virado', () => {
  const e = cena({ campo: [[0, WS], [0, LE], [0, GB]] }); objN(e, 0, GB).virada = true; M.avancar(e);
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === WS);
  resolveTudo(e, e2(alvoN(e, GB, 0), (p: any) => p.ops.findIndex((o: any) => (o.id !== undefined && e.objs[o.id]?.n === LE) || (o.o !== undefined && e.objs[o.o]?.n === LE))));
  ok(naZona(e, 0, 'mao').includes(LE), 'Elfo voltou'); ok(!objN(e, 0, GB).virada, 'Urso desvirado');
});
prova(WS, 'Activate only once each turn; sem Elfo não ativa', () => {
  const e = cena({ campo: [[0, WS], [0, LE], [0, LE], [0, GB]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === WS); resolveTudo(e, alvoN(e, GB, 0));
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === WS), 'não ativa de novo no turno');
  const s = cena({ campo: [[0, WS], [0, GB]] }); M.avancar(s); ok(!s.perg.ops.some((o: any) => o.a === 'ativar' && s.objs[o.id].n === WS), 'sem Elfo');
});

// ── Eden, Seat of the Sanctum (terreno — Town) ──
const ED = 'Eden, Seat of the Sanctum';
prova(ED, '{T}: Add {C}: paga o Grizzly Bears com a Floresta', () => {
  const e = cena({ campo: [[0, ED], [0, FO]], mao: [[0, GB]] }); ok(podeConjurar(e, GB), '{C} + {G}');
});
prova(ED, '{5}, {T}: Mill two cards. Then you may sacrifice this land. When you do, return another target permanent card from your graveyard to your hand: sacrifico e o Gigante volta', () => {
  const e = cena({ campo: [[0, ED], ...terrenos(5, 0, PL)] }); e.por(0, HG, { zona: 'cemiterio' }); M.avancar(e);
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === ED && e.perg.ops.filter((q: any) => q.a === 'ativar' && e.objs[q.id].n === ED).indexOf(o) === e.perg.ops.filter((q: any) => q.a === 'ativar' && e.objs[q.id].n === ED).length - 1);
  resolveTudo(e, e2(sim, alvoN(e, HG)));
  ok(naZona(e, 0, 'mao').includes(HG), 'o Gigante voltou'); ok(!noCampo(e, 0).includes(ED), 'sacrificada'); ok(naZona(e, 0, 'cemiterio').includes(ED), 'Eden no cemitério');
  igual(naZona(e, 0, 'cemiterio').filter((n: string) => n === 'Wastes').length, 2, 'moeu 2');
});
prova(ED, 'controle: sem sacrificar, só moe 2 e o Gigante fica no cemitério', () => {
  const e = cena({ campo: [[0, ED], ...terrenos(5, 0, PL)] }); e.por(0, HG, { zona: 'cemiterio' }); M.avancar(e);
  const ops = e.perg.ops.filter((q: any) => q.a === 'ativar' && e.objs[q.id].n === ED); respE(e, (o: any) => o === ops[ops.length - 1]);
  resolveTudo(e, nao); ok(noCampo(e, 0).includes(ED), 'fica'); ok(naZona(e, 0, 'cemiterio').includes(HG)); igual(naZona(e, 0, 'cemiterio').filter((n: string) => n === 'Wastes').length, 2);
});

// ── Daybreak Coronet ({W}{W} Aura). Em falta: cair quando a outra Aura sai (303.4d) ──
const DC = 'Daybreak Coronet', RO = 'Rancor';
prova(DC, 'Enchant creature with another Aura attached to it: Urso sem Aura não é alvo (não conjura); com o Rancor, conjura e fica 7/5 (2+2+3 / 2+0+3) com primeiro ataque, vigilância e vínculo com a vida', () => {
  const s = cena({ campo: [...terrenos(2, 0, PL), [0, GB]], mao: [[0, DC]] }); ok(!podeConjurar(s, DC), 'sem Aura no Urso');
  const e = cena({ campo: [...terrenos(2, 0, PL), [0, GB], [0, RO]], mao: [[0, DC]] }); const u = objN(e, 0, GB);
  objN(e, 0, RO).anexo = { id: u.id, ts: u.ts }; e.vCamada = (e.vCamada || 0) + 1;
  conjura(e, DC, alvoN(e, GB, 0)); ok(objN(e, 0, DC)?.anexo?.id === u.id, 'presa ao Urso');
  igual(pt(e, u), [7, 5]); for (const k of ['primeiroAtaque', 'vigilancia', 'vinculoVida']) ok(kw(e, u, k), k);
});

// ── Heliod, the Radiant Dawn // Heliod, the Warped Eclipse ({2}{W}{W} 4/4) ──
const HE = 'Heliod, the Radiant Dawn';
prova(HE, 'When Heliod enters, return target enchantment card that isn\'t a God from your graveyard: o Smile at Death volta; o Erebos (Deus) não é alvo', () => {
  const e = cena({ campo: terrenos(4, 0, PL), mao: [[0, HE]] }); e.por(0, 'Erebos, God of the Dead', { zona: 'cemiterio' }); e.por(0, SD, { zona: 'cemiterio' });
  let viu: string[] = [];
  conjura(e, HE, (p: any) => { if (p.tipo !== 'alvo') return -1; viu = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === SD); });
  ok(noCampo(e, 0).includes(HE)); ok(naZona(e, 0, 'mao').includes(SD), 'voltou'); ok(!viu.includes('Erebos, God of the Dead'), 'Deus não é alvo: ' + viu);
});
const transforma = (e: any) => { M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === HE); resolveTudo(e); };
prova(HE, '{3}{U/P}: Transform Heliod (como feitiço): vira Heliod, the Warped Eclipse 4/6', () => {
  const e = cena({ campo: [[0, HE], ...terrenos(3, 0, PL), [0, IS]] }); transforma(e);
  const o = e.objs[e.campo.find((id: any) => e.objs[id].ctrl === 0 && M.dadoDe(e, e.objs[id]).n === 'Heliod, the Warped Eclipse')!];
  ok(o, 'transformado'); igual(pt(e, o), [4, 6]);
});
prova(HE, 'Warped Eclipse: You may cast spells as though they had flash: conjuro o Grizzly Bears no turno do oponente', () => {
  const e = cena({ campo: [[0, HE], ...terrenos(3, 0, PL), [0, IS], ...terrenos(2, 0, FO)], mao: [[0, GB]] }); transforma(e);
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); M.avancar(e);
  ok(e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === GB), 'oferece o Urso no turno dele');
});
prova(HE, 'Warped Eclipse: Spells you cast cost {1} less for each card your opponents have drawn this turn: o oponente comprou 2, o Hill Giant ({3}{R}) sai com 2 terrenos', () => {
  const nova = () => cena({ campo: [[0, HE], ...terrenos(3, 0, PL), [0, IS], ...terrenos(2, 0, MT)], mao: [[0, HG]] });
  const s = nova(); transforma(s); ok(!podeConjurar(s, HG), 'controle: sem compra dele, 2 Montanhas não pagam');
  const e = nova(); M.comprar(e, 1, 2); transforma(e); ok(podeConjurar(e, HG), 'com 2 compras dele: custa {1}{R}');
  const u = nova(); M.comprar(u, 0, 2); transforma(u); ok(!podeConjurar(u, HG), 'controle: as minhas compras não contam');
});

// ── Tempting Contract ({4} artefato) ──
const TC = 'Tempting Contract';
const tesouros = (e: any, j: number) => noCampo(e, j).filter((n: string) => n === 'Treasure').length;
prova(TC, 'At the beginning of your upkeep, each opponent may create a Treasure. For each opponent who does, you create a Treasure: ele aceita, 1 para cada', () => {
  const e = cena({ campo: [[0, TC]] }); minhaManut(e, sim); igual(tesouros(e, 1), 1, 'dele'); igual(tesouros(e, 0), 1, 'meu');
});
prova(TC, 'controle: ele recusa, ninguém ganha Tesouro', () => {
  const e = cena({ campo: [[0, TC]] }); minhaManut(e, nao); igual(tesouros(e, 1), 0); igual(tesouros(e, 0), 0);
});

// ── Famished Worldsire ({5}{G}{G}{G} 0/0, resguardo {3}, devorar terreno 3) ──
const FW = 'Famished Worldsire';
prova(FW, 'Ward {3}', () => {
  const e = cena({ campo: [[0, FW]] }); ok(kw(e, objN(e, 0, FW), 'resguardo'));
});
prova(FW, 'Devour land 3 + ETB look at the top X (X = poder), lands onto the battlefield tapped: sacrifico 1 Floresta, entra 3/3 e põe 3 Wastes virados', () => {
  const e = cena({ campo: [...terrenos(8, 0, FO), [0, MT]], mao: [[0, FW]] }); let comeu = false;
  conjura(e, FW, (p: any) => {
    if (p.tipo === 'sacrificar') { if (comeu) return p.ops.findIndex((o: any) => o.a === 'nenhum' || o.a === 'pronto'); comeu = true; return p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === MT); }
    return sim(p);
  });
  const o = objN(e, 0, FW); ok(o, 'entrou'); igual(pt(e, o), [3, 3], 'três marcadores');
  ok(!noCampo(e, 0).includes(MT), 'a Montanha foi devorada');
  const ws = e.campo.map((id: any) => e.objs[id]).filter((x: any) => x.n === 'Wastes' && x.ctrl === 0);
  igual(ws.length, 3, 'olhou 3 e pôs os 3 terrenos'); ok(ws.every((x: any) => x.virada), 'virados');
});
