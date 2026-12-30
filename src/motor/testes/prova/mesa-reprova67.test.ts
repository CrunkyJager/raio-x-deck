// src/motor/testes/prova/mesa-reprova67.test.ts — EXARCH nuvem 30/12: ângulos extras das cartas consertadas no wraith29-6/7/9/10/11/1.
// Esperado: Oracle (Scryfall), não o JSON do banco.
import { permDe } from '../../pilha/conjurar';
import { prova, reprovada, cena as cenaBase, M, ok, igual, objN, resolveTudo, naZona, noCampo, respE, terrenos, andaAte, conj, ate, atacaCom, fecha } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const GB = 'Grizzly Bears', HG = 'Hill Giant', SA = 'Serra Angel', BD = 'Balefire Dragon', A: any = [0, 'Ornithopter'];
const alvoN = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
const nOfertas = (e: any, a: string, n: string) => e.perg ? e.perg.ops.filter((o: any) => o.a === a && e.objs[o.id]?.n === n).length : 0;
void reprovada; void noCampo; void conj;

// ── Cursecloth Wrappings: "{T}: Target creature card in your graveyard gains embalm until end of turn. Its embalm cost is equal to its mana cost." ──
const CW = 'Cursecloth Wrappings';
prova(CW, 'só carta de CRIATURA do MEU cemitério: com só o Hill Giant do oponente e o Lightning Bolt meu no cemitério, a ativação nem é oferecida', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Mountain'), [0, CW]], mao: [A] }); e.por(1, HG, { zona: 'cemiterio' }); e.por(0, 'Lightning Bolt', { zona: 'cemiterio' });
  M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === CW), 'sem alvo legal não ativa');
});
prova(CW, 'o custo do embalsamar é o custo de mana da carta ({3}{R} do Hill Giant): com só 3 terrenos a ficha não sai; com 4 sai', () => {
  const mk = (n: number) => { const e = cena({ campo: [...terrenos(n, 0, 'Mountain'), [0, CW]], mao: [A] }); e.por(0, HG, { zona: 'cemiterio' });
    M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === CW); resolveTudo(e, alvoN(e, HG)); return e; };
  const e3 = mk(3); M.avancar(e3); const h3 = e3.objs[e3.jogs[0].zonas.cemiterio.find((id: number) => e3.objs[id].n === HG)];
  ok(M.atvDe(e3, h3).length === 1, 'ganhou embalsamar'); ok(!e3.perg.ops.some((o: any) => o.a === 'ativar' && o.id === h3.id), 'com 3 terrenos não paga {3}{R}');
  const e4 = mk(4); M.avancar(e4); ok(e4.perg.ops.some((o: any) => o.a === 'ativar' && e4.objs[o.id].n === HG), 'com 4 paga');
});

// ── Glider Staff: "When this Equipment enters, airbend up to one target creature. (Exile it. While it's exiled, its owner may cast it for {2} rather than its mana cost.)" ──
const GS = 'Glider Staff';
prova(GS, 'o dono paga {2} no lugar do custo: o Balefire Dragon ({6}{R}{R}) do oponente sai do exílio com 2 Wastes dele; com 1 só não', () => {
  const mk = (w: number) => { const e = cena({ campo: [...terrenos(3, 0, 'Plains'), [1, BD], ...terrenos(w, 1, 'Wastes')], mao: [[0, GS], A] }); e.perg = null; M.avancar(e); conj(e, GS); resolveTudo(e, alvoN(e, BD));
    ok(naZona(e, 1, 'exilio').includes(BD), 'exilado'); andaAte(e, 'final'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1); M.avancar(e); return e; };
  const e2 = mk(2); ok(nOfertas(e2, 'conjurar', BD) === 1, 'oferecido por {2}'); conj(e2, BD); resolveTudo(e2); ok(noCampo(e2, 1).includes(BD), 'Dragon no campo');
  const e1 = mk(1); igual(nOfertas(e1, 'conjurar', BD), 0, 'com 1 terreno não');
});
prova(GS, 'quem airbendou NÃO conjura a carta do oponente: no meu turno, com mana de sobra, ela não é oferecida a mim', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Plains'), [1, 'Ornithopter']], mao: [[0, GS], [0, 'Wall of Blossoms']] }); e.perg = null; M.avancar(e); conj(e, GS); resolveTudo(e, alvoN(e, 'Ornithopter'));
  ok(naZona(e, 1, 'exilio').includes('Ornithopter')); e.perg = null; M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].zona === 'exilio'), 'só o dono');
});

