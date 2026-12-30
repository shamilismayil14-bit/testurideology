"""Where each ideology sits, as a second label next to its family. Writes src/data/spectrum.json."""
import json, pathlib
RL, L, CL, C, CR, R, FR, TP, LIB, AN = 'Radical left', 'Left', 'Centre-left', 'Centre', 'Centre-right', 'Right', 'Far right', 'Third Position', 'Libertarian', 'Anarchist'
S = {}
def put(label, ids): S.update({f'I{i:03d}': label for i in ids})
# liberalism
put(R, [1, 3, 5, 12]); put(C, [2, 4, 10, 13, 16]); put(LIB, [6, 7, 8, 9, 11, 14])
# social democracy and conservatism
put(L, [15]); put(R, [17, 19, 20, 21, 22, 23, 24, 25, 27, 28, 29, 30, 31, 32, 33, 34, 35]); put(C, [26]); put(FR, [18, 36, 37])
# socialism
put(L, [38, 39, 40, 41, 42, 43, 44, 45, 46, 50, 61]); put(TP, [140]); put(RL, [47, 49] + list(range(51, 61)) + list(range(62, 81)))
# anarchism
put(AN, range(81, 97))
# fascism and the far right
# fascism proper is a 'third way' between liberal capitalism and Marxism; the newer street far right stays far right
put(FR, [105, 110, 111, 112]); put(TP, [97, 98, 99, 100, 101, 102, 103, 104, 106, 107, 108, 109])
# religious politics
put(C, [113, 118, 121, 133]); put(R, [114, 115, 116, 120, 122, 123, 124, 126, 128, 129, 130, 132, 135])
put(FR, [127, 131]); put(L, [117, 119, 134, 136, 137, 138, 139]); put(TP, [125])
# between left and centre, and between centre and right (30 Dec 2026)
put(CL, [2, 15, 16]); put(CR, [4, 5, 28, 30, 113, 122])
ROOT = pathlib.Path(__file__).resolve().parents[1]
ids = [i['id'] for i in json.loads((ROOT / 'src/data/ideologies.json').read_text())]
assert not [i for i in ids if i not in S], [i for i in ids if i not in S]
(ROOT / 'src/data/spectrum.json').write_text(json.dumps({i: S[i] for i in ids}, indent=1))
from collections import Counter; print(Counter(S.values()))
