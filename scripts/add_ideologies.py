"""Ideologies added after the workbook. Idempotent: run after convert.py and ideology_split.py, then build_refs.py."""
import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[1]
D = ROOT / 'src/data'
load = lambda n: json.loads((D / n).read_text())
def save(n, x): (D / n).write_text(json.dumps(x, ensure_ascii=False, indent=None if n == 'flags.json' else 1))

ideos = load('ideologies.json'); by = {i['id']: i for i in ideos}

def blend(parts):
    out = {}
    for sid in by['I042']['answers']:
        vals = [(w, by[i]['answers'].get(sid)) for i, w in parts]
        vals = [(w, v) for w, v in vals if v is not None]
        if vals: out[sid] = max(-2, min(2, round(sum(w * v for w, v in vals) / sum(w for w, _ in vals))))
    return out

# ---- Patriotic socialism: socialist economics with national sovereignty, controlled migration and traditional values
ans = blend([('I042', .45), ('I051', .2), ('I034', .35)])
ans.update({
    '3.1': -1, '3.2': 1, '3.5': 2, '3.10': -2, '3.11': 2, '3.12': 2, '3.4': 0, '18.2': 1, '18.7': 1, '21.1': -1,
    '23.1': -2, '23.2': 2, '23.3': -1, '23.4': 1, '23.5': -1, '23.6': 1,
    '8.1': -2, '8.2': -1, '8.3': -2, '8.4': 2, '8.5': 2, '8.6': -1, '8.7': 2,
    '9.1': 1, '9.3': -1, '9.7': 2, '9.8': -2, '10.3': -2, '10.1': 2,
    '4.6': 1, '4.9': 1, '4.1': 0, '4.2': -1, '4.3': 1, '5.1': -1, '16.1': 1, '16.4': 0,
    '11.4': 0, '6.4': 0, '13.7': 2, '13.1': 1, '15.1': 2, '15.2': -1, '2c.R1': 1, '2c.R2': -1, '2a.3': 1,
    '14.3': 0, '7.2': -1, '7.5': 1,
})
I140 = {'id': 'I140', 'slug': 'patriotic-socialism', 'name': 'Patriotic socialism', 'family': 'Socialism', 'branch': 'Socialism',
        'colourFamily': 'Socialism', 'religiousTint': False, 'colour': '#9B1B30',
        'panel': 'Sahra Wagenknecht Alliance (Germany); A Just Russia (Russia); Socialist Party of Serbia; Smer (Slovakia)',
        'texts': 'Sahra Wagenknecht, Die Selbstgerechten (2021); party programmes of BSW and A Just Russia',
        'answers': ans, 'workbook': {'regime': 'Representative democracy', 'time': 'change', 'justice': 'rehabilitation'}}
ideos = [i for i in ideos if i['id'] != 'I140'] + [I140]
save('ideologies.json', ideos)

desc = load('describe.json')
desc['I140'] = ("Socialist economics for one's own nation: public ownership of key industries, a strong welfare state and protection "
                "for workers, combined with national sovereignty, controlled migration, traditional values and distance from NATO and the EU.")
save('describe.json', desc)

th = load('thinkers.json')
th['I140'] = {'thinkers': 'Sahra Wagenknecht; Sergey Mironov; Robert Fico', 'texts': 'Die Selbstgerechten (Wagenknecht, 2021); Reichtum ohne Gier (Wagenknecht, 2016)'}
save('thinkers.json', th)

flags = load('flags.json')
flags['I140'] = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200"><rect width="300" height="200" fill="#9B1B30"/>'
                 '<rect y="140" width="300" height="60" fill="#1E3A8A"/>'
                 '<path fill="#F2C318" d="M150 38l12.3 37.9h39.8l-32.2 23.4 12.3 37.9L150 113.8l-32.2 23.4 12.3-37.9-32.2-23.4h39.8z"/></svg>')
save('flags.json', flags)

# the ideology test: one more answer at "which comes closest?" for socialists who keep a mixed economy within the nation
sorter = load('sorter.json'); node = sorter['nodes']['S3b']
label = 'Socialism for our own nation: strong state, social protection and controlled borders'
if not any(o['to'] == 'I140' for o in node['options']):
    node['options'].append({'label': label, 'to': 'I140'})
save('sorter.json', sorter)
ex = load('explain.json')
if len(ex['S3b']['opts']) < len(node['options']):
    ex['S3b']['opts'].append('Workers come first, but the workers of your own country: public industry and welfare, with firm borders and national independence.')
save('explain.json', ex)
print('ok', len(ideos), 'ideologies')