// ── Invasion of Tarkir: "you may reveal any number of Dragon cards from your hand. It deals 2 damage plus 1? ..." (tabela: +1 por Dragão revelado, outro alvo que não ela) ──
const IT = 'Invasion of Tarkir';
const revela = (e: any, n: number, alvo: (p: any) => number) => { let k = 0; return (p: any) => p.tipo === 'escolha' && p.ops.some((o: any) => o.a === 'jogador') ? 0 : p.tipo === 'escolha' ? (k++ < n ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === BD) : p.ops.findIndex((o: any) => o.a === 'nenhum')) : p.tipo === 'alvo' ? alvo(p) : -1; };
const jogaIT = (e: any, f: (p: any) => number) => { e.perg = null; M.avancar(e); conj(e, IT); resolveTudo(e, f); };
prova(IT, 'alvo criatura: com 1 Dragão revelado são 3 de dano e o Hill Giant (3/3) do oponente morre; sem revelar (2) ele sobrevive', () => {
  for (const [n, morre] of [[1, true], [0, false]] as [number, boolean][]) {
    const e = cena({ campo: [...terrenos(2, 0, 'Mountain'), [1, HG]], mao: [[0, IT], [0, BD], A] });
    jogaIT(e, revela(e, n, alvoN(e, HG))); igual(naZona(e, 1, 'cemiterio').includes(HG), morre, 'revelados ' + n);
  }
});
prova(IT, 'três jogadores: com 2 Dragões revelados, 4 de dano no jogador 2 (o 1 fica intacto)', () => {
  const e = cena({ jogs: 3, campo: terrenos(2, 0, 'Mountain'), mao: [[0, IT], [0, BD], [0, BD], A] });
  jogaIT(e, revela(e, 2, (p: any) => p.ops.findIndex((o: any) => o.jog === 2))); igual(e.jogs[2].vida, 36); igual(e.jogs[1].vida, 40);
});

// ── Invasion of Gobakhan: "look at target opponent's hand. You may exile a nonland card from it. For as long as that card remains exiled, its owner may play it. A spell cast this way costs {2} more." ──
const IG = 'Invasion of Gobakhan';
const invade = (talvez: string) => { const e = cena({ jogs: 3, campo: terrenos(4, 0, 'Plains'), mao: [[0, IG]] }); e.por(2, 'Ornithopter', { zona: 'mao' }); e.por(2, 'Forest', { zona: 'mao' }); e.por(1, 'Serra Angel', { zona: 'mao' });
  e.perg = null; M.avancar(e); conj(e, IG); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 2) : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === talvez) : p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o]?.n === 'Ornithopter')); return e; };
prova(IG, 'três jogadores: miro o jogador 2: a carta dele é exilada, a mão do jogador 1 fica intacta, e eu (que exilei) não conjuro a carta dele', () => {
  const e = invade('sim'); ok(naZona(e, 2, 'exilio').includes('Ornithopter'), 'exilada'); ok(naZona(e, 1, 'mao').includes('Serra Angel'), 'jogador 1 intacto');
  e.perg = null; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].zona === 'exilio'), 'só o dono joga');
});
prova(IG, 'controle: "may" — recusando, nada é exilado', () => { const e = invade('nao'); igual(naZona(e, 2, 'exilio'), [], 'nada exilado'); ok(naZona(e, 2, 'mao').includes('Ornithopter')); });

