// src/motor/testes/prova/mesa-wraith21-20.test.ts — WRAITHSEER nuvem 21/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, objN, conj, resolveTudo, terrenos, ate, atacaCom, fecha, andaAte, ativa as ativa_ } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);

// ── família "igual à diferença" (qtd.menos: uma conta menos outra antes do piso 0) ──
const AC = 'Ancient Cellarspawn';
const cellar = (magia: string, terras: string[]) => {
  const e = cena({ campo: [[0, AC], ...terras.map(t => [0, t])], mao: [[0, magia]] }); M.avancar(e);
  ok(conj(e, magia) !== null, 'conjurar ' + magia); resolveTudo(e); return e.jogs[1].vida;
};
prova(AC, 'conjura Horror com o desconto (Plague Stinger {1}{B} paga só {B}): o oponente alvo perde 2 − 1 = 1', () => {
  igual(cellar('Plague Stinger', ['Swamp']), 39);
});
prova(AC, 'controle: mágica paga por inteiro (Grizzly Bears {1}{G}) não faz ninguém perder vida', () => {
  igual(cellar('Grizzly Bears', ['Forest', 'Forest']), 40);
});
prova('regra: qtd menos ("equal to the difference")', 'conta menos outra conta; negativa vira 0 em quem usa (piso do qtdDe)', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [0, 'Hill Giant'], ...terrenos(3, 1)] });
  const q = (a: string, b: string) => M.qtdDe(e, { conta: { de: { f: { tipo: [a], ctrl: 'voce', zona: 'campo' } }, o: 'quantos' }, menos: { conta: { de: { f: { tipo: [b], ctrl: 'oponente', zona: 'campo' } }, o: 'quantos' } } } as any, { voce: 0, lki: {} } as any);
  igual([q('Creature', 'Creature'), q('Land', 'Land'), q('Creature', 'Land')], [2, 0, 0]);
  const fx = (menos: any) => M.fxSuportado([{ op: 'perderVida', quem: 'voce', qtd: { conta: { de: 'evento', o: 'vm' }, menos } }] as any);
  igual([fx({ conta: { de: 'evento', o: 'manaGasta' } }), fx(2)], [true, false], 'menos só com quantidade contada');
});

// ── família "se a devolvida (anterior) for de um tipo" (objBate anterior depois do mover com f: já existia; não estava escrito) ──
const AA = 'Arid Archway';
const archway = (outra: string) => {
  const e = cena({ campo: [[0, outra]], mao: [[0, AA]], grimorio: 5 }); M.avancar(e); const vi: string[] = [];
  M.responder(e, e.perg.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === AA));
  resolveTudo(e, (p: any) => { vi.push(p.tipo); return -1; });
  return { e, vi, mao: e.jogs[0].zonas.mao.map((id: number) => e.objs[id].n) };
};
prova(AA, 'ao entrar devolve outro Deserto (Desert of the Fervent): vigiar 1', () => {
  const { vi, mao } = archway('Desert of the Fervent'); ok(mao.includes('Desert of the Fervent'), 'voltou: ' + mao); ok(vi.some(t => /vigi/i.test(t)), 'vigiou: ' + vi);
});
prova(AA, 'controle: devolve terreno que não é Deserto (Forest): sem vigiar', () => {
  const { vi, mao } = archway('Forest'); ok(mao.includes('Forest'), 'voltou'); ok(!vi.some(t => /vigi/i.test(t)), 'não vigia: ' + vi);
});

