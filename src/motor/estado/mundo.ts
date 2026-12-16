// src/motor/estado/mundo.ts — regra do Mundo (CR 704.5k), ação baseada em estado chamada pelo turno.ts ao lado da regra da lenda.
import { M, type Estado } from '../nucleo';

// 704.5k: com dois ou mais permanentes com o supertipo Mundo (de qualquer jogador, ao contrário da lenda), todos vão ao
// cemitério do dono, menos o que tem o supertipo há menos tempo (o carimbo de tempo mais novo, 613.7e); empate: vão todos.
M.regraMundo = (e: Estado) => {
  const mundos = M.lote(() => e.campo.filter(id => (M.dadoDe(e, e.objs[id]).super || []).includes('World')));
  if (mundos.length < 2) return false;
  const novo = Math.max(...mundos.map(id => e.objs[id].ts));
  const empate = mundos.filter(id => e.objs[id].ts === novo).length > 1;
  for (const id of mundos) if (empate || e.objs[id].ts !== novo) M.mover(e, id, 'cemiterio');
  return true;
};
