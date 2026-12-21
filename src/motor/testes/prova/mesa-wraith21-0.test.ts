// src/motor/testes/prova/mesa-wraith21-0.test.ts — WRAITHSEER nuvem 21/12: famílias de "falta" consertadas pela causa.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, cena, M, ok, igual, ativa, resolveTudo, naZona, objN, noCampo, terrenos } from './ajuda';

const terr = (n: number, t: string) => terrenos(n, 0, t) as [number, string][];
const noCampoN = (e: any, j: number) => noCampo(e, j);

const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const nomeN = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id]?.n === n);
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
// carta sua de fora do jogo (400.11): fica em zonas.foraDoJogo (no jogo de verdade vem de Deck.foraDoJogo)
const foraDoJogo = (e: any, j: number, n: string) => { const o = e.por(j, n, { zona: 'exilio' }); const ex = e.jogs[j].zonas.exilio;
  ex.splice(ex.indexOf(o.id), 1); e.jogs[j].zonas.foraDoJogo.push(o.id); o.zona = 'foraDoJogo'; return o; };

// ---------- família: fora do jogo (400.11) ----------
prova('Karn, the Great Creator', '−2: põe na mão um artefato seu de fora do jogo', () => {
  const e = cena({ campo: [[0, 'Karn, the Great Creator']] }); foraDoJogo(e, 0, 'Sol Ring');
  ativa(e, 'Karn, the Great Creator', 1); resolveTudo(e, ou(sim, nomeN(e, 'Sol Ring')));
  igual(naZona(e, 0, 'mao'), ['Sol Ring']); igual(naZona(e, 0, 'foraDoJogo'), []);
  igual(objN(e, 0, 'Karn, the Great Creator').marc.loyalty, 3, 'lealdade 5 − 2');
});
prova('Karn, the Great Creator', '−2: ou um artefato seu exilado (controle: o de fora do jogo fica)', () => {
  const e = cena({ campo: [[0, 'Karn, the Great Creator']] }); foraDoJogo(e, 0, 'Sol Ring'); e.por(0, 'Mind Stone', { zona: 'exilio' });
  ativa(e, 'Karn, the Great Creator', 1); resolveTudo(e, ou(sim, nomeN(e, 'Mind Stone')));
  igual(naZona(e, 0, 'mao'), ['Mind Stone']); igual(naZona(e, 0, 'foraDoJogo'), ['Sol Ring']);
});
prova('Karn, the Great Creator', 'controle: carta de fora do jogo não é "qualquer zona" nem do oponente', () => {
  const e = cena({ campo: [[0, 'Karn, the Great Creator']] }); foraDoJogo(e, 1, 'Sol Ring');
  ok(!M.idsDaZona(e, 'qualquer').some((id: number) => e.objs[id].zona === 'foraDoJogo'), 'qualquer sem fora do jogo');
  ativa(e, 'Karn, the Great Creator', 1); resolveTudo(e, ou(sim, nomeN(e, 'Sol Ring')));
  igual(naZona(e, 0, 'mao'), [], 'o Sol Ring é do oponente');
});
prova('Vivien, Arkbow Ranger', '−5: pode pôr na mão uma criatura sua de fora do jogo', () => {
  const e = cena({ campo: [[0, 'Vivien, Arkbow Ranger']] }); foraDoJogo(e, 0, 'Grizzly Bears');
  objN(e, 0, 'Vivien, Arkbow Ranger').marc.loyalty = 5;   // só o −5 é oferecido (sem criatura para o +1 e o −3)
  ativa(e, 'Vivien, Arkbow Ranger', 0); resolveTudo(e, ou(sim, nomeN(e, 'Grizzly Bears')));
  igual(naZona(e, 0, 'mao'), ['Grizzly Bears']);
});
prova('Invasion of Arcavios', 'ao entrar: busca instantânea/feitiço no grimório, cemitério e/ou fora do jogo', () => {
  const e = cena({ mao: [[0, 'Invasion of Arcavios']], campo: [[0, 'Island'], [0, 'Island'], [0, 'Island'], [0, 'Island'], [0, 'Island']] });
  e.por(0, 'Lightning Bolt', { zona: 'cemiterio' }); foraDoJogo(e, 0, 'Counterspell');
  M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'conjurar'); M.responder(e, k, () => false);
  resolveTudo(e, ou(nomeN(e, 'Counterspell'), sim));
  igual(naZona(e, 0, 'mao'), ['Counterspell']); igual(naZona(e, 0, 'cemiterio'), ['Lightning Bolt']);
});

