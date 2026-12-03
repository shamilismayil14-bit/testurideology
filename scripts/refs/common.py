"""Shared scoring helpers for reference profiles (countries, parties, figures).

Method (same statements and scale as the ideologies, -2..+2, None = don't know):
1. Start from a weighted blend of ideology rows (the ideology that best describes the
   government / party / person), rounded to whole answers.
2. Override statements from FACTS: laws and practice that can be checked
   (same-sex marriage, death penalty, one-party rule, monarchy, state religion ...).
   Facts always beat the blend.
3. Apply explicit per-entity overrides last (written by hand, with a source note).
"""
import json, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
IDEOS = {i['id']: i for i in json.load(open(ROOT / 'src/data/ideologies.json'))}
AXES = json.load(open(ROOT / 'src/data/axes.json'))
STATEMENTS = [s['id'] for a in AXES for s in a['statements']]
TEXT = {s['id']: s['text'] for a in AXES for s in a['statements']}


def clamp(v):
    return max(-2, min(2, v))


def blend(spec):
    """'I051' or 'I051:.7,I034:.3' -> dict of answers (rounded weighted mean, skipping blanks)."""
    parts = []
    for p in spec.split(','):
        p = p.strip()
        if ':' in p:
            i, w = p.split(':'); parts.append((i, float(w)))
        else:
            parts.append((p, 1.0))
    out = {}
    for s in STATEMENTS:
        num = den = 0.0
        for i, w in parts:
            v = IDEOS[i]['answers'].get(s)
            if v is None: continue
            num += v * w; den += w
        out[s] = None if den == 0 else clamp(round(num / den))
    return out


def T(d, k, default):
    return d.get(k, default)


def parse_facts(s):
    """'reg=dem mon=1 ssm=2 ...' -> dict (ints where possible)."""
    d = {}
    for tok in s.split():
        k, v = tok.split('=')
        try: v = int(v)
        except ValueError: pass
        d[k] = v
    return d


