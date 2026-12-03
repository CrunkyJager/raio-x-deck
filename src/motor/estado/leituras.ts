// src/motor/estado/leituras.ts — leituras pequenas usadas pelos filtros (estado/filtros.ts) e alvos (pilha/alvos.ts),
// que estão no teto de tamanho (testes/tamanho.test.ts). O M.atacando fica em estado/filtros.ts.
import { M, type AlvoEscolhido, type Atacante, type Estado, type Obj, type Ref } from '../nucleo';

/** o objeto está bloqueando neste combate (509.1h; quem saiu do campo saiu do combate, 506.4) */
M.bloqueando = (e: Estado, o: Obj) => (e.turno.combate?.atk || []).some((r: Atacante) => r.bloq.some((b: Ref) => b.id === o.id && b.ts === o.ts));
/** "attacking or blocking creature" (Eiganjo): filtro atacando 'ouBloqueando' */
M.atacaOuBloqueia = (e: Estado, o: Obj) => M.atacando(e, o) || M.bloqueando(e, o);
/** "spell or ability with a single target" (Redirect Lightning, Bolt Bend; 115.7): um alvo só (objeto ou jogador) */
M.umAlvoSo = (o: Obj) => !!o.pil && (o.pil.alvos || []).flat().filter((a: AlvoEscolhido) => !!a).length === 1;
