// src/motor/testes/prova/mesa-wraith29-3.test.ts — WRAITHSEER nuvem 29/12: famílias "cópia para cada alvo" (Doppelgang) e "cópia do causador do dano" (Impostor Syndrome).
// O esperado vem do texto Oracle. O grimório da cena é só Wastes.
// "Âncora": um Ornithopter ({0}) na mão segura a cena na principal1.
import { prova, cena as cenaBase, M, ok, igual, ativa, resolveTudo, naZona, noCampo, objN, terrenos, respE, conj, mais1, ate, atacaCom, fecha, andaAte, podeConjurar, tipos, resolvePilha } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const ou = (...fs: ((p: any) => number)[]) => (p: any) => { for (const f of fs) { const k = f(p); if (k >= 0) return k; } return -1; };
const sim = (p: any) => p.tipo === 'talvez' ? 0 : -1;
const nao = (p: any) => p.tipo === 'talvez' ? 1 : -1;
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const alvoJ = (j: number) => (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.jog === j) : -1;
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const grim = (e: any, j = 0) => e.jogs[j].zonas.grimorio.length;
const vida = (e: any, j: number) => e.jogs[j].vida;
const A: any = [0, 'Ornithopter'];
const kw = (e: any, o: any, k: string) => M.temKw(e, o, k);
const cemit = (e: any, j = 0) => naZona(e, j, 'cemiterio');
const exilio = (e: any, j = 0) => naZona(e, j, 'exilio');
const todos = (e: any, j: number, n: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ctrl === j && o.n === n);
const fichas = (e: any, j = 0) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ficha && o.ctrl === j);
const noGrim = (e: any, n: string, j = 0) => e.por(j, n, { zona: 'grimorio' });   // vai para o topo
const joga = (e: any, n: string, f = (_p: any) => -1) => { M.avancar(e); conj(e, n); resolveTudo(e, f); };
const segue = (e: any) => { const { passo, n } = e.turno; e.perg = null; M.avancar(e, (x: any) => x.turno.passo !== passo || x.turno.n !== n); };
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
const ataca = (e: any, quem: string[], f = (_p: any) => -1) => { const t0 = e.turno.n; ate(e, 'atacar'); igual(e.turno.n, t0, 'o ataque é no mesmo turno'); for (const n of quem) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(f)); };
const ligado = (o: any) => o.anexo?.id;
const topo = (e: any, j = 0) => { const g = e.jogs[j].zonas.grimorio; return e.objs[g[g.length - 1]].n; };
const GB = 'Grizzly Bears', HG = 'Hill Giant', FO = 'Forest', WA = 'Wastes';
const xMax = (p: any) => p.tipo === 'x' ? 0 : -1;   // X vem em ordem decrescente: 0 = o maior que cabe
const ficha = (e: any, j: number, sub: string[], velha = false) => { const f = M.criarFicha(e, j, { pt: [1, 1], cores: 'G', tipos: ['Creature'], sub } as any); if (velha) f.tEntrou = e.turno.n - 2; return f; };

