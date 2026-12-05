"""Foreign policy test answers for ideologies (and later figures, parties, countries). Writes src/data/foreignRefs.json.

A row is 37 characters, in the test's order: doctrine statements d1..d20, then conflicts c1..c17.
  statements: 0..4 = strongly disagree..strongly agree
  conflicts:  4 = first side (as listed in the test), 0 = second side, 2 = torn, n = neither side, _ = no answer
Rows are written as 'dddddddddddddddddddd|ccccccccccccccccc'.
Conflicts: c1 Korea (South/UN | North/China), c2 Vietnam (South/US | North), c3 Suez (UK-France-Israel | Egypt),
c4 Hungary 1956 (revolutionaries | Soviet), c5 Bay of Pigs (exiles | Castro), c6 Afghanistan 1979 (USSR | mujahideen),
c7 Falklands (UK | Argentina), c8 Gulf War (coalition | Iraq), c9 Kosovo 1999 (NATO | Yugoslavia), c10 Iraq 2003
(coalition | opponents), c11 Libya 2011 (NATO and rebels | Gaddafi), c12 Syria (Assad | opposition), c13 Ukraine
(Ukraine | Russia), c14 Gaza (Israel | Palestinians), c15 Iran 2026 (US and Israel | Iran), c16 Maduro seizure
(US | Venezuela), c17 Sudan (army | RSF).
"""
import json, pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parents[2]

