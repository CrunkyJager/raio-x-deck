// T36: lê a correção que o botão "Isso está errado?" (T35, src/reportar.ts textoCorrecao) grava no texto do reporte.
// Formato: "[isso está errado: <alvo>] <item>\nO Raio-X disse: <...>\nEu esperava: <...>"; a lista do deck vem no registro.
const CAB = /^\[isso está errado: (plano|troca|funcao)\] (.*)$/;

/** reporte (campos já lidos do Firestore) → correção, ou null se não é correção da análise */
export function lerCorrecao(r) {
  const linhas = String(r.texto || '').split('\n'), m = CAB.exec(linhas[0] || '');
  if (!m) return null;
  const resto = linhas.slice(1).join('\n'), i = resto.indexOf('\nEu esperava: ');
  const disse = (i < 0 ? resto : resto.slice(0, i)).replace(/^O Raio-X disse: /, '');
  const esperava = i < 0 ? '' : resto.slice(i + '\nEu esperava: '.length);
  const lista = String(r.registro || '').split('\n').filter(Boolean);
  const cmds = lista.filter(l => l.startsWith('Comandante: ')).map(l => l.slice(12));
  return { id: r.id, em: r.em, versao: r.versao || '', alvo: m[1], item: m[2].trim(), disse: disse.trim(), esperava: esperava.trim(), cmds, lista };
}

/** agrupa por alvo e, dentro, pelo item (mesma carta/comandante/troca junto), os grupos com mais pedidos primeiro */
export function agrupar(cs) {
  const g = {};
  for (const c of cs) ((g[c.alvo] ||= {})[c.item] ||= []).push(c);
  return Object.fromEntries(['plano', 'troca', 'funcao'].filter(a => g[a]).map(a => [a, Object.entries(g[a]).sort((x, y) => y[1].length - x[1].length)]));
}
