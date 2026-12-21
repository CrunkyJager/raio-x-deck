// src/motor/testes/prova/mesa-reprova33.test.ts — EXARCH nuvem 21/12: ângulos que faltavam nas cartas consertadas (R33).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, conj, andaAte, respE } from './ajuda';

const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a !== 'sim') : -1;
const modos = (...ms: number[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'modo') return -1; const i = p.ops.findIndex((o: any) => o.m === ms[Math.min(k, ms.length - 1)] && !o.usado); k++; return i >= 0 ? i : p.ops.findIndex((o: any) => o.a === 'pronto'); }; };
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const A: any = [0, 'Ornithopter'];

// ---------- Ezuri's Predation: X = 0 ----------
prova("Ezuri's Predation", 'sem criaturas dos oponentes (só a minha): zero Feras e nada luta; a minha criatura segue sem dano', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(8, 0, 'Forest'), [0, 'Hill Giant']], mao: [[0, "Ezuri's Predation"], A] }); joga(e, "Ezuri's Predation");
  igual(fichas(e, 0).length, 0, 'nenhuma ficha'); igual(objN(e, 0, 'Hill Giant').dano || 0, 0);
});

// ---------- Will of the Jeskai: os dois modos em ordem; "pode" do oponente ----------
prova('Will of the Jeskai', 'os dois modos (comandante): o Raio DESCARTADO da mão no modo 1 já está no cemitério quando o modo 2 resolve e ganha retrospectiva', () => {
  const e = cena({ campo: terrenos(6, 0, 'Mountain'), mao: [[0, 'Will of the Jeskai'], [0, 'Lightning Bolt']] }); e.por(0, 'Serra Angel').cmd = true;
  joga(e, 'Will of the Jeskai', ou(modos(0, 1), sim));
  ok(naZona(e, 0, 'cemiterio').includes('Lightning Bolt'), 'Raio descartado'); e.perg = null!; M.avancar(e);
  ok(e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt'), 'Raio conjurável do cemitério');
});
prova('Will of the Jeskai', 'modo 1 é "pode": o oponente que recusa mantém a mão e não compra', () => {
  const e = cena({ campo: terrenos(4, 0, 'Mountain'), mao: [[0, 'Will of the Jeskai']] }); e.por(1, 'Serra Angel', { zona: 'mao' }); const m1 = naZona(e, 1, 'mao').length;
  joga(e, 'Will of the Jeskai', (p: any) => p.tipo === 'modo' ? modos(0)(p) : p.tipo === 'talvez' ? (p.j === 1 ? nao(p) : sim(p)) : -1);
  igual(naZona(e, 1, 'mao').length, m1, 'oponente manteve a mão'); igual(naZona(e, 1, 'cemiterio'), []);
});

// ---------- Belt of Giant Strength: o desconto não passa de zero ----------
prova('Belt of Giant Strength', 'poder 10 ou mais na alvo: equipar custa {0} (o desconto não passa do custo), sem terrenos', () => {
  const e = cena({ campo: [['0' as any, 'x'] as any].slice(1).concat([[0, 'Belt of Giant Strength'], [0, 'Colossal Dreadmaw', { obj: { marc: { '+1/+1': 4 } } }]]) });
  e.perg = null!; M.avancar(e); igual(M.poder(e, objN(e, 0, 'Colossal Dreadmaw')), 10);
  ok(e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === 'Belt of Giant Strength'), 'equipar oferecido sem pagar nada');
});

// ---------- Karn: exílio do oponente não vale ----------
prova('Karn, the Great Creator', '−2: artefato exilado que é do OPONENTE (não "you own") não vem para a minha mão', () => {
  const e = cena({ campo: [[0, 'Karn, the Great Creator']] }); e.por(1, 'Sol Ring', { zona: 'exilio' });
  ativa(e, 'Karn, the Great Creator', 1); resolveTudo(e, (p: any) => p.tipo === 'talvez' ? 0 : p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === 'Sol Ring'));
  igual(naZona(e, 0, 'mao'), []); igual(naZona(e, 1, 'mao'), []);
});

// ---------- Desecrate Reality: só vm ímpar volta ----------
prova('Desecrate Reality', '3 incolores gastas, mas só há permanente de vm PAR (Urso 2) no cemitério: nada volta', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Wastes'), ...terrenos(4, 0, 'Swamp'), [1, 'Hill Giant']], mao: [[0, 'Desecrate Reality']] }); e.por(0, 'Grizzly Bears', { zona: 'cemiterio' });
  e.perg = null!; M.avancar(e); conj(e, 'Desecrate Reality'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o]?.n === 'Hill Giant') : -1);
  igual(noCampo(e, 0).includes('Grizzly Bears'), false); igual(naZona(e, 0, 'cemiterio').filter((n: string) => n !== 'Desecrate Reality'), ['Grizzly Bears']);
});

