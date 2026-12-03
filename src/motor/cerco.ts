// src/motor/cerco.ts — batalhas (CR 310): defesa, protetor e o Cerco (Siege, 310.11). Ligado em: estado/zonas.ts (entra),
// entrada.ts (escolhe o protetor), combate.ts (pode ser atacada), turno.ts (ABE 704.5v/w) e masmorras.ts (gatilho de derrota).
import { M, type Estado, type Evento, type Obj } from './nucleo';

const ehCerco = (e: Estado, o: Obj) => M.temTipo(e, o, 'Battle') && (M.dadoDe(e, o).sub || []).includes('Siege');
// 310.4b: a batalha entra com a defesa impressa em marcadores de defesa (pela porta: 614.1c vale)
M.entraBatalha = (e: Estado, o: Obj) => {
  const d = M.dadoDe(e, o);
  if (!(d.tipos || []).includes('Battle')) return;
  if (d.def) M.porMarcadores(e, o, 'defense', d.def);
  if ((d.sub || []).includes('Siege')) o.protetor = M.vivos(e).find(j => j !== o.ctrl);   // o entrada.ts troca pelo escolhido
};
// 310.11a: "As a Siege enters, choose an opponent to protect it" — quem a controla escolhe (entrada.ts)
M.escolherProtetor = (e: Estado, id: number, ctrl: number, d: any, ask: any) => {
  if (!(d.tipos || []).includes('Battle') || !(d.sub || []).includes('Siege')) return undefined;
  const ops = M.vivos(e).filter(j => j !== ctrl);
  if (ops.length < 2 || !ask) return ops[0];
  return ask(ctrl, 'escolha', ops.map(j => ({ a: 'jogador', jog: j })), { o: 'protetor', id }).jog;
};
// 508.1b/310.5: pode atacar a batalha quem não a protege (o controlador do Cerco também); o defensor é o protetor (506.2)
M.batalhasAtacaveis = (e: Estado, a: number) => e.campo.filter(id => {
  const o = e.objs[id];
  return M.temTipo(e, o, 'Battle') && o.protetor !== undefined && o.protetor !== a && !e.jogs[o.protetor].saiu;
});
// o gatilho de derrota está esperando ou na pilha (704.5v: a batalha fica enquanto for fonte dele)
const fonteDoCerco = (e: Estado, o: Obj) => e.pend.some(p => p.k === 'cerco' && p.fonte === o.id && p.ts === o.ts)
  || e.pilha.some(id => { const h = e.objs[id] && e.objs[id].hab; return !!h && h.gat === 'cerco' && h.fonte === o.id; });
// ABE: 704.5v (defesa 0, fora a que é fonte do gatilho) e 704.5w (sem protetor; Cerco protegido por quem o controla)
M.batalhaSai = (e: Estado, o: Obj) => {
  if (!M.temTipo(e, o, 'Battle')) return false;
  if ((o.marc.defense || 0) <= 0) return !fonteDoCerco(e, o);
  return o.protetor === undefined || !!e.jogs[o.protetor].saiu || (ehCerco(e, o) && o.protetor === o.ctrl);
};
// 310.11b: "When the last defense counter is removed from this permanent, exile it, then you may cast it transformed
// without paying its mana cost." Habilidade inerente do Cerco: o motor a põe quando a defesa chega a 0 (dano, 120.3h).
const G_CERCO = { ev: 'derrotada', fx: [{ op: 'mover', em: 'este', para: 'exilio' },
  { op: 'jogar', em: 'anterior', gratis: true, transformada: true, talvez: true }] };
M.cercoEvento = (e: Estado, ev: Evento) => {
  if (ev.ev !== 'dano' || ev.o === undefined) return;
  const o = e.objs[ev.o];
  if (!o || o.zona !== 'campo' || !ehCerco(e, o) || (o.marc.defense || 0) > 0 || o.cercoTs === o.ts) return;
  o.cercoTs = o.ts;
  e.pend.push({ fonte: o.id, ts: o.ts, ctrl: o.ctrl, k: 'cerco', g: G_CERCO, n: o.n, face: null, ficha: null, lki: M.lkiDe(e, o),
    ev: { ev: 'derrotada', id: o.id } });
};
