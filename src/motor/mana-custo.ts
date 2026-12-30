// src/motor/mana-custo.ts — custo de habilidade de mana pago com a PRÓPRIA fonte (CR 605.3a, 602.2b, 118.3):
// "{T}, Exile this artifact: Add {U}" (Ether), "{T}, Remove a charge counter from this land: Add one mana of any color"
// (Vivid Crag; depletion: Peat Bog), "{T}, Remove any number of charge counters: Add {B}, then an additional {B} for each
// counter removed" (Mana Battery). Não há escolha de outro objeto: o plano automático de mana pode pagar (mana-plano.ts),
// como o "sacrifique esta" do Lotus Petal. "Any number" (umOuMais) vira um pacote por quantidade (quem paga escolhe o pacote).
// E o efeito a mais da habilidade que mexe só na fonte (605.3b, na mesma habilidade): "Put a time counter on this artifact"
// (Hourglass of the Lost, Vulshok Factory, Eumidian Hatchery) e "If there are no depletion counters on this land, sacrifice it".
import { M, type Ativada, type Custo, type Efeito, type Estado, type Mana, type Obj } from './nucleo';

type TirarMarcador = NonNullable<Custo['tirarMarcador']>;
// +1/+1 (Runaway Steam-Kin, Ramos) muda a criatura: quanto tirar é escolha de quem joga (manaEsc), fora do plano
const tirOk = (t: TirarMarcador) => !!t && typeof t === 'object' && typeof t.tipo === 'string' && t.tipo !== '+1/+1'
  && (t.qtd === undefined || (Number.isInteger(t.qtd) && t.qtd >= 0)) && Object.keys(t).every(k => ['tipo', 'qtd', 'umOuMais'].includes(k))
  && (t.umOuMais === undefined || t.umOuMais === true);
/** forma do custo (estático): exilarEste e tirarMarcador da própria fonte */
M.custoDaFonteOk = (c: Custo) => (c.exilarEste === undefined || c.exilarEste === true)
  && (c.tirarMarcador === undefined || tirOk(c.tirarMarcador));
/** dá para pagar agora: a fonte está no campo (exilar) e tem os marcadores (o mínimo, no "any number") */
M.podeCustoDaFonte = (e: Estado, o: Obj, c: Custo) => (!c.exilarEste || o.zona === 'campo')
  && (!c.tirarMarcador || ((o.marc || {})[c.tirarMarcador.tipo!] || 0) >= (c.tirarMarcador.qtd ?? 1));
// quantos marcadores pode tirar: fixo (qtd, padrão 1) ou, com umOuMais, de qtd até todos (Mana Battery: de 0)
const quantos = (o: Obj, a: Ativada): number[] => {
  const t = a.custo && a.custo.tirarMarcador; if (!t) return [0];
  const min = t.qtd ?? 1; if (!t.umOuMais) return [min];
  const tem = (o.marc || {})[t.tipo!] || 0, r: number[] = [];
  for (let v = min; v <= tem; v++) r.push(v);
  return r;
};
/** pacotes de uma fonte com o número de marcadores tirados de cada um (tir[i] vai junto com pac[i] ao pagar) */
// "Tap X untapped tokens you control: Add X mana" (Hazel of the Rootbloom, 107.3a/605.3): virarOutros com qtd 'X' na mana.
// Quem paga escolhe o X (de 1 até as candidatas livres): um pacote por X, como o "any number" de marcadores; vx[i] diz quantas vira.
M.qtdVirMin = (c: Custo) => c.virarOutros.qtd === 'X' ? 1 : (c.virarOutros.qtd || 1);
const pacotesVirX = (e: Estado, o: Obj, a: Ativada, ctx: any) => {
  const pac: Mana[] = [], tir: number[] = [], vx: number[] = [], n = M.virMana(e, o, a.custo).length;
  for (let x = n; x >= 1; x--) {   // do maior ao menor: o plano prefere o primeiro que cobre
    const p = M.pacotesDe(e, o, a, { ...ctx, x }); if (!p) return { pac: null, tir: [], vx: [] };
    for (const y of p) { pac.push(y); tir.push(0); vx.push(x); }
  }
  return { pac, tir, vx };
};
M.pacotesFonte = (e: Estado, o: Obj, a: Ativada, ctx: any = {}): { pac: Mana[] | null; tir: number[]; vx?: number[] } => {
  if (a.custo && a.custo.virarOutros && a.custo.virarOutros.qtd === 'X') return pacotesVirX(e, o, a, ctx);
  const qs = quantos(o, a);
  if (qs.length === 1) return { pac: M.pacotesDe(e, o, a, { ...ctx, tirados: qs[0] }), tir: qs.map(() => qs[0]) };   // a mesma lista: escolha k
  const pac: Mana[] = [], tir: number[] = [];
  for (const t of qs) {
    const p = M.pacotesDe(e, o, a, { ...ctx, tirados: t }); if (!p) return { pac: null, tir: [] };
    for (const x of p) { pac.push(x); tir.push(t); }
  }
  return { pac, tir };
};
M.pagarCustoDaFonte = (e: Estado, o: Obj, c: Custo, tir?: number) => {
  if (c.tirarMarcador) o.marc[c.tirarMarcador.tipo!] -= tir ?? (c.tirarMarcador.qtd ?? 1);   // porta-ok: custo: tirar marcador (122.8 não é 'pôr')
  if (c.exilarEste && o.zona === 'campo') M.mover(e, o.id, 'exilio');
};
/** efeito a mais que só mexe na fonte: pôr marcador nela, sacrificá-la (com condição) */
M.ehExtraDaFonte = (f: Efeito) => !!f && f.em === 'este' && ((f.op === 'marcador' && typeof f.tipoMarc === 'string'
  && (f.qtd === undefined || Number.isInteger(f.qtd)) && Object.keys(f).every(k => ['op', 'em', 'tipoMarc', 'qtd'].includes(k)))
  || (f.op === 'sacrificar' && Object.keys(f).every(k => ['op', 'em', 'se'].includes(k))));
