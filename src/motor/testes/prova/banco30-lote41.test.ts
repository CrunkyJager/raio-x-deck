// src/motor/testes/prova/banco30-lote41.test.ts — T69 lote 41: banco de 30 por frequência (zumbis: Crowded Crypt, Shipwreck Marsh, Unholy Grotto,
// Zombie Master, Dreadhorde Invasion, Endless Ranks of the Dead, Open the Graves, Rooftop Storm, Lazotep Plating, Army of the Damned, Distant Melody,
// Feed the Swarm, Zombie Apocalypse, Mikaeus the Unhallowed; dragões: Dragon's Hoard, Mox Jasper, Haven of the Spirit Dragon, Reflecting Pool,
// Secluded Courtyard, Ziatora's Proving Ground, Atarka, Balefire Dragon, Dragonlord Dromoka, Dragonlord's Servant, Dragonspeaker Shaman, Lathliss,
// Savage Ventmaw, Scourge of Valkas, Terror of the Peaks, Silumgar the Drifting Death, Old Gnawbone).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes (terreno básico).
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1. Zumbi/Dragão "de apoio": Realmwalker (metamorfo 2/3), Balefire Dragon.
import { appendFileSync } from 'node:fs';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG41;
const loga = (f: (p: any) => number) => (p: any) => { const k = f(p); if (LOG) appendFileSync(LOG, `${p.tipo} -> ${k} :: ${JSON.stringify(p.ops).slice(0, 300)}\n`); return k; };
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const vida = (e: any, j: number) => e.jogs[j].vida;
const nomeOp = (re: RegExp) => (p: any) => p.ops.findIndex((o: any) => re.test(JSON.stringify(o)));
/** anda só até as disparadas irem à pilha, sem sair do passo atual */
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => { ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(loga(f))); };
const passoFinal = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final', f); M.avancar(e); resolveTudo(e, loga(f)); };
const opCompra = (e: any, n = 1, f = (_p: any) => -1) => { M.comprar(e, 1, n); segue(e); resolveTudo(e, loga(f)); };
const ganha = (e: any, q: number, f = (_p: any) => -1) => { M.ganharVida(e, 0, q); segue(e); resolveTudo(e, loga(f)); };
/** passa pelo turno do oponente e para no passo pedido do meu próximo turno */
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao', loga(f)); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, loga(f)); };
const doOponente = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); if (passo !== 'manutencao') andaAte(e, passo, loga(f)); };
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, loga(f)); };
/** conjura pelo custo normal (normal = true) ou pelo alternativo, quando a carta oferece os dois */
const jogaCusto = (e: any, n: string, normal: boolean, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === n && !!o.normal === normal); resolveTudo(e, loga(f)); };
/** não ataca: fecha a declaração de atacantes vazia */
const semAtacar = (e: any) => { ate(e, 'atacar'); fecha(e, 'atacar'); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, loga(f)); };
const temAtivar = (e: any, n: string) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const tipoEsc = (re: RegExp) => (p: any) => /tipo|escolh/i.test(p.tipo) ? Math.max(0, nomeOp(re)(p)) : -1;
const oponenteConjura = (e: any, nome: string, ilhas = 4) => {
  e.por(1, nome, { zona: 'mao' }); for (let i = 0; i < ilhas; i++) e.por(1, 'Island'); e.turno.ativo = 1; M.avancar(e);
  for (let g = 0; !e.pilha.length && e.perg && g < 20; g++) {
    const k = e.perg.j === 1 ? e.perg.ops.findIndex((o: any) => o.a === 'conjurar' && e.objs[o.id].n === nome) : -1;
    M.responder(e, k >= 0 ? k : e.perg.ops.findIndex((o: any) => o.a === 'passar'), (x: any) => x.pilha.length > 0);
  }
  ok(e.pilha.length, 'oponente conjurou ' + nome);
  if (!e.perg) M.avancar(e, (x: any) => !!x.perg);
  for (let g = 0; e.perg && e.perg.j !== 0 && e.pilha.length && g < 10; g++) respE(e, (o: any) => o.a === 'passar');
};

