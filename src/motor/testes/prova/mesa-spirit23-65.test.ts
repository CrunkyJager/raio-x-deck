// src/motor/testes/prova/mesa-spirit23-65.test.ts — SPIRITSEER nuvem 23/12: cartas novas do EDHREC (Crucible of Fire … Mnemonic Deluge).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import { prova, reprovada, cena as cenaBase, M, ok, igual, respE, resolveTudo, naZona, noCampo, objN, terrenos, ate, atacaCom, fecha, andaAte, conj, ativa, mais1, podeConjurar } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const GB = 'Grizzly Bears', HG = 'Hill Giant', DR = 'Ancient Brass Dragon';
const mao = (e: any, j = 0) => e.jogs[j].zonas.mao.length;
const pt = (e: any, o: any) => [M.poder(e, o), M.resistencia(e, o)];
const fichas = (e: any, j = 0, n?: string) => e.campo.map((i: number) => e.objs[i]).filter((o: any) => o.ficha && o.ctrl === j && (!n || o.n === n || (M.dadoDe(e, o).sub || []).includes(n)));
const alvoN = (e: any, n: string, j?: number) => (p: any) => p.tipo === 'alvo' || p.tipo === 'encantar' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === n && (j === undefined || e.objs[o.o].ctrl === j)) : -1;
const joga = (e: any, n: string, f = (_p: any) => -1) => { e.perg = null!; M.avancar(e); conj(e, n); resolveTudo(e, f); };
const ctx = (j: number) => ({ voce: j, este: -1, alvos: [], ilegal: {}, lki: {} });
const pega = (e: any, n: string, j?: number) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n && (j === undefined || e.objs[i].ctrl === j)));
const semBloqueio = (f = (_p: any) => -1) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : f(p);
/** põe `qtd` marcadores `tipo` na criatura `n` do jogador `dono`, como efeito de `j` */
const poeMarc = (e: any, j: number, dono: number, n: string, tipo: string, qtd: number) => { e.perg = null;
  M.executar(e, { op: 'marcador', em: 'este', tipoMarc: tipo, qtd } as any, { ...ctx(j), este: objN(e, dono, n).id } as any, () => ({ a: 'nao' })); M.avancar(e); resolveTudo(e); };

// ── Crucible of Fire ──
const CF = 'Crucible of Fire';
prova(CF, 'Dragon creatures you control get +3/+3 (o Urso e o Dragão do oponente não)', () => {
  const s = cena({ campo: [[0, DR]] }); const base = pt(s, objN(s, 0, DR));
  const e = cena({ campo: [[0, CF], [0, DR], [0, GB], [1, DR]] });
  igual(pt(e, objN(e, 0, DR)), [base[0] + 3, base[1] + 3], 'meu Dragão +3/+3');
  igual(pt(e, objN(e, 0, GB)), [2, 2], 'Urso não é Dragão'); igual(pt(e, objN(e, 1, DR)), base, 'Dragão do oponente não');
});

// ── Thunderhawk Gunship ──
const TG = 'Thunderhawk Gunship';
prova(TG, 'Flying; ao entrar cria duas fichas 2/2 brancas Astartes Warrior com vigilância', () => {
  const e = cena({ campo: terrenos(6, 0, 'Wastes'), mao: [[0, TG]] }); joga(e, TG);
  const v = objN(e, 0, TG); ok(v, 'no campo'); ok(M.temKw(e, v, 'voar'), 'voa'); ok(!M.temTipo(e, v, 'Creature'), 'Veículo sem tripular não é criatura');
  const f = fichas(e, 0, 'Astartes'); igual(f.length, 2, 'duas fichas');
  ok(f.every((o: any) => pt(e, o).join() === '2,2' && M.temKw(e, o, 'vigilancia') && (M.dadoDe(e, o).sub || []).includes('Warrior')), '2/2 vigilância Warrior'); ok(M.coresEntre(e, [f[0]]).includes('W'), 'branca');
});
prova(TG, 'Crew 2 com o Urso; ao atacar, as criaturas atacantes ganham voar até o fim do turno (a que não ataca não)', () => {
  const e = cena({ campo: [[0, TG], [0, GB], [0, HG], [0, 'Llanowar Elves']] }); const v = objN(e, 0, TG);
  M.avancar(e); ativa(e, TG); resolveTudo(e, pega(e, GB)); ok(M.temTipo(e, v, 'Creature'), 'tripulado'); ok(objN(e, 0, GB).virada, 'o Urso virou');
  ate(e, 'atacar'); atacaCom(e, v); atacaCom(e, objN(e, 0, HG));
  M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'pronto'), (x: any) => x.turno.passo === 'bloqueadores');
  for (let g = 0; g < 20 && e.turno.passo !== 'bloqueadores'; g++) { if (!e.perg) M.avancar(e, (x: any) => x.turno.passo === 'bloqueadores'); else M.responder(e, e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, e.perg), (x: any) => x.turno.passo === 'bloqueadores'); }
  igual(e.turno.passo, 'bloqueadores');
  ok(M.temKw(e, objN(e, 0, HG), 'voar'), 'Hill Giant atacando voa'); ok(!M.temKw(e, objN(e, 0, 'Llanowar Elves'), 'voar'), 'o Elfo fora do ataque não');
  andaAte(e, 'limpeza', semBloqueio()); andaAte(e, 'manutencao', semBloqueio()); ok(!M.temKw(e, objN(e, 0, HG), 'voar'), 'acabou no fim do turno');
});

