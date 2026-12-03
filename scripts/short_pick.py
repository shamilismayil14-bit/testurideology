"""Pick the most definitive statement for each two-pole axis -> axes.json 'short'.

Definitive = separates the 139 ideologies best along that axis: highest (correlation with the axis score
across ideologies) x (spread of answers). Run after convert.py:  python3 scripts/short_pick.py
"""
import json, pathlib, statistics as st
root = pathlib.Path(__file__).resolve().parents[1]
A = json.load(open(root / 'src/data/axes.json'))
I = json.load(open(root / 'src/data/ideologies.json'))


def corr(x, y):
    mx, my = st.mean(x), st.mean(y)
    sx = sum((a - mx) ** 2 for a in x) ** .5; sy = sum((b - my) ** 2 for b in y) ** .5
    return 0 if not sx or not sy else sum((a - mx) * (b - my) for a, b in zip(x, y)) / (sx * sy)


# hand choices where the computed pick is less clear to a newcomer
OVERRIDE = {'3': '3.5', '4': '4.1'}

for ax in A:
    if ax['kind'] != 'two-pole':
        ax['short'] = []
        continue
    sts = [s for s in ax['statements'] if s.get('dir') and not s.get('reportOnly') and not s['id'].split('.')[1].startswith('R')]
    # axis score per ideology (mean of statement scores; close enough to facet-mean for ranking)
    score = []
    for i in I:
        v = [i['answers'].get(s['id']) * s['dir'] for s in sts if i['answers'].get(s['id']) is not None]
        score.append(st.mean(v) if v else 0)
    best = None
    for s in sts:
        xs = [(i['answers'].get(s['id']) or 0) * s['dir'] for i in I]
        q = corr(xs, score) * (st.pstdev(xs) or 0)
        if best is None or q > best[0]: best = (q, s)
    ax['short'] = [OVERRIDE.get(ax['id'], best[1]['id'])]
    print(ax['id'], ax['short'])
json.dump(A, open(root / 'src/data/axes.json', 'w'), ensure_ascii=False)
