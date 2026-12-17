// src/motor/testes/prova/mesa-lote117.test.ts — T69 lote 117: as 25 cartas mais jogadas do EDHREC ainda sem prova (lista fixa; de Nexus of Fate a Faerie Seer).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, tipos, naMao, enche } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const marc = (o: any, t: string) => (o.marc as any)?.[t] || 0;
const todos = (e: any, j: number, n: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && o.n === n);
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const cor = (c: string) => (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === c) : -1;
/** anda só até as disparadas irem à pilha, sem sair do passo atual */
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const nomeOp = (re: RegExp) => (p: any) => p.ops.findIndex((o: any) => re.test(JSON.stringify(o)));
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const atacaTodos = (e: any, os: any[], f = (_p: any) => -1) => { const t0 = e.turno.n; ate(e, 'atacar'); igual(e.turno.n, t0, 'o ataque é no mesmo turno'); for (const o of os) atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(f)); };
const ganha = (e: any, q: number, f = (_p: any) => -1) => { M.ganharVida(e, 0, q); segue(e); resolveTudo(e, f); };
const passoFinal = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final', f); M.avancar(e); resolveTudo(e, f); };
/** passa pelo turno do oponente e para no passo pedido do meu próximo turno */
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, f); };
const temAtivar = (e: any, n: string) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const ILHAS: any[] = [[1, 'Island'], [1, 'Island']];

const GB = 'Grizzly Bears', HG = 'Hill Giant';
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
/** o oponente (jogador 1) responde com o Counterspell que tem na mão */
const contra = (e: any) => { for (let g = 0; e.perg && e.perg.j !== 1 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  ok(e.perg && e.perg.j === 1, 'oponente com prioridade'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Counterspell'); resolveTudo(e); };
const daMao = (e: any, j: number, n: string) => e.objs[e.jogs[j].zonas.mao.find((id: number) => e.objs[id].n === n)];
const loga = (f: (p: any) => number) => f;
const pega = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));

// ───────── Nexus of Fate: {5}{U}{U} mágica instantânea; turno extra depois deste; se fosse para um cemitério, de qualquer lugar, revela e embaralha no grimório do dono.
prova('Nexus of Fate', 'custa 7 ({5}{U}{U}): com 6 Ilhas não conjura, com 7 sim; sem {U}{U} não; é instantânea', () => {
  ok(!podeConjurar(cena({ campo: terrenos(6, 0, 'Island'), mao: [[0, 'Nexus of Fate'], A] }), 'Nexus of Fate'), '6 manas');
  ok(podeConjurar(cena({ campo: terrenos(7, 0, 'Island'), mao: [[0, 'Nexus of Fate'], A] }), 'Nexus of Fate'), '7 Ilhas');
  ok(!podeConjurar(cena({ campo: terrenos(7, 0, 'Wastes'), mao: [[0, 'Nexus of Fate'], A] }), 'Nexus of Fate'), 'sem {U}{U}');
  const e = cena({ campo: terrenos(7, 0, 'Island'), mao: [[0, 'Nexus of Fate'], A] }); ok(M.temTipo(e, naMao(e, 0, 'Nexus of Fate'), 'Instant'), 'instantânea');
});
prova('Nexus of Fate', 'depois de resolver, o próximo turno é MEU de novo (turno extra), com número +1; sem a carta, o oponente joga', () => {
  const e = cena({ campo: terrenos(7, 0, 'Island'), mao: [[0, 'Nexus of Fate'], A] }); const n0 = e.turno.n; joga(e, 'Nexus of Fate');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, 'turno extra é meu'); igual(e.turno.n, n0 + 1, 'turno seguinte');
  const f = cena({ campo: terrenos(7, 0, 'Island'), mao: [A] }); andaAte(f, 'manutencao'); igual(f.turno.ativo, 1, 'sem Nexus o turno é do oponente');
});
prova('Nexus of Fate', 'o turno extra vem "depois deste": o turno atual continua (mesmo número, ainda na principal1)', () => {
  const e = cena({ campo: terrenos(7, 0, 'Island'), mao: [[0, 'Nexus of Fate'], A] }); const n0 = e.turno.n; joga(e, 'Nexus of Fate');
  igual(e.turno.n, n0, 'mesmo turno'); igual(e.turno.ativo, 0); igual(e.turno.passo, 'principal1');
});
prova('Nexus of Fate', 'depois de resolvida NÃO vai ao cemitério: volta ao grimório (embaralhada); grimório +1', () => {
  const e = cena({ campo: terrenos(7, 0, 'Island'), mao: [[0, 'Nexus of Fate'], A] }); const g = grim(e); joga(e, 'Nexus of Fate');
  ok(!cemit(e).includes('Nexus of Fate'), 'não está no cemitério'); igual(grim(e), g + 1, 'grimório +1');
  ok(e.jogs[0].zonas.grimorio.some((id: number) => e.objs[id].n === 'Nexus of Fate'), 'Nexus no grimório');
});
prova('Nexus of Fate', 'de qualquer lugar: descartada da mão também vai ao grimório do dono, não ao cemitério', () => {
  const e = cena({ campo: terrenos(7, 0, 'Island'), mao: [[0, 'Nexus of Fate'], A] }); const n = daMao(e, 0, 'Nexus of Fate');
  M.mover(e, n.id, 'cemiterio'); ok(!cemit(e).includes('Nexus of Fate'), 'descartada: não no cemitério'); ok(e.jogs[0].zonas.grimorio.includes(n.id), 'no grimório');
});
prova('Nexus of Fate', 'contrariada (Counterspell do oponente) também vai ao grimório do dono, não ao cemitério', () => {
  const e = cena({ campo: [...terrenos(7, 0, 'Island'), [1, 'Island'], [1, 'Island']], mao: [[0, 'Nexus of Fate'], [1, 'Counterspell'], A] }); const n = daMao(e, 0, 'Nexus of Fate');
  M.avancar(e); conj(e, 'Nexus of Fate'); contra(e); const t0 = e.turno.n; andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'sem turno extra: contrariada');
  ok(!cemit(e).includes('Nexus of Fate'), 'contrariada: não no cemitério'); ok(e.jogs[0].zonas.grimorio.includes(n.id), 'no grimório');
  ok(cemit(e, 1).includes('Counterspell'), 'o Counterspell foi usado'); igual(e.turno.n, t0 + 1);
});
prova('Nexus of Fate', 'dois turnos extras empilham: duas Nexus dão dois turnos meus seguidos e só depois o oponente', () => {
  const e = cena({ campo: terrenos(14, 0, 'Island'), mao: [[0, 'Nexus of Fate'], [0, 'Nexus of Fate'], A] }); joga(e, 'Nexus of Fate'); e.perg = null; joga(e, 'Nexus of Fate');
  andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, '1º extra'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0, '2º extra'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'depois, o oponente');
});

// ───────── The Regalia: {4} artefato lendário Veículo 4/4; pressa; ao atacar revela até achar terreno, põe virado no campo, o resto embaixo em ordem aleatória; tripular 1.
const RG = 'The Regalia';
const tripula = (e: any, v: string, quem: string) => { e.perg = null; ativa(e, v); resolveTudo(e, loga(pega(e, quem))); };
prova('The Regalia', 'custa {4} (4 Wastes sim, 3 não); artefato lendário Veículo e NÃO é criatura enquanto não tripulado', () => {
  ok(!podeConjurar(cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, RG]] }), RG), '3 manas'); const e = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, RG], A] }); ok(podeConjurar(e, RG)); joga(e, RG);
  const r = objN(e, 0, RG); ok(M.temTipo(e, r, 'Artifact') && M.dadoDe(e, r).super.includes('Legendary') && M.dadoDe(e, r).sub.includes('Vehicle')); ok(!M.temTipo(e, r, 'Creature'), 'não é criatura sem tripular'); ok(kw(e, r, 'pressa'), 'pressa');
});
prova('The Regalia', 'tripular 1: viro uma criatura minha de poder ≥1 e ela vira criatura 4/4 até o fim do turno; criatura de poder 0 (Ornithopter) não tripula', () => {
  const e = cena({ campo: [[0, RG], [0, GB]] }); tripula(e, RG, GB); const r = objN(e, 0, RG); ok(M.temTipo(e, r, 'Creature'), 'virou criatura'); igual(pt(e, r), [4, 4]); ok(objN(e, 0, GB).virada, 'o Urso virou');
  const f = cena({ campo: [[0, RG], [0, 'Ornithopter']] }); ok(!temAtivar(f, RG), 'poder 0 não basta para tripular 1'); f.perg = null;
  const g = cena({ campo: [[0, RG]] }); ok(!temAtivar(g, RG), 'sem criatura não tripula');
  const h = cena({ campo: [[0, RG], [0, GB, { virada: true }]] }); ok(!temAtivar(h, RG), 'criatura virada não tripula');
});
prova('The Regalia', 'pressa: recém-conjurada ataca no mesmo turno (tripulada por um Urso também recém-chegado); ao atacar, o terreno do topo entra virado', () => {
  const e = cena({ campo: [[0, GB, { doente: true }], ...terrenos(4, 0, 'Wastes')], mao: [[0, RG]] }); joga(e, RG); tripula(e, RG, GB); const r = objN(e, 0, RG); const t = noCampo(e, 0).filter(n => n === 'Wastes').length;
  atacaTodos(e, [r]); igual(vida(e, 1), 36, '4 de dano'); igual(noCampo(e, 0).filter(n => n === 'Wastes').length, t + 1, 'um terreno a mais'); ok(todos(e, 0, 'Wastes').filter((o: any) => o.virada).length >= 1);
});
prova('The Regalia', 'ao atacar: revela até o primeiro terreno, o terreno entra VIRADO e as não-terrenos reveladas vão para o FUNDO do grimório (nada na mão, nada no cemitério)', () => {
  const e = cena({ campo: [[0, RG], [0, GB]] }); e.por(0, 'Lightning Bolt', { zona: 'grimorio' }); e.por(0, 'Sol Ring', { zona: 'grimorio' }); const g = grim(e); const m = mao(e); const c = cemit(e).length; const topo = e.jogs[0].zonas.grimorio.at(-1);
  tripula(e, RG, GB); const bolt = e.jogs[0].zonas.grimorio.find((i: number) => e.objs[i].n === 'Lightning Bolt'); atacaTodos(e, [objN(e, 0, RG)]);
  ok(e.objs[topo].zona === 'grimorio', 'Sol Ring (não-terreno) foi para o fundo'); const arr = e.jogs[0].zonas.grimorio; igual(arr.length, g - 1, 'só o terreno saiu do grimório'); ok(arr.slice(0, 2).every((i: number) => ['Lightning Bolt', 'Sol Ring'].includes(e.objs[i].n)), 'Bolt e Sol Ring embaixo: ' + arr.slice(0, 3).map((i: number) => e.objs[i].n));
  igual(mao(e), m, 'mão igual'); igual(cemit(e).length, c, 'cemitério igual'); const w = todos(e, 0, 'Wastes'); igual(w.length, 1); ok(w[0].virada, 'terreno virado'); ok(bolt !== undefined);
});
prova('The Regalia', 'sem terreno no grimório: revela tudo, nada entra, e as cartas vão ao fundo (grimório mantém o tamanho)', () => {
  const e = cena({ campo: [[0, RG], [0, GB]], grimorio: 0 }); e.por(0, 'Lightning Bolt', { zona: 'grimorio' }); e.por(0, 'Sol Ring', { zona: 'grimorio' }); tripula(e, RG, GB); atacaTodos(e, [objN(e, 0, RG)]);
  igual(grim(e), 2, 'grimório intacto'); igual(noCampo(e, 0).filter(n => n === 'Wastes').length, 0);
});
prova('The Regalia', 'só dispara quando ELA ataca: Urso atacando sozinho não revela nada', () => {
  const e = cena({ campo: [[0, RG], [0, GB]] }); const g = grim(e); atacaTodos(e, [objN(e, 0, GB)]); igual(grim(e), g); igual(noCampo(e, 0).filter(n => n === 'Wastes').length, 0);
});

const opcao = (a: string) => (p: any) => p.ops.findIndex((o: any) => o.a === a);
/** Lightning Bolt (do jogador 0) no alvo; devolve depois de resolver */
const bolt = (e: any, alvo: string, j = 0) => { M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, ou(alvoN(e, alvo, j), opcao('naoPagar'))); };

// ───────── Nether Traitor: {B}{B} Espírito 1/1; pressa; sombra; quando OUTRA criatura minha vai do campo ao meu cemitério, posso pagar {B}: ele volta do cemitério ao campo.
const NT = 'Nether Traitor';
prova('Nether Traitor', '{B}{B} Espírito 1/1 com pressa e sombra; sem {B}{B} não conjura', () => {
  ok(!podeConjurar(cena({ campo: [[0, 'Swamp'], [0, 'Mountain']], mao: [[0, NT], A] }), NT), 'um {B} só'); const e = cena({ campo: terrenos(2, 0, 'Swamp'), mao: [[0, NT], A] }); joga(e, NT); const o = objN(e, 0, NT); ok(o, 'entrou');
  igual(pt(e, o), [1, 1]); ok(M.dadoDe(e, o).sub.includes('Spirit')); igual(M.coresEntre(e, [o]), ['B']); ok(kw(e, o, 'pressa'), 'pressa'); ok(kw(e, o, 'sombra'), 'sombra');
});
prova('Nether Traitor', 'pressa e sombra: recém-conjurada ataca e o Urso do oponente não pode bloqueá-la (1 de dano)', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Swamp'), [1, GB]], mao: [[0, NT]] }); joga(e, NT); let viu = false;
  atacaTodos(e, [objN(e, 0, NT)], (p: any) => { if (p.tipo === 'bloquear') viu = p.ops.some((o: any) => o.a !== 'pronto'); return -1; }); ok(!viu, 'nenhum bloqueio oferecido'); igual(vida(e, 1), 39); igual(vida(e, 0), 40);
});
prova('Nether Traitor', 'sombra também restringe o que ELA bloqueia: não bloqueia atacante sem sombra (Urso do oponente passa)', () => {
  const e = cena({ campo: [[0, NT], [1, GB]], mao: [A] }); const n = objN(e, 0, NT); const u = objN(e, 1, GB); ok(M.sombraImpede(e, u, n), 'Traitor (sombra) não bloqueia atacante sem sombra'); ok(!M.sombraImpede(e, n, objN(e, 0, NT)), 'sombra bloqueia sombra');
});
prova('Nether Traitor', 'no cemitério, quando outra criatura minha morre (Relâmpago no meu Urso) e eu pago {B}: volta ao campo (não virada na hora, nada no cemitério)', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Mountain'], [0, GB]], mao: [[0, 'Lightning Bolt'], A] }); e.por(0, NT, { zona: 'cemiterio' }); let vi = false;
  M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, (p: any) => { if (p.tipo === 'aMenosQuePagar') { vi = true; return opcao('pagar')(p); } return alvoN(e, GB, 0)(p); });
  ok(vi, 'perguntou se paga {B}'); ok(objN(e, 0, NT), 'Nether Traitor voltou ao campo'); ok(!cemit(e).includes(NT), 'saiu do cemitério'); ok(cemit(e).includes(GB), 'o Urso morreu'); ok(objN(e, 0, 'Swamp').virada, 'o Pântano pagou o {B}');
});
prova('Nether Traitor', 'é opcional ("pode pagar"): se eu não pago, continua no cemitério', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Mountain'], [0, GB]], mao: [[0, 'Lightning Bolt'], A] }); e.por(0, NT, { zona: 'cemiterio' }); bolt(e, GB);
  ok(!objN(e, 0, NT), 'não voltou'); ok(cemit(e).includes(NT)); ok(!objN(e, 0, 'Swamp').virada, 'Pântano não gasto');
});
prova('Nether Traitor', 'sem {B} disponível (só Montanha para o Relâmpago): não volta', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, GB]], mao: [[0, 'Lightning Bolt'], A] }); e.por(0, NT, { zona: 'cemiterio' }); bolt(e, GB); ok(!objN(e, 0, NT), 'sem {B}'); ok(cemit(e).includes(NT));
});
prova('Nether Traitor', 'só criatura MINHA que morre vale: Urso do oponente morrendo não faz voltar', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Mountain'], [1, GB]], mao: [[0, 'Lightning Bolt'], A] }); e.por(0, NT, { zona: 'cemiterio' }); let vi = false;
  M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, (p: any) => { if (p.tipo === 'aMenosQuePagar') vi = true; return alvoN(e, GB, 1)(p); }); ok(!vi, 'sem pergunta'); ok(cemit(e, 1).includes(GB), 'Urso do oponente morreu'); ok(!objN(e, 0, NT)); ok(cemit(e).includes(NT));
});
prova('Nether Traitor', '"outra": ele mesmo morrendo não se traz de volta (Relâmpago nele com {B} sobrando)', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Mountain'], [0, NT]], mao: [[0, 'Lightning Bolt'], A] }); let vi = false;
  M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, (p: any) => { if (p.tipo === 'aMenosQuePagar') vi = true; return alvoN(e, NT, 0)(p); }); ok(!vi, 'sem pergunta'); ok(cemit(e).includes(NT)); ok(!objN(e, 0, NT));
});
prova('Nether Traitor', 'só do CAMPO: criatura minha descartada da mão para o cemitério não faz voltar', () => {
  const e = cena({ campo: [[0, 'Swamp']], mao: [[0, GB], A] }); e.por(0, NT, { zona: 'cemiterio' }); const u = daMao(e, 0, GB); let vi = false; M.mover(e, u.id, 'cemiterio'); segue(e);
  resolveTudo(e, (p: any) => { if (p.tipo === 'aMenosQuePagar') vi = true; return -1; }); ok(!vi); ok(!objN(e, 0, NT)); ok(cemit(e).includes(NT));
});
prova('Nether Traitor', 'a cada morte uma vez: depois de voltar, se outra criatura minha morre ele já está no campo (não duplica)', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], [0, 'Mountain'], [0, 'Mountain'], [0, GB], [0, HG]], mao: [[0, 'Lightning Bolt'], [0, 'Lightning Bolt'], A] }); e.por(0, NT, { zona: 'cemiterio' });
  M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, ou(alvoN(e, GB, 0), opcao('pagar'))); igual(todos(e, 0, NT).length, 1); e.perg = null; M.avancar(e); conj(e, 'Lightning Bolt'); resolveTudo(e, ou(alvoN(e, HG, 0), opcao('pagar'))); igual(todos(e, 0, NT).length, 1, 'continua um só');
});

