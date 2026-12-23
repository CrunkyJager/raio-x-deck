// src/motor/testes/prova/mesa-wraith23-6.test.ts — WRAITHSEER nuvem 23/12: famílias de "falta" consertadas pela causa.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { test } from 'vitest';
import { prova, cena, M, ok, igual, respE, naZona, noCampo, opsDe, resolveTudo, objN, terrenos, mais1 } from './ajuda';

// ---------- família: mana com custo de descartar (pilha/manaesc.ts: descartar N fixo é custo com escolha, ação manaEsc) ----------
// Skirge Familiar: "Flying / Discard a card: Add {B}."
test('regra (605.3a, 602.2b): habilidade de mana com "descartar N" é custo com escolha — manaEsc sim, plano automático não; X não', () => {
  const fx = [{ op: 'mana', prod: ['B'], qtd: 1 }];
  ok(M.manaEscSuportada({ deMana: true, custo: { descartar: 2 }, fx } as any), 'descartar 2: manaEsc');
  ok(!M.custoManaOk({ descartar: 1 } as any), 'fora do plano automático (não descarta sem perguntar)');
  ok(!M.manaEscSuportada({ deMana: true, custo: { descartar: 'X' }, fx } as any), "descartar 'X' fica de fora");
});
const SF = 'Skirge Familiar';
const descMana = (e: any) => opsDe(e, 'manaEsc').filter((o: any) => e.objs[o.id].n === SF);
prova('Skirge Familiar', 'Discard a card: Add {B} — descarta uma carta da mão e põe {B} na reserva (sem usar a pilha)', () => {
  const e = cena({ campo: [[0, SF]], mao: [[0, 'Grizzly Bears'], [0, 'Hill Giant']] }); M.avancar(e);
  ok(descMana(e).length > 0, 'a opção de mana aparece');
  respE(e, (o: any) => o.a === 'manaEsc' && e.objs[o.id].n === SF); resolveTudo(e, () => 0);
  igual(e.jogs[0].reserva.B, 1, '{B} na reserva'); igual(naZona(e, 0, 'mao').length, 1, 'uma carta saiu da mão');
  igual(naZona(e, 0, 'cemiterio').length, 1, 'foi para o cemitério (descartada)'); igual(e.pilha.length, 0, 'sem pilha (605.3a)');
});
prova('Skirge Familiar', 'controle: mão vazia, não há o que descartar — sem a opção', () => {
  const e = cena({ campo: [[0, SF]] }); M.avancar(e); igual(descMana(e).length, 0);
});