T = {  # family templates
    'ml': '02030104402141443314|000004110013n000n',
    'trot': '03012304334042333424|10040nn1n0n1n000n',
    'leftc': '02013404234042323324|nnn4nnnnnnnnnnnnn',
    'anar': '01003311234042333324|nn04nnnnnnn1n0nnn',
    'socdem': '33133212030113313311|3n14n13331314211n',
    'demsoc': '14031302133333344321|n0040nn110113000n',
    'lib': '43334213031214413121|4314204442404322n',
    'libert': '11042402220123122224|nnn3nnn2101n2211n',
    'cons': '41332114041301313111|4434304433304433n',
    'natcon': '22140213131401323222|4423nn4n11122333n',
    'fasc': '20042004214010132011|nn343n3nnnn3nnnnn',
    'monar': '31242115031301303111|44343043n2313323n',
    'relr': '22232114121313314212|4n2431n3n1n23212n',
    'islam': '11232114311314333331|n00nn0n13020n00nn',
    'pacif': '13010440232042324434|nnnnnnnnn0nnnnnnn',
}
P = {  # ideology id -> template, then patches {'d9': 4, 'c13': 'n', ...} (values in 0..4 or 'n'/'_')
    'I001': ('lib', {'d18': 1}), 'I002': ('lib', {}), 'I003': ('lib', {'d18': 1, 'd15': 1}), 'I004': ('lib', {}),
    'I005': ('lib', {'d8': 3}), 'I006': ('libert', {}), 'I007': ('libert', {'d3': 3, 'd8': 4, 'c14': 4, 'c15': 4, 'd6': 1}),
    'I008': ('libert', {'d7': 1, 'd8': 1, 'd20': 4}), 'I009': ('libert', {'d6': 4, 'd20': 4, 'c13': 'n'}),
    'I010': ('lib', {'d18': 3}), 'I011': ('demsoc', {'d1': 1}), 'I012': ('lib', {}), 'I013': ('lib', {}),
    'I014': ('libert', {}), 'I015': ('socdem', {}), 'I016': ('socdem', {'d3': 2, 'c10': 3, 'c11': 4}),
    'I017': ('cons', {'d3': 1, 'd4': 3}), 'I018': ('monar', {}), 'I019': ('monar', {}), 'I020': ('monar', {}),
    'I021': ('monar', {}), 'I022': ('monar', {}), 'I023': ('monar', {'d1': 1, 'd14': 0}), 'I024': ('monar', {}),
    'I025': ('monar', {}), 'I026': ('cons', {'d8': 2}), 'I027': ('monar', {}), 'I028': ('cons', {'d18': 3}),
    'I029': ('natcon', {'d14': 0, 'd5': 0}), 'I030': ('natcon', {'d1': 1, 'd19': 4, 'c2': 1, 'c10': 0, 'd2': 3}),
    'I031': ('cons', {'d3': 3, 'c10': 4}), 'I032': ('cons', {'d3': 4, 'd5': 4, 'c10': 4, 'c11': 4, 'c15': 4, 'd14': 1}),
    'I033': ('natcon', {'d6': 4, 'd20': 4, 'd1': 1, 'c10': 0, 'c9': 0, 'c13': 'n', 'c15': 0}),
    'I034': ('natcon', {}), 'I035': ('natcon', {'d18': 3}), 'I036': ('fasc', {'d8': 2, 'd9': 3}),
    'I037': ('libert', {'d4': 4, 'd11': 4, 'd5': 0}),
    # socialism
    'I038': ('pacif', {}), 'I039': ('demsoc', {}), 'I040': ('socdem', {}), 'I041': ('demsoc', {}), 'I042': ('demsoc', {}),
    'I043': ('demsoc', {}), 'I044': ('demsoc', {}), 'I045': ('demsoc', {'d19': 4, 'd9': 3, 'c3': 0, 'c7': 1, 'd20': 4}),
    'I046': ('demsoc', {}), 'I047': ('demsoc', {'d12': 4}),
    'I048': ('trot', {}), 'I049': ('demsoc', {}), 'I050': ('demsoc', {}),
    'I051': ('ml', {}), 'I052': ('ml', {}), 'I053': ('ml', {'d10': 3, 'd12': 4, 'c6': 'n', 'c12': 'n', 'd19': 4}),
    'I054': ('ml', {'d12': 3, 'c6': 1, 'd19': 3}), 'I055': ('ml', {'d12': 4, 'd10': 2, 'c6': 'n', 'c12': 'n', 'c13': 'n', 'c4': 0}),
    'I056': ('ml', {'d12': 4, 'd10': 2, 'c6': 'n', 'c12': 'n', 'c13': 'n'}),
    'I057': ('ml', {'d12': 3, 'c6': 'n', 'c12': 'n', 'c13': 'n', 'd9': 4, 'd18': 4}),
    'I058': ('ml', {'d19': 4, 'd12': 4, 'c4': 'n', 'c6': 'n', 'c12': 'n', 'd10': 2, 'd1': 0}),
    'I059': ('ml', {'d17': 1, 'c13': 0, 'c12': 4, 'd19': 1, 'd2': 2}),
    'I060': ('ml', {'d13': 4, 'd6': 1, 'c12': 'n', 'd18': 4}),
    'I061': ('demsoc', {'d1': 2, 'c4': 3, 'c6': 1, 'c13': 3}),
    'I062': ('trot', {}), 'I063': ('trot', {'c13': 'n', 'c12': 'n', 'c4': 3}), 'I064': ('trot', {'c13': 3}),
    'I065': ('trot', {'d10': 3, 'c13': 4, 'c12': 1, 'd5': 3, 'd18': 3, 'd14': 3, 'd9': 2, 'c2': 'n', 'c10': 'n', 'c15': 'n', 'c16': 'n', 'd4': 0, 'd5': 4, 'd14': 4, 'd18': 4, 'd11': 0, 'd12': 4, 'd6': 2, 'd16': 4, 'c4': 4, 'c13': 4}), 'I066': ('trot', {'d10': 3, 'c13': 'n', 'd5': 3, 'd18': 3, 'd9': 2, 'd19': 2, 'c1': 'n', 'c2': 'n', 'c5': 'n', 'd4': 0, 'd5': 4, 'd14': 4, 'd18': 4, 'd11': 0, 'd12': 4, 'd6': 2, 'd16': 4, 'c4': 4}), 'I067': ('trot', {'c13': 'n', 'c12': 'n'}),
    'I068': ('trot', {'c7': 0, 'c13': 'n'}), 'I069': ('trot', {'d17': 0, 'd8': 3, 'c6': 3}),
    'I070': ('leftc', {'d12': 4}), 'I071': ('leftc', {}), 'I072': ('leftc', {'d13': 1}), 'I073': ('leftc', {}),
    'I074': ('trot', {}), 'I075': ('demsoc', {'d9': 3}), 'I076': ('demsoc', {}), 'I077': ('ml', {'c6': 'n', 'c12': 'n'}),
    'I078': ('trot', {}), 'I079': ('leftc', {}), 'I080': ('demsoc', {}),
    # anarchism
    **{f'I0{n}': ('anar', {}) for n in range(81, 97)},
    'I088': ('libert', {'d20': 4, 'd6': 4}), 'I089': ('libert', {'d4': 4, 'd18': 0}), 'I091': ('pacif', {'d7': 4}),
    'I093': ('anar', {'d17': 4}), 'I094': ('anar', {'d17': 4}), 'I092': ('anar', {'c13': 3}),
    # fascism and far right
    **{f'I{n:03d}': ('fasc', {}) for n in range(97, 113)},
    'I098': ('fasc', {'d9': 2, 'd14': 0, 'c14': 'n'}), 'I105': ('fasc', {'d19': 1}),
    'I108': ('fasc', {'d9': 4, 'd10': 0, 'c13': 0, 'c9': 0, 'c12': 4, 'd20': 4}),
    'I107': ('fasc', {'d12': 4, 'd9': 3, 'c14': 0}),
    'I110': ('natcon', {'d1': 1, 'c13': 'n', 'd20': 3}), 'I111': ('natcon', {'c14': 4}), 'I112': ('fasc', {'c13': 'n'}),
    # religious politics
    'I113': ('cons', {'d18': 3, 'd14': 3}), 'I114': ('relr', {}), 'I115': ('cons', {'c14': 4, 'd14': 0}),
    'I116': ('cons', {'c14': 4, 'd14': 0, 'd18': 1}), 'I117': ('demsoc', {'d9': 3, 'c5': 0, 'c16': 0}),
    'I118': ('relr', {'d18': 3}), 'I119': ('socdem', {'d18': 4}), 'I120': ('relr', {'d9': 3, 'c13': 0, 'c9': 0}),
    'I121': ('islam', {'d2': 3, 'd14': 3}), 'I122': ('islam', {'d1': 2, 'c13': 3}), 'I123': ('islam', {}),
    'I124': ('islam', {'d9': 4, 'd8': 4, 'c12': 4, 'c13': 'n', 'd17': 1}), 'I125': ('islam', {'d18': 4}),
    'I126': ('islam', {'d2': 1, 'd14': 0}), 'I127': ('islam', {'d7': 0, 'd8': 3, 'd2': 0, 'd14': 0, 'c6': 0}),
    'I128': ('islam', {'d2': 0, 'd14': 0, 'd12': 4}),
    'I129': ('cons', {'c14': 4, 'c15': 4, 'd13': 0, 'd14': 0}), 'I130': ('relr', {'c14': 3, 'd8': 2}),
    'I131': ('fasc', {'c14': 4, 'c15': 4, 'd13': 0}),
    'I132': ('natcon', {'d19': 4, 'c13': 'n'}), 'I133': ('pacif', {'d7': 4, 'd19': 4}), 'I134': ('demsoc', {'d19': 4}),
    'I135': ('natcon', {}), 'I136': ('pacif', {}), 'I137': ('demsoc', {}), 'I138': ('socdem', {'c14': 3}),
    'I139': ('pacif', {'d7': 4}),
    'I140': ('natcon', {'d1': 0, 'd9': 3, 'd10': 1, 'd15': 4, 'd19': 4, 'd20': 4, 'c9': 0, 'c13': 'n', 'c12': 'n', 'c14': 1, 'c15': 1, 'c16': 0}),
}

def row(template, patch):
    d, c = T[template].split('|')
    d, c = list(d), list(c)
    assert len(d) == 20 and len(c) == 17, (template, len(d), len(c))
    for k, v in patch.items():
        (d if k[0] == 'd' else c)[int(k[1:]) - 1] = str(v)
    return ''.join(d + c)

if __name__ == '__main__':
    for t, s in T.items():
        d, c = s.split('|'); assert len(d) == 20 and len(c) == 17, (t, len(d), len(c))
    ideos = json.loads((ROOT / 'src/data/ideologies.json').read_text())
    out = {}
    for i in ideos:
        t, patch = P[i['id']]
        out[f"i:{i['slug']}"] = row(t, patch)
    (ROOT / 'src/data/foreignRefs.json').write_text(json.dumps(out, indent=1))
    print(len(out), 'ideologies with foreign policy answers')
