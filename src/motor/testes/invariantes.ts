// src/motor/testes/invariantes.ts — o que nunca pode quebrar num estado de partida (fuzz.test.ts e o teste isolado de carta)
import { M } from '../index';
import type { Estado, ZonaJog } from '../tipos';

export function invariantes(e: Estado) {
  const visto = new Map<number, string>();
  const marca = (id: number, onde: string) => { if (visto.has(id)) throw new Error(`objeto ${id} em duas zonas: ${visto.get(id)} e ${onde}`); visto.set(id, onde); };
  e.campo.forEach(id => marca(id, 'campo')); e.pilha.forEach(id => marca(id, 'pilha')); (e.faseados || []).forEach((id: number) => marca(id, 'faseado'));
  for (const Jg of e.jogs) for (const z of M.ZONAS_JOG as ZonaJog[]) Jg.zonas[z].forEach(id => marca(id, Jg.nome + ':' + z));
  for (const id in e.objs) {
    const o = e.objs[id], onde = visto.get(+id);
    if (!onde && o.zona === 'fora') continue;                             // ficha/cópia que deixou de existir (tipos.ts: Zona)
    if (!onde) throw new Error(`objeto ${id} (${o.n}) sem zona`);
    if (!onde.endsWith(o.zona)) throw new Error(`objeto ${id} diz ${o.zona}, está em ${onde}`);
  }
  for (const id of visto.keys()) if (!e.objs[id]) throw new Error(`id ${id} em zona sem objeto`);
  for (const Jg of e.jogs) for (const c in Jg.reserva) if (Jg.reserva[c] < 0) throw new Error('mana negativa');
  for (const id of e.campo) if (e.jogs[e.objs[id].ctrl].saiu) throw new Error('permanente de quem saiu');
}