// ── Angelic Gift ──
const AG = 'Angelic Gift';
prova(AG, 'Enchant creature; ao entrar compra uma carta; a criatura encantada tem voar', () => {
  const e = cena({ campo: [...terrenos(2, 0, 'Plains'), [0, GB], [0, HG]], mao: [[0, AG]] }); const m0 = mao(e);
  joga(e, AG, alvoN(e, GB)); ok(noCampo(e, 0).includes(AG), 'Aura no campo');
  igual(mao(e), m0, 'saiu a Aura e entrou uma carta'); ok(M.temKw(e, objN(e, 0, GB), 'voar'), 'Urso voa'); ok(!M.temKw(e, objN(e, 0, HG), 'voar'), 'o Gigante não');
});

// ── Sakashima's Student ──
const SS = "Sakashima's Student";
prova(SS, 'pode entrar como cópia de uma criatura no campo, e é Ninja além dos outros tipos', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Island'), [1, HG]], mao: [[0, SS]] }); joga(e, SS);
  const c: any = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.ctrl === 0 && M.temTipo(e, o, 'Creature'));
  ok(c, 'a cópia está no campo'); igual(pt(e, c), [3, 3], 'como o Hill Giant');
  ok(M.bate(e, c, { sub: ['Giant'] }, { voce: 0 }) && M.bate(e, c, { sub: ['Ninja'] }, { voce: 0 }), 'Giant e Ninja');
});
prova(SS, 'Ninjutsu {1}{U}: devolve o atacante não bloqueado e entra virado e atacando', () => {
  const e = cena({ campo: [[0, 'Island'], [0, 'Wastes'], [0, GB], [1, HG]], mao: [[0, SS]] });
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, GB)); fecha(e, 'atacar'); let onde = '';
  for (let g = 0; g < 30 && e.perg && !onde && e.turno.passo !== 'principal2'; g++) {
    const k = e.perg.tipo === 'acao' ? e.perg.ops.findIndex((q: any) => q.a === 'ativar' && e.objs[q.id].n === SS) : -1;
    if (k >= 0) { onde = e.turno.passo; M.responder(e, k, (x: any) => !!x.perg); }
    else M.responder(e, e.perg.tipo === 'bloquear' ? e.perg.ops.findIndex((q: any) => q.a === 'pronto') : Math.max(0, e.perg.ops.findIndex((q: any) => q.a === 'passar')), (x: any) => !!x.perg);
  }
  ok(onde, 'ninjutsu oferecido'); resolveTudo(e, (p: any) => { const k = pega(e, GB)(p); if (k >= 0) return k; return p.tipo === 'alvo' || p.tipo === 'escolha' ? pega(e, HG)(p) : -1; });
  ok(naZona(e, 0, 'mao').includes(GB), 'o Urso voltou à mão');
  const c: any = e.campo.map((i: number) => e.objs[i]).find((o: any) => o.ctrl === 0 && M.temTipo(e, o, 'Creature'));
  ok(c && c.virada, 'entrou virado'); ok(M.bate(e, c, { atacando: true }, { voce: 0 }), 'atacando');
});

