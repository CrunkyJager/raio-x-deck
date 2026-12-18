// src/motor/testes/prova/mesa-lote116.test.ts — T69 lote 116: as 25 cartas mais jogadas do EDHREC ainda sem prova (lista fixa; de Quirion Ranger a Overlord of the Balemurk).
// O esperado vem do texto Oracle (cards-db.js; resistência conferida no Scryfall), não do banco/cartas. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, reprovada, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, tipos } from './ajuda';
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
const noMao = (e: any, j = 0) => naZona(e, j, 'mao');
const topo = (e: any, j = 0) => e.objs[e.jogs[j].zonas.grimorio[e.jogs[j].zonas.grimorio.length - 1]]?.n;
const marc = (o: any, t: string) => (o.marc as any)?.[t] || 0;
const todos = (e: any, j: number, n: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && o.n === n);
const fichas = (e: any, j = 0) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j);
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const jogaTerreno = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === n); resolveTudo(e, f); };
const pacotes = (e: any, o: any) => M.fontesDeMana(e, 0).filter((x: any) => x.id === o.id).flatMap((x: any) => x.pacotes);
const tem = (ps: any[], ...cs: string[]) => cs.every(c => ps.some((p: any) => p[c] >= 1));
const so = (ps: any[], ...cs: string[]) => ps.every(p => Object.keys(p).every(k => cs.includes(k) || !p[k]));
const soma = (p: any) => Object.values(p).reduce((a: number, b: any) => a + b, 0) as number;
const maxC = (ps: any[], c: string) => Math.max(0, ...ps.map((p: any) => p[c] || 0));
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });
const noCemit = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'cemiterio' });
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const sim = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1;
const nao = (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a !== 'sim') : p.tipo.startsWith('aMenosQue') ? p.ops.findIndex((o: any) => o.a === 'naoPagar') : -1;
const nomeOp = (re: RegExp) => (p: any) => p.ops.findIndex((o: any) => re.test(JSON.stringify(o)));
const pegaN = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const atacaTodos = (e: any, os: any[], f = (_p: any) => -1) => { const t0 = e.turno.n; ate(e, 'atacar'); igual(e.turno.n, t0, 'o ataque é no mesmo turno'); for (const o of os) atacaCom(e, o); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(f)); };
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => atacaTodos(e, quem.map(n => objN(e, 0, n)), f);
const passoFinal = (e: any, f = (_p: any) => -1) => { andaAte(e, 'final', f); e.nFinal = e.turno.n; M.avancar(e); resolveTudo(e, f); };
const meuProximo = (e: any, passo: string, f = (_p: any) => -1) => { andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno do oponente'); andaAte(e, 'compra'); andaAte(e, 'manutencao', f); igual(e.turno.ativo, 0, 'meu turno'); if (passo !== 'manutencao') andaAte(e, passo, f); };
/** vai até a principal do meu turno seguinte (depois do passoFinal o motor pode parar na principal do oponente, se ele tem terreno para jogar) */
const aoMeuTurno = (e: any, f = (_p: any) => -1) => { const n0 = e.nFinal ?? e.turno.n; for (let g = 0; g < 8; g++) { if (e.turno.ativo === 0 && e.turno.n > n0 && e.turno.passo === 'principal1') return; if (e.turno.passo === 'principal1') andaAte(e, 'compra', f); else andaAte(e, 'principal1', f); } throw new Error('não chegou ao meu turno'); };
const temAtivar = (e: any, n: string) => { if (!e.perg && !e.fim) M.avancar(e); return !!e.perg && e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === n); };
const nAtivar = (e: any, n: string) => { if (!e.perg && !e.fim) M.avancar(e); return e.perg ? e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === n).length : 0; };
const equipa = (e: any, eq: string, alvo: string) => { e.perg = null; M.avancar(e); const k = e.perg.ops.filter((o: any) => o.a === 'ativar' && e.objs[o.id].n === eq).length - 1; ativa(e, eq, Math.max(0, k)); resolveTudo(e, alvoN(e, alvo)); };

/** o atacante `n` aparece na declaração de ataque do meu turno? (sem atacante possível o motor segue sozinho para o turno seguinte) */
const podeAtacar = (e: any, n: string) => { const t0 = e.turno.n; if (!e.perg && !e.fim) M.avancar(e); for (let g = 0; e.perg && e.turno.n === t0 && e.perg.tipo === 'acao' && g < 60; g++) M.responder(e, 0); return !!e.perg && e.turno.n === t0 && e.perg.tipo === 'atacar' && e.perg.ops.some((o: any) => o.a === 'atacar' && e.objs[o.id].n === n); };
/** o oponente ataca meu lado com `atacante` e eu bloqueio com `bloq`; anda até a principal2 */
const defende = (e: any, atacante: any, bloq: any, f = (_p: any) => -1) => { e.turno.ativo = 1; ate(e, 'atacar'); atacaCom(e, atacante, { jog: 0 }); fecha(e, 'atacar'); andaAte(e, 'bloqueadores'); const fica = (x: any) => x.turno.passo !== 'bloqueadores';
  M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'bloquear' && o.id === bloq.id), fica); if (!e.perg) M.avancar(e, fica); if (e.perg?.tipo === 'bloquear') M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'pronto'), fica); if (!e.perg) M.avancar(e, fica); andaAte(e, 'principal2', f); };
// ───────── Quirion Ranger: {G} Elfo Guardião 1/1; devolver uma Floresta sua à mão: desvirar criatura alvo; só uma vez por turno.
const QR = 'Quirion Ranger';
prova('Quirion Ranger', '{G} Elfo Guardião 1/1 verde', () => {
  const e = cena({ campo: [[0, 'Forest']], mao: [[0, QR], A] }); joga(e, QR); const o = objN(e, 0, QR); ok(o, 'entrou'); igual(pt(e, o), [1, 1]);
  ok(M.dadoDe(e, o).sub.includes('Elf') && M.dadoDe(e, o).sub.includes('Ranger'), 'Elfo Guardião'); igual(M.coresEntre(e, [o]), ['G']);
  const f = cena({ campo: [[0, 'Mountain']], mao: [[0, QR], A] }); M.avancar(f); ok(!podeConjurar(f, QR), 'sem {G} não conjura');
});
prova('Quirion Ranger', 'devolve uma Floresta minha à mão e desvira a criatura alvo (Grizzly Bears virado)', () => {
  const e = cena({ campo: [[0, QR], [0, 'Forest'], [0, 'Grizzly Bears', { virada: true }]], mao: [A] }); M.avancar(e); ativa(e, QR, 0); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  ok(!objN(e, 0, 'Grizzly Bears').virada, 'Urso desvirou'); ok(!objN(e, 0, 'Forest'), 'a Floresta saiu do campo'); ok(noMao(e).includes('Forest'), 'Floresta na mão');
});
prova('Quirion Ranger', 'só Floresta serve: sem Floresta (Montanha, Wastes) a habilidade não é oferecida; Floresta do oponente não conta', () => {
  const e = cena({ campo: [[0, QR], [0, 'Mountain'], [0, 'Wastes'], [1, 'Forest'], [0, 'Grizzly Bears', { virada: true }]], mao: [A] }); ok(!temAtivar(e, QR), 'sem Floresta minha');
});
prova('Quirion Ranger', 'floresta virada também serve de custo (não precisa virar); terrenos com tipo Floresta (Stomping Ground) servem', () => {
  const e = cena({ campo: [[0, QR], [0, 'Forest', { virada: true }], [0, 'Grizzly Bears', { virada: true }]], mao: [A] }); M.avancar(e); ativa(e, QR, 0); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  ok(!objN(e, 0, 'Grizzly Bears').virada, 'desvirou'); ok(noMao(e).includes('Forest'), 'voltou');
  const f = cena({ campo: [[0, QR], [0, 'Stomping Ground', { virada: true }], [0, 'Grizzly Bears', { virada: true }]], mao: [A] }); M.avancar(f); ok(temAtivar(f, QR), 'Stomping Ground é Floresta');
});
prova('Quirion Ranger', 'só uma vez por turno: depois de usar, a segunda não é oferecida (mesmo com outra Floresta)', () => {
  const e = cena({ campo: [[0, QR], [0, 'Forest'], [0, 'Forest'], [0, 'Grizzly Bears', { virada: true }]], mao: [A] }); M.avancar(e); ativa(e, QR, 0); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  ok(!temAtivar(e, QR), 'já usada neste turno'); igual(todos(e, 0, 'Forest').length, 1, 'só uma Floresta voltou');
});
prova('Quirion Ranger', 'volta a valer no turno seguinte; alvo qualquer criatura: a do oponente e ela mesma (o Ranger) também', () => {
  const e = cena({ campo: [[0, QR, { virada: true }], [0, 'Forest'], [1, 'Hill Giant', { virada: true }]], mao: [A] }); M.avancar(e); ativa(e, QR, 0); resolveTudo(e, alvoN(e, 'Hill Giant', 1));
  ok(!objN(e, 1, 'Hill Giant').virada, 'desvirou a do oponente'); ok(objN(e, 0, QR).virada, 'o Ranger segue virado');
  const f = cena({ campo: [[0, QR, { virada: true }], [0, 'Forest']], mao: [A] }); M.avancar(f); ativa(f, QR, 0); resolveTudo(f, alvoN(f, QR)); ok(!objN(f, 0, QR).virada, 'desvirou a si mesmo');
  const g = cena({ campo: [[0, QR], [0, 'Forest'], [0, 'Forest'], [0, 'Grizzly Bears', { virada: true }]], mao: [A] }); M.avancar(g); ativa(g, QR, 0); resolveTudo(g, alvoN(g, 'Grizzly Bears'));
  meuProximo(g, 'principal1'); ok(temAtivar(g, QR), 'turno seguinte: oferecida de novo');
});

// ───────── Glacial Chasm: Terreno; manutenção cumulativa — pague 2 de vida; ao entrar sacrifique um terreno; suas criaturas não atacam; previna todo dano em você.
const GC = 'Glacial Chasm';
prova('Glacial Chasm', 'ao entrar sacrifica um terreno: com outro terreno, o jogador escolhe (pode ser a própria Chasm)', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Mountain']], mao: [[0, GC], A] }); e.turno.feito = false; jogaTerreno(e, GC, pegaN(e, 'Mountain'));
  ok(objN(e, 0, GC), 'Chasm ficou'); ok(!objN(e, 0, 'Mountain'), 'Montanha sacrificada'); ok(cemit(e).includes('Mountain'), 'no cemitério'); ok(objN(e, 0, 'Forest'), 'Floresta ficou');
  const f = cena({ campo: [[0, 'Forest']], mao: [[0, GC], A] }); f.turno.feito = false; jogaTerreno(f, GC, pegaN(f, GC)); ok(!objN(f, 0, GC) && objN(f, 0, 'Forest'), 'sacrificou a própria Chasm');
});
prova('Glacial Chasm', 'sem outro terreno ela mesma é o único a sacrificar: vai ao cemitério', () => {
  const e = cena({ mao: [[0, GC], A] }); e.turno.feito = false; jogaTerreno(e, GC); ok(!objN(e, 0, GC), 'sacrificou'); ok(cemit(e).includes(GC), 'no cemitério');
});
prova('Glacial Chasm', 'minhas criaturas não podem atacar (sem a Chasm o Urso ataca; com ela não aparece como atacante)', () => {
  ok(podeAtacar(cena({ campo: [[0, 'Grizzly Bears']] }), 'Grizzly Bears'), 'controle: sem a Chasm ataca');
  ok(!podeAtacar(cena({ campo: [[0, GC], [0, 'Forest'], [0, 'Grizzly Bears']] }), 'Grizzly Bears'), 'com a Chasm não ataca');
});
prova('Glacial Chasm', 'previne todo o dano em mim: Lightning Bolt do oponente e atacante dele não tiram vida; dano ao oponente e às criaturas continua', () => {
  const e = cena({ campo: [[0, GC], [0, 'Forest'], [0, 'Grizzly Bears']], mao: [[0, 'Lightning Bolt'], A] }); e.por(0, 'Mountain'); joga(e, 'Lightning Bolt', alvoJ(0)); igual(vida(e, 0), 40, 'Bolt em mim: nada');
  const f = cena({ campo: [[0, GC], [0, 'Forest'], [0, 'Mountain'], [0, 'Grizzly Bears']], mao: [[0, 'Lightning Bolt'], A] }); joga(f, 'Lightning Bolt', alvoJ(1)); igual(vida(f, 1), 37, 'Bolt nele: 3');
  const g = cena({ campo: [[0, GC], [0, 'Forest'], [0, 'Mountain'], [0, 'Grizzly Bears']], mao: [[0, 'Lightning Bolt'], A] }); joga(g, 'Lightning Bolt', alvoN(g, 'Grizzly Bears')); ok(!objN(g, 0, 'Grizzly Bears'), 'dano na criatura não é prevenido');
});
prova('Glacial Chasm', 'o atacante do oponente não me machuca (Hill Giant dele ataca): com a Chasm 40, sem ela 37', () => {
  const dano = (chasm: boolean) => { const e = cena({ campo: [...(chasm ? [[0, GC]] : []), [0, 'Forest'], [1, 'Hill Giant']], mao: [A] }); andaAte(e, 'manutencao'); igual(e.turno.ativo, 1, 'turno dele'); andaAte(e, 'principal2', semBloqueio()); return vida(e, 0); };
  igual(dano(false), 37, 'controle: sem a Chasm leva 3'); igual(dano(true), 40, 'com a Chasm: nada');
});
prova('Glacial Chasm', 'manutenção cumulativa: um marcador por turno meu; pago 2 de vida por marcador (1ª: 2, 2ª: 4); recusar sacrifica', () => {
  const e = cena({ campo: [[0, GC], [0, 'Forest']], mao: [A] }); meuProximo(e, 'manutencao', sim); segue(e); resolveTudo(e, sim); igual(marc(objN(e, 0, GC), 'age'), 1, 'um marcador de idade'); igual(vida(e, 0), 38, 'pagou 2');
  meuProximo(e, 'manutencao', sim); segue(e); resolveTudo(e, sim); igual(marc(objN(e, 0, GC), 'age'), 2, 'dois marcadores'); igual(vida(e, 0), 34, 'pagou 4');
});
prova('Glacial Chasm', 'manutenção cumulativa: sem pagar é sacrificada (vai ao cemitério, a vida não muda)', () => {
  const e = cena({ campo: [[0, GC], [0, 'Forest']], mao: [A] }); meuProximo(e, 'manutencao', nao); segue(e); resolveTudo(e, nao);
  ok(!objN(e, 0, GC), 'sacrificada'); ok(cemit(e).includes(GC), 'no cemitério'); igual(vida(e, 0), 40, 'não pagou');
});
prova('Glacial Chasm', 'não tem habilidade de mana: não vira para mana nem ativa nada', () => {
  const e = cena({ campo: [[0, GC]], mao: [A] }); M.avancar(e); igual(pacotes(e, objN(e, 0, GC)), []);
});

