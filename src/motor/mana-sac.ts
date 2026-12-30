// src/motor/mana-sac.ts — fonte de mana que sacrifica OUTRA permanente (Gilded Goose: "{T}, Sacrifice a Food: Add one mana of
// any color", CR 605.1a) entra no plano automático de mana, por último (mana-plano.ts ordena por sac). Só ficha de artefato
// que não é criatura (Comida, Pista, Tesouro…): sacrificar criatura (Skirk Prospector, Ashnod's Altar) é escolha da IA (manaEsc).
// Uma permanente só paga uma fonte por varredura (usados): duas Geese e uma Comida = uma fonte.
import { M, type Custo, type Estado, type Obj } from './nucleo';

const SUB_OK = ['Food', 'Clue', 'Treasure', 'Blood', 'Gold', 'Map', 'Powerstone', 'Incubator'];
// estático (sem estado): o sacrifício que a fonte de mana sabe pagar — 'este' (Lotus Petal) ou {f: {sub: [Food…]}, qtd 1}
M.sacManaOk = (s: Custo['sacrificar']) => s === 'este' || !!s && typeof s === 'object' && !s.e && Object.keys(s).every(k => k === 'f' || k === 'qtd')
  && (s.qtd === undefined || s.qtd === 1) && !!s.f && Object.keys(s.f).every(k => k === 'sub') && Array.isArray(s.f.sub) && s.f.sub.length > 0
  && s.f.sub.every((x: string) => SUB_OK.includes(x));
// soVirar: sem pagar mana nem vida ({T} e/ou sacrificar: terreno, Lotus Petal, Treasure, Gold, Goose; e/ou virar outra
// permanente sua: Moonsnare Prototype, Baylen — só as de qtd fixa, sem tripular)
const SO_VIRAR = ['virar', 'moer', 'exilarEste', 'tirarMarcador'];   // exilar a fonte, tirar marcador dela: mana-custo.ts
M.custoSoVirar = (c: Custo) => !Object.keys(c).some(x => !SO_VIRAR.includes(x) && !(x === 'sacrificar' && M.sacManaOk(c.sacrificar))
  && !(x === 'virarOutros' && c.virarOutros.poder === undefined));
// ordem no plano automático: de graça primeiro, depois a que vira outra permanente (perde um atacante/bloqueador), por último a que sacrifica
// exilar a fonte conta como sacrificar; tirar marcador dela (Vivid Crag) fica depois da fonte de graça
M.pesoCustoMana = (c: Custo) => c.sacrificar || c.exilarEste ? 1 : c.virarOutros || c.tirarMarcador ? 0.5 : 0;
// candidatas: suas, no campo, não criatura, sem habilidade de mana própria (a mesma ficha não paga duas vezes); as de menor VM primeiro
M.candSacMana = (e: Estado, o: Obj, c: Custo) => M.objetosQue(e, { ...(c.sacrificar as any).f, ctrl: 'voce', zona: 'campo' }, { voce: o.ctrl, este: o.id })
  .filter((x: Obj) => x.id !== o.id && !M.temTipo(e, x, 'Creature') && !M.atvDe(e, x).some(a => a.deMana));
// na varredura das fontes: reserva as candidatas desta fonte (true = pode); sem sacrificar nem virar outra, sempre pode.
// A mesma permanente não paga duas fontes (duas Moonsnare e um Ornithopter = uma fonte; Goose e Moonsnare não dividem a Comida).
M.reservaSac = (e: Estado, o: Obj, c: Custo, usados: Set<number>) => {
  const pega: number[] = [];
  if (c.virarOutros) {
    const livres = M.virMana(e, o, c).filter((y: Obj) => !usados.has(y.id));
    const xs = c.virarOutros.qtd === 'X' ? livres : livres.slice(0, M.qtdVirMin(c));   // X: reserva todas (Hazel)
    if (xs.length < M.qtdVirMin(c)) return false;
    pega.push(...xs.map((y: Obj) => y.id));
  }
  if (c.sacrificar && c.sacrificar !== 'este') {
    const x = M.candSacMana(e, o, c).find((y: Obj) => !usados.has(y.id) && !pega.includes(y.id)); if (!x) return false; pega.push(x.id);
  }
  for (const id of pega) usados.add(id);
  return true;
};
// reporte HcQcWMQc (12/12): a Jaspera Sentinel virava o comandante recém-conjurado sem avisar. Em "vire outra permanente"
// de fonte de mana (virarOutros), o comandante fica por último e o registro diz quem virou.
M.pesoVir = (e: Estado, x: Obj) => (M.temTipo(e, x, 'Creature') && !x.doente ? 1 : 0) + (x.cmd ? 2 : 0);
M.viraPara = (e: Estado, x: Obj, o: Obj) => { M.virarObj(e, x); M.log(e, e.jogs[o.ctrl].nome, 'vira', x.n, 'para a mana de', o.n); };
