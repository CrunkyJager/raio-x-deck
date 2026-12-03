// src/motor/ia/agente.ts — T21: a IA que joga. Pedaço 1: o esqueleto; por enquanto repassa toda pergunta ao agente básico
// (src/motor/agentes.ts), para a régua (ferramentas/ia-regua.mjs) provar Δ 0 antes de a IA decidir alguma coisa.
// Os pedaços seguintes trocam, tipo de pergunta por tipo, a resposta do básico pela da IA (o que ela não sabe fica no básico).
import { M, type Estado, type Pergunta } from '../nucleo';

export type NomeAgente = 'basico' | 'ia';
export const NOMES_AGENTE: NomeAgente[] = ['basico', 'ia'];

M.agenteIA = () => {
  const basico = M.agenteBasico();
  return (e: Estado, p: Pergunta) => basico(e, p);
};

/** o agente pelo nome (cfg.agentes da arena); nome desconhecido ou vazio = básico */
M.agenteDe = (nome?: string) => (nome === 'ia' ? M.agenteIA() : M.agenteBasico());