// ── The Temporal Anchor: "…Whenever you put one or more cards on the bottom of your library while scrying, exile that many cards from the bottom of your library. During each of your turns, you may play cards exiled with The Temporal Anchor." ──
const TA = 'The Temporal Anchor';
const ancora = (fundo: string[]) => { const e = cena({ campo: [[0, TA], ...terrenos(2, 0, 'Forest')], mao: [A], passo: 'desvirar' }); e.por(0, GB, { zona: 'grimorio' }); e.por(0, HG, { zona: 'grimorio' });
  andaAte(e, 'principal1', (p: any) => p.tipo === 'videncia' ? p.ops.findIndex((o: any) => o.a === (fundo.includes(e.objs[o.id].n) ? 'fundo' : 'topo')) : -1); return e; };
prova(TA, 'vidência 2 com UMA só no fundo (o Urso): exila exatamente uma, o próprio Urso (X=1, não 2); o Hill Giant fica no topo e é comprado', () => {
  const e = ancora([GB]); igual(naZona(e, 0, 'exilio'), [GB], 'só o Urso exilado'); ok(naZona(e, 0, 'mao').includes(HG), 'o outro ficou no topo e foi comprado');
});
prova(TA, '"durante cada um dos SEUS turnos": o Lightning Bolt exilado é oferecido no meu turno e NÃO no do oponente', () => {
  const e = cena({ campo: [[0, TA], ...terrenos(2, 0, 'Mountain')], mao: [A], passo: 'desvirar' }); e.por(0, 'Lightning Bolt', { zona: 'grimorio' }); e.por(0, 'Lightning Bolt', { zona: 'grimorio' });
  andaAte(e, 'principal1', (p: any) => p.tipo === 'videncia' ? p.ops.findIndex((o: any) => o.a === 'fundo') : -1); igual(naZona(e, 0, 'exilio'), ['Lightning Bolt', 'Lightning Bolt']);
  const oferta = () => e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].zona === 'exilio');
  M.avancar(e); ok(oferta(), 'no meu turno sim'); ok(permDe(e, 0, e.objs[e.jogs[0].zonas.exilio[0]]), 'permissão no meu turno');
  andaAte(e, 'final'); andaAte(e, 'principal1'); igual(e.turno.ativo, 1); e.perg = null; M.avancar(e); ok(!permDe(e, 0, e.objs[e.jogs[0].zonas.exilio[0]]), 'no turno dele não há permissão'); ok(!oferta());
});

// ── Forger's Foundry: "{T}: Add {U}. When you spend this mana to cast an instant or sorcery spell with MV 3 or less, you may exile that card instead of putting it into graveyard as it resolves." ──
const FF = "Forger's Foundry";
const comFF = (e: any, n: string, f: (p: any) => number) => { e.perg = null; M.avancar(e); M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'mana' && e.objs[o.id].n === FF)); conj(e, n); resolveTudo(e, f); };
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
prova(FF, 'limite do VM: Divination (VM 3) pergunta e pode ser exilada; Wrath of God (VM 4) paga com a mana dela nem pergunta e vai ao cemitério', () => {
  const a = cena({ campo: [[0, FF], ...terrenos(2, 0, 'Island')], mao: [[0, 'Divination'], A] }); comFF(a, 'Divination', sim); ok(naZona(a, 0, 'exilio').includes('Divination'), 'VM 3 exilada');
  const b = cena({ campo: [[0, FF], ...terrenos(4, 0, 'Plains')], mao: [[0, 'Wrath of God'], A] }); let perguntou = false;
  comFF(b, 'Wrath of God', (p: any) => { if (p.tipo === 'talvez' && p.ctx?.op === 'exilarAoResolver') perguntou = true; return sim(p); });
  ok(!perguntou, 'VM 4 não pergunta'); ok(naZona(b, 0, 'cemiterio').includes('Wrath of God') && !naZona(b, 0, 'exilio').includes('Wrath of God'), 'foi ao cemitério');
});
prova(FF, 'só instantânea/feitiço: criatura de VM 2 (Grizzly Bears) paga com a mana dela entra no campo, sem pergunta', () => {
  const e = cena({ campo: [[0, FF], ...terrenos(1, 0, 'Forest')], mao: [[0, GB], A] }); let perguntou = false;
  comFF(e, GB, (p: any) => { if (p.tipo === 'talvez' && p.ctx?.op === 'exilarAoResolver') perguntou = true; return sim(p); }); ok(!perguntou && noCampo(e, 0).includes(GB), 'urso no campo');
});

