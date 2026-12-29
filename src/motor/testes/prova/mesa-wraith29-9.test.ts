// src/motor/testes/prova/mesa-wraith29-9.test.ts — WRAITHSEER nuvem 29/12: cartas com "falta" (e reprovadas do lote 133) consertadas pela causa. Esperado: Oracle.
import { prova, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, podeConjurar, andaAte, ate, atacaCom, fecha } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const A: any = [0, 'Ornithopter'];
const WA = 'Wastes', RL = 'Ral, Storm Conduit', JB = 'The Theorist, Jace Beleren';

// ── família: mana de cores diferentes (combinar: "diferentes") ──
// Firemind Vessel: entra virado; {T}: duas manas de cores diferentes.
prova('Firemind Vessel', 'entra virado; {T}: duas manas de cores diferentes — Vessel + 2 Wastes paga Ral ({2}{U}{R}) mas não The Theorist ({2}{U}{U})', () => {
  const e = cena({ campo: [[0, 'Firemind Vessel'], ...terrenos(2, 0, WA)], mao: [[0, RL], A] }); ok(podeConjurar(e, RL), 'U+R');
  const g = cena({ campo: [[0, 'Firemind Vessel'], ...terrenos(2, 0, WA)], mao: [[0, JB], A] }); ok(!podeConjurar(g, JB), 'UU não');
  const h = cena({ campo: terrenos(4, 0, WA), mao: [[0, 'Firemind Vessel'], A] }); M.avancar(h); respE(h, (o: any) => o.a === 'conjurar' && h.objs[o.id].n === 'Firemind Vessel'); resolveTudo(h);
  ok(objN(h, 0, 'Firemind Vessel').virada, 'entra virado');
});
// controle da família: Great Hall of the Citadel é "any combination of colors" (Oracle) — segue combinar: true e paga {U}{U} de lendária
prova('Great Hall of the Citadel', 'controle: "two mana in any combination of colors" (não "different"): Hall + 3 Wastes paga The Theorist ({2}{U}{U}, lendário)', () => {
  const g = cena({ campo: [[0, 'Great Hall of the Citadel'], ...terrenos(3, 0, WA)], mao: [[0, JB], A] }); ok(podeConjurar(g, JB), 'UU de qualquer combinação');
});

// ── família: alvo "oponente ou planeswalker" (f planeswalker + jog oponente, já no formato) e gatilho temporário de uma vez só (proxima) ──
// Ral, Storm Conduit: as provas por extenso estão em mesa-lote133.test.ts (as duas reprovadas viraram prova). Aqui o dado conferido pelo Oracle.
prova('Ral, Storm Conduit', 'dado: o gatilho mira oponente OU planeswalker; o −2 cria gatilho "da próxima vez" (proxima), não "uma vez por turno"', () => {
  const e = cena({ campo: [[0, RL]], mao: [A] }); const d = M.dadoDe(e, objN(e, 0, RL));
  igual(d.gat[0].alvos[0], { f: { tipo: ['Planeswalker'] }, jog: 'oponente' }); const g = d.atv[1].fx[0].gat[0]; ok(g.proxima === true && !g.limite, 'proxima');
});
for (const n of ["Dynaheir, Invoker Adept", "Jaya's Phoenix", 'Magus Lucea Kane']) prova(n, '"when you next …" / "the next …": o gatilho temporário é proxima (uma vez só), não limite umaPorTurno', () => {
  const e = cena({ campo: [[0, n]], mao: [A] }); const d = M.dadoDe(e, objN(e, 0, n)); const s = JSON.stringify(d);
  ok(s.includes('"proxima":true'), 'proxima'); ok(!/"op":"efeitoTemporario"[^\]]*"limite":"umaPorTurno"/.test(s), 'sem limite');
});

