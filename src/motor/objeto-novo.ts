// src/motor/objeto-novo.ts — o objeto do evento depois de mudar de zona (lido pelo objsDe 'doEvento', efeitos.ts).
import type { Efeito, Obj } from './nucleo';

// CR 400.7d: o gatilho de mudar de zona acha o objeto novo na zona PÚBLICA para onde ele foi ("whenever a card is put into
// your graveyard from anywhere, you may return it to your hand": Tamiyo, the Moon Sage). Sem 'de' no efeito, mover/exilar
// o objeto do evento vale onde o evento o pôs (o emVez da substituição ainda o vê no campo: lá a zona padrão já bate).
const ZONA_PUBLICA = new Set(['cemiterio', 'exilio']);
export const achaNovo = (f: Efeito, ev: any, o: Obj) => !f.de && (f.op === 'mover' || f.op === 'exilar')
  && !!ev && ev.ev === 'zona' && ZONA_PUBLICA.has(ev.para) && o.zona === ev.para;
