// src/motor/testes/prova/mesa-wraith23-18.test.ts — WRAITHSEER nuvem 23/12: faltas consertadas pela CAUSA (uma família por bloco).
// O esperado vem do texto Oracle (Scryfall), não do banco/cartas. Parte em `falta` não se testa.
import fs from 'node:fs';
import { test } from 'vitest';
import { prova, reprovada, cena as cenaBase, M, ok, igual, naZona, noCampo, respE, resolveTudo, objN, terrenos, andaAte } from './ajuda';
const cena = (cfg?: any): any => cenaBase(cfg);
const BANCO = 'banco/cartas/';
const cartas = () => fs.readdirSync(BANCO).map(f => JSON.parse(fs.readFileSync(BANCO + f, 'utf8')));
void naZona; void noCampo; void reprovada;

// ── família "Tap X untapped … you control" como custo: virarOutros qtd 'X', anunciado como o X da habilidade (601.2b via 602.2b) ──
const SS = 'Secluded Starforge';
const ativarX = (e: any, n: string, k: number, x: number, alvo: string) => {
  if (!e.perg) M.avancar(e);
  respE(e, (o: any) => o.a === 'ativar' && e.objs[o.id].n === n && (o.k ?? o.i ?? 0) === k);
  resolveTudo(e, (p: any) => p.tipo === 'x' ? p.ops.findIndex((o: any) => o.v === x)
    : p.tipo === 'alvo' ? p.ops.findIndex((o: any) => o.o !== undefined && e.objs[o.o].n === alvo) : -1);
};
const forja = () => cena({ campo: [[0, SS], [0, 'Grizzly Bears'], [0, 'Ornithopter'], [0, 'Ornithopter'], [0, 'Ornithopter'], ...terrenos(2, 0, 'Wastes')] });
prova(SS, '{2}, {T}, Tap X untapped artifacts you control: Target creature gets +X/+0 until end of turn (X = 2)', () => {
  const e = forja(); ativarX(e, SS, 1, 2, 'Grizzly Bears');
  const u = objN(e, 0, 'Grizzly Bears'); igual([M.poder(e, u), M.resistencia(e, u)], [4, 2], '+2/+0');
  const viradas = e.campo.filter((id: number) => e.objs[id].n === 'Ornithopter' && e.objs[id].virada).length;
  igual(viradas, 2, 'viraram dois artefatos'); ok(objN(e, 0, SS).virada, 'a Forja virou ({T})');
});
prova(SS, 'controle: X = 0 não vira artefato nenhum e dá +0/+0; {T}: Add {C} continua', () => {
  const e = forja(); ativarX(e, SS, 1, 0, 'Grizzly Bears');
  const u = objN(e, 0, 'Grizzly Bears'); igual(M.poder(e, u), 2);
  igual(e.campo.filter((id: number) => e.objs[id].n === 'Ornithopter' && e.objs[id].virada).length, 0);
});
test('regra: virarOutros qtd X — o X vai de 0 ao número de desviradas que batem no filtro, e só fora de habilidade de mana', () => {
  const e = forja(), o = objN(e, 0, SS), a = M.dadoDe(e, o).atv[1];
  const ops = M.opsXAtivar(e, 0, o, a, a.custo.mana, [o.id], false, false).map((p: any) => p.v);
  igual(ops, [3, 2, 1, 0], 'três Ornithopters desvirados');
  igual(M.custoComX(a.custo, 2).virarOutros.qtd, 2); ok(!('virarOutros' in M.custoComX(a.custo, 0)), 'X = 0: sem virar');
  ok(!M.custoManaOk({ virar: true, virarOutros: { qtd: 'X' } } as any), 'mana com X de viradas ainda não (Hazel)');
  const comX = cartas().filter(d => (d.atv || []).some((t: any) => t.custo && t.custo.virarOutros && t.custo.virarOutros.qtd === 'X')).map(d => d.n);
  ok(comX.includes(SS), 'a Forja usa o campo');
});

