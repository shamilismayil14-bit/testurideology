#!/usr/bin/env python3
"""Writes src/data/understand.json (an explanation for every statement of the axes and foreign tests)
and src/data/glossary.json (terms underlined in statements, with a short definition).
Check: every statement has an entry (python3 scripts/understand.py)."""
import json, pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from understand_a import U as A
from understand_b import U as B
from understand_c import U as C

ROOT = pathlib.Path(__file__).resolve().parents[1]
U = {**A, **B, **C}

GLOSSARY = {
  'constitution': 'The basic law of a country or region, setting out who holds power and what rights people have.',
  'constitutions': 'The basic laws of countries or regions, setting out who holds power and what rights people have.',
  'regions': 'Parts of a country with their own government, such as states, provinces or republics.',
  'central government': 'The national government, as opposed to regional or local government.',
  'override': 'Cancel or set aside a decision made at a lower level.',
  'taxes': 'Money people and businesses must pay to the state.',
  'minority regions': 'Regions where most people belong to a group that is a minority in the country as a whole.',
  'self-rule': 'A region governing itself in its own affairs while staying part of the country.',
  'lot': 'Random selection, like drawing names from a hat.',
  'recall': 'A vote to remove an official before their term ends.',
  'supply and demand': 'How much of something people want and how much is available; together they set prices in a market.',
  'plan': 'A central decision about what to produce, how much and where.',
  'guild': 'An association of everyone in one trade or craft that sets its rules.',
  'publicly owned': 'Owned by the state, the community or its workers rather than by private owners.',
  'welfare': 'Money and services the state gives people who need them, such as benefits and pensions.',
  'legal gender': 'The sex or gender written on official documents.',
  'sex work': 'Selling sexual services.',
  'assisted dying': 'A doctor helping a terminally ill adult end their life at their request.',
  'official religion': 'A religion the state recognises and supports above others.',
  'religious law': 'Rules taken from a religion, such as sharia, halakha or canon law.',
  'fossil fuels': 'Coal, oil and gas: fuels that release carbon dioxide when burned.',
  'climate targets': 'Goals for cutting greenhouse gas emissions, such as those agreed in Paris in 2015.',
  'national sovereignty': "A country's right to make its own decisions without outside control.",
  'international institutions': 'Bodies made by many states together, such as the UN, the EU or the World Trade Organization.',
  'IMF': 'The International Monetary Fund, which lends to countries in crisis, usually on strict conditions.',
  'military bases': 'Places where an army keeps troops, ships or aircraft, sometimes in other countries.',
  'reparations': 'Compensation paid for a past wrong.',
  'colonialism': 'One country ruling over another people and land and exploiting them.',
  'tariffs': 'Taxes on imported goods.',
  'quotas': 'Limits on how much of something may be imported.',
  'free trade agreements': 'Treaties that remove tariffs and other barriers to trade between countries.',
  'scientific consensus': 'The view shared by most experts in a field after reviewing the evidence.',
  'conspiracy theories': 'Explanations that blame secret plots by powerful groups for events.',
  'genetic modification': 'Changing genes directly, for example in embryos.',
  'automation': 'Machines and software doing work people used to do.',
  'compulsory': 'Required by law.',
  'warrant': "A judge's permission for police to search, arrest or monitor someone.",
  'mass surveillance': "Monitoring the communications or movements of the whole population, not only suspects.",
  'without charge': 'Without being formally accused of a crime before a court.',
  'armed struggle': 'Fighting with weapons for political aims.',
  'ancestry': 'Who your ancestors were; descent.',
  'descent': 'Who your parents and ancestors were.',
  'class': 'A group of people defined by their place in the economy, such as workers or owners.',
  'unpaid labour': 'In Marxist theory, the part of the work that produces value the worker is not paid for.',
  'working class': 'People who live by selling their work for a wage.',
  'owning class': 'People who own businesses, land or capital and live from what they produce.',
  'inherited privileges': 'Advantages passed down by birth, such as titles, wealth or caste.',
  'race-based quotas': 'Places reserved for people of particular races.',
  'company boards': 'The group that oversees a company and appoints its managers.',
  "workers' councils": 'Bodies elected by workers to run a workplace or an industry.',
  'hereditary monarch': 'A king or queen who inherits the throne.',
  'head of state': 'The person who represents the country, such as a president or monarch.',
  'open borders': 'Letting people move into a country freely.',
  'refugees': 'People who have fled their country because of war or persecution.',
  'undocumented migrants': 'People living in a country without legal permission.',
  'path to citizenship': 'A legal way to become a citizen after meeting conditions.',
  'elite': 'A small group with power, wealth or influence.',
  'referendums': 'Votes in which the whole electorate decides a question directly.',
  'death penalty': 'Execution as punishment for a crime.',
  'rehabilitate': 'Help offenders change so that they do not commit crimes again.',
  'independent': 'Not controlled by the government.',
  'checks and balances': 'Each branch of power limiting the others.',
  'NATO': 'The North Atlantic Treaty Organization, a military alliance of the US, Canada and most of Europe.',
  'UN Security Council': 'The UN body of 15 states, including five with vetoes (US, Russia, China, UK, France), that can authorise force.',
  'sanctions': 'Limits on trade, money or travel used to pressure a government.',
  'spheres of influence': 'Regions where one great power expects other powers to stay out.',
  'foreign occupation': "Foreign troops controlling a territory against its people's will.",
  'international courts': 'Courts set up by treaties between states, such as the International Criminal Court.',
  'nuclear weapons': 'Bombs using nuclear reactions, able to destroy whole cities.',
}

ROOT_AXES = json.loads((ROOT / 'src/data/axes.json').read_text())
ids = [s['id'] for a in ROOT_AXES for s in a['statements']]
missing = [i for i in ids if i not in U]
assert not missing, missing
foreign = re.findall(r"id: '(d\d+)'", (ROOT / 'src/data/foreign.ts').read_text())
assert not [d for d in foreign if d not in U], [d for d in foreign if d not in U]
out = {k: {'about': v[0], 'agree': v[1], 'disagree': v[2]} for k, v in U.items()}
(ROOT / 'src/data/understand.json').write_text(json.dumps(out, indent=1, ensure_ascii=False))
(ROOT / 'src/data/glossary.json').write_text(json.dumps(GLOSSARY, indent=1, ensure_ascii=False))
print(len(out), 'explanations,', len(GLOSSARY), 'glossary terms')
