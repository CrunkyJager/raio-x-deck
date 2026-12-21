// src/motor/testes/prova/mesa-wraith21-11.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, objN, ate, atacaCom, fecha, andaAte, resolveTudo, noCampo } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);

// ── família "mana restrita que também paga habilidade" (so.ouHabilidade: já existia; a falta estava desatualizada) ──
const reservaPara = (fonte: string, para: string, hab: boolean) => {
  const e = cena({ campo: [[0, fonte], [0, 'Mind Stone'], [0, 'Scourge of Valkas']], mao: [[0, 'Ornithopter'], [0, 'Lightning Bolt']] }); e.pend = [];
  const f = objN(e, 0, fonte), fx = M.carta(fonte).atv.find((x: any) => x.deMana && x.fx[0].so).fx[0];
  M.executar(e, fx, { voce: 0, este: f.id, alvos: [], ilegal: {}, lki: {} }, () => ({ a: 'nao' }));
  const o = e.campo.map((id: number) => e.objs[id]).find((x: any) => x.n === para) || e.por(0, para, { zona: 'mao' });
  return M.somaMana(M.reservaCom(e, 0, hab ? { ...o, hab: { fonte: o.id } } : o));
};
for (const n of ['Cargo Ship', 'Fabrication Foundry']) {
  prova(n, 'a mana restrita paga mágica de artefato e habilidade de artefato; não paga habilidade de criatura nem instantânea', () => {
    igual([reservaPara(n, 'Mind Stone', true), reservaPara(n, 'Scourge of Valkas', true), reservaPara(n, 'Ornithopter', false), reservaPara(n, 'Lightning Bolt', false)], [1, 0, 1, 0]);
  });
}

// ── família "Equipamento que se transforma em criatura" (desanexar + transformar; gatilho perdeJogo de qualquer jogador) ──
const EB = 'Elbrus, the Binding Blade', WU = 'Withengar Unbound', URSO = 'Grizzly Bears';
const elbrus = () => {
  const e = cena({ campo: [[0, EB], [0, URSO]], jogs: 3 }); e.pend = [];
  const b = objN(e, 0, EB), u = objN(e, 0, URSO); b.anexo = { id: u.id, ts: u.ts }; e.vCamada = (e.vCamada || 0) + 1;
  ok(M.poder(e, u) === 3, 'equipada: +1/+0');
  ate(e, 'atacar'); atacaCom(e, u); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); resolveTudo(e);
  return { e, b: e.objs[b.id], u };
};
prova(EB, 'a equipada dá dano de combate a um jogador: desanexa Elbrus e depois transforma (Withengar 13/13 solto no campo)', () => {
  const { e, b, u } = elbrus();
  igual([b.zona, b.n === WU || M.dadoDe(e, b).n === WU, !!b.anexo, M.temTipo(e, b, 'Creature'), M.poder(e, b), M.poder(e, u)], ['campo', true, false, true, 13, 2]);
});
prova(EB, 'Withengar: sempre que um jogador perde o jogo, põe 13 marcadores +1/+1 nele', () => {
  const { e, b } = elbrus(); e.jogs[2].vida = 0; M.avancar(e); resolveTudo(e); ok(e.jogs[2].saiu, 'o 2 perdeu');
  igual([b.marc['+1/+1'] || 0, M.poder(e, b)], [13, 26]); ok(noCampo(e, 0).length === 2);
});
prova(EB, 'controle: sem dano a jogador, segue equipamento preso e não transforma', () => {
  const e = cena({ campo: [[0, EB], [0, URSO]] }); const b = objN(e, 0, EB), u = objN(e, 0, URSO); b.anexo = { id: u.id, ts: u.ts };
  M.avancar(e); igual([M.temTipo(e, b, 'Creature'), !!b.anexo], [false, true]);
});

