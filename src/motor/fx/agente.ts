// src/motor/fx/agente.ts — Opposition Agent (controlar a busca), Tibalt's Trickery (moer antes de exilar até achar) e
// "ponha este card da sua mão no campo" (Talon Gates).
import { M, type Ctx, type Efeito, type Estado } from '../nucleo';
import { H } from '../efeitos';

// ---- controlaBusca (Opposition Agent): quem controla escolhe pelo oponente que procura no próprio grimório; o achado vai ao exílio ----
M.agenteBusca = (e: Estado, j: number): number | undefined =>
  e.campo.map(id => e.objs[id]).find(F => F.ctrl !== j && (M.dadoDe(e, F).est || []).some((s: any) => s.modo === 'controlaBusca'))?.ctrl;
// "you may play those cards for as long as they remain exiled, and mana of any type may be spent"
M.agentePermite = (e: Estado, plano: any[]) => {
  for (const p of plano) {
    const o = e.objs[p.id]; if (p.agente === undefined || o.zona !== 'exilio') continue;
    (e.permJogar || (e.permJogar = [])).push({ j: p.agente, id: p.id, ts: o.ts, gratis: false, soConjurar: false, fim: null, qualquerCor: true });
  }
};
// ---- Tibalt's Trickery (descobrir trapaca): o dono do alvo moi 1 a 3 ao acaso; devolve o nome que não vale achar ----
M.trapacaMoer = (e: Estado, f: Efeito, ctx: Ctx, ask: any) => {
  const nome = (e.objs[((ctx.alvos || [])[f.em.alvo] || [])[0]?.o!] || {}).n;
  H.moer.fx(e, { op: 'moer', quem: f.quem, em: f.em, qtd: 1 + Math.floor(M.aleat(e) * 3) }, ctx, ask);
  return nome;
};
// "put this card from your hand onto the battlefield" (Talon Gates): tira a carta da mão ao resolver; uma por vez na pilha
M.poeDaMao = (e: Estado, id: number, a: any) => !!a.custo.mana && a.fx?.[0]?.op === 'mover' && a.fx[0].em === 'este' && a.fx[0].de === 'mao'
  && a.fx[0].para === 'campo' && !e.pilha.some(p => e.objs[p].hab?.fonte === id);
// descobrir/cascata/trapaça: a não-terreno achada serve? (f: filtro; nome: o da mágica anulada, que não vale)
M.serveAchar = (e: Estado, o: any, f: Efeito, ctx: Ctx, nome?: string) => o.n !== nome && (!f.f || M.bate(e, o, { ...f.f, zona: 'exilio' }, ctx));
// 111.8: ficha que saiu do campo não volta (Displacer Kitten)
M.semFichaFora = (e: Estado, ids: number[]) => ids.filter(id => { const o = e.objs[id]; return !o.ficha || o.zona === 'campo' || o.zona === 'pilha'; });

// buscar com faceBaixo: a carta vai virada para baixo ao exílio e só quem buscou olha (406.3; Praetor's Grasp, Beseech the Mirror)
M.exilaVirada = (e: Estado, plano: any[]) => {
  for (const p of plano) {
    const o = e.objs[p.id];
    if (o.zona === 'exilio' && p.agente === undefined) { o.faceBaixo = true; o.olham = [p.j]; }
  }
};
