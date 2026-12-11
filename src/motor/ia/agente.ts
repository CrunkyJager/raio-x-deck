// src/motor/ia/agente.ts — T21: a IA que joga. Pedaço 1: o esqueleto; por enquanto repassa toda pergunta ao agente básico
// (src/motor/agentes.ts), para a régua (ferramentas/ia-regua.mjs) provar Δ 0. Pedaço 3: ação e alvo vão para
// ia/politica.ts; pedaço 4: Monte Carlo nas decisões grandes (ia/montecarlo.ts); 5.2: mulligan e combate (ia/combate.ts).
// Os pedaços seguintes trocam, tipo de pergunta por tipo, a resposta do básico pela da IA (o que ela não sabe fica no básico).
import { M, type Estado, type Pergunta } from '../nucleo';
import { comTruques, decidirAcao, decidirAlvo, type MemoMC } from './politica';
import { decidirCombate, decidirMulligan } from './combate';
import { CAMPO_IA, CAMPO_TETO } from './montecarlo';
import { reservarMana } from './reserva';
import { manaEscParaJogada } from './manaesc';

/** dificuldade da Mesa (Felipe 04/12): Fácil = básico errando ERRO_FACIL das jogadas; Médio = IA sem Monte Carlo;
 *  Difícil = o Médio com 20 olhadas por turno (12) e o ataque olhando até a vez voltar. Régua (04/12, sementes 7·10–159):
 *  Difícil × Médio +5,2 ± 1,4 pontos, ×1,86 o tempo. O Monte Carlo a mais (3 por turno, 4 mundos, perto 0,06) dava +0,6 ± 2,5
 *  a ×2,4: saiu do Difícil */
const ERRO_FACIL = 0.4;
const DIFICIL: Partial<MemoMC> = { olhadas: 20, ataqueLongo: true };

M.agenteIA = (semMC = false, maxMC?: number, extra: Partial<MemoMC> = {}) => {
  const basico = comTruques(M.agenteBasico()), memo: MemoMC = { t: -1, n: 0, semMC, maxMC, ...extra };
  return (e: Estado, p: Pergunta) => {
    if (e.campo.length > CAMPO_TETO && p.tipo === 'acao') {   // mesa gigante: não dobra de novo (montecarlo.ts)
      const passa = p.ops.findIndex((op: any) => op.a === 'passar');
      if (passa >= 0) return passa;
    }
    if (e.campo.length > CAMPO_IA) return basico(e, p);   // mesa enorme: olhar à frente custaria demais (montecarlo.ts)
    switch (p.tipo) {
      case 'acao': {
        const kr = reservarMana(e, p, basico(e, p));   // ia-combate pedaço 4: guarda a mana da resposta (reserva.ts)
        if (kr >= 0) return kr;
        const k = decidirAcao(e, p, basico, memo);
        if ((p.ops[k] as any)?.a !== 'passar') return k;
        const ke = manaEscParaJogada(e, p, basico);   // falta mana para a jogada boa: sacrifica a ficha por mana (ia/manaesc.ts)
        return ke >= 0 ? ke : k;
      }
      case 'alvo': return decidirAlvo(e, p, basico(e, p));
      case 'atacar': case 'bloquear': return decidirCombate(e, p, basico, memo);
      case 'mulligan': return decidirMulligan(e, p, basico);
      default: return basico(e, p);
    }
  };
};

/** Fácil: o básico que erra. Em ERRO_FACIL das perguntas de ação em que ele ia jogar algo, passa (perde a jogada); no
 *  ataque/bloqueio, escolhe uma opção ao acaso. Sorteio próprio (não mexe no e.rng: o embaralhar da partida fica igual) */
function agenteFacil() {
  const basico = M.agenteBasico();
  let r = 0;
  const sortear = (e: Estado) => {   // mulberry32 com a semente da partida na 1ª chamada
    if (!r) r = ((e.rng || 1) ^ 0x9e3779b9) >>> 0 || 1;
    r = (r + 0x6d2b79f5) >>> 0; let t = r;
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return (e: Estado, p: Pergunta) => {
    const kb = basico(e, p);
    if (p.tipo === 'acao') {
      const a = (p.ops[kb] as any)?.a, kp = p.ops.findIndex((op: any) => op.a === 'passar');
      return (a === 'conjurar' || a === 'ativar') && kp >= 0 && sortear(e) < ERRO_FACIL ? kp : kb;
    }
    if ((p.tipo === 'atacar' || p.tipo === 'bloquear') && p.ops.length > 1 && sortear(e) < ERRO_FACIL) return Math.floor(sortear(e) * p.ops.length);
    return kb;
  };
}

/** o agente pelo nome (cfg.agentes da arena); nome desconhecido ou vazio = básico */
M.agenteDe = (nome?: string) => (nome === 'ia' ? M.agenteIA() : nome === 'dificil' ? M.agenteIA(true, undefined, DIFICIL) : nome === 'medio' ? M.agenteIA(true)
  : nome === 'facil' ? agenteFacil() : M.agenteBasico());
