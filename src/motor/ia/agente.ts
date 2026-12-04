// src/motor/ia/agente.ts — T21: a IA que joga. Pedaço 1: o esqueleto; por enquanto repassa toda pergunta ao agente básico
// (src/motor/agentes.ts), para a régua (ferramentas/ia-regua.mjs) provar Δ 0. Pedaço 3: ação e alvo vão para
// ia/politica.ts; pedaço 4: Monte Carlo nas decisões grandes (ia/montecarlo.ts); 5.2: mulligan e combate (ia/combate.ts).
// Os pedaços seguintes trocam, tipo de pergunta por tipo, a resposta do básico pela da IA (o que ela não sabe fica no básico).
import { M, type Estado, type Pergunta } from '../nucleo';
import { comTruques, decidirAcao, decidirAlvo } from './politica';
import { decidirCombate, decidirMulligan } from './combate';
import { CAMPO_IA, CAMPO_TETO } from './montecarlo';
import { reservarMana } from './reserva';

export type NomeAgente = 'basico' | 'ia';
export const NOMES_AGENTE: NomeAgente[] = ['basico', 'ia'];

M.agenteIA = () => {
  const basico = comTruques(M.agenteBasico()), memo = { t: -1, n: 0 };
  return (e: Estado, p: Pergunta) => {
    if (e.campo.length > CAMPO_TETO && p.tipo === 'acao') {   // mesa gigante: não dobra de novo (montecarlo.ts)
      const passa = p.ops.findIndex((op: any) => op.a === 'passar');
      if (passa >= 0) return passa;
    }
    if (e.campo.length > CAMPO_IA) return basico(e, p);   // mesa enorme: olhar à frente custaria demais (montecarlo.ts)
    switch (p.tipo) {
      case 'acao': {
        const kr = reservarMana(e, p, basico(e, p));   // ia-combate pedaço 4: guarda a mana da resposta (reserva.ts)
        return kr >= 0 ? kr : decidirAcao(e, p, basico, memo);
      }
      case 'alvo': return decidirAlvo(e, p, basico(e, p));
      case 'atacar': case 'bloquear': return decidirCombate(e, p, basico, memo);
      case 'mulligan': return decidirMulligan(e, p, basico);
      default: return basico(e, p);
    }
  };
};

/** o agente pelo nome (cfg.agentes da arena); nome desconhecido ou vazio = básico */
M.agenteDe = (nome?: string) => (nome === 'ia' ? M.agenteIA() : M.agenteBasico());