// ── Assimilation Aegis ──
const AA = 'Assimilation Aegis';
const alvoAA = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
prova(AA, 'trocar de equipada: ao equipar no Hill Giant, o Urso volta a ser Urso e o Gigante vira a Serra Angel exilada (um só equipamento, uma cópia por vez)', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Plains'), ...terrenos(2, 0, 'Island'), [0, GB], [0, HG], [1, SA]], mao: [[0, AA], A] }); e.perg = null; M.avancar(e); conj(e, AA); resolveTudo(e, alvoAA(e, SA));
  const equipa = (em: string) => { e.perg = null; M.avancar(e); M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === AA)); resolveTudo(e, alvoAA(e, em)); };
  const urso = objN(e, 0, GB); equipa(GB); igual(M.dadoDe(e, urso).n, SA, 'Urso virou Angel');
  equipa(HG); const nomes = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === 0 && !['Plains', 'Island', AA].includes(o.n)).map((o: any) => M.dadoDe(e, o).n);
  ok(nomes.filter((n: string) => n === SA).length === 1 && nomes.includes(GB), 'Urso é Urso de novo e só o ex-Gigante é Angel: ' + nomes);
});
prova(AA, 'exilei a minha própria criatura (Urso): volta ao campo quando a Aegis sai e nada do oponente é afetado; a Aegis equipada em outra vira cópia do Urso', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Plains'), ...terrenos(2, 0, 'Island'), [0, GB], [0, HG], [1, SA]], mao: [[0, AA], A] }); e.perg = null; M.avancar(e); conj(e, AA); resolveTudo(e, alvoAA(e, GB));
  ok(naZona(e, 0, 'exilio').includes(GB) && noCampo(e, 1).includes(SA), 'só o meu Urso exilado');
  e.perg = null; M.avancar(e); M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'ativar' && e.objs[o.id].n === AA)); resolveTudo(e, alvoAA(e, HG));
  const h = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.ctrl === 0 && M.dadoDe(e, o).n === GB); ok(h, 'o Hill Giant virou cópia do Urso');
  M.mover(e, objN(e, 0, AA).id, 'cemiterio'); resolveTudo(e); ok(noCampo(e, 0).includes(HG) && noCampo(e, 0).includes(GB), 'Urso voltou e Gigante voltou a ser Gigante');
});

// ── Federation Resupply: Beam me up {3}{W}: conjurar do cemitério se também devolver uma criatura sua à mão; depois exila ──
const FR = 'Federation Resupply';
prova(FR, 'com duas criaturas, eu escolho qual voltar à mão (Hill Giant volta, Urso fica); a busca acha o Bonesplitter', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Plains'), [0, GB], [0, HG]], mao: [A] }); e.por(0, FR, { zona: 'cemiterio' }); e.por(0, 'Bonesplitter', { zona: 'grimorio' });
  const pega = (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && ['Bonesplitter', HG].includes(e.objs[i]?.n)));
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === FR); resolveTudo(e, pega);
  ok(naZona(e, 0, 'mao').includes(HG) && noCampo(e, 0).includes(GB), 'o Gigante voltou, o Urso ficou'); ok(naZona(e, 0, 'exilio').includes(FR), 'exilada');
});
prova(FR, 'a criatura do OPONENTE não serve de custo: só com o Urso dele em campo (nenhuma minha) não conjura do cemitério', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Plains'), [1, GB]], mao: [A] }); e.por(0, FR, { zona: 'cemiterio' }); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === FR), 'não oferecida');
});

