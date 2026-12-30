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

// ── família: restrição de alvo que depende do custo escolhido (601.2b antes de 601.2c: a opção de conjurar já vê o custo) ──
const WA = 'Wash Away', MD = 'Storm Crow';
const oponenteConjura = (e: any, nome: string, ilhas = 2) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < ilhas; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; e.perg && e.perg.j !== 0 && e.pilha.length && e.perg.tipo === 'acao' && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
};
const opsWA = (e: any) => { if (!e.perg) M.avancar(e); return e.perg.ops.filter((o: any) => o.a === 'conjurar' && e.objs[o.id].n === WA); };
prova('Regra: alvo conforme o custo escolhido', 'a opção de conjurar pelo alternativo confere os alvos com esse custo (só ele é oferecido quando só ele tem alvo)', () => {
  const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, WA]] }); oponenteConjura(e, MD);
  igual(opsWA(e).length, 1, 'oferecida (o normal não tem alvo; o alternativo tem)');
  const u = cena({ campo: terrenos(1, 0, 'Island'), mao: [[0, WA]] }); oponenteConjura(u, MD);
  igual(opsWA(u).length, 0, 'controle: só o {U} pagável, sem alvo legal por ele');
});
prova('Wash Away', 'Cleave {1}{U}{U}: sem os colchetes, Counter target spell (anula o Storm Crow conjurado da mão)', () => {
  const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, WA]] }); oponenteConjura(e, MD);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === WA && !o.normal); resolveTudo(e);
  ok(!noCampo(e, 1).includes(MD), 'não entrou'); ok(naZona(e, 1, 'cemiterio').includes(MD), 'anulado');
});
