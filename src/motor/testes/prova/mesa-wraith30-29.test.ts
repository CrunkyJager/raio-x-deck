// src/motor/testes/prova/mesa-wraith30-29.test.ts — WRAITHSEER nuvem 30/12: reprovadas antigas viradas ou consertadas.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, cena, M, ok, igual, ativa, resolveTudo, noCampo, objN, terrenos, conj, ate, atacaCom, fecha, andaAte, respE, alvoJog } from './ajuda';

const alvoN = (e: any, n: string) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1;

// ---------- família: antimagia que filtra a fonte pela zona (601.2a: a mágica já está na pilha ao escolher alvos) ----------
prova('Volatile Stormdrake', 'regra: antimagia "de habilidades" não vale contra a mágica sendo conjurada (vai à pilha antes dos alvos, 601.2a)', () => {
  const e = cena({ campo: [[1, 'Volatile Stormdrake'], ...terrenos(1, 0, 'Mountain')], mao: [[0, 'Lightning Bolt']] }); M.avancar(e);
  const d = objN(e, 1, 'Volatile Stormdrake'), b = e.objs[e.jogs[0].zonas.mao.find((id: number) => e.objs[id].n === 'Lightning Bolt')!];
  const k = M.kwDe(e, d).find((x: any) => x.k === 'antimagia');
  ok(M.antimagiaVale(e, k, b), 'fora de conjuração, a carta na mão é fonte de habilidade (canalizar): a antimagia vale');
  e.proc = { tp: 'conjurar', j: 0, id: b.id } as any; ok(!M.antimagiaVale(e, k, b), 'conjurando: conta como na pilha'); e.proc = null as any;
});
prova('Volatile Stormdrake', 'Lightning Bolt conjurado da mão mira o Stormdrake (hexproof só de habilidades) e o destrói', () => {
  const e = cena({ campo: [[1, 'Volatile Stormdrake'], ...terrenos(1, 0, 'Mountain')], mao: [[0, 'Lightning Bolt']] }); M.avancar(e);
  conj(e, 'Lightning Bolt'); const vistos: string[] = [];
  resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') vistos.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return alvoN(e, 'Volatile Stormdrake')(p); });
  ok(vistos.includes('Volatile Stormdrake'), 'oferecido: ' + vistos); ok(!noCampo(e, 1).includes('Volatile Stormdrake'), 'morreu');
});
prova('Volatile Stormdrake', 'a habilidade do Prodigal Pyromancer não mira o Stormdrake', () => {
  const e = cena({ campo: [[0, 'Prodigal Pyromancer'], [1, 'Volatile Stormdrake']] }); M.avancar(e); const vistos: string[] = [];
  ativa(e, 'Prodigal Pyromancer', 0); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') vistos.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)); return p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1; });
  ok(!vistos.includes('Volatile Stormdrake'), 'não oferecido: ' + vistos);
});

// ---------- família: Aura posta no campo pelo cavar escolhe a hospedeira (303.4f/g; fx/aura-posta.ts, antes só no mover) ----------
const URSO = 'Grizzly Bears';
const skyhunter = (topo: string[], escolhe: string) => {
  const e = cena({ campo: [[0, 'Armored Skyhunter'], [0, URSO], [1, 'Hill Giant']] }); e.perg = null!;
  for (const n of topo) e.por(0, n, { zona: 'grimorio' });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, 'Armored Skyhunter')); fecha(e, 'atacar');
  resolveTudo(e, (p: any) => p.tipo === 'talvez' ? 0 : p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.id !== undefined && ['Rancor', 'Bonesplitter'].includes(e.objs[o.id].n))
    : p.ops.findIndex((o: any) => (o.o ?? o.id) !== undefined && e.objs[o.o ?? o.id].n === escolhe)); return e;
};
prova('Armored Skyhunter', 'regra 303.4f: Aura achada (Rancor) entra presa à criatura que eu escolher, não solta', () => {
  const e = skyhunter(['Rancor', 'Forest', 'Forest', 'Forest', 'Forest', 'Forest'], URSO);
  const r = objN(e, 0, 'Rancor'); ok(r, 'Rancor no campo'); igual(M.anexadoA(e, r)?.n, URSO); igual(M.poder(e, objN(e, 0, URSO)), 4, 'Urso +2/+0');
});
prova('Armored Skyhunter', 'Equipamento achado (Bonesplitter) pode ser anexado a uma criatura minha', () => {
  const e = skyhunter(['Bonesplitter', 'Forest', 'Forest', 'Forest', 'Forest', 'Forest'], URSO);
  const b = objN(e, 0, 'Bonesplitter'); ok(b, 'no campo'); igual(M.anexadoA(e, b)?.n, URSO);
});
prova("Songbirds' Blessing", 'a Aura revelada entra presa à criatura encantada ("attached to that creature"), não a outra', () => {
  const e = cena({ campo: [[0, URSO], [0, 'Hill Giant']] }); const u = objN(e, 0, URSO);
  e.por(0, "Songbirds' Blessing", { obj: { anexo: { id: u.id, ts: u.ts } } }); e.por(0, 'Rancor', { zona: 'grimorio' }); e.por(0, 'Forest', { zona: 'grimorio' }); e.perg = null!;
  ate(e, 'atacar'); atacaCom(e, u); fecha(e, 'atacar');
  resolveTudo(e, (p: any) => p.tipo === 'talvez' ? 0 : p.tipo === 'cavar' ? p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Rancor')
    : p.ops.findIndex((o: any) => (o.o ?? o.id) !== undefined && e.objs[o.o ?? o.id].n === 'Hill Giant'));   // tenta o Gigante: não deve ser oferecido
  const r = objN(e, 0, 'Rancor'); ok(r, 'Rancor no campo'); igual(M.anexadoA(e, r)?.n, URSO);
});