const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const A: any = [0, 'Ornithopter'];
const tesouros = (e: any, j = 0) => fichas(e, j).filter((o: any) => o.n === 'Treasure');
const bears = (e: any, j = 0) => objN(e, j, 'Grizzly Bears');
/** quem o oponente pode pôr para bloquear quando eu ataco com `quem` */
const bloqueadores = (e: any, quem: string[]) => { let r: string[] = []; ate(e, 'atacar'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar');
  andaAte(e, 'principal2', (p: any) => { if (p.tipo !== 'bloquear') return -1; r = p.ops.filter((o: any) => o.a !== 'pronto').map((o: any) => e.objs[o.id ?? o.b ?? o.o]?.n); return p.ops.findIndex((o: any) => o.a === 'pronto'); }); return r; };
const inicioCombate = (e: any, f = (_p: any) => -1) => { andaAte(e, 'inicioCombate', f); M.avancar(e); resolveTudo(e, loga(f)); };

const entra = (e: any, j: number, n: string, f = (_p: any) => -1) => { const o = e.por(j, n); segue(e); resolveTudo(e, loga(f)); return o; };
const temOp = (e: any, a: string, n: string) => !!e.perg && e.perg.ops.some((o: any) => o.a === a && e.objs[o.id]?.n === n);

// ---------- zumbis ----------
prova('Crowded Crypt', '{T}: {B}; criatura sua morre: marcador de cadáver; {4}{B}{B},{T}, sacrifica: um Zumbi 2/2 decaído por marcador', () => {
  const m = cena({ campo: [[0, 'Crowded Crypt']], mao: [[0, 'Carrion Feeder'], A] }); joga(m, 'Carrion Feeder'); ok(noCampo(m, 0).includes('Carrion Feeder'), '{B} paga');
  const e = cena({ campo: [[0, 'Crowded Crypt'], [0, 'Grizzly Bears'], [1, 'Hill Giant'], ...terrenos(6, 0, 'Swamp')], mao: [[0, 'Murder'], [0, 'Murder'], A] }); const c = objN(e, 0, 'Crowded Crypt');
  joga(e, 'Murder', alvoN(e, 'Hill Giant', 1)); igual((c.marc as any).corpse || 0, 0, 'criatura do oponente não conta'); joga(e, 'Murder', alvoN(e, 'Grizzly Bears', 0)); igual((c.marc as any).corpse, 1, '1 cadáver');
  const a = cena({ campo: [[0, 'Crowded Crypt', { obj: { marc: { corpse: 2 } } }], ...terrenos(6, 0, 'Swamp')], mao: [A] }); M.avancar(a); ativa(a, 'Crowded Crypt'); resolveTudo(a);
  const z = fichas(a); igual(z.length, 2, '2 Zumbis'); igual(pt(a, z[0]), [2, 2]); ok(M.temKw(a, z[0], 'decaida'), 'decaído'); ok(naZona(a, 0, 'cemiterio').includes('Crowded Crypt'), 'sacrificada');
});
prova('Shipwreck Marsh', 'entra virado a menos que você controle 2+ outros terrenos; {T}: {U} ou {B}', () => {
  const t = cena({ campo: [[0, 'Wastes']], mao: [[0, 'Shipwreck Marsh']] }); jogaTerreno(t, 'Shipwreck Marsh'); ok(objN(t, 0, 'Shipwreck Marsh').virada, '1 outro terreno: virado');
  const d = cena({ campo: [[0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Shipwreck Marsh']] }); jogaTerreno(d, 'Shipwreck Marsh'); ok(!objN(d, 0, 'Shipwreck Marsh').virada, '2 outros: desvirado');
  for (const n of ['Carrion Feeder', 'Brainstorm']) { const m = cena({ campo: [[0, 'Shipwreck Marsh']], mao: [[0, n], A] }); ok(podeConjurar(m, n), n + ' sai'); ok(!podeConjurar(cena({ campo: [[0, 'Shipwreck Marsh']], mao: [[0, 'Shock'], A] }), 'Shock'), 'não dá {R}'); }
});
prova('Unholy Grotto', '{T}: {C}; {B},{T}: põe o card de Zumbi alvo do seu cemitério no topo do grimório', () => {
  const e = cena({ campo: [[0, 'Unholy Grotto'], [0, 'Swamp']], mao: [A] }); e.por(0, 'Zombie Master', { zona: 'cemiterio' }); e.por(0, 'Grizzly Bears', { zona: 'cemiterio' });
  M.avancar(e); ativa(e, 'Unholy Grotto'); if (e.perg.tipo === 'alvo') { const al = e.perg.ops.map((o: any) => e.objs[o.o]?.n); ok(!al.includes('Grizzly Bears'), 'Urso não é alvo'); }
  resolveTudo(e, alvoN(e, 'Zombie Master')); ok(!naZona(e, 0, 'cemiterio').includes('Zombie Master'), 'saiu do cemitério'); ok(naZona(e, 0, 'cemiterio').includes('Grizzly Bears'), 'Urso fica');
  M.comprar(e, 0, 1); ok(naZona(e, 0, 'mao').includes('Zombie Master'), 'estava no topo');
  const m = cena({ campo: [[0, 'Unholy Grotto']], mao: [[0, 'Sol Ring']] }); joga(m, 'Sol Ring'); ok(noCampo(m, 0).includes('Sol Ring'), '{C} paga');
});
prova('Zombie Master', 'outros Zumbis têm travessia de pântano e "{B}: regenera"', () => {
  const c = cena({ campo: [[0, 'Zombie Master'], [0, 'Realmwalker'], [1, 'Hill Giant'], [1, 'Island']] }); ok(bloqueadores(c, ['Realmwalker']).includes('Hill Giant'), 'sem Pântano: pode bloquear');
  const e = cena({ campo: [[0, 'Zombie Master'], [0, 'Realmwalker'], [1, 'Hill Giant'], [1, 'Swamp']] }); ok(!M.temKw(e, objN(e, 0, 'Zombie Master'), 'caminhadaTerreno'), 'ele mesmo não');
  ok(!bloqueadores(e, ['Realmwalker']).includes('Hill Giant'), 'com Pântano: não pode ser bloqueado'); igual(vida(e, 1), 38);
  const r = cena({ campo: [[0, 'Zombie Master'], [0, 'Realmwalker'], [0, 'Swamp'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt'], A] }); M.avancar(r); ativa(r, 'Realmwalker'); resolveTudo(r);
  conj(r, 'Lightning Bolt'); resolveTudo(r, alvoN(r, 'Realmwalker')); ok(noCampo(r, 0).includes('Realmwalker'), 'regenerou'); ok(objN(r, 0, 'Realmwalker').virada, 'virado pela regeneração');
  const s = cena({ campo: [[0, 'Zombie Master'], [0, 'Swamp']] }); M.avancar(s); ok(!temOp(s, 'ativar', 'Zombie Master'), 'o Mestre não se regenera');
});
prova('Dreadhorde Invasion', 'na sua manutenção: perde 1 e amontoa Zumbis 1; ficha de Zumbi sua com poder 6+ ataca: ganha vínculo', () => {
  const e = cena({ campo: [[0, 'Dreadhorde Invasion']] }); meuProximo(e, 'principal1'); igual(vida(e, 0), 39, 'perdeu 1'); const f = fichas(e); igual(f.length, 1, 'Exército'); igual(pt(e, f[0]), [1, 1], '0/0 com 1 marcador');
  ok((M.dadoDe(e, f[0]).sub || []).includes('Zombie'), 'é Zumbi');
  (f[0].marc as any)['+1/+1'] = 6; f[0].doente = false; ate(e, 'atacar'); atacaCom(e, f[0]); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio()); igual([vida(e, 1), vida(e, 0)], [34, 45], 'poder 6: vínculo de vida');
  const s = cena({ campo: [[0, 'Dreadhorde Invasion']] }); meuProximo(s, 'principal1'); const g = fichas(s)[0]; (g.marc as any)['+1/+1'] = 5; g.doente = false; ate(s, 'atacar'); atacaCom(s, g); fecha(s, 'atacar'); andaAte(s, 'principal2', semBloqueio());
  igual([vida(s, 1), vida(s, 0)], [35, 39], 'poder 5: sem vínculo');
});
prova('Endless Ranks of the Dead', 'na sua manutenção: X Zumbis 2/2, X = metade dos seus Zumbis (para baixo)', () => {
  const e = cena({ campo: [[0, 'Endless Ranks of the Dead'], [0, 'Zombie Master'], [0, 'Realmwalker'], [0, 'Carrion Feeder']] }); semAtacar(e); meuProximo(e, 'compra', semBloqueio());
  const f = fichas(e); igual(f.length, 1, '3 Zumbis: 1 ficha'); igual(pt(e, f[0]), [2, 2]);
  const s = cena({ campo: [[0, 'Endless Ranks of the Dead'], [0, 'Zombie Master'], [0, 'Grizzly Bears']] }); semAtacar(s); meuProximo(s, 'compra', semBloqueio()); igual(fichas(s).length, 0, '1 Zumbi: nada');
});
prova('Open the Graves', 'criatura não-ficha sua morre: Zumbi 2/2 preto', () => {
  const e = cena({ campo: [[0, 'Open the Graves'], [0, 'Grizzly Bears'], [1, 'Hill Giant'], ...terrenos(6, 0, 'Swamp')], mao: [[0, 'Murder'], [0, 'Murder'], A] });
  joga(e, 'Murder', alvoN(e, 'Hill Giant', 1)); igual(fichas(e).length, 0, 'do oponente: nada'); joga(e, 'Murder', alvoN(e, 'Grizzly Bears', 0)); const f = fichas(e); igual(f.length, 1, '1 Zumbi'); igual(pt(e, f[0]), [2, 2]);
});
prova('Rooftop Storm', 'pode pagar {0} no lugar do custo das mágicas de criatura Zumbi que você conjura', () => {
  const e = cena({ campo: [[0, 'Rooftop Storm']], mao: [[0, 'Zombie Master'], [0, 'Grizzly Bears'], A] }); ok(!podeConjurar(e, 'Grizzly Bears'), 'Urso não');
  joga(e, 'Zombie Master'); ok(noCampo(e, 0).includes('Zombie Master'), 'Zumbi sai de graça');
  const c = cena({ campo: [[0, 'Sol Ring']], mao: [[0, 'Zombie Master'], A] }); ok(!podeConjurar(c, 'Zombie Master'), 'controle: sem a Storm não');
});
prova('Lazotep Plating', 'amontoa Zumbis 1; você e suas permanentes ganham antimagia até o fim do turno', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island'], [0, 'Grizzly Bears'], [1, 'Mountain']], mao: [[0, 'Lazotep Plating'], A] }); e.por(1, 'Lightning Bolt', { zona: 'mao' });
  joga(e, 'Lazotep Plating'); const f = fichas(e); igual(f.length, 1, 'Exército'); igual(pt(e, f[0]), [1, 1]); ok(M.temKw(e, bears(e), 'antimagia') && M.temKw(e, objN(e, 0, 'Island'), 'antimagia'), 'permanentes com antimagia');
  e.turno.ativo = 1; (e as any).perg = null; M.avancar(e); igual(e.perg.j, 1); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt');
  if (e.perg && e.perg.tipo === 'alvo') { const al = e.perg.ops.map((o: any) => o.jog !== undefined ? 'j' + o.jog : e.objs[o.o]?.n); ok(!al.includes('j0') && !al.includes('Grizzly Bears') && !al.some((n: string) => /Army|Zombie/.test(n)), 'eu e as minhas não somos alvo: ' + al); }
  if (!e.perg) M.avancar(e); resolveTudo(e, alvoJ(1)); igual([vida(e, 0), vida(e, 1)], [40, 37], 'o único alvo do Bolt dele era ele mesmo'); ok(noCampo(e, 0).includes('Grizzly Bears'));
  const c = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Mountain']], mao: [A] }); c.por(1, 'Lightning Bolt', { zona: 'mao' }); c.turno.ativo = 1; (c as any).perg = null; M.avancar(c); respE(c, (o: any) => o.a === 'conjurar' && c.objs[o.id].n === 'Lightning Bolt');
  ok(c.perg && c.perg.tipo === 'alvo' && c.perg.ops.some((o: any) => o.jog === 0) && c.perg.ops.some((o: any) => c.objs[o.o]?.n === 'Grizzly Bears'), 'controle: sem a Plating eu e o Urso somos alvo');
});
prova('Army of the Damned', 'cria treze Zumbis 2/2 virados; flashback {7}{B}{B}{B}', () => {
  const e = cena({ campo: terrenos(8, 0, 'Swamp'), mao: [[0, 'Army of the Damned'], A] }); joga(e, 'Army of the Damned'); const f = fichas(e); igual(f.length, 13); ok(f.every((o: any) => o.virada), 'viradas'); igual(pt(e, f[0]), [2, 2]);
  const g = cena({ campo: terrenos(10, 0, 'Swamp'), mao: [A] }); g.por(0, 'Army of the Damned', { zona: 'cemiterio' }); joga(g, 'Army of the Damned'); igual(fichas(g).length, 13, 'flashback'); ok(naZona(g, 0, 'exilio').includes('Army of the Damned'), 'exilada');
  const n = cena({ campo: terrenos(9, 0, 'Swamp'), mao: [A] }); n.por(0, 'Army of the Damned', { zona: 'cemiterio' }); ok(!podeConjurar(n, 'Army of the Damned'), 'com 9 não dá o flashback');
});
prova('Distant Melody', 'escolha um tipo de criatura; compra 1 por permanente sua desse tipo', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Island'), [0, 'Zombie Master'], [0, 'Realmwalker'], [0, 'Grizzly Bears'], [1, 'Zombie Master']], mao: [[0, 'Distant Melody'], A] }); const m0 = mao(e);
  joga(e, 'Distant Melody', tipoEsc(/Zombie/)); igual(mao(e) - m0, -1 + 2, '2 Zumbis meus (Mestre e o metamorfo)');
});
prova('Feed the Swarm', 'destrói criatura ou encantamento alvo de oponente; você perde vida igual ao valor de mana dele', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], [1, 'Hill Giant'], [0, 'Grizzly Bears'], [1, 'Sol Ring']], mao: [[0, 'Feed the Swarm'], A] }); M.avancar(e); conj(e, 'Feed the Swarm');
  if (e.perg.tipo === 'alvo') { const al = e.perg.ops.map((o: any) => e.objs[o.o]?.n); ok(!al.includes('Grizzly Bears') && !al.includes('Sol Ring'), 'só criatura/encantamento do oponente: ' + al); }
  resolveTudo(e, alvoN(e, 'Hill Giant', 1)); ok(naZona(e, 1, 'cemiterio').includes('Hill Giant'), 'destruído'); igual(vida(e, 0), 36, 'perde 4 (VM do Gigante)');
  const f = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], [1, 'Howling Moon']], mao: [[0, 'Feed the Swarm'], A] }); joga(f, 'Feed the Swarm', alvoN(f, 'Howling Moon', 1)); ok(naZona(f, 1, 'cemiterio').includes('Howling Moon'), 'encantamento'); igual(vida(f, 0), 37);
});
prova('Zombie Apocalypse', 'volta todos os Zumbis do seu cemitério ao campo virados; depois destrói todos os Humanos', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Swamp'), [0, 'Dragonspeaker Shaman'], [1, 'Dragonspeaker Shaman'], [1, 'Hill Giant']], mao: [[0, 'Zombie Apocalypse'], A] });
  e.por(0, 'Zombie Master', { zona: 'cemiterio' }); e.por(0, 'Grizzly Bears', { zona: 'cemiterio' }); e.por(1, 'Zombie Master', { zona: 'cemiterio' }); joga(e, 'Zombie Apocalypse');
  ok(objN(e, 0, 'Zombie Master') && objN(e, 0, 'Zombie Master').virada, 'Zumbi voltou virado'); ok(naZona(e, 0, 'cemiterio').includes('Grizzly Bears'), 'Urso fica'); ok(naZona(e, 1, 'cemiterio').includes('Zombie Master'), 'o do oponente fica');
  ok(naZona(e, 0, 'cemiterio').includes('Dragonspeaker Shaman') && naZona(e, 1, 'cemiterio').includes('Dragonspeaker Shaman'), 'Humanos destruídos'); ok(noCampo(e, 1).includes('Hill Giant'), 'Gigante fica');
});
prova('Mikaeus, the Unhallowed', 'intimidar; Humano causa dano a você: destrua-o; outras não-Humanas suas +1/+1 e imortal', () => {
  const e = cena({ campo: [[0, 'Mikaeus, the Unhallowed'], [0, 'Grizzly Bears'], [0, 'Dragonspeaker Shaman'], [1, 'Hill Giant'], ...terrenos(3, 0, 'Swamp')], mao: [[0, 'Murder'], A] }); const mk = objN(e, 0, 'Mikaeus, the Unhallowed');
  ok(M.temKw(e, mk, 'intimidar'), 'intimidar'); igual(pt(e, mk), [5, 5], 'ele não'); igual(pt(e, bears(e)), [3, 3], '+1/+1'); igual(pt(e, objN(e, 0, 'Dragonspeaker Shaman')), [2, 2], 'Humano não'); igual(pt(e, objN(e, 1, 'Hill Giant')), [3, 3]);
  ok(M.temKw(e, bears(e), 'imortal') && !M.temKw(e, objN(e, 0, 'Dragonspeaker Shaman'), 'imortal') && !M.temKw(e, mk, 'imortal'), 'imortal só nas outras não-Humanas');
  joga(e, 'Murder', alvoN(e, 'Grizzly Bears', 0)); const b = bears(e); ok(b, 'Urso voltou'); igual(mais1(b), 1, 'com +1/+1'); igual(pt(e, b), [4, 4]);
  const h = cena({ campo: [[1, 'Mikaeus, the Unhallowed'], [0, 'Dragonspeaker Shaman'], [0, 'Grizzly Bears']] }); ataca(h, ['Dragonspeaker Shaman', 'Grizzly Bears']); igual(vida(h, 1), 36, '2 + 2 de dano');
  ok(naZona(h, 0, 'cemiterio').includes('Dragonspeaker Shaman'), 'Humano que causou dano foi destruído'); ok(noCampo(h, 0).includes('Grizzly Bears'), 'Urso não');
});

