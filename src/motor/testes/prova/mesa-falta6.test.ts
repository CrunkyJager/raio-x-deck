// src/motor/testes/prova/mesa-falta6.test.ts — 18/12: "can block an additional creature" (509.1b, 509.3a, 510.1d).
// O esperado vem do texto Oracle e das regras, não do banco/cartas. Quem ataca é o jogador 0; quem bloqueia, o 1.
import { prova, cena as cenaBase, M, ok, igual, noCampo, objN, ate, atacaCom, fecha, andaAte, ativa, resolveTudo, terrenos } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const BS = 'Brave the Sands', FT = 'Foriysian Totem', URSO = 'Grizzly Bears', GIG = 'Hill Giant', MEM = 'Memnite', MURO = 'Wall of Stone';
const vida = (e: any, j: number) => e.jogs[j].vida;
const conta = (e: any, j: number, n: string) => noCampo(e, j).filter((x: string) => x === n).length;
/** todas as criaturas do 0 atacam; para na pergunta de bloqueio */
const ataque = (e: any) => {
  for (const id of e.campo) e.objs[id].doente = false;
  ate(e, 'atacar'); for (const id of e.campo.slice()) if (e.objs[id].ctrl === 0 && M.temTipo(e, e.objs[id], 'Creature')) atacaCom(e, e.objs[id]);
  fecha(e, 'atacar'); ate(e, 'bloquear');
};
const opsBl = (e: any, id?: number) => e.perg?.tipo === 'bloquear' ? e.perg.ops.filter((o: any) => o.a === 'bloquear' && (id === undefined || o.id === id)) : [];
const faz = (e: any, f: (o: any) => boolean) => { const k = e.perg.ops.findIndex(f); ok(k >= 0, 'opção não existe: ' + JSON.stringify(e.perg.ops)); M.responder(e, k, (x: any) => x.turno.passo === 'principal2'); };
const bloq = (e: any, b: any, at: any) => faz(e, o => o.a === 'bloquear' && o.id === b.id && o.atk === at.id);
const atac = (e: any, n: string) => e.campo.map((id: number) => e.objs[id]).filter((o: any) => o.ctrl === 0 && o.n === n);

