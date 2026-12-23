// src/motor/testes/prova/mesa-reprova36.test.ts — EXARCH nuvem 23/12: ângulos que faltavam nas cartas consertadas (R36).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, conj, andaAte, respE, terrenos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const URSO = 'Grizzly Bears', LB = 'Lightning Bolt';
const sem = { voce: 0, alvos: [], ilegal: {}, lki: {} } as any;
const pega = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const bolt = (e: any, n: string) => { M.avancar(e); conj(e, LB); resolveTudo(e, ou(pega(e, n), sim)); };
const oferece = (e: any, n: string) => { e.perg = null; M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };

// ---------- Ral Zarek: X = caras; 0 caras = não pula; 3 jogadores: pula o oponente ALVO ----------
const ralMenos7 = (aleat: number, jogs: number, alvo: number) => {
  const e = cena({ jogs, campo: [[0, 'Ral Zarek, Guest Lecturer']] }); e.perg = null; const r = objN(e, 0, 'Ral Zarek, Guest Lecturer'); r.marc.loyalty = 7;
  const al = M.aleat; M.aleat = () => aleat;
  try { M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && o.id === r.id && o.k === 3); resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === alvo) : -1); } finally { M.aleat = al; }
  return e.jogs.map((j: any) => j.pular || 0);
};
prova('Ral Zarek, Guest Lecturer', '−7 com zero caras: X = 0, o oponente não pula turno nenhum', () => { igual(ralMenos7(0, 2, 1), [0, 0]); });
prova('Ral Zarek, Guest Lecturer', '−7 em 3 jogadores: só o oponente alvo pula (cinco caras), o outro não', () => {
  igual(ralMenos7(0.99, 3, 2), [0, 0, 5]); igual(ralMenos7(0.99, 3, 1), [0, 5, 0]);
});

// ---------- Boxing Ring: "criatura SUA que lutou" ----------
prova('Boxing Ring', 'só criaturas do oponente lutaram (entre si): não ativa; lutou uma minha com a dele: ativa', () => {
  const e = cena({ campo: [[0, 'Boxing Ring'], [0, 'Craterhoof Behemoth'], [1, 'Serra Angel'], [1, 'Hill Giant']] });
  const lutam = (a: string, b: string) => { const A = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === a), B = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.n === b);
    M.executar(e, { op: 'lutar', em: 'este', com: { alvo: 0 } } as any, { ...sem, este: A.id, alvos: [[{ o: B.id, ts: B.ts }]] }, () => ({ a: 'nao' })); };
  lutam('Serra Angel', 'Hill Giant'); ok(!oferece(e, 'Boxing Ring'), 'só as do oponente lutaram');
  lutam('Craterhoof Behemoth', 'Serra Angel'); ok(oferece(e, 'Boxing Ring'), 'a minha lutou');
});

// ---------- Netherborn Altar: comandante que NÃO está na zona de comando fica onde está ----------
prova('Netherborn Altar', 'comandante no campo (não na zona de comando) não vai para a mão', () => {
  const e = cena({ campo: [[0, 'Netherborn Altar']], mao: [[0, 'Forest']] }); const c = e.por(0, URSO, { zona: 'grimorio', obj: { cmd: true } }); M.mover(e, c.id, 'campo');
  ativa(e, 'Netherborn Altar', 0); resolveTudo(e);
  igual(e.objs[c.id].zona, 'campo', 'segue no campo');
});

// ---------- Nissa, Worldwaker −7: "any number" inclui zero; só básicos ----------
prova('Nissa, Worldwaker', '−7 buscando nenhum terreno: nada entra no campo e nenhum vira Elemental; não-básico não vem', () => {
  const e = cena({ campo: [[0, 'Nissa, Worldwaker'], [0, 'Forest']] }); objN(e, 0, 'Nissa, Worldwaker').marc.loyalty = 7;
  e.por(0, 'Island', { zona: 'grimorio' }); e.por(0, 'Command Tower', { zona: 'grimorio' }); e.perg = null;
  ativa(e, 'Nissa, Worldwaker', 2);
  resolveTudo(e, (p: any) => { if (p.tipo === 'buscar') { ok(!p.ops.some((o: any) => o.id !== undefined && e.objs[o.id].n === 'Command Tower'), 'só básicos'); return p.ops.findIndex((o: any) => o.a === 'nenhum' || o.a === 'pronto' || o.a === 'nao'); } return -1; });
  ok(!noCampo(e, 0).includes('Island'), 'nada buscado'); ok(!M.temTipo(e, objN(e, 0, 'Forest'), 'Creature'), 'Floresta antiga não vira criatura');
});

