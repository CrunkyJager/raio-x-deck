// src/mesa/passe.ts — reporte de 16/12 ("não tem botão para passar a prioridade sozinho / gatilhos acontecendo sozinhos").
// Como no Arena, o JOGADOR liga o passe automático; a Mesa nunca passa sozinha sem isso (J.espera, perguntas.ts).
//   'turno': "Passar até o meu turno" — passa toda prioridade de lançar/deixar resolver até começar o seu próximo turno.
//   'novo':  "Passar até algo novo acontecer" — o mesmo, mas para quando entra na pilha uma mágica ou habilidade de
//            oponente que não estava lá, ou quando um oponente ataca você (ou um planeswalker seu).
// Os dois desligam no começo do seu turno. Bloqueio, alvo e pagamento continuam perguntados (só a pergunta 'lanca' passa).
// Passando com um item de oponente na pilha, a tela mostra um aviso curto antes (avisoDoPasse): o jogador tem que ver.

export type ModoPasse = 'turno' | 'novo';
export type Passe = { modo: ModoPasse; viuOutro: boolean; pilha: string[] };

/** os itens de oponente na pilha (pilhaVista de perguntas.ts: o topo primeiro), como texto para comparar */
const deOponentes = (q: any, eu: number): string[] => (q.pl || []).filter((x: any) => x.k !== eu).map((x: any) => `${x.k}|${x.tp}|${x.n}`);

/** liga o passe na pergunta q (a pilha que já está lá não conta como novidade) */
export function ligarPasse(modo: ModoPasse, q: any, eu: number): Passe {
  return { modo, viuOutro: q.da !== eu, pilha: deOponentes(q, eu) };
}

/** o que entrou na pilha desde a última vez (itens de oponente), na ordem da pilha */
function novos(P: Passe, q: any, eu: number): any[] {
  const resta = P.pilha.slice();
  return (q.pl || []).filter((x: any) => {
    if (x.k === eu) return false;
    const i = resta.indexOf(`${x.k}|${x.tp}|${x.n}`);
    if (i >= 0) { resta.splice(i, 1); return false; }
    return true;
  });
}

/** um oponente ataca você ou um planeswalker seu (setas de ataque do quadro, narrador.ts) */
export function atacandoVoce(q: any, eu: number): boolean {
  const Q = q.quadro; if (!Q || !Q.j) return false;
  const meus = new Set<number>(((Q.j[eu] && Q.j[eu].perm) || []).map((x: any) => x.id));
  return Q.j.some((p: any, k: number) => k !== eu && ((p && p.perm) || []).some((x: any) => x.ao && (x.ao.j === eu || (x.ao.o !== undefined && meus.has(x.ao.o)))));
}

/** 'passa' = responde Passar sozinho; 'para' = desliga e mostra a pergunta. Atualiza P (o que já viu) */
export function decidirPasse(P: Passe, q: any, eu: number): 'passa' | 'para' {
  if (!q || q.tipo !== 'lanca') return 'para';
  if (q.da !== eu) P.viuOutro = true;
  else if (P.viuOutro) return 'para';                                    // começou o seu turno: desliga
  if (P.modo === 'novo' && (novos(P, q, eu).length || atacandoVoce(q, eu))) return 'para';
  P.pilha = deOponentes(q, eu);
  return 'passa';
}

const TIPO: Record<string, string> = { gatilho: 'Gatilho', habilidade: 'Habilidade', magica: 'Mágica' };
/** aviso curto antes de passar com coisa de oponente na pilha: "Gatilho de Voja (Voja): cria uma ficha…" */
export function avisoDoPasse(q: any, eu: number, nomes: string[]): string | null {
  const l = (q.pl || []).filter((x: any) => x.k !== eu);
  if (!l.length) return null;
  const x = l[0], fz = x.fz ? `: ${x.fz}` : '';
  return `${TIPO[x.tp] || 'Na pilha'} de ${nomes[x.k] || 'oponente'} — ${x.n}${fz}${l.length > 1 ? ` (e mais ${l.length - 1})` : ''}`;
}