// ── família "não pode ter nem ganhar palavra-chave" (est continuo barraKw: tira a de qualquer timestamp e de marcador) ──
const AI = 'Archetype of Imagination';
const voa = (e: any, j: number, n: string) => M.kwDe(e, objN(e, j, n)).some((k: any) => k.k === 'voar');
prova(AI, 'as do oponente não ganham voar nem de estática mais nova (o Archetype dele) nem de marcador; as suas voam', () => {
  const e = cena({ campo: [[0, AI], [0, 'Grizzly Bears'], [1, 'Hill Giant'], [1, AI], [1, 'Serra Angel']] });
  objN(e, 1, 'Hill Giant').marc = { flying: 1 }; e.vCamada = (e.vCamada || 0) + 1;
  igual([voa(e, 0, 'Grizzly Bears'), voa(e, 1, 'Hill Giant'), voa(e, 1, 'Serra Angel'), voa(e, 0, AI)], [false, false, false, false], 'os dois Archetype barram um ao outro');
});
prova(AI, 'controle: sozinho, as suas criaturas ganham voar e as do oponente perdem o voar impresso', () => {
  const e = cena({ campo: [[0, AI], [0, 'Grizzly Bears'], [1, 'Serra Angel']] });
  igual([voa(e, 0, 'Grizzly Bears'), voa(e, 0, AI), voa(e, 1, 'Serra Angel')], [true, true, false]);
});
prova('regra: barraKw na estática (613.1f, "can\'t have or gain")', 'sem barraKw a perda é por timestamp (a dada depois fica); com barraKw nem ela', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Serra Angel']] }); const u = objN(e, 0, 'Grizzly Bears');
  const perde = (barra: boolean) => ({ modo: 'continuo', afeta: { tipo: ['Creature'], ctrl: 'oponente', zona: 'campo' }, tiraKw: [{ k: 'voar' }], ...(barra ? { barraKw: true } : {}) });
  igual([M.estContOk(perde(true)), M.estContOk({ ...perde(false), barraKw: true, tiraKw: [] })], [true, false], 'barraKw só com tiraKw');
  const dados = M.dadoDe; u.ts = 1; objN(e, 1, 'Serra Angel').ts = 5;
  for (const [barra, esperado] of [[false, true], [true, false]] as const) {
    M.dadoDe = (ee: any, o: any) => o.id === u.id ? { ...dados(ee, o), est: [perde(barra)] } : dados(ee, o);
    try { e.vCamada = (e.vCamada || 0) + 1; igual(voa(e, 1, 'Serra Angel'), barra ? false : false, 'impresso sai nos dois'); objN(e, 1, 'Serra Angel').marc = { flying: 1 }; e.vCamada++;
      igual(voa(e, 1, 'Serra Angel'), esperado, 'marcador: ' + barra); objN(e, 1, 'Serra Angel').marc = {}; } finally { M.dadoDe = dados; }
  }
});

// ── família "deve ser bloqueada se puder" (509.1c, est deveSerBloqueada: requisito do atacante; por modificar até o fim do turno) ──
const AZ = 'Anzrag, the Quake-Mole';
const anzrag = (ativa: boolean, def: any[]) => {
  const e = cena({ campo: [[0, AZ], ...def, ...terrenos(5, 0, 'Mountain'), ...terrenos(2, 0, 'Forest')] }); const a = objN(e, 0, AZ); a.doente = false;
  M.avancar(e); const n0 = e.turno.n; if (ativa) { ok(ativa_(e, AZ) !== null, 'ativar'); resolveTudo(e); ok(M.efTempVivos(e).some((t: any) => t.est.some((s: any) => s.modo === 'deveSerBloqueada')), 'efeito no turno'); }
  ate(e, 'atacar'); ok(e.turno.n === n0, 'mesmo turno: ' + n0 + '→' + e.turno.n); atacaCom(e, a);   // o agente básico declara os bloqueios
  const extra = !!e.perg && e.perg.tipo === 'atacar' && e.turno.n === n0; if (!extra) andaAte(e, 'principal2');
  return { vida: e.jogs[1].vida, urso: e.jogs[1].zonas.cemiterio.some((id: number) => e.objs[id].n === 'Grizzly Bears'), extra };
};
prova(AZ, '{3}{R}{R}{G}{G}: neste turno o defensor tem de bloqueá-la (o Urso bloqueia e morre; bloqueada → combate extra)', () => {
  igual(anzrag(true, [[1, 'Grizzly Bears']]), { vida: 40, urso: true, extra: true });
});
prova(AZ, 'controle: sem ativar, o defensor não bloqueia o 8/4 com o Urso (leva 8, sem combate extra)', () => {
  igual(anzrag(false, [[1, 'Grizzly Bears']]), { vida: 32, urso: false, extra: false });
});
prova('regra: deveSerBloqueada (509.1c, requisito do atacante)', 'sem bloqueadora que possa (só um voador não alcança... nenhuma criatura) o requisito não prende; com ameaça exige duas livres', () => {
  igual(anzrag(true, []).vida, 32, 'sem criatura: fecha e leva 8');
  const e = cena({ campo: [[0, AZ], [1, 'Grizzly Bears']] }); const a = objN(e, 0, AZ);
  M.executar(e, M.carta(AZ).atv[0].fx[0], { voce: 0, este: a.id, alvos: [], ilegal: {}, lki: {} } as any, () => ({ a: 'nao' }));
  const C: any = { atk: [{ id: a.id, ts: a.ts, def: 1, bloq: [] }] }, u = objN(e, 1, 'Grizzly Bears');
  igual(M.devemSerBloqueados(e, C, [0], [u.id], {}, {}, new Set()), [a.id], 'uma livre: deve');
  igual(M.devemSerBloqueados(e, C, [0], [u.id], {}, { 0: 1 }, new Set()), [], 'já bloqueada: cumprido');
  const mb = M.minBloq; M.minBloq = () => 2; try { igual(M.devemSerBloqueados(e, C, [0], [u.id], {}, {}, new Set()), [], 'ameaça com uma só: não dá'); } finally { M.minBloq = mb; }
});