// ---------- dragões ----------
prova("Dragon's Hoard", 'Dragão seu entra: marcador de ouro; {T}, remove um ouro: compra 1; {T}: uma mana de qualquer cor', () => {
  const m = cena({ campo: [[0, "Dragon's Hoard"]], mao: [[0, 'Carrion Feeder'], A] }); joga(m, 'Carrion Feeder'); ok(noCampo(m, 0).includes('Carrion Feeder'), 'qualquer cor');
  const e = cena({ campo: [[0, "Dragon's Hoard"]], mao: [A] }); const h = objN(e, 0, "Dragon's Hoard"); M.avancar(e); ok(!temOp(e, 'ativar', "Dragon's Hoard"), 'sem ouro não compra');
  entra(e, 0, 'Grizzly Bears'); igual((h.marc as any).gold || 0, 0, 'Urso: nada'); entra(e, 1, 'Balefire Dragon'); igual((h.marc as any).gold || 0, 0, 'Dragão do oponente: nada'); entra(e, 0, 'Balefire Dragon'); igual((h.marc as any).gold, 1, 'ouro');
  const m0 = mao(e); ativa(e, "Dragon's Hoard"); resolveTudo(e); igual(mao(e) - m0, 1, 'comprou'); igual((h.marc as any).gold || 0, 0, 'gastou o ouro'); ok(h.virada, 'virou');
});
prova('Mox Jasper', '{T}: uma mana de qualquer cor, só se você controla um Dragão', () => {
  const c = cena({ campo: [[0, 'Mox Jasper'], [1, 'Balefire Dragon']], mao: [[0, 'Carrion Feeder'], A] }); ok(!podeConjurar(c, 'Carrion Feeder'), 'sem Dragão meu não');
  const e = cena({ campo: [[0, 'Mox Jasper'], [0, 'Balefire Dragon']], mao: [[0, 'Carrion Feeder'], A] }); joga(e, 'Carrion Feeder'); ok(noCampo(e, 0).includes('Carrion Feeder'), 'com Dragão paga'); ok(objN(e, 0, 'Mox Jasper').virada);
});
prova('Haven of the Spirit Dragon', '{T}: {C}; {T}: qualquer cor só para mágica de criatura Dragão; {2},{T}, sacrifica: Dragão (ou Ugin) do cemitério para a mão', () => {
  const e = cena({ campo: [[0, 'Haven of the Spirit Dragon'], [0, 'Mountain'], [0, 'Mountain'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Scourge of Valkas'], A] }); ok(podeConjurar(e, 'Scourge of Valkas'), 'dá o 3º {R} do Dragão');
  const c = cena({ campo: [[0, 'Wastes'], [0, 'Mountain'], [0, 'Mountain'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Scourge of Valkas'], A] }); ok(!podeConjurar(c, 'Scourge of Valkas'), 'controle: sem o Haven não');
  const n = cena({ campo: [[0, 'Haven of the Spirit Dragon'], ...terrenos(3, 0, 'Wastes')], mao: [[0, 'Hill Giant'], [0, 'Sol Ring'], A] }); ok(!podeConjurar(n, 'Hill Giant'), 'não-Dragão não recebe a cor'); ok(podeConjurar(n, 'Sol Ring'), '{C}');
  const r = cena({ campo: [[0, 'Haven of the Spirit Dragon'], [0, 'Wastes'], [0, 'Wastes']], mao: [A] }); r.por(0, 'Balefire Dragon', { zona: 'cemiterio' }); r.por(0, 'Grizzly Bears', { zona: 'cemiterio' });
  M.avancar(r); ativa(r, 'Haven of the Spirit Dragon'); if (r.perg.tipo === 'alvo') ok(!r.perg.ops.some((o: any) => r.objs[o.o]?.n === 'Grizzly Bears'), 'Urso não é alvo');
  resolveTudo(r, alvoN(r, 'Balefire Dragon')); ok(naZona(r, 0, 'mao').includes('Balefire Dragon'), 'Dragão na mão'); ok(naZona(r, 0, 'cemiterio').includes('Haven of the Spirit Dragon'), 'sacrificado');
});
prova('Reflecting Pool', '{T}: uma mana de qualquer tipo que um terreno seu poderia produzir', () => {
  const e = cena({ campo: [[0, 'Reflecting Pool'], [0, 'Forest', { virada: true }], [0, 'Wastes']], mao: [[0, 'Grizzly Bears'], A] }); joga(e, 'Grizzly Bears'); ok(noCampo(e, 0).includes('Grizzly Bears'), 'dá {G} (a Floresta, mesmo virada, poderia)');
  const c = cena({ campo: [[0, 'Reflecting Pool'], [0, 'Wastes'], [1, 'Forest']], mao: [[0, 'Grizzly Bears'], [0, 'Mind Stone'], A] }); ok(!podeConjurar(c, 'Grizzly Bears'), 'sem Floresta minha não dá {G}'); ok(podeConjurar(c, 'Mind Stone'), 'dá {C} (Wastes)');
});
reprovada('Secluded Courtyard', 'ao entrar escolha um tipo; {T}: {C}; {T}: qualquer cor só para mágica de criatura do tipo ou habilidade de criatura do tipo', 'a mana colorida não paga habilidade de criatura do tipo escolhido: com o Courtyard (Dragão) o {R} da Scourge of Valkas não é oferecido', () => {
  const e = cena({ campo: [[0, 'Wastes']], mao: [[0, 'Secluded Courtyard'], [0, 'Grizzly Bears'], [0, 'Llanowar Elves']] }); jogaTerreno(e, 'Secluded Courtyard', tipoEsc(/Bear/)); igual(objN(e, 0, 'Secluded Courtyard').escolha, { tipo: 'Bear' });
  ok(!podeConjurar(e, 'Llanowar Elves'), 'Elfo não'); joga(e, 'Grizzly Bears'); ok(noCampo(e, 0).includes('Grizzly Bears'), 'Urso pago com a cor');
  const a = cena({ campo: [[0, 'Scourge of Valkas']], mao: [[0, 'Secluded Courtyard'], [0, 'Shock'], A] }); jogaTerreno(a, 'Secluded Courtyard', tipoEsc(/Dragon/)); igual(objN(a, 0, 'Secluded Courtyard').escolha, { tipo: 'Dragon' });
  ok(!podeConjurar(a, 'Shock'), 'Shock não recebe a cor'); ativa(a, 'Scourge of Valkas'); resolveTudo(a); igual(pt(a, objN(a, 0, 'Scourge of Valkas')), [5, 4], 'pagou o {R} da habilidade do Dragão');
  const m = cena({ campo: [[0, 'Secluded Courtyard']], mao: [[0, 'Sol Ring']] }); joga(m, 'Sol Ring'); ok(noCampo(m, 0).includes('Sol Ring'), '{C}');
});
prova("Ziatora's Proving Ground", 'Pântano Montanha Floresta ({B}, {R} ou {G}); entra virado; reciclar {3}', () => {
  const t = cena({ mao: [[0, "Ziatora's Proving Ground"]] }); jogaTerreno(t, "Ziatora's Proving Ground"); ok(objN(t, 0, "Ziatora's Proving Ground").virada, 'entra virado');
  for (const n of ['Carrion Feeder', 'Shock', 'Llanowar Elves']) { const m = cena({ campo: [[0, "Ziatora's Proving Ground"]], mao: [[0, n], A] }); ok(podeConjurar(m, n), n + ' sai'); }
  ok(!podeConjurar(cena({ campo: [[0, "Ziatora's Proving Ground"]], mao: [[0, 'Brainstorm'], A] }), 'Brainstorm'), 'não dá {U}');
  const c = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, "Ziatora's Proving Ground"], A] }); M.avancar(c); const k = c.perg.ops.findIndex((o: any) => c.objs[o.id]?.n === "Ziatora's Proving Ground" && o.a !== 'terreno'); ok(k >= 0, 'reciclar oferecido: ' + JSON.stringify(c.perg.ops));
  const m0 = mao(c); M.responder(c, k); resolveTudo(c); ok(naZona(c, 0, 'cemiterio').includes("Ziatora's Proving Ground"), 'descartado'); igual(mao(c) - m0, 0, 'saiu 1, comprou 1'); igual(c.campo.filter((i: number) => c.objs[i].virada).length, 3, 'pagou {3}');
});
prova('Atarka, World Render', 'voar, atropelar; Dragão seu ataca: ganha golpe duplo', () => {
  const e = cena({ campo: [[0, 'Atarka, World Render'], [0, 'Grizzly Bears']] }); const a = objN(e, 0, 'Atarka, World Render'); ok(M.temKw(e, a, 'voar') && M.temKw(e, a, 'atropelar'), 'voar e atropelar'); ok(!M.temKw(e, a, 'golpeDuplo'), 'parada não');
  ataca(e, ['Atarka, World Render', 'Grizzly Bears']); igual(vida(e, 1), 40 - 12 - 2, 'Atarka bate duas vezes; o Urso uma');
});
prova('Balefire Dragon', 'voar; causa dano de combate a jogador: o mesmo tanto em cada criatura dele', () => {
  const e = cena({ campo: [[0, 'Balefire Dragon'], [0, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Serra Angel']] }); ok(M.temKw(e, objN(e, 0, 'Balefire Dragon'), 'voar'), 'voar');
  ataca(e, ['Balefire Dragon']); igual(vida(e, 1), 34); ok(naZona(e, 1, 'cemiterio').includes('Hill Giant') && naZona(e, 1, 'cemiterio').includes('Serra Angel'), '6 em cada criatura dele'); ok(noCampo(e, 0).includes('Grizzly Bears'), 'as minhas não');
});
prova('Dragonlord Dromoka', 'não pode ser anulada; voar, vínculo; seus oponentes não conjuram mágicas no seu turno', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Plains'], ...terrenos(4, 0, 'Wastes'), [1, 'Island'], [1, 'Island']], mao: [[0, 'Dragonlord Dromoka']] }); e.por(1, 'Counterspell', { zona: 'mao' }); M.avancar(e); conj(e, 'Dragonlord Dromoka');
  if (e.perg && e.perg.j === 1 && e.perg.ops.some((o: any) => o.a === 'conjurar')) respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Counterspell'); resolveTudo(e);
  const d = objN(e, 0, 'Dragonlord Dromoka'); ok(d, 'não foi anulada'); ok(M.temKw(e, d, 'voar') && M.temKw(e, d, 'vinculoVida'), 'voar e vínculo');
  const c = cena({ campo: [[0, 'Wastes'], [1, 'Island']], mao: [[0, 'Sol Ring']] }); c.por(1, 'Brainstorm', { zona: 'mao' }); M.avancar(c); conj(c, 'Sol Ring'); ok(c.perg && c.perg.j === 1 && temOp(c, 'conjurar', 'Brainstorm'), 'controle: sem Dromoka o oponente responde');
  const f = cena({ campo: [[0, 'Dragonlord Dromoka'], [0, 'Wastes'], [1, 'Island']], mao: [[0, 'Sol Ring']] }); f.por(1, 'Brainstorm', { zona: 'mao' }); M.avancar(f); conj(f, 'Sol Ring'); ok(!(f.perg && f.perg.j === 1 && temOp(f, 'conjurar', 'Brainstorm')), 'com Dromoka não responde');
  resolveTudo(f); ok(noCampo(f, 0).includes('Sol Ring')); igual(mao(f, 1), 1, 'Brainstorm ficou na mão');
});
for (const [n, q] of [["Dragonlord's Servant", 1], ['Dragonspeaker Shaman', 2]] as [string, number][]) prova(n, `mágicas de Dragão que você conjura custam {${q}} a menos`, () => {
  const e = cena({ campo: [[0, n], ...terrenos(5 - q, 0, 'Mountain')], mao: [[0, 'Scourge of Valkas'], A] }); ok(podeConjurar(e, 'Scourge of Valkas'), `Scourge ({2}{R}{R}{R}) com ${5 - q} Montanhas`);
  const c = cena({ campo: [[0, n], ...terrenos(4 - q, 0, 'Mountain')], mao: [[0, 'Scourge of Valkas'], A] }); ok(!podeConjurar(c, 'Scourge of Valkas'), 'com uma a menos não');
  const h = cena({ campo: [[0, n], ...terrenos(3, 0, 'Mountain')], mao: [[0, 'Hill Giant'], A] }); ok(!podeConjurar(h, 'Hill Giant'), 'não-Dragão sem desconto');
  const o = cena({ campo: [[1, n], ...terrenos(4, 0, 'Mountain')], mao: [[0, 'Scourge of Valkas'], A] }); ok(!podeConjurar(o, 'Scourge of Valkas'), 'o do oponente não me ajuda');
});
prova('Lathliss, Dragon Queen', 'voar; outro Dragão não-ficha seu entra: Dragão 5/5 vermelho com voar; {1}{R}: seus Dragões +1/+0', () => {
  const e = cena({ campo: [[0, 'Lathliss, Dragon Queen'], [0, 'Grizzly Bears'], [0, 'Mountain'], [0, 'Mountain']], mao: [A] }); const l = objN(e, 0, 'Lathliss, Dragon Queen'); ok(M.temKw(e, l, 'voar'), 'voar'); M.avancar(e);
  entra(e, 0, 'Grizzly Bears'); igual(fichas(e).length, 0, 'Urso: nada'); entra(e, 0, 'Balefire Dragon'); const f = fichas(e); igual(f.length, 1, '1 ficha (a ficha não dispara de novo)'); igual(pt(e, f[0]), [5, 5]); ok(M.temKw(e, f[0], 'voar'), 'voar');
  ativa(e, 'Lathliss, Dragon Queen'); resolveTudo(e); igual([pt(e, l), pt(e, f[0]), pt(e, objN(e, 0, 'Balefire Dragon')), pt(e, bears(e))], [[7, 6], [6, 5], [7, 6], [2, 2]], 'Dragões +1/+0');
});
reprovada('Savage Ventmaw', 'voar; ataca: {R}{R}{R}{G}{G}{G}, e essa mana não se perde até o fim do turno', 'a mana chega à 2ª principal (reserva R3 G3), mas Hill Giant e Grizzly Bears não aparecem para conjurar com ela', () => {
  const e = cena({ campo: [[0, 'Savage Ventmaw']], mao: [[0, 'Hill Giant'], [0, 'Grizzly Bears'], A] }); ok(M.temKw(e, objN(e, 0, 'Savage Ventmaw'), 'voar'), 'voar'); ataca(e, ['Savage Ventmaw']); igual(vida(e, 1), 36);
  igual(e.turno.passo, 'principal2'); igual([e.jogs[0].reserva.R, e.jogs[0].reserva.G], [3, 3], 'a mana chega na 2ª principal'); joga(e, 'Hill Giant'); joga(e, 'Grizzly Bears'); ok(noCampo(e, 0).includes('Hill Giant') && noCampo(e, 0).includes('Grizzly Bears'), 'pagou as duas');
});
prova('Scourge of Valkas', 'voar; ele ou outro Dragão seu entra: X de dano em qualquer alvo (X = seus Dragões); {R}: +1/+0', () => {
  const e = cena({ campo: terrenos(6, 0, 'Mountain'), mao: [[0, 'Scourge of Valkas'], A] }); joga(e, 'Scourge of Valkas', alvoJ(1)); const s = objN(e, 0, 'Scourge of Valkas'); ok(M.temKw(e, s, 'voar'), 'voar'); igual(vida(e, 1), 39, '1 Dragão: 1');
  entra(e, 0, 'Balefire Dragon', alvoJ(1)); igual(vida(e, 1), 37, '2 Dragões: 2'); entra(e, 0, 'Grizzly Bears', alvoJ(1)); igual(vida(e, 1), 37, 'Urso: nada');
  ativa(e, 'Scourge of Valkas'); resolveTudo(e); igual(pt(e, s), [5, 4], '{R}: +1/+0');
});
prova('Terror of the Peaks', 'voar; mágica de oponente que mira ele custa 3 de vida a mais; outra criatura sua entra: dano igual ao poder dela em qualquer alvo', () => {
  const e = cena({ campo: [[0, 'Terror of the Peaks'], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears'], A] }); ok(M.temKw(e, objN(e, 0, 'Terror of the Peaks'), 'voar'), 'voar');
  joga(e, 'Grizzly Bears', alvoJ(1)); igual(vida(e, 1), 38, 'poder 2: 2 de dano'); entra(e, 1, 'Hill Giant', alvoJ(1)); igual(vida(e, 1), 38, 'criatura do oponente: nada');
  const o = cena({ campo: [[1, 'Terror of the Peaks'], [1, 'Grizzly Bears'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt'], [0, 'Lightning Bolt'], A] });
  joga(o, 'Lightning Bolt', alvoN(o, 'Grizzly Bears', 1)); igual(vida(o, 0), 40, 'mirando outra: sem custo'); joga(o, 'Lightning Bolt', alvoN(o, 'Terror of the Peaks', 1)); igual(vida(o, 0), 37, 'mirando o Terror: 3 de vida');
  igual(objN(o, 1, 'Terror of the Peaks').dano, 3);
});
prova('Silumgar, the Drifting Death', 'voar, antimagia; Dragão seu ataca: criaturas do defensor −1/−1 até o fim do turno', () => {
  const e = cena({ campo: [[0, 'Silumgar, the Drifting Death'], [0, 'Grizzly Bears'], [1, 'Llanowar Elves'], [1, 'Hill Giant']] }); const s = objN(e, 0, 'Silumgar, the Drifting Death'); ok(M.temKw(e, s, 'voar') && M.temKw(e, s, 'antimagia'), 'voar e antimagia');
  ate(e, 'atacar'); atacaCom(e, s); M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'pronto'), (x: any) => x.turno.passo !== 'atacantes'); resolveTudo(e);
  ok(naZona(e, 1, 'cemiterio').includes('Llanowar Elves'), '1/1 morre'); igual(pt(e, objN(e, 1, 'Hill Giant')), [2, 2], '−1/−1'); igual(pt(e, bears(e)), [2, 2], 'as minhas não');
  const c = cena({ campo: [[0, 'Silumgar, the Drifting Death'], [0, 'Grizzly Bears'], [1, 'Llanowar Elves']] }); ate(c, 'atacar'); atacaCom(c, bears(c)); M.responder(c, c.perg.ops.findIndex((o: any) => o.a === 'pronto'), (x: any) => x.turno.passo !== 'atacantes'); resolveTudo(c);
  ok(noCampo(c, 1).includes('Llanowar Elves'), 'Urso atacando não dispara');
});
prova('Old Gnawbone', 'voar; criatura sua causa dano de combate a jogador: cria esse tanto de Tesouros', () => {
  const e = cena({ campo: [[0, 'Old Gnawbone'], [0, 'Grizzly Bears']] }); ok(M.temKw(e, objN(e, 0, 'Old Gnawbone'), 'voar'), 'voar'); ataca(e, ['Grizzly Bears']); igual(tesouros(e).length, 2, '2 de dano: 2 Tesouros');
  const f = cena({ campo: [[0, 'Old Gnawbone']] }); ataca(f, ['Old Gnawbone']); igual(tesouros(f).length, 7, '7 de dano: 7 Tesouros');
});