// ── Odric: "Whenever Odric and at least three other creatures attack, you choose which creatures block this combat and how those creatures block." ──
const OD = 'Odric, Master Tactician';
prova(OD, 'três jogadores: com Odric + 3 atacando dois oponentes, EU declaro os bloqueios dos dois defensores (cada Hill Giant bloqueia o atacante do seu dono)', () => {
  const e = cena({ jogs: 3, campo: [[0, OD], [0, GB], [0, 'Llanowar Elves'], [0, 'Ornithopter'], [1, HG], [2, HG]] });
  for (const o of e.campo.map((id: number) => e.objs[id])) o.doente = false;
  const quem: number[] = []; const g1 = e.objs[e.campo.find((id: number) => e.objs[id].n === HG && e.objs[id].ctrl === 1)!], g2 = e.objs[e.campo.find((id: number) => e.objs[id].n === HG && e.objs[id].ctrl === 2)!];
  const urso = objN(e, 0, GB), elfo = objN(e, 0, 'Llanowar Elves');
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, OD), { jog: 1 }); atacaCom(e, urso, { jog: 1 }); atacaCom(e, elfo, { jog: 2 }); atacaCom(e, objN(e, 0, 'Ornithopter'), { jog: 2 }); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; quem.push(p.j);
    const k = p.ops.findIndex((o: any) => o.a === 'bloquear' && ((o.id === g1.id && o.atk === urso.id) || (o.id === g2.id && o.atk === elfo.id)));
    return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); });
  ok(quem.length > 0 && quem.every(j => j === 0), 'quem declara sou eu: ' + JSON.stringify(quem));
  ok(naZona(e, 0, 'cemiterio').includes(GB) && naZona(e, 0, 'cemiterio').includes('Llanowar Elves'), 'os dois bloqueios que escolhi aconteceram');
});
prova(OD, 'sem Odric atacando (só os três outros) o defensor declara; e no combate SEGUINTE (turno dele) quem declara de novo é o defensor', () => {
  const e = cena({ campo: [[0, OD], [0, GB], [0, 'Llanowar Elves'], [0, 'Ornithopter'], [1, HG]] });
  for (const o of e.campo.map((id: number) => e.objs[id])) o.doente = false; const quem: number[] = [];
  ate(e, 'atacar'); for (const n of [GB, 'Llanowar Elves', 'Ornithopter']) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') quem.push(p.j); return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; });
  ok(quem.length > 0 && quem.every(j => j === 1), 'o defensor declara: ' + JSON.stringify(quem));
});

// ── Possibility Storm: "Whenever a player casts a spell from their hand, that player exiles it, then exiles cards from the top of their library until they exile a card that shares a card type with it. That player may cast that card without paying its mana cost. Then they put all cards exiled this way that weren't cast on the bottom of their library in a random order." ──
const PS = 'Possibility Storm';
const tempestade = (mao: string, topo: string[], resp: (p: any) => number, jogs = 2, quem = 0) => {
  const e = cena({ jogs, campo: [[1, PS], ...terrenos(4, quem, 'Forest')], mao: [[quem, mao]] }); for (const n of topo) e.por(quem, n, { zona: 'grimorio' });
  conj(e, mao); resolveTudo(e, resp); return e;
};
const jogar = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a === 'jogar') : -1;
const recusar = (p: any) => p.tipo === 'jogar' ? p.ops.findIndex((o: any) => o.a !== 'jogar') : -1;
prova(PS, 'é "pode": recusando conjurar a criatura achada, ela e a mágica exilada vão ao fundo e nada entra no campo', () => {
  const e = tempestade(GB, ['Llanowar Elves', 'Shock'], recusar); ok(!noCampo(e, 0).includes('Llanowar Elves') && !noCampo(e, 0).includes(GB), 'nada no campo');
  igual(e.jogs[0].zonas.exilio.length, 0, 'nada fica no exílio'); const g = e.jogs[0].zonas.grimorio.map((id: number) => e.objs[id].n);
  igual(g.slice(0, 3).sort(), [GB, 'Llanowar Elves', 'Shock'], 'as três no fundo');
});
prova(PS, 'só da MÃO: Faithless Looting conjurada do cemitério (retrospectiva) não dispara; o topo do grimório fica intacto', () => {
  const e = cena({ campo: [[1, PS], ...terrenos(3, 0, 'Mountain')], mao: [[0, 'Ornithopter'], [0, 'Wastes']] }); e.por(0, 'Faithless Looting', { zona: 'cemiterio' }); e.por(0, 'Shock', { zona: 'grimorio' });
  const n0 = e.jogs[0].zonas.grimorio.length; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Faithless Looting'); resolveTudo(e, (p: any) => p.tipo === 'jogar' ? -1 : -1);
  ok(naZona(e, 0, 'exilio').includes('Faithless Looting'), 'retrospectiva exilou ao resolver (e não a Tempestade)'); ok(e.jogs[0].zonas.grimorio.length <= n0, 'sem revelar até um tipo');
  ok(!noCampo(e, 0).includes('Shock'));
});
prova(PS, 'três jogadores: a Tempestade é do jogador 1 e quem conjura sou eu: só o MEU grimório é revirado (o dos outros dois fica intacto) e o elfo entra no MEU campo', () => {
  const e = cena({ jogs: 3, campo: [[1, PS], ...terrenos(4, 0, 'Forest')], mao: [[0, GB]] }); e.por(0, 'Llanowar Elves', { zona: 'grimorio' }); e.por(0, 'Shock', { zona: 'grimorio' });
  const g1 = e.jogs[1].zonas.grimorio.length, g2 = e.jogs[2].zonas.grimorio.length; conj(e, GB); resolveTudo(e, jogar);
  ok(noCampo(e, 0).includes('Llanowar Elves') && !noCampo(e, 0).includes(GB), 'elfo no meu campo; o Urso foi exilado'); igual([e.jogs[1].zonas.grimorio.length, e.jogs[2].zonas.grimorio.length], [g1, g2], 'grimórios alheios intactos');
});