REG = {  # regime type -> answers (government's own practice)
    'dem': {'2a.1': 0, '2a.2': -1, '2a.3': -2, '2a.4': 1, '2a.5': -1, '2a.6': 0, '2b.1': 2, '2b.2': 2, '2b.3': -2, '2b.4': 0,
            '2b.R5': -2, '2b.R7': -2, '2c.1': -1, '2c.2': 2, '2c.3': -2, '2c.4': -2, '2c.5': 2, '2c.6': -2, '2c.R1': 2, '2c.R2': -2,
            '14.1': 2, '14.2': 0, '14.3': 1, '14.4': 1, '14.5': 0, '14.6': 1, '14.7': -1, '14.8': 0, '14.9': 1,
            '26.1': 2, '26.2': -1, '26.3': 2, '26.4': -2, '26.5': 2, '26.6': -2, '24.1': 1, '24.3': 1, '15.1': 2, '15.2': -2, '15.5': -2},
    'flaw': {'2a.1': 0, '2a.2': -1, '2a.3': -1, '2a.4': 1, '2a.5': -1, '2a.6': 0, '2b.1': 2, '2b.2': 2, '2b.3': -1, '2b.4': 0,
             '2b.R5': -2, '2b.R7': -1, '2c.1': -1, '2c.2': 1, '2c.3': -1, '2c.4': -1, '2c.5': 1, '2c.6': -1, '2c.R1': 2, '2c.R2': -2,
             '14.1': 1, '14.2': 1, '14.3': 0, '14.4': 0, '14.5': 1, '14.6': 0, '14.7': 0, '14.8': 1, '14.9': 0,
             '26.1': 1, '26.2': 0, '26.3': 1, '26.4': -1, '26.5': 1, '26.6': -1, '24.1': 1, '24.3': 1, '15.1': 2, '15.2': -2, '15.5': -2},
    'hyb': {'2a.1': 1, '2a.2': -1, '2a.3': -1, '2a.4': 0, '2a.5': 0, '2a.6': 0, '2b.1': 2, '2b.2': 1, '2b.3': 0, '2b.4': -1,
            '2b.R5': -1, '2b.R7': 0, '2c.1': -2, '2c.2': 0, '2c.3': 0, '2c.4': 1, '2c.5': -1, '2c.6': 0, '2c.R1': 1, '2c.R2': 0,
            '14.1': -1, '14.2': 2, '14.3': -1, '14.4': -2, '14.5': 2, '14.6': -1, '14.7': 2, '14.8': 2, '14.9': -1,
            '26.1': -1, '26.2': 0, '26.3': -1, '26.4': 1, '26.5': -1, '26.6': 1, '24.1': 2, '24.3': 0, '15.1': 1, '15.2': -2, '15.5': -1},
    'auth': {'2a.1': -2, '2a.2': 2, '2a.3': 2, '2a.4': -2, '2a.5': 1, '2a.6': -2, '2b.1': 2, '2b.2': 1, '2b.3': 0, '2b.4': -1,
             '2b.R5': 0, '2b.R7': 0, '2c.1': -2, '2c.2': -1, '2c.3': 1, '2c.4': 2, '2c.5': -2, '2c.6': 1, '2c.R1': -1, '2c.R2': 1,
             '14.1': -2, '14.2': 2, '14.3': -2, '14.4': -2, '14.5': 2, '14.6': -2, '14.7': 2, '14.8': 2, '14.9': -2,
             '26.1': -2, '26.2': 0, '26.3': -2, '26.4': 1, '26.5': -1, '26.6': 1, '24.1': 2, '24.3': -1, '15.1': 0, '15.2': -2, '15.5': -1},
    'one': {'2a.1': 1, '2a.2': 0, '2a.3': -1, '2a.4': 1, '2a.5': 1, '2a.6': 2, '2b.1': 2, '2b.2': 2, '2b.3': -1, '2b.4': -1,
            '2b.R5': -1, '2b.R7': -1, '2c.1': 1, '2c.2': 1, '2c.3': -2, '2c.4': 0, '2c.5': -1, '2c.6': 0, '2c.R1': -2, '2c.R2': 2,
            '14.1': -1, '14.2': 2, '14.3': -2, '14.4': -2, '14.5': 2, '14.6': -1, '14.7': 2, '14.8': 2, '14.9': -1,
            '26.1': -1, '26.2': 1, '26.3': -2, '26.4': 2, '26.5': 0, '26.6': 2, '24.1': 1, '24.3': 0, '15.1': 0, '15.2': -2, '15.5': -1},
    'mon': {'2a.1': -2, '2a.2': 2, '2a.3': 2, '2a.4': -2, '2a.5': 1, '2a.6': -2, '2b.1': -2, '2b.2': -2, '2b.3': 2, '2b.4': -2,
            '2b.R5': -1, '2b.R7': 0, '2c.1': -2, '2c.2': -1, '2c.3': 2, '2c.4': 2, '2c.5': -2, '2c.6': 2, '2c.R1': -2, '2c.R2': -2,
            '14.1': -2, '14.2': 2, '14.3': -2, '14.4': -2, '14.5': 2, '14.6': -2, '14.7': 2, '14.8': 2, '14.9': -2,
            '26.1': -2, '26.2': -1, '26.3': -2, '26.4': 1, '26.5': -2, '26.6': 1, '24.1': 2, '24.3': 0, '15.1': -1, '15.2': -2, '15.5': 0},
    'mil': {'2a.1': -2, '2a.2': 2, '2a.3': 1, '2a.4': -2, '2a.5': 2, '2a.6': -2, '2b.1': -1, '2b.2': -2, '2b.3': 1, '2b.4': -2,
            '2b.R5': 2, '2b.R7': 1, '2c.1': -2, '2c.2': -1, '2c.3': 1, '2c.4': 2, '2c.5': -2, '2c.6': 2, '2c.R1': -1, '2c.R2': -1,
            '14.1': -2, '14.2': 2, '14.3': -2, '14.4': -2, '14.5': 2, '14.6': -2, '14.7': 2, '14.8': 2, '14.9': -2,
            '26.1': -2, '26.2': 0, '26.3': -2, '26.4': 1, '26.5': -2, '26.6': 1, '24.1': 2, '24.3': -1, '15.1': -1, '15.2': -1, '15.5': 0},
    'theo': {'2a.1': -1, '2a.2': 2, '2a.3': 0, '2a.4': -1, '2a.5': 2, '2a.6': -1, '2b.1': 1, '2b.2': -1, '2b.3': 1, '2b.4': -2,
             '2b.R5': -1, '2b.R6': 2, '2c.1': -2, '2c.2': 0, '2c.3': 0, '2c.4': 2, '2c.5': -2, '2c.6': 1, '2c.R1': 0, '2c.R2': -1,
             '14.1': -2, '14.2': 2, '14.3': -2, '14.4': -2, '14.5': 2, '14.6': -2, '14.7': 2, '14.8': 2, '14.9': -2,
             '26.1': -1, '26.2': -1, '26.3': -1, '26.4': 0, '26.5': -1, '26.6': 0, '24.1': 2, '24.3': -1, '15.1': -1, '15.2': -1, '15.5': 0},
    'emir': {'2a.1': -2, '2a.2': 2, '2a.3': 2, '2a.4': -2, '2a.5': 2, '2a.6': -2, '2b.1': -2, '2b.2': -2, '2b.3': 2, '2b.4': -2,
             '2b.R5': 1, '2b.R6': 2, '2c.1': -2, '2c.2': -2, '2c.3': 2, '2c.4': 2, '2c.5': -2, '2c.6': 2, '2c.R1': -2, '2c.R2': -2,
             '14.1': -2, '14.2': 2, '14.3': -2, '14.4': -2, '14.5': 2, '14.6': -2, '14.7': 2, '14.8': 2, '14.9': -2,
             '26.1': -2, '26.2': -2, '26.3': -2, '26.4': 2, '26.5': -2, '26.6': 1, '24.1': 2, '24.3': -1, '15.1': -2, '15.2': -1, '15.5': 0},
}


