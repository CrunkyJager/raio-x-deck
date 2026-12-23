// src/motor/testes/prova/mesa-wraith23-12.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const joga = (e: any, n: string, face: any, f = (_p: any) => -1) => { if (!e.perg) M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && o.face === face); resolveTudo(e, f); };
const ondeEsta = (e: any, n: string) => (Object.values(e.objs) as any[]).filter((o: any) => o.n === n && !o.ficha).map((o: any) => o.zona);

// ── família presságio (Omen): a mágica resolvida é embaralhada no grimório do dono ──
const MR = 'Marang River Regent';
prova(MR, 'Coil and Catch resolvida: compra 3, descarta 1 e a carta é embaralhada no grimório (não vai ao exílio)', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Island')], mao: [[0, MR], [0, 'Grizzly Bears']] });
  const g0 = naZona(e, 0, 'grimorio').length;
  joga(e, MR, 0); igual(ondeEsta(e, MR), ['grimorio'], 'no grimório');
  igual(naZona(e, 0, 'grimorio').length, g0 - 3 + 1, 'comprou 3 e a carta voltou');
});
prova(MR, 'controle: do grimório não se conjura a criatura (não há permissão de exílio como na Aventura)', () => {
  const e = cena({ campo: [...terrenos(10, 0, 'Island')], mao: [[0, MR], [0, 'Grizzly Bears']] });
  joga(e, MR, 0); if (!e.perg) M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === MR), 'nada a conjurar dela');
});
prova(MR, 'controle: a criatura ainda se conjura da mão (face da frente)', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Island')], mao: [[0, MR]] }); joga(e, MR, undefined);
  ok(noCampo(e, 0).includes(MR), 'no campo');
});
prova('regra: presságio x Aventura', 'a Aventura resolvida continua indo ao exílio (Bonecrusher Giant // Stomp)', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Mountain')], mao: [[0, 'Bonecrusher Giant']] });
  joga(e, 'Bonecrusher Giant', 0, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.j === 1) : -1);
  igual(ondeEsta(e, 'Bonecrusher Giant'), ['exilio']);
});