// ---------- Sunforger: só instantânea ----------
prova('Sunforger', 'feitiço (Wrath of God, branco VM 4) não serve: só instantânea; nada é conjurado', () => {
  const e = cena({ campo: [[0, 'Sunforger'], [0, 'Grizzly Bears', { doente: true }], [0, 'Mountain']] });
  const S = objN(e, 0, 'Sunforger'), u = objN(e, 0, 'Grizzly Bears'); S.anexo = { id: u.id, ts: u.ts }; e.vCamada = (e.vCamada || 0) + 1; e.por(0, 'Wrath of God', { zona: 'grimorio' });
  ativa(e, 'Sunforger'); resolveTudo(e, (p: any) => p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === 'Wrath of God') : -1);
  igual(noCampo(e, 0).includes('Grizzly Bears'), true, 'Urso vivo'); igual(naZona(e, 0, 'cemiterio'), []);
});

// ---------- Ichormoon Gauntlet: criatura não dispara ----------
prova('Ichormoon Gauntlet', 'conjurar CRIATURA não dispara (só não-criatura)', () => {
  const e = cena({ campo: [[0, 'Ichormoon Gauntlet'], [1, 'Hill Giant', { obj: { marc: { charge: 2 } } }], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears']] });
  joga(e, 'Grizzly Bears'); igual(objN(e, 1, 'Hill Giant').marc, { charge: 2 });
});

// ---------- Wyll's Reversal: fronteira 15 ----------
const comDado = (v: number, fn: () => void) => { const a = M.aleat; M.aleat = () => (v - 1) / 20; try { fn(); } finally { M.aleat = a; } };
prova("Wyll's Reversal", 'fronteira: d20 9 + poder 6 = 15 já copia; d20 8 + 6 = 14 não', () => {
  for (const [dado, copia] of [[9, true], [8, false]] as const) {
    const e = cena({ campo: [...terrenos(3, 0, 'Mountain'), [0, 'Grizzly Bears', { doente: true, obj: { marc: { '+1/+1': 4 } } }], [1, 'Hill Giant']], mao: [[0, "Wyll's Reversal"]] });
    e.por(1, 'Lightning Bolt', { zona: 'mao' }); e.por(1, 'Mountain'); e.turno.ativo = 1; M.avancar(e); let alvos = 0;
    for (let g = 0; e.perg && g < 30 && !(e.pilha.length && e.perg.j === 0); g++) { const p = e.perg; let k = -1;
      if (p.j === 1 && p.tipo === 'alvo') k = p.ops.findIndex((o: any) => o.o === objN(e, 0, 'Grizzly Bears').id);
      else if (p.j === 1 && !e.pilha.length) k = p.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt');
      if (k < 0) k = p.ops.findIndex((o: any) => o.a === 'passar'); M.responder(e, k >= 0 ? k : 0, (x: any) => x.perg && x.perg.j === 0 && x.pilha.length > 0); }
    ok(e.pilha.length && e.perg.j === 0, 'Bolt na pilha');
    comDado(dado, () => { respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === "Wyll's Reversal");
      resolveTudo(e, (p: any) => { if (p.tipo !== 'alvo') return -1; alvos++; return alvos === 1 ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o]?.n === 'Hill Giant') : p.ops.findIndex((o: any) => o.jog === 1); }); });
    igual(e.jogs[1].vida, copia ? 37 : 40, copia ? 'cópia no oponente' : 'sem cópia');
  }
});

// ---------- Zenith Chronicler: só a PRIMEIRA multicolorida do jogador no turno ----------
prova('Zenith Chronicler', 'a segunda multicolorida do mesmo jogador no turno não compra de novo', () => {
  const e = cena({ jogs: 3, campo: [[1, 'Zenith Chronicler'], ...terrenos(4, 0, 'Mountain'), ...terrenos(0, 0, 'Plains')], mao: [[0, 'Boros Charm'], [0, 'Boros Charm']] });
  for (let i = 0; i < 2; i++) e.por(0, 'Plains');
  const m = () => [0, 1, 2].map(j => e.jogs[j].zonas.mao.length);
  const m0 = m();
  e.perg = null!; M.avancar(e); conj(e, 'Boros Charm'); resolveTudo(e); const m1 = m(); ok(m1[0] === m0[0] - 1 && m1[1] === m0[1] + 1, '1ª comprou (controle)'); conj(e, 'Boros Charm'); resolveTudo(e);
  igual(m().map((n, j) => n - m1[j]), [-1, 0, 0], 'a 2ª não dispara (só sai da mão)');
});
prova('Zenith Chronicler', 'mágica de uma cor só não dispara', () => {
  const e = cena({ jogs: 3, campo: [[1, 'Zenith Chronicler'], [0, 'Mountain']], mao: [[0, 'Shock']] }); const m0 = [1, 2].map(j => e.jogs[j].zonas.mao.length);
  e.perg = null!; M.avancar(e); conj(e, 'Shock'); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1);
  igual([1, 2].map(j => e.jogs[j].zonas.mao.length), m0);
});