// ---------- Silent Hallcreeper: o caso antigo contava a cópia pelo nome da carta (o.n), não pelo nome copiado (706.2) ----------
prova('Silent Hallcreeper', 'modo 3 com duas criaturas minhas: pede o alvo, só entre as minhas, e vira cópia da escolhida (Hill Giant 3/3)', () => {
  const e = cena({ campo: [[0, 'Silent Hallcreeper'], [0, 'Hill Giant'], [0, URSO], [1, 'Craterhoof Behemoth']] }); const h = objN(e, 0, 'Silent Hallcreeper');
  ate(e, 'atacar'); atacaCom(e, h); fecha(e, 'atacar'); const vistos: string[] = [];
  andaAte(e, 'principal2', (p: any) => p.tipo === 'modo' ? p.ops.findIndex((x: any) => x.m === 2)
    : p.tipo === 'alvo' ? (vistos.push(...p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n)), p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Hill Giant')) : -1);
  igual(vistos.slice().sort(), ['Grizzly Bears', 'Hill Giant'], 'alvos: só as outras minhas');
  const d = M.dadoDe(e, h); igual([d.n, M.poder(e, h), M.resistencia(e, h)], ['Hill Giant', 3, 3]);
});

// ---------- casos antigos de corpo vazio (reprovada sem cena): consertados em rodadas anteriores, aqui com cena de verdade ----------
// Gideon Jura: "+2: During target opponent's next turn, creatures that player controls attack Gideon Jura if able."
// Rowan Kenrith: "+2: During target player's next turn, each creature that player controls attacks if able."
const comPw = (pw: string) => {
  const e = cena({ campo: [[0, pw], [1, URSO]], mao: [[0, 'Forest']] }); objN(e, 0, pw).marc.loyalty = 6; M.avancar(e);
  ativa(e, pw, 0); alvoJog(e, 1); resolveTudo(e);
  objN(e, 1, URSO).doente = false; return e;
};
const ataqueDo1 = (e: any) => {
  for (let g = 0; g < 400 && !e.fim; g++) {
    const C = e.turno.combate; if (e.turno.ativo === 1 && C && C.atk && C.atk.length) return { ops: [], atk: C.atk };
    if (!e.perg) { M.avancar(e); continue; }
    if (e.perg.tipo === 'atacar' && e.perg.j === 1) return e.perg;
    if (e.perg.tipo === 'atacar') { const k = e.perg.ops.findIndex((o: any) => o.a === 'pronto'); M.responder(e, k >= 0 ? k : 0); continue; }
    if (e.turno.n > 4) return null; M.responder(e, 0);
  }
  return null;
};
const turnoDo1 = (e: any) => { for (let g = 0; g < 400 && !e.fim && !(e.turno.ativo === 0 && e.turno.n > 2); g++) {
  if (!e.perg) { M.avancar(e); continue; } const k = e.perg.ops.findIndex((o: any) => o.a === 'pronto'); M.responder(e, k >= 0 ? k : 0); } };
prova('Gideon Jura', '+2: no próximo turno do oponente alvo, o Urso dele ataca o Gideon (8 → 6) e não o jogador; o efeito acaba depois', () => {
  const e = comPw('Gideon Jura'); igual(objN(e, 0, 'Gideon Jura').marc.loyalty, 8, '6 + 2'); const v0 = e.jogs[0].vida; turnoDo1(e);
  igual([objN(e, 0, 'Gideon Jura').marc.loyalty, e.jogs[0].vida], [6, v0]);
  ok(!(e.efTemp || []).some((t: any) => t.est.some((s: any) => s.modo === 'deveAtacarFonte')), 'acabou no fim do turno dele');
});
prova('Rowan Kenrith', '+2: no próximo turno do jogador alvo, o Urso dele tem de atacar (não pode passar)', () => {
  const p: any = ataqueDo1(comPw('Rowan Kenrith')); ok(p, 'chegou no ataque do oponente');
  ok(p.atk ? p.atk.length > 0 : !p.ops.some((o: any) => o.a === 'pronto'), 'tem de atacar');
});
// Food Chain: "Exile a creature you control: Add X mana of any one color, where X is 1 plus the exiled creature's mana value.
// Spend this mana only to cast creature spells."
prova('Food Chain', 'exilando o Hill Giant (VM 4) dá 5 manas de uma cor, só para criatura', () => {
  const e = cena({ campo: [[0, 'Food Chain'], [0, 'Hill Giant']], mao: [[0, URSO]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'manaEsc' && e.objs[o.id].n === 'Food Chain' && o.escolha === 4);
  const r = (e.jogs[0].restrita || []).map((x: any) => Object.values(x.m).reduce((s: number, v: any) => s + v, 0));
  igual(r, [5]); ok(e.jogs[0].zonas.exilio.some((id: number) => e.objs[id].n === 'Hill Giant'), 'Gigante exilado');
});
// Invasion of Regatha (Siege): com 3 jogadores, quem a conjura escolhe um oponente para protegê-la (310.11a)
prova('Invasion of Regatha', 'com 3 jogadores o agente escolhe um OPONENTE como protetor e o jogo segue sem erro', () => {
  const e = cena({ jogs: 3, mao: [[0, 'Invasion of Regatha']], campo: terrenos(5, 0) }); M.avancar(e);
  conj(e, 'Invasion of Regatha'); resolveTudo(e);
  const b = objN(e, 0, 'Invasion of Regatha'); ok(b, 'a batalha está no campo'); ok([1, 2].includes(b.protetor), 'protetor oponente: ' + b.protetor);
});