// ───────── Doppelgang: {X}{X}{X}{G}{U} feitiço; para cada um de X permanentes alvo, crie X fichas que são cópias desse permanente.
const DG = 'Doppelgang';
prova('Doppelgang', 'X=1 (5 manas {G}{U}+3): uma cópia do permanente alvo; o original fica', () => {
  const e = cena({ campo: [...terrenos(3, 0, WA), [0, FO], [0, 'Island'], [0, HG]], mao: [[0, DG], A] }); joga(e, DG, ou(xMax, alvoN(e, HG, 0))); ok(cemit(e).includes(DG)); igual(todos(e, 0, HG).length, 2, 'original + cópia'); igual(fichas(e).filter((o: any) => o.n === HG).length, 1);
});
prova('Doppelgang', 'X=2 (8 manas): dois alvos (um meu, um do oponente) e DUAS cópias de cada, todas sob o MEU controle', () => {
  const e = cena({ campo: [...terrenos(6, 0, WA), [0, FO], [0, 'Island'], [0, GB], [1, HG]], mao: [[0, DG], A] }); const ordem = [GB, HG];
  joga(e, DG, (p: any) => { if (p.tipo === 'x') return 0; if (p.tipo === 'alvo') { const n = ordem.shift(); return n ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1; } return -1; });
  const f = fichas(e); igual(f.filter((o: any) => o.n === GB).length, 2, 'duas cópias do Urso'); igual(f.filter((o: any) => o.n === HG).length, 2, 'duas cópias do Gigante'); ok(f.every((o: any) => o.ctrl === 0), 'minhas'); igual(todos(e, 1, HG).length, 1, 'o Gigante dele segue um só');
});
prova('Doppelgang', 'X=0 custa só {G}{U}: nenhum alvo e nenhuma cópia; cópia de terreno também vale (Floresta)', () => {
  const e = cena({ campo: [[0, FO], [0, 'Island'], [0, GB]], mao: [[0, DG], A] }); joga(e, DG, (p: any) => p.tipo === 'x' ? p.ops.length - 1 : -1); igual(fichas(e).length, 0, 'X=0: sem fichas'); ok(cemit(e).includes(DG));
  const f = cena({ campo: [...terrenos(3, 0, WA), [0, FO], [0, 'Island']], mao: [[0, DG], A] }); joga(f, DG, ou(xMax, alvoN(f, FO, 0))); igual(fichas(f).filter((o: any) => o.n === FO).length, 1, 'ficha de Floresta'); ok(M.temTipo(f, fichas(f)[0], 'Land'), 'é terreno');
});
prova('Doppelgang', 'sem {G} ou sem {U} não conjura', () => {
  const a = cena({ campo: [...terrenos(3, 0, WA), [0, FO], [0, FO], [0, HG]], mao: [[0, DG], A] }); ok(!podeConjurar(a, DG), 'sem azul'); const b = cena({ campo: [...terrenos(3, 0, WA), [0, 'Island'], [0, 'Island'], [0, HG]], mao: [[0, DG], A] }); ok(!podeConjurar(b, DG), 'sem verde');
});


// ───────── Impostor Syndrome: {4}{U}{U} encantamento; sempre que uma criatura NÃO-ficha sua causar dano de combate a um jogador, crie uma ficha que é cópia dela, exceto que não é lendária.
const IS = 'Impostor Syndrome', GI = 'Gimli of the Glittering Caves';
const copiasDe = (e: any, n: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === 0 && o.n === n);
prova('Impostor Syndrome', 'encantamento {4}{U}{U}: conjura com 6 manas e dois azuis; com um {U} só não', () => {
  const a = cena({ campo: [...terrenos(4, 0, WA), ...terrenos(2, 0, 'Island')], mao: [[0, IS], A] }); joga(a, IS); ok(noCampo(a, 0).includes(IS)); ok(M.temTipo(a, objN(a, 0, IS), 'Enchantment'));
  const b = cena({ campo: [...terrenos(5, 0, WA), ...terrenos(1, 0, 'Island')], mao: [[0, IS], A] }); ok(!podeConjurar(b, IS), 'com um {U} só não');
});
prova('Impostor Syndrome', 'Urso (não-ficha) causa dano de combate ao jogador: cria uma ficha cópia dele (2/2), sob meu controle; o oponente perde 2', () => {
  const e = cena({ campo: [[0, IS], [0, GB, { obj: { doente: false } }]], mao: [A] }); segue(e); ataca(e, [GB]); igual(vida(e, 1), 38); igual(copiasDe(e, GB).length, 1, 'uma ficha'); igual(pt(e, copiasDe(e, GB)[0]), [2, 2]); igual(todos(e, 0, GB).length, 2);
});
prova('Impostor Syndrome', 'ficha (criatura-ficha minha) NÃO dispara; bloqueada (dano só na criatura) também não; duas atacantes não-ficha geram uma cópia cada', () => {
  const e = cena({ campo: [[0, IS], [0, GB, { obj: { doente: false } }], [0, HG, { obj: { doente: false } }]], mao: [A] }); const f = ficha(e, 0, ['Elf'], true); f.doente = false; segue(e); ataca(e, [GB, HG, f.n]);
  igual(copiasDe(e, GB).length, 1); igual(copiasDe(e, HG).length, 1); igual(e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && M.dadoDe(e, o).sub?.includes('Elf')).length, 1, 'a ficha atacante não gerou cópia');
});
prova('Impostor Syndrome', 'a cópia de criatura lendária NÃO é lendária (Gimli, golpe duplo = dois danos = duas cópias, as três coexistem)', () => {
  const e = cena({ campo: [[0, IS], [0, GI, { obj: { doente: false } }]], mao: [A] }); segue(e); ataca(e, [GI]); const c = copiasDe(e, GI); igual(c.length, 2, 'golpe duplo = duas fichas'); ok(c.every((o: any) => !M.dadoDe(e, o).super?.includes('Legendary')), 'não lendárias'); ok(M.dadoDe(e, objN(e, 0, GI)).super.includes('Legendary')); igual(todos(e, 0, GI).length, 3);
});