// ---------- Past in Flames: só o MEU cemitério, só instantânea/feitiço ----------
prova('Past in Flames', 'o Raio do cemitério do OPONENTE e uma criatura do meu não ganham recapitular', () => {
  const e = cena({ campo: terrenos(6, 0, 'Mountain'), mao: [[0, 'Past in Flames']] }); e.por(1, 'Lightning Bolt', { zona: 'cemiterio' }); e.por(0, 'Hill Giant', { zona: 'cemiterio' }); e.por(0, 'Shock', { zona: 'cemiterio' });
  joga(e, 'Past in Flames'); e.perg = null!; M.avancar(e);
  const ofer = e.perg.ops.filter((o: any) => o.a === 'conjurar').map((o: any) => e.objs[o.id].n + '/' + e.objs[o.id].dono);
  igual(ofer.sort(), ['Shock/0'], 'só o Shock meu');
});

// ---------- Dance of the Dead: três jogadores ----------
prova('Dance of the Dead', 'três jogadores: criatura do oponente 2 encantada por mim — só o oponente 2 é perguntado, na manutenção dele; o 1 e eu não', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Dance of the Dead'], [2, 'Grizzly Bears', { virada: true }], [2, 'Swamp'], [2, 'Swamp']] });
  const D = objN(e, 0, 'Dance of the Dead'), u = objN(e, 2, 'Grizzly Bears'); D.anexo = { id: u.id, ts: u.ts }; e.vCamada = (e.vCamada || 0) + 1;
  const quem: number[] = [];
  for (let g = 0; g < 900 && !(e.turno.ativo === 2 && e.turno.passo === 'principal1'); g++) {
    if (!e.perg) { M.avancar(e); continue; }
    const k = e.perg.ops.findIndex((o: any) => o.a === 'pagar');
    if (k >= 0) { quem.push(e.perg.j); M.responder(e, k, () => false); continue; }
    const p = e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto'); M.responder(e, p >= 0 ? p : 0, () => false);
  }
  igual(quem, [2]); igual(u.virada, false);
});

// ---------- Inspirit: "other" artifact ----------
prova('Inspirit, Flagship Vessel', 'o alvo é OUTRO artefato: com só o próprio Inspirit no campo, ele não se escolhe (sem marcador a mais)', () => {
  const e = cena({ campo: [[0, 'Inspirit, Flagship Vessel']] }); objN(e, 0, 'Inspirit, Flagship Vessel').marc.charge = 1;
  e.perg = null!; andaAte(e, 'inicioCombate', (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === 1) : -1); M.avancar(e); resolveTudo(e, (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === 1) : -1);
  igual(objN(e, 0, 'Inspirit, Flagship Vessel').marc.charge, 1, 'continua com 1');
});
prova('Inspirit, Flagship Vessel', 'só no MEU combate: no combate do oponente não dispara', () => {
  const e = cena({ campo: [[0, 'Inspirit, Flagship Vessel'], [0, 'Sol Ring']] }); objN(e, 0, 'Inspirit, Flagship Vessel').marc.charge = 1; e.turno.ativo = 1; e.perg = null!;
  andaAte(e, 'inicioCombate', (p: any) => p.tipo === 'modo' ? p.ops.findIndex((o: any) => o.m === 1) : -1); M.avancar(e); resolveTudo(e);
  igual((objN(e, 0, 'Sol Ring').marc as any).charge || 0, 0);
});

// ---------- Lapis Orb: mana de outra fonte ----------
prova('Lapis Orb of Dragonkind', 'Dragão pago só com terrenos (Orbe já virado): sem vidência', () => {
  const e = cena({ campo: [[0, 'Lapis Orb of Dragonkind', { virada: true }], ...terrenos(6, 0, 'Swamp')], mao: [[0, 'Kokusho, the Evening Star']] }); let v = 0;
  e.perg = null!; M.avancar(e); conj(e, 'Kokusho, the Evening Star'); resolveTudo(e, (p: any) => { if (p.tipo === 'videncia') v++; return -1; });
  igual(v, 0); ok(noCampo(e, 0).includes('Kokusho, the Evening Star'), 'Kokusho entrou');
});