def facts_to_answers(f):
    """Turn a facts dict into statement answers. Only keys present in f produce answers
    (parties use a subset; countries use most)."""
    a = {}
    g = f.get
    if 'reg' in f: a.update(REG[f['reg']])
    if 'fed' in f:
        v = f['fed']
        a.update({'1.1': [-2, -1, 1][v], '1.2': [-1, 1, 2][v], '1.3': [2, 1, -1][v], '1.4': [2, 1, 0][v], '1.5': [-1, 0, 1][v],
                  '1.6': [1, 0, -1][v], '1.7': [1, 1, -1][v], '1.8': g('sec', -2), '1.9': [-1, 2, 1][v]})
        if f.get('reg') in ('auth', 'mon', 'mil', 'emir', 'one', 'hyb'):
            a['1.6'] = min(2, a['1.6'] + 1)
    if 'mon' in f:
        v = f['mon']
        a.update({'22.1': [-2, 2, 2, 2][v], '22.2': [-1, 2, 2, 2][v], '22.3': [2, -1, -2, -2][v], '22.4': [2, -1, -2, -2][v],
                  '2b.R1': [-2, 0, 1, 2][v]})
    if 'ssm' in f:
        v = f['ssm']
        a['4.1'] = {2: 2, 1: 0, 0: -1, -1: -2, -2: -2}[v]
        a['4.2'] = {2: 2, 1: 0, 0: -2, -1: -2, -2: -2}[v]
        a['4.3'] = {2: -1, 1: 0, 0: 1, -1: 2, -2: 2}[v]
    if 'trans' in f: a['4.3'] = {2: -2, 1: -1, 0: 2}[f['trans']]
    if 'ab' in f: a['4.5'] = {2: 2, 1: 1, 0: -1, -1: -2}[f['ab']]
    if 'div' in f: a['4.7'] = {0: 2, 1: 0, 2: -2}[f['div']]
    if 'dp' in f:
        v = f['dp']
        a.update({'25.2': [-2, 0, 2][v], '25.3': [-1, 1, 2][v], '25.1': [1, 2, 2][v], '25.4': [2, 0, -1][v], '25.5': [2, 1, 0][v], '25.6': -2})
    if g('rehab'): a.update({'25.4': 2, '25.5': 2, '25.1': 0, '25.3': -2})
    if 'cons' in f: a['13.6'] = [-1, 2][f['cons']]
    if 'mil' in f:
        v = f['mil']
        a.update({'13.1': [0, 1, 2][v], '13.2': [1, -1, -2][v], '13.3': [-1, 0, 2][v], '13.4': -1, '13.5': [1, 0, -1][v], '13.7': [0, 1, 2][v], '13.8': -2})
    if g('noarmy'): a.update({'13.1': -2, '13.6': -2, '13.8': 2, '13.2': 2, '13.3': -2, '13.5': 2, '13.7': -1})
    if 'rel' in f:
        v = f['rel']
        a.update({'6.1': [2, 2, 2, 1, -1, -2, -2][v], '6.2': [-2, -2, -2, -2, 0, 2, 2][v], '6.3': [-2, -2, -1, -1, 0, 1, 2][v],
                  '6.4': [-2, -2, -2, 2, 2, 2, 2][v], '6.5': [2, 2, 0, -1, -2, -2, -2][v], '6.6': [2, 1, 0, -1, -1, -2, -2][v],
                  '11.4': [-2, -2, -1, -1, 0, 1, 2][v], '11.5': [-2, -2, -1, -1, 0, 1, 2][v], '2b.R6': [-2, -2, -2, -2, -1, 1, 2][v]})
    if 'blas' in f: a['5.5'] = [-2, 1, 2][f['blas']]
    cen = f.get('cen', {'dem': 0, 'flaw': 1, 'hyb': 1}.get(f.get('reg'), 2) if 'reg' in f else None)
    if cen is not None:
        a.update({'5.4': [-2, 0, 2][cen], '5.6': [2, 0, -2][cen], '5.7': [-1, 0, 2][cen], '5.8': [-1, 1, 2][cen], '5.9': [1, 0, -2][cen]})
        if 'reg' in f: a['2c.5'] = min(a.get('2c.5', 2), [2, 0, -2][cen])
    if g('speech') is not None: a['14.3'] = f['speech']
    if 'dress' in f: a['5.10'] = [-1, 0, 2][f['dress']]
    if 'drugs' in f: a['5.1'] = {-1: -2, 0: -1, 1: 0, 2: 1}[f['drugs']]
    if 'sexw' in f: a['5.2'] = {-1: -2, 0: -1, 1: 0, 2: 2}[f['sexw']]
    if 'alc' in f: a['5.3'] = [-2, 0, 2][f['alc']]
    if 'ad' in f: a['5.11'] = [-1, 2][f['ad']]
    if 'jus' in f: a['16.2'] = [-1, 2][f['jus']]
    if 'eth' in f:
        v = f['eth']
        a.update({'16.3': [-1, 0, 2][v], '16.5': [-2, 0, 2][v], '16.6': [-1, 0, 1][v], '16.7': [0, 1, 2][v], '16.1': [2, 0, -1][v]})
    if 'minr' in f: a['16.4'] = [-1, 1, 2][f['minr']]
    if 'mig' in f:
        m = f['mig']
        a.update({'23.1': clamp(m - 1), '23.2': clamp(-m), '23.3': clamp(m), '23.4': clamp(-m), '23.5': clamp(m), '23.6': clamp(-m)})
    if 'trade' in f:
        t = f['trade']
        a.update({'10.1': clamp(-t), '10.2': clamp(-t + (1 if t < 2 else 0)), '10.3': clamp(t), '10.4': clamp(t), '10.5': clamp(-t), '10.6': clamp(t)})
    if 'eco' in f:
        e = f['eco']
        a.update({'7.1': [-1, 0, 1][e], '7.2': [-2, -1, 1][e], '7.3': [2, 0, -1][e], '7.4': [-2, 0, 2][e], '7.6': [0, 1, 1][e], '7.7': [-1, 0, 1][e]})
    if 'fos' in f: a['7.5'] = [-1, 2][f['fos']]
    if 'dev' in f:
        d = f['dev']
        a.update({'7.9': [-1, 2][d], '9.4': [-1, 2][d], '9.9': [-1, 1][d]})
        if d: a['9.6'] = a.get('9.6', 0)
    if 'align' in f:
        al = f['align']
        a.update({'9.1': clamp(-al), '9.2': clamp(-al), '9.3': clamp(al), '9.5': [-2, -1, -1, 0, 1][al + 2], '9.6': [-2, -1, 0, 1, 2][al + 2],
                  '9.7': clamp(-al), '9.8': clamp(al), '9.10': [-2, -2, -1, -1, 0][al + 2]})
        a['8.5'] = [2, 2, 1, 1, 0][al + 2]
    if 'sov' in f:  # pooled sovereignty: 2 = EU-style, 0 = ordinary, -2 = absolute sovereignty
        s = f['sov']
        a.update({'8.3': s, '8.4': -s, '8.1': [-2, -2, -2, -1, 0][s + 2], '8.2': [-2, -2, -2, -1, 0][s + 2],
                  '8.6': [-2, -1, -1, 0, 1][s + 2], '8.7': [2, 2, 1, 1, 0][s + 2]})
    if 'wel' in f:
        w = f['wel']
        a.update({'3.10': [1, 0, -2][w], '3.12': [-1, 1, 2][w], '3.11': [-1, 0, 1][w]})
    if 'mkt' in f:
        m = f['mkt']
        a.update({'3.1': m, '3.2': -m, '3.4': m, '3.5': -m, '3.7': m, '3.8': 1 if m > 0 else -1, '3.9': clamp(-m),
                  '3.6': [2, 1, -1, -2, -2][m + 2]})
    if g('codet'): a['21.5'] = 2
    if g('tripart'): a['18.5'] = 2
    if g('recall') is not None: a['2c.1'] = f['recall']
    if g('direct'): a.update({'2a.1': 1, '24.5': -2, '24.6': 1})
    return a


ANACHRONISTIC = {  # statement -> first year the issue existed as a political question
    '4.1': 1970, '4.2': 1970, '4.3': 1990, '5.11': 1970, '7.4': 1980, '7.5': 1950, '7.10': 1970, '9.6': 1950, '9.8': 1950,
    '10.6': 1950, '11.2': 1960, '12.1': 1990, '12.2': 1975, '12.3': 1980, '19.R1': 1965, '23.5': 1960,
}


def build(base, facts='', overrides=None, active_until=None):
    """base blend + facts + overrides; blank statements that didn't exist before active_until (a year)."""
    ans = blend(base)
    ans.update(facts_to_answers(parse_facts(facts)) if facts else {})
    for k, v in (overrides or {}).items():
        assert k in TEXT, k
        ans[k] = v
    if active_until:
        for k, y in ANACHRONISTIC.items():
            if active_until < y: ans[k] = None
    return ans