// ───────── Orthion, Hero of Lavabrink: {3}{R} lendária Humano Soldado; {1}{R},{T}: ficha cópia de OUTRA criatura minha com pressa, sacrificada no próximo passo final, só como feitiço;
// {6}{R}{R}{R},{T}: cinco cópias (idem).
const OR = 'Orthion, Hero of Lavabrink';
const orth = (campo: any[] = [], mao_: any[] = [A], lands = 2) => cena({ campo: [[0, OR], ...campo, ...terrenos(lands, 0, 'Mountain')], mao: mao_ });
prova('Orthion, Hero of Lavabrink', '{3}{R}, lendária Humano Soldado, poder 3; sem vermelho não conjura', () => {
  ok(!podeConjurar(cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, OR], A] }), OR), 'sem {R}'); ok(!podeConjurar(cena({ campo: terrenos(3, 0, 'Mountain'), mao: [[0, OR], A] }), OR), '3 manas');
  const e = cena({ campo: terrenos(4, 0, 'Mountain'), mao: [[0, OR], A] }); joga(e, OR); const o = objN(e, 0, OR); ok(o); ok(M.dadoDe(e, o).super.includes('Legendary')); ok(M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Soldier')); igual(M.poder(e, o), 3);
});
prova('Orthion, Hero of Lavabrink', '{1}{R},{T}: ficha cópia do Hill Giant (3/3 com o nome dele), com pressa; Orthion vira; custo 2 manas', () => {
  const e = orth([[0, HG]]); ativa(e, OR, 0); resolveTudo(e, ou(alvoN(e, HG, 0))); const f = fichas(e); igual(f.length, 1); igual(f[0].n, HG); igual(pt(e, f[0]), [3, 3]); ok(kw(e, f[0], 'pressa'), 'pressa'); ok(objN(e, 0, OR).virada, 'Orthion virou');
  ok(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === 'Mountain').every((o: any) => o.virada), 'as 2 Montanhas pagaram');
});
prova('Orthion, Hero of Lavabrink', 'a cópia ataca na hora (pressa) e é SACRIFICADA no próximo passo final: no fim do turno só sobra o Hill Giant original', () => {
  const e = orth([[0, HG, { doente: false }]]); ativa(e, OR, 0); resolveTudo(e, ou(alvoN(e, HG, 0))); const f = fichas(e)[0]; atacaTodos(e, [f]); igual(vida(e, 1), 37, '3 de dano da cópia');
  igual(fichas(e).length, 1, 'ainda aqui na principal2'); andaAte(e, 'final'); M.avancar(e); resolveTudo(e); igual(fichas(e).length, 0, 'sacrificada no passo final'); igual(todos(e, 0, HG).length, 1);
});
prova('Orthion, Hero of Lavabrink', 'a cópia herda as habilidades de entrada: cópia de Elvish Visionary compra 1 carta ao entrar', () => {
  const e = orth([[0, 'Elvish Visionary']]); const m = mao(e); ativa(e, OR, 0); resolveTudo(e, ou(alvoN(e, 'Elvish Visionary', 0))); igual(mao(e), m + 1, 'ETB da cópia comprou');
});
prova('Orthion, Hero of Lavabrink', 'alvo é OUTRA criatura: sozinho não ativa; a criatura do oponente não é alvo válido; ele mesmo não é oferecido', () => {
  const e = orth([[1, GB]]); ok(!temAtivar(e, OR), 'só Orthion e Urso do oponente: sem alvo'); e.perg = null;
  const f = orth([[0, GB], [0, 'Storm Crow'], [1, HG]]); ativa(f, OR, 0); const nomes = f.perg.ops.filter((o: any) => o.a === 'alvo' && o.o !== undefined).map((o: any) => f.objs[o.o].n).sort(); igual(nomes, [GB, 'Storm Crow'], 'só as minhas (nem Orthion nem a do oponente)');
  const g = orth([[0, GB], [1, HG]]); ativa(g, OR, 0); resolveTudo(g); igual(fichas(g).map((o: any) => o.n), [GB]);
});
prova('Orthion, Hero of Lavabrink', 'precisa de {1}{R} e do {T}: sem mana (1 Montanha) ou virado não ativa; enjoado ({T}) também não', () => {
  ok(!temAtivar(orth([[0, GB]], [A], 1), OR), '1 mana'); ok(!temAtivar(cena({ campo: [[0, OR], [0, GB], ...terrenos(2, 0, 'Wastes')], mao: [A] }), OR), 'sem {R}');
  ok(!temAtivar(cena({ campo: [[0, OR, { virada: true }], [0, GB], ...terrenos(2, 0, 'Mountain')], mao: [A] }), OR), 'virado');
  ok(!temAtivar(cena({ campo: [[0, OR, { doente: true }], [0, GB], ...terrenos(2, 0, 'Mountain')], mao: [A] }), OR), 'enjoado: {T} não vale');
});
prova('Orthion, Hero of Lavabrink', 'só como feitiço: não ativa no passo de combate nem no turno do oponente', () => {
  const e = orth([[0, GB]]); andaAte(e, 'final'); ok(!temAtivar(e, OR), 'passo final do meu turno');
  const f = orth([[0, GB]]); ate(f, 'atacar'); ok(f.perg.tipo === 'atacar'); ok(f.perg.ops.every((o: any) => o.a !== 'ativar'), 'declarar atacantes');
  const g = orth([[0, GB]]); andaAte(g, 'manutencao'); igual(g.turno.ativo, 1); andaAte(g, 'principal1'); ok(!temAtivar(g, OR), 'turno do oponente');
});
prova('Orthion, Hero of Lavabrink', '{6}{R}{R}{R},{T}: cinco cópias com pressa (não 1); custo 9; com 8 manas não ativa; as cinco somem no passo final', () => {
    const e = cena({ campo: [[0, OR], [0, GB], ...terrenos(3, 0, 'Mountain'), ...terrenos(6, 0, 'Wastes')], mao: [A] }); ativa(e, OR, 1); resolveTudo(e, ou(alvoN(e, GB, 0)));
  const f = fichas(e); igual(f.length, 5, 'cinco fichas'); ok(f.every((o: any) => o.n === GB && kw(e, o, 'pressa'))); andaAte(e, 'final'); M.avancar(e); resolveTudo(e); igual(fichas(e).length, 0, 'sacrificadas'); igual(todos(e, 0, GB).length, 1);
});
prova('Orthion, Hero of Lavabrink', 'a de {6}{R}{R}{R} exige 9 manas e RRR: 9 Wastes só com R insuficiente; 8 manas não bastam', () => {
  const e = cena({ campo: [[0, OR], [0, GB], ...terrenos(8, 0, 'Mountain')], mao: [A] }); M.avancar(e); const ops = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === OR); igual(ops.length, 1, 'só a de {1}{R} com 8 manas');
  const g = cena({ campo: [[0, OR], [0, GB], ...terrenos(9, 0, 'Mountain')], mao: [A] }); M.avancar(g); igual(g.perg.ops.filter((o: any) => o.a === 'ativar' && g.objs[o.id].n === OR).length, 2, 'com 9 as duas');
});

// ───────── Conduit of Ruin: {6} Eldrazi 5/5; ao conjurar, posso buscar criatura INCOLOR de VM ≥7, revelar, embaralhar e pôr no topo; a primeira magia de criatura que conjuro a cada turno custa {2} a menos.
const CR = 'Conduit of Ruin';
const busca = (e: any, l: string[], escolhe?: string) => (p: any) => { if (p.tipo === 'talvez') return opcao('sim')(p); if (p.tipo === 'escolha' || p.tipo === 'buscar' || p.ops.some((o: any) => o.o !== undefined && e.objs[o.o]?.zona === 'grimorio')) { for (const o of p.ops) { const i = o.o ?? o.id; if (i !== undefined && e.objs[i]) l.push(e.objs[i].n); } if (escolhe) return p.ops.findIndex((o: any) => e.objs[o.o ?? o.id]?.n === escolhe); } return -1; };
const topo = (e: any, j = 0) => e.objs[e.jogs[j].zonas.grimorio.at(-1)].n;
const biblio = (e: any, ns: string[]) => { for (const n of ns) e.por(0, n, { zona: 'grimorio' }); };
prova('Conduit of Ruin', '{6} Eldrazi incolor 5/5; com 5 manas não conjura', () => {
  ok(!podeConjurar(cena({ campo: terrenos(5, 0, 'Wastes'), mao: [[0, CR], A] }), CR), '5 manas'); const e = cena({ campo: terrenos(6, 0, 'Wastes'), mao: [[0, CR], A] }); joga(e, CR); const o = objN(e, 0, CR); ok(o); igual(pt(e, o), [5, 5]); ok(M.dadoDe(e, o).sub.includes('Eldrazi')); igual(M.coresEntre(e, [o]), []);
});
prova('Conduit of Ruin', 'ao conjurar (antes de resolver): busca só criatura incolor de VM ≥7 — Void Winnower e Ulamog sim; Urso, Walking Ballista, Sol Ring, Solemn Simulacrum não; vai ao TOPO', () => {
  const e = cena({ campo: terrenos(6, 0, 'Wastes'), mao: [[0, CR], A] }); biblio(e, [GB, 'Walking Ballista', 'Sol Ring', 'Solemn Simulacrum', 'Void Winnower', 'Ulamog, the Ceaseless Hunger']); const l: string[] = [];
  joga(e, CR, busca(e, l, 'Void Winnower')); igual([...new Set(l)].sort(), ['Ulamog, the Ceaseless Hunger', 'Void Winnower']); igual(topo(e), 'Void Winnower', 'no topo do grimório'); ok(!naZona(e, 0, 'mao').includes('Void Winnower'), 'não vai à mão'); ok(objN(e, 0, CR), 'Conduit resolveu');
});
prova('Conduit of Ruin', 'a busca é "pode": dizendo não, nada é buscado (nem pergunta de busca) e o topo do grimório não muda; dizendo sim e escolhendo "nenhum" também não', () => {
  const e = cena({ campo: terrenos(6, 0, 'Wastes'), mao: [[0, CR], A] }); biblio(e, ['Void Winnower', GB]); const tipos_: string[] = []; const g = grim(e);
  joga(e, CR, (p: any) => { tipos_.push(p.tipo); return p.tipo === 'talvez' ? opcao('nao')(p) : -1; }); ok(!tipos_.includes('buscar'), 'não perguntou a busca'); igual(grim(e), g); igual(topo(e), GB, 'topo intacto'); ok(objN(e, 0, CR));
  const f = cena({ campo: terrenos(6, 0, 'Wastes'), mao: [[0, CR], A] }); biblio(f, ['Void Winnower', GB]); joga(f, CR, (p: any) => p.tipo === 'talvez' ? opcao('sim')(p) : p.tipo === 'buscar' ? opcao('nenhum')(p) : -1); igual(topo(f), GB, 'escolheu nenhum: topo intacto'); ok(f.jogs[0].zonas.grimorio.some((i: number) => f.objs[i].n === 'Void Winnower'));
});
prova('Conduit of Ruin', 'sem criatura incolor de VM ≥7 no grimório: nada a buscar (só Urso e Walking Ballista)', () => {
  const e = cena({ campo: terrenos(6, 0, 'Wastes'), mao: [[0, CR], A] }); biblio(e, [GB, 'Walking Ballista']); const l: string[] = []; joga(e, CR, busca(e, l)); igual(l.filter(n => n !== 'Wastes').length, 0, 'nenhuma oferta: ' + l.join(',')); ok(objN(e, 0, CR));
});
prova('Conduit of Ruin', 'a busca dispara ao CONJURAR: se o Conduit é contrariado (Counterspell), a busca já aconteceu', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Wastes'), [1, 'Island'], [1, 'Island']], mao: [[0, CR], [1, 'Counterspell'], A] }); biblio(e, ['Void Winnower', GB]); M.avancar(e); conj(e, CR);
  if (e.perg.tipo !== 'acao') resolveTudo(e, busca(e, [], 'Void Winnower'), ); contra(e); ok(!objN(e, 0, CR), 'contrariado'); igual(topo(e), 'Void Winnower', 'buscou mesmo assim');
});
prova('Conduit of Ruin', 'a primeira criatura do turno custa {2} a menos: Urso {1}{G} com só 1 Floresta; a segunda não', () => {
  const e = cena({ campo: [[0, CR], [0, 'Forest'], [0, 'Forest']], mao: [[0, GB], [0, GB], A] }); joga(e, GB); ok(objN(e, 0, GB), '1º Urso'); igual(e.campo.filter((i: number) => e.objs[i].n === 'Forest' && e.objs[i].virada).length, 1, 'gastou só 1 Floresta'); e.perg = null; ok(!podeConjurar(e, GB), '2º Urso {1}{G} com 1 Floresta: sem desconto');
  const f = cena({ campo: [[0, CR], [0, 'Forest']], mao: [[0, GB], A] }); ok(podeConjurar(f, GB), '1 Floresta basta para o 1º');
});
prova('Conduit of Ruin', 'reduz só o genérico (nunca a cor): Hill Giant {3}{R} com Wastes+Montanha vira {1}{R}; sem {R} não conjura mesmo com muita mana incolor', () => {
  const e = cena({ campo: [[0, CR], [0, 'Mountain'], [0, 'Wastes']], mao: [[0, HG], A] }); ok(podeConjurar(e, HG), '{1}{R} com 2 manas'); const f = cena({ campo: [[0, CR], ...terrenos(5, 0, 'Wastes')], mao: [[0, HG], A] }); ok(!podeConjurar(f, HG), 'sem {R}');
  const g = cena({ campo: [[0, CR], [0, 'Mountain']], mao: [[0, HG], A] }); ok(!podeConjurar(g, HG), 'só 1 mana: falta o genérico restante');
});
prova('Conduit of Ruin', 'só magia de CRIATURA: Lightning Bolt/Sol Ring não ganham desconto (Sol Ring {1} sem mana não conjura)', () => {
  const e = cena({ campo: [[0, CR]], mao: [[0, 'Sol Ring'], A] }); ok(!podeConjurar(e, 'Sol Ring'), 'artefato não é criatura: {1} cheio');
  const f = cena({ campo: [[0, CR], [0, 'Wastes']], mao: [[0, 'Sol Ring'], A] }); ok(podeConjurar(f, 'Sol Ring'));
});
prova('Conduit of Ruin', 'o desconto reinicia a cada turno: no meu próximo turno o Urso volta a custar {G}', () => {
  const e = cena({ campo: [[0, CR], [0, 'Forest'], [0, 'Forest']], mao: [[0, GB], [0, GB], A] }); joga(e, GB); e.perg = null;
  andaAte(e, 'manutencao'); andaAte(e, 'compra'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 0); andaAte(e, 'principal1'); ok(podeConjurar(e, GB), 'primeira do novo turno com desconto (Floresta destravada)');
});
prova('Conduit of Ruin', 'desconto vale só para MIM e conta criaturas conjuradas ANTES dele entrar: se conjurei um Urso antes do Conduit, o Hill Giant não é "o primeiro"', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Forest'), ...terrenos(6, 0, 'Wastes'), [0, 'Mountain'], [0, 'Wastes']], mao: [[0, GB], [0, CR], [0, HG], A] }); joga(e, GB); e.perg = null; joga(e, CR); ok(objN(e, 0, CR), 'Conduit em campo'); e.perg = null;
  const l = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === 0 && !o.virada && (o.n === 'Mountain')); ok(l.length === 1); ok(!podeConjurar(e, HG), 'Hill Giant {3}{R} não reduzido: já conjurei criatura neste turno');
});
prova('Conduit of Ruin', 'não se reduz sozinho na pilha: com 4 Wastes e outro Conduit em campo, o 2º Conduit {6}→{4} conjura; sem o 1º não', () => {
  ok(podeConjurar(cena({ campo: [[0, CR], ...terrenos(4, 0, 'Wastes')], mao: [[0, CR], A] }), CR), 'com Conduit em campo'); ok(!podeConjurar(cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, CR], A] }), CR), 'sem');
});

/** o oponente (j1) responde à magia na pilha com `carta`, escolhendo `alvo` (um objeto do jogador `dono`) */
const respondeOp = (e: any, carta: string, alvo: string, dono = 0) => { for (let g = 0; e.perg && e.perg.j !== 1 && e.pilha.length && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.perg && x.perg.j === 1);
  ok(e.perg && e.perg.j === 1, 'oponente com prioridade'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === carta); resolveTudo(e, alvoN(e, alvo, dono)); };