// ---------- família: manutenção do controlador do objeto anexado (deQuem ctrlAnexada) ----------
// "At the beginning of the upkeep of enchanted creature's controller, that player may pay {1}{B}. If the player does, untap that creature."
const danca = (dono: number) => {
  const e = cena({ campo: [[0, 'Dance of the Dead'], [dono, 'Grizzly Bears', { virada: true }], [0, 'Swamp'], [0, 'Swamp'], [1, 'Swamp'], [1, 'Swamp']] });
  const D = objN(e, 0, 'Dance of the Dead'), u = objN(e, dono, 'Grizzly Bears'); D.anexo = { id: u.id, ts: u.ts }; e.vCamada = (e.vCamada || 0) + 1;
  return { e, u };
};
// até a manutenção do jogador j, pagando o que pedirem e anotando quem foi perguntado
const ateManutencao = (e: any, j: number, perguntados: number[]) => {
  for (let g = 0; g < 600 && !(e.turno.ativo === j && e.turno.passo === 'principal1'); g++) {
    if (!e.perg) { M.avancar(e); continue; }
    const k = e.perg.ops.findIndex((o: any) => o.a === 'pagar');
    if (k >= 0) { perguntados.push(e.perg.j); M.responder(e, k, () => false); continue; }
    const p = e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.a === 'pronto'); M.responder(e, p >= 0 ? p : 0, () => false);
  }
};
prova('Dance of the Dead', 'na manutenção de quem controla a criatura encantada, ESSE jogador pode pagar {1}{B} e desvirá-la', () => {
  const { e, u } = danca(1); const quem: number[] = [];
  ateManutencao(e, 1, quem);
  igual(quem, [1], 'só o oponente (controlador da criatura) foi perguntado, no turno dele'); igual(u.virada, false, 'desvirou');
});
prova('Dance of the Dead', 'controle: criatura sua — paga você, na sua manutenção (não na do oponente)', () => {
  const { e, u } = danca(0); const quem: number[] = [];
  ateManutencao(e, 1, quem); igual(quem, [], 'na manutenção do oponente nada'); igual(u.virada, true);
  ateManutencao(e, 0, quem); igual(quem, [0]); igual(u.virada, false);
});

// ---------- família: buscar e conjurar direto do grimório (buscar fica) ----------
// "{R/W}, Unattach Sunforger: Search your library for a red or white instant card with mana value 4 or less and cast that card
// without paying its mana cost. Then shuffle."
const forja = () => {
  const e = cena({ campo: [[0, 'Sunforger'], [0, 'Grizzly Bears', { doente: true }], [0, 'Mountain'], [1, 'Hill Giant']] });
  const S = objN(e, 0, 'Sunforger'), u = objN(e, 0, 'Grizzly Bears'); S.anexo = { id: u.id, ts: u.ts }; e.vCamada = (e.vCamada || 0) + 1;
  return e;
};
prova('Sunforger', 'busca instantânea vermelha/branca de VM ≤ 4 e a conjura de graça direto do grimório (não passa pelo exílio)', () => {
  const e = forja(); e.por(0, 'Lightning Bolt', { zona: 'grimorio' }); e.por(0, 'Counterspell', { zona: 'grimorio' });
  const B = e.jogs[0].zonas.grimorio.map((id: number) => e.objs[id]).find((o: any) => o.n === 'Lightning Bolt')!; const ex: string[] = []; const de: string[] = [];
  ativa(e, 'Sunforger'); resolveTudo(e, (p: any) => {
    ex.push(...naZona(e, 0, 'exilio')); de.push(p.tipo + ':' + B.zona);
    const k = p.ops.findIndex((o: any) => o.id === B.id); return k >= 0 ? k : p.ops.findIndex((o: any) => o.jog === 1);
  });
  igual(de, ['buscar:grimorio', 'alvo:grimorio'], 'achada e conjurada do grimório (alvos antes de ir à pilha)'); igual(ex, [], 'nada passou pelo exílio'); igual(e.jogs[1].vida, 37, 'Bolt no oponente');
  igual(naZona(e, 0, 'cemiterio'), ['Lightning Bolt']); ok(naZona(e, 0, 'grimorio').includes('Counterspell'), 'Counterspell (azul) fica');
  igual(objN(e, 0, 'Sunforger').anexo ?? null, null, 'desanexou');
});
prova('Sunforger', 'controle: sem instantânea válida nada é conjurado e o grimório é embaralhado', () => {
  const e = forja(); e.por(0, 'Counterspell', { zona: 'grimorio' });
  ativa(e, 'Sunforger'); resolveTudo(e);
  igual(naZona(e, 0, 'exilio'), []); ok(naZona(e, 0, 'grimorio').includes('Counterspell'), 'fica no grimório');
});