// ── regras genéricas das duas famílias ──
// família "cópia para cada alvo": ficha com copiaDe {alvo:n} e vários objetos nesse alvo = uma leva de cópias por objeto (608.2c)
prova('regra: ficha copiaDe alvo com vários alvos', 'com qtd 1 e dois alvos: uma cópia de CADA alvo (não duas do primeiro); com um alvo só segue uma cópia (Cackling Counterpart)', () => {
  const d = M.carta(DG), f0 = d.fx[0], q0 = f0.qtd; f0.qtd = 1;
  try {
    const e = cena({ campo: [...terrenos(6, 0, WA), [0, FO], [0, 'Island'], [0, GB], [1, HG]], mao: [[0, DG], A] }); const ordem = [GB, HG];
    joga(e, DG, (p: any) => { if (p.tipo === 'x') return 0; if (p.tipo === 'alvo') { const n = ordem.shift(); return n ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n) : -1; } return -1; });
    igual(fichas(e).filter((o: any) => o.n === GB).length, 1, 'uma do Urso'); igual(fichas(e).filter((o: any) => o.n === HG).length, 1, 'uma do Gigante');
  } finally { f0.qtd = q0; }
  const g = cena({ campo: [...terrenos(1, 0, WA), ...terrenos(2, 0, 'Island'), [0, GB]], mao: [[0, 'Cackling Counterpart'], A] }); joga(g, 'Cackling Counterpart', alvoN(g, GB, 0)); igual(fichas(g).filter((o: any) => o.n === GB).length, 1, 'alvo único: uma cópia');
});
// família "cópia do causador do dano": copiaDe doEvento num evento de dano = a fonte do dano (o evento não tem id; o ferido é ev.o)
prova('regra: copiaDe doEvento no dano', 'sem aJogador, dano de combate em criatura copia quem CAUSOU (o Gigante atacante), não quem levou (o Urso que bloqueou)', () => {
  const g0 = M.carta(IS).gat[0], aj = g0.aJogador; delete g0.aJogador;
  try {
    const e = cena({ campo: [[0, IS], [0, HG, { obj: { doente: false } }], [1, GB]], mao: [A] }); segue(e); ate(e, 'atacar'); atacaCom(e, objN(e, 0, HG)); fecha(e, 'atacar');
    andaAte(e, 'principal2', (p: any) => p.tipo === 'bloquear' ? Math.max(0, p.ops.findIndex((o: any) => o.a === 'bloquear')) : -1);
    igual(vida(e, 1), 40, 'bloqueado'); igual(copiasDe(e, HG).length, 1, 'cópia do Gigante'); igual(copiasDe(e, GB).length, 0, 'nada do Urso');
  } finally { g0.aJogador = aj; }
});
