"""Real differences between countries and parties that came out as near copies (95 %+ alike).

Countries are still scored on LAW only. These add laws that the regional template left out.
Parties: positions where sister parties really differ. Applied by build_refs.py.
"""

# iso -> extra facts (same keys as countries_law.py; later values win) and statement overrides
COUNTRY = {
    # Commonwealth Caribbean: who has an army, cannabis, abortion, birthright citizenship
    'BZ': ('drugs=1 ab=1', {}),                    # cannabis decriminalised 2017; abortion on socio-economic grounds
    'JM': ('drugs=1', {}),                         # cannabis decriminalised 2015
    'BS': ('jus=0', {}),                           # no birthright citizenship
    'GD': ('noarmy=1', {}),                        # no army since 1983
    'LC': ('noarmy=1 ab=0', {}),                   # no army
    'VC': ('noarmy=1 drugs=1 ab=1', {}),           # no army; cannabis decriminalised 2018
    'AG': ('drugs=1', {}),                         # cannabis decriminalised 2018
    # Honduras, Haiti, Suriname: total abortion bans everywhere; citizenship and armies differ
    'HN': ('ab=-1 jus=1', {'4.1': -2, '14.8': 2}),  # same-sex marriage banned in an entrenched clause; rolling state of exception
    'HT': ('ab=-1 jus=0 mil=0', {}),
    'SR': ('ab=-1 jus=0 minr=2', {}),
    # Italy and Czechia
    'IT': ('fed=1 drugs=1', {'6.5': -1, '6.6': -1}),  # regions with special statutes; crucifixes allowed in schools; concordat
    'CZ': ('rel=1 drugs=2 sexw=1', {}),
    # Baltic
    'LV': ('minr=0', {}),                          # state-language rules for the Russian-speaking minority
    # Western Balkans
    'ME': ('align=2', {}),
    'MK': ('minr=2 align=2', {'1.9': 2}),          # Ohrid agreement: Albanian co-official, local self-rule
    'AL': ('rel=1 align=2', {}),
    'XK': ('rel=1 minr=2 mil=0', {'1.9': 2}),      # Serb municipalities, reserved seats; security force rather than army
    # West and Southern Africa
    'GH': ('ab=1', {}),
    'ST': ('ab=2', {}),                            # abortion on request since 2012
    'NA': ('minr=2', {}),                          # traditional authorities, many official community languages
    'MU': ('wel=2 minr=2', {}),                    # free health and education; best-loser seats for communities
    'SC': ('wel=2 eco=2', {}),
    'UG': ('dp=2', {}),
    'CM': ('dp=2 minr=2', {'1.9': 2}),             # special status for the two English-speaking regions (2019)
    'BI': ('minr=2', {'19.R1': 2}),                # Hutu/Tutsi quotas written into the constitution
    'TG': ('', {'2b.1': 1, '2a.3': 1}),            # 2024 constitution: president elected by parliament
    'CD': ('fed=1 ab=1', {}),                      # 26 provinces; Maputo Protocol in force
    'ZM': ('dp=0 ab=1', {}),                       # death penalty abolished 2022; abortion on broad grounds since 1972
    'GM': ('', {'6.3': 0}),
    'ZW': ('', {'3.6': 1}),                        # land vested in the state since the land reform
    'ML': ('minr=2', {'2c.R1': -2}),               # parties dissolved by decree (2025); national languages over French
    'BF': ('ssm=-1 dp=2', {'2c.R1': -2}),
    'NE': ('ssm=0', {'2c.R1': -2}),
    'LR': ('eth=2', {}),                           # citizenship limited to people "of Negro descent"
    'MZ': ('ab=2', {'3.6': 2}),                    # land belongs to the state and cannot be sold
    'BJ': ('ab=2', {}),                            # abortion on request since 2021
    'MG': ('', {'25.3': 2, '25.2': 1}),            # surgical castration for child rapists (2024)
    # Pacific
    'NR': ('align=0 mig=-2', {}),                  # Australian offshore detention; recognised Beijing in 2024
    'MH': ('align=2', {'2b.1': 1}),                # president elected by parliament; US base at Kwajalein
    'PW': ('align=2', {}),
}

