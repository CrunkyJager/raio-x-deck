// Felipe 01/12: carta do deck fora do banco próprio joga só o corpo (reserva). A Mesa mostra quais são e manda os nomes
// para a fila do Firebase (faltas/<nome>), que o Claude lê (ferramentas/faltas.mjs) para escrever as fichas no banco.
// Sem o SDK do Firebase (pesado): um PATCH na API REST com a apiKey pública; quem protege é a regra (firestore.rules).
import { bancoProprio } from '../dados/cartas';

export type Faltas = { tot: number; completas: number; fora: string[]; parcial: string[] };

/** cópias do deck (comandantes + cartas) que o motor joga pela ficha do banco, e os nomes que ficam de fora */
export function faltasDoDeck(A: any): Faltas {
  const B = bancoProprio();
  const nomes: string[] = [...(A.cmds || []), ...(A.cards || [])].map((c: any) => String(c.name || ''));
  const ficha = (n: string): any => B[n] || B[n.split(' // ')[0]] || null;
  const temFalta = (c: any) => !!c && JSON.stringify(c).includes('"falta":[');   // frase do Oracle que o motor ainda não faz
  const fora = [...new Set(nomes.filter(n => n && !ficha(n)))].sort();
  const parcial = [...new Set(nomes.filter(n => temFalta(ficha(n))))].sort();
  return { tot: nomes.length, completas: nomes.filter(n => ficha(n) && !temFalta(ficha(n))).length, fora, parcial };
}

import { cabecalhos } from '../conta/firebase';   // App Check (desligado sem SITE_KEY)
const PROJ = 'raiox-do-deck', KEY = 'AIzaSyACRqJt9UWt3bWJG7AXCV3n1X27_aVgenE';
const URL_DOC = (id: string, col = 'faltas') => `https://firestore.googleapis.com/v1/projects/${PROJ}/databases/(default)/documents/${col}/${encodeURIComponent(id)}?key=${KEY}`;
export const idFalta = (n: string) => n.replace(/[\/.#\[\]]/g, '_').slice(0, 140);
const enviadas = new Set<string>(), pedidasEnv = new Set<string>();

/** manda cada nome uma vez por visita; falha (sem internet, regra) não atrapalha a Mesa */
export async function mandarFaltas(fora: string[]): Promise<number> {
  const novas = fora.filter(n => !enviadas.has(n));
  let ok = fora.length - novas.length;   // já mandadas nesta visita contam
  await Promise.all(novas.map(async n => {
    try {
      const r = await fetch(URL_DOC(idFalta(n)), { method: 'PATCH', headers: await cabecalhos(),
        body: JSON.stringify({ fields: { nome: { stringValue: n }, em: { timestampValue: new Date().toISOString() } } }) });
      if (r.ok) { ok++; enviadas.add(n); }
    } catch (_) { /* sem internet */ }
  }));
  return ok;
}

/** Felipe 17/12: cartas dos decks que os jogadores abrem na Mesa (pedidas/<nome>: só nome + data, sem quem nem qual
 *  deck) passam na frente do lote do EXARCH (testar em jogo). Uma vez por nome por visita; falha não atrapalha a Mesa. */
export async function mandarPedidas(nomes: string[]): Promise<void> {
  const novas = [...new Set(nomes)].filter(n => n && !pedidasEnv.has(n));
  const cab = await cabecalhos(), em = new Date().toISOString();
  await Promise.all(novas.map(async n => {
    try {
      const r = await fetch(URL_DOC(idFalta(n), 'pedidas'), { method: 'PATCH', headers: cab,
        body: JSON.stringify({ fields: { nome: { stringValue: n }, em: { timestampValue: em } } }) });
      if (r.ok) pedidasEnv.add(n);
    } catch (_) { /* sem internet */ }
  }));
}
