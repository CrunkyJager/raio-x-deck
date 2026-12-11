import { writeFileSync } from 'node:fs';
import { prova, cena, M } from './ajuda';
prova('zz', 'rites', () => {
  const e: any = cena({ campo: [[0, 'Rites of Flourishing']], mao: [[0, 'Forest'], [0, 'Island']] });
  const L: string[] = [];
  L.push(JSON.stringify(e.turno) + ' perg ' + (e.perg && e.perg.tipo)); if (!e.perg) M.avancar(e);
  L.push(JSON.stringify(e.turno) + ' ' + JSON.stringify(e.perg.ops.map((o: any) => [o.a, o.id !== undefined ? e.objs[o.id].n : ''])));
  L.push('mao ' + e.jogs[0].zonas.mao.map((i: number) => e.objs[i].n).join(','));
  writeFileSync('/tmp/claude-1000/s/374350243376/scratchpad/zz.txt', L.join('\n'));
});