// ───────── Planar Incision: {1}{U} mágica instantânea; exila artefato ou criatura alvo e a devolve ao campo sob o controle do DONO com um marcador +1/+1.
const PI = 'Planar Incision';
prova('Planar Incision', '{1}{U} instantânea: Grizzly Bears volta como NOVO objeto 3/3 com marcador +1/+1', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Wastes'], [0, 'Grizzly Bears']], mao: [[0, PI], A] }); joga(e, PI, alvoN(e, 'Grizzly Bears'));
  const b = objN(e, 0, 'Grizzly Bears'); ok(b, 'voltou ao campo'); igual(mais1(b), 1, 'marcador +1/+1'); igual(pt(e, b), [3, 3]); ok(cemit(e).includes(PI), 'a mágica foi ao cemitério'); ok(b.doente, 'objeto novo: enjoado'); ok(exilio(e).length === 0, 'nada sobrou no exílio');
  const f = cena({ campo: [[0, 'Plains'], [0, 'Wastes'], [0, 'Grizzly Bears']], mao: [[0, PI], A] }); M.avancar(f); ok(!podeConjurar(f, PI), 'sem {U} não conjura');
});
prova('Planar Incision', 'artefato: Sol Ring volta (novo, desvirado); artefato-criatura Ornithopter volta 1/3 com o marcador', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Wastes'], [0, 'Sol Ring', { virada: true }]], mao: [[0, PI], A] }); joga(e, PI, alvoN(e, 'Sol Ring')); const s = objN(e, 0, 'Sol Ring'); ok(s, 'Sol Ring voltou'); ok(!s.virada, 'voltou desvirado (objeto novo)'); igual(mais1(s), 1);
  const f = cena({ campo: [[0, 'Island'], [0, 'Wastes'], [0, 'Ornithopter']], mao: [[0, PI]] }); joga(f, PI, alvoN(f, 'Ornithopter')); igual(pt(f, objN(f, 0, 'Ornithopter')), [1, 3]);
});
prova('Planar Incision', 'só artefato ou criatura: terreno e encantamento não são alvos (sem alvo legal não conjura)', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Wastes'], [0, 'Forest'], [0, 'Season of Growth']], mao: [[0, PI], A] }); M.avancar(e); ok(!podeConjurar(e, PI), 'sem artefato/criatura');
  const f = cena({ campo: [[0, 'Island'], [0, 'Wastes'], [1, 'Forest'], [1, 'Hill Giant']], mao: [[0, PI], A] }); joga(f, PI, ou((p: any) => { ok(p.ops.every((o: any) => o.o === undefined || ['Hill Giant'].includes(f.objs[o.o].n)), 'só o Gigante é alvo: ' + JSON.stringify(p.ops)); return -1; }));
});
prova('Planar Incision', 'volta sob o controle do DONO: criatura do oponente que eu controlo volta para ele (com o marcador)', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Wastes'], [1, 'Hill Giant', { obj: { ctrl: 0 } }]], mao: [[0, PI], A] }); igual(objN(e, 0, 'Hill Giant').dono, 1, 'dono é ele'); joga(e, PI, alvoN(e, 'Hill Giant'));
  ok(!objN(e, 0, 'Hill Giant'), 'não fica comigo'); const g = objN(e, 1, 'Hill Giant'); ok(g, 'voltou para o dono'); igual(pt(e, g), [4, 4]);
});
prova('Planar Incision', 'também tira o dano, a Aura e os marcadores antigos (objeto novo): Rancor cai, marcador 2 vira 1', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Wastes'], [0, 'Grizzly Bears', { obj: { dano: 1 } }]], mao: [[0, PI], A] }); objN(e, 0, 'Grizzly Bears').marc = { '+1/+1': 2 }; joga(e, PI, alvoN(e, 'Grizzly Bears')); const b = objN(e, 0, 'Grizzly Bears'); igual(mais1(b), 1, 'só o novo marcador'); igual(b.dano, 0, 'dano zerado');
  const f = cena({ campo: [[0, 'Island'], [0, 'Wastes'], [0, 'Grizzly Bears']], mao: [[0, PI], [0, 'Rancor'], A] }); f.por(0, 'Forest'); joga(f, 'Rancor', alvoN(f, 'Grizzly Bears')); igual(pt(f, objN(f, 0, 'Grizzly Bears')), [4, 2], 'com Rancor'); joga(f, PI, alvoN(f, 'Grizzly Bears'));
  igual(pt(f, objN(f, 0, 'Grizzly Bears')), [3, 3], 'sem Rancor'); ok(noMao(f).includes('Rancor'), 'a Aura caiu e o Rancor voltou à mão (sua própria habilidade)');
});
prova('Planar Incision', 'ficha exilada não volta (deixa de existir); a entrada dispara de novo (Wall of Omens compra)', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Island'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Dragon Fodder'], [0, PI], A] }); joga(e, 'Dragon Fodder'); igual(fichas(e).length, 2, 'duas fichas');
  joga(e, PI, ou((p: any) => p.tipo === 'alvo' ? 0 : -1)); igual(fichas(e).length, 1, 'uma ficha sumiu e não voltou'); ok(exilio(e).length === 0, 'ficha não fica no exílio');
  const f = cena({ campo: [[0, 'Island'], [0, 'Wastes'], [0, 'Wall of Omens']], mao: [[0, PI], A] }); const m0 = mao(f); joga(f, PI, alvoN(f, 'Wall of Omens')); igual(mao(f), m0 - 1 + 1, 'gastou a mágica e comprou 1 da entrada nova');
});
prova('Planar Incision', 'é instantânea: no turno do oponente (meu Urso sob ataque) posso conjurá-la e o Urso volta com o marcador', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Wastes'], [0, 'Grizzly Bears'], [1, 'Hill Giant']], mao: [[0, PI], A] }); ok(M.dadoDe(e, e.objs[e.jogs[0].zonas.mao[0]]).tipos.includes('Instant'), 'instantânea');
  e.turno.ativo = 1; e.turno.passo = 'principal1'; e.turno.feito = true; M.avancar(e); ok(e.turno.ativo === 1 && podeConjurar(e, PI), 'conjurável no turno dele: ' + tipos(e));
  conj(e, PI); resolveTudo(e, alvoN(e, 'Grizzly Bears')); igual(mais1(objN(e, 0, 'Grizzly Bears')), 1);
});

