// Gatilho dado por habilidade estática (habil.gat) × tipo do evento em curso: fonte que só dá gatilho de outro tipo não
// entra na varredura de M.evento (os Elfos do Dionus só têm 'quando virar': num evento de dano ou de zona o motor não
// refaz as camadas de cada Elfo; a partida da Breya do banco de 30 caiu de 33 s para 12 s com o registro idêntico).
import type { Estatica } from '../tipos';
// gatilho dado → o único tipo de evento que o dispara (gatilhos.ts bateEv); fora desta lista, qualquer evento
const EVG: Record<string, string> = {
  vira: 'vira', viraParaMana: 'vira', desvira: 'desvira', entra: 'zona', morre: 'zona', sai: 'zona', sacrificado: 'zona', vaiCemiterio: 'zona',
  saiCemiterio: 'zona', dano: 'dano', compra: 'compra', bloqueia: 'bloqueia', fichaCriada: 'fichaCriada', marcadorPosto: 'marcadorPosto', marcadorTirado: 'marcadorTirado',
  jogaTerreno: 'jogaTerreno', naoBloqueada: 'naoBloqueada', cicla: 'cicla', explora: 'explora',
};
/** s dá gatilho que o evento ev pode disparar? (sem ev: dá algum gatilho) */
export const daGatEv = (s: Estatica, ev?: string) => !!(s.habil && s.habil.gat && s.habil.gat.length)
  && (!ev || s.habil.gat.some((g: { ev: string }) => !EVG[g.ev] || EVG[g.ev] === ev));