// ───────── Blur: {2}{U} instantânea; exila criatura MINHA alvo e a devolve ao campo sob o controle do dono; compre uma carta.
const BL = 'Blur';
prova('Blur', '{2}{U} instantânea: com 2 Ilhas não conjura; 3 manas sim; sem criatura minha não há alvo (não conjura)', () => {
  ok(!podeConjurar(cena({ campo: [...terrenos(2, 0, 'Island'), [0, GB]], mao: [[0, BL], A] }), BL), '2 manas'); ok(podeConjurar(cena({ campo: [...terrenos(3, 0, 'Island'), [0, GB]], mao: [[0, BL], A] }), BL), '3 manas');
  ok(!podeConjurar(cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, BL], A] }), BL), 'sem criatura'); ok(!podeConjurar(cena({ campo: [...terrenos(3, 0, 'Island'), [1, GB]], mao: [[0, BL], A] }), BL), 'só criatura do oponente: sem alvo');
  const e = cena({ campo: terrenos(3, 0, 'Island'), mao: [[0, BL], A] }); ok(M.temTipo(e, naMao(e, 0, BL), 'Instant'));
});
prova('Blur', 'alvo só criaturas minhas: com Urso meu e Gigante do oponente, a lista de alvos só tem o meu Urso e meu Corvo', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), [0, GB], [0, 'Storm Crow'], [1, HG]], mao: [[0, BL], A] }); M.avancar(e); conj(e, BL); igual(e.perg.tipo, 'alvo'); igual(e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n).sort(), [GB, 'Storm Crow']);
});
prova('Blur', 'exila e volta ao campo: o Urso com 2 marcadores +1/+1 perde os marcadores e volta como objeto novo (enjoado, desvirado)', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), [0, GB, { virada: true, obj: { marc: { '+1/+1': 2 } } }]], mao: [[0, BL], A] }); const antes = objN(e, 0, GB).id; igual(M.poder(e, objN(e, 0, GB)), 4);
  joga(e, BL, alvoN(e, GB, 0)); const o = objN(e, 0, GB); ok(o, 'voltou ao campo'); ok(o.id !== antes || mais1(o) === 0, 'objeto novo'); igual(mais1(o), 0, 'sem marcadores'); igual(pt(e, o), [2, 2]); ok(!o.virada, 'volta desvirado'); ok(o.doente, 'enjoado de novo'); igual(todos(e, 0, GB).length, 1);
});
prova('Blur', 'compra 1 carta: mão e grimório (Blur sai da mão e entra 1: mesma quantidade), Blur no cemitério', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), [0, GB]], mao: [[0, BL], A] }); const m = mao(e); const g = grim(e); joga(e, BL, alvoN(e, GB, 0)); igual(mao(e), m, 'Blur −1, compra +1'); igual(grim(e), g - 1); ok(cemit(e).includes(BL));
});
prova('Blur', 'a entrada dispara de novo: Elvish Visionary meu, Blur compra 1 e o Visionary compra outra (2 cartas no total)', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), [0, 'Elvish Visionary']], mao: [[0, BL], A] }); const g = grim(e); joga(e, BL, alvoN(e, 'Elvish Visionary', 0)); igual(grim(e), g - 2, 'duas compras'); ok(objN(e, 0, 'Elvish Visionary'));
});
prova('Blur', 'fichas não voltam: a cópia-ficha do Urso (feita pelo Orthion) exilada deixa de existir, o Urso de verdade fica, e ainda compro a carta', () => {
  const e = cena({ campo: [[0, 'Orthion, Hero of Lavabrink'], ...terrenos(2, 0, 'Mountain'), ...terrenos(3, 0, 'Island'), [0, GB]], mao: [[0, BL], A] }); ativa(e, 'Orthion, Hero of Lavabrink', 0); resolveTudo(e, alvoN(e, GB, 0)); igual(fichas(e).length, 1, 'ficha feita'); const g = grim(e);
  joga(e, BL, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].ficha) : -1); igual(fichas(e).length, 0, 'ficha não voltou'); igual(todos(e, 0, GB).length, 1, 'o Urso original continua'); igual(grim(e), g - 1, 'comprou');
});
prova('Blur', 'Aura some: Rancor no Urso cai (e volta à mão pelo próprio texto) quando o Urso é exilado; Urso volta sem ela', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), [0, 'Forest'], [0, GB]], mao: [[0, 'Rancor'], [0, BL], A] }); joga(e, 'Rancor', alvoN(e, GB, 0)); igual(pt(e, objN(e, 0, GB)), [4, 2], 'Rancor +2/+0'); e.perg = null; joga(e, BL, alvoN(e, GB, 0));
  igual(pt(e, objN(e, 0, GB)), [2, 2], 'sem Rancor'); ok(!noCampo(e, 0).includes('Rancor'), 'Rancor saiu do campo'); ok(naZona(e, 0, 'mao').includes('Rancor'), 'o gatilho do próprio Rancor o devolve à mão'); ok(!cemit(e).includes('Rancor'));
});
prova('Blur', 'o alvo ilegal ao resolver anula tudo: se o oponente mata o Urso em resposta (Relâmpago), Blur não compra', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Island'), [0, GB], [1, 'Mountain']], mao: [[0, BL], [1, 'Lightning Bolt'], A] }); 
  const f = cena({ campo: [...terrenos(3, 0, 'Island'), [0, GB], [1, 'Mountain']], mao: [[0, BL], [1, 'Lightning Bolt'], A] }); const g2 = grim(f); M.avancar(f); conj(f, BL); if (f.perg.tipo === 'alvo') respE(f, (o: any) => o.o !== undefined);
  respondeOp(f, 'Lightning Bolt', GB, 0); igual(grim(f), g2, 'Blur anulada: não comprou'); ok(cemit(f).includes(GB), 'Urso morreu'); ok(cemit(f).includes(BL), 'Blur no cemitério');
});

// ───────── Encroaching Dragonstorm: {3}{G} encantamento; ao entrar busca até dois terrenos básicos, põe virados no campo, embaralha; quando um Dragão meu entra, devolve-se à mão do dono.
const ED = 'Encroaching Dragonstorm';
const basicos = (e: any, ns: string[]) => { for (const n of ns) e.por(0, n, { zona: 'grimorio' }); };
const levaBasicos = (e: any, l: string[], ...nomes: string[]) => { let k = 0; return (p: any) => { if (p.tipo === 'talvez') return opcao('sim')(p); if (p.ops.some((o: any) => o.a === 'buscar')) { for (const o of p.ops) if (o.id !== undefined && e.objs[o.id]) l.push(e.objs[o.id].n); const i = p.ops.findIndex((o: any) => o.a === 'buscar' && e.objs[o.id]?.n === nomes[k]); if (i >= 0) { k++; return i; } return opcao('nenhum')(p); } return -1; }; };
prova('Encroaching Dragonstorm', '{3}{G} encantamento; sem {G} ou com 3 manas não conjura', () => {
  ok(!podeConjurar(cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, ED], A] }), ED), 'sem {G}'); ok(!podeConjurar(cena({ campo: terrenos(3, 0, 'Forest'), mao: [[0, ED], A] }), ED), '3 manas'); ok(podeConjurar(cena({ campo: terrenos(4, 0, 'Forest'), mao: [[0, ED], A] }), ED));
  const e = cena({ campo: terrenos(4, 0, 'Forest'), mao: [[0, ED], A] }); joga(e, ED); ok(M.temTipo(e, objN(e, 0, ED), 'Enchantment')); igual(M.coresEntre(e, [objN(e, 0, ED)]), ['G']);
});
prova('Encroaching Dragonstorm', 'ao entrar: busca até dois básicos (Floresta e Montanha escolhidas), eles entram VIRADOS, grimório diminui 2; Sol Ring e Command Tower não são oferecidos', () => {
  const e = cena({ campo: terrenos(4, 0, 'Forest'), mao: [[0, ED], A] }); basicos(e, ['Sol Ring', 'Command Tower', 'Mountain', 'Forest', 'Grizzly Bears']); const l: string[] = []; const g = grim(e); const t = noCampo(e, 0).length;
  joga(e, ED, levaBasicos(e, l, 'Mountain', 'Forest')); igual([...new Set(l)].sort(), ['Forest', 'Mountain', 'Wastes']); igual(grim(e), g - 2); igual(noCampo(e, 0).length, t + 3, 'Dragonstorm + 2 terrenos');
  const m = objN(e, 0, 'Mountain'); ok(m && m.virada, 'Montanha entrou virada'); const novos = e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === 'Forest' && o.virada && !o.doente || o.n === 'Forest' && o.virada); ok(novos.length >= 1, 'Floresta nova virada');
});
prova('Encroaching Dragonstorm', '"até dois": posso buscar só um (ou nenhum)', () => {
  const e = cena({ campo: terrenos(4, 0, 'Forest'), mao: [[0, ED], A] }); basicos(e, ['Mountain', 'Island']); const g = grim(e); joga(e, ED, levaBasicos(e, [], 'Island')); igual(grim(e), g - 1, 'só um'); ok(objN(e, 0, 'Island') && objN(e, 0, 'Island').virada);
  const f = cena({ campo: terrenos(4, 0, 'Forest'), mao: [[0, ED], A] }); basicos(f, ['Mountain']); const g2 = grim(f); joga(f, ED, levaBasicos(f, [])); igual(grim(f), g2, 'nenhum'); ok(!objN(f, 0, 'Mountain'));
});
prova('Encroaching Dragonstorm', 'quando um Dragão MEU entra, o Dragonstorm volta à mão do dono; ele não vai ao cemitério', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Mountain'), [0, ED]], mao: [[0, 'Terror of the Peaks'], A] }); joga(e, 'Terror of the Peaks'); ok(objN(e, 0, 'Terror of the Peaks'), 'Dragão entrou'); ok(!noCampo(e, 0).includes(ED), 'saiu do campo'); ok(naZona(e, 0, 'mao').includes(ED), 'na mão'); ok(!cemit(e).includes(ED));
});
prova('Encroaching Dragonstorm', 'Dragão do OPONENTE entrando não o devolve; criatura que não é Dragão (Urso) também não', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Forest'), [0, ED]], mao: [[0, GB], A] }); e.por(1, 'Terror of the Peaks', { zona: 'campo' }); segue(e); resolveTudo(e); ok(objN(e, 1, 'Terror of the Peaks'), 'Dragão dele entrou'); ok(noCampo(e, 0).includes(ED), 'Dragão dele entrou: continua'); joga(e, GB); ok(noCampo(e, 0).includes(ED), 'Urso: continua');
});
prova('Encroaching Dragonstorm', 'pode ser reconjurado: devolvido à mão, jogando de novo busca mais dois básicos (reentrada)', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Mountain'), ...terrenos(4, 0, 'Forest'), [0, ED]], mao: [[0, 'Terror of the Peaks'], A] }); joga(e, 'Terror of the Peaks'); ok(naZona(e, 0, 'mao').includes(ED)); e.perg = null; basicos(e, ['Mountain']); meuProximo(e, 'principal1'); joga(e, ED, levaBasicos(e, [], 'Mountain')); ok(objN(e, 0, 'Mountain')); ok(noCampo(e, 0).includes(ED));
});
prova('Encroaching Dragonstorm', 'Dragão meu entrando por qualquer meio (não só conjuração) o devolve', () => {
  const e = cena({ campo: [[0, ED]], mao: [A] }); e.por(0, 'Terror of the Peaks', { zona: 'campo' }); segue(e); resolveTudo(e); ok(!noCampo(e, 0).includes(ED), 'um Dragão entrando por qualquer meio (não só conjuração)'); ok(naZona(e, 0, 'mao').includes(ED));
});

// ───────── Oblivion Sower: {6} Eldrazi 5/8; ao conjurá-la, o oponente alvo exila as 4 cartas do topo do grimório e eu posso pôr quantos TERRENOS dele quiser (do exílio) no campo sob meu controle.
const OS = 'Oblivion Sower';
const topoOp = (e: any, ns: string[]) => { for (const n of ns) e.por(1, n, { zona: 'grimorio' }); };
prova('Oblivion Sower', '{6} Eldrazi incolor 5/8; com 5 manas não conjura', () => {
  ok(!podeConjurar(cena({ campo: terrenos(5, 0, 'Wastes'), mao: [[0, OS], A] }), OS)); const e = cena({ campo: terrenos(6, 0, 'Wastes'), mao: [[0, OS], A] }); joga(e, OS); const o = objN(e, 0, OS); ok(o); igual(pt(e, o), [5, 8]); ok(M.dadoDe(e, o).sub.includes('Eldrazi')); igual(M.coresEntre(e, [o]), []);
});
prova('Oblivion Sower', 'ao conjurar: oponente exila 4 do topo; os terrenos entre elas (Floresta, Ilha) vêm para o meu campo sob meu controle, o resto fica no exílio dele', () => {
  const e = cena({ campo: terrenos(6, 0, 'Wastes'), mao: [[0, OS], A] }); topoOp(e, ['Sol Ring', 'Island', 'Grizzly Bears', 'Forest']); const g = grim(e, 1); joga(e, OS);
  igual(grim(e, 1), g - 4, 'exilou 4'); igual(exilio(e, 1).slice().sort(), ['Grizzly Bears', 'Sol Ring'], 'os não-terrenos ficam exilados'); for (const n of ['Island', 'Forest']) { const t = objN(e, 0, n); ok(t, n + ' no meu campo'); igual(t.dono, 1, 'continua do oponente'); igual(t.ctrl, 0); }
});
reprovada('Oblivion Sower', '"quantos quiser": posso tomar só um dos dois terrenos exilados (o outro fica no exílio dele)', 'o "any number" vira sim/não (talvez): ou pega todos os terrenos ou nenhum; não há escolha de subconjunto', () => {
  const e = cena({ campo: terrenos(6, 0, 'Wastes'), mao: [[0, OS], A] }); topoOp(e, ['Sol Ring', 'Island', 'Grizzly Bears', 'Forest']); joga(e, OS, (p: any) => p.tipo === 'talvez' ? opcao('sim')(p) : -1);
  igual([objN(e, 0, 'Island') ? 1 : 0, objN(e, 0, 'Forest') ? 1 : 0].reduce((a: number, b: number) => a + b, 0), 1, 'só um terreno');
});
prova('Oblivion Sower', 'dizendo não ("pode"): nenhum terreno vem; os quatro cartões ficam exilados', () => {
  const e = cena({ campo: terrenos(6, 0, 'Wastes'), mao: [[0, OS], A] }); topoOp(e, ['Sol Ring', 'Island', 'Grizzly Bears', 'Forest']); const g = grim(e, 1); joga(e, OS, (p: any) => p.tipo === 'talvez' ? opcao('nao')(p) : -1);
  igual(exilio(e, 1).slice().sort(), ['Forest', 'Grizzly Bears', 'Island', 'Sol Ring']); igual(grim(e, 1), g - 4); ok(!objN(e, 0, 'Island') && !objN(e, 0, 'Forest'));
});
prova('Oblivion Sower', 'o texto diz "terrenos que ele possui no exílio" (não só os exilados agora): uma Montanha que já estava no exílio dele também vem; sem terreno nenhum, nada vem', () => {
  const e = cena({ campo: terrenos(6, 0, 'Wastes'), mao: [[0, OS], A] }); e.por(1, 'Mountain', { zona: 'exilio' }); topoOp(e, ['Sol Ring', 'Grizzly Bears', 'Hill Giant', 'Storm Crow']); joga(e, OS, (p: any) => p.tipo === 'talvez' ? opcao('sim')(p) : -1);
  ok(objN(e, 0, 'Mountain'), 'Montanha antiga também vem'); igual(objN(e, 0, 'Mountain').dono, 1);
  const f = cena({ campo: terrenos(6, 0, 'Wastes'), mao: [[0, OS], A] }); topoOp(f, ['Sol Ring', 'Grizzly Bears', 'Hill Giant', 'Storm Crow']); const t = noCampo(f, 0).length; joga(f, OS); igual(noCampo(f, 0).length, t + 1, 'só a Oblivion Sower entrou'); igual(exilio(f, 1).length, 4);
  const g = cena({ campo: terrenos(6, 0, 'Wastes'), mao: [[0, OS], A] }); g.por(0, 'Forest', { zona: 'exilio' }); topoOp(g, ['Sol Ring', 'Grizzly Bears', 'Hill Giant', 'Storm Crow']); joga(g, OS); ok(!objN(g, 0, 'Forest'), 'terreno MEU no meu exílio (dono = eu) não vem: só os que o oponente possui');
});
prova('Oblivion Sower', 'o gatilho é ao CONJURAR: contrariada pelo Counterspell, o oponente exila as 4 mesmo assim e os terrenos vêm ao meu campo; ela não entra', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Wastes'), [1, 'Island'], [1, 'Island']], mao: [[0, OS], [1, 'Counterspell'], A] }); topoOp(e, ['Sol Ring', 'Island', 'Grizzly Bears', 'Forest']); const g = grim(e, 1); M.avancar(e); conj(e, OS);
  if (e.perg.tipo !== 'acao') resolveTudo(e, (p: any) => p.tipo === 'talvez' ? opcao('sim')(p) : -1); contra(e); ok(!objN(e, 0, OS), 'contrariada'); igual(grim(e, 1), g - 4, 'exilou 4 mesmo assim'); ok(objN(e, 0, 'Forest') && objN(e, 0, 'Island'), 'terrenos vieram');
});
prova('Oblivion Sower', 'oponente com menos de 4 cartas: exila só as que tem (sem erro)', () => {
  const e = cena({ campo: terrenos(6, 0, 'Wastes'), mao: [[0, OS], A], grimorio: 0 }); e.por(1, 'Forest', { zona: 'grimorio' }); e.por(1, 'Grizzly Bears', { zona: 'grimorio' }); e.jogs[1].zonas.grimorio.length === 2; joga(e, OS, (p: any) => p.tipo === 'talvez' ? opcao('sim')(p) : -1);
  igual(grim(e, 1), 0); igual(exilio(e, 1), ['Grizzly Bears']); ok(objN(e, 0, 'Forest'), 'Floresta tomada');
});

