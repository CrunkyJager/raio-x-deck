// T21 pedaço 1: a chave cfg.agentes da arena. Sem chave = básico (a base não muda); 'basico' explícito dá a mesma partida.
import { describe, it, expect } from 'vitest';
import { rodarArena } from './arena';
import { monta } from './modelo';
import M from '../motor';

const LINHAS: Record<string, any[]> = {
  'Llanowar Elves': ['Llanowar Elves', '{G}', 1, 'Creature — Elf Druid', '1', '1', '{T}: Add {G}.', 'G', 0.2],
  'Grizzly Bears': ['Grizzly Bears', '{1}{G}', 2, 'Creature — Bear', '2', '2', '', 'G', 0.1],
  'Forest': ['Forest', '', 0, 'Basic Land — Forest', '', '', '({T}: Add {G}.)', 'G', 0],
  'Craterhoof Behemoth': ['Craterhoof Behemoth', '{5}{G}{G}{G}', 8, 'Legendary Creature — Beast', '5', '5', 'Haste', 'G', 30],
};
const achar = (n: string) => LINHAS[n] || null;
const deck = (nome: string) => { const D = monta([{ q: 1, nome: 'Craterhoof Behemoth', set: '', num: '', cmd: true }, { q: 10, nome: 'Llanowar Elves', set: '', num: '', cmd: false },
  { q: 15, nome: 'Grizzly Bears', set: '', num: '', cmd: false }, { q: 20, nome: 'Forest', set: '', num: '', cmd: false }], achar);
  return { M: D.M, base: D.base, cmd: D.cmd, nome, cand: D.cand, vazio: D.vazio, extras: [] }; };
const resumo = (r: any) => JSON.stringify([r.venc, r.turno, r.P.map((P: any) => [P.vida, P.st.lanc])]);

describe('IA que joga (T21)', () => {
  it('agenteDe: nome desconhecido ou vazio é o básico', () => {
    expect(typeof M.agenteDe('ia')).toBe('function');
    expect(typeof M.agenteDe(undefined)).toBe('function');
  });
  it('arena com cfg.agentes básico explícito = sem chave', () => {
    const Ds = [deck('A'), deck('B')];
    const sem = rodarArena(JSON.parse(JSON.stringify(Ds)), 5, { T: 6, leve: true });
    const com = rodarArena(JSON.parse(JSON.stringify(Ds)), 5, { T: 6, leve: true, agentes: ['basico', 'basico'] });
    expect(resumo(com)).toBe(resumo(sem));
  }, 120000);
  it('a IA joga a partida até o fim, sem erro e sempre igual com a mesma semente (pedaço 3)', () => {
    const Ds = [deck('A'), deck('B')], cfg = { T: 6, leve: true, agentes: ['ia', 'basico'] };
    const r1 = rodarArena(JSON.parse(JSON.stringify(Ds)), 9, cfg), r2 = rodarArena(JSON.parse(JSON.stringify(Ds)), 9, cfg);
    expect(r1.turno).toBeGreaterThan(0);
    expect(resumo(r1)).toBe(resumo(r2));
  }, 120000);
  it('a IA diz em português o motivo de cada decisão (pedaço 5) e isso não muda a partida', () => {
    const Ds = [deck('A'), deck('B')], cfg = { T: 6, leve: true, agentes: ['ia', 'basico'] };
    const antes = rodarArena(JSON.parse(JSON.stringify(Ds)), 9, cfg);
    const log = M.log, ditos: string[] = [];
    M.log = (e: any, ...p: any[]) => { if (p[1] === 'pensa:') ditos.push(p[2]); return log(e, ...p); };
    try {
      const r = rodarArena(JSON.parse(JSON.stringify(Ds)), 9, cfg);
      expect(resumo(r)).toBe(resumo(antes));
    } finally { M.log = log; }
    expect(ditos.length).toBeGreaterThan(0);
    for (const t of ditos) expect(t).toMatch(/^"[^"]+"(, igual ao básico| em vez de "[^"]+" \(a do básico\)):.*\d/);
    // T21 ramp: o elfo de mana vale mais no campo que na mão (forcaIA conta as fontes de mana) e o passo à frente vai até
    // o fim do turno para toda opção; antes saía '"Passar" em vez de "Conjurar Llanowar Elves"'
    expect(ditos.filter(t => /^"Passar" em vez de "Conjurar/.test(t))).toEqual([]);
    if (process.env.VER_MOTIVOS) require("node:fs").writeFileSync(process.env.VER_MOTIVOS, [...new Set(ditos)].slice(0, 40).join('\n'));
  }, 120000);
  it('a Mesa mostra o que a IA pensa (lance ❝ "pensa", 5.3) e a partida não muda', () => {
    const Ds = [deck('A'), deck('B')], cfg = { T: 4, agentes: ['ia', 'basico'] };
    const r: any = rodarArena(JSON.parse(JSON.stringify(Ds)), 9, cfg), sem: any = rodarArena(JSON.parse(JSON.stringify(Ds)), 9, { T: 4 });
    const pensa = r.log.filter((l: any) => l.tp === 'pensa');
    expect(pensa.length).toBeGreaterThan(0);
    for (const l of pensa) { expect(l.k).toBe(0); expect(l.txt).toMatch(/^.+ \(IA\): "/); }
    expect(sem.log.some((l: any) => l.tp === 'pensa')).toBe(false);
    const leve = rodarArena(JSON.parse(JSON.stringify(Ds)), 9, { ...cfg, leve: true }), curto = (x: any) => [x.venc, x.turno, x.P.map((P: any) => P.vida)];
    expect(curto(leve)).toEqual(curto(r));   // narrar (com o ouvinte) não muda a partida da IA
  }, 120000);
});
