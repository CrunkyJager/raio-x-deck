// src/motor/estado/virada-dita.ts — virada para baixo com características ditas pelo efeito (708.2b): Yedora, Grave Gardener
// ("return it to the battlefield face down… It's a Forest land. (It has no other types or abilities.)"). O op mover para o campo
// com faceBaixo {tipos, sub, pt} põe o objeto em o.viradaComo; o dado não tem nome, custo nem cor, e o tipo básico de terreno
// dá a habilidade de mana intrínseca (305.6). Desvirar só com metamorfose/disfarce da carta (M.custoParaCima, pilha/conjurar.ts).
import { M, type Obj } from '../nucleo';

const MANA_BASICA: Record<string, string> = { Plains: 'W', Island: 'U', Swamp: 'B', Mountain: 'R', Forest: 'G' };
const ATV_BASICA = Object.fromEntries(Object.entries(MANA_BASICA)
  .map(([t, c]) => [t, { custo: { virar: true }, deMana: true, fx: [{ op: 'mana', prod: [c], qtd: 1 }] }]));
const DITA = new WeakMap<object, any>();
const viradaDita = (v: any) => {
  let d = DITA.get(v);
  if (!d) DITA.set(v, (d = { n: '', tipos: v.tipos || [], sub: v.sub || [], custo: {}, vm: 0, cores: '', ci: '', ...(v.pt ? { pt: v.pt } : {}),
    atv: (v.sub || []).filter((t: string) => t in MANA_BASICA).map((t: string) => ATV_BASICA[t]) }));
  return d;
};
const dadoVirada0 = M.dadoVirada;
M.dadoVirada = (o: Obj) => (o.viradaComo && typeof o.viradaComo === 'object' ? viradaDita(o.viradaComo) : dadoVirada0(o));