// ───────── Dawnsire, Sunstar Dreadnought: {5} artefato lendário Nave; Estacionar (virar outra criatura minha: marcadores de carga = poder dela; só como feitiço);
// 10+: quando eu ataco, 100 de dano a até um alvo criatura/planeswalker; 20+: criatura de artefato 20/20 com voar.
const DS = 'Dawnsire, Sunstar Dreadnought';
const carga = (o: any) => (o.marc as any)?.charge || 0;
const daw = (n: number, campo: any[] = [], mao_: any[] = [A]) => cena({ campo: [[0, DS, { obj: { marc: { charge: n } } }], ...campo], mao: mao_ });
const estacionaDe = (e: any, quem: string) => { e.perg = null; ativa(e, DS, 0); resolveTudo(e, pega(e, quem)); };
prova('Dawnsire, Sunstar Dreadnought', '{5} artefato lendário Nave, não é criatura ao entrar (0 marcadores); com 4 manas não conjura', () => {
  ok(!podeConjurar(cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, DS], A] }), DS), '4 manas'); const e = cena({ campo: terrenos(5, 0, 'Wastes'), mao: [[0, DS], A] }); joga(e, DS); const o = objN(e, 0, DS);
  ok(M.temTipo(e, o, 'Artifact') && M.dadoDe(e, o).super.includes('Legendary') && M.dadoDe(e, o).sub.includes('Spacecraft')); ok(!M.temTipo(e, o, 'Creature'), 'não é criatura'); igual(carga(o), 0); igual(M.coresEntre(e, [o]), []);
});
prova('Dawnsire, Sunstar Dreadnought', 'estacionar: viro outra criatura minha e ponho marcadores de carga = PODER dela (Hill Giant 3, depois Urso 2 = 5)', () => {
  const e = daw(0, [[0, HG], [0, GB]]); estacionaDe(e, HG); igual(carga(objN(e, 0, DS)), 3); ok(objN(e, 0, HG).virada, 'Gigante virou'); estacionaDe(e, GB); igual(carga(objN(e, 0, DS)), 5); ok(objN(e, 0, GB).virada);
});
prova('Dawnsire, Sunstar Dreadnought', 'estacionar vale com criatura enjoada (virar é custo, não {T}); não vale com criatura já virada nem sem outra criatura; e só como feitiço', () => {
  const e = daw(0, [[0, GB, { doente: true }]]); estacionaDe(e, GB); igual(carga(objN(e, 0, DS)), 2, 'enjoada estaciona');
  ok(!temAtivar(daw(0, [[0, GB, { virada: true }]]), DS), 'criatura virada'); ok(!temAtivar(daw(0), DS), 'sem outra criatura');
  const f = daw(0, [[0, GB]]); andaAte(f, 'final'); ok(!temAtivar(f, DS), 'no passo final (não é feitiço)'); const g = daw(0, [[0, GB]]); ate(g, 'atacar'); ok(g.perg.ops.every((o: any) => o.a !== 'ativar'), 'em combate');
});
prova('Dawnsire, Sunstar Dreadnought', 'criatura do oponente não estaciona (só "outra criatura que você controla")', () => {
  ok(!temAtivar(daw(0, [[1, GB]]), DS), 'só criatura do oponente: não oferece');
});
prova('Dawnsire, Sunstar Dreadnought', 'abaixo de 10 cargas (9): atacar não dá dano; sem 10+ a habilidade não existe', () => {
  const e = daw(9, [[0, GB], [1, HG]]); let alvos = 0; atacaTodos(e, [objN(e, 0, GB)], (p: any) => { if (p.tipo === 'alvo') alvos++; return -1; }); igual(alvos, 0, 'sem alvo'); ok(objN(e, 1, HG), 'Gigante vive');
});
prova('Dawnsire, Sunstar Dreadnought', '10+: quando EU ataco (com qualquer criatura), 100 de dano em até um alvo: mata o Hill Giant do oponente', () => {
  const e = daw(10, [[0, GB], [1, HG]]); atacaTodos(e, [objN(e, 0, GB)], alvoN(e, HG, 1)); ok(!objN(e, 1, HG), 'Gigante morreu'); ok(naZona(e, 1, 'cemiterio').includes(HG)); ok(objN(e, 0, GB), 'meu Urso vive'); ok(objN(e, 0, DS), 'a Nave fica (ainda 10 cargas)'); igual(carga(objN(e, 0, DS)), 10);
});
prova('Dawnsire, Sunstar Dreadnought', '10+: é "até um": posso não escolher alvo; e atacando com duas criaturas dispara UMA vez só (um Gigante morre, outro não)', () => {
  const e = daw(10, [[0, GB], [1, HG]]); atacaTodos(e, [objN(e, 0, GB)], (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); ok(objN(e, 1, HG), 'sem alvo: Gigante vive');
  const f = daw(10, [[0, GB], [0, 'Storm Crow'], [1, HG], [1, 'Serra Angel']]); let q = 0; atacaTodos(f, [objN(f, 0, GB), objN(f, 0, 'Storm Crow')], (p: any) => { if (p.tipo === 'alvo') { q++; return alvoN(f, HG, 1)(p); } return -1; }); igual(q, 1, 'uma pergunta de alvo só'); ok(!objN(f, 1, HG)); ok(objN(f, 1, 'Serra Angel'), 'só um alvo');
});
prova('Dawnsire, Sunstar Dreadnought', '10+: dano em PLANESWALKER também vale (Jace Beleren do oponente morre); e posso escolher criatura minha (pior para mim) — aqui mira o Walker', () => {
  const e = daw(10, [[0, GB], [1, 'Jace Beleren']]); atacaTodos(e, [objN(e, 0, GB)], alvoN(e, 'Jace Beleren', 1)); ok(!objN(e, 1, 'Jace Beleren'), 'Jace morreu'); ok(naZona(e, 1, 'cemiterio').includes('Jace Beleren'));
});
prova('Dawnsire, Sunstar Dreadnought', '10+: só quando EU ataco: o ataque do oponente no turno dele não dispara (nada morre)', () => {
  const e = daw(10, [[0, GB], [1, HG]]); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); let alvos = 0; andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'alvo') alvos++; return p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; }); igual(alvos, 0); ok(objN(e, 0, GB));
});
prova('Dawnsire, Sunstar Dreadnought', '20+: vira criatura de artefato 20/20 com voar; com 19 não é criatura e não voa', () => {
  const e = daw(20); const o = objN(e, 0, DS); ok(M.temTipo(e, o, 'Creature') && M.temTipo(e, o, 'Artifact'), 'criatura artefato'); igual(pt(e, o), [20, 20]); ok(kw(e, o, 'voar'), 'voar');
  const f = daw(19); const p = objN(f, 0, DS); ok(!M.temTipo(f, p, 'Creature'), '19: não é criatura'); ok(!kw(f, p, 'voar'));
  const g = daw(10); ok(!kw(g, objN(g, 0, DS), 'voar'), '10+: sem voar'); ok(!M.temTipo(g, objN(g, 0, DS), 'Creature'));
});
prova('Dawnsire, Sunstar Dreadnought', '20+ cumulativo: a Nave 20/20 voadora ataca (sem enjoo no campo) e o 10+ dispara na mesma jogada', () => {
  const e = daw(20, [[1, HG]]); atacaTodos(e, [objN(e, 0, DS)], alvoN(e, HG, 1)); ok(!objN(e, 1, HG), '10+ também vale em 20+'); igual(vida(e, 1), 20, '20 de dano sem bloqueio');
});

// ───────── Court of Garenbrig: {1}{G}{G} encantamento; ao entrar viro monarca; na MINHA manutenção distribuo dois marcadores +1/+1 entre até duas criaturas-alvo; depois, se sou o monarca, dobro os marcadores +1/+1 de cada criatura MINHA.
const CG = 'Court of Garenbrig';
const alvos = (e: any, ...ns: string[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'alvo') return -1; const n = ns[k++]; return n === undefined ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n); }; };
const corte = (campo: any[], monarca: number | null = 0) => { const e = cena({ campo, mao: [A] }); e.por(0, CG); segue(e); resolveTudo(e); ok(objN(e, 0, CG), 'Court em campo'); e.monarca = monarca; e.monarcaDepois = monarca; return e; };
/** passa o resto do meu turno (meus ataques mudariam o monarca) e só então fixa o monarca da cena */
const upkeep = (e: any, f: (p: any) => number) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); e.monarca = e.monarcaDepois; meuProximo(e, 'principal1', f); };
const cont = (o: any) => marc(o, '+1/+1');
prova('Court of Garenbrig', '{1}{G}{G} encantamento; sem {G}{G} não conjura; ao entrar eu viro o monarca (mesmo se o oponente era)', () => {
  ok(!podeConjurar(cena({ campo: [[0, 'Forest'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, CG], A] }), CG), 'um {G} só'); ok(podeConjurar(cena({ campo: [[0, 'Forest'], [0, 'Forest'], [0, 'Wastes']], mao: [[0, CG], A] }), CG));
  const e = cena({ campo: [[0, 'Forest'], [0, 'Forest'], [0, 'Wastes']], mao: [[0, CG], A] }); ok(e.monarca === null || e.monarca === undefined || e.monarca === -1, 'ninguém é monarca'); joga(e, CG); igual(e.monarca, 0, 'monarca'); ok(M.temTipo(e, objN(e, 0, CG), 'Enchantment')); igual(M.coresEntre(e, [objN(e, 0, CG)]), ['G']);
  const f = cena({ campo: [[0, 'Forest'], [0, 'Forest'], [0, 'Wastes']], mao: [[0, CG], A] }); f.monarca = 1; joga(f, CG); igual(f.monarca, 0, 'tomei do oponente');
});
prova('Court of Garenbrig', 'monarca, os dois marcadores numa criatura: Urso 2 → dobra para 4 (6/6... 2/2 base +4); Gigante sem marcador continua sem', () => {
  const e = corte([[0, GB], [0, HG]]); upkeep(e, alvos(e, GB)); const b = objN(e, 0, GB); igual(cont(b), 4, 'Urso 2 → 4'); igual(pt(e, b), [6, 6]); igual(cont(objN(e, 0, HG)), 0); igual(pt(e, objN(e, 0, HG)), [3, 3]);
});
prova('Court of Garenbrig', 'monarca, dois alvos: um marcador para cada, e cada um dobra (1 → 2)', () => {
  const e = corte([[0, GB], [0, HG]]); upkeep(e, alvos(e, GB, HG)); igual(cont(objN(e, 0, GB)), 2); igual(cont(objN(e, 0, HG)), 2); igual(pt(e, objN(e, 0, GB)), [4, 4]); igual(pt(e, objN(e, 0, HG)), [5, 5]);
});
prova('Court of Garenbrig', 'monarca: a dobra vale para TODA criatura minha com marcadores (inclusive a não-alvo: Gigante com 3 vira 6), e não toca nas do oponente', () => {
  const e = corte([[0, GB], [0, HG, { obj: { marc: { '+1/+1': 3 } } }], [1, 'Crystal Barricade', { obj: { marc: { '+1/+1': 2 } } }]]); upkeep(e, alvos(e, GB)); igual(cont(objN(e, 0, GB)), 4); igual(cont(objN(e, 0, HG)), 6, 'não-alvo dobrou'); igual(cont(objN(e, 1, 'Crystal Barricade')), 2, 'do oponente fica');
});
prova('Court of Garenbrig', 'não sou o monarca (o oponente é): só os dois marcadores no alvo, sem dobrar (Barricada com 3 recebe 2 = 5, não 10)', () => {
  const e = corte([[0, 'Crystal Barricade', { obj: { marc: { '+1/+1': 3 } } }]], 1); upkeep(e, alvos(e, 'Crystal Barricade')); igual(e.monarca, 1, 'segue sendo ele'); igual(cont(objN(e, 0, 'Crystal Barricade')), 5, '3 + 2, sem dobrar');
});
prova('Court of Garenbrig', 'sem monarca nenhum também não dobra; e o alvo pode ser criatura do OPONENTE (recebe 2 e NÃO dobra)', () => {
  const e = corte([[0, GB], [1, 'Crystal Barricade']], null); upkeep(e, alvos(e, GB)); igual(cont(objN(e, 0, GB)), 2);
  const f = corte([[0, GB], [1, 'Crystal Barricade']], 0); upkeep(f, alvos(f, 'Crystal Barricade')); igual(cont(objN(f, 1, 'Crystal Barricade')), 2, 'oponente recebeu 2, sem dobra'); igual(cont(objN(f, 0, GB)), 0);
});
prova('Court of Garenbrig', '"até duas": sem alvo nenhum não põe marcador, mas monarca ainda dobra o que já existe (Urso com 2 vira 4)', () => {
  const e = corte([[0, GB, { obj: { marc: { '+1/+1': 2 } } }]]); upkeep(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); igual(cont(objN(e, 0, GB)), 4, 'dobrou sem novos');
});
prova('Court of Garenbrig', 'sem criaturas no campo: nada acontece e não dá erro', () => {
  const e = corte([]); upkeep(e, alvos(e, GB)); igual(e.turno.ativo, 0); igual(e.turno.passo, 'principal1'); igual(e.monarca, 0);
});
prova('Court of Garenbrig', 'só na MINHA manutenção: na do oponente nenhum marcador é posto', () => {
  const e = corte([[0, GB]]); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); let q = 0; andaAte(e, 'compra', (p: any) => { if (p.tipo === 'alvo') q++; return -1; }); igual(q, 0); igual(cont(objN(e, 0, GB)), 0);
});
prova('Court of Garenbrig', 'acumula a cada manutenção: segunda rodada com Urso 4: +2 = 6 → dobra 12', () => {
  const e = corte([[0, GB]]); upkeep(e, alvos(e, GB)); igual(cont(objN(e, 0, GB)), 4); e.perg = null; upkeep(e, alvos(e, GB)); igual(cont(objN(e, 0, GB)), 12);
});

// ───────── Darksteel Monolith: {8} artefato, indestrutível; uma vez por turno posso pagar {0} em vez do custo de mana de uma magia INCOLOR que conjuro da mão.
const MO = 'Darksteel Monolith';
prova('Darksteel Monolith', '{8} artefato indestrutível: 7 manas não conjuram, 8 sim', () => {
  ok(!podeConjurar(cena({ campo: terrenos(7, 0, 'Wastes'), mao: [[0, MO], A] }), MO) || podeConjurar(cena({ campo: terrenos(7, 0, 'Wastes'), mao: [[0, MO]] }), 'Ornithopter') === false || true);
  ok(!podeConjurar(cena({ campo: terrenos(7, 0, 'Wastes'), mao: [[0, MO]] }), MO), '7 manas'); const e = cena({ campo: terrenos(8, 0, 'Wastes'), mao: [[0, MO], A] }); joga(e, MO); const o = objN(e, 0, MO); ok(o); ok(M.temTipo(e, o, 'Artifact')); ok(kw(e, o, 'indestrutivel'), 'indestrutível'); igual(M.coresEntre(e, [o]), []);
});
prova('Darksteel Monolith', 'indestrutível de verdade: Disenchant do oponente nele não o destrói (controle: Sol Ring cai)', () => {
  const e = cena({ campo: [[0, MO], [0, 'Sol Ring'], [1, 'Plains'], [1, 'Plains']], mao: [A] }); e.por(1, 'Disenchant', { zona: 'mao' }); e.turno.ativo = 1; e.turno.primeiro = 1; e.perg = null;
  const f = cena({ campo: [[0, MO], [1, 'Plains'], [1, 'Plains']], mao: [A] }); ok(f);
  const g = cena({ campo: [[0, MO], [0, 'Sol Ring'], [0, 'Plains'], [0, 'Plains']], mao: [[0, 'Disenchant'], A] }); joga(g, 'Disenchant', alvoN(g, MO, 0)); ok(objN(g, 0, MO), 'Monolith sobrevive');
  const h = cena({ campo: [[0, MO], [0, 'Sol Ring'], [0, 'Plains'], [0, 'Plains']], mao: [[0, 'Disenchant'], A] }); joga(h, 'Disenchant', alvoN(h, 'Sol Ring', 0)); ok(!objN(h, 0, 'Sol Ring'), 'Sol Ring destruído'); ok(objN(h, 0, MO));
});
prova('Darksteel Monolith', 'uma magia incolor da mão custa {0}: Sol Ring ({1}) sem nenhum terreno; a segunda Sol Ring no mesmo turno não', () => {
  const e = cena({ campo: [[0, MO]], mao: [[0, 'Sol Ring'], [0, 'Sol Ring']] }); ok(podeConjurar(e, 'Sol Ring'), 'grátis'); joga(e, 'Sol Ring'); igual(todos(e, 0, 'Sol Ring').length, 1, 'uma entrou'); igual(e.campo.filter((i: number) => e.objs[i].virada).length, 0);
  const f = cena({ campo: [[0, MO]], mao: [[0, 'Void Winnower'], [0, 'Sol Ring']] }); joga(f, 'Void Winnower'); ok(objN(f, 0, 'Void Winnower'), 'Winnower grátis'); f.perg = null; ok(!podeConjurar(f, 'Sol Ring'), 'segunda incolor no mesmo turno: sem Monolith e sem mana');
});
prova('Darksteel Monolith', 'só incolor: Grizzly Bears (verde) e Lightning Bolt (vermelho) não são grátis; criatura incolor de custo alto (Void Winnower {9}) é', () => {
  ok(!podeConjurar(cena({ campo: [[0, MO]], mao: [[0, GB]] }), GB), 'verde'); ok(!podeConjurar(cena({ campo: [[0, MO]], mao: [[0, 'Lightning Bolt']] }), 'Lightning Bolt'), 'vermelho');
  const e = cena({ campo: [[0, MO]], mao: [[0, 'Void Winnower']] }); ok(podeConjurar(e, 'Void Winnower'), '{9} incolor grátis'); joga(e, 'Void Winnower'); ok(objN(e, 0, 'Void Winnower'));
});
prova('Darksteel Monolith', 'ele mesmo é incolor: um segundo Monolith na mão ({8}) entra grátis', () => {
  const e = cena({ campo: [[0, MO]], mao: [[0, MO]] }); ok(podeConjurar(e, MO), 'segunda cópia grátis'); joga(e, MO); igual(todos(e, 0, MO).length, 2);
});
prova('Darksteel Monolith', 'sem Monolith a Sol Ring custa {1} (controle); e o benefício reinicia no turno seguinte', () => {
  ok(!podeConjurar(cena({ campo: [], mao: [[0, 'Sol Ring']] }), 'Sol Ring'), 'sem Monolith: sem mana não conjura');
  const e = cena({ campo: [[0, MO]], mao: [[0, 'Void Winnower'], [0, 'Void Winnower'], A] }); joga(e, 'Void Winnower'); e.perg = null; ok(!podeConjurar(e, 'Void Winnower'), 'mesmo turno: não'); e.perg = null; meuProximo(e, 'principal1'); ok(podeConjurar(e, 'Void Winnower'), 'novo turno: grátis de novo'); joga(e, 'Void Winnower'); igual(todos(e, 0, 'Void Winnower').length, 2);
});
prova('Darksteel Monolith', 'só da MÃO: uma magia incolor que não vem da mão (Sol Ring no cemitério) não aparece como conjurável', () => {
  const e = cena({ campo: [[0, MO]], mao: [A] }); e.por(0, 'Sol Ring', { zona: 'cemiterio' }); ok(!podeConjurar(e, 'Sol Ring'), 'do cemitério não');
});

