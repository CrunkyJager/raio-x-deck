// src/motor/testes/prova/mesa-wraith21-23.test.ts — WRAITHSEER nuvem 21/12: cartas com "falta" consertadas por família
// (Dragonfire Blade, Emrakul the World Anew, …). O esperado vem do texto Oracle, não do banco/cartas.
import { prova, cena, M, ok, igual, objN, conj, respE, resolveTudo, terrenos, alvoObj } from './ajuda';
const A: any = [0, 'Ornithopter'];
/** o jogador j pode mirar o objeto o com a fonte F? (é o que a escolha de alvo pergunta: pilha/alvos.ts) */
const mira = (e: any, o: any, j: number, F: any) => M.alcancavel(e, o, j, F);
/** cópia solta do objeto como se estivesse na pilha (a mágica sendo conjurada; não entra nos índices do campo) */
const porNome = (e: any, n: string) => Object.values(e.objs).find((o: any) => o.n === n);
const naPilha = (o: any) => ({ ...o, zona: 'pilha' });
const equipa = (e: any, eq: string, n: string) => { const s = objN(e, 0, eq), u = objN(e, 0, n); s.anexo = { id: u.id, ts: u.ts }; e.vCamada = (e.vCamada || 0) + 1; };

// ───────── família: antimagia "de" uma qualidade lida no OBJETO fonte (filtro f, como a proteção já fazia)
const DB = 'Dragonfire Blade';
prova(DB, 'equipada: +2/+2; o oponente não mira com fonte monocolorida, mira com incolor e multicolorida', () => {
  const e = cena({ campo: [[0, DB], [0, 'Grizzly Bears'], [1, 'Prodigal Pyromancer'], [1, 'Ornithopter']], mao: [A, [1, 'Boros Charm']] });
  equipa(e, DB, 'Grizzly Bears'); const u = objN(e, 0, 'Grizzly Bears');
  igual([M.poder(e, u), M.resistencia(e, u)], [4, 4]);
  ok(!mira(e, u, 1, objN(e, 1, 'Prodigal Pyromancer')), 'vermelha (mono): não mira');
  ok(mira(e, u, 1, objN(e, 1, 'Ornithopter')), 'incolor: mira');
  ok(mira(e, u, 1, naPilha(porNome(e, 'Boros Charm'))), 'multicolorida: mira');
  ok(mira(e, u, 0, objN(e, 1, 'Prodigal Pyromancer')), 'antimagia não vale contra o próprio controlador');
});
prova(DB, 'controle: sem equipar, a fonte monocolorida mira o Urso', () => {
  const e = cena({ campo: [[0, DB], [0, 'Grizzly Bears'], [1, 'Prodigal Pyromancer']], mao: [A] });
  ok(mira(e, objN(e, 0, 'Grizzly Bears'), 1, objN(e, 1, 'Prodigal Pyromancer')));
});
const VS = 'Volatile Stormdrake';
prova(VS, 'antimagia de habilidades: a permanente (habilidade) não mira; a mágica na pilha mira', () => {
  const e = cena({ campo: [[0, VS], [1, 'Prodigal Pyromancer']], mao: [A, [1, 'Lightning Bolt']] });
  const d = objN(e, 0, VS);
  ok(!mira(e, d, 1, objN(e, 1, 'Prodigal Pyromancer')), 'habilidade ativada do Pyromancer: não');
  ok(mira(e, d, 1, naPilha(porNome(e, 'Lightning Bolt'))), 'mágica: sim');
});

// ───────── família: proteção "de mágicas" e "de permanentes conjuradas neste turno" = filtro f contra a fonte (peça já existia)
const EW = 'Emrakul, the World Anew';
/** a fonte F tem a qualidade da proteção do alvo? (alvo, bloqueio, dano: protecao.ts) */
const protege = (e: any, o: any, F: any) => M.protegeDe(e, o, M.dadoDe(e, F), F);
prova(EW, 'protegida de mágica (pilha) e da permanente conjurada neste turno; não da que entrou em turno anterior', () => {
  const e = cena({ campo: [[0, EW], [1, 'Prodigal Pyromancer'], [1, 'Hill Giant']], mao: [A, [1, 'Lightning Bolt']] });
  const em = objN(e, 0, EW), novo = objN(e, 1, 'Hill Giant'), velho = objN(e, 1, 'Prodigal Pyromancer');
  Object.assign(novo, { conjurada: true, tEntrou: e.turno.n }); Object.assign(velho, { conjurada: true, tEntrou: e.turno.n - 1 });
  ok(M.temKw(e, em, 'voar'), 'voar');
  ok(protege(e, em, naPilha(porNome(e, 'Lightning Bolt'))), 'de mágicas');
  ok(protege(e, em, novo), 'Gigante conjurado neste turno');
  ok(!protege(e, em, velho), 'conjurado no turno anterior: sem proteção');
  ok(mira(e, em, 1, velho), 'sem antimagia: a habilidade do Pyromancer antigo mira');
});
prova(EW, 'controle: permanente que entrou neste turno sem ser conjurada (posta no campo) não tem a qualidade', () => {
  const e = cena({ campo: [[0, EW], [1, 'Hill Giant']], mao: [A] }); const g = objN(e, 1, 'Hill Giant');
  Object.assign(g, { conjurada: false, tEntrou: e.turno.n }); ok(!protege(e, objN(e, 0, EW), g));
});

// ───────── família: sobrecarga com conta "do alvo" (de: {alvo: 0}) — no repetirCada vira o objeto da vez ('cada'), não o jogador
const FK = 'Fangs of Kalonia';
const marcas = (e: any, n: string) => (objN(e, 0, n).marc as any)?.['+1/+1'] || 0;
const lancaFK = (sobre: boolean) => { const e = cena({ campo: [...terrenos(6, 0, 'Forest'), [0, 'Grizzly Bears'], [0, 'Hill Giant'], [1, 'Serra Angel']], mao: [[0, FK], A] });
  objN(e, 0, 'Grizzly Bears').marc = { '+1/+1': 2 } as any; M.avancar(e); conj(e, FK);
  respE(e, (o: any) => sobre ? !!o.v?.sobrecarga : (o.v !== undefined && !o.v?.sobrecarga) || o.a === 'alvo');
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === 'Grizzly Bears') : -1); return e; };
prova(FK, 'sem sobrecarga: o Urso (2 marcadores) ganha 1 e dobra = 6; o Gigante fica sem', () => {
  const e = lancaFK(false); igual([marcas(e, 'Grizzly Bears'), marcas(e, 'Hill Giant')], [6, 0]);
});
prova(FK, 'sobrecarga {4}{G}{G}: cada criatura MINHA ganha 1 e dobra a sua conta (Urso 6, Gigante 2); a do oponente nada', () => {
  const e = lancaFK(true); igual([marcas(e, 'Grizzly Bears'), marcas(e, 'Hill Giant')], [6, 2]);
  igual((objN(e, 1, 'Serra Angel').marc as any)?.['+1/+1'] || 0, 0);
});