// ── família: "whenever … mentors a creature" (evento mentora, fx/mentor.ts) ──
// Aegis of the Legion: equipada +1/+1 e mentor; quando a equipada mentora uma criatura, põe um marcador de escudo nela. Equipar {3}.
const AL = 'Aegis of the Legion', GB = 'Grizzly Bears', HG = 'Hill Giant';
const semBloqueio = (e: any, nome: string) => (p: any) => p.tipo === 'bloquear' ? p.ops.findIndex((o: any) => o.a === 'pronto') : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === nome) : -1;
const atacar = (e: any, ns: string[], alvo: string) => { ate(e, 'atacar'); for (const n of ns) atacaCom(e, objN(e, 0, n)); fecha(e, 'atacar'); andaAte(e, 'principal2', semBloqueio(e, alvo)); };
const marc = (o: any, t: string) => (o.marc || {})[t] || 0;
prova(AL, 'Hill Giant equipado (4/4, mentor) ataca com o Urso: o Urso ganha +1/+1 E um marcador de escudo; o Gigante não ganha escudo', () => {
  const e = cena({ campo: [[0, HG], [0, GB]], mao: [A] }); const g = objN(e, 0, HG); e.por(0, AL, { obj: { anexo: { id: g.id, ts: g.ts } } });
  igual([M.poder(e, g), M.resistencia(e, g)], [4, 4], '+1/+1'); ok(M.temKw(e, g, 'mentor'), 'mentor');
  atacar(e, [HG, GB], GB); const u = objN(e, 0, GB); igual(marc(u, '+1/+1'), 1, 'mentor: +1/+1'); igual(marc(u, 'shield'), 1, 'escudo'); igual(marc(objN(e, 0, HG), 'shield'), 0);
});
prova(AL, 'controle: mentor de quem NÃO está equipado (Tributary Instructor) não dá escudo; e sem atacante de poder menor ninguém mentora (sem escudo)', () => {
  const e = cena({ campo: [[0, 'Tributary Instructor'], [0, 'Memnite'], [0, GB]], mao: [A] }); const g = objN(e, 0, GB); e.por(0, AL, { obj: { anexo: { id: g.id, ts: g.ts } } });
  atacar(e, ['Tributary Instructor', 'Memnite'], 'Memnite'); const m = objN(e, 0, 'Memnite'); igual(marc(m, '+1/+1'), 1, 'o Instructor mentorou'); igual(marc(m, 'shield'), 0, 'sem escudo');
  const f = cena({ campo: [[0, GB], [0, HG]], mao: [A] }); const u = objN(f, 0, GB); f.por(0, AL, { obj: { anexo: { id: u.id, ts: u.ts } } });
  atacar(f, [GB, HG], HG); igual(marc(objN(f, 0, HG), 'shield'), 0, 'Urso 3/3 não mentora o Gigante 3/3'); igual(marc(objN(f, 0, HG), '+1/+1'), 0);
});

// ── família: conjurar do cemitério com custo a mais (flashback com pagar; "Beam me up" = flashback + devolver criatura) ──
// Federation Resupply {1}{W} feitiço: busca Aura, Equipamento ou Nave, revela, à mão, embaralha. Beam me up {3}{W}: conjurar do
// cemitério por {3}{W} devolvendo uma criatura minha à mão do dono; depois a mágica é exilada.
const FR = 'Federation Resupply';
const pegaUm = (e: any, n: string) => (p: any) => p.ops.findIndex((o: any) => [o.id, o.o].some((i: any) => i !== undefined && e.objs[i]?.n === n));
prova(FR, 'Beam me up: do cemitério por {3}{W} + devolver o Urso à mão; busca Bonesplitter; a mágica vai ao exílio (não ao cemitério)', () => {
  const e = cena({ campo: [...terrenos(4, 0, 'Plains'), [0, GB]], mao: [A] }); e.por(0, FR, { zona: 'cemiterio' }); e.por(0, 'Bonesplitter', { zona: 'grimorio' });
  M.avancar(e); respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === FR); resolveTudo(e, pegaUm(e, 'Bonesplitter'));
  ok(naZona(e, 0, 'mao').includes(GB), 'Urso devolvido (custo)'); ok(!noCampo(e, 0).includes(GB)); ok(naZona(e, 0, 'mao').includes('Bonesplitter'), 'achou o Equipamento');
  ok(naZona(e, 0, 'exilio').includes(FR), 'exilada'); ok(!naZona(e, 0, 'cemiterio').includes(FR));
});
prova(FR, 'controle: sem criatura para devolver (ou com só 3 terrenos) não conjura do cemitério; da mão por {1}{W} busca normal e vai ao cemitério', () => {
  const e = cena({ campo: terrenos(4, 0, 'Plains'), mao: [A] }); e.por(0, FR, { zona: 'cemiterio' }); ok(!podeConjurar(e, FR), 'sem criatura');
  const f = cena({ campo: [...terrenos(3, 0, 'Plains'), [0, GB]], mao: [A] }); f.por(0, FR, { zona: 'cemiterio' }); ok(!podeConjurar(f, FR), 'só {3}');
  const g = cena({ campo: terrenos(2, 0, 'Plains'), mao: [[0, FR], A] }); g.por(0, 'Bonesplitter', { zona: 'grimorio' });
  M.avancar(g); respE(g, (o: any) => o.a === 'conjurar' && g.objs[o.id].n === FR); resolveTudo(g, pegaUm(g, 'Bonesplitter'));
  ok(naZona(g, 0, 'mao').includes('Bonesplitter')); ok(naZona(g, 0, 'cemiterio').includes(FR), 'da mão: ao cemitério');
});