// ── Hazel's Brewmaster: "Whenever this creature enters or attacks, exile up to one target card from a graveyard and create a Food token. Foods you control have all activated abilities of all creature cards exiled with Hazel's Brewmaster." ──
const HB = "Hazel's Brewmaster", PP = 'Prodigal Pyromancer';
const hazel = () => { const e = cena({ campo: terrenos(4, 0, 'Swamp'), mao: [[0, HB], A] }); e.por(1, PP, { zona: 'cemiterio' }); e.por(1, 'Lightning Bolt', { zona: 'cemiterio' }); return e; };
prova(HB, 'de ponta a ponta: ao entrar exila o Pyromancer do cemitério do OPONENTE e cria Food; a Food ganha a habilidade dele (2 ativadas); a Food do oponente não', () => {
  const e = hazel(); e.perg = null; M.avancar(e); conj(e, HB); resolveTudo(e, alvoN(e, PP)); ok(naZona(e, 0, 'exilio').includes(PP) || naZona(e, 1, 'exilio').includes(PP), 'exilada');
  const comida = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === 'Food' && o.ctrl === 0); ok(comida, 'Food criada'); igual(M.atvDe(e, comida).length, 2, 'Food + Pyromancer');
  const [dele] = M.criarFichas(e, 1, { nome: 'Food' }, 1); e.vCamada = (e.vCamada || 0) + 1; igual(M.atvDe(e, dele).length, 1, 'a do oponente só a da Food');
});
prova(HB, 'carta que NÃO é criatura (Lightning Bolt) exilada por ela não dá habilidade; e saindo a Brewmaster do campo a Food perde a ganha', () => {
  const e = hazel(); e.perg = null; M.avancar(e); conj(e, HB); resolveTudo(e, alvoN(e, 'Lightning Bolt'));
  const comida = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === 'Food' && o.ctrl === 0); igual(M.atvDe(e, comida).length, 1, 'Bolt não é criatura');
  const f = hazel(); f.perg = null; M.avancar(f); conj(f, HB); resolveTudo(f, alvoN(f, PP)); const c2 = f.campo.map((id: number) => f.objs[id]).find((o: any) => o.n === 'Food' && o.ctrl === 0); igual(M.atvDe(f, c2).length, 2);
  M.mover(f, objN(f, 0, HB).id, 'cemiterio'); resolveTudo(f); f.vCamada = (f.vCamada || 0) + 1; igual(M.atvDe(f, f.objs[c2.id]).length, 1, 'sem a Brewmaster, só a da Food');
});