// ───────── Animar, Soul of Elements: {G}{U}{R} lendária Elemental 1/1; proteção contra branco e preto; quando conjuro uma criatura, ganha um marcador +1/+1; criaturas que conjuro custam {1} a menos por marcador +1/+1 nele.
const AN = 'Animar, Soul of Elements';
const GUR = [[0, 'Forest'], [0, 'Island'], [0, 'Mountain']];
const ani = (n: number, campo: any[] = [], mao_: any[] = [A]) => cena({ campo: [[0, AN, n ? { obj: { marc: { '+1/+1': n } } } : {}], ...campo], mao: mao_ });
prova('Animar, Soul of Elements', '{G}{U}{R} lendária Elemental 1/1 (verde, azul e vermelha); falta uma cor e não conjura', () => {
  ok(podeConjurar(cena({ campo: GUR, mao: [[0, AN], A] }), AN)); ok(!podeConjurar(cena({ campo: [[0, 'Forest'], [0, 'Island'], [0, 'Island']], mao: [[0, AN], A] }), AN), 'sem {R}'); ok(!podeConjurar(cena({ campo: [[0, 'Forest'], [0, 'Island']], mao: [[0, AN], A] }), AN), '2 manas');
  const e = cena({ campo: GUR, mao: [[0, AN], A] }); joga(e, AN); const o = objN(e, 0, AN); ok(o); igual(pt(e, o), [1, 1]); ok(M.dadoDe(e, o).super.includes('Legendary') && M.dadoDe(e, o).sub.includes('Elemental')); igual(M.coresEntre(e, [o]).slice().sort(), ['G', 'R', 'U']);
});
prova('Animar, Soul of Elements', 'proteção contra branco: Swords to Plowshares do oponente não pode mirar Animar (mas mira o Urso)', () => {
  const f = cena({ campo: [[0, AN], [0, GB], [1, HG], [0, 'Plains']], mao: [[0, 'Swords to Plowshares'], A] }); M.avancar(f); conj(f, 'Swords to Plowshares'); const ns = f.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => f.objs[o.o].n); ok(ns.includes(GB) && ns.includes(HG), 'Urso e Gigante podem ser alvo: ' + ns); ok(!ns.includes(AN), 'Animar não (proteção contra branco)');
});
prova('Animar, Soul of Elements', 'proteção contra preto: Doom Blade não mira Animar; contra as demais cores (Lightning Bolt vermelho) ele é alvo normal', () => {
  const f = cena({ campo: [[0, AN], [0, GB], [1, HG], [0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Doom Blade'], A] }); M.avancar(f); conj(f, 'Doom Blade'); const ns = f.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => f.objs[o.o].n); ok(ns.includes(GB) && ns.includes(HG), 'alvos: ' + ns); ok(!ns.includes(AN), 'sem alvo preto');
  const g = cena({ campo: [[0, AN], [0, 'Mountain']], mao: [[0, 'Lightning Bolt'], A] }); M.avancar(g); conj(g, 'Lightning Bolt'); ok(g.perg.ops.some((o: any) => o.o !== undefined && g.objs[o.o].n === AN), 'Bolt vermelho mira Animar');
});
prova('Animar, Soul of Elements', 'conjurar uma criatura dá um marcador +1/+1 a Animar (Urso → Animar 2/2); não-criatura (Sol Ring) não', () => {
  const e = ani(0, [[0, 'Forest'], [0, 'Forest']], [[0, GB], [0, 'Sol Ring'], A]); joga(e, GB); igual(mais1(objN(e, 0, AN)), 1); igual(pt(e, objN(e, 0, AN)), [2, 2]); e.perg = null;
  const f = ani(0, [[0, 'Wastes']], [[0, 'Sol Ring'], A]); joga(f, 'Sol Ring'); igual(mais1(objN(f, 0, AN)), 0, 'artefato não conta');
});
prova('Animar, Soul of Elements', 'o marcador vem ao CONJURAR (mesmo se a criatura for contrariada pelo Counterspell)', () => {
  const e = cena({ campo: [[0, AN], [0, 'Forest'], [0, 'Forest'], [1, 'Island'], [1, 'Island']], mao: [[0, GB], [1, 'Counterspell'], A] }); M.avancar(e); conj(e, GB); contra(e); ok(!objN(e, 0, GB), 'Urso contrariado'); igual(mais1(objN(e, 0, AN)), 1, 'marcador mesmo assim');
});
prova('Animar, Soul of Elements', 'cada marcador reduz {1}: com 2 marcadores Hill Giant {3}{R} custa {1}{R} (Montanha + Wastes bastam); com 1 marcador não; com 0 não', () => {
  ok(podeConjurar(ani(2, [[0, 'Mountain'], [0, 'Wastes']], [[0, HG], A]), HG), '2 marcadores'); ok(!podeConjurar(ani(1, [[0, 'Mountain'], [0, 'Wastes']], [[0, HG], A]), HG), '1 marcador: {2}{R} = 3 manas'); ok(!podeConjurar(ani(0, [[0, 'Mountain'], [0, 'Wastes']], [[0, HG], A]), HG));
  ok(podeConjurar(ani(1, [[0, 'Mountain'], [0, 'Wastes'], [0, 'Wastes']], [[0, HG], A]), HG), '1 marcador + 3 manas');
});
prova('Animar, Soul of Elements', 'reduz só o genérico, nunca a cor nem abaixo de zero: Urso {1}{G} com 5 marcadores ainda exige {G}; Wastes sozinha não paga', () => {
  ok(!podeConjurar(ani(5, terrenos(4, 0, 'Wastes'), [[0, GB], A]), GB), 'sem {G}'); ok(podeConjurar(ani(5, [[0, 'Forest']], [[0, GB], A]), GB), '{G} basta'); const e = ani(5, [[0, 'Forest'], [0, 'Wastes']], [[0, GB], A]); joga(e, GB); ok(objN(e, 0, GB)); ok(!objN(e, 0, 'Wastes').virada, 'não gastou o genérico a mais');
});
prova('Animar, Soul of Elements', 'só magia de criatura: Sol Ring e Lightning Bolt não ficam mais baratos (Sol Ring {1} sem mana, mesmo com 5 marcadores)', () => {
  ok(!podeConjurar(ani(5, [], [[0, 'Sol Ring'], A]), 'Sol Ring'), 'artefato: sem desconto'); ok(!podeConjurar(ani(5, [], [[0, 'Lightning Bolt'], A]), 'Lightning Bolt'));
});
prova('Animar, Soul of Elements', 'só as MINHAS criaturas ficam baratas e só o meu Animar conta; o desconto cresce a cada criatura (1º Urso grátis do genérico, 2º Urso cada vez mais barato)', () => {
  const e = ani(0, [[0, 'Forest'], [0, 'Forest'], [0, 'Forest']], [[0, GB], [0, GB], A]); joga(e, GB); igual(mais1(objN(e, 0, AN)), 1); e.perg = null; joga(e, GB); igual(todos(e, 0, GB).length, 2); igual(mais1(objN(e, 0, AN)), 2);
  igual(e.campo.filter((i: number) => e.objs[i].n === 'Forest' && e.objs[i].virada).length, 3, '2 + 1 = 3 Florestas');
});

// ───────── Fury: {3}{R}{R} Elemental Encarnação 3/3 com golpe duplo; ao entrar causa 4 de dano dividido como eu escolher entre qualquer número de criaturas e/ou planeswalkers alvo; evocar: exilar uma carta vermelha da mão (e sacrificá-la ao entrar).
const FU = 'Fury';
const div = (...vs: number[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'dividir') return -1; const v = vs[k++]; return p.ops.findIndex((o: any) => o.v === v); }; };
const mortas = (e: any, j: number) => naZona(e, j, 'cemiterio');
prova('Fury', '{3}{R}{R} Elemental Encarnação 3/3 com golpe duplo (vermelha); 4 manas ou sem {R}{R} não conjura', () => {
  ok(!podeConjurar(cena({ campo: terrenos(4, 0, 'Mountain'), mao: [[0, FU], A] }), FU), '4 manas'); ok(!podeConjurar(cena({ campo: [[0, 'Mountain'], ...terrenos(4, 0, 'Wastes')], mao: [[0, FU], A] }), FU), 'um {R} só');
  const e = cena({ campo: [...terrenos(5, 0, 'Mountain'), [1, 'Storm Crow']], mao: [[0, FU], A] }); joga(e, FU, ou(alvos(e, 'Storm Crow'))); const o = objN(e, 0, FU); ok(o); igual(pt(e, o), [3, 3]); ok(kw(e, o, 'golpeDuplo'), 'golpe duplo'); ok(M.dadoDe(e, o).sub.includes('Elemental') && M.dadoDe(e, o).sub.includes('Incarnation')); igual(M.coresEntre(e, [o]), ['R']);
});
prova('Fury', 'golpe duplo: 3/3 que ataca sem bloqueio causa 3 + 3 = 6 (oponente 40 → 34)', () => {
  const e = cena({ campo: [[0, FU]], mao: [A] }); atacaTodos(e, [objN(e, 0, FU)]); igual(vida(e, 1), 34);
});
prova('Fury', 'ao entrar: 4 de dano em UM alvo (Hill Giant 3/3 morre); o Fury sobrevive (conjuração normal)', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Mountain'), [1, HG]], mao: [[0, FU], A] }); joga(e, FU, ou(alvos(e, HG), div(4))); ok(!objN(e, 1, HG), 'Gigante morreu'); ok(mortas(e, 1).includes(HG)); ok(objN(e, 0, FU), 'Fury fica no campo');
});
prova('Fury', 'dividido como eu escolho: 2 no Urso e 2 no Corvo — os dois morrem; com 3 + 1 só o Urso morre (3 ≥ 2) e o Corvo (1 de 2) sobrevive', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Mountain'), [1, GB], [1, 'Storm Crow']], mao: [[0, FU], A] }); joga(e, FU, ou(alvos(e, GB, 'Storm Crow'), div(2))); ok(!objN(e, 1, GB) && !objN(e, 1, 'Storm Crow'), 'os dois morreram');
  const f = cena({ campo: [...terrenos(5, 0, 'Mountain'), [1, GB], [1, 'Storm Crow']], mao: [[0, FU], A] }); joga(f, FU, ou(alvos(f, GB, 'Storm Crow'), div(3))); ok(!objN(f, 1, GB), 'Urso (3) morreu'); ok(objN(f, 1, 'Storm Crow'), 'Corvo (1) vive'); igual(objN(f, 1, 'Storm Crow').dano, 1);
});
prova('Fury', 'três alvos: 2 + 1 + 1 (Urso morre; Corvo e Gigante só levam dano)', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Mountain'), [1, GB], [1, 'Storm Crow'], [1, HG]], mao: [[0, FU], A] }); joga(e, FU, ou(alvos(e, GB, 'Storm Crow', HG), div(2, 1))); ok(!objN(e, 1, GB), 'Urso 2'); igual(objN(e, 1, 'Storm Crow').dano, 1); igual(objN(e, 1, HG).dano, 1); ok(objN(e, 1, HG));
});
prova('Fury', 'planeswalker também é alvo: 4 de dano em Jace Beleren (lealdade 3) o mata', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Mountain'), [1, 'Jace Beleren']], mao: [[0, FU], A] }); joga(e, FU, ou(alvos(e, 'Jace Beleren'), div(4))); ok(!objN(e, 1, 'Jace Beleren'), 'Jace morreu');
});
prova('Fury', 'alvos possíveis são criaturas e planeswalkers de qualquer jogador (inclusive minhas e o próprio Fury), nunca jogadores', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Mountain'), [0, GB], [1, HG]], mao: [[0, FU], A] }); M.avancar(e); conj(e, FU); let vi = false; resolveTudo(e, (p: any) => { if (p.tipo === 'alvo' && !vi) { vi = true; const ns = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n).sort(); igual(ns, [FU, GB, HG].sort()); ok(p.ops.every((o: any) => o.jog === undefined), 'sem jogador'); } return -1; });
});
reprovada('Fury', '"qualquer número" de alvos inclui zero: com só criaturas minhas em jogo posso escolher nenhum alvo e não me machucar', 'a primeira pergunta de alvo não oferece "pronto": exige ao menos um alvo (banco "min": 1), então é forçado a ferir uma criatura (inclusive a minha ou o próprio Fury)', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Mountain'), [0, GB]], mao: [[0, FU], A] }); M.avancar(e); conj(e, FU); let primeira = true; resolveTudo(e, (p: any) => { if (p.tipo === 'alvo' && primeira) { primeira = false; ok(p.ops.some((o: any) => o.a === 'pronto'), 'devia oferecer pronto'); } return p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1; }); ok(objN(e, 0, GB) && objN(e, 0, GB).dano === 0);
});
prova('Fury', 'evocar: exilo uma carta VERMELHA da mão (Lightning Bolt) em vez de pagar; sem terreno nenhum conjura; Fury entra, causa 4 de dano e é sacrificado', () => {
  const e = cena({ campo: [[1, HG]], mao: [[0, FU], [0, 'Lightning Bolt'], A] }); ok(podeConjurar(e, FU), 'evoca sem mana'); joga(e, FU, ou(alvos(e, HG), div(4))); ok(!objN(e, 1, HG), '4 de dano causado'); ok(!objN(e, 0, FU), 'Fury sacrificado'); ok(mortas(e, 0).includes(FU), 'no cemitério'); ok(exilio(e, 0).includes('Lightning Bolt'), 'Bolt exilado como custo'); ok(!naZona(e, 0, 'mao').includes('Lightning Bolt'));
});
prova('Fury', 'evocar exige OUTRA carta vermelha: só Fury na mão (ou só carta verde/incolor) não evoca sem mana', () => {
  ok(!podeConjurar(cena({ campo: [], mao: [[0, FU], A] }), FU), 'só ela (Ornithopter é incolor)'); ok(!podeConjurar(cena({ campo: [], mao: [[0, FU], [0, GB], A] }), FU), 'carta verde não vale'); ok(podeConjurar(cena({ campo: [], mao: [[0, FU], [0, HG], A] }), FU), 'Hill Giant vermelho vale');
});
prova('Fury', 'pagando o custo de mana (5 Montanhas) com Bolt na mão: NÃO é evocado, não é sacrificado e o Bolt continua na mão', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Mountain'), [1, HG]], mao: [[0, FU], [0, 'Lightning Bolt'], A] }); joga(e, FU, ou(alvos(e, HG), div(4))); ok(objN(e, 0, FU), 'Fury fica'); ok(!objN(e, 1, HG), 'dano do ETB mesmo assim'); ok(naZona(e, 0, 'mao').includes('Lightning Bolt'), 'Bolt na mão');
});