// ── família "o resultado do dado passa ao gatilho reflexo" (reflexo leva ctx.dado no mem: "roll a d20. When you do") ──
const ABD = 'Ancient Bronze Dragon';
prova(ABD, 'dano de combate a jogador: rola UM d20 e as duas criaturas alvo ganham o mesmo X de marcadores', () => {
  const e = cena({ campo: [[0, ABD], [0, 'Grizzly Bears'], [0, 'Hill Giant']] }); const d = objN(e, 0, ABD); d.doente = false;
  let rolou = 0; const al = M.aleat; M.aleat = (x: any) => { rolou++; return 0.5; };   // 1 + floor(0.5 × 20) = 11
  try {
    ate(e, 'atacar'); atacaCom(e, d); fecha(e, 'atacar');
    const vi: string[] = [];
    andaAte(e, 'principal2', (p: any) => { vi.push(p.tipo + ':' + p.ops.map((o: any) => o.a + (o.o !== undefined ? e.objs[o.o].n : '')).join(','));
      if (p.tipo === 'bloquear') return p.ops.findIndex((o: any) => o.a === 'pronto');
      if (p.tipo === 'alvo') { const k = p.ops.findIndex((o: any) => o.o !== undefined && ['Grizzly Bears', 'Hill Giant'].includes(e.objs[o.o].n) && !(p.ctx?.ja || []).includes(o.o)); return k; }
      return -1; });
  } finally { M.aleat = al; }
  const m = (n: string) => objN(e, 0, n).marc['+1/+1'] || 0;
  igual([m('Grizzly Bears') + m('Hill Giant') + m(ABD), [m('Grizzly Bears'), m('Hill Giant'), m(ABD)].filter(x => x > 0).length, rolou >= 1], [22, 2, true]);
});
prova('regra: reflexo herda o dado (603.12)', 'sem rolar antes, o reflexo lê dado 0 (controle: só o mem do reflexo leva o resultado)', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears']] }); e.pend = []; const u = objN(e, 0, 'Grizzly Bears');
  const fx = { op: 'reflexo', quando: { ev: 'reflexo', fx: [{ op: 'marcador', em: 'este', tipoMarc: '+1/+1', qtd: { conta: { de: 'dado' } } }] } };
  M.executar(e, fx as any, { voce: 0, este: u.id, alvos: [], ilegal: {}, lki: {}, dado: 7 } as any, () => ({ a: 'nao' }));
  igual(e.pend[0].mem, { dado: 7 }); M.executar(e, fx as any, { voce: 0, este: u.id, alvos: [], ilegal: {}, lki: {} } as any, () => ({ a: 'nao' })); igual(e.pend[1].mem, null);
});