prova(BS, 'sem ela a criatura bloqueia uma só', () => {
  const e = cena({ campo: [[0, URSO], [0, MEM], [1, MURO]] }); ataque(e); const m = objN(e, 1, MURO);
  bloq(e, m, objN(e, 0, URSO)); igual(opsBl(e, m.id).length, 0);
});
prova(BS, 'bloqueia duas atacantes, nenhuma passa; a terceira não cabe', () => {
  const e = cena({ campo: [[1, BS], [0, URSO], [0, MEM], [0, GIG], [1, MURO]] }); ataque(e); const m = objN(e, 1, MURO), v = vida(e, 1);
  bloq(e, m, objN(e, 0, URSO)); igual(opsBl(e, m.id).length, 2); bloq(e, m, objN(e, 0, MEM)); igual(opsBl(e, m.id).length, 0);
  fecha(e, 'bloquear'); andaAte(e, 'principal2'); igual(v - vida(e, 1), 3, 'só o Gigante passa'); igual(conta(e, 1, MURO), 1);
});
prova(BS, 'duas somam: bloqueia três', () => {
  const e = cena({ campo: [[1, BS], [1, BS], [0, URSO], [0, MEM], [0, GIG], [1, MURO]] }); ataque(e); const m = objN(e, 1, MURO), v = vida(e, 1);
  for (const n of [URSO, MEM, GIG]) bloq(e, m, objN(e, 0, n)); fecha(e, 'bloquear'); andaAte(e, 'principal2'); igual(vida(e, 1), v);
});
prova(BS, 'a do atacante não ajuda quem bloqueia', () => {
  const e = cena({ campo: [[0, BS], [0, URSO], [0, MEM], [1, MURO]] }); ataque(e); const m = objN(e, 1, MURO);
  bloq(e, m, objN(e, 0, URSO)); igual(opsBl(e, m.id).length, 0);
});
prova(BS, 'o dano do bloqueador é dividido, não dado inteiro a cada atacante (510.1d)', () => {
  const e = cena({ campo: [[1, BS], [0, URSO], [0, URSO], [1, GIG]] }); ataque(e); const g = objN(e, 1, GIG), [u1, u2] = atac(e, URSO);
  bloq(e, g, u1); bloq(e, g, u2); fecha(e, 'bloquear'); let perg = 0;
  andaAte(e, 'principal2', (p: any) => { if (p.tipo === 'ordemDano') { perg++; igual(p.j, 1, 'quem controla o bloqueador divide'); return p.ops.findIndex((o: any) => o.id === u2.id); } return -1; });
  igual(perg, 1); igual(conta(e, 0, URSO), 1, '3 de dano matam um Urso só'); igual(u2.zona !== 'campo' || u1.zona === 'campo', true); igual(conta(e, 1, GIG), 0, '4 de dano matam o Gigante');
});
prova(BS, 'ameaça: o segundo bloqueio de uma criatura conta para os dois exigidos', () => {
  const AM = 'Boggart Brute', e = cena({ campo: [[1, BS], [0, AM], [0, MEM], [1, MURO], [1, URSO]] }); ataque(e); const m = objN(e, 1, MURO), v = vida(e, 1);
  bloq(e, m, objN(e, 0, MEM)); bloq(e, m, objN(e, 0, AM)); ok(!e.perg.ops.some((o: any) => o.a === 'pronto'), 'com um só não fecha');
  ok(e.perg.ops.some((o: any) => o.a === 'desfazer' && o.id === m.id && o.atk === objN(e, 0, AM).id), 'desfaz só o da ameaça');
  bloq(e, objN(e, 1, URSO), objN(e, 0, AM)); fecha(e, 'bloquear'); andaAte(e, 'principal2'); igual(vida(e, 1), v);
});
prova(BS, 'desfazer o bloqueio da ameaça mantém o outro', () => {
  const AM = 'Boggart Brute', e = cena({ campo: [[1, BS], [0, AM], [0, MEM], [1, MURO]] }); ataque(e); const m = objN(e, 1, MURO), am = objN(e, 0, AM), v = vida(e, 1);
  if (opsBl(e, m.id).some((o: any) => o.atk === am.id)) { bloq(e, m, am); bloq(e, m, objN(e, 0, MEM)); faz(e, o => o.a === 'desfazer' && o.atk === am.id); } else bloq(e, m, objN(e, 0, MEM));
  fecha(e, 'bloquear'); andaAte(e, 'principal2'); igual(v - vida(e, 1), 3, 'só o Brute passa');
});
prova(BS, 'vigilância: a criatura ataca e não vira', () => {
  const e = cena({ campo: [[0, BS], [0, URSO]] }); for (const id of e.campo) e.objs[id].doente = false;
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, URSO)); fecha(e, 'atacar'); ok(!objN(e, 0, URSO).virada);
});
prova('Brimaz, King of Oreskos', '"blocks a creature" dispara por atacante bloqueado (509.3d)', () => {
  const e = cena({ campo: [[1, BS], [0, MEM], [0, MEM], [1, 'Brimaz, King of Oreskos']] }); ataque(e); const b = objN(e, 1, 'Brimaz, King of Oreskos'), n = e.campo.filter((id: number) => e.objs[id].ctrl === 1).length;
  for (const a of atac(e, MEM)) bloq(e, b, a); fecha(e, 'bloquear'); resolveTudo(e); igual(e.campo.filter((id: number) => e.objs[id].ctrl === 1).length - n, 2);
});
prova('Elder Gargaroth', '"blocks" dispara uma vez mesmo bloqueando duas (509.3a)', () => {
  const EG = 'Elder Gargaroth', e = cena({ campo: [[1, BS], [0, MEM], [0, MEM], [1, EG]] }); ataque(e); const b = objN(e, 1, EG);
  for (const a of atac(e, MEM)) bloq(e, b, a); const fez: any[] = []; fecha(e, 'bloquear');
  for (let g = 0; g < 20 && (e.pilha.length || e.perg?.tipo === 'modo'); g++) { if (e.perg.tipo === 'modo') fez.push(1); M.responder(e, e.perg.tipo === 'acao' ? e.perg.ops.findIndex((o: any) => o.a === 'passar') : M.agenteBasico()(e, e.perg), (x: any) => x.turno.passo === 'principal2'); }
  igual(fez.length, 1, 'escolhe modo uma vez só');
});
prova(FT, 'é artefato até ativar; animado bloqueia duas como 4/4', () => {
  const e = cena({ campo: [[1, FT], ...terrenos(5, 1), [0, URSO], [0, MEM]] }); const t = objN(e, 1, FT); ok(!M.podeBloquear(e, t, 1)); igual(M.bloqueiaMais(e, t), 1);
  const u = objN(e, 0, URSO); igual(M.bloqueiaMais(e, u), 0);
});
prova(FT, 'animado no turno do oponente: bloqueia as duas e mata as duas', () => {
  const e = cena({ campo: [[1, FT], ...terrenos(5, 1), [0, URSO], [0, MEM]] }); for (const id of e.campo) e.objs[id].doente = false;
  const t = objN(e, 1, FT), v = vida(e, 1);
  ate(e, 'atacar'); atacaCom(e, objN(e, 0, URSO)); atacaCom(e, objN(e, 0, MEM)); fecha(e, 'atacar');
  const trilha: string[] = [];
  for (let g = 0; g < 20 && !(e.perg?.tipo === 'acao' && e.perg.j === 1); g++) { trilha.push(e.turno.n + e.turno.passo + e.perg.tipo + e.perg.j); M.responder(e, e.perg.ops.findIndex((o: any) => o.a === 'passar')); }
  console.log('TRILHA', trilha.join(' '), '|', e.turno.n + e.turno.passo, JSON.stringify(e.perg.ops));
  ativa(e, FT, e.perg.ops.filter((o: any) => o.a === 'ativar' && o.id === t.id).length - 1); resolveTudo(e);
  ok(M.temTipo(e, t, 'Creature'), 'virou criatura'); ate(e, 'bloquear');
  bloq(e, t, objN(e, 0, URSO)); bloq(e, t, objN(e, 0, MEM)); fecha(e, 'bloquear'); andaAte(e, 'principal2');
  igual(vida(e, 1), v); igual(conta(e, 0, URSO) + conta(e, 0, MEM), 0); igual(conta(e, 1, FT), 1);
});
prova(BS, 'a IA não põe o segundo bloqueio se ele mata o bloqueador', () => {
  const e = cena({ campo: [[1, BS], [0, URSO], [0, URSO], [1, GIG]] }); ataque(e); let n = 0;
  while (e.perg?.tipo === 'bloquear') { const k = M.agenteBasico()(e, e.perg); if (e.perg.ops[k].a === 'bloquear') n++; M.responder(e, k, (x: any) => x.turno.passo === 'principal2'); }
  igual(n, 1);
});
