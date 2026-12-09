// Felipe 09/12 ("faz assim"): cada deck salvo vira um cartão (arte do comandante, nome, cores, nº de cartas).
// O Firestore guarda só nome/lista/atualizado (firestore.rules): comandante, cores e contagem saem da própria lista.

/** nome que é na verdade a lista colada no campo do nome (aconteceu: "1 Stangg, Echo Warrior (DMC) 42 1 Abrade…") */
export const nomeEhLista = (n: string) => /^\d+x?\s/i.test(n.trim()) || n.length > 80;

/** leitura leve da lista, sem o banco de cartas: total de cartas e comandante marcado (seção ou *CMDR*) ou 1ª carta */
export function lerLista(lista: string): { total: number; cmds: string[] } {
  let total = 0, sec = 'main'; const marcados: string[] = []; let primeira = '';
  for (const raw of lista.split(/\r?\n/)) {
    const l = raw.trim(); if (!l) continue;
    const head = l.replace(/^(\/\/|#)\s*/, '').replace(/:$/, '').replace(/\s*\(\d+\)$/, '').trim().toLowerCase();
    if (/^(commanders?|comandantes?)$/.test(head)) { sec = 'cmd'; continue; }
    if (/^(sideboard|maybeboard|maybe|considering|side|reserva|tokens?|fichas?)\b/.test(head)) { sec = 'fora'; continue; }
    if (/^[a-zà-ú ]+$/i.test(head) && !/^\d/.test(head)) { sec = 'main'; continue; }   // outro cabeçalho (Deck, Creatures…)
    if (sec === 'fora' || /^(\/\/|#)/.test(l)) continue;
    const m = l.match(/^(\d+)\s*x?\s+(.+)$/i); const q = m ? +m[1] : 1;
    const nome = (m ? m[2] : l).replace(/\*[A-Za-z]+\*/g, '').replace(/\s+\[[^\]]*\].*$/, '').replace(/\s+\([A-Za-z0-9]{2,6}\).*$/, '').replace(/\s+[fF]$/, '').trim();
    total += q;
    if (sec === 'cmd' || /\*CMDR\*|\[commander\]/i.test(l)) marcados.push(nome);
    if (!primeira) primeira = nome;
  }
  return { total, cmds: marcados.length ? marcados.slice(0, 2) : primeira ? [primeira] : [] };
}

/** resumo do cartão; R = pagina.raioX (quando a análise já subiu, adivinha o comandante e as cores como a análise) */
export function resumoDeck(d: { nome: string; lista: string }, R: any) {
  const leve = lerLista(d.lista);
  let cmds = leve.cmds, ci = '';
  if (R) {
    try {
      const p = R.parseList(d.lista);
      if (p.cards.length) { const g = R.guessCommanders(p); if (g.length) cmds = g; }
    } catch (_) { /* carta de cor ainda não baixada: fica a leitura leve */ }
    try { ci = [...new Set(cmds.map((n: string) => R.C(n)?.ci || '').join('').split(''))].filter(Boolean).join(''); } catch (_) { ci = ''; }
  }
  ci = 'WUBRG'.split('').filter(c => ci.includes(c)).join('');
  const cmd = cmds.join(' + ');
  return { cmds, titulo: nomeEhLista(d.nome) || !d.nome.trim() ? cmd || 'Deck sem nome' : d.nome, cmd, arte: cmds[0] || '', ci, total: leve.total };
}
