"""Tell apart ideologies that had exactly the same answers on every statement.

The workbook gave some close relatives identical answers (Marxism-Leninism, Anti-revisionism, Maoist Third-Worldism
and Guevarism were one profile; so were the three Trotskyisms, Nazism and Neo-Nazism, Theonomy and Salafism...).
No test can tell identical profiles apart, so these set each one's own position on the statements where the
real currents disagree. Values are -2..+2. Run after convert.py; then run scripts/refs/build_refs.py.
"""
import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[1]

SPLIT = {
    # ---- Marxism-Leninism and its neighbours
    'I051': {  # Marxism-Leninism: the Soviet model as built; productive forces first; national liberation
        '3.1': -1, '3.4': -1, '15.1': -1, '15.3': 1, '15.5': 0, '12.5': 2, '13.1': 2, '8.5': 2, '8.6': 1,
        '18.7': 2, '9.2': 1, '17.6': 1, '21.7': 0, '2c.R2': 2, '2b.1': 1, '10.3': -1, '7.2': 0},
    'I052': {  # Anti-revisionism: against Khrushchev's peaceful road and market reforms
        '3.1': -2, '3.4': -2, '15.1': -2, '15.3': 2, '15.5': 1, '12.5': 1, '13.1': 2, '8.5': 2, '8.6': 1,
        '18.7': 2, '9.2': 2, '17.6': 2, '21.7': 0, '2c.R2': 2, '2b.1': 0, '14.5': 2, '10.3': -2, '7.2': 0},
    'I057': {  # Maoist Third-Worldism: the revolutionary class is the exploited nations; first-world workers share in imperial rent
        '3.1': -2, '3.4': -2, '15.1': -2, '15.3': 2, '15.5': 2, '12.5': 0, '13.1': 0, '8.5': 2, '8.6': 2,
        '18.7': 0, '18.1': 0, '9.2': 2, '9.4': 2, '9.9': 2, '17.6': 2, '21.7': 0, '2c.R2': 2, '2b.1': -1,
        '10.3': -2, '7.2': 2, '23.1': 2, '3.11': 2},
    'I060': {  # Guevarism: guerrilla foco, moral incentives and the new man, continental internationalism
        '3.1': -2, '3.4': -2, '15.1': -2, '15.3': 2, '15.5': 2, '12.5': 1, '13.1': 1, '8.5': 1, '8.6': 2, '8.7': -1,
        '18.7': 2, '9.2': 2, '17.6': 2, '21.7': -1, '2c.R2': 1, '2b.1': -1, '13.6': 2, '10.3': -2, '7.2': 0},
    # ---- Trotskyist tendencies
    'I062': {'2c.R1': 1, '2c.R2': 0, '9.1': 1, '15.5': 0, '14.3': 1, '9.2': 1, '7.1': 1, '1.8': 1},
    'I063': {'2c.R1': 0, '2c.R2': 1, '9.1': 1, '15.5': 1, '14.3': 0, '9.2': 1, '7.1': 0, '1.8': 1, '3.1': -2},  # orthodox: defend the workers' states
    'I064': {'2c.R1': 2, '2c.R2': -1, '9.1': 2, '15.5': -1, '14.3': 2, '9.2': 2, '7.1': 2, '1.8': 2, '4.3': -2},  # USFI: multi-party socialism, ecosocialism
    'I068': {'2c.R1': 1, '2c.R2': 0, '9.1': 2, '15.5': 0, '14.3': 1, '9.2': 2, '7.1': 0, '1.8': 2, '8.5': 2, '15.1': 0},  # Morenoism: national liberation, electoral fronts
    'I065': {'15.1': 1, '15.2': 1, '15.3': 0, '9.1': -1, '9.2': -1, '9.3': 0, '2c.R1': 2},  # Third Camp (Shachtman)
    'I066': {'15.1': -1, '15.2': 2, '15.3': 1, '9.1': 1, '9.2': 1, '9.3': -1, '2c.R1': 1},  # Cliffism: state capitalism, IS tradition
    # ---- anarchist schools
    'I082': {'3.6': 2, '21.4': 2, '3.1': -1, '3.7': -1, '17.1': 0, '2a.6': 2},  # collectivist: produce in common, paid by work done
    'I084': {'18.6': -2, '18.7': 2, '21.7': 2, '15.1': -2, '21.4': 1, '4.4': 1},  # syndicalism: the union is the means and the end
    'I085': {'17.6': 1, '2a.6': 2, '15.5': 2, '14.4': 2, '4.4': 1, '21.4': 1},  # platformism: one tactical line, organised minority
    'I086': {'3.6': 2, '3.1': -1, '17.1': 0, '17.7': 0, '4.4': 1, '5.2': 1, '21.4': 1},  # synthesis
    'I090': {'4.4': 2, '4.6': -2, '5.2': 2, '4.3': -2, '19.R1': 1, '4.1': 2, '3.6': 1, '21.4': 1},  # anarcha-feminism
    'I096': {'3.6': 1, '3.1': 0, '17.1': 1, '21.4': 2, '5.1': 2, '4.4': 1},  # without adjectives: the economy left open
    # ---- the far right
    'I098': {'13.1': 2, '15.1': 1, '9.1': 0, '12.6': -1, '2c.R2': 2, '14.3': -2, '14.4': -2, '15.5': 0, '13.6': 2, '3.5': 1},  # Nazism in power
    'I100': {'13.1': 1, '15.1': -1, '9.1': -1, '12.6': 1, '2c.R2': 1, '14.3': 1, '14.4': 1, '15.5': 1, '13.6': 1, '3.5': 0},  # post-war neo-Nazi movements
    # ---- religious law
    'I116': {'3.1': 2, '3.4': 2, '3.10': 2, '3.11': -2, '3.12': -2, '5.10': 1, '5.3': -1, '2b.1': 1, '1.1': 2,
             '8.1': -2, '8.4': 2, '9.1': -2, '9.3': 1},  # Theonomy (Christian Reconstructionism): biblical law, small state, decentralised
    'I126': {'3.1': 0, '3.4': 1, '3.10': 0, '3.11': 0, '3.12': 1, '5.10': 2, '5.3': 2, '2b.1': -1, '1.1': -1,
             '8.1': 1, '8.4': -1, '9.1': 0, '9.3': -1},  # Salafism: Sharia, modesty rules, the umma before nations
    'I114': {'3.11': 1, '3.12': 2, '18.5': 2, '3.3': 2, '8.1': 0, '22.2': 1, '5.3': 0, '9.3': 0},  # Catholic integralism: Catholic social teaching
    # ---- monarchies
    'I019': {'2c.3': 1, '26.5': 0, '2b.1': -1, '2c.R1': -1, '26.3': 0, '2a.3': 2, '2b.R6': 1},  # monarchism in general
    'I025': {'2c.3': -1, '26.5': 2, '2b.1': 1, '2c.R1': 1, '26.3': 2, '2a.3': 1, '2b.R6': 0},  # monarch with real powers under a constitution
    # ---- market socialism and co-operatives
    'I043': {'3.5': 2, '21.4': 1, '3.2': 0, '15.2': -1, '18.2': 1, '18.7': 1},
    'I046': {'3.5': 0, '21.4': 2, '3.2': -1, '15.2': -2, '18.2': 0, '18.7': 0},
    # ---- Western Marxism
    'I077': {'2c.R2': 1, '21.7': 1, '3.9': 1, '12.3': 0, '15.5': -1, '2a.6': 1},  # Althusser and the PCF
    'I079': {'2c.R2': -2, '21.7': 2, '3.9': -1, '12.3': 1, '15.5': 2, '2a.6': 2, '4.4': 2},  # autonomia: refusal of work, outside the party
}

