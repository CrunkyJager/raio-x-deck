// 09/12: gera dados/nomes-pt.json ({"nome impresso em português": "nome em inglês"}) a partir do Scryfall (lang:pt).
// O site baixa esse arquivo só quando a lista colada tem carta que ele não reconheceu (analise.ts, run).
// Rodar de vez em quando (coleção nova em português): node ferramentas/nomes-pt.mjs
import { writeFileSync } from 'node:fs';
const espera = ms => new Promise(r => setTimeout(r, ms));
let url = 'https://api.scryfall.com/cards/search?q=lang%3Apt&unique=prints&include_multilingual=true', pag = 0;
const mapa = {};
while (url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'raiox-ferramenta/1.0', Accept: 'application/json' } });
  if (r.status === 429) { await espera(2000); continue; }
  if (!r.ok) throw new Error(`Scryfall ${r.status} na página ${pag + 1}`);
  const j = await r.json(); pag++;
  for (const c of j.data) {
    const faces = c.card_faces && c.card_faces.length > 1 ? c.card_faces : [c];
    const en = c.name;
    // carta de duas faces: o nome em português de cada face aponta para o nome inteiro em inglês
    for (const f of faces) { const pt = (f.printed_name || '').trim(); if (pt && pt.toLowerCase() !== f.name.toLowerCase() && !(pt in mapa)) mapa[pt] = en; }
    const ptInteiro = (c.printed_name || '').trim();
    if (ptInteiro && ptInteiro.toLowerCase() !== en.toLowerCase() && !(ptInteiro in mapa)) mapa[ptInteiro] = en;
  }
  url = j.has_more ? j.next_page : null;
  if (pag % 20 === 0) console.error(`página ${pag}, ${Object.keys(mapa).length} nomes`);
  await espera(110);
}
const ord = Object.fromEntries(Object.entries(mapa).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync('dados/nomes-pt.json', JSON.stringify(ord));
console.log(`dados/nomes-pt.json: ${Object.keys(ord).length} nomes em ${pag} páginas`);
