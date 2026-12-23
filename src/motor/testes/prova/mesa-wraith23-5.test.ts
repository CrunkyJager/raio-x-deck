// src/motor/testes/prova/mesa-wraith23-5.test.ts — WRAITHSEER nuvem 23/12: famílias de "falta" consertadas pela causa.
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas.
import { prova, cena, M, ok, igual, ativa, resolveTudo, objN, terrenos, mais1, mana, podeConjurar, conj, andaAte, naZona, noCampo, alvoJog } from './ajuda';

// ---------- família: custo "tirar N marcadores de um tipo dado de entre..." (custo.tirarMarcadores.tipoMarc, pilha/tirar-marcadores.ts) ----------
// Iron Spider: "{2}, Remove two +1/+1 counters from among artifacts you control: Draw a card."
const IS = 'Iron Spider, Stark Upgrade';
const aranha = (outro: string) => {
  const e = cena({ campo: [[0, IS], [0, 'Ornithopter'], ...terrenos(2, 0, 'Wastes')], mao: [[0, 'Forest']] });
  (objN(e, 0, IS).marc as any)['+1/+1'] = 1; (objN(e, 0, 'Ornithopter').marc as any)[outro] = 1; e.vCamada = (e.vCamada || 0) + 1;
  M.avancar(e); return { e, pode: e.perg!.ops.some((o: any) => o.a === 'ativar' && e.objs[o.id].n === IS && o.k === 1) };
};
prova(IS, '{2}, tirar dois +1/+1: um +1/+1 e um marcador de carga não pagam (o custo pede +1/+1)', () => { ok(!aranha('charge').pode, 'não ativa'); });
prova(IS, 'controle: com dois +1/+1 entre os artefatos, ativa e compra', () => {
  const { e, pode } = aranha('+1/+1'); ok(pode, 'ativa'); const m0 = e.jogs[0].zonas.mao.length;
  ativa(e, IS, 1); resolveTudo(e, (p: any) => p.ops.findIndex((o: any) => o.id !== undefined || o.o !== undefined));
  igual(e.jogs[0].zonas.mao.length, m0 + 1, 'comprou'); igual(mais1(objN(e, 0, IS)) + mais1(objN(e, 0, 'Ornithopter')), 0, 'tirou os dois');
});
prova('regra 118.3', 'tirarMarcadores.tipoMarc: aceito no formato; sem ele qualquer tipo serve (Tekuthal)', () => {
  ok(M.tirarMarcsOk({ qtd: 2, tipoMarc: '+1/+1' }), 'aceita'); ok(!M.tirarMarcsOk({ qtd: 2, tipoMarc: '' }), 'vazio não');
  const e = cena({ campo: [[0, 'Ornithopter']] }); (objN(e, 0, 'Ornithopter').marc as any).charge = 2;
  ok(M.podeTirarMarcs(e, 0, { tirarMarcadores: { qtd: 2 } } as any, null), 'qualquer tipo');
  ok(!M.podeTirarMarcs(e, 0, { tirarMarcadores: { qtd: 2, tipoMarc: '+1/+1' } } as any, null), 'só +1/+1');
});

