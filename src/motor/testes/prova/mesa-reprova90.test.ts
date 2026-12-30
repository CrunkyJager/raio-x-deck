// src/motor/testes/prova/mesa-reprova90.test.ts — EXARCH nuvem 30/12: segunda prova (ângulos que os casos do conserto não cobriam).
// Esperado: Oracle (Scryfall), nunca o JSON do banco. Cartas: Great Gilded Boat, Ether, Magosi, Chandra the Firebrand, Stranglehold, Boommobile, Brazen Borrower.
import { prova, reprovada, cena as cenaBase, M, ok, igual, resolveTudo, noCampo, terrenos, conj, objN, ativa, andaAte, ate, atacaCom, fecha, naZona } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const semBloqueio = (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1;
const proximos = (e: any, k: number) => { const r: number[] = []; for (let i = 0; i < k; i++) { const t = e.turno.n; andaAte(e, 'final', sim); while (e.turno.n === t) andaAte(e, 'manutencao', sim); r.push(e.turno.ativo); } return r; };

// ── Great Gilded Boat: "Whenever you attack" — só quando EU ataco (o ataque do oponente não compra)
prova('Great Gilded Boat', 'o ataque do oponente não dispara (é "whenever YOU attack"): nada de comprar/descartar para mim', () => {
  const e = cena({ campo: [[0, 'Great Gilded Boat'], [1, 'Grizzly Bears']], mao: [[0, 'Island']] }); e.por(0, 'Hill Giant', { zona: 'grimorio' });
  e.perg = null; e.turno.ativo = 1; const m = naZona(e, 0, 'mao').length;
  ate(e, 'atacar'); atacaCom(e, objN(e, 1, 'Grizzly Bears'), { jog: 0 }); fecha(e, 'atacar');
  andaAte(e, 'principal2', ou(semBloqueio, sim));
  igual(naZona(e, 0, 'mao').length, m, 'minha mão não mudou'); igual(naZona(e, 0, 'cemiterio'), [], 'nada descartado');
  igual(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha).length, 0, 'sem ficha');
});

// ── Chandra, the Firebrand / Ether: a cópia pode mirar outro alvo (3 jogadores) e só uma vez
prova('Chandra, the Firebrand', '−2 (3 jogadores): Bolt no oponente 1, a cópia pode mirar o oponente 2 (3 cada), e o Bolt seguinte não é copiado', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Chandra, the Firebrand'], ...terrenos(2, 0, 'Mountain')], mao: [[0, 'Lightning Bolt'], [0, 'Lightning Bolt']] });
  const v1 = e.jogs[1].vida, v2 = e.jogs[2].vida; const o = objN(e, 0, 'Chandra, the Firebrand'); o.marc.loyalty = 3; o.lealTurno = 0; e.perg = null; M.avancar(e);
  ativa(e, 'Chandra, the Firebrand', 1); resolveTudo(e, sim);
  let k = 0; M.avancar(e); conj(e, 'Lightning Bolt');
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { k++; return alvoJ(k === 1 ? 1 : 2)(p); } if (p.tipo === 'talvez') return p.ops.findIndex((x: any) => x.a === 'sim'); return -1; });
  igual([v1 - e.jogs[1].vida, v2 - e.jogs[2].vida], [3, 3], 'Bolt no 1 e cópia no 2 (ou ambos somando 6 em jogadores diferentes)');
  M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, alvoJ(1));
  igual([v1 - e.jogs[1].vida, v2 - e.jogs[2].vida], [6, 3], 'o segundo Bolt é só um (sem cópia)');
});

// ── Magosi: turno extra com 3 jogadores (depois deste vem o meu extra, depois o oponente 1)
prova('Magosi, the Waterveil', '3 jogadores: {T}, tirar eon e voltar à mão: turno extra meu e depois segue o oponente 1', () => {
  const e = cena({ jogs: 3, campo: [[0, 'Magosi, the Waterveil']] });
  (objN(e, 0, 'Magosi, the Waterveil').marc as any).eon = 1; ativa(e, 'Magosi, the Waterveil', 0); resolveTudo(e);
  igual(naZona(e, 0, 'mao'), ['Magosi, the Waterveil'], 'voltou à mão'); igual(proximos(e, 3), [0, 1, 2], 'extra meu, depois 1, depois 2');
});

// ── Stranglehold sob controle do OPONENTE: "an opponent" é relativo ao controlador
prova('Stranglehold', 'controlada pelo oponente: o turno extra DELE continua, o MEU (oponente dele) é pulado', () => {
  const e = cena({ campo: [[1, 'Stranglehold']] }); e.perg = null; e.turnosExtra = [0]; igual(proximos(e, 2), [1, 0], 'meu extra some');
  const f = cena({ campo: [[1, 'Stranglehold']] }); f.perg = null; f.turnosExtra = [1]; igual(proximos(f, 2), [1, 1], 'o extra dele fica: extra do 1, depois o turno normal dele');
});

// ── Boommobile: a mana restrita paga de fato a habilidade ({X}{2}{R}: X de dano) e não paga mágica
reprovada('Boommobile', 'a mana restrita (4, qualquer cor) paga a habilidade do Boommobile com X=1: o dano X sai', 'pagando {X}{2}{R} só com a mana restrita (soH) o motor não pergunta X: gasta as 4 manas e põe o +1/+1, mas o dano é 0 (com terrenos o mesmo texto dá X=1)', () => {
  const e = cena({ campo: terrenos(4, 0, 'Mountain'), mao: [[0, 'Boommobile'], [0, 'Lightning Bolt']] });
  conj(e, 'Boommobile');
  for (let g = 0; g < 40 && e.pilha.length; g++) { if (!e.perg) M.avancar(e, (x: any) => !x.pilha.length); if (!e.perg) break; M.responder(e, Math.max(0, e.perg.ops.findIndex((o: any) => o.a === 'passar' || o.v === 'R')), (x: any) => !x.pilha.length); }
  ok(noCampo(e, 0).includes('Boommobile'), 'entrou');
  const v = e.jogs[1].vida; M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'conjurar'), 'a restrita não paga o Bolt'); ativa(e, 'Boommobile', 0);
  resolveTudo(e, ou((p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === 1) : -1, alvoJ(1), sim));
  igual(v - e.jogs[1].vida, 1, 'X=1 de dano no oponente (pago só com a mana restrita: {X}{2}{R} = 4)');
});

// ── Brazen Borrower: bloqueio de verdade no combate
prova('Brazen Borrower', 'combate: o Urso do oponente atacando — o Borrower não é oferecido como bloqueador; a Storm Crow (voar) — é', () => {
  const ofertas = (atacante: string) => {
    const e = cena({ campo: [[1, atacante], [0, 'Brazen Borrower']] }); e.perg = null; e.turno.ativo = 1; let vistos = false;
    ate(e, 'atacar'); atacaCom(e, objN(e, 1, atacante), { jog: 0 }); fecha(e, 'atacar');
    andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear') { vistos = vistos || p.ops.some((o: any) => o.a === 'bloquear'); return p.ops.findIndex((o: any) => o.a === 'pronto'); } return sim(p); });
    return vistos;
  };
  igual([ofertas('Grizzly Bears'), ofertas('Storm Crow')], [false, true], 'só bloqueia voadora');
});