// ── família "proteção contra [filtro] lido no objeto fonte" (kw protecao com f; antes só cor/tipo do dado) ──
const GD = 'Geyadrone Dihada', BOLT = 'Lightning Bolt';
const ctxDe = (j: number, id: number) => ({ voce: j, este: id, alvos: [], ilegal: {}, lki: {} });
prova(GD, 'proteção contra permanentes com marcador de corrupção: não é alvo nem leva dano deles; sem o marcador, leva', () => {
  const e = cena({ campo: [[0, GD], [1, 'Prodigal Pyromancer'], [1, 'Hill Giant']] }); e.pend = [];
  const g = objN(e, 0, GD), py = objN(e, 1, 'Prodigal Pyromancer'), hg = objN(e, 1, 'Hill Giant'); g.marc.loyalty = 4;
  const dano = (F: any) => { const l = g.marc.loyalty; M.executar(e, { op: 'dano', em: { alvo: 0 }, qtd: 1 } as any, { ...ctxDe(1, F.id), alvos: [[{ o: g.id, ts: g.ts }]], defAlvos: [{}] } as any, () => ({ a: 'nao' })); return l - g.marc.loyalty; };
  igual([M.protegeDe(e, g, M.dadoDe(e, py), py), dano(py)], [false, 1], 'sem corrupção: leva');
  py.marc.corruption = 1; hg.marc.corruption = 1;
  igual([M.protegeDe(e, g, M.dadoDe(e, py), py), dano(py), M.protegeDe(e, g, M.dadoDe(e, hg), hg)], [true, 0, true], 'com corrupção: protegida');
});
prova(GD, 'controle: mágica (na pilha, não permanente) com a mesma cor segue mirando e dando dano', () => {
  const e = cena({ campo: [[0, GD]], mao: [[1, BOLT]] }); const g = objN(e, 0, GD), b = e.por(1, BOLT, { zona: 'mao' }); b.zona = 'pilha';
  b.marc = { corruption: 1 }; ok(!M.protegeDe(e, g, M.dadoDe(e, b), b), 'filtro com zona campo: só permanente');
});
prova('regra: proteção de filtro (702.16, kw protecao f)', 'a criatura com proteção contra criaturas viradas não é bloqueada por criatura virada; pela desvirada sim', () => {
  const e = cena({ campo: [[0, 'Hill Giant'], [1, URSO]] }); const hg = objN(e, 0, 'Hill Giant'), u = objN(e, 1, URSO);
  hg.kwExtra = undefined; const prot = (o: any) => M.protegeDe(e, { ...hg, ctrl: 0 } as any, M.dadoDe(e, o), o);
  const k = { k: 'protecao', f: { tipo: ['Creature'], virada: true, zona: 'campo' } };
  const kwDe = M.kwDe; M.kwDe = (ee: any, o: any) => o.id === hg.id ? [k] : kwDe(ee, o);
  try { igual(prot(u), false); u.virada = true; igual(prot(u), true); ok(!M.protegeDe(e, hg, M.dadoDe(e, hg), hg), 'a própria não conta'); } finally { M.kwDe = kwDe; }
});

// ── família "contemplar (behold) no entra virado a menos que" (aMenosQue.custo.revelar.ouControla: sua no campo OU revelada da mão) ──
const TS = "Theorist's Sanctum", JRS = 'Jace, Reality Sculptor';
const sanctum = (campo: any[], mao: any[], escolhe: string) => {
  const e = cena({ campo, mao: [[0, TS], ...mao] }); M.avancar(e); const vi: string[] = [];
  const k = e.perg.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === TS); ok(k >= 0, 'jogar o terreno'); M.responder(e, k);
  resolveTudo(e, (p: any) => { if (p.tipo !== 'aMenosQue') return -1; vi.push(...p.ops.map((o: any) => o.a + (o.rid !== undefined ? ':' + e.objs[o.rid].zona : '')));
    return p.ops.findIndex((o: any) => o.a === escolhe); });
  return [vi, objN(e, 0, TS).virada];
};
prova(TS, 'contemplar um Jace: o Jace que você controla OU uma carta Jace revelada da mão; sem contemplar entra virada', () => {
  igual(sanctum([[0, JRS]], [], 'revelar'), [['naoPagar', 'revelar:campo'], false], 'Jace no campo');
  igual(sanctum([], [[0, JRS]], 'revelar'), [['naoPagar', 'revelar:mao'], false], 'Jace na mão');
  igual(sanctum([[0, JRS]], [], 'naoPagar'), [['naoPagar', 'revelar:campo'], true], 'pode não contemplar');
});
prova(TS, 'controle: sem Jace (nem no campo nem na mão; um Urso não serve) entra virada', () => {
  igual(sanctum([[0, URSO]], [[0, 'Hill Giant']], 'revelar'), [[], true], 'só não pagar: nem pergunta');
});
prova('regra: contemplar (revelar.ouControla)', 'sem ouControla (Gilt-Leaf Palace) a permanente do campo não paga: só revelar da mão', () => {
  const e = cena({ campo: [[0, 'Llanowar Elves']], mao: [[0, 'Gilt-Leaf Palace']] }); M.avancar(e); const vi: string[] = [];
  M.responder(e, e.perg.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Gilt-Leaf Palace'));
  resolveTudo(e, (p: any) => { if (p.tipo === 'aMenosQue') vi.push(...p.ops.map((o: any) => o.a)); return -1; });
  igual(vi, [], 'só não pagar: nem pergunta'); igual(objN(e, 0, 'Gilt-Leaf Palace').virada, true);
});

// ── família "filtro já existente não escrito no json" (tipoEmComum doEvento, como Shared Animosity) ──
const IC = 'Invasion of New Capenna';
prova(IC, 'Holy Frazzle-Cannon: a equipada ataca → +1/+1 nela e em cada OUTRA criatura sua que compartilha um tipo de criatura com ela', () => {
  const e = cena({ campo: [[0, IC], [0, 'Llanowar Elves'], [0, 'Elvish Mystic'], [0, URSO], [1, 'Elvish Visionary']] }); e.pend = [];
  const c = objN(e, 0, IC), le = objN(e, 0, 'Llanowar Elves'); c.face = 0; c.anexo = { id: le.id, ts: le.ts }; e.vCamada = (e.vCamada || 0) + 1; le.doente = false;
  ate(e, 'atacar'); atacaCom(e, le); fecha(e, 'atacar'); resolveTudo(e);
  const m = (j: number, n: string) => objN(e, j, n).marc['+1/+1'] || 0;
  igual([m(0, 'Llanowar Elves'), m(0, 'Elvish Mystic'), m(0, URSO), m(1, 'Elvish Visionary')], [1, 1, 0, 0]);
});
