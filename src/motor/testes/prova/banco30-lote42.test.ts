// src/motor/testes/prova/banco30-lote42.test.ts — T69 lote 42: banco de 30 por frequência (dragões: Bladewing the Risen, Miirym, Morophon, Ramos,
// Rith, Twinflame Tyrant, Two-Headed Hellkite, Utvara Hellkite, Tiamat, Ureni, Klauth, Sarkhan Soul Aflame, Rivaz of the Claw, Dracogenesis,
// Dragon Tempest, Garruk's Uprising, Temur Ascendancy, Sarkhan's Triumph, Sarkhan Unbroken, Crux of Fate; vampiros: Bloodghast, Bloodline
// Necromancer, Dusk Legion Zealot, Martyr of Dusk, Elenda's Hierophant, Nighthawk Scavenger, Master of Dark Rites, Crossway Troublemakers).
// O esperado vem do texto Oracle (cards-db.js), não do banco/cartas. O grimório da cena é só Wastes (terreno básico).
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1. Dragão "de apoio": Balefire Dragon (6/6 voar), Scourge of Valkas, Realmwalker.
import { appendFileSync } from 'node:fs';
import { prova, reprovada, cena, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar } from './ajuda';
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const LOG = process.env.LOG42;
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
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const modos = (...ms: number[]) => (p: any) => { if (p.tipo !== 'modo') return -1; const k = p.ops.findIndex((o: any) => ms.includes(o.m)); return k >= 0 ? k : p.ops.findIndex((o: any) => o.a === 'pronto'); };
const BD = 'Balefire Dragon', SV = 'Scourge of Valkas';
const quantos = (e: any, j: number, n: string) => noCampo(e, j).filter((x: string) => x === n).length;
const restrita = (e: any, j = 0) => (e.jogs[j].restrita || []).reduce((s: number, x: any) => s + Object.values(x.m as any).reduce((a: any, b: any) => a + (+b || 0), 0), 0);
/** habilidade de mana com escolha (sacrificar): responde sem deixar a etapa andar e escolhe quem sai */
const manaEsc = (e: any, n: string, quem: string) => {
  M.avancar(e); const k = e.perg.ops.findIndex((o: any) => o.a === 'manaEsc' && e.objs[o.id].n === n); ok(k >= 0, 'manaEsc de ' + n + ' não oferecido');
  M.responder(e, k, () => true); for (let g = 0; e.perg && e.perg.tipo !== 'acao' && g < 5; g++) M.responder(e, Math.max(0, pega(e, quem)(e.perg)), () => true);
};
const cores5: any[] = [[0, 'Plains'], [0, 'Island'], [0, 'Swamp'], [0, 'Mountain'], [0, 'Forest']];

