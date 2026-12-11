#!/usr/bin/env python3
"""T70 — testes da fila sem Scryfall nem Claude (oráculo falso, pasta de pedidos temporária).
uso: python3 ferramentas/fila-auto/testa_trabalha.py"""
import datetime, os, sys, tempfile, time, types, unittest, warnings
warnings.simplefilter("ignore", ResourceWarning)   # open().read() curto, como no trabalha.py

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
import trabalha

CARTAS = [   # edhrec_rank fora de ordem de propósito
    {'name': 'Sol Ring', 'edhrec_rank': 1, 'legalities': {'commander': 'legal'}, 'type_line': 'Artifact'},
    {'name': 'Island', 'edhrec_rank': 2, 'legalities': {'commander': 'legal'}, 'type_line': 'Basic Land — Island'},
    {'name': 'Mana Crypt', 'edhrec_rank': 3, 'legalities': {'commander': 'banned'}, 'type_line': 'Artifact'},
    {'name': 'Tundra', 'edhrec_rank': 5, 'legalities': {'commander': 'legal'}, 'type_line': 'Land — Plains Island'},
    {'name': 'Volcanic Island', 'edhrec_rank': 4, 'legalities': {'commander': 'legal'}, 'type_line': 'Land — Island Mountain'},
    {'name': 'Fire // Ice', 'edhrec_rank': 6, 'legalities': {'commander': 'legal'}, 'type_line': 'Instant // Instant'},
    {'name': 'Sem Rank', 'legalities': {'commander': 'legal'}, 'type_line': 'Artifact'},
]

QUARTA_10H = datetime.datetime(2026, 12, 9, 10)    # horário do SAC
SABADO_10H = datetime.datetime(2026, 12, 12, 10)   # fim de semana: fundo liberado o dia todo
QUARTA_20H = datetime.datetime(2026, 12, 9, 20)    # depois das 19h: fundo liberado


def falso(feitas):
    idx = {c['name'].lower(): c for c in CARTAS}
    return types.SimpleNamespace(carrega=lambda: idx, nossas=lambda: {n: '' for n in feitas},
                                 acha=lambda n: idx.get(n.strip().lower()))


class Fila(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.ped_antes = trabalha.PED
        trabalha.PED = self.tmp.name
        sys.modules['oraculo'] = falso({'Sol Ring', 'Fire'})

    def tearDown(self):
        trabalha.PED = self.ped_antes
        sys.modules.pop('oraculo', None)
        self.tmp.cleanup()

    def test_fila_vazia_pega_por_popularidade(self):
        arq, texto = trabalha.proximo('.', 2, agora=SABADO_10H)
        self.assertEqual(arq, trabalha.FUNDO)
        # Sol Ring já está no banco, Island é básico, Mana Crypt é banida; depois vem pelo rank: Volcanic (4), Tundra (5)
        self.assertEqual(texto.split(), ['Volcanic', 'Island', 'Tundra'])
        self.assertTrue(os.path.exists(os.path.join(self.tmp.name, trabalha.FUNDO)), 'gravou o fundo')
        self.assertEqual(trabalha.populares('.', 10), ['Volcanic Island', 'Tundra'], 'Fire // Ice já feita pela frente')

    def test_seco_nao_grava_o_fundo(self):
        arq, _ = trabalha.proximo('.', 2, seco=True, agora=SABADO_10H)
        self.assertEqual(arq, trabalha.FUNDO)
        self.assertFalse(os.path.exists(os.path.join(self.tmp.name, trabalha.FUNDO)))

    def test_colada_passa_na_frente(self):
        fundo = os.path.join(self.tmp.name, trabalha.FUNDO)
        open(fundo, 'w').write('Tundra\n')
        os.utime(fundo, (time.time() - 3600,) * 2)          # o fundo é mais antigo e mesmo assim fica para depois
        open(os.path.join(self.tmp.name, 'ab12cd34.txt'), 'w').write('1 Sol Ring\n1 Tundra\n')
        arq, texto = trabalha.proximo('.', 2, agora=SABADO_10H)
        self.assertEqual(arq, 'ab12cd34.txt')
        self.assertIn('Sol Ring', texto)

    def test_fundo_que_ficou_pela_metade_continua(self):
        open(os.path.join(self.tmp.name, trabalha.FUNDO), 'w').write('Tundra\n')
        self.assertEqual(trabalha.proximo('.', 2, agora=SABADO_10H), (trabalha.FUNDO, 'Tundra\n'))

    def test_fundo_so_fora_do_horario_do_sac(self):
        self.assertEqual(trabalha.proximo('.', 2, agora=QUARTA_10H), (None, ''), 'quarta 10h sem colada: nada')
        self.assertFalse(os.path.exists(os.path.join(self.tmp.name, trabalha.FUNDO)), 'nem grava o fundo')
        open(os.path.join(self.tmp.name, 'ab12cd34.txt'), 'w').write('1 Tundra\n')
        self.assertEqual(trabalha.proximo('.', 2, agora=QUARTA_10H)[0], 'ab12cd34.txt', 'colada passa a qualquer hora')
        os.remove(os.path.join(self.tmp.name, 'ab12cd34.txt'))
        self.assertEqual(trabalha.proximo('.', 2, seco=True, agora=SABADO_10H)[0], trabalha.FUNDO, 'sábado 10h: fundo')
        self.assertEqual(trabalha.proximo('.', 2, seco=True, agora=QUARTA_20H)[0], trabalha.FUNDO, 'quarta 20h: fundo')
        self.assertTrue(trabalha.horario_sac(datetime.datetime(2026, 12, 11, 18, 59)))
        self.assertFalse(trabalha.horario_sac(datetime.datetime(2026, 12, 11, 19, 0)))
        self.assertFalse(trabalha.horario_sac(datetime.datetime(2026, 12, 11, 6, 59)))


if __name__ == '__main__':
    unittest.main(verbosity=2)