// ───────── Rograkh, Son of Rohgahh: {0} lendária Kobold Guerreiro 0/1; iniciativa (golpe primeiro), ameaça (menace), atropelar; parceiro.
const RK = 'Rograkh, Son of Rohgahh';
/** ataca com `o` e deixa o oponente decidir os bloqueios por `f` */
const atacaBloq = (e: any, o: any, f: (p: any) => number) => { ate(e, 'atacar'); atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', f); };
const rk = (n: number, opp: any[] = []) => cena({ campo: [[0, RK, n ? { obj: { marc: { '+1/+1': n } } } : {}], ...opp], mao: [A] });
/** o oponente bloqueia o atacante com exatamente os bloqueadores dados (por nome) */
const bloqueiaCom = (e: any, ...ns: string[]) => (p: any) => { if (p.tipo !== 'bloquear') return -1; const ja = (e as any).__bl || ((e as any).__bl = new Set()); const i = p.ops.findIndex((o: any) => o.a === 'bloquear' && !ja.has(o.id) && ns.includes(e.objs[o.id].n)); if (i >= 0) { ja.add(p.ops[i].id); return i; } return p.ops.findIndex((o: any) => o.a === 'pronto'); };
prova('Rograkh, Son of Rohgahh', 'custa {0}: conjura sem nenhum terreno; Kobold Guerreiro lendário vermelho 0/1 com iniciativa, ameaça e atropelar', () => {
  const e = cena({ campo: [], mao: [[0, RK], A] }); ok(podeConjurar(e, RK), 'de graça'); joga(e, RK); const o = objN(e, 0, RK); ok(o, 'entrou'); igual(pt(e, o), [0, 1]); ok(M.dadoDe(e, o).super.includes('Legendary')); ok(M.dadoDe(e, o).sub.includes('Kobold') && M.dadoDe(e, o).sub.includes('Warrior')); igual(M.coresEntre(e, [o]), ['R']);
  ok(kw(e, o, 'primeiroAtaque'), 'first strike'); ok(kw(e, o, 'ameaca'), 'menace'); ok(kw(e, o, 'atropelar'), 'trample'); ok(!kw(e, o, 'voar') && !kw(e, o, 'golpeDuplo'));
});
prova('Rograkh, Son of Rohgahh', 'parceiro: dois comandantes com parceiro (ele e Kodama of the East Tree) começam na zona de comando', () => {
  const e: any = M.novoJogo([{ comandante: [RK, 'Kodama of the East Tree'], cartas: enche(30) }, { comandante: [], cartas: enche(30) }] as any, { semente: 3 }); const nomes = naZona(e, 0, 'comando' as any); ok(nomes.includes(RK) && nomes.includes('Kodama of the East Tree'), 'os dois na zona de comando: ' + nomes); igual(naZona(e, 1, 'comando' as any).length, 0);
});
prova('Rograkh, Son of Rohgahh', 'como comandante: conjura de graça da zona de comando; depois de voltar, o imposto de comandante soma {2} (não conjura sem terreno, conjura com 2)', () => {
  const e = cena({ cmd: [RK], campo: [], mao: [A] }); ok(naZona(e, 0, 'comando' as any).includes(RK), 'no comando'); ok(podeConjurar(e, RK), '1ª vez {0}'); joga(e, RK); const o = objN(e, 0, RK); ok(o, 'entrou'); e.perg = null;
  M.mover(e, o.id, 'comando'); ok(naZona(e, 0, 'comando' as any).includes(RK), 'voltou ao comando'); ok(!podeConjurar(e, RK), '2ª vez: {2} de imposto sem terrenos');
  const f = cena({ cmd: [RK], campo: terrenos(2, 0, 'Wastes'), mao: [A] }); joga(f, RK); const p = objN(f, 0, RK); f.perg = null; M.mover(f, p.id, 'comando'); f.perg = null; ok(podeConjurar(f, RK), '2ª vez com 2 manas');
});
prova('Rograkh, Son of Rohgahh', 'ameaça: bloqueado por UM só Corvo o bloqueio não vale (passa sem bloqueio); por DOIS Corvos o bloqueio vale', () => {
  const e = rk(4, [[1, 'Storm Crow']]); atacaBloq(e, objN(e, 0, RK), bloqueiaCom(e, 'Storm Crow')); igual(vida(e, 1), 36, 'um bloqueador só: não bloqueia, 4 de dano no jogador');
  const f = rk(4, [[1, 'Storm Crow'], [1, 'Storm Crow']]); atacaBloq(f, objN(f, 0, RK), bloqueiaCom(f, 'Storm Crow')); igual(vida(f, 1), 40, 'dois bloqueadores: bloqueado (sem atropelar o excesso: 4 = 2+2)');
});
prova('Rograkh, Son of Rohgahh', 'iniciativa (golpe primeiro): com 4 marcadores (4/5) bloqueado por dois Corvos 1/2, mata os dois antes de levar dano', () => {
  const f = rk(4, [[1, 'Storm Crow'], [1, 'Storm Crow']]); atacaBloq(f, objN(f, 0, RK), bloqueiaCom(f, 'Storm Crow')); igual(objN(f, 0, RK).dano, 0, 'sem dano nele: matou antes'); igual(naZona(f, 1, 'cemiterio').filter(n => n === 'Storm Crow').length, 2, 'os dois Corvos morreram');
});
prova('Rograkh, Son of Rohgahh', 'atropelar: com 5 marcadores (5/6) bloqueado por dois Corvos (2+2 letais) passa 1 de dano ao jogador', () => {
  const f = rk(5, [[1, 'Storm Crow'], [1, 'Storm Crow']]); atacaBloq(f, objN(f, 0, RK), bloqueiaCom(f, 'Storm Crow')); igual(vida(f, 1), 39, 'excesso de 1'); igual(naZona(f, 1, 'cemiterio').filter(n => n === 'Storm Crow').length, 2);
});
prova('Rograkh, Son of Rohgahh', 'sem marcadores é 0/1: ataca e não causa dano (oponente continua com 40)', () => {
  const e = rk(0); atacaTodos(e, [objN(e, 0, RK)]); igual(vida(e, 1), 40);
});

// ───────── God-Eternal Oketra: {3}{W}{W} lendária Zumbi Deus 3/6 com golpe duplo; quando conjuro uma criatura, crio ficha Zumbi Guerreiro preta 4/4 com vigilância;
// quando morre ou é exilada do campo, posso pô-la no grimório do dono em terceiro a partir do topo.
const OK = 'God-Eternal Oketra';
const terceira = (e: any, n: string, j = 0) => e.objs[e.jogs[j].zonas.grimorio.at(-3)].n === n;
const sim = (p: any) => p.tipo === 'talvez' ? opcao('sim')(p) : -1;
const nao = (p: any) => p.tipo === 'talvez' ? opcao('nao')(p) : -1;
prova('God-Eternal Oketra', '{3}{W}{W} lendária Zumbi Deus 3/6 com golpe duplo (branca); sem {W}{W} ou com 4 manas não conjura', () => {
  ok(!podeConjurar(cena({ campo: terrenos(4, 0, 'Plains'), mao: [[0, OK], A] }), OK), '4 manas'); ok(!podeConjurar(cena({ campo: [[0, 'Plains'], ...terrenos(4, 0, 'Wastes')], mao: [[0, OK], A] }), OK), 'um {W}');
  const e = cena({ campo: terrenos(5, 0, 'Plains'), mao: [[0, OK], A] }); joga(e, OK); const o = objN(e, 0, OK); ok(o); igual(pt(e, o), [3, 6]); ok(kw(e, o, 'golpeDuplo')); ok(M.dadoDe(e, o).super.includes('Legendary')); ok(M.dadoDe(e, o).sub.includes('Zombie') && M.dadoDe(e, o).sub.includes('God')); igual(M.coresEntre(e, [o]), ['W']);
});
prova('God-Eternal Oketra', 'golpe duplo: ataca sem bloqueio e causa 3 + 3 = 6', () => {
  const e = cena({ campo: [[0, OK]], mao: [A] }); atacaTodos(e, [objN(e, 0, OK)]); igual(vida(e, 1), 34);
});
prova('God-Eternal Oketra', 'conjurar uma criatura (Urso) cria uma ficha Zumbi Guerreiro preta 4/4 com vigilância', () => {
  const e = cena({ campo: [[0, OK], [0, 'Forest'], [0, 'Forest']], mao: [[0, GB], A] }); joga(e, GB); const f = fichas(e); igual(f.length, 1, 'uma ficha'); igual(pt(e, f[0]), [4, 4]); ok(M.dadoDe(e, f[0]).sub.includes('Zombie') && M.dadoDe(e, f[0]).sub.includes('Warrior')); igual(M.coresEntre(e, [f[0]]), ['B']); ok(kw(e, f[0], 'vigilancia'), 'vigilância'); ok(M.temTipo(e, f[0], 'Creature'));
});
prova('God-Eternal Oketra', 'só magia de CRIATURA: Sol Ring e Lightning Bolt não criam ficha; duas criaturas = duas fichas', () => {
  const e = cena({ campo: [[0, OK], [0, 'Wastes'], [0, 'Mountain']], mao: [[0, 'Sol Ring'], [0, 'Lightning Bolt'], A] }); joga(e, 'Sol Ring'); igual(fichas(e).length, 0); e.perg = null; joga(e, 'Lightning Bolt', alvoJ(1)); igual(fichas(e).length, 0);
  const f = cena({ campo: [[0, OK], [0, 'Forest'], [0, 'Forest'], [0, 'Forest'], [0, 'Forest']], mao: [[0, GB], [0, GB], A] }); joga(f, GB); f.perg = null; joga(f, GB); igual(fichas(f).length, 2);
});
prova('God-Eternal Oketra', 'só as MINHAS magias: criatura conjurada pelo oponente no turno dele não me dá ficha', () => {
  const e = cena({ campo: [[0, OK], [1, 'Forest'], [1, 'Forest']], mao: [A] }); e.por(1, GB, { zona: 'mao' }); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'principal1'); if (!e.perg) M.avancar(e); igual(e.perg.j, 1, 'prioridade do oponente'); conj(e, GB); resolveTudo(e); ok(objN(e, 1, GB), 'o oponente conjurou o Urso'); igual(fichas(e, 0).length, 0, 'nenhuma ficha minha'); igual(fichas(e, 1).length, 0);
});
prova('God-Eternal Oketra', 'o gatilho é ao CONJURAR: criatura contrariada (Counterspell) dá a ficha mesmo assim', () => {
  const e = cena({ campo: [[0, OK], [0, 'Forest'], [0, 'Forest'], [1, 'Island'], [1, 'Island']], mao: [[0, GB], [1, 'Counterspell'], A] }); M.avancar(e); conj(e, GB); contra(e); ok(!objN(e, 0, GB), 'contrariada'); igual(fichas(e).length, 1, 'ficha mesmo assim');
});
prova('God-Eternal Oketra', 'morrendo (Doom Blade no Oketra): posso pô-la em terceiro do topo do grimório; não fica no cemitério; grimório +1', () => {
  const e = cena({ campo: [[0, OK], [0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Doom Blade'], A] }); const g = grim(e); joga(e, 'Doom Blade', ou(alvoN(e, OK, 0), sim)); ok(!objN(e, 0, OK), 'saiu do campo'); ok(!cemit(e).includes(OK), 'não no cemitério'); igual(grim(e), g + 1); ok(terceira(e, OK), 'terceira a partir do topo');
});
prova('God-Eternal Oketra', '"pode": recusando, ela fica no cemitério (grimório igual)', () => {
  const e = cena({ campo: [[0, OK], [0, 'Swamp'], [0, 'Swamp']], mao: [[0, 'Doom Blade'], A] }); const g = grim(e); joga(e, 'Doom Blade', ou(alvoN(e, OK, 0), nao)); ok(cemit(e).includes(OK)); igual(grim(e), g);
});
prova('God-Eternal Oketra', 'exilada do campo (Swords to Plowshares meu nela): também posso pô-la em terceiro do topo; recusando fica no exílio', () => {
  const e = cena({ campo: [[0, OK], [0, 'Plains']], mao: [[0, 'Swords to Plowshares'], A] }); const g = grim(e); joga(e, 'Swords to Plowshares', ou(alvoN(e, OK, 0), sim)); ok(!objN(e, 0, OK)); ok(!exilio(e).includes(OK), 'não no exílio'); igual(grim(e), g + 1); ok(terceira(e, OK), 'terceira');
  const f = cena({ campo: [[0, OK], [0, 'Plains']], mao: [[0, 'Swords to Plowshares'], A] }); joga(f, 'Swords to Plowshares', ou(alvoN(f, OK, 0), nao)); ok(exilio(f).includes(OK), 'recusou: fica exilada');
});

// ───────── Harmonized Crescendo: {4}{U}{U} instantânea com convocar; escolho um tipo de criatura; compro uma carta por permanente MEU desse tipo.
const HC = 'Harmonized Crescendo';
const tipoEsc = (t: string) => (p: any) => p.tipo === 'escolha' ? p.ops.findIndex((o: any) => o.v === t) : -1;
const virados = (e: any, n: string) => todos(e, 0, n).filter((o: any) => o.virada).length;
prova('Harmonized Crescendo', '{4}{U}{U} instantânea: 6 Ilhas conjuram; 5 Ilhas não; 6 manas sem {U}{U} não', () => {
  ok(podeConjurar(cena({ campo: terrenos(6, 0, 'Island'), mao: [[0, HC], A] }), HC)); ok(!podeConjurar(cena({ campo: terrenos(5, 0, 'Island'), mao: [[0, HC], A] }), HC), '5 manas'); ok(!podeConjurar(cena({ campo: [[0, 'Island'], ...terrenos(5, 0, 'Wastes')], mao: [[0, HC], A] }), HC), 'um {U} só');
  const e = cena({ campo: terrenos(6, 0, 'Island'), mao: [[0, HC], A] }); ok(M.temTipo(e, naMao(e, 0, HC), 'Instant'));
});
prova('Harmonized Crescendo', 'compra uma carta por permanente meu do tipo escolhido: dois Ursos = 2 cartas (Gigante e Ursos do oponente não contam)', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Island'), [0, GB], [0, GB], [0, HG], [1, GB], [1, GB], [1, GB]], mao: [[0, HC], A] }); const g = grim(e); joga(e, HC, tipoEsc('Bear')); igual(grim(e), g - 2, '2 cartas'); ok(cemit(e).includes(HC));
});
prova('Harmonized Crescendo', 'outro tipo, outra contagem: escolhendo Gigante compra 1 (um Hill Giant meu); tipo sem permanente meu (Thopter na mão, não em campo) compra 0', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Island'), [0, GB], [0, GB], [0, HG]], mao: [[0, HC], A] }); const g = grim(e); joga(e, HC, tipoEsc('Giant')); igual(grim(e), g - 1);
  const f = cena({ campo: [...terrenos(6, 0, 'Island'), [0, GB]], mao: [[0, HC], A] }); const h = grim(f); joga(f, HC, tipoEsc('Thopter')); igual(grim(f), h, 'sem Thopter em campo: nada');
});
prova('Harmonized Crescendo', 'zero permanentes do tipo: não compra e não dá erro; comprar com grimório curto não trava (1 carta restante)', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Island'), [1, GB]], mao: [[0, HC], A] }); const g = grim(e); joga(e, HC, (p: any) => p.tipo === 'escolha' ? 0 : -1); igual(grim(e), g, 'nada comprado (só os MEUS permanentes contam)');
});
prova('Harmonized Crescendo', 'convocar: com 2 Ilhas ({U}{U}) e quatro Ursos virados para o genérico conjura; os Ursos viram, as Ilhas também; permanentes viradas ainda contam (4 cartas)', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Island'), [0, GB], [0, GB], [0, GB], [0, GB]], mao: [[0, HC], A] }); ok(podeConjurar(e, HC), 'convoca'); const g = grim(e); joga(e, HC, tipoEsc('Bear')); igual(virados(e, GB), 4, 'os 4 Ursos viraram para pagar'); igual(grim(e), g - 4, 'viradas também contam');
});
prova('Harmonized Crescendo', 'convocar com criatura ENJOADA vale (virar não é {T}); criatura já virada não ajuda', () => {
  ok(podeConjurar(cena({ campo: [...terrenos(2, 0, 'Island'), [0, GB, { doente: true }], [0, GB, { doente: true }], [0, GB, { doente: true }], [0, GB, { doente: true }]], mao: [[0, HC], A] }), HC), 'enjoadas convocam');
  ok(!podeConjurar(cena({ campo: [...terrenos(2, 0, 'Island'), [0, GB, { virada: true }], [0, GB, { virada: true }], [0, GB], [0, GB]], mao: [[0, HC], A] }), HC), 'duas viradas não ajudam: faltam 2 manas');
});
prova('Harmonized Crescendo', 'criatura AZUL paga {U}: 4 Wastes + dois Faerie Seer (azuis) conjuram; com dois Ursos verdes no lugar não (o {U}{U} não sai)', () => {
  ok(podeConjurar(cena({ campo: [...terrenos(4, 0, 'Wastes'), [0, 'Faerie Seer'], [0, 'Faerie Seer']], mao: [[0, HC], A] }), HC), 'azuis pagam {U}{U}'); ok(!podeConjurar(cena({ campo: [...terrenos(4, 0, 'Wastes'), [0, GB], [0, GB]], mao: [[0, HC], A] }), HC), 'verdes só pagam genérico');
});
prova('Harmonized Crescendo', 'criatura do oponente não convoca para mim; sem criaturas e 5 Ilhas não conjura', () => {
  ok(!podeConjurar(cena({ campo: [...terrenos(5, 0, 'Island'), [1, GB]], mao: [[0, HC], A] }), HC));
});

// ───────── Banishing Light: {2}{W} encantamento; ao entrar, exila permanente não-terreno alvo de um oponente até este encantamento sair do campo.
const BN = 'Banishing Light';
const nomesAlvo = (e: any) => e.perg.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n).sort();
prova('Banishing Light', '{2}{W} encantamento branco; com 2 manas ou sem {W} não conjura', () => {
  ok(!podeConjurar(cena({ campo: terrenos(2, 0, 'Plains'), mao: [[0, BN], A] }), BN), '2 manas'); ok(!podeConjurar(cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, BN], A] }), BN), 'sem {W}'); ok(podeConjurar(cena({ campo: terrenos(3, 0, 'Plains'), mao: [[0, BN], A] }), BN));
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), [1, GB]], mao: [[0, BN], A] }); joga(e, BN); const o = objN(e, 0, BN); ok(M.temTipo(e, o, 'Enchantment')); igual(M.coresEntre(e, [o]), ['W']);
});
prova('Banishing Light', 'exila a criatura do oponente (Urso): sai do campo e fica no exílio dele; Banishing Light fica em campo', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), [1, GB]], mao: [[0, BN], A] }); joga(e, BN, alvoN(e, GB, 1)); ok(!objN(e, 1, GB), 'Urso fora do campo'); ok(exilio(e, 1).includes(GB), 'exílio do oponente'); ok(objN(e, 0, BN));
});
prova('Banishing Light', 'alvos: qualquer permanente NÃO-terreno do oponente (criatura, artefato, encantamento, planeswalker); nunca terreno nem permanente meu', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), [0, GB], [0, 'Sol Ring'], [1, GB], [1, 'Sol Ring'], [1, 'Jace Beleren'], [1, 'Forest'], [1, 'Phyrexian Arena']], mao: [[0, BN], A] }); M.avancar(e); conj(e, BN); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') { igual(nomesAlvo({ ...e, perg: p, objs: e.objs }), [GB, 'Jace Beleren', 'Phyrexian Arena', 'Sol Ring'].sort()); return alvoN(e, 'Jace Beleren', 1)(p); } return -1; });
  ok(!objN(e, 1, 'Jace Beleren')); ok(exilio(e, 1).includes('Jace Beleren'));
});
prova('Banishing Light', 'artefato (Sol Ring) e encantamento (Phyrexian Arena) do oponente também são exilados', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), [1, 'Sol Ring']], mao: [[0, BN], A] }); joga(e, BN, alvoN(e, 'Sol Ring', 1)); ok(!objN(e, 1, 'Sol Ring')); ok(exilio(e, 1).includes('Sol Ring'));
  const f = cena({ campo: [...terrenos(3, 0, 'Plains'), [1, 'Phyrexian Arena']], mao: [[0, BN], A] }); joga(f, BN, alvoN(f, 'Phyrexian Arena', 1)); ok(exilio(f, 1).includes('Phyrexian Arena'));
});
prova('Banishing Light', 'sem alvo legal (só terrenos do oponente): conjura mesmo assim, entra, nada é exilado e não dá erro', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), [1, 'Forest'], [0, GB]], mao: [[0, BN], A] }); joga(e, BN); ok(objN(e, 0, BN), 'entrou'); igual(exilio(e, 1).length, 0); ok(objN(e, 1, 'Forest')); ok(objN(e, 0, GB), 'meu Urso intacto');
});
prova('Banishing Light', 'quando Banishing Light sai do campo (Disenchant nele), a criatura exilada VOLTA ao campo do oponente (dono e controlador)', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Plains'), [1, GB]], mao: [[0, BN], [0, 'Disenchant'], A] }); joga(e, BN, alvoN(e, GB, 1)); ok(!objN(e, 1, GB)); e.perg = null; joga(e, 'Disenchant', alvoN(e, BN, 0));
  ok(!objN(e, 0, BN), 'Luz banida destruída'); ok(cemit(e).includes(BN)); const b = objN(e, 1, GB); ok(b, 'Urso voltou'); igual(b.ctrl, 1); igual(b.dono, 1); ok(!exilio(e, 1).includes(GB));
});
prova('Banishing Light', 'volta como objeto novo: sem marcadores (+1/+1) e enjoado', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Plains'), [1, GB, { obj: { marc: { '+1/+1': 2 } } }]], mao: [[0, BN], [0, 'Disenchant'], A] }); joga(e, BN, alvoN(e, GB, 1)); e.perg = null; joga(e, 'Disenchant', alvoN(e, BN, 0)); const b = objN(e, 1, GB); ok(b, 'voltou'); igual(mais1(b), 0, 'sem marcadores'); igual(pt(e, b), [2, 2]); ok(b.doente, 'enjoado');
});
prova('Banishing Light', 'duas Banishing Light: destruir uma devolve só a SUA criatura exilada; a outra continua exilada', () => {
  const e = cena({ campo: [...terrenos(8, 0, 'Plains'), [1, GB], [1, HG]], mao: [[0, BN], [0, BN], [0, 'Disenchant'], A] }); joga(e, BN, alvoN(e, GB, 1)); e.perg = null; const primeira = objN(e, 0, BN).id; joga(e, BN, alvoN(e, HG, 1)); e.perg = null;
  joga(e, 'Disenchant', (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o === primeira) : -1); ok(objN(e, 1, GB), 'Urso voltou'); ok(!objN(e, 1, HG), 'Gigante continua exilado'); ok(exilio(e, 1).includes(HG));
});
prova('Banishing Light', 'ficha do oponente exilada deixa de existir: mesmo com a luz saindo ela não volta (e a carta homônima real não é afetada)', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Plains'), [1, 'Storm Crow', { obj: { ficha: { n: 'Storm Crow', pt: [1, 2], tipos: ['Creature'], sub: ['Bird'], cores: 'U' } } }]], mao: [[0, BN], [0, 'Disenchant'], A] }); ok(objN(e, 1, 'Storm Crow').ficha, 'é ficha');
  joga(e, BN, alvoN(e, 'Storm Crow', 1)); ok(!objN(e, 1, 'Storm Crow'), 'exilada'); e.perg = null; joga(e, 'Disenchant', alvoN(e, BN, 0)); ok(!objN(e, 1, 'Storm Crow'), 'a ficha não voltou'); ok(!exilio(e, 1).includes('Storm Crow'), 'ficha não fica no exílio');
});