// ---------- dragões ----------
prova('Bladewing the Risen', 'voar; entra: pode voltar um card de permanente Dragão do seu cemitério ao campo; {B}{R}: criaturas Dragão +1/+1', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], ...terrenos(5, 0, 'Mountain')], mao: [[0, 'Bladewing the Risen'], A] }); noCemit(e, BD); noCemit(e, 'Grizzly Bears'); let viuUrso = false;
  joga(e, 'Bladewing the Risen', (p: any) => { if (p.tipo === 'alvo' && p.ops.some((o: any) => e.objs[o.o]?.n === 'Grizzly Bears')) viuUrso = true; return ou(sim, alvoN(e, BD))(p); });
  ok(!viuUrso, 'Urso não é alvo'); ok(objN(e, 0, BD), 'Dragão voltou ao campo'); ok(M.temKw(e, objN(e, 0, 'Bladewing the Risen'), 'voar'), 'voar'); ok(naZona(e, 0, 'cemiterio').includes('Grizzly Bears'));
  const a = cena({ campo: [[0, 'Bladewing the Risen'], [0, 'Grizzly Bears'], [1, BD], [0, 'Swamp'], [0, 'Mountain']], mao: [A] }); M.avancar(a); ativa(a, 'Bladewing the Risen'); resolveTudo(a);
  igual([pt(a, objN(a, 0, 'Bladewing the Risen')), pt(a, objN(a, 1, BD)), pt(a, bears(a))], [[5, 5], [7, 7], [2, 2]], 'todos os Dragões (até o do oponente) +1/+1');
});
prova('Miirym, Sentinel Wyrm', 'voar, resguardo {2}; outro Dragão não-ficha seu entra: cria uma cópia dele, que não é lendária', () => {
  const e = cena({ campo: [[0, 'Miirym, Sentinel Wyrm']], mao: [A] }); const m = objN(e, 0, 'Miirym, Sentinel Wyrm'); ok(M.temKw(e, m, 'voar') && M.temKw(e, m, 'resguardo'), 'voar e resguardo'); M.avancar(e);
  entra(e, 0, 'Grizzly Bears'); igual(fichas(e).length, 0, 'Urso: nada'); entra(e, 1, BD); igual(fichas(e).length, 0, 'Dragão do oponente: nada');
  entra(e, 0, BD); const f = fichas(e); igual(f.length, 1, '1 cópia (a ficha não dispara de novo)'); igual(f[0].n, BD); igual(pt(e, f[0]), [6, 6]); ok(M.temKw(e, f[0], 'voar'), 'cópia com voar');
  const l = cena({ campo: [[0, 'Miirym, Sentinel Wyrm']], mao: [A] }); M.avancar(l); entra(l, 0, 'Atarka, World Render'); igual(quantos(l, 0, 'Atarka, World Render'), 2, 'a cópia não é lendária: as duas ficam');
  ok(!(M.dadoDe(l, fichas(l)[0]).super || []).includes('Legendary'), 'ficha sem o supertipo lendário');
});
prova('Morophon, the Boundless', 'metamorfo; ao entrar escolha um tipo; mágicas do tipo custam {W}{U}{B}{R}{G} a menos (só o colorido); outras criaturas suas do tipo +1/+1', () => {
  const e = cena({ campo: [...terrenos(7, 0, 'Wastes'), [0, BD], [0, 'Grizzly Bears'], [1, BD]], mao: [[0, 'Morophon, the Boundless'], A] }); joga(e, 'Morophon, the Boundless', tipoEsc(/Dragon/));
  const m = objN(e, 0, 'Morophon, the Boundless'); igual(m.escolha, { tipo: 'Dragon' }); igual([pt(e, m), pt(e, objN(e, 0, BD)), pt(e, bears(e)), pt(e, objN(e, 1, BD))], [[6, 6], [7, 7], [2, 2], [6, 6]], 'só os meus outros Dragões');
  const M0: any = [0, 'Morophon, the Boundless', { obj: { escolha: { tipo: 'Dragon' } } }];
  const com = (ts: any[], n: string) => podeConjurar(cena({ campo: [M0, ...ts], mao: [[0, n], A] }), n);
  ok(com([...terrenos(2), ...terrenos(2, 0, 'Wastes')], SV), 'Scourge ({2}{R}{R}{R}) sai por {2}{R}{R}'); ok(!com([...terrenos(2), ...terrenos(1, 0, 'Wastes')], SV), 'com 3 terrenos não'); ok(!com([...terrenos(1), ...terrenos(3, 0, 'Wastes')], SV), 'tira um {R} só: 1 Montanha não basta');
  ok(com([...terrenos(1), ...terrenos(5, 0, 'Wastes')], BD), 'Balefire ({5}{R}{R}) por {5}{R}'); ok(!com([...terrenos(1), ...terrenos(4, 0, 'Wastes')], BD), 'o genérico não baixa: 5 terrenos não pagam');
  ok(com([[0, 'Swamp'], [0, 'Mountain'], ...terrenos(3, 0, 'Wastes')], 'Bladewing the Risen'), 'Bladewing ({3}{B}{B}{R}{R}) por {3}{B}{R}');
  ok(!podeConjurar(cena({ campo: [M0, ...terrenos(3, 0, 'Wastes')], mao: [[0, 'Hill Giant'], A] }), 'Hill Giant'), 'não-Dragão sem desconto');
});
prova('Ramos, Dragon Engine', 'voar; você conjura mágica: +1/+1 por cor dela; remove cinco +1/+1: {W}{W}{U}{U}{B}{B}{R}{R}{G}{G}, uma vez por turno', () => {
  const e = cena({ campo: [[0, 'Ramos, Dragon Engine'], [0, 'Forest'], [0, 'Forest'], [0, 'Swamp'], [0, 'Swamp'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Grizzly Bears'], [0, 'Sol Ring'], [0, 'Terminate'], A] }); const r = objN(e, 0, 'Ramos, Dragon Engine');
  ok(M.temKw(e, r, 'voar'), 'voar'); joga(e, 'Sol Ring'); igual(mais1(r), 0, 'incolor: nada'); joga(e, 'Grizzly Bears'); igual(mais1(r), 1, 'verde: 1'); joga(e, 'Terminate', alvoN(e, 'Grizzly Bears')); igual(mais1(r), 3, 'preta e vermelha: +2');
  const m = cena({ campo: [[0, 'Ramos, Dragon Engine', { obj: { marc: { '+1/+1': 10 } } }]], mao: [[0, 'Bladewing the Risen'], A] }); const rm = objN(m, 0, 'Ramos, Dragon Engine'); const temMana = (x: any) => { if (!x.perg) M.avancar(x); return x.perg.ops.some((o: any) => /^mana/.test(o.a) && x.objs[o.id]?.n === 'Ramos, Dragon Engine'); };
  ok(temMana(m), 'com 10 marcadores a mana é oferecida'); manaEsc(m, 'Ramos, Dragon Engine', ''); igual(mais1(rm), 5, 'tirou cinco'); igual(m.jogs[0].reserva, { W: 2, U: 2, B: 2, R: 2, G: 2, C: 0 }, 'duas de cada cor');
  ok(!temMana(m), 'só uma vez por turno (ainda com 5 marcadores)'); joga(m, 'Bladewing the Risen'); ok(noCampo(m, 0).includes('Bladewing the Risen'), 'pagou {3}{B}{B}{R}{R} com a mana do Ramos');
  const c = cena({ campo: [[0, 'Ramos, Dragon Engine', { obj: { marc: { '+1/+1': 4 } } }]], mao: [A] }); ok(!temMana(c), 'com 4 marcadores não');
});
prova('Rith, Liberated Primeval', 'voar, resguardo {2}; outros Dragões seus têm resguardo {2}; no seu passo final, se criatura de oponente levou dano em excesso: Dragão 4/4 vermelho com voar', () => {
  const e = cena({ campo: [[0, 'Rith, Liberated Primeval'], [0, BD], [0, 'Grizzly Bears'], [1, BD], [1, 'Grizzly Bears'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt'], A] }); const r = objN(e, 0, 'Rith, Liberated Primeval');
  ok(M.temKw(e, r, 'voar') && M.temKw(e, r, 'resguardo'), 'voar e resguardo'); ok(M.temKw(e, objN(e, 0, BD), 'resguardo'), 'meu Dragão com resguardo'); ok(!M.temKw(e, bears(e), 'resguardo') && !M.temKw(e, objN(e, 1, BD), 'resguardo'), 'Urso e Dragão do oponente não');
  joga(e, 'Lightning Bolt', alvoN(e, 'Grizzly Bears', 1)); semAtacar(e); passoFinal(e); const f = fichas(e); igual(f.length, 1, '3 de dano no 2/2: excesso'); igual(pt(e, f[0]), [4, 4]); ok(M.temKw(e, f[0], 'voar'), 'voar'); igual(M.coresEntre(e, [f[0]]), ['R'], 'vermelho');
  ok((M.dadoDe(e, f[0]).sub || []).includes('Dragon'), 'Dragão');
  const c = cena({ campo: [[0, 'Rith, Liberated Primeval'], [1, 'Hill Giant'], [0, 'Mountain']], mao: [[0, 'Lightning Bolt'], A] }); joga(c, 'Lightning Bolt', alvoN(c, 'Hill Giant', 1)); semAtacar(c); passoFinal(c); igual(fichas(c).length, 0, '3 no 3/3: sem excesso');
});
prova('Twinflame Tyrant', 'voar; fonte sua causaria dano a oponente ou permanente de oponente: causa o dobro', () => {
  const e = cena({ campo: [[0, 'Twinflame Tyrant'], [0, 'Grizzly Bears'], [1, 'Serra Angel'], ...terrenos(3)], mao: [[0, 'Lightning Bolt'], [0, 'Lightning Bolt'], [0, 'Lightning Bolt'], A] }); ok(M.temKw(e, objN(e, 0, 'Twinflame Tyrant'), 'voar'), 'voar');
  joga(e, 'Lightning Bolt', alvoJ(1)); igual(vida(e, 1), 34, 'Bolt: 6'); joga(e, 'Lightning Bolt', alvoJ(0)); igual(vida(e, 0), 37, 'em mim: 3'); joga(e, 'Lightning Bolt', alvoN(e, 'Serra Angel', 1)); ok(naZona(e, 1, 'cemiterio').includes('Serra Angel'), '6 no Anjo 4/4');
  ataca(e, ['Grizzly Bears']); igual(vida(e, 1), 30, 'combate: 4');
});
prova('Two-Headed Hellkite', 'voar, ameaçar, ímpeto; ataca: compra duas', () => {
  const e = cena({ campo: [[0, 'Two-Headed Hellkite']] }); const h = objN(e, 0, 'Two-Headed Hellkite'); ok(M.temKw(e, h, 'voar') && M.temKw(e, h, 'ameaca') && M.temKw(e, h, 'pressa'), 'voar, ameaçar, ímpeto');
  const m0 = mao(e); ataca(e, ['Two-Headed Hellkite']); igual(mao(e) - m0, 2, 'comprou 2'); igual(vida(e, 1), 35);
});
prova('Utvara Hellkite', 'voar; Dragão seu ataca: Dragão 6/6 vermelho com voar', () => {
  const e = cena({ campo: [[0, 'Utvara Hellkite'], [0, BD], [0, 'Grizzly Bears']] }); ok(M.temKw(e, objN(e, 0, 'Utvara Hellkite'), 'voar'), 'voar'); ataca(e, ['Utvara Hellkite', BD, 'Grizzly Bears']);
  const f = fichas(e); igual(f.length, 2, '2 Dragões atacaram: 2 fichas'); igual(pt(e, f[0]), [6, 6]); ok(M.temKw(e, f[0], 'voar'), 'voar'); igual(M.coresEntre(e, [f[0]]), ['R']); igual(vida(e, 1), 40 - 14);
  const c = cena({ campo: [[0, 'Utvara Hellkite'], [0, 'Grizzly Bears']] }); ataca(c, ['Grizzly Bears']); igual(fichas(c).length, 0, 'Urso atacando: nada');
});
prova('Tiamat', 'voar; entra, se foi conjurada: busca até cinco cards de Dragão de nomes diferentes (não Tiamat) para a mão', () => {
  const e = cena({ campo: [...cores5, [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Tiamat']] }); for (const n of [BD, BD, SV, 'Hill Giant', 'Tiamat', 'Atarka, World Render']) noGrim(e, n);
  joga(e, 'Tiamat', loga((p: any) => p.tipo === 'talvez' ? 0 : -1)); ok(M.temKw(e, objN(e, 0, 'Tiamat'), 'voar'), 'voar'); igual(naZona(e, 0, 'mao').sort(), ['Atarka, World Render', BD, SV].sort(), 'um de cada nome, sem Tiamat e sem o Gigante');
  const s = cena({ mao: [A] }); noGrim(s, BD); M.avancar(s); entra(s, 0, 'Tiamat'); igual(naZona(s, 0, 'mao'), ['Ornithopter'], 'sem conjurar: não busca');
});
prova('Ureni of the Unwritten', 'voar, atropelar; entra ou ataca: olha as 8 do topo, pode pôr uma criatura Dragão no campo, o resto vai ao fundo', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Island'], [0, 'Mountain'], ...terrenos(4, 0, 'Wastes')], mao: [[0, 'Ureni of the Unwritten']] }); noGrim(e, BD); noGrim(e, 'Hill Giant'); const g0 = e.jogs[0].zonas.grimorio.length;
  joga(e, 'Ureni of the Unwritten', ou(pega(e, BD), sim)); const u = objN(e, 0, 'Ureni of the Unwritten'); ok(M.temKw(e, u, 'voar') && M.temKw(e, u, 'atropelar'), 'voar e atropelar'); ok(objN(e, 0, BD), 'Dragão entrou'); ok(!noCampo(e, 0).includes('Hill Giant'), 'Gigante não');
  igual(e.jogs[0].zonas.grimorio.length, g0 - 1, 'o resto fica no grimório'); igual(naZona(e, 0, 'grimorio').slice(0, 7).concat(naZona(e, 0, 'grimorio').slice(-7)).filter((n: string) => n === 'Hill Giant').length, 1, 'Gigante numa das pontas (fundo)');
  const a = cena({ campo: [[0, 'Ureni of the Unwritten']] }); noGrim(a, SV); ataca(a, ['Ureni of the Unwritten'], ou(pega(a, SV), sim, alvoJ(1))); ok(objN(a, 0, SV), 'ao atacar também');
  const n = cena({ campo: [[0, 'Ureni of the Unwritten']] }); noGrim(n, 'Hill Giant'); ataca(n, ['Ureni of the Unwritten'], sim); ok(!noCampo(n, 0).includes('Hill Giant'), 'sem Dragão nas 8: nada entra');
});
reprovada('Klauth, Unrivaled Ancient', 'voar, ímpeto; ataca: X manas em qualquer combinação de cores (X = poder total dos atacantes), só para mágicas, não se perde até o fim do turno', 'as 6 manas ficam guardadas até a 2ª principal (restrita), mas Hill Giant e Shock não aparecem para conjurar com elas (mesma família da Savage Ventmaw); e a mana sai toda de uma cor só, não em qualquer combinação', () => {
  const monta = (m: string[]) => cena({ campo: [[0, 'Klauth, Unrivaled Ancient'], [0, 'Grizzly Bears']], mao: [...m.map(n => [0, n]), A] });
  const e = monta(['Hill Giant', 'Shock', 'Shock']); const k = objN(e, 0, 'Klauth, Unrivaled Ancient'); ok(M.temKw(e, k, 'voar') && M.temKw(e, k, 'pressa'), 'voar e ímpeto');
  ataca(e, ['Klauth, Unrivaled Ancient', 'Grizzly Bears'], nomeOp(/"v":"R"/)); igual(vida(e, 1), 34); igual(e.turno.passo, 'principal2'); igual(restrita(e), 6, '4 + 2 de poder: 6 manas guardadas na 2ª principal');
  joga(e, 'Hill Giant'); joga(e, 'Shock', alvoJ(1)); joga(e, 'Shock', alvoJ(1)); ok(noCampo(e, 0).includes('Hill Giant'), 'pagou {3}{R}'); igual(vida(e, 1), 30, 'e os dois Shocks'); igual(restrita(e), 0, 'gastou as 6');
  const c = monta(['Hill Giant', 'Llanowar Elves', 'Llanowar Elves']); ataca(c, ['Klauth, Unrivaled Ancient', 'Grizzly Bears'], nomeOp(/"v":"R"/)); joga(c, 'Hill Giant'); joga(c, 'Llanowar Elves'); joga(c, 'Llanowar Elves');
  ok(noCampo(c, 0).includes('Hill Giant') && quantos(c, 0, 'Llanowar Elves') === 2, 'qualquer combinação: {3}{R} + {G} + {G}');
});
prova('Sarkhan, Soul Aflame', 'mágicas de Dragão custam {1} a menos; Dragão seu entra: Sarkhan pode virar cópia dele até o fim do turno (mantém o nome e é lendário)', () => {
  ok(podeConjurar(cena({ campo: [[0, 'Sarkhan, Soul Aflame'], ...terrenos(4)], mao: [[0, SV], A] }), SV), 'Scourge com 4'); ok(!podeConjurar(cena({ campo: [[0, 'Sarkhan, Soul Aflame'], ...terrenos(3)], mao: [[0, SV], A] }), SV), 'com 3 não');
  ok(!podeConjurar(cena({ campo: [[0, 'Sarkhan, Soul Aflame'], ...terrenos(3)], mao: [[0, 'Hill Giant'], A] }), 'Hill Giant'), 'não-Dragão sem desconto');
  const e = cena({ campo: [[0, 'Sarkhan, Soul Aflame']], mao: [A] }); const s = objN(e, 0, 'Sarkhan, Soul Aflame'); M.avancar(e); entra(e, 1, BD, sim); igual(pt(e, s), [2, 4], 'Dragão do oponente: nada');
  entra(e, 0, BD, sim); igual(pt(e, s), [6, 6], 'virou cópia do Balefire'); ok(M.temKw(e, s, 'voar'), 'voar'); igual(M.dadoDe(e, s).n ?? s.n, 'Sarkhan, Soul Aflame', 'mantém o nome'); ok((M.dadoDe(e, s).super || []).includes('Legendary'), 'lendário'); ok((M.dadoDe(e, s).sub || []).includes('Dragon'), 'é Dragão');
  semAtacar(e); doOponente(e, 'manutencao'); igual(pt(e, s), [2, 4], 'acabou no fim do turno');
});
prova('Rivaz of the Claw', 'ameaçar; {T}: duas manas de qualquer cor só para mágica de criatura Dragão; uma vez por turno seu conjura Dragão do cemitério; ele é exilado se morrer', () => {
  ok(M.temKw(cena({ campo: [[0, 'Rivaz of the Claw']] }), objN(cena({ campo: [[0, 'Rivaz of the Claw']] }), 0, 'Rivaz of the Claw'), 'ameaca'), 'ameaçar');
  ok(podeConjurar(cena({ campo: [[0, 'Rivaz of the Claw'], ...terrenos(3)], mao: [[0, SV], A] }), SV), 'Rivaz + 3 Montanhas pagam a Scourge'); ok(!podeConjurar(cena({ campo: [[0, 'Rivaz of the Claw'], ...terrenos(2)], mao: [[0, 'Hill Giant'], A] }), 'Hill Giant'), 'não paga não-Dragão');
  const e = cena({ campo: [[0, 'Rivaz of the Claw'], ...terrenos(8), ...terrenos(3, 0, 'Swamp')], mao: [[0, 'Murder'], A] }); noCemit(e, SV); noCemit(e, SV); noCemit(e, 'Hill Giant'); ok(!podeConjurar(e, 'Hill Giant'), 'Gigante do cemitério não');
  joga(e, SV, alvoJ(1)); ok(objN(e, 0, SV), 'Dragão conjurado do cemitério'); ok(!podeConjurar(e, SV), 'só uma vez por turno'); joga(e, 'Murder', alvoN(e, SV, 0)); ok(naZona(e, 0, 'exilio').includes(SV), 'morreu: exilado'); igual(naZona(e, 0, 'cemiterio').filter((n: string) => n === SV).length, 1);
  const c = cena({ campo: terrenos(8), mao: [A] }); noCemit(c, SV); ok(!podeConjurar(c, SV), 'controle: sem o Rivaz não');
});
prova('Dracogenesis', 'você pode conjurar mágicas de Dragão sem pagar o custo de mana', () => {
  const e = cena({ campo: [[0, 'Dracogenesis']], mao: [[0, BD], [0, 'Hill Giant'], A] }); ok(!podeConjurar(e, 'Hill Giant'), 'Gigante não'); joga(e, BD); ok(noCampo(e, 0).includes(BD), 'Dragão de graça');
  ok(!podeConjurar(cena({ campo: [[1, 'Dracogenesis']], mao: [[0, BD], A] }), BD), 'a do oponente não me serve');
});
prova('Dragon Tempest', 'criatura sua com voar entra: ímpeto até o fim do turno; Dragão seu entra: causa X de dano em qualquer alvo (X = seus Dragões)', () => {
  const e = cena({ campo: [[0, 'Dragon Tempest']], mao: [A] }); M.avancar(e); const a = entra(e, 0, 'Serra Angel', alvoJ(1)); ok(M.temKw(e, a, 'pressa'), 'voadora com ímpeto'); igual(vida(e, 1), 40, 'Anjo: sem dano');
  const b = entra(e, 0, 'Grizzly Bears', alvoJ(1)); ok(!M.temKw(e, b, 'pressa'), 'sem voar não'); const d = entra(e, 0, BD, alvoJ(1)); ok(M.temKw(e, d, 'pressa'), 'Dragão com ímpeto'); igual(vida(e, 1), 39, '1 Dragão: 1');
  entra(e, 0, BD, alvoJ(1)); igual(vida(e, 1), 37, '2 Dragões: 2'); entra(e, 1, BD, alvoJ(1)); igual(vida(e, 1), 37, 'do oponente: nada');
});
prova("Garruk's Uprising", 'entra: se controla criatura de poder 4+, compra 1; suas criaturas têm atropelar; criatura sua de poder 4+ entra: compra 1', () => {
  const c = cena({ campo: [...terrenos(3, 0, 'Forest'), [0, 'Hill Giant']], mao: [[0, "Garruk's Uprising"], A] }); const c0 = mao(c); joga(c, "Garruk's Uprising"); igual(mao(c) - c0, -1, 'poder 3: não compra');
  const e = cena({ campo: [...terrenos(3, 0, 'Forest'), [0, BD], [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, "Garruk's Uprising"], A] }); const m0 = mao(e); joga(e, "Garruk's Uprising"); igual(mao(e) - m0, 0, 'poder 6: comprou');
  ok(M.temKw(e, bears(e), 'atropelar') && !M.temKw(e, objN(e, 1, 'Hill Giant'), 'atropelar'), 'atropelar só nas minhas');
  const m1 = mao(e); entra(e, 0, 'Grizzly Bears'); igual(mao(e), m1, 'poder 2: nada'); entra(e, 1, BD); igual(mao(e), m1, 'do oponente: nada'); entra(e, 0, BD); igual(mao(e), m1 + 1, 'poder 6: compra');
});
prova('Temur Ascendancy', 'suas criaturas têm ímpeto; criatura sua de poder 4+ entra: pode comprar 1', () => {
  const e = cena({ campo: [[0, 'Temur Ascendancy'], [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [A] }); ok(M.temKw(e, bears(e), 'pressa') && !M.temKw(e, objN(e, 1, 'Hill Giant'), 'pressa'), 'ímpeto só nas minhas'); M.avancar(e);
  const m0 = mao(e); entra(e, 0, 'Hill Giant', sim); igual(mao(e), m0, 'poder 3: nada'); entra(e, 0, BD, sim); igual(mao(e), m0 + 1, 'poder 6: compra'); entra(e, 0, BD, (p: any) => p.tipo === 'talvez' ? 1 : -1); igual(mao(e), m0 + 1, 'recusando: não compra');
});
prova("Sarkhan's Triumph", 'busca um card de criatura Dragão, revela e põe na mão', () => {
  const e = cena({ campo: terrenos(3), mao: [[0, "Sarkhan's Triumph"], A] }); noGrim(e, BD); noGrim(e, 'Hill Giant'); let viu = false;
  joga(e, "Sarkhan's Triumph", (p: any) => { if (p.ops.some((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === 'Hill Giant'))) viu = true; return pega(e, BD)(p); });
  ok(!viu, 'Gigante não é oferecido'); ok(naZona(e, 0, 'mao').includes(BD), 'Dragão na mão'); ok(naZona(e, 0, 'grimorio').includes('Hill Giant'));
});
prova('Sarkhan Unbroken', '+1: compra 1 e adiciona uma mana de qualquer cor; −2: Dragão 4/4 vermelho com voar; −8: busca qualquer número de Dragões e põe no campo', () => {
  const novo = (l: number, mais: any[] = []) => { const x = cena({ campo: [[0, 'Sarkhan Unbroken'], ...mais], mao: [A] }); (objN(x, 0, 'Sarkhan Unbroken').marc as any).loyalty = l; M.avancar(x); return x; };
  const e = novo(4); const s = objN(e, 0, 'Sarkhan Unbroken'); const m0 = mao(e); ativa(e, 'Sarkhan Unbroken', 0); resolveTudo(e, loga((_p: any) => -1)); igual((s.marc as any).loyalty, 5, '+1'); igual(mao(e) - m0, 1, 'comprou');
  igual(Object.values(e.jogs[0].reserva as any).reduce((a: any, b: any) => a + (+b || 0), 0), 1, 'uma mana na reserva');
  const f = novo(4); ativa(f, 'Sarkhan Unbroken', 1); resolveTudo(f); igual((objN(f, 0, 'Sarkhan Unbroken').marc as any).loyalty, 2, '−2'); const t = fichas(f); igual(t.length, 1); igual(pt(f, t[0]), [4, 4]); ok(M.temKw(f, t[0], 'voar'), 'voar'); igual(M.coresEntre(f, [t[0]]), ['R']);
  const g = novo(8); noGrim(g, BD); noGrim(g, SV); noGrim(g, 'Hill Giant'); ativa(g, 'Sarkhan Unbroken', 2); resolveTudo(g, loga(ou(pega(g, BD), pega(g, SV), alvoJ(1))));
  ok(objN(g, 0, BD) && objN(g, 0, SV), 'os dois Dragões no campo'); ok(!noCampo(g, 0).includes('Hill Giant'), 'Gigante não'); ok(!noCampo(g, 0).includes('Sarkhan Unbroken'), 'lealdade 0: foi ao cemitério');
});
prova('Crux of Fate', 'escolha um: destrói todas as criaturas Dragão; ou destrói todas as criaturas não-Dragão', () => {
  const monta = () => cena({ campo: [...terrenos(5, 0, 'Swamp'), [0, BD], [0, 'Grizzly Bears'], [1, BD], [1, 'Hill Giant']], mao: [[0, 'Crux of Fate'], A] });
  const e = monta(); joga(e, 'Crux of Fate', modos(0)); ok(!noCampo(e).includes(BD), 'Dragões destruídos'); ok(noCampo(e, 0).includes('Grizzly Bears') && noCampo(e, 1).includes('Hill Giant'), 'os outros ficam');
  const f = monta(); joga(f, 'Crux of Fate', modos(1)); igual(quantos(f, 0, BD) + quantos(f, 1, BD), 2, 'Dragões ficam'); ok(!noCampo(f).includes('Grizzly Bears') && !noCampo(f).includes('Hill Giant'), 'não-Dragões destruídos');
});

// ---------- vampiros ----------
prova('Bloodghast', 'não pode bloquear; ímpeto enquanto um oponente tiver 10 ou menos de vida; terreno seu entra: pode voltar do cemitério ao campo', () => {
  const b = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Bloodghast'], [1, 'Hill Giant']] }); const bl = bloqueadores(b, ['Grizzly Bears']); ok(bl.includes('Hill Giant') && !bl.includes('Bloodghast'), 'não bloqueia: ' + bl);
  const h = cena({ campo: [[0, 'Bloodghast']] }); const g = objN(h, 0, 'Bloodghast'); ok(!M.temKw(h, g, 'pressa'), '40 de vida: sem ímpeto'); h.jogs[1].vida = 11; ok(!M.temKw(h, g, 'pressa'), '11: não'); h.jogs[1].vida = 10; M.abe(h); ok(M.temKw(h, g, 'pressa'), '10: ímpeto');
  const e = cena({ mao: [[0, 'Wastes']] }); noCemit(e, 'Bloodghast'); jogaTerreno(e, 'Wastes', sim); ok(noCampo(e, 0).includes('Bloodghast'), 'voltou no desbravar');
  const o = cena({ mao: [A] }); noCemit(o, 'Bloodghast'); M.avancar(o); entra(o, 1, 'Wastes', sim); ok(naZona(o, 0, 'cemiterio').includes('Bloodghast'), 'terreno do oponente: nada');
});
prova('Bloodline Necromancer', 'vínculo com a vida; entra: pode voltar criatura Vampiro ou Mago alvo do seu cemitério ao campo', () => {
  const e = cena({ campo: terrenos(5, 0, 'Swamp'), mao: [[0, 'Bloodline Necromancer'], A] }); noCemit(e, 'Vampire Nighthawk'); noCemit(e, 'Grizzly Bears'); let viuUrso = false;
  joga(e, 'Bloodline Necromancer', (p: any) => { if (p.tipo === 'alvo' && p.ops.some((o: any) => e.objs[o.o]?.n === 'Grizzly Bears')) viuUrso = true; return ou(sim, alvoN(e, 'Vampire Nighthawk'))(p); });
  ok(!viuUrso, 'Urso não é alvo'); ok(noCampo(e, 0).includes('Vampire Nighthawk'), 'Vampiro voltou'); ok(M.temKw(e, objN(e, 0, 'Bloodline Necromancer'), 'vinculoVida'), 'vínculo');
});
prova('Dusk Legion Zealot', 'entra: você compra 1 e perde 1 de vida', () => {
  const e = cena({ campo: terrenos(2, 0, 'Swamp'), mao: [[0, 'Dusk Legion Zealot'], A] }); const m0 = mao(e); joga(e, 'Dusk Legion Zealot'); igual(mao(e) - m0, 0, 'saiu 1, comprou 1'); igual(vida(e, 0), 39);
});
prova('Martyr of Dusk', 'morre: cria um Vampiro 1/1 branco com vínculo com a vida', () => {
  const e = cena({ campo: [[0, 'Martyr of Dusk'], ...terrenos(3, 0, 'Swamp')], mao: [[0, 'Murder'], A] }); joga(e, 'Murder', alvoN(e, 'Martyr of Dusk')); const f = fichas(e); igual(f.length, 1); igual(pt(e, f[0]), [1, 1]);
  ok(M.temKw(e, f[0], 'vinculoVida'), 'vínculo'); igual(M.coresEntre(e, [f[0]]), ['W']); ok((M.dadoDe(e, f[0]).sub || []).includes('Vampire'), 'Vampiro');
});
prova("Elenda's Hierophant", 'voar; você ganha vida: +1/+1 nele; morre: X Vampiros 1/1 brancos com vínculo, X = poder dele', () => {
  const e = cena({ campo: [[0, "Elenda's Hierophant"], ...terrenos(3, 0, 'Swamp')], mao: [[0, 'Murder'], A] }); const h = objN(e, 0, "Elenda's Hierophant"); ok(M.temKw(e, h, 'voar'), 'voar'); M.avancar(e);
  ganha(e, 3); igual(mais1(h), 1, 'um ganho: 1 marcador'); ganha(e, 1); igual(mais1(h), 2); igual(pt(e, h), [3, 3]); M.ganharVida(e, 1, 2); segue(e); resolveTudo(e); igual(mais1(h), 2, 'oponente ganhando: nada');
  joga(e, 'Murder', alvoN(e, "Elenda's Hierophant")); const f = fichas(e); igual(f.length, 3, 'poder 3: 3 fichas'); igual(pt(e, f[0]), [1, 1]); ok(M.temKw(e, f[0], 'vinculoVida'), 'vínculo');
});
prova('Nighthawk Scavenger', 'voar, toque mortífero, vínculo; poder = 1 + tipos de card nos cemitérios dos oponentes', () => {
  const e = cena({ campo: [[0, 'Nighthawk Scavenger']] }); const n = objN(e, 0, 'Nighthawk Scavenger'); ok(M.temKw(e, n, 'voar') && M.temKw(e, n, 'toqueMortifero') && M.temKw(e, n, 'vinculoVida'), 'voar, toque, vínculo');
  igual(pt(e, n), [1, 3], 'cemitério vazio'); noCemit(e, 'Hill Giant', 0); noCemit(e, 'Sol Ring', 0); igual(pt(e, n), [1, 3], 'o meu cemitério não conta'); noCemit(e, 'Hill Giant', 1); igual(pt(e, n), [2, 3]); noCemit(e, 'Grizzly Bears', 1); igual(pt(e, n), [2, 3], 'mesmo tipo');
  noCemit(e, 'Ornithopter', 1); igual(pt(e, n), [3, 3], 'criatura artefato: +artefato'); noCemit(e, 'Murder', 1); noCemit(e, 'Wastes', 1); igual(pt(e, n), [5, 3], 'mágica instantânea e terreno');
});
prova('Master of Dark Rites', '{T}, sacrifica outra criatura: {B}{B}{B}, só para mágicas de Vampiro, Clérigo e/ou Demônio', () => {
  const e = cena({ campo: [[0, 'Master of Dark Rites'], [0, 'Grizzly Bears']], mao: [[0, 'Vampire Nighthawk'], [0, 'Carrion Feeder'], [0, 'Murder'], A] }); manaEsc(e, 'Master of Dark Rites', 'Grizzly Bears');
  ok(naZona(e, 0, 'cemiterio').includes('Grizzly Bears'), 'Urso sacrificado'); ok(objN(e, 0, 'Master of Dark Rites'), 'o Mestre não se sacrifica'); ok(objN(e, 0, 'Master of Dark Rites').virada, 'virou'); igual(restrita(e) + e.jogs[0].reserva.B, 3, '{B}{B}{B}');
  ok(!podeConjurar(e, 'Carrion Feeder') && !podeConjurar(e, 'Murder'), 'Zumbi e Murder não recebem'); joga(e, 'Vampire Nighthawk'); ok(noCampo(e, 0).includes('Vampire Nighthawk'), 'Vampiro pago');
  const s = cena({ campo: [[0, 'Master of Dark Rites']], mao: [[0, 'Vampire Nighthawk'], A] }); M.avancar(s); ok(!s.perg.ops.some((o: any) => /mana/.test(o.a) && s.objs[o.id]?.n === 'Master of Dark Rites'), 'sem outra criatura não ativa');
});
prova('Crossway Troublemakers', 'Vampiros seus atacando têm toque mortífero e vínculo; Vampiro seu morre: pode pagar 2 de vida para comprar 1', () => {
  const e = cena({ campo: [[0, 'Crossway Troublemakers'], [0, 'Grizzly Bears']] }); const t = objN(e, 0, 'Crossway Troublemakers'); ok(!M.temKw(e, t, 'vinculoVida') && !M.temKw(e, t, 'toqueMortifero'), 'parado não tem');
  ataca(e, ['Crossway Troublemakers', 'Grizzly Bears']); igual([vida(e, 1), vida(e, 0)], [33, 45], '5 + 2 de dano; ganha só os 5 do Vampiro');
  const d = cena({ campo: [[0, 'Crossway Troublemakers'], [0, 'Dusk Legion Zealot'], [0, 'Grizzly Bears'], [1, 'Hill Giant'], [1, 'Serra Angel']] }); const hg = objN(d, 1, 'Hill Giant'), sa = objN(d, 1, 'Serra Angel'); let nb = 0;
  ate(d, 'atacar'); atacaCom(d, objN(d, 0, 'Dusk Legion Zealot')); atacaCom(d, bears(d)); fecha(d, 'atacar');
  andaAte(d, 'principal2', (p: any) => { if (p.tipo === 'aMenosQuePagar') return p.ops.findIndex((o: any) => o.a === 'naoPagar'); if (p.tipo !== 'bloquear') return -1; const k = p.ops.findIndex((o: any) => o.a === 'bloquear' && ((o.id === hg.id && d.objs[o.atk]?.n === 'Dusk Legion Zealot') || (o.id === sa.id && d.objs[o.atk]?.n === 'Grizzly Bears'))); if (k >= 0 && nb++ < 2) return k; return p.ops.findIndex((o: any) => o.a === 'pronto'); });
  ok(naZona(d, 1, 'cemiterio').includes('Hill Giant'), 'Vampiro 1/1 atacando mata o Gigante (toque mortífero)'); ok(noCampo(d, 1).includes('Serra Angel'), 'o Urso não tem toque'); igual(vida(d, 0), 41, 'vínculo: 1 de dano no Gigante, +1 (recusando pagar 2 pelo Vampiro que morreu)');
  const m = cena({ campo: [[0, 'Crossway Troublemakers'], [0, 'Vampire of the Dire Moon'], [0, 'Grizzly Bears'], ...terrenos(6, 0, 'Swamp')], mao: [[0, 'Murder'], [0, 'Murder'], A] }); const m0 = mao(m);
  const paga = (p: any) => p.tipo === 'aMenosQuePagar' ? p.ops.findIndex((o: any) => o.a === 'pagar') : -1;
  joga(m, 'Murder', ou(paga, alvoN(m, 'Grizzly Bears', 0))); igual([vida(m, 0), mao(m) - m0], [40, -1], 'Urso morrendo: nada'); joga(m, 'Murder', ou(paga, alvoN(m, 'Vampire of the Dire Moon', 0))); igual([vida(m, 0), mao(m) - m0], [38, -1], 'Vampiro: paga 2, compra 1');
});