// ---------- Nahiri +2: pode não anexar nada ----------
prova('Nahiri, the Lithomancer', '+2: a ficha Kor Soldado sai mesmo se eu não anexar nenhum Equipamento ("pode")', () => {
  const e = cena({ campo: [[0, 'Nahiri, the Lithomancer'], [0, 'Bonesplitter']] }); e.perg = null;
  ativa(e, 'Nahiri, the Lithomancer', 0);
  resolveTudo(e, (p: any) => p.tipo === 'anexar' ? Math.max(p.ops.findIndex((o: any) => ['nenhum', 'nao', 'pronto'].includes(o.a)), -1) : -1);
  const k = e.campo.map((id: number) => e.objs[id]).find((o: any) => o.ficha); ok(k, 'ficha criada');
  ok(!objN(e, 0, 'Bonesplitter').anexo, 'Bonesplitter solto');
});

// ---------- Chaos Shrine / Patron / Mari: só as criaturas certas ----------
prova("Chaos Shrine's Black Crystal", 'criatura do OPONENTE morrendo não é exilada (só "nontoken creature you control")', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, "Chaos Shrine's Black Crystal"], [1, URSO]], mao: [[0, LB]] });
  bolt(e, URSO); igual([naZona(e, 1, 'cemiterio'), naZona(e, 1, 'exilio')], [[URSO], []]);
});
prova('Patron of the Vein', 'criatura MINHA morrendo fica no cemitério (só as do oponente são exiladas)', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Patron of the Vein'], [0, URSO]], mao: [[0, LB]] });
  bolt(e, URSO); igual([naZona(e, 0, 'exilio'), naZona(e, 0, 'cemiterio').includes(URSO)], [[], true]);
});
prova('Mari, the Killing Quill', 'criatura MINHA morrendo fica no cemitério sem marcador', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mari, the Killing Quill'], [0, URSO]], mao: [[0, LB]] });
  bolt(e, URSO); igual([naZona(e, 0, 'exilio'), naZona(e, 0, 'cemiterio').includes(URSO)], [[], true]);
});

// ---------- Guidelight Pathmaker: fronteira VM 2 / VM 3 ----------
const gp = (achar: string) => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), ...terrenos(3, 0, 'Island')], mao: [[0, 'Guidelight Pathmaker']] }); e.perg = null;
  e.por(0, achar, { zona: 'grimorio' }); conj(e, 'Guidelight Pathmaker');
  resolveTudo(e, (p: any) => p.tipo === 'talvez' ? 0 : p.tipo === 'buscar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === achar) : -1);
  return [noCampo(e, 0).includes(achar), e.jogs[0].zonas.mao.some((id: number) => e.objs[id].n === achar)];
};
prova('Guidelight Pathmaker', 'fronteira: VM 2 (Mind Stone) vai ao campo; VM 3 (Commander\'s Sphere) vai à mão', () => {
  igual(gp('Mind Stone'), [true, false]); igual(gp("Commander's Sphere"), [false, true]);
});

// ---------- Gideon Jura +2 / Rowan +2 / Invasion of New Phyrexia −3: continuam reprovadas ----------
reprovada('Gideon Jura', '+2: oponentes alvo devem atacar Gideon se puderem, durante o próximo turno dele', 'falta o requisito de ataque + prazo "próximo turno do oponente alvo" (já anotado pelo conserto)', () => {});
reprovada('Rowan Kenrith', '+2: no próximo turno do jogador alvo, cada criatura dele ataca se puder', 'falta o prazo "durante o próximo turno do jogador alvo" (o conserto declarou que não fez)', () => {});
reprovada('Invasion of New Phyrexia', 'Teferi −3: vire X criaturas desviradas para virar permanente alvo de VM ≤ X', 'falta o custo/escolha "vire X criaturas desviradas" ligado a VM ≤ X (já anotado pelo conserto)', () => {});
