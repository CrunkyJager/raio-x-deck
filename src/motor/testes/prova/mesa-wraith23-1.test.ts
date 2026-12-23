// src/motor/testes/prova/mesa-wraith23-1.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela causa (família). Esperado: Oracle.
import { prova, cena, M, ok, igual, objN, respE } from './ajuda';

// ── família leitura da reserva depois do passe automático (500.4: a mana some ao fim do passo; Food Chain com VM 0) ──
// Causa: o motor já dava 1 mana (X = 1 + VM 0); a prova reprovada lia a reserva depois que, sem nada para gastar, o
// jogador passou e o passo acabou (500.4 esvazia a reserva). Com uma criatura na mão o jogador para e a mana está lá.
const FC = 'Food Chain';
const restrita = (e: any) => (e.jogs[0].restrita || []).map((r: any) => Object.entries(r.m).filter(([, v]: any) => v > 0));
prova(FC, 'exilando a Memnite (VM 0, única criatura; Llanowar Elves na mão): adiciona 1 mana de uma cor, só para criatura', () => {
  const e = cena({ campo: [[0, FC], [0, 'Memnite']], mao: [[0, 'Llanowar Elves']] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'manaEsc' && e.objs[o.id].n === FC && o.escolha === 4);
  igual(restrita(e), [[['G', 1]]]); ok(e.jogs[0].zonas.exilio.some((id: number) => e.objs[id].n === 'Memnite'), 'Memnite exilada');
  ok(e.perg && e.perg.ops.some((o: any) => o.a === 'conjurar' && e.objs[o.id].n === 'Llanowar Elves'), 'a mana paga o Llanowar Elves');
});
prova(FC, 'controle: com Memnite e Hill Giant, exilar a Memnite também dá 1', () => {
  const e = cena({ campo: [[0, FC], [0, 'Memnite'], [0, 'Hill Giant']] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'manaEsc' && e.objs[o.id].n === FC && o.escolha === 4);
  respE(e, (o: any) => o.a === 'exilar' && e.objs[o.id].n === 'Memnite'); igual(restrita(e), [[['G', 1]]]);
});
prova('regra: a reserva esvazia ao fim do passo (500.4)', 'sem nada para gastar, a mana restrita da Food Chain some quando o passo acaba', () => {
  const e = cena({ campo: [[0, FC], [0, 'Memnite']] }); M.avancar(e);
  respE(e, (o: any) => o.a === 'manaEsc' && e.objs[o.id].n === FC && o.escolha === 4); igual(restrita(e), []);
});