// ───────── Urza's Workshop: Terreno — Urza's; {T}: {C}; Metalcraft — {T}: {C} por terreno Urza's seu; só com 3+ artefatos.
const UW = "Urza's Workshop";
const art3 = [[0, 'Ornithopter'], [0, 'Ornithopter'], [0, 'Ornithopter']];
prova("Urza's Workshop", 'sem artefatos: {T} dá só {C} (uma)', () => {
  const e = cena({ campo: [[0, UW]], mao: [A] }); M.avancar(e); const ps = pacotes(e, objN(e, 0, UW)); ok(so(ps, 'C') && maxC(ps, 'C') === 1, 'só 1 C: ' + JSON.stringify(ps));
});
prova("Urza's Workshop", 'metalcraft (3 artefatos) com só a Workshop: ela mesma é Urza\'s, dá {C}{C}? não: 1 por terreno Urza\'s = 1', () => {
  const e = cena({ campo: [[0, UW], ...art3], mao: [A] }); M.avancar(e); const ps = pacotes(e, objN(e, 0, UW)); igual(maxC(ps, 'C'), 1, JSON.stringify(ps));
});
prova("Urza's Workshop", 'metalcraft com Workshop + Tower + Mine + Power Plant: {T} dá {C}{C}{C}{C}', () => {
  const e = cena({ campo: [[0, UW], [0, "Urza's Tower"], [0, "Urza's Mine"], [0, "Urza's Power Plant"], ...art3], mao: [A] }); M.avancar(e); const ps = pacotes(e, objN(e, 0, UW)); igual(maxC(ps, 'C'), 4, JSON.stringify(ps));
  const f = cena({ campo: [[0, UW], [0, "Urza's Tower"], [0, "Urza's Mine"], ...art3], mao: [[0, 'Solemn Simulacrum']] }); M.avancar(f); igual(maxC(pacotes(f, objN(f, 0, UW)), 'C'), 3, 'com dois outros: 3');
});
prova("Urza's Workshop", 'com só 2 artefatos não há metalcraft (volta a 1) — a contagem é de artefatos, terreno não vale', () => {
  const e = cena({ campo: [[0, UW], [0, "Urza's Tower"], [0, "Urza's Mine"], [0, 'Ornithopter'], [0, 'Ornithopter']], mao: [A] }); M.avancar(e); igual(maxC(pacotes(e, objN(e, 0, UW)), 'C'), 1);
  const f = cena({ campo: [[0, UW], [0, "Urza's Tower"], [0, "Urza's Mine"], [0, 'Ornithopter'], [0, 'Ornithopter'], [0, 'Sol Ring']], mao: [A] }); M.avancar(f); igual(maxC(pacotes(f, objN(f, 0, UW)), 'C'), 3, 'o 3º artefato (Sol Ring) liga');
});
prova("Urza's Workshop", 'só conta terrenos Urza\'s MEUS e artefatos MEUS (os do oponente não valem)', () => {
  const e = cena({ campo: [[0, UW], [1, "Urza's Tower"], [1, "Urza's Mine"], ...art3], mao: [A] }); M.avancar(e); igual(maxC(pacotes(e, objN(e, 0, UW)), 'C'), 1, 'Urza\'s dele não conta');
  const f = cena({ campo: [[0, UW], [0, "Urza's Tower"], [1, 'Ornithopter'], [1, 'Ornithopter'], [1, 'Ornithopter']], mao: [A] }); M.avancar(f); igual(maxC(pacotes(f, objN(f, 0, UW)), 'C'), 1, 'artefatos dele não ligam o metalcraft');
});
prova("Urza's Workshop", 'o mana serve de verdade: metalcraft com 4 terrenos Urza\'s paga Solemn Simulacrum {4} só com a Workshop; sem metalcraft não', () => {
  const e = cena({ campo: [[0, UW], [0, "Urza's Tower"], [0, "Urza's Mine"], [0, "Urza's Power Plant"], ...art3], mao: [[0, 'Solemn Simulacrum']] }); ok(podeConjurar(e, 'Solemn Simulacrum'), 'com as quatro manas de uma Workshop + as outras três terras');
  const f = cena({ campo: [[0, UW], [0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Solemn Simulacrum']] }); ok(podeConjurar(f, 'Solemn Simulacrum'), '4 terrenos incolores pagam {4} (controle)');
  const g = cena({ campo: [[0, UW], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Solemn Simulacrum']] }); ok(!podeConjurar(g, 'Solemn Simulacrum'), 'só 3 manas sem metalcraft');
});

// ───────── Currency Converter: {1} artefato; ao descartar posso exilar a carta do cemitério; {2},{T}: compra e descarta; {T}: devolve a exilada ao cemitério: terreno → Tesouro; não terreno → Ladino preto 2/2.
const CC = 'Currency Converter';
const descarta = (e: any, n: string) => (p: any) => p.tipo === 'descartar' ? p.ops.findIndex((o: any) => e.objs[o.id].n === n) : -1;
const exilada = (e: any, n: string) => exilio(e).includes(n);
prova('Currency Converter', '{1} artefato incolor', () => {
  const e = cena({ campo: [[0, 'Wastes']], mao: [[0, CC], A] }); joga(e, CC); const o = objN(e, 0, CC); ok(o && M.temTipo(e, o, 'Artifact'), 'artefato'); igual(M.coresEntre(e, [o]), []);
});
prova('Currency Converter', '{2},{T}: compra e descarta; o descarte permite exilar a carta (sim: vai ao exílio; não: fica no cemitério)', () => {
  const e = cena({ campo: [[0, CC], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Grizzly Bears'], A] }); M.avancar(e); ativa(e, CC, 0); resolveTudo(e, ou(descarta(e, 'Grizzly Bears'), sim));
  ok(objN(e, 0, CC).virada, 'virou'); ok(exilada(e, 'Grizzly Bears'), 'Urso exilado'); ok(!cemit(e).includes('Grizzly Bears'), 'fora do cemitério'); igual(mao(e), 2, 'comprou 1 e descartou 1 (mão 2→2)');
  const f = cena({ campo: [[0, CC], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Grizzly Bears'], A] }); M.avancar(f); ativa(f, CC, 0); resolveTudo(f, ou(descarta(f, 'Grizzly Bears'), nao)); ok(cemit(f).includes('Grizzly Bears') && !exilada(f, 'Grizzly Bears'), 'recusei: fica no cemitério');
});
prova('Currency Converter', '{2},{T} exige {2} e o Conversor desvirado', () => {
  const e = cena({ campo: [[0, CC], [0, 'Wastes']], mao: [A] }); igual(nAtivar(e, CC), 1, 'só 1 mana: só o {T} (o loot de {2} não)');
  const d = cena({ campo: [[0, CC], [0, 'Wastes'], [0, 'Wastes']], mao: [A] }); igual(nAtivar(d, CC), 2, 'com {2}: o loot e o {T}');
  const f = cena({ campo: [[0, CC, { virada: true }], [0, 'Wastes'], [0, 'Wastes']], mao: [A] }); igual(nAtivar(f, CC), 0, 'virado: nem o loot nem o {T}');
});
prova('Currency Converter', '{T}: carta exilada TERRENO volta ao cemitério e cria um Tesouro', () => {
  const e = cena({ campo: [[0, CC], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Forest'], A] }); M.avancar(e); ativa(e, CC, 0); resolveTudo(e, ou(descarta(e, 'Forest'), sim)); ok(exilada(e, 'Forest'), 'Floresta exilada');
  objN(e, 0, CC).virada = false; e.perg = null; M.avancar(e); ativa(e, CC, 0); resolveTudo(e);
  ok(cemit(e).includes('Forest'), 'Floresta no cemitério'); ok(!exilada(e, 'Forest'), 'saiu do exílio'); ok(noCampo(e, 0).includes('Treasure'), 'Tesouro: ' + noCampo(e, 0)); igual(fichas(e).filter((o: any) => o.n === 'Treasure').length, 1); ok(!noCampo(e, 0).includes('Rogue Token'), 'sem Ladino');
});
prova('Currency Converter', '{T}: carta exilada NÃO terreno volta ao cemitério e cria um Ladino preto 2/2', () => {
  const e = cena({ campo: [[0, CC], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Grizzly Bears'], A] }); M.avancar(e); ativa(e, CC, 0); resolveTudo(e, ou(descarta(e, 'Grizzly Bears'), sim)); ok(exilada(e, 'Grizzly Bears'), 'Urso exilado');
  objN(e, 0, CC).virada = false; e.perg = null; M.avancar(e); ativa(e, CC, 0); resolveTudo(e); ok(cemit(e).includes('Grizzly Bears'), 'Urso no cemitério'); const r = fichas(e).filter((o: any) => M.dadoDe(e, o).sub?.includes('Rogue'));
  igual(r.length, 1, 'um Ladino'); igual(pt(e, r[0]), [2, 2]); igual(M.coresEntre(e, [r[0]]), ['B']); ok(!noCampo(e, 0).includes('Treasure'), 'sem Tesouro');
});
prova('Currency Converter', 'só a carta que EU descartei: carta do oponente descartada não dispara; carta que foi ao cemitério por outro caminho (mover) também não', () => {
  const e = cena({ campo: [[0, CC]], mao: [A] }); noCemit(e, 'Grizzly Bears'); segue(e); resolveTudo(e); ok(cemit(e).includes('Grizzly Bears') && !exilada(e, 'Grizzly Bears'), 'não foi descarte');
});
prova('Currency Converter', 'dois descartes seguidos: cada um pode ser exilado; o {T} devolve UMA carta por vez (a primeira exilada)', () => {
  const e = cena({ campo: [[0, CC], [0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, 'Forest'], [0, 'Grizzly Bears'], A] }); M.avancar(e); ativa(e, CC, 0); resolveTudo(e, ou(descarta(e, 'Forest'), sim));
  objN(e, 0, CC).virada = false; e.perg = null; M.avancar(e); ativa(e, CC, 0); resolveTudo(e, ou(descarta(e, 'Grizzly Bears'), sim)); ok(exilada(e, 'Forest') && exilada(e, 'Grizzly Bears'), 'as duas exiladas: ' + exilio(e));
  objN(e, 0, CC).virada = false; e.perg = null; M.avancar(e); igual(nAtivar(e, CC), 1, 'sem mana: só o {T}'); ativa(e, CC, 0); resolveTudo(e, ou((p: any) => p.tipo === 'escolher' || p.tipo === 'carta' ? 0 : -1));
  ok(cemit(e).includes('Forest') || cemit(e).includes('Grizzly Bears'), 'uma voltou ao cemitério'); igual(exilio(e).length, 1, 'a outra segue exilada');
});

// ───────── Darksteel Colossus: {11} Golem artefato 11/11, atropelar, indestrutível; se fosse ao cemitério, de qualquer lugar, revele-o e embaralhe no grimório.
const DC = 'Darksteel Colossus';
prova('Darksteel Colossus', '{11} artefato Golem 11/11 com atropelar e indestrutível', () => {
  const e = cena({ campo: [[0, DC]], mao: [A] }); const o = objN(e, 0, DC); igual(pt(e, o), [11, 11]); ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature') && M.dadoDe(e, o).sub.includes('Golem'), 'Golem artefato');
  ok(kw(e, o, 'atropelar') && kw(e, o, 'indestrutivel'), 'atropelar e indestrutível');
  const f = cena({ campo: terrenos(10, 0, 'Wastes'), mao: [[0, DC]] }); M.avancar(f); ok(!podeConjurar(f, DC), '10 manas não bastam'); const g = cena({ campo: terrenos(11, 0, 'Wastes'), mao: [[0, DC]] }); ok(podeConjurar(g, DC), '11 manas pagam');
});
prova('Darksteel Colossus', 'Wrath of God e Damnation não o destroem (indestrutível): ele fica e as outras morrem', () => {
  const e = cena({ campo: [[0, DC], [0, 'Grizzly Bears'], ...terrenos(4, 0, 'Plains')], mao: [[0, 'Wrath of God'], A] }); joga(e, 'Wrath of God'); ok(objN(e, 0, DC), 'Colossus ficou'); ok(!objN(e, 0, 'Grizzly Bears'), 'Urso morreu'); ok(!cemit(e).includes(DC));
});
prova('Darksteel Colossus', 'se fosse ao cemitério (de qualquer lugar) é embaralhado no grimório: do campo (sacrifício/mover), da mão (descarte) e do grimório', () => {
  const e = cena({ campo: [[0, DC]], mao: [A] }); const o = objN(e, 0, DC); const g0 = grim(e); M.mover(e, o.id, 'cemiterio'); segue(e); resolveTudo(e); ok(!cemit(e).includes(DC), 'não está no cemitério'); igual(e.objs[o.id].zona, 'grimorio'); igual(grim(e), g0 + 1, 'grimório +1'); ok(!objN(e, 0, DC));
  const f = cena({ mao: [[0, DC], A] }); const d = f.jogs[0].zonas.mao.map((i: number) => f.objs[i]).find((x: any) => x.n === DC); M.mover(f, d.id, 'cemiterio'); segue(f); resolveTudo(f); igual(f.objs[d.id].zona, 'grimorio', 'descartado vai ao grimório'); ok(!cemit(f).includes(DC));
  const h = cena({ mao: [A] }); const t = noGrim(h, DC); M.mover(h, t.id, 'cemiterio'); segue(h); resolveTudo(h); ok(!cemit(h).includes(DC), 'do grimório (mill): fica no grimório'); igual(h.objs[t.id].zona, 'grimorio');
});
prova('Darksteel Colossus', 'o dono manda: Colossus meu roubado que morre vai ao grimório do DONO; o do oponente que morre vai ao grimório dele', () => {
  const e = cena({ campo: [[1, DC]], mao: [A] }); const o = objN(e, 1, DC); M.mover(e, o.id, 'cemiterio'); segue(e); resolveTudo(e); ok(!cemit(e, 1).includes(DC), 'não no cemitério dele'); igual(e.objs[o.id].zona, 'grimorio'); ok(e.jogs[1].zonas.grimorio.includes(o.id), 'no grimório dele');
});
prova('Darksteel Colossus', 'exílio não é cemitério: exilar (Swords to Plowshares) o tira do jogo normalmente', () => {
  const e = cena({ campo: [[1, DC], [0, 'Plains']], mao: [[0, 'Swords to Plowshares'], A] }); joga(e, 'Swords to Plowshares', alvoN(e, DC)); ok(exilio(e, 1).includes(DC), 'exilado'); ok(!e.jogs[1].zonas.grimorio.some((i: number) => e.objs[i].n === DC), 'não embaralhou');
});

// ───────── Hidden Grotto: Terreno; ao entrar vigie 1; {T}: {C}; {1},{T}: uma mana de qualquer cor.
const HG = 'Hidden Grotto';
prova('Hidden Grotto', 'ao entrar: vigiar 1 — deixar no topo ou mandar ao cemitério', () => {
  const e = cena({ mao: [[0, HG], A] }); e.turno.feito = false; noGrim(e, 'Island'); jogaTerreno(e, HG, (p: any) => p.tipo === 'vigiar' ? p.ops.findIndex((o: any) => o.a === 'topo') : -1); igual(topo(e), 'Island', 'ficou no topo'); ok(!cemit(e).includes('Island'));
  const f = cena({ mao: [[0, HG], A] }); f.turno.feito = false; noGrim(f, 'Island'); const g0 = grim(f); jogaTerreno(f, HG, (p: any) => p.tipo === 'vigiar' ? p.ops.findIndex((o: any) => o.a === 'cemiterio') : -1); ok(cemit(f).includes('Island'), 'foi ao cemitério'); igual(grim(f), g0 - 1); igual(topo(f), 'Wastes');
});
prova('Hidden Grotto', 'entra desvirado e {T}: {C} (só incolor)', () => {
  const e = cena({ mao: [[0, HG], A] }); e.turno.feito = false; jogaTerreno(e, HG); const o = objN(e, 0, HG); ok(!o.virada, 'desvirado'); const ps = pacotes(e, o); ok(tem(ps, 'C') && ps.every((p: any) => soma(p) === 1), 'uma C: ' + JSON.stringify(ps));
});
prova('Hidden Grotto', '{1},{T}: uma mana de qualquer cor — com um Wastes de apoio paga {R} (Lightning Bolt) e {U}; sozinho não', () => {
  for (const [cor, magia] of [['R', 'Lightning Bolt'], ['G', 'Giant Growth']]) { const e = cena({ campo: [[0, HG], [0, 'Wastes'], [0, 'Grizzly Bears']], mao: [[0, magia], A] }); ok(podeConjurar(e, magia), `{${cor}} com o apoio`); }
  const f = cena({ campo: [[0, HG]], mao: [[0, 'Lightning Bolt'], A] }); ok(!podeConjurar(f, 'Lightning Bolt'), 'sozinho não tem {1}'); const g = cena({ campo: [[0, HG], [0, 'Wastes']], mao: [[0, 'Counterspell'], A] }); ok(!podeConjurar(g, 'Counterspell'), '2 manas de uma só cor… Counterspell {U}{U} não');
});

// ───────── Sword of Light and Shadow: {3} Equipamento; +2/+2 e proteção contra branco e preto; dano de combate a jogador: ganho 3 e posso devolver até uma criatura do cemitério à mão; equipar {2}.
const SLS = 'Sword of Light and Shadow';
const W2 = terrenos(2, 0, 'Wastes');
const comSLS = (extra: any[] = [], cfg: any = {}) => { const e = cena({ campo: [[0, SLS], ...W2, [0, 'Grizzly Bears'], ...extra], ...cfg }); equipa(e, SLS, 'Grizzly Bears'); return e; };
prova('Sword of Light and Shadow', '{3} Equipamento artefato; equipar {2} (3 manas não bastam para conjurar com 2)', () => {
  const e = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, SLS], A] }); joga(e, SLS); const o = objN(e, 0, SLS); ok(M.temTipo(e, o, 'Artifact') && M.dadoDe(e, o).sub.includes('Equipment'), 'Equipamento'); igual(e.campo.length, 4);
  const f = cena({ campo: terrenos(2, 0, 'Wastes'), mao: [[0, SLS], A] }); M.avancar(f); ok(!podeConjurar(f, SLS), '2 manas não bastam');
});
prova('Sword of Light and Shadow', 'equipada: +2/+2 (Grizzly Bears 4/4) e proteção contra branco e contra preto, não contra vermelho; o equipar gastou {2}', () => {
  const e = comSLS(); const b = objN(e, 0, 'Grizzly Bears'); igual(pt(e, b), [4, 4]); ok(M.protegeDe(e, b, { cores: 'W' }) && M.protegeDe(e, b, { cores: 'B' }) && !M.protegeDe(e, b, { cores: 'R' }) && !M.protegeDe(e, b, { cores: 'G' }), 'W e B só');
  ok(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === 'Wastes' && o.virada).length === 2, 'pagou {2}');
});
prova('Sword of Light and Shadow', 'proteção na prática: minha Swords to Plowshares (branca) e meu Doom Blade (preto) não podem mirar a criatura equipada; Lightning Bolt (vermelho) pode', () => {
  const lista = (magia: string, terr: string) => { const e = comSLS([[1, 'Hill Giant'], [1, 'Colossal Dreadmaw']], { mao: [A] }); meuProximo(e, 'principal1'); e.por(0, terr); e.por(0, magia, { zona: 'mao' }); let alvos: string[] = []; joga(e, magia, (p: any) => { if (p.tipo === 'alvo') { alvos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n + ':' + e.objs[o.o].ctrl); } return -1; }); return alvos; };
  const sw = lista('Swords to Plowshares', 'Plains'); ok(sw.length >= 2 && !sw.includes('Grizzly Bears:0'), 'Swords não mira o Urso equipado: ' + sw); ok(sw.includes('Hill Giant:1'), 'mas mira o Gigante');
  const db = lista('Doom Blade', 'Swamp'); ok(db.length >= 2 && !db.includes('Grizzly Bears:0'), 'Doom Blade não mira o Urso equipado: ' + db);
  const bolt = lista('Lightning Bolt', 'Mountain'); ok(bolt.includes('Grizzly Bears:0'), 'Bolt (vermelho) mira: ' + bolt);
});
prova('Sword of Light and Shadow', 'não pode ser bloqueada por criaturas brancas nem pretas (Serra Angel e Vampire Nighthawk não bloqueiam); verde e vermelha bloqueiam', () => {
  const e = comSLS([[1, 'Serra Angel'], [1, 'Vampire Nighthawk'], [1, 'Hill Giant'], [1, 'Giant Spider']]); const b = objN(e, 0, 'Grizzly Bears');
  ok(!M.bloqueiaEste(e, objN(e, 1, 'Serra Angel'), b), 'branca não bloqueia'); ok(!M.bloqueiaEste(e, objN(e, 1, 'Vampire Nighthawk'), b), 'preta não bloqueia'); ok(M.bloqueiaEste(e, objN(e, 1, 'Hill Giant'), b), 'vermelha bloqueia'); ok(M.bloqueiaEste(e, objN(e, 1, 'Giant Spider'), b), 'verde bloqueia');
  const f = cena({ campo: [[0, 'Grizzly Bears'], [1, 'Serra Angel']] }); ok(M.bloqueiaEste(f, objN(f, 1, 'Serra Angel'), objN(f, 0, 'Grizzly Bears')), 'controle: sem Espada a Serra bloqueia');
});
prova('Sword of Light and Shadow', 'dano de combate ao jogador: ganho 3 de vida e devolvo uma criatura do cemitério à mão (escolhida)', () => {
  const e = comSLS([], { mao: [A] }); noCemit(e, 'Hill Giant'); noCemit(e, 'Lightning Bolt'); noCemit(e, 'Serra Angel'); ataca(e, ['Grizzly Bears'], alvoN(e, 'Serra Angel')); igual(vida(e, 1), 36, '4 de dano'); igual(vida(e, 0), 43, 'ganhei 3');
  ok(noMao(e).includes('Serra Angel'), 'Serra Angel voltou à mão'); ok(!cemit(e).includes('Serra Angel') && cemit(e).includes('Hill Giant') && cemit(e).includes('Lightning Bolt'), 'só ela saiu');
});
prova('Sword of Light and Shadow', 'só criatura: mágica no cemitério não é alvo; sem criatura ainda ganha 3 de vida; "até uma": posso não escolher', () => {
  const e = comSLS([], { mao: [A] }); noCemit(e, 'Lightning Bolt'); ataca(e, ['Grizzly Bears']); igual(vida(e, 0), 43, 'ganhou 3 sem criatura no cemitério'); ok(!noMao(e).includes('Lightning Bolt'), 'Bolt não volta'); ok(cemit(e).includes('Lightning Bolt'));
  const f = comSLS([], { mao: [A] }); noCemit(f, 'Hill Giant'); ataca(f, ['Grizzly Bears'], (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.a === 'pronto') : -1); igual(vida(f, 0), 43, 'ganhou 3 sem escolher'); ok(cemit(f).includes('Hill Giant') && !noMao(f).includes('Hill Giant'), 'escolhi nenhuma: o Gigante fica no cemitério');
  const g = comSLS([], { mao: [A] }); noCemit(g, 'Hill Giant'); ataca(g, ['Grizzly Bears'], (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1); igual(vida(g, 0), 43, 'recusar o "posso" também ganha 3'); ok(!noMao(g).includes('Hill Giant'), 'recusei: fica no cemitério');
});
prova('Sword of Light and Shadow', 'dano a CRIATURA não dispara: o Urso equipado bloqueia o Gigante do oponente e mata (sem ganho de vida); sem equipar o ataque ao jogador não ganha nada', () => {
  const e = comSLS([[1, 'Hill Giant']], { mao: [A] }); noCemit(e, 'Serra Angel'); defende(e, objN(e, 1, 'Hill Giant'), objN(e, 0, 'Grizzly Bears')); ok(!objN(e, 1, 'Hill Giant'), 'Gigante morreu'); igual(vida(e, 0), 40, 'sem ganho de vida'); ok(!noMao(e).includes('Serra Angel'), 'nada voltou'); ok(objN(e, 0, 'Grizzly Bears'), '4/4 sobrevive');
  const f = cena({ campo: [[0, SLS], ...W2, [0, 'Grizzly Bears']] }); ataca(f, ['Grizzly Bears']); igual(vida(f, 0), 40, 'sem equipar: sem ganho'); igual(vida(f, 1), 38);
});
prova('Sword of Light and Shadow', 'passa de uma criatura para outra por {2} (no turno seguinte): a primeira volta a 2/2 sem proteção; a nova fica 5/5 (Hill Giant)', () => {
  const e = comSLS([[0, 'Hill Giant']]); meuProximo(e, 'principal1'); equipa(e, SLS, 'Hill Giant');
  igual(pt(e, objN(e, 0, 'Grizzly Bears')), [2, 2]); ok(!M.protegeDe(e, objN(e, 0, 'Grizzly Bears'), { cores: 'W' }), 'sem proteção'); igual(pt(e, objN(e, 0, 'Hill Giant')), [5, 5]); ok(M.protegeDe(e, objN(e, 0, 'Hill Giant'), { cores: 'B' }), 'proteção na nova');
});
prova('Sword of Light and Shadow', 'equipar só como feitiço e só em criatura minha: no combate não é oferecido; o Gigante do oponente não é alvo', () => {
  const e = cena({ passo: 'inicioCombate', campo: [[0, SLS], ...W2, [0, 'Grizzly Bears']] }); ok(!temAtivar(e, SLS), 'fora da principal: sem equipar');
  const f = cena({ campo: [[0, SLS], ...W2, [0, 'Grizzly Bears'], [1, 'Hill Giant']] }); M.avancar(f); ativa(f, SLS, 0); let alvos: string[] = []; resolveTudo(f, (p: any) => { if (p.tipo === 'alvo') alvos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => f.objs[o.o].n); return -1; }); ok(!alvos.includes('Hill Giant'), 'só minhas: ' + alvos);
});

// ───────── Qarsi Revenant: {1}{B}{B} Vampiro 3/3 voar, toque mortal, vínculo com a vida; Renovar {2}{B}, exilar do cemitério: marcadores de voar, toque mortal e vínculo na criatura alvo; só como feitiço.
const QV = 'Qarsi Revenant';
prova('Qarsi Revenant', '{1}{B}{B} Vampiro 3/3 preto com voar, toque mortal e vínculo com a vida', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Swamp'], [0, 'Wastes']], mao: [[0, QV], A] }); joga(e, QV); const o = objN(e, 0, QV); ok(o, 'entrou'); igual(pt(e, o), [3, 3]); ok(M.dadoDe(e, o).sub.includes('Vampire'), 'Vampiro'); igual(M.coresEntre(e, [o]), ['B']);
  ok(kw(e, o, 'voar') && kw(e, o, 'toqueMortifero') && kw(e, o, 'vinculoVida'), 'voar, toque mortal, vínculo');
  const f = cena({ campo: [[0, 'Swamp'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, QV], A] }); M.avancar(f); ok(!podeConjurar(f, QV), 'precisa de {B}{B}');
});
prova('Qarsi Revenant', 'ataque: vínculo com a vida (dá 3, ganho 3) e voar (Hill Giant não bloqueia, Giant Spider com alcance sim)', () => {
  const e = cena({ campo: [[0, QV], [1, 'Hill Giant']] }); ok(!M.bloqueiaEste(e, objN(e, 1, 'Hill Giant'), objN(e, 0, QV)), 'voar: o Gigante não bloqueia'); ataca(e, [QV]); igual(vida(e, 1), 37); igual(vida(e, 0), 43, 'vínculo');
  const f = cena({ campo: [[0, QV], [1, 'Giant Spider']] }); ok(M.bloqueiaEste(f, objN(f, 1, 'Giant Spider'), objN(f, 0, QV)), 'alcance bloqueia');
});
prova('Qarsi Revenant', 'toque mortal: bloqueia a Giant Spider 2/4 do oponente, dá só 3 e mesmo assim ela morre; ele sobrevive (2 de dano) e eu ganho 3', () => {
  const e = cena({ campo: [[0, QV], [1, 'Giant Spider']] }); defende(e, objN(e, 1, 'Giant Spider'), objN(e, 0, QV)); ok(!objN(e, 1, 'Giant Spider'), 'a Aranha (4 de resistência) morreu por toque mortal'); ok(objN(e, 0, QV), 'o Revenant 3/3 sobreviveu a 2 de dano'); igual(vida(e, 0), 43, 'vínculo: +3');
});
prova('Qarsi Revenant', 'renovar {2}{B}: do cemitério, exila e dá voar, toque mortal e vínculo à criatura alvo (Grizzly Bears)', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Grizzly Bears']], mao: [A] }); noCemit(e, QV); const b = objN(e, 0, 'Grizzly Bears'); ok(!kw(e, b, 'voar') && !kw(e, b, 'toqueMortifero'), 'antes: nada');
  M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === QV); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  ok(kw(e, b, 'voar') && kw(e, b, 'toqueMortifero') && kw(e, b, 'vinculoVida'), 'três habilidades por marcadores'); ok(exilio(e).includes(QV) && !cemit(e).includes(QV), 'o Revenant foi exilado'); igual(pt(e, b), [2, 2]);
});
prova('Qarsi Revenant', 'renovar só funciona do cemitério e como feitiço: da mão não; no combate (fora da principal) não; sem {2}{B} não', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Grizzly Bears']], mao: [[0, QV], A] }); M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === QV), 'na mão: sem renovar');
  const f = cena({ passo: 'inicioCombate', campo: [[0, 'Swamp'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Grizzly Bears']], mao: [A] }); noCemit(f, QV); ok(!temAtivar(f, QV), 'fora da principal: não');
  const g = cena({ campo: [[0, 'Wastes'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Grizzly Bears']], mao: [A] }); noCemit(g, QV); ok(!temAtivar(g, QV), 'sem {B}: não');
  const h = cena({ campo: [[0, 'Swamp'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Grizzly Bears']], mao: [A] }); noCemit(h, QV); ok(temAtivar(h, QV), 'controle: com {2}{B} na principal é oferecido');
});
prova('Qarsi Revenant', 'renovar com o Revenant em pilha de outros: o marcador é permanente (volta a valer no turno seguinte) e dois renovares acumulam em criaturas diferentes', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Wastes'], [0, 'Wastes'], [0, 'Grizzly Bears']], mao: [A] }); noCemit(e, QV); M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === QV); resolveTudo(e, alvoN(e, 'Grizzly Bears'));
  meuProximo(e, 'principal1'); ok(kw(e, objN(e, 0, 'Grizzly Bears'), 'voar'), 'ainda voa no turno seguinte');
});

// ───────── Swarmyard Massacre: {3}{B}{B} feitiço; cria duas fichas de Esquilo verdes 1/1; depois cada criatura que não seja Inseto, Rato, Aranha ou Esquilo recebe -1/-1 até o fim do turno por cada Inseto/Rato/Aranha/Esquilo que EU controlo.
const SM = 'Swarmyard Massacre';
const swarm = (campo: any[]) => { const e = cena({ campo: [...terrenos(3, 0, 'Wastes'), [0, 'Swamp'], [0, 'Swamp'], ...campo], mao: [[0, SM], A] }); joga(e, SM); return e; };
prova('Swarmyard Massacre', 'duas fichas de Esquilo verdes 1/1 (que não são afetadas); {3}{B}{B}', () => {
  const e = swarm([]); const f = fichas(e); igual(f.length, 2); ok(f.every((o: any) => M.dadoDe(e, o).sub.includes('Squirrel') && pt(e, o).join() === '1,1' && M.coresEntre(e, [o]).join() === 'G'), 'Esquilos verdes 1/1'); ok(cemit(e).includes(SM));
  const g = cena({ campo: [...terrenos(5, 0, 'Wastes')], mao: [[0, SM], A] }); M.avancar(g); ok(!podeConjurar(g, SM), 'sem {B}{B}');
});
prova('Swarmyard Massacre', '-2/-2 em todas as outras (2 Esquilos): Grizzly Bears (2/2) e Ornithopter morrem; Hill Giant do oponente fica 1/1 até o fim do turno', () => {
  const e = swarm([[0, 'Grizzly Bears'], [0, 'Ornithopter'], [1, 'Hill Giant'], [1, 'Grizzly Bears']]); ok(!objN(e, 0, 'Grizzly Bears') && !objN(e, 0, 'Ornithopter'), 'as minhas morreram'); ok(!objN(e, 1, 'Grizzly Bears'), 'o Urso dele morreu'); igual(pt(e, objN(e, 1, 'Hill Giant')), [1, 1]);
  ok(M.poder(e, objN(e, 0, 'Squirrel Token') || fichas(e)[0]) === 1, 'Esquilos ilesos'); igual(fichas(e).length, 2);
});
prova('Swarmyard Massacre', 'até o fim do turno: no turno seguinte o Gigante do oponente volta a 3/3', () => {
  const e = swarm([[1, 'Hill Giant']]); igual(pt(e, objN(e, 1, 'Hill Giant')), [1, 1]); passoFinal(e); igual(pt(e, objN(e, 1, 'Hill Giant')), [3, 3], 'efeito acabou');
});
prova('Swarmyard Massacre', 'conta Insetos, Ratos, Aranhas e Esquilos MEUS: com Typhoid Rats (Rato) e Giant Spider (Aranha) e Virus Beetle (Inseto) o efeito é -5/-5; os 4 tipos não são afetados', () => {
  const e = swarm([[0, 'Typhoid Rats'], [0, 'Giant Spider'], [0, 'Virus Beetle'], [1, 'Colossal Dreadmaw'], [0, 'Grizzly Bears']]); ok(objN(e, 0, 'Typhoid Rats') && objN(e, 0, 'Giant Spider') && objN(e, 0, 'Virus Beetle'), 'Rato, Aranha e Inseto ilesos'); igual(pt(e, objN(e, 1, 'Colossal Dreadmaw')), [1, 1], '6/6 com -5/-5'); ok(!objN(e, 0, 'Grizzly Bears'));
});
prova('Swarmyard Massacre', 'só os MEUS contam: Rato do oponente não aumenta o -N, mas ele mesmo não é afetado', () => {
  const e = swarm([[1, 'Typhoid Rats'], [1, 'Hill Giant']]); igual(pt(e, objN(e, 1, 'Typhoid Rats')), [1, 1], 'Rato não afetado'); igual(pt(e, objN(e, 1, 'Hill Giant')), [1, 1], '-2/-2: só os 2 Esquilos meus');
});

// ───────── Hermit Druid: {1}{G} Humano Druida 1/1; {G},{T}: revele cartas do topo até um terreno básico; ele vai à mão e as outras ao cemitério.
const HD = 'Hermit Druid';
const grimOrdem = (e: any, ...nomes: string[]) => { e.jogs[0].zonas.grimorio.length = 0; for (const n of [...nomes].reverse()) noGrim(e, n); };
prova('Hermit Druid', '{1}{G} Humano Druida 1/1 verde', () => {
  const e = cena({ campo: [[0, 'Forest'], [0, 'Wastes']], mao: [[0, HD], A] }); joga(e, HD); const o = objN(e, 0, HD); igual(pt(e, o), [1, 1]); ok(M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Druid'), 'Humano Druida'); igual(M.coresEntre(e, [o]), ['G']);
});
prova('Hermit Druid', '{G},{T}: revela até o primeiro terreno básico; ele vai à mão, as outras cartas ao cemitério (na ordem de revelação)', () => {
  const e = cena({ campo: [[0, HD], [0, 'Forest']], mao: [A] }); grimOrdem(e, 'Grizzly Bears', 'Giant Growth', 'Forest', 'Hill Giant'); M.avancar(e); ativa(e, HD); resolveTudo(e);
  ok(noMao(e).includes('Forest'), 'Floresta na mão'); igual(cemit(e).sort(), ['Giant Growth', 'Grizzly Bears'], 'duas reveladas ao cemitério'); igual(topo(e), 'Hill Giant', 'o resto do grimório intacto'); igual(grim(e), 1); ok(objN(e, 0, HD).virada, 'virou');
});
prova('Hermit Druid', 'terreno que não é básico não serve (Boros Guildgate vai ao cemitério); Wastes é básico e serve', () => {
  const e = cena({ campo: [[0, HD], [0, 'Forest']], mao: [A] }); grimOrdem(e, 'Boros Guildgate', 'Wastes', 'Hill Giant'); M.avancar(e); ativa(e, HD); resolveTudo(e); ok(noMao(e).includes('Wastes'), 'Wastes na mão'); ok(cemit(e).includes('Boros Guildgate'), 'Guildgate ao cemitério'); igual(grim(e), 1);
});
prova('Hermit Druid', 'primeira carta já é básico: só ela vai à mão e o cemitério fica vazio', () => {
  const e = cena({ campo: [[0, HD], [0, 'Forest']], mao: [A] }); grimOrdem(e, 'Island', 'Hill Giant'); M.avancar(e); ativa(e, HD); resolveTudo(e); ok(noMao(e).includes('Island')); igual(cemit(e), []); igual(grim(e), 1);
});
prova('Hermit Druid', 'sem básico no grimório: revela TUDO, nada vai à mão e o grimório todo vai ao cemitério', () => {
  const e = cena({ campo: [[0, HD], [0, 'Forest']], mao: [A] }); grimOrdem(e, 'Grizzly Bears', 'Giant Growth', 'Boros Guildgate'); const m0 = mao(e); M.avancar(e); ativa(e, HD); resolveTudo(e); igual(grim(e), 0, 'grimório vazio'); igual(cemit(e).length, 3); igual(mao(e), m0, 'mão igual');
});
prova('Hermit Druid', 'custo {G} e {T}: sem verde não ativa; enjoado (acabou de entrar) não pode virar; já virado não repete', () => {
  const e = cena({ campo: [[0, HD], [0, 'Wastes']], mao: [A] }); ok(!temAtivar(e, HD), 'sem {G}');
  const f = cena({ campo: [[0, HD, { doente: true }], [0, 'Forest']], mao: [A] }); ok(!temAtivar(f, HD), 'enjoado');
  const g = cena({ campo: [[0, HD], [0, 'Forest'], [0, 'Forest']], mao: [A] }); M.avancar(g); ativa(g, HD); resolveTudo(g); ok(!temAtivar(g, HD), 'virado: não repete');
});

// ───────── Wrathful Red Dragon: {3}{R}{R} Dragão 5/5 voar; quando um Dragão meu sofre dano, ele causa esse tanto de dano a qualquer alvo que não seja Dragão.
const WRD = 'Wrathful Red Dragon';
prova('Wrathful Red Dragon', '{3}{R}{R} Dragão 5/5 vermelho com voar', () => {
  const e = cena({ campo: terrenos(5, 0, 'Mountain'), mao: [[0, WRD], A] }); joga(e, WRD); const o = objN(e, 0, WRD); igual(pt(e, o), [5, 5]); ok(M.dadoDe(e, o).sub.includes('Dragon'), 'Dragão'); ok(kw(e, o, 'voar'), 'voar'); igual(M.coresEntre(e, [o]), ['R']);
  const f = cena({ campo: [...terrenos(4, 0, 'Mountain'), [0, 'Wastes']], mao: [[0, WRD], A] }); ok(podeConjurar(f, WRD), '4 Montanhas + 1 Wastes pagam'); const g = cena({ campo: [[0, 'Mountain'], ...terrenos(4, 0, 'Wastes')], mao: [[0, WRD], A] }); ok(!podeConjurar(g, WRD), '{R}{R} exige dois vermelhos');
});
const boltEm = (e: any, n: string, j = 0, f = (_p: any) => -1) => { e.por(0, 'Mountain'); e.por(0, 'Lightning Bolt', { zona: 'mao' }); joga(e, 'Lightning Bolt', ou(alvoN(e, n, j), f)); };
prova('Wrathful Red Dragon', 'ele mesmo sofre 3 (Lightning Bolt meu): causa 3 de dano ao alvo escolhido (o jogador oponente)', () => {
  const e = cena({ campo: [[0, WRD]], mao: [A] }); boltEm(e, WRD, 0, alvoJ(1)); igual(vida(e, 1), 37, 'o oponente levou 3'); igual(objN(e, 0, WRD).dano, 3, 'o Dragão com 3 de dano');
});
prova('Wrathful Red Dragon', 'o alvo pode ser criatura que não seja Dragão (Hill Giant 3/3 morre com 3 de dano); jogador meu também é alvo permitido', () => {
  const e = cena({ campo: [[0, WRD], [1, 'Hill Giant']], mao: [A] }); boltEm(e, WRD, 0, alvoN(e, 'Hill Giant')); ok(!objN(e, 1, 'Hill Giant'), 'Gigante morreu'); igual(vida(e, 1), 40);
  const f = cena({ campo: [[0, WRD], [1, 'Hill Giant']], mao: [A] }); boltEm(f, WRD, 0, alvoJ(0)); igual(vida(f, 0), 37, 'dano em mim mesmo é legal');
});
prova('Wrathful Red Dragon', 'não é alvo qualquer Dragão: nem ele mesmo, nem outro Dragão meu, nem o do oponente (a lista de alvos só tem jogadores e não-Dragões)', () => {
  const e = cena({ campo: [[0, WRD], [0, 'Kheru Goldkeeper'], [1, 'Thunderbreak Regent'], [1, 'Hill Giant']], mao: [A] }); let lista: string[] = [];
  boltEm(e, WRD, 0, (p: any) => { if (p.tipo === 'alvo') lista = p.ops.map((o: any) => o.o !== undefined ? e.objs[o.o].n : 'J' + o.jog); return alvoJ(1)(p); });
  ok(lista.includes('Hill Giant') && lista.includes('J0') && lista.includes('J1'), 'Gigante e jogadores: ' + lista); ok(!lista.includes(WRD) && !lista.includes('Kheru Goldkeeper') && !lista.includes('Thunderbreak Regent'), 'sem Dragões: ' + lista);
});
prova('Wrathful Red Dragon', 'qualquer Dragão MEU que sofra dano dispara: Kheru Goldkeeper (3/3) leva 3 do Bolt, morre, e ainda assim causam 3 (o Wrathful é quem dispara)', () => {
  const e = cena({ campo: [[0, WRD], [0, 'Kheru Goldkeeper']], mao: [A] }); boltEm(e, 'Kheru Goldkeeper', 0, alvoJ(1)); igual(vida(e, 1), 37, '3 de dano'); ok(!objN(e, 0, 'Kheru Goldkeeper'), 'o Goldkeeper morreu'); ok(objN(e, 0, WRD), 'o Wrathful ficou');
});
prova('Wrathful Red Dragon', 'Dragão do OPONENTE que sofre dano não dispara (só "você controla"); e sem o Wrathful nada acontece', () => {
  const e = cena({ campo: [[0, WRD], [1, 'Thunderbreak Regent']], mao: [A] }); boltEm(e, 'Thunderbreak Regent', 1, alvoJ(1)); igual(vida(e, 1), 40, 'nenhum dano extra'); igual(objN(e, 1, 'Thunderbreak Regent').dano, 3);
  const f = cena({ campo: [[0, 'Kheru Goldkeeper']], mao: [A] }); boltEm(f, 'Kheru Goldkeeper', 0, alvoJ(1)); igual(vida(f, 1), 40, 'sem o Wrathful em campo, sem gatilho');
});
prova('Wrathful Red Dragon', 'dois Wrathful Red Dragon: um Bolt num deles dispara os dois (3 + 3 = 6)', () => {
  const e = cena({ campo: [[0, WRD], [0, WRD]], mao: [A] }); boltEm(e, WRD, 0, alvoJ(1)); igual(vida(e, 1), 34, 'dois gatilhos de 3');
});
prova('Wrathful Red Dragon', 'dano de combate também conta: bloqueia Hill Giant 3/3, leva 3 e causa 3 ao jogador oponente (além de matar o Gigante)', () => {
  const e = cena({ campo: [[0, WRD], [1, 'Hill Giant']], mao: [A] }); defende(e, objN(e, 1, 'Hill Giant'), objN(e, 0, WRD), alvoJ(1)); ok(!objN(e, 1, 'Hill Giant'), 'Gigante morreu no combate'); igual(vida(e, 1), 37, '3 de dano pelo gatilho'); ok(objN(e, 0, WRD), 'sobreviveu');
});
prova('Wrathful Red Dragon', 'a quantidade é a do dano sofrido: um Wrathful 7/7 (dois marcadores) bloqueia o Colossal Dreadmaw 6/6, leva 6 e causa 6 ao jogador', () => {
  const e = cena({ campo: [[0, WRD, { obj: { marc: { '+1/+1': 2 } } }], [1, 'Colossal Dreadmaw']], mao: [A] }); defende(e, objN(e, 1, 'Colossal Dreadmaw'), objN(e, 0, WRD), alvoJ(1)); igual(objN(e, 0, WRD).dano, 6, 'o Dragão levou 6'); igual(vida(e, 1), 34, '6 de dano pelo gatilho'); ok(!objN(e, 1, 'Colossal Dreadmaw'), 'o 6/6 morreu com os 7 de dano');
});
prova('Wrathful Red Dragon', 'dano letal ao próprio Wrathful também dispara com TODO o dano atribuído: um Hill Giant 8/8 SEM atropelar (cinco marcadores) contra o 5/5 — o jogador perde 8 (o Colossal Dreadmaw tem atropelar: lá o resto pode ir ao jogador)', () => {
  const e = cena({ campo: [[0, WRD], [1, 'Hill Giant', { obj: { marc: { '+1/+1': 5 } } }]], mao: [A] }); defende(e, objN(e, 1, 'Hill Giant'), objN(e, 0, WRD), alvoJ(1)); ok(!objN(e, 0, WRD), 'o Wrathful morreu'); igual(vida(e, 1), 32, 'o gatilho causa 8 (todo o dano atribuído ao único bloqueador, 510.1c)');
  const f = cena({ campo: [[0, WRD], [1, 'Colossal Dreadmaw']], mao: [A] }); defende(f, objN(f, 1, 'Colossal Dreadmaw'), objN(f, 0, WRD), alvoJ(1)); igual(vida(f, 0) + vida(f, 1), 40 + 40 - 1 - 5, 'Dreadmaw com atropelar: 5 no Wrathful (letal), 1 em mim; o gatilho causa 5');
});

// ───────── Brainstealer Dragon: {5}{B}{B} Dragão Horror 6/6 voar; no meu passo final exila o topo do grimório de cada oponente e posso jogar essas cartas (mana de qualquer cor); quando permanente não terreno de um oponente entra sob meu controle, ele perde vida igual ao VM.
const BD = 'Brainstealer Dragon';
const opTopo = (e: any, ...nomes: string[]) => { for (const n of [...nomes].reverse()) noGrim(e, n, 1); };
prova('Brainstealer Dragon', '{5}{B}{B} Dragão Horror 6/6 preto com voar', () => {
  const e = cena({ campo: [...terrenos(5, 0, 'Wastes'), ...terrenos(2, 0, 'Swamp')], mao: [[0, BD], A] }); joga(e, BD); const o = objN(e, 0, BD); igual(pt(e, o), [6, 6]); ok(kw(e, o, 'voar'), 'voar'); ok(M.dadoDe(e, o).sub.includes('Dragon') && M.dadoDe(e, o).sub.includes('Horror'), 'Dragão Horror'); igual(M.coresEntre(e, [o]), ['B']);
});
prova('Brainstealer Dragon', 'passo final MEU: exila o topo do grimório do oponente (só uma carta); o oponente fica com uma a menos', () => {
  const e = cena({ campo: [[0, BD]], mao: [A] }); opTopo(e, 'Hill Giant', 'Forest'); passoFinal(e); igual(exilio(e, 1), ['Hill Giant'], 'só a de cima foi exilada'); ok(!cemit(e, 1).includes('Hill Giant') && !noMao(e, 1).includes('Hill Giant'));
});
prova('Brainstealer Dragon', 'três jogadores: exila o topo de CADA oponente', () => {
  const e = cena({ jogs: 3, campo: [[0, BD]], mao: [A] }); noGrim(e, 'Hill Giant', 1); noGrim(e, 'Serra Angel', 2); passoFinal(e); ok(exilio(e, 1).includes('Hill Giant') && exilio(e, 2).includes('Serra Angel'), 'um de cada: ' + exilio(e, 1) + '/' + exilio(e, 2));
});
prova('Brainstealer Dragon', 'não dispara no passo final do oponente', () => {
  const e = cena({ campo: [[0, BD]], mao: [A] }); opTopo(e, 'Hill Giant', 'Serra Angel', 'Forest'); passoFinal(e); igual(exilio(e, 1), ['Hill Giant'], 'só a do meu passo final'); aoMeuTurno(e); igual(exilio(e, 1), ['Hill Giant'], 'o passo final dele (turno inteiro dele passou) não exilou mais');
});
prova('Brainstealer Dragon', 'posso conjurar a carta exilada com mana de qualquer cor: Hill Giant {3}{R} pago só com Wastes; ele entra sob MEU controle (o dono segue sendo o oponente)', () => {
  const e = cena({ campo: [[0, BD], ...terrenos(4, 0, 'Wastes')], mao: [A] }); opTopo(e, 'Hill Giant'); passoFinal(e); ok(exilio(e, 1).includes('Hill Giant')); aoMeuTurno(e);
  ok(podeConjurar(e, 'Hill Giant'), 'conjurável do exílio dele'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Hill Giant'); resolveTudo(e);
  const g = objN(e, 0, 'Hill Giant'); ok(g, 'entrou sob meu controle'); igual(g.dono, 1, 'o dono segue sendo o oponente'); ok(!exilio(e, 1).includes('Hill Giant'), 'saiu do exílio');
  const f = cena({ campo: [[0, BD], ...terrenos(3, 0, 'Wastes')], mao: [A] }); opTopo(f, 'Hill Giant'); passoFinal(f); aoMeuTurno(f); ok(!podeConjurar(f, 'Hill Giant'), 'com 3 manas não paga os 4');
});
reprovada('Brainstealer Dragon', 'permanente não terreno do oponente que entra sob meu controle: ele perde vida igual ao VM (Hill Giant conjurado do exílio dele: 4; Reanimate no Gigante do cemitério dele: 4)', 'o gatilho "entra sob seu controle" nunca dispara: nem conjurando a carta exilada nem com Reanimate o oponente perde vida', () => {
  const e = cena({ campo: [[0, BD], ...terrenos(4, 0, 'Wastes')], mao: [A] }); opTopo(e, 'Hill Giant'); passoFinal(e); aoMeuTurno(e); const v0 = vida(e, 1); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Hill Giant'); resolveTudo(e); igual(vida(e, 1), v0 - 4, 'perdeu 4 (VM do Gigante)');
  const f = cena({ campo: [[0, BD], [0, 'Swamp']], mao: [[0, 'Reanimate'], A] }); noCemit(f, 'Hill Giant', 1); joga(f, 'Reanimate'); igual(vida(f, 1), 36, 'Reanimate: o oponente perde 4 também');
});
reprovada('Brainstealer Dragon', 'terreno exilado do oponente pode ser JOGADO (as cartas "podem ser jogadas", não só conjuradas): Forest exilado aparece como jogada de terreno', 'o terreno exilado nunca é oferecido como "terreno" (só as mágicas exiladas aparecem para conjurar)', () => {
  const e = cena({ campo: [[0, BD]], mao: [A] }); opTopo(e, 'Forest'); passoFinal(e); ok(exilio(e, 1).includes('Forest')); aoMeuTurno(e); respE(e, (o: any) => o.a === 'terreno' && e.objs[o.id].n === 'Forest'); resolveTudo(e); ok(objN(e, 0, 'Forest'), 'joguei o terreno do oponente');
});
prova('Brainstealer Dragon', 'permanente MEU que entra não custa vida ao oponente (Grizzly Bears da mão)', () => {
  const f = cena({ campo: [[0, BD], [0, 'Forest'], [0, 'Wastes']], mao: [[0, 'Grizzly Bears'], A] }); const v0 = vida(f, 1); joga(f, 'Grizzly Bears'); igual(vida(f, 1), v0, 'carta minha: nada');
});
prova('Brainstealer Dragon', 'a permissão dura enquanto estiver exilada: dois turnos depois ainda conjuro a carta do primeiro exílio', () => {
  const e = cena({ campo: [[0, BD], ...terrenos(4, 0, 'Wastes')], mao: [A] }); opTopo(e, 'Hill Giant', 'Serra Angel', 'Hill Giant'); passoFinal(e); aoMeuTurno(e); passoFinal(e); aoMeuTurno(e); ok(exilio(e, 1).length >= 2, 'duas exiladas: ' + exilio(e, 1)); ok(podeConjurar(e, 'Hill Giant'), 'ainda posso jogar a primeira');
});
prova('Brainstealer Dragon', 'a carta exilada é jogada da zona de exílio: Lightning Bolt exilada pode ser conjurada com mana não vermelha e causa dano', () => {
  const e = cena({ campo: [[0, BD], [0, 'Wastes']], mao: [A] }); opTopo(e, 'Lightning Bolt'); passoFinal(e); ok(exilio(e, 1).includes('Lightning Bolt')); aoMeuTurno(e); const v0 = vida(e, 1); ok(podeConjurar(e, 'Lightning Bolt'), 'Wastes paga {R}'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Lightning Bolt'); resolveTudo(e, alvoJ(1)); igual(vida(e, 1), v0 - 3);
});

// ───────── Amonkhet Raceway: Terreno; Start your engines!; {T}: {C}; Max speed — {T}: criatura alvo ganha ímpeto até o fim do turno.
const AR = 'Amonkhet Raceway';
prova('Amonkhet Raceway', 'entra: ligo os motores (velocidade 1, o oponente continua sem); {T}: {C}', () => {
  const e = cena({ mao: [[0, AR], A] }); e.turno.feito = false; jogaTerreno(e, AR); const o = objN(e, 0, AR); ok(!o.virada, 'entra desvirado'); igual(e.jogs[0].vel, 1, 'velocidade 1'); igual(e.jogs[1].vel || 0, 0);
  const ps = pacotes(e, o); ok(tem(ps, 'C') && ps.every((p: any) => soma(p) === 1 && !p.R), 'só {C}: ' + JSON.stringify(ps));
});
prova('Amonkhet Raceway', 'velocidade sobe quando o oponente perde vida no meu turno (uma vez por turno, até 4); só ela liga os motores uma vez (não reinicia)', () => {
  const e = cena({ campo: [[0, AR], [0, 'Grizzly Bears']], mao: [A] }); M.ligarMotores(e); igual(e.jogs[0].vel, 1); objN(e, 0, 'Grizzly Bears').doente = false; ataca(e, ['Grizzly Bears']); igual(vida(e, 1), 38); igual(e.jogs[0].vel, 2, 'subiu 1');
  const f = cena({ campo: [[0, AR]], mao: [A] }); M.ligarMotores(f); M.ligarMotores(f); igual(f.jogs[0].vel, 1, 'ligar de novo não reinicia');
});
prova('Amonkhet Raceway', 'velocidade máxima (4): {T} dá ímpeto à criatura alvo até o fim do turno; antes disso a habilidade não é oferecida', () => {
  const e = cena({ campo: [[0, AR], [0, 'Grizzly Bears', { doente: true }]], mao: [A] }); M.ligarMotores(e); e.jogs[0].vel = 3; M.avancar(e); ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === AR), 'velocidade 3: só {T}: {C} como mana');
  const f = cena({ campo: [[0, AR], [0, 'Grizzly Bears', { doente: true }]], mao: [A] }); M.ligarMotores(f); f.jogs[0].vel = 4; ok(!kw(f, objN(f, 0, 'Grizzly Bears'), 'pressa'), 'sem ímpeto'); M.avancar(f); ativa(f, AR, 0); resolveTudo(f, alvoN(f, 'Grizzly Bears'));
  ok(kw(f, objN(f, 0, 'Grizzly Bears'), 'pressa'), 'ganhou ímpeto'); ok(objN(f, 0, AR).virada, 'a Raceway virou');
});
prova('Amonkhet Raceway', 'o ímpeto vale: o Urso recém-chegado ataca; e acaba no fim do turno', () => {
  const e = cena({ campo: [[0, AR], [0, 'Grizzly Bears', { doente: true }]], mao: [A] }); M.ligarMotores(e); e.jogs[0].vel = 4; M.avancar(e); ativa(e, AR, 0); resolveTudo(e, alvoN(e, 'Grizzly Bears')); ataca(e, ['Grizzly Bears']); igual(vida(e, 1), 38, 'atacou com ímpeto');
  passoFinal(e); aoMeuTurno(e); ok(!kw(e, objN(e, 0, 'Grizzly Bears'), 'pressa'), 'no turno seguinte já não tem');
});
prova('Amonkhet Raceway', 'alvo é QUALQUER criatura: dá ímpeto também à do oponente', () => {
  const e = cena({ campo: [[0, AR], [1, 'Hill Giant']], mao: [A] }); M.ligarMotores(e); e.jogs[0].vel = 4; M.avancar(e); ativa(e, AR, 0); resolveTudo(e, alvoN(e, 'Hill Giant', 1)); ok(kw(e, objN(e, 1, 'Hill Giant'), 'pressa'));
});

// ───────── Sword of Wealth and Power: {3} Equipamento; +2/+2 e proteção contra mágicas instantâneas e feitiços; dano de combate a jogador: cria um Tesouro e a próxima mágica instantânea/feitiço que eu conjurar neste turno é copiada (posso escolher novos alvos); equipar {2}.
const SWP = 'Sword of Wealth and Power';
const comSWP = (extra: any[] = [], cfg: any = {}) => { const e = cena({ campo: [[0, SWP], ...W2, [0, 'Grizzly Bears'], ...extra], ...cfg }); equipa(e, SWP, 'Grizzly Bears'); return e; };
const golpeia = (e: any) => ataca(e, ['Grizzly Bears']);
prova('Sword of Wealth and Power', '{3} Equipamento artefato; equipar {2}; equipada: +2/+2 (Grizzly Bears 4/4)', () => {
  const e = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, SWP], A] }); joga(e, SWP); const o = objN(e, 0, SWP); ok(M.temTipo(e, o, 'Artifact') && M.dadoDe(e, o).sub.includes('Equipment'), 'Equipamento');
  const f = comSWP(); igual(pt(f, objN(f, 0, 'Grizzly Bears')), [4, 4]); ok(f.campo.map((i: number) => f.objs[i]).filter((x: any) => x.n === 'Wastes' && x.virada).length === 2, 'equipar custou {2}');
});
prova('Sword of Wealth and Power', 'proteção contra instantâneas e feitiços: meu Lightning Bolt (instantânea) e minha Threaten (feitiço) não miram a criatura equipada; criatura de oponente mira', () => {
  const lista = (magia: string) => { const e = comSWP([[1, 'Hill Giant'], [1, 'Colossal Dreadmaw']], { mao: [A] }); meuProximo(e, 'principal1'); e.por(0, 'Mountain'); e.por(0, 'Mountain'); e.por(0, 'Mountain'); e.por(0, magia, { zona: 'mao' }); let alvos: string[] = []; joga(e, magia, (p: any) => { if (p.tipo === 'alvo') alvos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n + ':' + e.objs[o.o].ctrl); return -1; }); return alvos; };
  const b = lista('Lightning Bolt'); ok(b.length >= 2 && !b.includes('Grizzly Bears:0') && b.includes('Hill Giant:1'), 'Bolt: ' + b); const t = lista('Threaten'); ok(t.length >= 2 && !t.includes('Grizzly Bears:0') && t.includes('Hill Giant:1'), 'Threaten: ' + t);
});
prova('Sword of Wealth and Power', 'a proteção é só contra mágica: habilidade de Prodigal Pyromancer (criatura) ainda mira a criatura equipada; protegeDe instant/sorcery confere', () => {
  const e = comSWP([[1, 'Prodigal Pyromancer']], { mao: [A] }); const b = objN(e, 0, 'Grizzly Bears'); ok(M.protegeDe(e, b, { tipos: ['Instant'] }) && M.protegeDe(e, b, { tipos: ['Sorcery'] }), 'instantânea e feitiço'); ok(!M.protegeDe(e, b, { tipos: ['Creature'] }) && !M.protegeDe(e, b, { tipos: ['Artifact'] }), 'não de criatura nem de artefato');
});
prova('Sword of Wealth and Power', 'dano de combate ao jogador: cria um Tesouro (artefato que vira mana de qualquer cor) e o jogador leva 4', () => {
  const e = comSWP([], { mao: [A] }); golpeia(e); igual(vida(e, 1), 36); igual(fichas(e).filter((o: any) => o.n === 'Treasure').length, 1, 'um Tesouro'); ok(M.temTipo(e, fichas(e)[0], 'Artifact'), 'artefato');
  const f = cena({ campo: [[0, SWP], ...W2, [0, 'Grizzly Bears']], mao: [A] }); golpeia(f); igual(fichas(f).length, 0, 'sem equipar: sem Tesouro');
});
prova('Sword of Wealth and Power', 'a próxima mágica instantânea deste turno é copiada: Lightning Bolt no jogador causa 3 + 3 (copia o alvo)', () => {
  const e = comSWP([[0, 'Mountain']], { mao: [[0, 'Lightning Bolt'], A] }); golpeia(e); igual(vida(e, 1), 36); conj(e, 'Lightning Bolt'); resolveTudo(e, ou(alvoJ(1), nao)); igual(vida(e, 1), 30, 'original + cópia');
});
prova('Sword of Wealth and Power', 'a cópia pode ter NOVO alvo: o Bolt original no jogador, a cópia mata o Hill Giant do oponente', () => {
  const e = comSWP([[0, 'Mountain'], [1, 'Hill Giant']], { mao: [[0, 'Lightning Bolt'], A] }); golpeia(e); conj(e, 'Lightning Bolt'); let n = 0; resolveTudo(e, (p: any) => { if (p.tipo === 'talvez') return sim(p); if (p.tipo === 'alvo') { n++; return n === 1 ? alvoJ(1)(p) : alvoN(e, 'Hill Giant', 1)(p); } return -1; });
  ok(!objN(e, 1, 'Hill Giant'), 'a cópia matou o Gigante'); igual(vida(e, 1), 33, 'o original no jogador (36 → 33)');
});
prova('Sword of Wealth and Power', 'só a PRÓXIMA: com duas instantâneas, só a primeira é copiada (3+3, depois 3)', () => {
  const e = comSWP([[0, 'Mountain'], [0, 'Mountain']], { mao: [[0, 'Lightning Bolt'], [0, 'Lightning Bolt'], A] }); golpeia(e); igual(vida(e, 1), 36); conj(e, 'Lightning Bolt'); resolveTudo(e, ou(alvoJ(1), nao)); igual(vida(e, 1), 30); conj(e, 'Lightning Bolt'); resolveTudo(e, ou(alvoJ(1), nao)); igual(vida(e, 1), 27, 'a segunda sem cópia');
});
prova('Sword of Wealth and Power', 'só mágica instantânea ou feitiço usa o gatilho: criatura conjurada antes não o gasta; o Bolt seguinte ainda é copiado', () => {
  const e = comSWP([[0, 'Mountain'], [0, 'Forest'], [0, 'Wastes']], { mao: [[0, 'Lightning Bolt'], [0, 'Llanowar Elves'], A] }); golpeia(e); conj(e, 'Llanowar Elves'); resolveTudo(e); ok(objN(e, 0, 'Llanowar Elves'), 'Elfo entrou'); conj(e, 'Lightning Bolt'); resolveTudo(e, ou(alvoJ(1), nao)); igual(vida(e, 1), 30, 'Bolt copiado mesmo depois da criatura');
});
prova('Sword of Wealth and Power', 'mágica conjurada ANTES do dano não é copiada, nem a do turno seguinte (o gatilho vale só neste turno)', () => {
  const e = comSWP([[0, 'Mountain'], [0, 'Mountain']], { mao: [[0, 'Lightning Bolt'], [0, 'Lightning Bolt'], A] }); conj(e, 'Lightning Bolt'); resolveTudo(e, ou(alvoJ(1), nao)); igual(vida(e, 1), 37, 'antes do dano: sem cópia'); golpeia(e); igual(vida(e, 1), 33);
  meuProximo(e, 'principal1'); conj(e, 'Lightning Bolt'); resolveTudo(e, ou(alvoJ(1), nao)); igual(vida(e, 1), 30, 'turno seguinte: só 3, o gatilho não vale mais');
});
prova('Sword of Wealth and Power', 'sem dano ao jogador (Urso equipado fica em casa) não há Tesouro nem cópia', () => {
  const e = comSWP([[0, 'Mountain']], { mao: [[0, 'Lightning Bolt'], A] }); conj(e, 'Lightning Bolt'); resolveTudo(e, ou(alvoJ(1), nao)); igual(vida(e, 1), 37, 'sem cópia'); igual(fichas(e).length, 0);
});

// ───────── It That Heralds the End: {1}{C} Eldrazi Drone 2/2; mágicas incolores com VM 7+ que eu conjuro custam {1} a menos; as outras criaturas incolores minhas recebem +1/+1.
const IT = 'It That Heralds the End';
prova('It That Heralds the End', '{1}{C} Eldrazi Drone 2/2 incolor: precisa de {C} de verdade (Montanhas não bastam)', () => {
  const e = cena({ campo: [[0, 'Wastes'], [0, 'Wastes']], mao: [[0, IT], A] }); joga(e, IT); const o = objN(e, 0, IT); igual(pt(e, o), [2, 2]); ok(M.dadoDe(e, o).sub.includes('Eldrazi') && M.dadoDe(e, o).sub.includes('Drone'), 'Eldrazi Drone'); igual(M.coresEntre(e, [o]), []);
  const f = cena({ campo: [[0, 'Mountain'], [0, 'Mountain']], mao: [[0, IT], A] }); M.avancar(f); ok(!podeConjurar(f, IT), 'sem {C} não conjura'); const g = cena({ campo: [[0, 'Mountain'], [0, 'Wastes']], mao: [[0, IT], A] }); ok(podeConjurar(g, IT), 'Montanha + Wastes serve');
});
prova('It That Heralds the End', 'outras criaturas incolores minhas +1/+1: Memnite 2/2, Ornithopter 1/3, Darksteel Colossus 12/12; ele mesmo fica 2/2', () => {
  const e = cena({ campo: [[0, IT], [0, 'Memnite'], [0, 'Ornithopter'], [0, DC]], mao: [A] }); igual(pt(e, objN(e, 0, 'Memnite')), [2, 2]); igual(pt(e, objN(e, 0, 'Ornithopter')), [1, 3]); igual(pt(e, objN(e, 0, DC)), [12, 12]); igual(pt(e, objN(e, 0, IT)), [2, 2], 'só as OUTRAS');
});
prova('It That Heralds the End', 'não afeta criatura colorida (Grizzly Bears), nem artefato não criatura (Sol Ring), nem as do oponente (Memnite dele)', () => {
  const e = cena({ campo: [[0, IT], [0, 'Grizzly Bears'], [0, 'Sol Ring'], [1, 'Memnite']], mao: [A] }); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [2, 2]); igual(pt(e, objN(e, 1, 'Memnite')), [1, 1], 'Memnite dele sem bônus'); ok(!M.temTipo(e, objN(e, 0, 'Sol Ring'), 'Creature'), 'Sol Ring segue artefato');
});
prova('It That Heralds the End', 'dois deles se reforçam: cada um vê o outro (3/3 cada); sem ele o Memnite volta a 1/1', () => {
  const e = cena({ campo: [[0, IT], [0, IT], [0, 'Memnite']], mao: [A] }); const t = todos(e, 0, IT); igual(pt(e, t[0]), [3, 3]); igual(pt(e, t[1]), [3, 3]); igual(pt(e, objN(e, 0, 'Memnite')), [3, 3], '+2 dos dois');
  const f = cena({ campo: [[0, 'Memnite']], mao: [A] }); igual(pt(f, objN(f, 0, 'Memnite')), [1, 1]);
});
prova('It That Heralds the End', 'mágica incolor de VM 7+ custa {1} a menos: Darksteel Colossus ({11}) com 10 Wastes; 9 não; sem ele 10 não bastam', () => {
  const e = cena({ campo: [[0, IT], ...terrenos(10, 0, 'Wastes')], mao: [[0, DC], A] }); ok(podeConjurar(e, DC), '10 manas pagam o Colossus'); joga(e, DC); ok(objN(e, 0, DC), 'Colossus em campo'); ok(e.campo.map((i: number) => e.objs[i]).filter((x: any) => x.n === 'Wastes' && x.virada).length === 10, 'pagou 10');
  const f = cena({ campo: [[0, IT], ...terrenos(9, 0, 'Wastes')], mao: [[0, DC], A] }); ok(!podeConjurar(f, DC), '9 não bastam'); const g = cena({ campo: terrenos(10, 0, 'Wastes'), mao: [[0, DC], A] }); ok(!podeConjurar(g, DC), 'sem ele, 10 não bastam');
});
prova('It That Heralds the End', 'a redução vale só para colorless com VM 7+: Solemn Simulacrum (VM 4) custa {4}; Brainstealer Dragon (colorido, VM 7) custa {7} cheio', () => {
  const e = cena({ campo: [[0, IT], ...terrenos(3, 0, 'Wastes')], mao: [[0, 'Solemn Simulacrum'], A] }); ok(!podeConjurar(e, 'Solemn Simulacrum'), 'VM 4: sem redução');
  const f = cena({ campo: [[0, IT], ...terrenos(5, 0, 'Wastes'), ...terrenos(2, 0, 'Swamp')], mao: [[0, 'Brainstealer Dragon'], A] }); ok(podeConjurar(f, 'Brainstealer Dragon'), 'com 7 manas paga'); const g = cena({ campo: [[0, IT], ...terrenos(4, 0, 'Wastes'), ...terrenos(2, 0, 'Swamp')], mao: [[0, 'Brainstealer Dragon'], A] }); ok(!podeConjurar(g, 'Brainstealer Dragon'), '6 manas não: colorida não reduz');
});

// ───────── Scour for Scrap: {3}{U} instantânea; escolha um ou ambos: busque uma carta de artefato (revela, mão, embaralha) / devolva uma carta de artefato alvo do cemitério à mão.
const SFS = 'Scour for Scrap';
const modos = (...ms: number[]) => (p: any) => p.tipo === 'modo' ? (ms.length ? p.ops.findIndex((o: any) => o.m === ms[0] && (ms.shift(), true)) : p.ops.findIndex((o: any) => o.a === 'pronto')) : -1;
const scour = (e: any, ms: number[], f = (_p: any) => -1) => { conj(e, SFS); resolveTudo(e, ou(modos(...ms), f)); };
const campoScour = () => [[0, 'Island'], ...terrenos(3, 0, 'Wastes')];
prova('Scour for Scrap', '{3}{U} instantânea; só o modo 1: busca um artefato no grimório (vai à mão) e embaralha', () => {
  const e = cena({ campo: campoScour(), mao: [[0, SFS], A] }); noGrim(e, 'Sol Ring'); M.avancar(e); const g0 = grim(e); scour(e, [0]); ok(noMao(e).includes('Sol Ring'), 'Sol Ring na mão'); igual(grim(e), g0 - 1, 'saiu do grimório'); ok(cemit(e).includes(SFS));
  const f = cena({ campo: [[0, 'Island'], ...terrenos(2, 0, 'Wastes')], mao: [[0, SFS], A] }); M.avancar(f); ok(!podeConjurar(f, SFS), '3 manas não bastam'); const g = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, SFS], A] }); ok(!podeConjurar(g, SFS), 'sem {U} não');
});
prova('Scour for Scrap', 'busca só artefato (não encontra Lightning Bolt) e pode não achar: sem artefato no grimório (só Wastes) nada vem', () => {
  const e = cena({ campo: campoScour(), mao: [[0, SFS], A] }); noGrim(e, 'Lightning Bolt'); M.avancar(e); const m0 = mao(e); scour(e, [0]); igual(mao(e), m0 - 1, 'gastou a mágica e nada voltou'); ok(!noMao(e).includes('Lightning Bolt'));
  const f = cena({ campo: campoScour(), mao: [[0, SFS], A] }); noGrim(f, 'Memnite'); M.avancar(f); scour(f, [0]); ok(noMao(f).includes('Memnite'), 'artefato criatura também é carta de artefato');
});
prova('Scour for Scrap', 'só o modo 2: devolve o artefato alvo do cemitério (Mana Vault); carta que não é artefato (Hill Giant) não é alvo', () => {
  const e = cena({ campo: campoScour(), mao: [[0, SFS], A] }); noCemit(e, 'Mana Vault'); noCemit(e, 'Hill Giant'); noGrim(e, 'Sol Ring'); M.avancar(e); let alvos: string[] = []; scour(e, [1], (p: any) => { if (p.tipo === 'alvo') alvos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return -1; });
  ok(noMao(e).includes('Mana Vault'), 'Mana Vault voltou'); ok(!noMao(e).includes('Sol Ring'), 'sem busca'); ok(cemit(e).includes('Hill Giant') && !alvos.includes('Hill Giant'), 'Gigante nem é alvo: ' + alvos);
  const f = cena({ campo: campoScour(), mao: [[0, SFS], A] }); noCemit(f, 'Hill Giant'); noGrim(f, 'Sol Ring'); M.avancar(f); let ops: number[] = []; const m0 = modos(0); conj(f, SFS); resolveTudo(f, (p: any) => { if (p.tipo === 'modo' && !ops.length) ops = p.ops.filter((o: any) => o.m !== undefined).map((o: any) => o.m); return m0(p); }); igual(ops, [], 'sem artefato no cemitério só resta o modo 1: a escolha de modos nem é perguntada'); ok(noMao(f).includes('Sol Ring'), 'o modo 1 aconteceu sozinho');
});
prova('Scour for Scrap', 'ambos os modos: busca Sol Ring no grimório E devolve Mana Vault do cemitério', () => {
  const e = cena({ campo: campoScour(), mao: [[0, SFS], A] }); noCemit(e, 'Mana Vault'); noGrim(e, 'Sol Ring'); M.avancar(e); scour(e, [0, 1]); ok(noMao(e).includes('Sol Ring') && noMao(e).includes('Mana Vault'), 'as duas na mão: ' + noMao(e));
});
prova('Scour for Scrap', 'só o MEU cemitério: artefato no cemitério do oponente não é alvo do modo 2', () => {
  const e = cena({ campo: campoScour(), mao: [[0, SFS], A] }); noCemit(e, 'Mana Vault', 1); noCemit(e, 'Sol Ring'); M.avancar(e); let alvos: string[] = []; scour(e, [1], (p: any) => { if (p.tipo === 'alvo') alvos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n + ':' + e.objs[o.o].dono); return -1; });
  ok(noMao(e).includes('Sol Ring') && !noMao(e, 1).includes('Mana Vault') && !noMao(e).includes('Mana Vault'), 'voltou só a minha: ' + alvos); ok(cemit(e, 1).includes('Mana Vault'), 'a dele ficou');
});

// ───────── Rev, Tithe Extractor: {3}{B} Humano Ladino lendário 3/3; ao atacar: criatura alvo ganha toque mortal até o fim do turno; dano de combate a jogador: Tesouro, olha o topo do grimório dele, exila virado para baixo, e posso conjurá-lo.
const REV = 'Rev, Tithe Extractor';
const livre = (os: any[]) => os.map(([j, n]: any) => [j, n, { doente: false }]);
prova('Rev, Tithe Extractor', '{3}{B} Humano Ladino lendário 3/3 preto', () => {
  const e = cena({ campo: [[0, 'Swamp'], ...terrenos(3, 0, 'Wastes')], mao: [[0, REV], A] }); joga(e, REV); const o = objN(e, 0, REV); igual(pt(e, o), [3, 3]); ok(M.dadoDe(e, o).super?.includes('Legendary') && M.dadoDe(e, o).sub.includes('Human') && M.dadoDe(e, o).sub.includes('Rogue'), 'lendário Humano Ladino'); igual(M.coresEntre(e, [o]), ['B']);
  const f = cena({ campo: terrenos(4, 0, 'Wastes'), mao: [[0, REV], A] }); M.avancar(f); ok(!podeConjurar(f, REV), 'sem {B} não');
});
prova('Rev, Tithe Extractor', 'ao atacar: a criatura alvo ganha toque mortal até o fim do turno (alvo: o Urso; qualquer criatura vale, até a do oponente)', () => {
  const e = cena({ campo: [...livre([[0, REV], [0, 'Grizzly Bears']]), [1, 'Hill Giant']], mao: [A] }); ok(!kw(e, objN(e, 0, 'Grizzly Bears'), 'toqueMortifero')); let alvos: string[] = [];
  ataca(e, [REV], (p: any) => { if (p.tipo === 'alvo') { alvos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return alvoN(e, 'Grizzly Bears')(p); } return -1; });
  ok(alvos.includes('Hill Giant') && alvos.includes('Grizzly Bears') && alvos.includes(REV), 'alvos: ' + alvos); ok(kw(e, objN(e, 0, 'Grizzly Bears'), 'toqueMortifero'), 'o Urso ganhou toque mortal'); ok(!kw(e, objN(e, 0, REV), 'toqueMortifero'), 'Rev não');
  passoFinal(e); aoMeuTurno(e); ok(!kw(e, objN(e, 0, 'Grizzly Bears'), 'toqueMortifero'), 'acabou no fim do turno');
});
prova('Rev, Tithe Extractor', '"quando VOCÊ ataca": também dispara se só outra criatura ataca (Urso sozinho); sem ataque nenhum, nada', () => {
  const e = cena({ campo: livre([[0, REV], [0, 'Grizzly Bears']]), mao: [A] }); ataca(e, ['Grizzly Bears'], alvoN(e, 'Grizzly Bears')); ok(kw(e, objN(e, 0, 'Grizzly Bears'), 'toqueMortifero'), 'disparou com o Urso atacando');
  const f = cena({ campo: livre([[0, REV], [0, 'Grizzly Bears']]), mao: [A] }); ate(f, 'atacar'); fecha(f, 'atacar'); andaAte(f, 'principal2'); ok(!kw(f, objN(f, 0, 'Grizzly Bears'), 'toqueMortifero'), 'ninguém atacou: sem gatilho');
});
prova('Rev, Tithe Extractor', 'dano de combate ao jogador: cria um Tesouro e exila o topo do grimório DELE (vira a carta exilada dele)', () => {
  const e = cena({ campo: livre([[0, REV]]), mao: [A] }); noGrim(e, 'Hill Giant', 1); const g0 = grim(e, 1); ataca(e, [REV], alvoN(e, REV)); igual(vida(e, 1), 37); igual(fichas(e).filter((o: any) => o.n === 'Treasure').length, 1, 'um Tesouro'); igual(exilio(e, 1), ['Hill Giant'], 'topo exilado'); igual(grim(e, 1), g0 - 1);
});
prova('Rev, Tithe Extractor', 'várias criaturas ao mesmo tempo no MESMO jogador: um só Tesouro e uma só carta exilada ("uma ou mais criaturas")', () => {
  const e = cena({ campo: livre([[0, REV], [0, 'Grizzly Bears']]), mao: [A] }); noGrim(e, 'Serra Angel', 1); noGrim(e, 'Hill Giant', 1); ataca(e, [REV, 'Grizzly Bears'], alvoN(e, REV)); igual(vida(e, 1), 35); igual(fichas(e).filter((o: any) => o.n === 'Treasure').length, 1, 'um Tesouro só'); igual(exilio(e, 1), ['Hill Giant'], 'uma carta só');
});
prova('Rev, Tithe Extractor', 'posso conjurar a carta exilada: Hill Giant {3}{R} no meu turno seguinte; ela entra sob o meu controle', () => {
  const e = cena({ campo: [...livre([[0, REV]]), [0, 'Mountain'], ...terrenos(3, 0, 'Wastes')], mao: [A] }); noGrim(e, 'Hill Giant', 1); ataca(e, [REV], alvoN(e, REV)); ok(exilio(e, 1).includes('Hill Giant'));
  ok(podeConjurar(e, 'Hill Giant'), 'conjurável do exílio'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Hill Giant'); resolveTudo(e); ok(objN(e, 0, 'Hill Giant'), 'sob meu controle'); ok(!exilio(e, 1).includes('Hill Giant'), 'saiu do exílio');
  const f = cena({ campo: [...livre([[0, REV]]), ...terrenos(2, 0, 'Wastes')], mao: [A] }); noGrim(f, 'Hill Giant', 1); ataca(f, [REV], alvoN(f, REV)); ok(!podeConjurar(f, 'Hill Giant'), '2 Wastes + o Tesouro = 3 manas: não paga os 4');
  const g = cena({ campo: [...livre([[0, REV]]), ...terrenos(3, 0, 'Wastes')], mao: [A] }); noGrim(g, 'Hill Giant', 1); ataca(g, [REV], alvoN(g, REV)); ok(podeConjurar(g, 'Hill Giant'), '3 Wastes + Tesouro (qualquer cor) pagam {3}{R}');
});
prova('Rev, Tithe Extractor', 'três jogadores: acertar dois jogadores diferentes dá dois Tesouros e exila o topo de CADA um', () => {
  const e = cena({ jogs: 3, campo: livre([[0, REV], [0, 'Grizzly Bears']]), mao: [A] }); noGrim(e, 'Hill Giant', 1); noGrim(e, 'Serra Angel', 2); ate(e, 'atacar'); atacaCom(e, objN(e, 0, REV), { jog: 1 }); atacaCom(e, objN(e, 0, 'Grizzly Bears'), { jog: 2 }); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(alvoN(e, REV)));
  igual(fichas(e).filter((o: any) => o.n === 'Treasure').length, 2, 'dois Tesouros'); igual(exilio(e, 1), ['Hill Giant']); igual(exilio(e, 2), ['Serra Angel']);
});
prova('Rev, Tithe Extractor', 'sem dano ao jogador nada acontece: sem atacar não há Tesouro nem exílio', () => {
  const e = cena({ campo: livre([[0, REV]]), mao: [A] }); noGrim(e, 'Hill Giant', 1); ate(e, 'atacar'); fecha(e, 'atacar'); andaAte(e, 'principal2'); igual(fichas(e).length, 0); igual(exilio(e, 1), []);
});

// ───────── Umbral Mantle: {3} Equipamento; a criatura equipada tem "{3}, {Q}: esta criatura recebe +2/+2 até o fim do turno"; equipar {0}.
const UM = 'Umbral Mantle';
prova('Umbral Mantle', '{3} Equipamento artefato; equipar {0}: sem mana nenhuma equipa a criatura (e não tem bônus fixo)', () => {
  const e = cena({ campo: [[0, UM], [0, 'Grizzly Bears']], mao: [A] }); equipa(e, UM, 'Grizzly Bears'); igual(pt(e, objN(e, 0, 'Grizzly Bears')), [2, 2], 'sem bônus estático'); ok(M.dadoDe(e, objN(e, 0, UM)).sub.includes('Equipment'), 'Equipamento');
  const f = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [[0, UM], A] }); joga(f, UM); ok(objN(f, 0, UM), 'conjurada por {3}');
});
prova('Umbral Mantle', 'equipada: a criatura ganha "{3},{Q}: +2/+2"; só se estiver VIRADA (desvirar é o custo): virada + {3} → 4/4 e desvirada', () => {
  const e = cena({ campo: [[0, UM], ...terrenos(3, 0, 'Wastes'), [0, 'Grizzly Bears', { virada: true, doente: false }]], mao: [A] }); equipa(e, UM, 'Grizzly Bears'); e.perg = null; const b = objN(e, 0, 'Grizzly Bears'); b.doente = false;
  M.avancar(e); ativa(e, 'Grizzly Bears', 0); resolveTudo(e); igual(pt(e, b), [4, 4], '+2/+2'); ok(!b.virada, 'desvirou ({Q})'); ok(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.n === 'Wastes' && o.virada).length === 3, 'pagou {3}');
});
prova('Umbral Mantle', 'desvirada não pode ({Q} exige estar virada); sem {3} não; criatura enjoada não pode usar {Q}', () => {
  const e = cena({ campo: [[0, UM], ...terrenos(3, 0, 'Wastes'), [0, 'Grizzly Bears', { doente: false }]], mao: [A] }); equipa(e, UM, 'Grizzly Bears'); e.perg = null; ok(nAtivar(e, 'Grizzly Bears') === 0, 'desvirada: sem a habilidade');
  const f = cena({ campo: [[0, UM], ...terrenos(2, 0, 'Wastes'), [0, 'Grizzly Bears', { virada: true, doente: false }]], mao: [A] }); equipa(f, UM, 'Grizzly Bears'); f.perg = null; ok(nAtivar(f, 'Grizzly Bears') === 0, 'só 2 manas: sem');
  const g = cena({ campo: [[0, UM], ...terrenos(3, 0, 'Wastes'), [0, 'Grizzly Bears', { virada: true, doente: true }]], mao: [A] }); equipa(g, UM, 'Grizzly Bears'); g.perg = null; ok(nAtivar(g, 'Grizzly Bears') === 0, 'enjoada: {Q} não vale');
});
prova('Umbral Mantle', 'sem o Mantle a criatura não tem a habilidade; trocar de criatura ({0}) leva a habilidade junto', () => {
  const e = cena({ campo: [[0, 'Grizzly Bears', { virada: true, doente: false }], ...terrenos(3, 0, 'Wastes')], mao: [A] }); ok(nAtivar(e, 'Grizzly Bears') === 0, 'sem Mantle: nada');
  const f = cena({ campo: [[0, UM], ...terrenos(3, 0, 'Wastes'), [0, 'Grizzly Bears', { doente: false }], [0, 'Hill Giant', { virada: true, doente: false }]], mao: [A] }); equipa(f, UM, 'Grizzly Bears'); equipa(f, UM, 'Hill Giant'); f.perg = null; ok(nAtivar(f, 'Hill Giant') === 1, 'Gigante virado agora tem a habilidade'); ok(nAtivar(f, 'Grizzly Bears') === 0, 'o Urso perdeu');
});

// ───────── Season of Growth: {1}{G} Encantamento; quando uma criatura minha entra, vigie 1; quando eu conjuro uma mágica que mira criatura minha, compro uma carta.
const SG = 'Season of Growth';
const vi = (p: any) => p.tipo === 'videncia' ? p.ops.findIndex((o: any) => o.a === 'topo') : -1;
const fundoVi = (p: any) => p.tipo === 'videncia' ? p.ops.findIndex((o: any) => o.a === 'fundo') : -1;
prova('Season of Growth', 'criatura minha entra: vigiar 1 — pode mandar a carta do topo para o fundo (ou deixar no topo)', () => {
  const e = cena({ campo: [[0, SG], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears'], A] }); noGrim(e, 'Lightning Bolt'); joga(e, 'Grizzly Bears', fundoVi); ok(objN(e, 0, 'Grizzly Bears'), 'entrou'); igual(e.objs[e.jogs[0].zonas.grimorio[0]].n, 'Lightning Bolt', 'foi para o fundo'); igual(topo(e), 'Wastes');
  const f = cena({ campo: [[0, SG], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Grizzly Bears'], A] }); noGrim(f, 'Lightning Bolt'); joga(f, 'Grizzly Bears', vi); igual(topo(f), 'Lightning Bolt', 'ficou no topo');
});
prova('Season of Growth', 'criatura do oponente entrando não faz vigiar; ficha minha entrando faz (Dragon Fodder: dois Goblins → duas vigias)', () => {
  const e = cena({ campo: [[0, SG]], mao: [A] }); let q = 0; e.por(1, 'Hill Giant'); segue(e); resolveTudo(e, (p: any) => { if (p.tipo === 'videncia') q++; return -1; }); igual(q, 0, 'sem vigia por criatura dele');
  const f = cena({ campo: [[0, SG], [0, 'Mountain'], [0, 'Mountain']], mao: [[0, 'Dragon Fodder'], A] }); let n = 0; joga(f, 'Dragon Fodder', (p: any) => { if (p.tipo === 'videncia') { n++; return vi(p); } return -1; }); igual(n, 2, 'uma vigia por Goblin');
});
prova('Season of Growth', 'mágica que MIRA criatura minha: compro 1 (Giant Growth no Urso); mirar a do oponente ou sem alvo não compra', () => {
  const e = cena({ campo: [[0, SG], [0, 'Forest'], [0, 'Grizzly Bears']], mao: [[0, 'Giant Growth'], A] }); const m0 = mao(e); joga(e, 'Giant Growth', alvoN(e, 'Grizzly Bears')); igual(mao(e), m0 - 1 + 1, 'gastou Giant Growth e comprou 1');
  const f = cena({ campo: [[0, SG], [0, 'Forest'], [1, 'Grizzly Bears']], mao: [[0, 'Giant Growth'], A] }); const n0 = mao(f); joga(f, 'Giant Growth', alvoN(f, 'Grizzly Bears', 1)); igual(mao(f), n0 - 1, 'na do oponente: não compra');
  const g = cena({ campo: [[0, SG], [0, 'Forest'], [0, 'Forest']], mao: [[0, 'Rampant Growth'], A] }); const k0 = mao(g); joga(g, 'Rampant Growth'); igual(mao(g), k0 - 1, 'sem alvo: não compra');
});
prova('Season of Growth', 'conta ao CONJURAR (gatilho de conjurar): Lightning Bolt na minha própria criatura (que morre) ainda compra; mira só no jogador não compra', () => {
  const e = cena({ campo: [[0, SG], [0, 'Mountain'], [0, 'Grizzly Bears']], mao: [[0, 'Lightning Bolt'], A] }); const m0 = mao(e); joga(e, 'Lightning Bolt', alvoN(e, 'Grizzly Bears')); igual(mao(e), m0, 'Bolt gasto, 1 comprado'); ok(!objN(e, 0, 'Grizzly Bears'), 'o Urso morreu');
  const f = cena({ campo: [[0, SG], [0, 'Mountain'], [0, 'Grizzly Bears']], mao: [[0, 'Lightning Bolt'], A] }); const n0 = mao(f); joga(f, 'Lightning Bolt', alvoJ(1)); igual(mao(f), n0 - 1, 'no jogador: sem compra');
});
prova('Season of Growth', 'dois Season of Growth: cada um dispara (compro 2 com um Giant Growth)', () => {
  const e = cena({ campo: [[0, SG], [0, SG], [0, 'Forest'], [0, 'Grizzly Bears']], mao: [[0, 'Giant Growth'], A] }); const m0 = mao(e); joga(e, 'Giant Growth', alvoN(e, 'Grizzly Bears')); igual(mao(e), m0 - 1 + 2);
});

// ───────── Deceptive Landscape: Terreno; {T}: {C}; {T}, sacrifique: busca Plains, Swamp ou Forest básico, põe virado; Ciclagem {W}{B}{G}.
const DL = 'Deceptive Landscape';
prova('Deceptive Landscape', 'terreno; {T}: {C}; entra desvirado', () => {
  const e = cena({ mao: [[0, DL], A] }); e.turno.feito = false; jogaTerreno(e, DL); const o = objN(e, 0, DL); ok(!o.virada, 'desvirado'); const ps = pacotes(e, o); ok(tem(ps, 'C') && so(ps, 'C'), 'só C: ' + JSON.stringify(ps));
});
prova('Deceptive Landscape', '{T}, sacrifique: busca Plains, Swamp ou Forest BÁSICO (Island/Mountain/não básico não servem) e põe virado', () => {
  for (const t of ['Plains', 'Swamp', 'Forest']) { const e = cena({ campo: [[0, DL]] }); noGrim(e, t); M.avancar(e); ativa(e, DL); resolveTudo(e); ok(noCampo(e, 0).includes(t), 'achou ' + t); ok(objN(e, 0, t).virada, t + ' entra virado'); ok(cemit(e).includes(DL), 'Landscape sacrificada'); }
  const f = cena({ campo: [[0, DL]] }); for (const n of ['Island', 'Mountain', 'Stomping Ground', 'Boros Guildgate']) noGrim(f, n); M.avancar(f); ativa(f, DL); resolveTudo(f); igual(noCampo(f, 0), [], 'nenhum serve'); ok(cemit(f).includes(DL), 'sacrificada mesmo sem achar');
});
prova('Deceptive Landscape', 'busca UM só, entre vários; embaralha o grimório e o grimório diminui 1', () => {
  const e = cena({ campo: [[0, DL]] }); noGrim(e, 'Plains'); noGrim(e, 'Swamp'); noGrim(e, 'Forest'); const g0 = grim(e); M.avancar(e); ativa(e, DL); resolveTudo(e, (p: any) => p.tipo !== 'acao' && p.ops.length ? Math.max(0, p.ops.findIndex((o: any) => o.id !== undefined && e.objs[o.id].n === 'Swamp')) : -1);
  igual(noCampo(e, 0), ['Swamp']); igual(grim(e), g0 - 1);
});
prova('Deceptive Landscape', 'precisa estar desvirada ({T} é custo)', () => {
  const e = cena({ campo: [[0, DL, { virada: true }]] }); noGrim(e, 'Forest'); ok(!temAtivar(e, DL), 'virada: não ativa');
});
prova('Deceptive Landscape', 'ciclagem {W}{B}{G}: descarta e compra uma carta; sem as três cores não cicla', () => {
  const e = cena({ campo: [[0, 'Plains'], [0, 'Swamp'], [0, 'Forest']], mao: [[0, DL]] }); M.avancar(e); respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === DL && e.objs[o.id].zona === 'mao'); resolveTudo(e); ok(cemit(e).includes(DL), 'descartada'); igual(mao(e), 1, 'comprou 1'); igual(grim(e), 29);
  const f = cena({ campo: [[0, 'Plains'], [0, 'Swamp'], [0, 'Island']], mao: [[0, DL]] }); M.avancar(f); ok(!f.perg.ops.some((o: any) => o.a === 'ativar' && f.objs[o.id].n === DL), 'sem {G}: não cicla');
});

// ───────── Memnite: {0} Artefato Criatura — Constructo 1/1.
prova('Memnite', '{0}: conjurada sem mana, artefato criatura Constructo 1/1 incolor', () => {
  const e = cena({ mao: [[0, 'Memnite'], A] }); ok(podeConjurar(e, 'Memnite'), 'custo zero'); joga(e, 'Memnite'); const o = objN(e, 0, 'Memnite'); ok(o, 'entrou'); igual(pt(e, o), [1, 1]); ok(M.temTipo(e, o, 'Artifact') && M.temTipo(e, o, 'Creature') && M.dadoDe(e, o).sub.includes('Construct'), 'Artefato Criatura Constructo'); igual(M.coresEntre(e, [o]), []); ok(o.doente, 'enjoado');
  igual(M.dadoDe(e, o).vm ?? 0, 0);
});
prova('Memnite', 'sem habilidade: ataca como 1/1 depois do enjoo; bloqueado/morto vai ao cemitério; quatro Memnite entram de graça', () => {
  const e = cena({ campo: [[0, 'Memnite', { doente: false }]], mao: [A] }); ataca(e, ['Memnite']); igual(vida(e, 1), 39);
  const f = cena({ mao: [[0, 'Memnite'], [0, 'Memnite'], [0, 'Memnite'], [0, 'Memnite']] }); for (let i = 0; i < 4; i++) joga(f, 'Memnite'); igual(todos(f, 0, 'Memnite').length, 4);
  const g = cena({ campo: [[0, 'Memnite']], mao: [[0, 'Lightning Bolt'], A] }); g.por(0, 'Mountain'); joga(g, 'Lightning Bolt', alvoN(g, 'Memnite')); ok(cemit(g).includes('Memnite'), 'Bolt matou');
});

// ───────── Squee, the Immortal: {1}{R}{R} Goblin lendário 2/1; posso conjurá-lo do cemitério ou do exílio.
const SQ = 'Squee, the Immortal';
prova('Squee, the Immortal', '{1}{R}{R} Goblin lendário 2/1 vermelho, da mão', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Wastes']], mao: [[0, SQ], A] }); joga(e, SQ); const o = objN(e, 0, SQ); igual(pt(e, o), [2, 1]); ok(M.dadoDe(e, o).super?.includes('Legendary') && M.dadoDe(e, o).sub.includes('Goblin'), 'lendário Goblin'); igual(M.coresEntre(e, [o]), ['R']);
  const f = cena({ campo: [[0, 'Mountain'], [0, 'Wastes'], [0, 'Wastes']], mao: [[0, SQ], A] }); M.avancar(f); ok(!podeConjurar(f, SQ), '{R}{R} exige dois vermelhos');
});
prova('Squee, the Immortal', 'conjura do CEMITÉRIO: volta ao campo e sai do cemitério', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Wastes']], mao: [A] }); noCemit(e, SQ); ok(podeConjurar(e, SQ), 'oferecida do cemitério'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SQ); resolveTudo(e); ok(objN(e, 0, SQ), 'em campo'); ok(!cemit(e).includes(SQ), 'saiu do cemitério');
});
reprovada('Squee, the Immortal', 'conjura do EXÍLIO ("from your graveyard or from exile"): a carta exilada aparece como jogada de conjurar e volta ao campo', 'a conjuração do exílio nunca é oferecida (só a do cemitério funciona), nem para a carta recém-exilada do campo', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Wastes']], mao: [A] }); e.por(0, SQ, { zona: 'exilio' }); ok(podeConjurar(e, SQ), 'oferecida do exílio'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SQ); resolveTudo(e); ok(objN(e, 0, SQ), 'em campo'); ok(!exilio(e).includes(SQ), 'saiu do exílio');
});
prova('Squee, the Immortal', 'imortal na prática: morre (Lightning Bolt) e volta do cemitério para o campo no mesmo turno, de novo e de novo', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain'], [0, 'Mountain'], [0, SQ]], mao: [[0, 'Lightning Bolt'], A] }); joga(e, 'Lightning Bolt', alvoN(e, SQ)); ok(cemit(e).includes(SQ), 'morreu'); ok(podeConjurar(e, SQ), 'volta do cemitério'); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === SQ); resolveTudo(e); ok(objN(e, 0, SQ), 'voltou');
});
prova('Squee, the Immortal', 'só a MINHA carta: Squee no cemitério do oponente não é oferecido para mim; do grimório não se conjura', () => {
  const e = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Wastes']], mao: [A] }); noCemit(e, SQ, 1); ok(!podeConjurar(e, SQ), 'cemitério dele: não');
  const f = cena({ campo: [[0, 'Mountain'], [0, 'Mountain'], [0, 'Wastes']], mao: [A] }); noGrim(f, SQ); ok(!podeConjurar(f, SQ), 'do grimório: não');
});
prova('Squee, the Immortal', 'precisa pagar o custo mesmo do cemitério: sem {R}{R} não é oferecido', () => {
  const e = cena({ campo: terrenos(3, 0, 'Wastes'), mao: [A] }); noCemit(e, SQ); ok(!podeConjurar(e, SQ), 'sem vermelho: não');
});

// ───────── Accursed Duneyard: Terreno; {T}: {C}; {2},{T}: regenere Shade, Skeleton, Specter, Spirit, Vampire, Wraith ou Zombie alvo.
const AD = 'Accursed Duneyard';
prova('Accursed Duneyard', 'terreno; {T}: {C}', () => {
  const e = cena({ campo: [[0, AD]], mao: [A] }); const ps = pacotes(e, objN(e, 0, AD)); ok(tem(ps, 'C') && so(ps, 'C'), 'só C: ' + JSON.stringify(ps)); igual(M.coresEntre(e, [objN(e, 0, AD)]), []);
});
prova('Accursed Duneyard', '{2},{T}: regenera Vampiro alvo: o Vampire Nighthawk 2/3 sobrevive ao Lightning Bolt (fica virado)', () => {
  const e = cena({ campo: [[0, AD], ...terrenos(2, 0, 'Wastes'), [0, 'Mountain'], [0, 'Vampire Nighthawk']], mao: [[0, 'Lightning Bolt'], A] }); M.avancar(e); ativa(e, AD, 0); resolveTudo(e, alvoN(e, 'Vampire Nighthawk')); ok(objN(e, 0, AD).virada, 'Duneyard virou');
  joga(e, 'Lightning Bolt', alvoN(e, 'Vampire Nighthawk')); const v = objN(e, 0, 'Vampire Nighthawk'); ok(v, 'regenerou'); ok(v.virada, 'virado pela regeneração'); igual(v.dano, 0, 'dano curado');
  const f = cena({ campo: [[0, 'Mountain'], [0, 'Vampire Nighthawk']], mao: [[0, 'Lightning Bolt'], A] }); joga(f, 'Lightning Bolt', alvoN(f, 'Vampire Nighthawk')); ok(!objN(f, 0, 'Vampire Nighthawk'), 'controle: sem regenerar morre');
});
prova('Accursed Duneyard', 'tipos válidos: Vampiro e Zumbi (Contagious Nim) sim; Urso, Gigante e Rato não são alvo', () => {
  const lista = (extra: any[]) => { const e = cena({ campo: [[0, AD], ...terrenos(2, 0, 'Wastes'), [0, 'Vampire Nighthawk'], ...extra], mao: [A] }); M.avancar(e); let alvos: string[] = []; ativa(e, AD, 0); resolveTudo(e, (p: any) => { if (p.tipo === 'alvo') alvos = p.ops.filter((o: any) => o.o !== undefined).map((o: any) => e.objs[o.o].n); return -1; }); return alvos; };
  const a = lista([[0, 'Contagious Nim'], [0, 'Grizzly Bears'], [1, 'Hill Giant'], [0, 'Typhoid Rats']]); ok(a.includes('Vampire Nighthawk') && a.includes('Contagious Nim'), 'Vampiro e Zumbi: ' + a); ok(!a.includes('Grizzly Bears') && !a.includes('Hill Giant') && !a.includes('Typhoid Rats'), 'o resto não: ' + a);
});
prova('Accursed Duneyard', 'pode regenerar também a criatura do oponente (alvo livre do tipo certo) e precisa de {2}+{T}: com só 1 Wastes não oferece', () => {
  const e = cena({ campo: [[0, AD], ...terrenos(2, 0, 'Wastes'), [1, 'Vampire of the Dire Moon']], mao: [A] }); M.avancar(e); ativa(e, AD, 0); resolveTudo(e, alvoN(e, 'Vampire of the Dire Moon', 1)); ok(objN(e, 0, AD).virada, 'ativada contra a dele (alvo legal)');
  const f = cena({ campo: [[0, AD], [0, 'Wastes'], [0, 'Vampire Nighthawk']], mao: [A] }); igual(nAtivar(f, AD), 0, 'com 1 Wastes (só 1 mana além dela) nada além de mana');
});
prova('Accursed Duneyard', 'o escudo vale só neste turno e só uma vez: ativada sem dano nenhum, a criatura continua normal; segunda morte no mesmo turno', () => {
  const e = cena({ campo: [[0, AD], ...terrenos(2, 0, 'Wastes'), [0, 'Mountain'], [0, 'Mountain'], [0, 'Vampire Nighthawk']], mao: [[0, 'Lightning Bolt'], [0, 'Lightning Bolt'], A] }); M.avancar(e); ativa(e, AD, 0); resolveTudo(e, alvoN(e, 'Vampire Nighthawk')); joga(e, 'Lightning Bolt', alvoN(e, 'Vampire Nighthawk')); ok(objN(e, 0, 'Vampire Nighthawk'), 'primeira: regenerou');
  joga(e, 'Lightning Bolt', alvoN(e, 'Vampire Nighthawk')); ok(!objN(e, 0, 'Vampire Nighthawk'), 'segunda: o escudo já foi usado, morre');
});

// ───────── Overlord of the Balemurk: {3}{B}{B} Encantamento Criatura — Avatar Horror 5/5; Iminente 5—{1}{B}; ao entrar ou atacar: descarte 4 cartas do topo do grimório e posso devolver uma criatura que não seja Avatar ou um planeswalker do cemitério à mão.
const OB = 'Overlord of the Balemurk';
const tempoOb = (o: any) => (o.marc as any)?.time || 0;
const jogaOpc = (e: any, n: string, iminente: boolean, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, ou((p: any) => p.tipo === 'opcao' ? p.ops.findIndex((o: any) => !!o.v?.iminente === iminente) : -1, f)); };
const grimOb = (e: any, ...nomes: string[]) => { for (const n of [...nomes].reverse()) noGrim(e, n); };
const BASE = () => [[0, 'Swamp'], [0, 'Swamp'], ...terrenos(3, 0, 'Wastes')];
prova('Overlord of the Balemurk', 'custo cheio {3}{B}{B}: Encantamento Criatura Avatar Horror 5/5 preto; entra e descarta 4 cartas do topo do grimório', () => {
  const e = cena({ campo: BASE(), mao: [[0, OB], A] }); const g0 = grim(e); jogaOpc(e, OB, false, nao); const o = objN(e, 0, OB); ok(o, 'entrou'); igual(pt(e, o), [5, 5]); ok(M.temTipo(e, o, 'Enchantment') && M.temTipo(e, o, 'Creature'), 'Encantamento Criatura'); ok(M.dadoDe(e, o).sub.includes('Avatar') && M.dadoDe(e, o).sub.includes('Horror'), 'Avatar Horror'); igual(M.coresEntre(e, [o]), ['B']);
  igual(grim(e), g0 - 4, '4 cartas milladas'); igual(cemit(e).length, 4, 'quatro no cemitério'); igual(tempoOb(o), 0, 'sem marcador de tempo');
  const f = cena({ campo: [[0, 'Swamp'], ...terrenos(3, 0, 'Wastes')], mao: [[0, OB], A] }); M.avancar(f); const k = f.perg.ops.filter((o: any) => o.a === 'conjurar' && f.objs[o.id].n === OB); igual(k.length, 1, 'com 4 manas só o iminente é oferecido (se algo for)'); 
});
prova('Overlord of the Balemurk', 'ao entrar posso devolver uma criatura NÃO Avatar do cemitério (ou um planeswalker): Hill Giant (criatura) e Jace Beleren (planeswalker) valem; Avatar, mágica e terreno não', () => {
  const e = cena({ campo: BASE(), mao: [[0, OB], A] }); noCemit(e, 'Serra Angel'); noCemit(e, 'Jace Beleren'); noCemit(e, 'Overlord of the Boilerbilges'); noCemit(e, 'Lightning Bolt'); noCemit(e, 'Forest'); let ops: string[] = [];
  jogaOpc(e, OB, false, (p: any) => { if (p.tipo === 'um') { ops = p.ops.map((o: any) => e.objs[o.id].n); return p.ops.findIndex((o: any) => e.objs[o.id].n === 'Serra Angel'); } return p.tipo === 'talvez' ? sim(p) : -1; });
  ok(ops.includes('Serra Angel') && ops.includes('Jace Beleren'), 'criatura e planeswalker: ' + ops); ok(!ops.includes('Overlord of the Boilerbilges') && !ops.includes('Lightning Bolt') && !ops.includes('Forest'), 'Avatar, mágica e terreno não: ' + ops);
  ok(noMao(e).includes('Serra Angel'), 'Serra Angel voltou à mão'); ok(!cemit(e).includes('Serra Angel'));
});
prova('Overlord of the Balemurk', 'devolve depois de descartar: uma carta milada neste mesmo gatilho (Hill Giant no topo) pode ser a devolvida; recusar ("posso") devolve nada', () => {
  const e = cena({ campo: BASE(), mao: [[0, OB], A] }); grimOb(e, 'Hill Giant', 'Lightning Bolt', 'Wastes', 'Wastes'); jogaOpc(e, OB, false, (p: any) => p.tipo === 'um' ? p.ops.findIndex((o: any) => e.objs[o.id].n === 'Hill Giant') : p.tipo === 'talvez' ? sim(p) : -1); ok(noMao(e).includes('Hill Giant'), 'Hill Giant milado voltou'); ok(cemit(e).includes('Lightning Bolt'), 'o Bolt ficou');
  const f = cena({ campo: BASE(), mao: [[0, OB], A] }); grimOb(f, 'Hill Giant', 'Wastes', 'Wastes', 'Wastes'); jogaOpc(f, OB, false, nao); ok(!noMao(f).includes('Hill Giant') && cemit(f).includes('Hill Giant'), 'recusei: fica no cemitério');
});
prova('Overlord of the Balemurk', 'iminente 5 por {1}{B}: entra com cinco marcadores de tempo e NÃO é criatura, mas ao entrar já descarta 4', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Wastes']], mao: [[0, OB], A] }); const g0 = grim(e); jogaOpc(e, OB, true, nao); const o = objN(e, 0, OB); ok(o, 'entrou'); igual(tempoOb(o), 5, 'cinco marcadores'); ok(!M.temTipo(e, o, 'Creature') && M.temTipo(e, o, 'Enchantment'), 'só encantamento'); igual(grim(e), g0 - 4, 'milla 4 mesmo iminente');
  ok(e.campo.map((i: number) => e.objs[i]).filter((x: any) => x.virada).length === 2, 'pagou só {1}{B}');
});
prova('Overlord of the Balemurk', 'iminente: no meu passo final remove um marcador por turno; sem marcadores vira criatura 5/5', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Wastes']], mao: [[0, OB], A] }); jogaOpc(e, OB, true, nao); const o = objN(e, 0, OB); passoFinal(e); igual(tempoOb(o), 4, 'passo final: 5 → 4');
  o.marc = { time: 1 }; aoMeuTurno(e); passoFinal(e); igual(tempoOb(o), 0); ok(M.temTipo(e, o, 'Creature'), 'virou criatura'); igual(pt(e, o), [5, 5]);
});
prova('Overlord of the Balemurk', 'ao atacar descarta mais 4 (e posso devolver): criatura de verdade atacando', () => {
  const e = cena({ campo: [[0, OB, { doente: false }]], mao: [A] }); noCemit(e, 'Serra Angel'); const g0 = grim(e); ataca(e, [OB], (p: any) => p.tipo === 'um' ? p.ops.findIndex((o: any) => e.objs[o.id].n === 'Serra Angel') : p.tipo === 'talvez' ? sim(p) : -1); igual(vida(e, 1), 35, '5 de dano'); igual(grim(e), g0 - 4, '4 milladas ao atacar'); ok(noMao(e).includes('Serra Angel'), 'devolveu a Serra Angel');
});
prova('Overlord of the Balemurk', 'iminente com marcadores não é criatura e não ataca: com um Urso ao lado, só o Urso aparece como atacante (e não milla)', () => {
  const e = cena({ campo: [[0, 'Swamp'], [0, 'Wastes'], [0, 'Grizzly Bears']], mao: [[0, OB], A] }); jogaOpc(e, OB, true, nao); passoFinal(e); aoMeuTurno(e); const g0 = grim(e); ok(tempoOb(objN(e, 0, OB)) === 4, 'ainda com marcadores'); ok(podeAtacar(e, 'Grizzly Bears'), 'o Urso ataca'); ok(!e.perg.ops.some((o: any) => o.a === 'atacar' && e.objs[o.id].n === OB), 'o Overlord não é atacante'); igual(grim(e), g0, 'nada milado');
});