# party id -> statement overrides
PARTY = {
    'cl-ps': {'15.2': -1, '18.2': 1, '9.1': 1, '1.9': 1},                # Allende's party; supported a plurinational constitution
    'be-ps': {'1.1': 1, '1.5': 1, '1.8': -1, '18.2': 1, '3.11': 2},      # Belgian federalism, Walloon industrial base
    'at-sp': {'9.7': 1, '9.8': -1, '13.3': -1, '3.11': 2, '18.2': 1, '23.2': 1},  # Austrian neutrality; wealth tax; Babler's left turn
    'pl-lewica': {'6.1': 2, '6.5': 2, '6.6': 2, '4.5': 2, '4.1': 2, '9.8': 1},     # anti-clerical, abortion on demand, pro-NATO
    'cl-fa': {'1.9': 2, '22.1': -2, '9.7': 0, '7.4': 1},
    'es-smr': {'1.8': 1, '22.1': -2, '22.3': 2, '9.7': 1, '9.8': -1},    # Catalan referendum, republic, NATO-sceptic
    'fr-ps': {'6.5': 2, '6.6': 1, '1.1': -1},                             # laïcité, unitary state
    'pt-ps': {'5.1': 1, '5.11': 2, '6.6': 0},                             # drug decriminalisation, euthanasia law
    'fi-sdp': {'13.6': 2, '13.1': 1, '9.8': 1},                           # conscription, NATO since 2023
    'fr-eelv': {'6.5': 2, '1.1': 1, '1.5': 1, '7.5': -2},
    'nl-gl-pvda': {'18.5': 2, '3.5': 1, '21.5': 2},                       # Labour half: unions and co-determination
    'ch-gps': {'2a.1': 2, '24.5': -2, '24.6': 1, '9.7': 1, '13.8': 1},    # direct democracy, neutrality, army abolition votes
    'se-mp': {'9.8': -1, '7.5': -2, '13.6': -1},
    'de-afd': {'8.4': 2, '8.3': -2, '7.5': 2, '7.4': -2, '1.1': -1},      # leave the EU, coal and gas, central
    'at-fp': {'2a.1': 2, '24.5': -2, '24.6': 2, '9.7': 0, '9.8': -1, '13.6': 2},  # Swiss-style referendums, neutrality, conscription
    'ro-aur': {'16.6': 2, '1.7': 1, '8.5': 1},                            # union with Moldova
    'gr-el': {'6.4': 2, '13.1': 2, '13.7': 2},                            # Orthodoxy, armed forces, Turkey
    'tr-i-yi': {'6.1': 2, '6.5': 1, '1.9': -2},                           # Kemalist secularism, no Kurdish self-rule
    'il-shas': {'3.12': 2, '3.11': 1, '3.10': -1},                        # welfare for the Sephardi poor
    'il-utj': {'13.7': -2, '13.6': -2, '8.7': -1},                        # against drafting yeshiva students
    'in-sp': {'19.R1': 2, '3.9': 2},                                      # caste reservations
    'in-aitc': {'1.1': 2, '1.5': 2, '1.4': -2},                           # states' rights for Bengal
    'bd-ji': {'6.2': 2, '6.4': 2, '6.3': 2},                              # an Islamic state
    'id-pks': {'6.2': 1, '6.4': -1, '16.4': 2},                           # works within Pancasila
    'au-grn': {'7.5': -2, '9.7': 2, '9.8': -2},                           # end coal, against AUKUS bases
    'nz-grn': {'5.1': 2, '1.9': 2},                                       # cannabis legalisation, Te Tiriti
    'ng-lp': {'1.1': 2, '1.5': 2, '1.4': -1},                             # restructuring Nigeria's federation
    'ke-odm': {'3.12': 2, '1.2': 2},                                      # devolution under the 2010 constitution
}
