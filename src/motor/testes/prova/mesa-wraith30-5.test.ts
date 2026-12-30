// src/motor/testes/prova/mesa-wraith30-5.test.ts — WRAITHSEER nuvem 30/12: River of Tears e Duplicant (reabertas pelo EXARCH 30/12).
// O esperado vem do texto Oracle, nunca do que o motor devolve.
import { prova, cena, M, ok, igual, respE, objN, terrenos, resolveTudo, podeConjurar, podeConjurarAgora } from './ajuda';

// ── família "instead" na habilidade de mana (CR 614.1a, 106.1): a condição troca a mana, não dá a escolha ──
// A falha de 30/12 era do teste: o podeConjurar sem pergunta avançava e a prioridade passava sozinha até o turno seguinte
// (sem jogada, 117.3d), onde nenhum terreno foi jogado e o Rio volta a dar {U}. O podeConjurarAgora lê as opções sem avançar.
const RT = 'River of Tears';
const jogaTerreno = (e: any, n: string) => { M.avancar(e); M.responder(e, e.perg!.ops.findIndex((o: any) => o.a === 'terreno' && e.objs[o.id].n === n), () => true); };
const pacotes = (e: any, n: string) => M.fontesDeMana(e, 0, {}).filter((f: any) => e.objs[f.id].n === n).flatMap((f: any) => f.pacotes.map((p: any) => Object.keys(p).filter(c => p[c] > 0).map(c => p[c] + c).join('')));
prova(RT, 'jogou o terreno (Wastes): o Rio dá {B} em vez de {U}, não os dois: Vampiric Tutor {B} sim, Opt {U} não, no mesmo turno', () => {
  const e = cena({ campo: [[0, RT]], mao: [[0, 'Wastes'], [0, 'Opt'], [0, 'Vampiric Tutor']] }); jogaTerreno(e, 'Wastes');
  const n = e.turno.n; igual(pacotes(e, RT), ['1B'], 'só {B}');
  ok(podeConjurarAgora(e, 'Vampiric Tutor'), '{B}'); ok(!podeConjurarAgora(e, 'Opt'), 'sem {U}'); igual(e.turno.n, n, 'mesmo turno');
});
prova(RT, 'controle: sem terreno jogado neste turno dá só {U} (Opt sim, Vampiric Tutor não); no turno seguinte volta a {U}', () => {
  const e = cena({ campo: [[0, RT]], mao: [[0, 'Opt'], [0, 'Vampiric Tutor']] }); M.avancar(e);
  igual(pacotes(e, RT), ['1U']); ok(podeConjurarAgora(e, 'Opt')); ok(!podeConjurarAgora(e, 'Vampiric Tutor'));
  const f = cena({ campo: [[0, RT]], mao: [[0, 'Wastes'], [0, 'Opt']] }); jogaTerreno(f, 'Wastes'); const n = f.turno.n;
  ok(podeConjurar(f, 'Opt'), 'a Opt sai no turno seguinte'); ok(f.turno.n > n, 'já é outro turno'); igual(pacotes(f, RT), ['1U']);
});
prova('Leafkin Druid', 'regra (mesma família "instead"): com 4 criaturas dá {G}{G} em vez de {G}: um pacote só, sem o {G} sozinho', () => {
  const e = cena({ campo: [[0, 'Leafkin Druid'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears'], [0, 'Grizzly Bears']] }); M.avancar(e);
  igual(pacotes(e, 'Leafkin Druid'), ['2G']);
  const f = cena({ campo: [[0, 'Leafkin Druid'], [0, 'Grizzly Bears']] }); M.avancar(f); igual(pacotes(f, 'Leafkin Druid'), ['1G']);
});

// ── família: ganhar os tipos de criatura de outro objeto (CR 205.3m, 613.1d camada 4), somando aos seus (subDe) ──
const DU = 'Duplicant';
const duplica = (alvo: string, outras: string[] = []) => {
  const e = cena({ campo: [...terrenos(6, 0, 'Mountain'), [1, alvo], ...outras.map(n => [1, n])] as [number, string][], mao: [[0, DU]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === DU);
  resolveTudo(e, (p: any) => p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === alvo) : p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'sim') : -1);
  return e;
};
const subDu = (e: any) => [...(M.dadoDe(e, objN(e, 0, DU)).sub || [])].sort();
prova(DU, 'exila a Serra Angel (4/4 Angel): o Duplicant é 4/4 Angel Shapeshifter ("It\'s still a Shapeshifter")', () => {
  const e = duplica('Serra Angel'); const d = objN(e, 0, DU);
  igual(subDu(e), ['Angel', 'Shapeshifter']); igual([M.poder(e, d), M.resistencia(e, d)], [4, 4]);
  ok(M.bate(e, d, { sub: ['Angel'], zona: 'campo' }, { voce: 0 }), 'conta como Angel nos filtros');
});
prova(DU, 'regra: dois tipos de criatura (Elvish Visionary, Elf Shaman) entram os dois; o Hill Giant (Giant) dá Giant e 3/3', () => {
  igual(subDu(duplica('Elvish Visionary')), ['Elf', 'Shaman', 'Shapeshifter']);
  const e = duplica('Hill Giant', ['Serra Angel']); igual(subDu(e), ['Giant', 'Shapeshifter']);
});
prova(DU, 'controle: sem exilar nada (recusa o "may") fica 2/4 só Shapeshifter', () => {
  const e = cena({ campo: [...terrenos(6, 0, 'Mountain'), [1, 'Serra Angel']] as [number, string][], mao: [[0, DU]] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'conjurar' && e.objs[o.id].n === DU);
  resolveTudo(e, (p: any) => p.tipo === 'talvez' ? p.ops.findIndex((o: any) => o.a === 'nao') : -1);
  const d = objN(e, 0, DU); igual(subDu(e), ['Shapeshifter']); igual([M.poder(e, d), M.resistencia(e, d)], [2, 4]);
});
