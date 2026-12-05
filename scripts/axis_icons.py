"""Colour + icon for every axis -> src/data/axisStyle.json (icons from Material Design Icons, Apache-2.0)."""
import json, pathlib
root = pathlib.Path(__file__).resolve().parents[1]
MDI = json.load(open(root / 'node_modules/@iconify-json/mdi/icons.json'))['icons']
S = {  # axis: (colour, icon)
    '1': ('#E8590C', 'map-marker-radius'), '2a': ('#1098AD', 'account-group'), '2b': ('#0CA678', 'vote'),
    '2c': ('#2B8A3E', 'scale-balance'), '3': ('#E03131', 'factory'), '4': ('#D6336C', 'heart'),
    '5': ('#AE3EC9', 'eye'), '6': ('#7048E8', 'church'), '7': ('#2F9E44', 'leaf'), '8': ('#1C7ED6', 'earth'),
    '9': ('#C92A2A', 'flag-variant'), '10': ('#F08C00', 'swap-horizontal'), '11': ('#3B5BDB', 'flask'),
    '12': ('#0B7285', 'robot'), '13': ('#5C940D', 'shield-sword'), '14': ('#495057', 'shield-account'),
    '15': ('#F03E3E', 'fire'), '16': ('#E67700', 'home-group'), '17': ('#9C36B5', 'account'),
    '18': ('#C2255C', 'hammer-wrench'), '19': ('#1971C2', 'equal'), '20': ('#845EF7', 'history'),
    '21': ('#D9480F', 'account-hard-hat'), '22': ('#B08800', 'crown'), '23': ('#0C8599', 'airplane'),
    '24': ('#E64980', 'bullhorn'), '25': ('#5F3DC4', 'gavel'), '26': ('#364FC7', 'bank'),
}
C2 = {  # colour of each axis's second pole, so both sides of every bar have their own colour
    '1': '#5F3DC4', '2a': '#862E9C', '2b': '#862E9C', '2c': '#862E9C', '3': '#F59F00', '4': '#8B5E34', '5': '#20C997',
    '6': '#7048E8', '7': '#F76707', '8': '#C92A2A', '9': '#1864AB', '10': '#1098AD', '11': '#E8590C', '12': '#82C91E',
    '13': '#74C0FC', '14': '#FAB005', '15': '#339AF0', '16': '#A61E4D', '17': '#F08C00', '18': '#1C7ED6',
    '19': '#5C3D2E', '20': '#845EF7', '21': '#495057', '22': '#2B8A3E', '23': '#495057', '24': '#7950F2', '25': '#5F3DC4', '26': '#C2255C',
}
# icon for each pole (first pole, second pole)
IC = {
    '1': ('map-marker-radius', 'domain'), '2a': ('account-group', 'account-tie'), '2b': ('vote', 'crown-outline'),
    '2c': ('scale-balance', 'lock'), '3': ('cash-multiple', 'factory'), '4': ('trending-up', 'castle'),
    '5': ('eye', 'hand-peace'), '6': ('school', 'church'), '7': ('leaf', 'chart-line'), '8': ('earth', 'flag'),
    '9': ('hand-back-right', 'ship-wheel'), '10': ('shield-home', 'swap-horizontal'), '11': ('flask', 'incognito'),
    '12': ('robot', 'sprout'), '13': ('shield-sword', 'peace'), '14': ('feather', 'cctv'), '15': ('stairs-up', 'fire'),
    '16': ('card-account-details', 'tree'), '17': ('account', 'account-group'), '18': ('handshake', 'arm-flex'),
    '19': ('equal', 'podium'), '21': ('briefcase', 'account-hard-hat'), '22': ('crown', 'bank'), '23': ('airplane', 'wall'),
    '24': ('school', 'bullhorn'), '26': ('scale-balance', 'bank'),
}
# one word per side at 60-75 %, 75-90 %, 90-100 %
WORDS = {
    '1': (['Decentralist', 'Federalist', 'Confederalist'], ['Centralist', 'Unitarist', 'Hypercentralist']),
    '2a': (['Pluralist', 'Democratic', 'Radical democrat'], ['Elitist', 'Authoritarian', 'Autocratic']),
    '2b': (['Electoral', 'Democratic', 'Majoritarian'], ['Selective', 'Non-electoral', 'Absolutist']),
    '2c': (['Answerable', 'Accountable', 'Recall democrat'], ['Unchecked', 'Unaccountable', 'Absolutist']),
    '3': (['Market-friendly', 'Capitalist', 'Laissez-faire'], ['Interventionist', 'Socialist', 'Communist']),
    '4': (['Reformist', 'Progressive', 'Radical progressive'], ['Conservative', 'Traditionalist', 'Reactionary']),
    '5': (['Moralist', 'Paternalist', 'Puritan'], ['Tolerant', 'Permissive', 'Libertine']),
    '6': (['Secular', 'Secularist', 'Strict secularist'], ['Religious', 'Devout', 'Theocratic']),
    '7': (['Green', 'Environmentalist', 'Deep ecologist'], ['Pro-growth', 'Productivist', 'Extractivist']),
    '8': (['Internationalist', 'Globalist', 'Cosmopolitan'], ['Patriotic', 'Nationalist', 'Ultranationalist']),
    '9': (['Non-aligned', 'Anti-imperialist', 'Third-worldist'], ['Atlanticist', 'Interventionist', 'Neo-colonialist']),
    '10': (['Fair-trader', 'Protectionist', 'Autarkist'], ['Open-trader', 'Free-trader', 'Hyperglobalist']),
    '11': (['Rational', 'Scientific', 'Rationalist'], ['Sceptic', 'Conspiracist', 'Paranoid']),
    '12': (['Tech-friendly', 'Technophile', 'Transhumanist'], ['Cautious', 'Naturalist', 'Primitivist']),
    '13': (['Hawkish', 'Militarist', 'Warmonger'], ['Dovish', 'Antimilitarist', 'Pacifist']),
    '14': (['Liberal', 'Civil libertarian', 'Rights absolutist'], ['Orderly', 'Securitarian', 'Totalitarian']),
    '15': (['Gradualist', 'Reformist', 'Institutionalist'], ['Radical', 'Revolutionary', 'Insurrectionary']),
    '16': (['Inclusive', 'Civic', 'Universalist'], ['Ethnocentric', 'Ethnonationalist', 'Nativist']),
    '17': (['Individualist', 'Self-reliant', 'Atomist'], ['Communitarian', 'Collectivist', 'Organicist']),
    '18': (['Conciliatory', 'Corporatist', 'Harmonist'], ['Labourist', 'Class-conscious', 'Class warrior']),
    '19': (['Solidaristic', 'Egalitarian', 'Levelling'], ['Meritocratic', 'Hierarchical', 'Aristocratic']),
    '21': (['Managerial', 'Owner-led', 'Proprietarian'], ['Participatory', 'Self-managing', 'Councilist']),
    '22': (['Royalist-leaning', 'Monarchist', 'Absolutist'], ['Republican-leaning', 'Republican', 'Antimonarchist']),
    '23': (['Welcoming', 'Open-borders', 'No-borders'], ['Restrictionist', 'Closed-borders', 'Exclusionist']),
    '24': (['Technocratic', 'Elitist', 'Oligarchic'], ['Popular', 'Populist', 'Plebeian']),
    '26': (['Balanced', 'Constitutionalist', 'Separationist'], ['Concentrating', 'Unified-power', 'Absolutist']),
}
out = {}
for k, (c, ic) in S.items():
    i1, i2 = IC.get(k, (ic, ic))
    out[k] = {'colour': c, 'colour2': C2.get(k, '#868E96'), 'icon': MDI[i1]['body'], 'icon2': MDI[i2]['body'], 'words': WORDS.get(k)}
json.dump(out, open(root / 'src/data/axisStyle.json', 'w'))
print(len(out))
