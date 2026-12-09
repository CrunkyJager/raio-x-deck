// T34 parte 2: o gerador do cards-db.js (ferramentas/db/cards_db.py) põe a carta nova da fila semanal na base de nomes
// do site, sem mexer no rank/preço das que já existem, e leva a errata (texto Oracle novo) para a linha da carta.
import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const raiz = path.resolve(__dirname, '../..');
const ler = (arq: string) => JSON.parse(readFileSync(arq, 'utf8').replace(/^window\.CARD_DB=/, '').replace(/;\s*$/, ''));
const FIELDS = ['m', 'v', 't', 'o', 'ci', 'r', 'gc', 'pm', 'usd', 'ban', 'tags', 'p'];

/** carta mínima no formato do bulk oracle-cards do Scryfall */
const scry = (c: Record<string, unknown>) => JSON.stringify({ object: 'card', layout: 'normal', legalities: { commander: 'legal' }, ...c });

describe('gerador do cards-db.js (T34 parte 2)', () => {
  it('carta nova entra no fim com os campos do Scryfall; a antiga só troca o texto da errata', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'cardsdb-'));
    const base = path.join(dir, 'cards-db.js'), bulk = path.join(dir, 'bulk.jsonl');
    writeFileSync(base, 'window.CARD_DB=' + JSON.stringify({
      alias: {}, fields: FIELDS, tags: ['ramp', 'draw'],
      cards: { 'Velha Conhecida': ['{1}', 1, 'Artifact', 'Texto velho.', '', 50, 0, 'C', 1.5, 0, [0], ''] },
    }) + ';\n');
    writeFileSync(bulk, [
      scry({ name: 'Velha Conhecida', mana_cost: '{1}', cmc: 1, type_line: 'Artifact', oracle_text: 'Texto novo.', color_identity: [], edhrec_rank: 7, produced_mana: ['C'], prices: { usd: '9.99' } }),
      scry({ name: 'Carta da Coleção Nova // Outra Face', layout: 'transform', cmc: 3, type_line: 'Legendary Creature — Human // Legendary Creature — Dragon',
        card_faces: [{ name: 'Carta da Coleção Nova', mana_cost: '{1}{G}{U}', oracle_text: 'Frente.', power: '2' }, { name: 'Outra Face', mana_cost: '', oracle_text: 'Verso.', power: '5' }],
        color_identity: ['U', 'G'], game_changer: true, prices: { usd_foil: '3.10' } }),
      scry({ name: 'Banida Nova', mana_cost: '{B}', cmc: 1, type_line: 'Sorcery', oracle_text: 'X.', color_identity: ['B'], legalities: { commander: 'banned' } }),
      scry({ name: 'Fora do Formato', mana_cost: '{R}', cmc: 1, type_line: 'Sorcery', oracle_text: 'Y.', color_identity: ['R'], legalities: { commander: 'not_legal' } }),
    ].join('\n') + '\n');
    const saida = execFileSync('python3', [path.join(raiz, 'ferramentas/db/cards_db.py'), '--base', base, '--bulk', bulk, '--sem-tags'], { encoding: 'utf8' });
    expect(saida.split('\n')[0]).toContain('2 novas | 1 atualizadas');
    const db = ler(base);
    expect(Object.keys(db.cards)).toEqual(['Velha Conhecida', 'Carta da Coleção Nova // Outra Face', 'Banida Nova']);
    // errata entra; rank (50) e preço (1.5) e tags da antiga ficam (mudam toda semana; só com --tudo)
    expect(db.cards['Velha Conhecida']).toEqual(['{1}', 1, 'Artifact', 'Texto novo.', '', 50, 0, 'C', 1.5, 0, [0], '']);
    expect(db.cards['Carta da Coleção Nova // Outra Face']).toEqual(
      ['{1}{G}{U}', 3, 'Legendary Creature — Human // Legendary Creature — Dragon', 'Frente.\n//\nVerso.', 'GU', 0, 1, '', 3.1, 0, [], '2 // 5']);
    expect(db.cards['Banida Nova'][FIELDS.indexOf('ban')]).toBe(1);
    // de novo, sem nada novo: não muda o arquivo
    const antes = readFileSync(base, 'utf8');
    execFileSync('python3', [path.join(raiz, 'ferramentas/db/cards_db.py'), '--base', base, '--bulk', bulk, '--sem-tags', '--confere']);
    expect(readFileSync(base, 'utf8')).toBe(antes);
  });

  it('toda carta nova da fila semanal (planejamento/t34-semanal.md) já está no cards-db.js', () => {
    const fila = readFileSync(path.join(raiz, 'planejamento/t34-semanal.md'), 'utf8');
    const novas = [...(fila.split('## Novas')[1] || '').matchAll(/^\| \d+ \| (.+?) \| [A-Z0-9]* \|/gm)].map((m) => m[1]);
    const nomes = new Set(Object.keys(ler(path.join(raiz, 'cards-db.js')).cards));
    expect(novas.filter((n) => !nomes.has(n))).toEqual([]);
  });
});
