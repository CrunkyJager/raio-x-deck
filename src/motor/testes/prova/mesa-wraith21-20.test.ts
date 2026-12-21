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
