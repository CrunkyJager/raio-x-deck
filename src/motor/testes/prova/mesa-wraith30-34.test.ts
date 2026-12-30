// src/motor/testes/prova/mesa-wraith30-34.test.ts — WRAITHSEER nuvem 30/12: reprovadas viradas (consertos pela causa). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, mais1, andaAte, ate, fecha, atacaCom } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const conjura = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n); resolveTudo(e, f); };

// ── família: convergir em permanente (207.2c: a mana gasta para conjurá-la segue na permanente que a mágica vira) ──
const CC = 'Crystalline Crawler';
prova('Regra: convergir em permanente', 'a permanente que resolve guarda as cores gastas; posta no campo sem conjurar conta 0', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Island'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, CC]] }); conjura(e, CC);
  igual(mais1(objN(e, 0, CC)), 2, 'W e U: duas cores (incolor não conta)');
  const s = cena({ mao: [[0, CC]] }); const o = s.jogs[0].zonas.mao.map((i: number) => s.objs[i]).find((x: any) => x.n === CC);
  o.coresPagas = 3; M.mover(s, o.id, 'campo');
  igual(mais1(objN(s, 0, CC)), 0, 'não conjurada: nenhuma mana foi gasta (resto antigo não vale)');
});
prova('Crystalline Crawler', 'Converge — This creature enters with a +1/+1 counter on it for each color of mana spent to cast it (W, U, B, R: quatro)', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Island'], [0, 'Swamp'], [0, 'Mountain']], mao: [[0, CC]] }); conjura(e, CC);
  igual(mais1(objN(e, 0, CC)), 4);
});

// ── família: "if it was attacking" na criatura que saiu (603.10a: a foto guarda o combate; no gatilho pendente vai no combLki) ──
const GK = 'Garna, Bloodfist of Keld', GB = 'Grizzly Bears', HG = 'Hill Giant', KD = 'Kardur, Doomscourge';
const vida = (e: any, j: number) => e.jogs[j].vida;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const bloqueiaCom = (e: any, n: string) => andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'bloquear' && e.objs[o.id].n === n) : -1);
prova('Regra: estava atacando (LKI)', 'atacante que morre bloqueado conta como atacando para quem o vê sair; sem atacar, não', () => {
  const e = cena({ campo: [[1, KD], [0, GB], [1, HG]] }); const v0 = vida(e, 0);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); bloqueiaCom(e, HG);
  ok(naZona(e, 0, 'cemiterio').includes(GB), 'o Urso morreu bloqueado'); igual(vida(e, 0), v0 - 1, 'Kardur: uma criatura atacante morreu (oponente do Kardur perde 1)');
  const s = cena({ campo: [[1, KD], [0, GB]] }); const w0 = vida(s, 0);
  M.executar(s, { op: 'destruir', em: 'este' }, { voce: 0, este: objN(s, 0, GB).id, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' })); M.avancar(s); resolveTudo(s);
  igual(vida(s, 0), w0, 'fora do combate: não estava atacando');
});
prova('Garna, Bloodfist of Keld', 'Whenever another creature you control dies, draw a card if it was attacking (morre bloqueada: compro, sem dano)', () => {
  const e = cena({ campo: [[0, GK], [0, GB], [1, HG]] });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); const v1 = vida(e, 1), m0 = mao(e); bloqueiaCom(e, HG);
  ok(naZona(e, 0, 'cemiterio').includes(GB), 'o Urso morreu'); igual([mao(e), vida(e, 1)], [m0 + 1, v1]);
});