# Migration for Marxist-Leninist ideologies, scored from how socialist states handled it, read from a Marxist-Leninist
# point of view: movement was planned with the economy rather than left to the labour market; political refugees from
# capitalist and fascist countries were taken in (Spanish Republicans, Chileans, Greeks, Kurds, ANC members); foreign
# students and workers came under state agreements; there was no pool of undocumented labour to deport.
# Statements: 23.1 free movement, 23.2 strictly limit, 23.3 always take refugees, 23.4 send refugees back,
#             23.5 path to citizenship, 23.6 deport undocumented.
MIGRATION = {
    'I051': [0, -1, 2, -1, 1, -1],   # Marxism-Leninism: Soviet practice
    'I052': [0, 0, 2, -1, 1, 0],     # Anti-revisionism: the stricter Stalin-era regime
    'I053': [-1, 1, 1, 0, 0, 1],     # Hoxhaism: Albania's near-closed borders
    'I054': [0, -1, 2, -1, 1, -1],   # Maoism: returning overseas Chinese, Indochinese refugees after 1978
    'I055': [1, -1, 2, -2, 2, -1],   # MLM: movements, not states
    'I056': [1, -1, 2, -2, 2, -1],
    'I057': [2, -2, 2, -2, 2, -2],   # MTW: migration from the South as a right against imperialism
    'I058': [2, -1, 1, -1, 1, -1],   # Titoism: open borders, workers free to work abroad
    'I059': [1, -1, 1, -1, 1, -1],   # Juche: took in returning Koreans from Japan and elsewhere
    'I060': [1, -1, 2, -1, 2, -1],   # Guevarism: Cuba's refuge for Latin American exiles
}
for iid, v in MIGRATION.items():
    SPLIT.setdefault(iid, {}).update({f'23.{k + 1}': x for k, x in enumerate(v)})

p = ROOT / 'src/data/ideologies.json'
data = json.loads(p.read_text())
ideos = data if isinstance(data, list) else data['ideologies']
by = {i['id']: i for i in ideos}
for iid, ov in SPLIT.items():
    for sid, v in ov.items():
        by[iid]['answers'][sid] = v
p.write_text(json.dumps(data, ensure_ascii=False, indent=1 if '\n' in p.read_text()[:200] else None))
print('updated', len(SPLIT), 'ideologies')