// ── Wildwood Scourge ──
const WS = 'Wildwood Scourge';
prova(WS, 'entra com X marcadores +1/+1 (X = 2)', () => {
  const e = cena({ campo: terrenos(3, 0, 'Forest'), mao: [[0, WS]] }); joga(e, WS, (p: any) => p.tipo === 'x' || p.tipo === 'numero' ? p.ops.findIndex((o: any) => o.v === 2 || o.n === 2 || o.x === 2) : -1);
  const w = objN(e, 0, WS); ok(w, 'no campo'); igual(mais1(w), 2, 'dois marcadores'); igual(pt(e, w), [2, 2]);
});
prova(WS, '+1/+1 em outra criatura minha não Hydra: +1 nela; Hydra, a própria e a do oponente não', () => {
  const e = cena({ campo: [[0, WS, { obj: { marc: { '+1/+1': 1 } } }], [0, GB], [0, 'Goldvein Hydra', { obj: { marc: { '+1/+1': 1 } } }], [1, HG]] }); const w = objN(e, 0, WS);   // 0/0: começa com um marcador para não morrer
  poeMarc(e, 0, 0, GB, '+1/+1', 2); igual(mais1(w), 2, 'mais um marcador (um ou mais)');
  poeMarc(e, 0, 0, 'Goldvein Hydra', '+1/+1', 1); igual(mais1(w), 2, 'Hydra não conta');
  poeMarc(e, 0, 1, HG, '+1/+1', 1); igual(mais1(w), 2, 'do oponente não');
  poeMarc(e, 0, 0, WS, '+1/+1', 1); igual(mais1(w), 3, 'nela mesma: só o marcador posto, sem gatilho');
  poeMarc(e, 0, 0, GB, '-1/-1', 1); igual(mais1(w), 3, '-1/-1 não');
});

// ── Flourishing Defenses ──
const FD = 'Flourishing Defenses';
prova(FD, '-1/-1 numa criatura (de qualquer um, por qualquer um): pode criar Elf Warrior 1/1 verde', () => {
  const e = cena({ campo: [[0, FD], [1, HG], [0, GB]] });
  poeMarc(e, 1, 1, HG, '-1/-1', 1); const f = fichas(e, 0, 'Elf'); igual(f.length, 1, 'uma ficha');
  ok(pt(e, f[0]).join() === '1,1' && (M.dadoDe(e, f[0]).sub || []).includes('Warrior'), '1/1 Warrior'); ok(M.coresEntre(e, [f[0]]).includes('G'), 'verde');
  poeMarc(e, 0, 0, GB, '-1/-1', 1); igual(fichas(e, 0, 'Elf').length, 2, 'na minha também');
});
prova(FD, 'controle: +1/+1 não cria nada; dois -1/-1 criam dois', () => {
  const e = cena({ campo: [[0, FD], [1, HG]] }); poeMarc(e, 1, 1, HG, '+1/+1', 1); igual(fichas(e, 0).length, 0, '+1/+1 nada');
  poeMarc(e, 0, 1, HG, '-1/-1', 2); igual(fichas(e, 0, 'Elf').length, 2, 'um por marcador');
});

// ── Phyresis Outbreak ──
const PO = 'Phyresis Outbreak';
prova(PO, 'cada oponente ganha veneno; depois as criaturas dele ganham -1/-1 por veneno dele (as minhas não)', () => {
  const e = cena({ jogs: 3, campo: [...terrenos(3, 0, 'Swamp'), [0, GB], [1, GB], [1, HG], [2, HG]], mao: [[0, PO]] });
  e.jogs[1].veneno = 1; joga(e, PO);
  igual([e.jogs[0].veneno || 0, e.jogs[1].veneno, e.jogs[2].veneno], [0, 2, 1], 'um veneno em cada oponente');
  ok(naZona(e, 1, 'cemiterio').includes(GB), 'Urso do 1 (−2/−2) morreu'); igual(pt(e, objN(e, 1, HG)), [1, 1], 'Gigante do 1 −2/−2');
  igual(pt(e, objN(e, 2, HG)), [2, 2], 'Gigante do 2 −1/−1'); igual(pt(e, objN(e, 0, GB)), [2, 2], 'o meu não');
  andaAte(e, 'limpeza'); andaAte(e, 'manutencao'); igual(pt(e, objN(e, 1, HG)), [3, 3], 'até o fim do turno');
});

