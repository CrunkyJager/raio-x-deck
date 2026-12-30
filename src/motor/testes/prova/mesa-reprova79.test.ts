// src/motor/testes/prova/mesa-reprova79.test.ts — EXARCH nuvem 30/12: ângulos que as provas dos consertos não cobriam
// (Immoral Bargain, Invasion of New Phyrexia, Jace, Unraveler of Secrets, Changing Loyalty). Esperado: texto Oracle.
import { prova, cena as cenaBase, M, ok, igual, ativa, resolveTudo, respE, noCampo, objN, terrenos, conj } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const GB = 'Grizzly Bears', HG = 'Hill Giant', LE = 'Llanowar Elves', SW = 'Swamp', FO = 'Forest', W = 'Wastes', BO = 'Lightning Bolt';
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const xEsc = (n: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === n) : -1;
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null; M.avancar(e); conj(e, n); resolveTudo(e, f); };

// ───────── Immoral Bargain: "As an additional cost to cast this spell, sacrifice X creatures. Destroy X target nonland permanents."
const IB = 'Immoral Bargain';
prova(IB, '3 jogadores, X = 2: os dois alvos podem ser de oponentes diferentes (Hill Giant do 1, Sol Ring do 2); os dois são destruídos', () => {
  const e = cena({ jogs: 3, campo: [[0, SW], [0, FO], [0, W], [0, GB], [0, GB], [1, HG], [2, 'Sol Ring'], [2, FO]], mao: [[0, IB], A] });
  joga(e, IB, ou(xEsc(2), alvoN(e, HG, 1), alvoN(e, 'Sol Ring', 2)));
  ok(!noCampo(e, 1).includes(HG), 'Gigante do jogador 1 destruído'); ok(!noCampo(e, 2).includes('Sol Ring'), 'Sol Ring do jogador 2 destruído');
  ok(noCampo(e, 2).includes(FO), 'terreno fica'); igual(noCampo(e, 0).filter((n: string) => n === GB).length, 0, 'dois Ursos sacrificados');
});

// ───────── Invasion of New Phyrexia // Teferi Akosa of Zhalfir −3: "Tap any number of untapped creatures you control. When you do,
// shuffle target nonland permanent an opponent controls with mana value X or less into its owner's library, where X is the number of creatures tapped this way."
const INP = 'Invasion of New Phyrexia';
const virarN = (n: number) => { let k = 0; return (p: any) => p.tipo === 'virar' || (p.tipo === 'escolherCarta' && p.meta?.ctx?.op === 'virar') ? (k++ < n ? p.ops.findIndex((o: any) => o.id !== undefined) : p.ops.findIndex((o: any) => o.a === 'pronto' || o.a === 'nenhum')) : -1; };
prova(INP, 'Teferi −3, 3 jogadores: criatura que JÁ estava virada não conta ("tapped this way"): X = 1; o Llanowar Elves (VM 1) do jogador 2 vai ao grimório dele, o Urso (VM 2) do jogador 1 não é alvo', () => {
  const e = cena({ jogs: 3, campo: [[0, INP], [0, HG], [0, GB], [1, GB], [2, LE]], mao: [A] }); e.perg = null;
  const t = objN(e, 0, INP); t.face = 0; t.marc.loyalty = 5; t.doente = false; objN(e, 0, HG).virada = true;
  const g2 = e.jogs[2].zonas.grimorio.length; const vistos: string[] = [];
  ativa(e, INP, 2); resolveTudo(e, ou(virarN(2), (p: any) => { if (p.tipo === 'alvo') vistos.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return -1; }, alvoN(e, LE, 2)));
  igual(t.marc.loyalty, 2, '−3'); ok(!vistos.includes(GB), 'Urso (VM 2) não é alvo com X = 1: ' + vistos); ok(!noCampo(e, 2).includes(LE), 'Elfo saiu');
  igual(e.jogs[2].zonas.grimorio.length, g2 + 1, 'foi ao grimório do jogador 2'); ok(noCampo(e, 1).includes(GB), 'Urso do jogador 1 fica');
});

// ───────── Jace, Unraveler of Secrets −8: emblema "Whenever an opponent casts their first spell each turn, counter that spell."
const JA = 'Jace, Unraveler of Secrets';
prova(JA, '3 jogadores: "their first spell" conta por oponente — no turno do jogador 1, a 1ª dele e a 1ª do jogador 2 são anuladas; a 2ª do jogador 1 bate', () => {
  const e = cena({ jogs: 3, campo: [[0, JA, { obj: { marc: { loyalty: 8 } } }]], mao: [A] }); e.perg = null; M.avancar(e); ativa(e, JA, 1); resolveTudo(e);
  ok(e.efTemp.some((t: any) => t.emb), 'o emblema existe');
  for (const j of [1, 1, 2]) e.por(j, BO, { zona: 'mao' }); for (let i = 0; i < 4; i++) { e.por(1, 'Mountain'); e.por(2, 'Mountain'); }
  const conjura = (jog: number) => {
    for (let g = 0; !e.pilha.length && e.perg && g < 30; g++) {
      let k = e.perg.tipo === 'acao' && e.perg.j === jog ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === BO) : -1;
      if (e.perg.tipo === 'alvo') k = e.perg.ops.findIndex((o: any) => o.jog === 0);
      M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
    }
    ok(e.pilha.length, 'a Bolt do jogador ' + jog + ' está na pilha'); if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
    for (let g = 0; e.pilha.length && e.perg && g < 20; g++) respE(e, (o: any) => o.a === 'passar');
    return e.jogs[0].vida;
  };
  e.turno.ativo = 1; e.perg = null; M.avancar(e, (x: any) => !!x.perg);
  igual([conjura(1), conjura(2), conjura(1)], [40, 40, 37], '1ª do J1 anulada, 1ª do J2 anulada, 2ª do J1 bate');
});

// ───────── Changing Loyalty: replicar {2} — "You may choose new targets for the copies." (cada cópia é Aura e pode encantar outra criatura)
const CL = 'Changing Loyalty';
prova(CL, 'replicar duas vezes ({2}{2}): três Auras, cada uma numa criatura diferente (Gigante, Urso, Elfo)', () => {
  const e = cena({ campo: [...terrenos(6, 0, SW), [1, HG], [1, GB], [1, LE]], mao: [[0, CL], A] }); const ordem = [HG, GB, LE]; const vistas: any[] = [];
  joga(e, CL, (p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => o.v?.replicar === 2)
    : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim')
    : p.tipo === 'encantar' ? p.ops.findIndex((o: any) => e.objs[o.o].n === ordem[vistas.includes(p) ? vistas.indexOf(p) : vistas.push(p) - 1]) : -1);
  const l = e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.n === CL);
  igual(l.length, 3, 'três Auras'); igual(l.map((a: any) => e.objs[a.anexo.id].n).sort(), [GB, HG, LE].sort(), 'uma em cada');
  igual(l.filter((a: any) => a.ficha).length, 2, 'duas cópias-ficha');
});