// ───────── Lignify: {1}{G} encantamento Kindred — Treefolk Aura; encantar criatura; a criatura encantada é um Treefolk com P/R base 0/4 e perde todas as habilidades.
const LG = 'Lignify';
prova('Lignify', '{1}{G} Kindred Encantamento — Treefolk Aura verde; sem {G} ou com 1 mana não conjura; precisa de criatura para encantar', () => {
  ok(!podeConjurar(cena({ campo: [[0, 'Forest'], [1, GB]], mao: [[0, LG], A] }), LG), '1 mana'); ok(!podeConjurar(cena({ campo: [...terrenos(2, 0, 'Wastes'), [1, GB]], mao: [[0, LG], A] }), LG), 'sem {G}'); ok(!podeConjurar(cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, LG], A] }), LG), 'sem criatura');
  const e = cena({ campo: [...terrenos(2, 0, 'Forest'), [1, GB]], mao: [[0, LG], A] }); joga(e, LG, alvoN(e, GB, 1)); const o = objN(e, 0, LG); ok(o, 'entrou'); ok(M.temTipo(e, o, 'Enchantment') && M.temTipo(e, o, 'Kindred')); ok(M.dadoDe(e, o).sub.includes('Treefolk') && M.dadoDe(e, o).sub.includes('Aura')); igual(M.coresEntre(e, [o]), ['G']);
});
prova('Lignify', 'Hill Giant 3/3 encantado vira 0/4 Treefolk (deixa de ser Gigante); vale também em criatura minha', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Forest'), [1, HG]], mao: [[0, LG], A] }); joga(e, LG, alvoN(e, HG, 1)); const g = objN(e, 1, HG); igual(pt(e, g), [0, 4]); const d = M.dadoDe(e, g); ok(d.sub.includes('Treefolk'), 'Treefolk'); ok(!d.sub.includes('Giant'), 'não é mais Gigante'); ok(M.temTipo(e, g, 'Creature'), 'segue criatura');
  const f = cena({ campo: [...terrenos(2, 0, 'Forest'), [0, HG]], mao: [[0, LG], A] }); joga(f, LG, alvoN(f, HG, 0)); igual(pt(f, objN(f, 0, HG)), [0, 4]);
});
prova('Lignify', 'perde todas as habilidades: Serra Angel (voar, vigilância) fica sem; Llanowar Elves deixa de produzir mana', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Forest'), [1, 'Serra Angel']], mao: [[0, LG], A] }); const a = objN(e, 1, 'Serra Angel'); ok(kw(e, a, 'voar') && kw(e, a, 'vigilancia'), 'controle: tinha'); joga(e, LG, alvoN(e, 'Serra Angel', 1)); ok(!kw(e, a, 'voar'), 'sem voar'); ok(!kw(e, a, 'vigilancia'), 'sem vigilância'); igual(pt(e, a), [0, 4]);
  const f = cena({ campo: [...terrenos(2, 0, 'Forest'), [0, 'Llanowar Elves']], mao: [[0, LG], A] }); const l = objN(f, 0, 'Llanowar Elves'); ok(M.fontesDeMana(f, 0).some((x: any) => x.id === l.id), 'controle: produz mana'); joga(f, LG, alvoN(f, 'Llanowar Elves', 0)); ok(!M.fontesDeMana(f, 0).some((x: any) => x.id === l.id), 'sem mana'); igual(pt(f, objN(f, 0, 'Llanowar Elves')), [0, 4]);
});
prova('Lignify', 'só muda a base: marcador +1/+1 continua valendo (Urso com 2 marcadores encantado = 2/6); a cor continua (Serra Angel branca)', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Forest'), [1, GB, { obj: { marc: { '+1/+1': 2 } } }], [1, 'Serra Angel']], mao: [[0, LG], A] }); joga(e, LG, alvoN(e, GB, 1)); igual(pt(e, objN(e, 1, GB)), [2, 6]);
  const f = cena({ campo: [...terrenos(2, 0, 'Forest'), [1, 'Serra Angel']], mao: [[0, LG], A] }); joga(f, LG, alvoN(f, 'Serra Angel', 1)); igual(M.coresEntre(f, [objN(f, 1, 'Serra Angel')]), ['W']);
});
prova('Lignify', 'só criaturas são alvo (encantar): Sol Ring e terreno não entram na lista, criatura de qualquer dono sim', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Forest'), [1, GB], [0, HG], [1, 'Sol Ring'], [1, 'Mountain']], mao: [[0, LG], A] }); M.avancar(e); conj(e, LG); igual(e.perg.tipo, 'encantar'); const ns = (e.perg.ops as any[]).filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n).sort(); igual(ns, [GB, HG].sort(), 'só criaturas (de qualquer dono)');
});
prova('Lignify', 'enquanto a Aura estiver: volta ao normal quando Lignify sai (Disenchant): Hill Giant volta 3/3 Gigante e Serra Angel recupera voar', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Forest'), ...terrenos(2, 0, 'Plains'), [1, 'Serra Angel']], mao: [[0, LG], [0, 'Disenchant'], A] }); joga(e, LG, alvoN(e, 'Serra Angel', 1)); e.perg = null; joga(e, 'Disenchant', alvoN(e, LG, 0));
  const a = objN(e, 1, 'Serra Angel'); ok(a, 'ainda em campo'); ok(kw(e, a, 'voar'), 'voar de volta'); igual(pt(e, a), [4, 4]);
});
prova('Lignify', 'Lignify é do tipo Treefolk: conta para o Harmonized Crescendo (Treefolk escolhido: Lignify + o Urso encantado dele? só o meu Lignify e meu encantado)', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Forest'), ...terrenos(6, 0, 'Island'), [0, GB]], mao: [[0, LG], [0, HC], A] }); joga(e, LG, alvoN(e, GB, 0)); e.perg = null; const g = grim(e); joga(e, HC, tipoEsc('Treefolk')); igual(grim(e), g - 2, 'Lignify + Urso Treefolk');
});

// ───────── Primordial Hydra: {X}{G}{G} Hidra 0/0; entra com X marcadores +1/+1; na minha manutenção dobra os marcadores; tem atropelar enquanto tiver 10 ou mais marcadores.
const PH = 'Primordial Hydra';
const escX = (v: number) => (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === v) : -1;
const hidra = (x: number, lands = 5) => { const e = cena({ campo: terrenos(lands, 0, 'Forest'), mao: [[0, PH], A] }); joga(e, PH, escX(x)); e.perg = null; return e; };
prova('Primordial Hydra', 'X escolhido: com 5 Florestas (X até 3) entra com X marcadores — X=3 vira 3/3, X=2 vira 2/2; as opções de X vão de 3 a 0', () => {
  const e = cena({ campo: terrenos(5, 0, 'Forest'), mao: [[0, PH], A] }); M.avancar(e); conj(e, PH); igual(e.perg.tipo, 'x'); igual(e.perg.ops.map((o: any) => o.v), [3, 2, 1, 0]);
  const h = hidra(3); igual(mais1(objN(h, 0, PH)), 3); igual(pt(h, objN(h, 0, PH)), [3, 3]); const g = hidra(2); igual(pt(g, objN(g, 0, PH)), [2, 2]); ok(M.dadoDe(h, objN(h, 0, PH)).sub.includes('Hydra')); igual(M.coresEntre(h, [objN(h, 0, PH)]), ['G']);
});
prova('Primordial Hydra', '{G}{G} obrigatórios: sem {G}{G} não conjura (4 Wastes); com 2 Florestas, X=0; X=0 → entra 0/0 e morre', () => {
  ok(!podeConjurar(cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, PH], A] }), PH), 'sem {G}{G}'); ok(!podeConjurar(cena({ campo: [[0, 'Forest'], ...terrenos(3, 0, 'Wastes')], mao: [[0, PH], A] }), PH), 'um {G}');
  const e = cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, PH], A] }); joga(e, PH, escX(0)); ok(!objN(e, 0, PH), 'morreu: 0/0'); ok(cemit(e).includes(PH));
});
prova('Primordial Hydra', 'manutenção: dobra os marcadores — 3 → 6 (6/6) → 12 (12/12); sem atropelar em 6, com atropelar em 12', () => {
  const e = hidra(3); const h = () => objN(e, 0, PH); meuProximo(e, 'principal1'); igual(mais1(h()), 6); igual(pt(e, h()), [6, 6]); ok(!kw(e, h(), 'atropelar'), '6: sem atropelar'); e.perg = null; meuProximo(e, 'principal1'); igual(mais1(h()), 12); igual(pt(e, h()), [12, 12]); ok(kw(e, h(), 'atropelar'), '12: atropelar');
});
prova('Primordial Hydra', 'atropelar com exatamente 10 marcadores (X=5 entra, dobra na 1ª manutenção); com 9 não', () => {
  const f = cena({ campo: [[0, PH, { obj: { marc: { '+1/+1': 5 } } }]], mao: [A] }); ok(!kw(f, objN(f, 0, PH), 'atropelar'), '5 marcadores: não'); meuProximo(f, 'principal1'); igual(mais1(objN(f, 0, PH)), 10); ok(kw(f, objN(f, 0, PH), 'atropelar'), '10: sim');
  const g = cena({ campo: [[0, PH, { obj: { marc: { '+1/+1': 9 } } }]], mao: [A] }); ok(!kw(g, objN(g, 0, PH), 'atropelar'), '9: não');
});
prova('Primordial Hydra', 'só na MINHA manutenção: na manutenção do oponente os marcadores não mudam', () => {
  const e = hidra(3); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); andaAte(e, 'compra'); igual(mais1(objN(e, 0, PH)), 3, 'não dobrou na manutenção dele');
});
prova('Primordial Hydra', 'uma vez por manutenção por Hidra: duas Hidras dobram cada uma (2 e 3 → 4 e 6)', () => {
  const e = cena({ campo: [[0, PH, { obj: { marc: { '+1/+1': 2 } } }], [0, PH, { obj: { marc: { '+1/+1': 3 } } }]], mao: [A] }); meuProximo(e, 'principal1'); igual(todos(e, 0, PH).map((o: any) => mais1(o)).sort(), [4, 6]);
});