// ── Airbending Lesson ──
const AL = 'Airbending Lesson';
prova(AL, 'exila a permanente não terreno alvo e compra; o dono pode conjurá-la do exílio por {2}', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), [1, HG], ...terrenos(2, 1, 'Wastes')], mao: [[0, AL]] }); const m0 = mao(e);
  joga(e, AL, alvoN(e, HG)); ok(naZona(e, 1, 'exilio').includes(HG), 'exilado'); igual(mao(e), m0, 'saiu a Lição, entrou uma carta');
  ok(naZona(e, 0, 'cemiterio').includes(AL), 'Lição no cemitério');
  andaAte(e, 'limpeza'); for (let g = 0; g < 20 && e.turno.ativo !== 1; g++) andaAte(e, 'principal1');
  andaAte(e, 'principal1'); e.perg = null!; ok(podeConjurar(e, HG), 'o dono conjura do exílio'); conj(e, HG); resolveTudo(e); ok(objN(e, 1, HG), 'voltou por {2}');
});
prova(AL, 'controle: terreno não é alvo', () => {
  const e = cena({ campo: [...terrenos(3, 0, 'Plains'), [1, 'Forest']], mao: [[0, AL]] }); ok(!podeConjurar(e, AL), 'só terreno no campo: sem alvo, não conjura');
});

// ── Sanctum of Eternity ──
const SE = 'Sanctum of Eternity';
prova(SE, '{T}: {C}; {2},{T}: o meu comandante sai do campo (só ele é alvo; o Gigante fica)', () => {
  const e = cena({ campo: [[0, SE], ...terrenos(2, 0, 'Wastes'), [0, GB, { obj: { cmd: true } }], [0, HG]] });
  ok(M.dadoDe(e, objN(e, 0, SE)).atv[0].deMana, 'produz mana');
  M.avancar(e); ativa(e, SE); resolveTudo(e, alvoN(e, GB)); ok(!objN(e, 0, GB), 'o comandante saiu do campo'); ok(objN(e, 0, HG), 'o Gigante (não comandante) fica');
  ok(objN(e, 0, SE).virada, 'o Sanctum virou');
});
prova(SE, 'Return target commander you own … to your hand: vai para a MÃO', () => {
  const e = cena({ campo: [[0, SE], ...terrenos(2, 0, 'Wastes'), [0, GB, { obj: { cmd: true } }]] });
  const vistos: string[] = [];
  M.avancar(e); ativa(e, SE); resolveTudo(e, (p: any) => { vistos.push(p.tipo); return p.tipo === 'cmdMao' ? p.ops.findIndex((o: any) => o.a === 'irPara') : alvoN(e, GB)(p); });
  ok(vistos.includes('cmdMao'), 'o dono escolhe (903.9b) ' + vistos); ok(naZona(e, 0, 'mao').includes(GB), 'comandante na mão');
});
prova(SE, 'controle: sem comandante no campo não há alvo; "Activate only during your turn" (no turno do oponente, não)', () => {
  const e = cena({ campo: [[0, SE], ...terrenos(2, 0, 'Wastes'), [0, HG]] }); M.avancar(e);
  ok(!e.perg.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === SE), 'sem comandante, nada a ativar');
  const f = cena({ campo: [[0, SE], ...terrenos(2, 0, 'Wastes'), [0, GB, { obj: { cmd: true } }]] }); const s = objN(f, 0, SE), a = M.dadoDe(f, s).atv[1];
  ok(M.atvSeOk(f, a, s), 'meu turno: pode'); f.turno.ativo = 1; ok(!M.atvSeOk(f, a, s), 'turno dele: não');
});

// ── Mnemonic Deluge ──
const MD = 'Mnemonic Deluge';
prova(MD, 'exila instantânea/feitiço de um cemitério e conjura as três cópias de graça; o Deluge vai ao exílio', () => {
  const e = cena({ campo: terrenos(9, 0, 'Island'), mao: [[0, MD]] }); e.por(1, 'Divination', { zona: 'cemiterio' }); const m0 = mao(e);
  joga(e, MD, (p: any) => p.tipo === 'alvo' ? pega(e, 'Divination')(p) : p.tipo === 'sim' || p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1);
  ok(naZona(e, 1, 'exilio').includes('Divination'), 'a carta exilada (do cemitério dele)'); ok(naZona(e, 0, 'exilio').includes(MD), 'Deluge exilado');
  igual(mao(e), m0 - 1 + 6, 'três cópias da Divination: seis cartas');
});