// ── família cópia de mágica "except it isn't legendary" (copiarMagica naoLendaria; 707.10c) ──
const DM = 'Double Major', FY = 'Fynn, the Fangbearer';
const miraObj = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;
const dobra = (n: string) => {
  const e = cena({ campo: [...terrenos(1, 0, 'Forest'), [0, 'Forest'], [0, 'Island'], [0, 'Forest']], mao: [[0, n], [0, DM]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === DM); resolveTudo(e, miraObj(e, n)); return e;
};
prova(DM, 'copia a mágica de criatura lendária: a cópia não é lendária e os dois Fynn ficam (sem regra da lenda)', () => {
  const e = dobra(FY); const l = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === FY);
  igual(l.length, 2, 'dois Fynn no campo'); const t = l.find((o: any) => o.ficha);
  ok(t && !(M.dadoDe(e, t).super || []).includes('Legendary'), 'a ficha não é lendária');
  ok(l.some((o: any) => !o.ficha && (M.dadoDe(e, o).super || []).includes('Legendary')), 'a original continua lendária');
});
prova(DM, 'controle: criatura não lendária copiada vira ficha igual (dois Ursos)', () => {
  const e = dobra('Grizzly Bears'); igual(noCampo(e, 0).filter((n: string) => n === 'Grizzly Bears').length, 2);
});
prova('regra: copiarMagica sem naoLendaria', 'cópia de mágica lendária sem a exceção fica lendária (a regra da lenda tira uma)', () => {
  const d = M.carta(DM); const f0 = d.fx[0]; delete f0.naoLendaria;
  try { const e = dobra(FY); igual(noCampo(e, 0).filter((n: string) => n === FY).length, 1, 'só um Fynn'); } finally { f0.naoLendaria = true; }
});

// ── família "a próxima mágica DO TIPO" na substituição anulada (proximaMagica + subst quem com filtro) ──
const OV = 'Overmaster';
const contra = (comOver: boolean, criaturaAntes = false) => {
  const e = cena({ campo: [...terrenos(2), ...(criaturaAntes ? terrenos(1, 0, 'Forest') : []), [1, 'Island'], [1, 'Island']], mao: [[0, 'Lightning Bolt'], ...(comOver ? [[0, OV]] : []), ...(criaturaAntes ? [[0, 'Llanowar Elves']] : [])] });
  e.por(1, 'Counterspell', { zona: 'mao' }); M.avancar(e);
  if (comOver) { respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === OV); resolveTudo(e); }
  if (criaturaAntes) { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Llanowar Elves'); resolveTudo(e); }
  const v = e.jogs[1].vida; M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt');
  for (let g = 0; e.perg && e.perg.tipo === 'alvo' && g < 3; g++) respE(e, (o: any) => o.jog === 1);
  for (let g = 0; e.perg && e.perg.j !== 1 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  ok(e.perg && e.perg.j === 1, 'oponente com prioridade'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Counterspell'); resolveTudo(e);
  return v - e.jogs[1].vida;
};
prova(OV, 'The next instant or sorcery spell you cast this turn can\'t be countered: a criatura conjurada antes não gasta o efeito (Bolt passa)', () => {
  igual(contra(true, true), 3);
});
prova(OV, 'controle: sem criatura antes o Bolt passa; sem Overmaster é anulado', () => { igual([contra(true), contra(false)], [3, 0]); });
prova('regra: próxima mágica do tipo (subst anulada)', 'o efeito prende só a mágica que bate o filtro; sem filtro (Mistrise Village) a primeira mágica qualquer', () => {
  const e = cena({ campo: [] }); const t: any = { ctrl: 0, est: [], subst: [{ ev: 'anulada', quem: { zona: 'pilha', tipo: ['Instant', 'Sorcery'] } }] };
  const gb = e.por(0, 'Grizzly Bears', { zona: 'pilha' }), lb = e.por(0, 'Lightning Bolt', { zona: 'pilha' });
  ok(!M.proximaBate(e, t, gb) && M.proximaBate(e, t, lb), 'criatura não, instantânea sim');
  ok(M.proximaBate(e, { ...t, subst: [{ ev: 'anulada', quem: { zona: 'pilha' } }] }, gb), 'sem filtro: qualquer uma');
});

// ── família "can't be countered by <cor> spells" (subst anulada com por = quem anula) ──
const AV = "Autumn's Veil";
const veu = (contraN: string, ilhas: string[], comVeu = true) => {
  const e = cena({ campo: [...terrenos(1), ...(comVeu ? terrenos(1, 0, 'Forest') : []), ...ilhas.map(n => [1, n])], mao: [[0, 'Lightning Bolt'], ...(comVeu ? [[0, AV]] : [])] });
  e.por(1, contraN, { zona: 'mao' }); M.avancar(e);
  if (comVeu) { respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === AV); resolveTudo(e); M.avancar(e); }
  const v = e.jogs[1].vida; respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt');
  for (let g = 0; e.perg && e.perg.tipo === 'alvo' && g < 3; g++) respE(e, (o: any) => o.jog === 1);
  for (let g = 0; e.perg && e.perg.j !== 1 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  ok(e.perg && e.perg.j === 1, 'oponente com prioridade'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === contraN);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Lightning Bolt') : -1);
  return v - e.jogs[1].vida;
};
prova(AV, "Spells you control can't be countered by blue or black spells this turn: Counterspell (azul) não anula o Bolt", () => {
  igual(veu('Counterspell', ['Island', 'Island']), 3);
});
prova(AV, 'controle: sem o Véu o Counterspell anula; com o Véu, Mana Tithe (branca) anula', () => {
  igual(veu('Counterspell', ['Island', 'Island'], false), 0, 'sem o Véu');
  igual(veu('Mana Tithe', ['Plains']), 0, 'Mana Tithe (branca) anula: sem mana para pagar o {1}');
});
prova('regra: subst anulada com por', 'o por filtra quem anula: mágica vermelha/azul na pilha, habilidade (fonte no campo) não bate', () => {
  const e = cena({ campo: [[0, 'Island']] }); const sb = { ev: 'anulada', quem: { zona: 'pilha' }, por: { cor: ['U', 'B'] }, muda: { impedir: true } };
  ok(M.substOk(sb), 'formato aceito');
  const cs = e.por(1, 'Counterspell', { zona: 'pilha' }), lb = e.por(1, 'Lightning Bolt', { zona: 'pilha' }), il = objN(e, 0, 'Island');
  const com = (id: number) => { e.fxFonte = id; try { return M.anulaPorOk(e, sb, 0); } finally { e.fxFonte = undefined; } };
  igual([com(cs.id), com(lb.id), com(il.id), M.anulaPorOk(e, sb, 0)], [true, false, false, false]);
});

// ── família fase extra "after the second main phase this turn" (faseExtra depoisDe principal2) ──
const WW = 'World at War';
const fasesVistas = (comWaw: boolean) => {
  const e = cena({ campo: [...terrenos(5)], mao: comWaw ? [[0, WW]] : [] }); const vistos: string[] = [], ev0 = M.evento;
  M.avancar(e); M.evento = (x: any, v: any) => { if (v.ev === 'fase') vistos.push(v.passo); return ev0(x, v); };
  try { if (comWaw) { respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === WW); resolveTudo(e); } andaAte(e, 'final'); } finally { M.evento = ev0; }
  return ['principal1', ...vistos].filter((p: string) => ['principal1', 'inicioCombate', 'principal2', 'final'].includes(p));
};
prova(WW, 'conjurada na 1ª principal: o combate e a principal extras vêm DEPOIS da 2ª principal', () => {
  igual(fasesVistas(true), ['principal1', 'inicioCombate', 'principal2', 'inicioCombate', 'principal2', 'final']);
});
prova(WW, 'controle: sem World at War, um combate só', () => {
  igual(fasesVistas(false), ['principal1', 'inicioCombate', 'principal2', 'final']);
});
prova('regra: faseExtra depoisDe', 'formato: depoisDe só principal2 e não para etapa de manutenção', () => {
  ok(M.carta(WW).fx.every((f: any) => f.depoisDe === 'principal2'), 'dado');
});