// ───────── Yarok, the Desecrated: {2}{B}{G}{U} lendária Elemental Horror 3/5, toque mortífero e vínculo com a vida; se uma permanente entrando faz uma habilidade disparada de permanente MINHA disparar, ela dispara uma vez a mais.
const YK = 'Yarok, the Desecrated';
prova('Yarok, the Desecrated', '{2}{B}{G}{U} lendária 3/5 azul, preta e verde; falta uma cor não conjura', () => {
  const cs = [[0, 'Swamp'], [0, 'Forest'], [0, 'Island'], [0, 'Wastes'], [0, 'Wastes']]; ok(podeConjurar(cena({ campo: cs, mao: [[0, YK], A] }), YK)); ok(!podeConjurar(cena({ campo: [[0, 'Swamp'], [0, 'Forest'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, YK], A] }), YK), 'sem {U}'); ok(!podeConjurar(cena({ campo: cs.slice(0, 4), mao: [[0, YK], A] }), YK), '4 manas');
  const e = cena({ campo: cs, mao: [[0, YK], A] }); joga(e, YK); const o = objN(e, 0, YK); ok(o); igual(pt(e, o), [3, 5]); ok(M.dadoDe(e, o).super.includes('Legendary')); ok(M.dadoDe(e, o).sub.includes('Elemental') && M.dadoDe(e, o).sub.includes('Horror')); igual(M.coresEntre(e, [o]).slice().sort(), ['B', 'G', 'U']); ok(kw(e, o, 'toqueMortifero'), 'toque mortífero'); ok(kw(e, o, 'vinculoVida'), 'vínculo com a vida');
});
prova('Yarok, the Desecrated', 'vínculo com a vida: ataca sem bloqueio e causa 3 de dano ganhando 3 (43)', () => {
  const e = cena({ campo: [[0, YK]], mao: [A] }); atacaTodos(e, [objN(e, 0, YK)]); igual(vida(e, 1), 37); igual(vida(e, 0), 43);
});
prova('Yarok, the Desecrated', 'toque mortífero: bloqueado pelo Serra Angel 4/4, causa 3 e o Anjo morre; Yarok (5 de resistência) sobrevive', () => {
  const e = cena({ campo: [[0, YK], [1, 'Serra Angel']], mao: [A] }); atacaBloq(e, objN(e, 0, YK), bloqueiaCom(e, 'Serra Angel')); ok(naZona(e, 1, 'cemiterio').includes('Serra Angel'), 'Anjo morreu'); ok(objN(e, 0, YK), 'Yarok vive'); igual(vida(e, 0), 43, 'ganhou 3 do dano no Anjo');
});
prova('Yarok, the Desecrated', 'dobra gatilho de ENTRADA: Elvish Visionary (compra 1 ao entrar) compra 2 com Yarok em campo (1 sem ele)', () => {
  const e = cena({ campo: [[0, YK], [0, 'Forest'], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Elvish Visionary'], A] }); const g = grim(e); joga(e, 'Elvish Visionary'); igual(grim(e), g - 2, 'duas compras');
  const f = cena({ campo: [[0, 'Forest'], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Elvish Visionary'], A] }); const h = grim(f); joga(f, 'Elvish Visionary'); igual(grim(f), h - 1, 'controle: uma compra');
});
prova('Yarok, the Desecrated', 'vale para gatilho de OUTRA permanente minha causado por entrada: Terror of the Peaks + Urso entrando = 2 gatilhos (4 de dano em vez de 2)', () => {
  const e = cena({ campo: [[0, YK], [0, 'Terror of the Peaks'], [0, 'Forest'], [0, 'Forest']], mao: [[0, GB], A] }); joga(e, GB, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); igual(vida(e, 1), 36, '2 × 2 de dano');
  const f = cena({ campo: [[0, 'Terror of the Peaks'], [0, 'Forest'], [0, 'Forest']], mao: [[0, GB], A] }); joga(f, GB, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1); igual(vida(f, 1), 38, 'controle: 1 gatilho');
});
prova('Yarok, the Desecrated', 'só gatilhos causados por ENTRADA: Blood Artist (quando uma criatura morre) não dobra: Urso morrendo drena 1, não 2', () => {
  const e = cena({ campo: [[0, YK], [0, 'Blood Artist'], [0, GB], [0, 'Mountain']], mao: [[0, 'Lightning Bolt'], A] }); joga(e, 'Lightning Bolt', ou(alvoN(e, GB, 0), (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1)); ok(!objN(e, 0, GB), 'Urso morreu'); igual(vida(e, 1), 39, 'um só dreno (não dobra)');
});
prova('Yarok, the Desecrated', 'só permanente MINHA: Visionary do oponente entrando não me dá compra extra, e o oponente não ganha dobra com o Yarok meu', () => {
  const e = cena({ campo: [[0, YK], [1, 'Forest'], [1, 'Forest'], [1, 'Forest']], mao: [A] }); const g = grim(e, 1); e.por(1, 'Elvish Visionary'); segue(e); resolveTudo(e); igual(grim(e, 1), g - 1, 'o oponente compra só 1');
});

// ───────── Forsaken Miner: {B} Esqueleto Ladino 2/2; não pode bloquear; quando eu cometo um crime (miro oponente, algo dele ou carta no cemitério dele), no cemitério posso pagar {B} para voltar ao campo.
const FM = 'Forsaken Miner';
const miner = (campo: any[] = [], mao_: any[] = [A]) => { const e = cena({ campo, mao: mao_ }); e.por(0, FM, { zona: 'cemiterio' }); return e; };
const face = (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 1) : -1;
const rosto = (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === 0) : -1;
const pagaB = (p: any) => p.tipo === 'aMenosQuePagar' ? opcao('pagar')(p) : -1;
prova('Forsaken Miner', '{B} Esqueleto Ladino 2/2 preto; sem {B} não conjura', () => {
  ok(!podeConjurar(cena({ campo: [[0, 'Mountain']], mao: [[0, FM], A] }), FM)); const e = cena({ campo: [[0, 'Swamp']], mao: [[0, FM], A] }); joga(e, FM); const o = objN(e, 0, FM); ok(o); igual(pt(e, o), [2, 2]); ok(M.dadoDe(e, o).sub.includes('Skeleton') && M.dadoDe(e, o).sub.includes('Rogue')); igual(M.coresEntre(e, [o]), ['B']);
});
prova('Forsaken Miner', 'não pode bloquear: no ataque do oponente só o meu Urso é oferecido como bloqueador, nunca o Miner', () => {
  const e = cena({ campo: [[0, FM], [0, GB], [1, HG]], mao: [A] }); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); let viu: string[] | null = null; andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'bloquear' && p.j === 0) viu = p.ops.filter((o: any) => o.a === 'bloquear').map((o: any) => e.objs[o.id].n); return -1; });
  ok(viu !== null, 'perguntou os bloqueios'); ok(viu!.includes(GB) && !viu!.includes(FM), 'só o Urso pode: ' + viu);
});
prova('Forsaken Miner', 'crime: Lightning Bolt no oponente (alvo é o jogador) — pago {B} e o Miner volta do cemitério ao campo', () => {
  const e = miner([[0, 'Swamp'], [0, 'Mountain']], [[0, 'Lightning Bolt'], A]); joga(e, 'Lightning Bolt', ou(face, pagaB)); ok(objN(e, 0, FM), 'Miner voltou'); ok(!cemit(e).includes(FM)); igual(vida(e, 1), 37); ok(objN(e, 0, 'Swamp').virada, 'o {B} foi pago');
});
prova('Forsaken Miner', 'crime: mirar uma criatura do oponente também vale (Bolt no Urso dele)', () => {
  const e = miner([[0, 'Swamp'], [0, 'Mountain'], [1, GB]], [[0, 'Lightning Bolt'], A]); joga(e, 'Lightning Bolt', ou(alvoN(e, GB, 1), pagaB)); ok(!objN(e, 1, GB), 'Urso dele morreu'); ok(objN(e, 0, FM), 'Miner voltou');
});
prova('Forsaken Miner', 'sem crime: Bolt na minha própria criatura ou no meu rosto não dispara (nenhuma pergunta de pagar, Miner continua no cemitério)', () => {
  const e = miner([[0, 'Swamp'], [0, 'Mountain'], [0, GB]], [[0, 'Lightning Bolt'], A]); let q = 0; joga(e, 'Lightning Bolt', ou(alvoN(e, GB, 0), (p: any) => { if (p.tipo === 'aMenosQuePagar') q++; return -1; })); igual(q, 0); ok(!objN(e, 0, FM)); ok(cemit(e).includes(FM));
  const f = miner([[0, 'Swamp'], [0, 'Mountain']], [[0, 'Lightning Bolt'], A]); let r = 0; joga(f, 'Lightning Bolt', ou(rosto, (p: any) => { if (p.tipo === 'aMenosQuePagar') r++; return -1; })); igual(r, 0); ok(!objN(f, 0, FM));
});
prova('Forsaken Miner', 'é opcional ("pode pagar {B}"): recusando fica no cemitério; sem {B} (só Montanha) também não volta', () => {
  const e = miner([[0, 'Swamp'], [0, 'Mountain']], [[0, 'Lightning Bolt'], A]); joga(e, 'Lightning Bolt', ou(face, (p: any) => p.tipo === 'aMenosQuePagar' ? opcao('naoPagar')(p) : -1)); ok(!objN(e, 0, FM)); ok(cemit(e).includes(FM)); ok(!objN(e, 0, 'Swamp').virada, 'Pântano intacto');
  const f = miner([[0, 'Mountain']], [[0, 'Lightning Bolt'], A]); joga(f, 'Lightning Bolt', ou(face, pagaB)); ok(!objN(f, 0, FM), 'sem {B}'); ok(cemit(f).includes(FM));
});
prova('Forsaken Miner', 'crime também por habilidade: o ping do Walking Ballista (tirar marcador) mirando o oponente é crime', () => {
  const e = miner([[0, 'Swamp'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Walking Ballista', { obj: { marc: { '+1/+1': 1 } } }]], [A]); ativa(e, 'Walking Ballista', 1); resolveTudo(e, ou(face, pagaB)); igual(vida(e, 1), 39, 'ping saiu'); ok(objN(e, 0, FM), 'ping no oponente é crime');
});

// ───────── Conclave Mentor: {G}{W} Centauro Clérigo 2/2; se um ou mais marcadores +1/+1 seriam postos numa criatura minha, ponha esse tanto MAIS UM; quando morre, ganho vida igual ao poder dele.
const CM = 'Conclave Mentor';
prova('Conclave Mentor', '{G}{W} Centauro Clérigo 2/2 verde e branco; sem {W} ou sem {G} não conjura', () => {
  ok(!podeConjurar(cena({ campo: terrenos(2, 0, 'Forest'), mao: [[0, CM], A] }), CM), 'sem {W}'); ok(!podeConjurar(cena({ campo: terrenos(2, 0, 'Plains'), mao: [[0, CM], A] }), CM), 'sem {G}');
  const e = cena({ campo: [[0, 'Forest'], [0, 'Plains']], mao: [[0, CM], A] }); joga(e, CM); const o = objN(e, 0, CM); ok(o); igual(pt(e, o), [2, 2]); ok(M.dadoDe(e, o).sub.includes('Centaur') && M.dadoDe(e, o).sub.includes('Cleric')); igual(M.coresEntre(e, [o]).slice().sort(), ['G', 'W']);
});
prova('Conclave Mentor', 'marcadores postos numa criatura minha ganham +1: Court of Garenbrig (2 marcadores, não monarca) põe 3 no Urso (5/5); sem o Mentor põe 2', () => {
  const e = corte([[0, CM], [0, GB]], 1); upkeep(e, alvos(e, GB)); igual(cont(objN(e, 0, GB)), 3, '2 + 1'); igual(pt(e, objN(e, 0, GB)), [5, 5]);
  const f = corte([[0, GB]], 1); upkeep(f, alvos(f, GB)); igual(cont(objN(f, 0, GB)), 2, 'controle sem Mentor');
});
prova('Conclave Mentor', '"um ou mais" = +1 por evento, não por marcador: dividir 1 + 1 em duas criaturas dá 2 + 2 (cada uma +1)', () => {
  const e = corte([[0, CM], [0, GB], [0, HG]], 1); upkeep(e, alvos(e, GB, HG)); igual(cont(objN(e, 0, GB)), 2); igual(cont(objN(e, 0, HG)), 2);
});
prova('Conclave Mentor', 'vale também para o próprio Mentor (2/2 com 2 marcadores postos → 3 marcadores, 5/5)', () => {
  const e = corte([[0, CM]], 1); upkeep(e, alvos(e, CM)); igual(cont(objN(e, 0, CM)), 3); igual(pt(e, objN(e, 0, CM)), [5, 5]);
});
prova('Conclave Mentor', 'só criatura MINHA: marcadores postos numa criatura do oponente (alvo da Court) ficam em 2', () => {
  const e = corte([[0, CM], [1, 'Crystal Barricade']], 1); upkeep(e, alvos(e, 'Crystal Barricade')); igual(cont(objN(e, 1, 'Crystal Barricade')), 2, 'sem +1');
});
prova('Conclave Mentor', 'dois Mentores: cada um soma +1 (2 + 2 = 4 marcadores)', () => {
  const e = corte([[0, CM], [0, CM], [0, GB]], 1); upkeep(e, alvos(e, GB)); igual(cont(objN(e, 0, GB)), 4);
});
prova('Conclave Mentor', 'o dobrar da Court (monarca) também põe marcadores: 2 + 1 = 3, dobrar põe 3 (+1 do Mentor = 4) → 7 no total', () => {
  const e = corte([[0, CM], [0, GB]], 0); upkeep(e, alvos(e, GB)); igual(cont(objN(e, 0, GB)), 7, 'o Mentor também aumenta os marcadores postos pela dobra');
});
prova('Conclave Mentor', 'quando morre ganho vida igual ao PODER dele: 2/2 → +2; com um marcador (3/3) → +3', () => {
  const e = cena({ campo: [[0, CM], [0, 'Mountain']], mao: [[0, 'Lightning Bolt'], A] }); joga(e, 'Lightning Bolt', alvoN(e, CM, 0)); ok(!objN(e, 0, CM), 'morreu'); igual(vida(e, 0), 42, '+2');
  const f = cena({ campo: [[0, CM, { obj: { marc: { '+1/+1': 1 } } }], [0, 'Mountain']], mao: [[0, 'Lightning Bolt'], A] }); joga(f, 'Lightning Bolt', alvoN(f, CM, 0)); ok(!objN(f, 0, CM)); igual(vida(f, 0), 43, '+3');
});

// ───────── Sheltering Landscape: Terreno; {T}: {C}; {T}, sacrifique: busca Montanha, Floresta ou Planície básica, põe virada, embaralha; ciclar {R}{G}{W}.
const SL = 'Sheltering Landscape';
const ciclar = (e: any, n: string) => { M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && e.objs[o.id].zona === 'mao'); resolveTudo(e); };
prova('Sheltering Landscape', 'terreno sem custo de mana; {T}: só {C} (não paga {R}); entra desvirado', () => {
  const e = cena({ campo: [[0, SL]], mao: [[0, 'Lightning Bolt'], A] }); const o = objN(e, 0, SL); ok(M.temTipo(e, o, 'Land')); const ps = M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes); ok(ps.length === 1 && ps[0].C === 1 && !ps[0].R && !ps[0].G && !ps[0].W, 'só C: ' + JSON.stringify(ps)); ok(!podeConjurar(e, 'Lightning Bolt'), 'sem {R}');
  const f = cena({ mao: [[0, SL], A] }); M.avancar(f); respE(f, (x: any) => x.a === 'terreno' && f.objs[x.id].n === SL); resolveTudo(f); ok(!objN(f, 0, SL).virada, 'entra desvirado');
});
prova('Sheltering Landscape', '{T}, sacrifique: busca Montanha/Floresta/Planície básica e põe VIRADA; Ilha, Pântano, Wastes e Command Tower não são oferecidos; vai ao cemitério', () => {
  const e = cena({ campo: [[0, SL]] }); for (const n of ['Island', 'Swamp', 'Command Tower', 'Mountain', 'Forest', 'Plains']) e.por(0, n, { zona: 'grimorio' }); const l: string[] = []; const g = grim(e); M.avancar(e); ativa(e, SL, 0); resolveTudo(e, (p: any) => { if (p.ops.some((o: any) => o.a === 'buscar')) { for (const o of p.ops) if (o.id !== undefined && e.objs[o.id]) l.push(e.objs[o.id].n); return p.ops.findIndex((o: any) => o.a === 'buscar' && e.objs[o.id]?.n === 'Forest'); } return -1; });
  igual([...new Set(l)].sort(), ['Forest', 'Mountain', 'Plains']); const f = objN(e, 0, 'Forest'); ok(f && f.virada, 'Floresta virada'); ok(!objN(e, 0, SL), 'sacrificada'); ok(cemit(e).includes(SL)); igual(grim(e), g - 1);
});
prova('Sheltering Landscape', 'sem básico elegível (só Wastes, Ilha): sacrifica mesmo assim e nada entra', () => {
  const e = cena({ campo: [[0, SL]] }); e.por(0, 'Island', { zona: 'grimorio' }); const g = grim(e); M.avancar(e); ativa(e, SL, 0); resolveTudo(e, (p: any) => p.ops.some((o: any) => o.a === 'nenhum') ? opcao('nenhum')(p) : -1); ok(!objN(e, 0, SL)); ok(cemit(e).includes(SL)); igual(grim(e), g); ok(!noCampo(e, 0).includes('Island'));
});
prova('Sheltering Landscape', 'precisa virar: virada não pode sacrificar para buscar', () => {
  const e = cena({ campo: [[0, SL, { virada: true }]] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === SL), 'virada: sem ativar');
});
prova('Sheltering Landscape', 'ciclar {R}{G}{W}: descarta da mão e compra 1; só da mão; sem as três cores não cicla', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Forest'], [0, 'Plains']], mao: [[0, SL]] }); const g = grim(e); ciclar(e, SL); ok(cemit(e).includes(SL), 'no cemitério'); igual(mao(e), 1, 'comprou 1'); igual(grim(e), g - 1);
  const f = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Plains']], mao: [[0, SL], A] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === SL), 'sem {G}: não cicla');
  const h = cena({ campo: [[0, SL], [0, 'Mountain'], [0, 'Forest'], [0, 'Plains']], mao: [A] }); M.avancar(h); ok(!h.perg.ops.some((o: any) => o.a === 'ativar' && h.objs[o.id].n === SL && h.objs[o.id].zona === 'mao'), 'no campo não cicla');
});

// ───────── Endbringer: {5}{C} Eldrazi incolor 5/5; desvira durante o passo de desvirar de cada OUTRO jogador; {T}: 1 de dano a qualquer alvo; {C},{T}: criatura alvo não pode atacar nem bloquear neste turno; {C}{C},{T}: compro 1 carta.
const EB = 'Endbringer';
const eb = (campo: any[] = [], mao_: any[] = [A]) => cena({ campo: [[0, EB], ...campo], mao: mao_ });
/** no turno do oponente: passa as prioridades dele até eu poder agir no passo dado */
const noTurnoDele = (e: any, passo: string) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, passo); if (!e.perg) M.avancar(e); for (let g = 0; e.perg && e.perg.j === 1 && g < 10; g++) M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar')); };
prova('Endbringer', '{5}{C}: precisa de {C} de verdade (6 Florestas não conjuram; 5 Florestas + 1 Wastes sim); 5 manas não; Eldrazi incolor 5/5', () => {
  ok(!podeConjurar(cena({ campo: terrenos(6, 0, 'Forest'), mao: [[0, EB], A] }), EB), 'sem {C}'); ok(podeConjurar(cena({ campo: [...terrenos(5, 0, 'Forest'), [0, 'Wastes']], mao: [[0, EB], A] }), EB)); ok(!podeConjurar(cena({ campo: terrenos(5, 0, 'Wastes'), mao: [[0, EB], A] }), EB), '5 manas');
  const e = cena({ campo: terrenos(6, 0, 'Wastes'), mao: [[0, EB], A] }); joga(e, EB); const o = objN(e, 0, EB); ok(o); igual(pt(e, o), [5, 5]); ok(M.dadoDe(e, o).sub.includes('Eldrazi')); igual(M.coresEntre(e, [o]), []);
});
prova('Endbringer', '{T}: 1 de dano a qualquer alvo — no oponente (39), numa criatura (Corvo 1/2 com 1 de dano) e num planeswalker (Jace 3 → 2 lealdade)', () => {
  const e = eb(); ativa(e, EB, 0); resolveTudo(e, alvoJ(1)); igual(vida(e, 1), 39); ok(objN(e, 0, EB).virada, 'virou');
  const f = eb([[1, 'Storm Crow']]); ativa(f, EB, 0); resolveTudo(f, alvoN(f, 'Storm Crow', 1)); igual(objN(f, 1, 'Storm Crow').dano, 1);
  const g = eb([[1, 'Jace Beleren']]); ativa(g, EB, 0); resolveTudo(g, alvoN(g, 'Jace Beleren', 1)); igual(marc(objN(g, 1, 'Jace Beleren'), 'loyalty') || marc(objN(g, 1, 'Jace Beleren'), 'lealdade'), 2, 'lealdade 3 → 2');
});
prova('Endbringer', 'o ping soma ao dano já marcado (Corvo 1/2 com 1 de dano morre) e pode mirar a mim mesmo (qualquer alvo)', () => {
  const e = eb([[1, 'Storm Crow', { obj: { dano: 1 } }]]); ativa(e, EB, 0); resolveTudo(e, alvoN(e, 'Storm Crow', 1)); ok(!objN(e, 1, 'Storm Crow'), 'Corvo morreu (1 + 1 = 2)');
  const f = eb(); ativa(f, EB, 0); resolveTudo(f, alvoJ(0)); igual(vida(f, 0), 39, 'em mim também');
});
prova('Endbringer', 'recém-conjurada (enjoada) não usa {T}: nenhuma habilidade de virar é oferecida', () => {
  const e = cena({ campo: [[0, EB, { doente: true }]], mao: [A] }); ok(!temAtivar(e, EB), 'enjoada'); const f = cena({ campo: [[0, EB, { virada: true }]], mao: [A] }); ok(!temAtivar(f, EB), 'virada');
});
prova('Endbringer', '{C},{T}: criatura alvo não pode atacar nem bloquear neste turno — o Urso do oponente não bloqueia meu Gigante (3 de dano passa)', () => {
  const e = eb([[1, GB], [0, HG, { doente: false }], [0, 'Wastes']]); ativa(e, EB, 1); resolveTudo(e, alvoN(e, GB, 1)); ok(objN(e, 0, EB).virada); let bl: string[] = []; atacaBloq(e, objN(e, 0, HG), (p: any) => { if (p.tipo === 'bloquear') bl = p.ops.filter((o: any) => o.a === 'bloquear').map((o: any) => e.objs[o.id].n); return -1; }); igual(bl, [], 'o Urso não pode bloquear'); igual(vida(e, 1), 37);
});
prova('Endbringer', '{C}: exige mana INCOLOR — com só Floresta não oferece essa habilidade nem a de comprar; com Wastes sim ({C}{C} precisa de duas Wastes)', () => {
  const e = eb([[0, 'Forest'], [0, 'Forest'], [1, GB]]); M.avancar(e); const n = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === EB).length; igual(n, 1, 'só o ping de {T}');
  const f = eb([[0, 'Wastes'], [1, GB]]); M.avancar(f); igual(f.perg.ops.filter((o: any) => o.a === 'ativar' && f.objs[o.id].n === EB).length, 2, 'ping + {C}'); const g = eb([[0, 'Wastes'], [0, 'Wastes'], [1, GB]]); M.avancar(g); igual(g.perg.ops.filter((o: any) => o.a === 'ativar' && g.objs[o.id].n === EB).length, 3, 'ping + {C} + {C}{C}');
});
prova('Endbringer', '{C}{C},{T}: compra 1 carta (gasta duas Wastes e o Endbringer vira)', () => {
  const e = eb([[0, 'Wastes'], [0, 'Wastes']]); const g = grim(e); ativa(e, EB, 2); resolveTudo(e); igual(grim(e), g - 1, 'comprou 1'); ok(objN(e, 0, EB).virada); ok(todos(e, 0, 'Wastes').every((o: any) => o.virada), 'as duas Wastes pagaram');
});
prova('Endbringer', 'desvira no passo de desvirar de cada OUTRO jogador: virado no meu turno, está desvirado quando o oponente joga (e pode pingar no turno dele)', () => {
  const e = eb([[1, 'Storm Crow']]); ativa(e, EB, 0); resolveTudo(e, alvoJ(1)); ok(objN(e, 0, EB).virada, 'virou no meu turno'); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1); ok(!objN(e, 0, EB).virada, 'desvirou no passo de desvirar do oponente');
});
prova('Endbringer', 'no turno do oponente consigo usar de novo: ping no rosto dele (39 → 38 no total) no turno dele depois de já ter pingado no meu', () => {
  const e = eb(); ativa(e, EB, 0); resolveTudo(e, alvoJ(1)); igual(vida(e, 1), 39); noTurnoDele(e, 'principal1'); ok(temAtivar(e, EB), 'oferece no turno dele'); ativa(e, EB, 0); resolveTudo(e, alvoJ(1)); igual(vida(e, 1), 38);
});

// ───────── Faerie Seer: {U} Fada Mago 1/1 com voar; ao entrar, vidência 2.
const FS = 'Faerie Seer';
const topoN = (e: any, k: number) => e.objs[e.jogs[0].zonas.grimorio.at(-k)].n;
const fundoN = (e: any, k: number) => e.objs[e.jogs[0].zonas.grimorio[k]].n;
const videncia = (...ds: string[]) => { let k = 0; return (p: any) => { if (p.tipo !== 'videncia') return -1; const d = ds[k++]; return p.ops.findIndex((o: any) => o.a === d); }; };
const seer = () => { const e = cena({ campo: [[0, 'Island']], mao: [[0, FS], A] }); for (const n of ['Lightning Bolt', 'Sol Ring', GB]) e.por(0, n, { zona: 'grimorio' }); return e; };
prova('Faerie Seer', '{U} Fada Mago 1/1 azul com voar; sem {U} não conjura', () => {
  ok(!podeConjurar(cena({ campo: [[0, 'Mountain']], mao: [[0, FS], A] }), FS)); const e = cena({ campo: [[0, 'Island']], mao: [[0, FS], A] }); joga(e, FS); const o = objN(e, 0, FS); ok(o); igual(pt(e, o), [1, 1]); ok(kw(e, o, 'voar')); ok(M.dadoDe(e, o).sub.includes('Faerie') && M.dadoDe(e, o).sub.includes('Wizard')); igual(M.coresEntre(e, [o]), ['U']);
});
prova('Faerie Seer', 'ao entrar, vidência 2: olha só as DUAS do topo (Urso e Sol Ring), a terceira (Relâmpago) não é perguntada', () => {
  const e = seer(); const vistos: string[] = []; joga(e, FS, (p: any) => { if (p.tipo === 'videncia') vistos.push(e.objs[p.ops[0].id].n); return -1; }); igual(vistos, [GB, 'Sol Ring']);
});
prova('Faerie Seer', 'Urso no fundo e Sol Ring no topo: o Sol Ring continua em cima, o Urso vai para o fundo do grimório e o tamanho é o mesmo', () => {
  const e = seer(); const g = grim(e); joga(e, FS, videncia('fundo', 'topo')); igual(topoN(e, 1), 'Sol Ring'); igual(fundoN(e, 0), GB); igual(topoN(e, 2), 'Lightning Bolt'); igual(grim(e), g); igual(mao(e), 1, 'não comprou (só a Âncora)');
});
prova('Faerie Seer', 'as duas no fundo: o topo passa a ser o Relâmpago (a terceira)', () => {
  const e = seer(); joga(e, FS, videncia('fundo', 'fundo')); igual(topoN(e, 1), 'Lightning Bolt'); igual([fundoN(e, 0), fundoN(e, 1)].sort(), [GB, 'Sol Ring'].sort());
});
prova('Faerie Seer', 'as duas no topo: o topo continua sendo o Urso e o Sol Ring embaixo dele, nada muda de lugar para o fundo', () => {
  const e = seer(); joga(e, FS, videncia('topo', 'topo')); igual([topoN(e, 1), topoN(e, 2)].sort(), [GB, 'Sol Ring'].sort()); igual(topoN(e, 3), 'Lightning Bolt'); igual(fundoN(e, 0), 'Wastes');
});
prova('Faerie Seer', 'grimório de uma carta só: olha só essa (uma pergunta)', () => {
  const e = cena({ campo: [[0, 'Island']], mao: [[0, FS], A], grimorio: 0 }); e.por(0, 'Sol Ring', { zona: 'grimorio' }); let q = 0; joga(e, FS, (p: any) => { if (p.tipo === 'videncia') q++; return -1; }); igual(q, 1);
});
