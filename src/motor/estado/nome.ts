// src/motor/estado/nome.ts — o nome de agora de uma permanente (CR 201.2). A chave do banco (o.n) não muda; o nome que as regras
// leem pode: o clone tem o nome copiado (707.2) e a estática 'continuo' com campo nome dá outro ("is named Legitimate
// Businessperson", Witness Protection; o misto em estado/base.ts escreve d.n). Lido pela regra da lenda (turno.ts) e pelo filtro nome.
import { M, type Dado, type Estado, type Obj } from '../nucleo';

/** no campo, o nome dado por efeito (não é o da carta nem de clone/virada)? */
M.nomeTrocado = (e: Estado, o: Obj, nomeAgora: string) =>
  o.zona === 'campo' && !o.clone && !M.viradaBaixo(o) && !!nomeAgora && nomeAgora !== M.dadoBase(e, o).n;
/** o nome que a regra lê: o copiado do clone, o dado por efeito, ou o da carta */
M.nomeDe = (e: Estado, o: Obj, d: Dado = M.dadoDe(e, o)) => o.clone || M.nomeTrocado(e, o, d.n) ? d.n || o.n : o.n;
