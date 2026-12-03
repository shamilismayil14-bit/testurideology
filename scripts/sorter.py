"""Plain-language ideology sorter (one tree, ideosorter style) + extras.

Writes src/data/sorter.json. Run: python3 scripts/sorter.py
A target starting with "I" + digits is a result (ideology id); anything else is a node id.
Help texts explain the question in everyday words. They try to stay neutral; where a
side had to be taken, the Marxist-Leninist reading is used (see the perspective statement).
"""
import json, re, pathlib

NODES = {}


def N(id, q, help, options):
    assert id not in NODES, id
    NODES[id] = dict(q=q, help=help, options=[dict(label=l, to=t) for l, t in options])


# ---------------------------------------------------------------- start
N('T1', 'Should religion shape the laws and the government?',
  'This is not about whether you are religious. It asks whether your faith should be the basis of politics, '
  'or inspire your political goals.',
  [('Yes, religious teaching should be the foundation of the law', 'R1'),
   ('My faith inspires my politics, but laws should be made by people', 'R10'),
   ('No, religion should stay out of politics', 'T2')])

N('T2', 'Should people be allowed to privately own businesses, factories and land, and make a profit from them?',
  'This means things used to produce wealth: companies, factories, farmland, buildings rented out. '
  'It does not mean your own home, phone or clothes, which almost everyone agrees people can own.',
  [('Yes', 'C1'),
   ('Only small ones, run by the people who work in them', 'SM1'),
   ('No, they should belong to everyone or to the workers', 'S1')])

# ---------------------------------------------------------------- capitalist side
N('C1', 'Should there be a government at all?',
  'Some people think private companies and voluntary deals could replace the state completely, '
  'including police and courts.',
  [('Yes', 'C2'), ('No, the free market can replace it', 'AC1')])

N('AC1', 'In a society without a state, should traditional values (family, faith, community) stay strong?',
  'Both answers want no state and a free market. The difference is whether old social customs should also be kept.',
  [('Yes', 'I009'), ('Not necessarily, people can live however they like', 'I008')])

N('C2', 'Which matters more to you: individual freedom, or tradition and order?',
  'Freedom here means people living as they choose. Tradition and order means keeping customs, '
  'authority and stability, even if that limits some choices.',
  [('Individual freedom', 'L1'), ('Tradition and order', 'K1'), ('Both about equally', 'FU1')])

N('FU1', 'Should the government actively protect traditional morals?',
  'For example by laws on family, drugs or public morality, while still keeping taxes low and the market free.',
  [('Yes, a free market and traditional morals go together', 'I031'),
   ('No, morals are for society, not the state', 'I005')])

# liberalism
N('L1', 'How much should the government do?',
  'A "night-watchman" state only keeps order. A welfare state also pays for things like healthcare, '
  'pensions and schools.',
  [('As little as possible: police, courts and defence', 'L2'),
   ('Set fair rules for a free market, but not much more', 'L4'),
   ('Also provide welfare, healthcare and education for everyone', 'L3')])

N('L2', 'Who should own land and natural resources?',
  'Land is special because nobody made it. Some free-market thinkers say landowners should pay the community for using it.',
  [('Whoever buys it, like anything else', 'L2b'),
   ('Everyone has a share: landowners should pay rent to the community', 'L2c')])

N('L2c', 'What should that land rent pay for?',
  'Georgists want a single tax on land instead of taxes on work. Left-libertarians want the value shared out to everyone.',
  [('It should replace other taxes', 'I010'), ('It should be shared out to everyone equally', 'I011')])

N('L2b', 'Is acting in your own interest a virtue?',
  'Objectivism (Ayn Rand) says rational self-interest is morally right and helping others should never be forced.',
  [('Yes, selfishness rightly understood is good', 'I007'), ('No, or not as a moral principle', 'L2d')])

N('L2d', 'Should new technology (the internet, cryptocurrency, private cities) be the way to escape government?',
  'Technolibertarians hope technology will make the state less and less needed.',
  [('Yes', 'I014'), ('No', 'L2e')])

N('L2e', 'Should the state still help the poorest a little, with a basic safety net?',
  'A small minimum (for example a guaranteed income), not a large welfare state.',
  [('Yes', 'I012'), ('No, charity and family should do that', 'I006')])

N('L4', 'What kind of rules should the market have?',
  'All three answers support a market economy; they differ on how the state should shape it.',
  [('Strict rules so companies compete fairly and money stays stable', 'I004'),
   ('Fewer rules: privatise, cut regulation, open trade', 'I003'),
   ('Basic rules only: rule of law, free trade, limited power', 'L4b')])

N('L4b', 'Should citizens take an active part in public life and serve the common good?',
  'Civic republicans stress duty and participation; classical liberals stress being left alone.',
  [('Yes, freedom means taking part', 'I013'), ('No, freedom means not being interfered with', 'I001')])

N('L3', 'Why should the state provide welfare?',
  'Both answers support welfare. The first comes from liberal ideas about fair opportunity; '
  'the second from the workers\' movement and trade unions.',
  [('Everyone needs a fair start to be truly free', 'I002'),
   ('Workers deserve a fair share: capitalism should be tamed by unions and the state', 'L3c')])

N('L3c', 'Should the left make peace with markets and business, and modernise or cut some old state programmes?',
  'The "Third Way" (Blair, Schröder, Clinton) accepted much of the free market. Classic social democracy kept stronger unions and public services.',
  [('Yes', 'I016'), ('No', 'I015')])

# conservatism
N('K1', 'Should a king or queen be the head of state?',
  'A monarch inherits the position by birth.',
  [('Yes', 'M1'), ('No', 'K2')])

N('M1', 'How much power should the monarch have?',
  'From a ruler with full power to a king or queen who is only a symbol.',
  [('Full power', 'M2'),
   ('Power shared with nobles or a parliament', 'M3'),
   ('Only a symbol: an elected parliament governs', 'I026')])

N('M2', 'Which kind of monarchy comes closest?',
  'Feudalism: the king grants land to lords, who owe him loyalty and soldiers; peasants work the land under the lords. '
  'Absolutism: the king rules everything directly.',
  [('Feudal: the king grants land to lords, who serve him; the order is given by God', 'I020'),
   ('Absolute: one ruler commands everything', 'I023'),
   ('Enlightened: a wise ruler who reforms the country by reason', 'I024'),
   ('Restore the rightful royal family, whatever the form', 'I027')])

N('M3', 'Who should share power with the monarch?',
  'Estates are the old orders of society: clergy, nobles and towns, each with its own assembly.',
  [('The estates: clergy, nobles and towns', 'I021'),
   ('The nobles, who elect the king', 'I022'),
   ('An elected parliament, under a constitution, with the king still governing', 'I025'),
   ('I just want the monarchy, the details matter less', 'I019')])

N('K2', 'How should society change?',
  'Conservatives prefer slow change; reactionaries want to go back to an older order; '
  'fascists want a radical rebirth of the nation.',
  [('Slowly and carefully, keeping what works', 'K3'),
   ('It should go back to an older order', 'K4'),
   ('It needs a total rebirth: a new national order built by a mass movement', 'F1')])

N('K4', 'What should the old order be based on?',
  'All three reject modern liberal democracy and want something older or more hierarchical instead.',
  [('An ancient spiritual tradition, above modern life', 'I036'),
   ('A state run like a company, by one CEO-like ruler', 'I037'),
   ('The old ways in general: hierarchy, faith, custom', 'I018')])

N('K3', 'What is your top priority?',
  'Choose the one closest to you.',
  [('Protecting the nation: its borders, culture and sovereignty', 'K5'),
   ('A strong state and order, led by a strong leader', 'K6'),
   ('Social peace: the better-off should look after the poor, as one nation', 'I028'),
   ('A strong military that spreads democracy abroad', 'I032'),
   ('Keeping institutions and customs that grew over time', 'I017')])

N('K5', 'Do you see politics as ordinary people against a corrupt elite?',
  'Populists say the elite (politicians, media, big business, experts) betrays the real people.',
  [('Yes', 'I111'), ('No', 'K5b')])

N('K5b', 'Should your country stay out of foreign wars and protect its industries from free trade?',
  'This is the "old right" view: no foreign adventures, protect national jobs.',
  [('Yes', 'I033'), ('No', 'K5c')])

N('K5c', 'Has liberalism itself failed, so the state should actively promote the common good and traditional values?',
  'Postliberals think liberal individualism caused today\'s problems; national conservatives mainly focus on the nation.',
  [('Yes', 'I035'), ('No, the nation is the main issue', 'I034')])

N('K6', 'Should that leader stand above parties, as the guide of the nation, within a republic?',
  'Like de Gaulle in France: a strong president with direct links to the people.',
  [('Yes', 'I030'), ('No, order matters more than elections', 'I029')])

# fascism
N('F1', 'Is race the basis of the nation?',
  'Some fascists define the nation by race and blood; others by culture, history and the state.',
  [('Yes', 'F2'), ('No, the nation is a shared culture and state', 'F3')])

N('F2', 'Should the state take over big business and banks?',
  'Strasserism was the anti-capitalist wing of Nazism, which Hitler crushed in 1934.',
  [('Yes', 'I099'), ('No', 'F2b')])

N('F2b', 'Which comes closest?',
  'These are the main forms of racial nationalism, past and present.',
  [('The original German movement of 1920–1945', 'I098'),
   ('Bringing that movement back today', 'I100'),
   ('A mystical, spiritual racial destiny', 'I109'),
   ('Protecting European peoples and cultures from mixing, without open dictatorship', 'I110'),
   ('An online movement against "political correctness"', 'I112')])

N('F3', 'Should religion and the church be part of the new state?',
  'Some fascist movements were strongly Catholic or Christian; others were secular.',
  [('Yes', 'F4'), ('No', 'F5')])

N('F4', 'Which comes closest?',
  'All are national movements that joined fascism with Christianity.',
  [('Spain\'s Falange: national syndicalism and Catholicism', 'I101'),
   ('Austria 1934–38: a Catholic one-party state of corporations', 'I103'),
   ('Brazil\'s Integralism: "God, Fatherland, Family"', 'I104'),
   ('In general: the clergy as part of a fascist state', 'I102')])

N('F5', 'Which comes closest?',
  'Corporatism means organising workers and bosses of each industry into one body under the state, instead of class struggle.',
  [('Italy under Mussolini: one party, corporations of workers and bosses', 'I097'),
   ('Japan 1930s–45: emperor, army and state above all', 'I105'),
   ('"Third Position": neither capitalism nor communism', 'I107'),
   ('A modern fascism for today', 'I106'),
   ('Nation first, joined with Bolshevism', 'I108')])

# ---------------------------------------------------------------- small property
N('SM1', 'Should there be a state?',
  'Small-property ideas exist both with a state and without one.',
  [('Yes', 'SM2'), ('No', 'SM3')])

N('SM2', 'Who should own the businesses?',
  'Both reject big capital; they differ on whether property belongs to families or to cooperatives.',
  [('Families and small owners, with property spread as widely as possible', 'I118'),
   ('Cooperatives owned by their workers, trading in a market', 'I046')])

N('SM3', 'In a society without a state, should people trade freely in a market?',
  'Individualist anarchists accept markets between free individuals; most anarchists want goods shared instead.',
  [('Yes', 'SM4'), ('No, goods should be shared', 'A1')])

N('SM4', 'Should individuals answer to no one but themselves, not even to "society" or "morality"?',
  'Egoism (Max Stirner) rejects every idea placed above the individual, including rights and morality.',
  [('Yes', 'I089'), ('No', 'SM5')])

N('SM5', 'Should banks be replaced by mutual banks that lend without interest?',
  'Mutualism (Proudhon): workers own what they use and borrow cheaply from banks they own together.',
  [('Yes', 'I081'), ('Not the key point', 'I088')])

# ---------------------------------------------------------------- socialist side
N('S1', 'Should there be a government or state?',
  'Marxists want a workers\' state for a time, until classes disappear. Anarchists want to abolish the state immediately.',
  [('Yes, at least for a while', 'S2'), ('No, it should be abolished straight away', 'A1')])

N('S2', 'How should socialism come about?',
  'Through votes and reforms, through a revolution, or by building it now from below.',
  [('Through elections and reforms', 'S3'),
   ('Through a revolution', 'S6'),
   ('By building it ourselves: communities and cooperatives', 'S4'),
   ('I care more about Marxist ideas than about a strategy', 'W1')])

N('S3', 'Should capitalism be fully replaced in the end?',
  'Social democrats want to tame capitalism; democratic socialists want to replace it, peacefully.',
  [('Yes', 'S3a'), ('No, a fair mixed economy is enough', 'I015')])

N('S3a', 'How should the economy work after capitalism?',
  'Socialists disagree about markets and about who runs the firms.',
  [('Markets stay, but firms belong to workers or the public', 'I043'),
   ('Workers and consumers plan together through councils', 'I047'),
   ('Each industry is run by a self-governing guild of its workers', 'I041'),
   ('Mostly public ownership and planning, reached step by step', 'S3b')])

N('S3b', 'Which comes closest?',
  'These are the main reformist traditions.',
  [('Slow, expert-led reform', 'I040'),
   ('Democracy is the heart of socialism', 'I042'),
   ('Socialism as a moral duty, from ethics or Christianity', 'I044'),
   ('The state should help workers set up cooperatives', 'I039'),
   ('A Marxist party should win a majority by vote', 'S3c')])

N('S3c', 'Should a communist party break with the Soviet model and accept competing parties?',
  'Eurocommunism (Italy, Spain, France in the 1970s) did this.',
  [('Yes', 'I061'), ('No', 'S3d')])

N('S3d', 'Which comes closest?',
  'Orthodox Marxism (Kautsky) waited for capitalism to mature; Austro-Marxism sought a middle way and respected national cultures.',
  [('Wait until capitalism is ripe; the party wins by votes', 'I049'),
   ('A middle way between reform and revolution, respecting national cultures', 'I050')])

N('S4', 'How should we build it?',
  'Socialists who start by building new ways of living now, without waiting for the state.',
  [('Model communities that show the way', 'I038'),
   ('Village and communal traditions, adapted to modern times', 'I045'),
   ('Cooperatives that slowly take over the economy', 'I046')])

N('S6', 'After the revolution, who should hold power?',
  'Leninists want a party to lead a workers\' state. Left communists want workers\' councils to rule directly.',
  [('A revolutionary party leading a workers\' state', 'S7'),
   ('Workers\' councils directly, with no party above them', 'S12')])

N('S7', 'Can socialism be built in one country while the world revolution is still coming?',
  'Stalin said yes ("socialism in one country"); Trotsky said socialism needs the revolution to spread to other countries.',
  [('Yes', 'S8'), ('No, the revolution must spread worldwide', 'S10')])

N('S8', 'Which socialist country or movement comes closest?',
  'These are the main Marxist-Leninist traditions.',
  [('The Soviet Union under Lenin and Stalin', 'S8b'),
   ('Mao\'s China and people\'s war', 'S9'),
   ('Yugoslavia: workers\' self-management, non-aligned', 'I058'),
   ('North Korea: self-reliance', 'I059'),
   ('Cuba and guerrilla struggle', 'I060')])

N('S8b', 'Can a socialist state use markets for a long time while building socialism (like China or Vietnam today)?',
  'Lenin\'s New Economic Policy used markets for a period. China and Vietnam call this a socialist market economy.',
  [('Yes', 'I051'), ('No', 'S8c')])

N('S8c', 'Did the Soviet Union abandon socialism after 1956 ("revisionism")?',
  'Anti-revisionists say Khrushchev\'s reforms after Stalin\'s death turned away from socialism.',
  [('Yes', 'S8d'), ('No', 'I051')])

N('S8d', 'Did Mao\'s China also abandon socialism?',
  'Enver Hoxha\'s Albania broke with China in 1978 and called it revisionist too.',
  [('Yes', 'I053'), ('No', 'I052')])

N('S9', 'Is "people\'s war" (a long guerrilla war based in the countryside) the path to revolution everywhere?',
  'Mao used it in China. Some Maoists think it applies in every country, rich or poor.',
  [('Yes, everywhere', 'S9b'), ('No, it fits some countries', 'I054')])

N('S9b', 'Are workers in rich countries mostly bought off by imperialism?',
  'Third-Worldists think the revolution will come from the poorer Global South, not from Western workers.',
  [('Yes', 'I057'), ('No', 'S9c')])

N('S9c', 'Should the leader\'s thought guide the party, as in Peru\'s Shining Path?',
  'Gonzaloism is the line of Abimael Guzmán ("Chairman Gonzalo").',
  [('Yes', 'I056'), ('No', 'I055')])

N('S10', 'What was the Soviet Union under Stalin?',
  'Trotskyists disagree about how to describe it.',
  [('A workers\' state that had degenerated under a bureaucracy', 'S11'),
   ('State capitalism: a new class society', 'I066'),
   ('A new bureaucratic class: "neither Washington nor Moscow"', 'I065'),
   ('I agree with Trotsky; the details matter less', 'I062')])

N('S11', 'How should revolutionaries build?',
  'Trotskyist groups split over tactics.',
  [('Independent revolutionary parties', 'I063'),
   ('Work inside the big workers\' parties (like Labour)', 'I067'),
   ('Join the new revolutionary movements of the day', 'I064'),
   ('Build mass parties in the Latin American way', 'I068'),
   ('Follow Posadas (nuclear war, socialist aliens)', 'I069')])

N('S12', 'How should workers organise?',
  'Left communists reject Leninist parties ruling the state, but disagree among themselves.',
  [('Mass action; the party guides but does not command', 'I070'),
   ('Workers\' councils only; parties are not needed', 'I071'),
   ('A strict party; no elections, no alliances', 'I072'),
   ('Abolish money and the state at once in the revolution', 'I073'),
   ('Refusing work, outside parties and unions', 'I079')])

N('W1', 'Which interests you most?',
  'These are schools of Marxist thought rather than parties.',
  [('Marx\'s own ideas, as he wrote them', 'I048'),
   ('How the ruling class wins people\'s consent through culture', 'I075'),
   ('Criticism of mass culture, psychology and reason', 'I076'),
   ('Class consciousness and Marxist philosophy', 'I074'),
   ('Freedom from alienation: Marx\'s humanism', 'I078'),
   ('Structures shape people more than people shape structures', 'I077'),
   ('Testing Marxism with modern analytic tools', 'I080')])

# ---------------------------------------------------------------- anarchism
N('A1', 'How should things be shared in a free society?',
  'All anarchists reject the state and capitalism. They disagree about how goods are shared and how to get there.',
  [('To each according to need, without money', 'A2'),
   ('To each according to their work, through workers\' collectives', 'I082'),
   ('End every hierarchy, starting with men over women', 'I090'),
   ('Back to nature: industry is the problem', 'A5'),
   ('Let people choose; no single model', 'I096')])

N('A2', 'How do we get there?',
  'Anarcho-communists agree on the goal but not on the road.',
  [('Free communes and mutual aid', 'I083'),
   ('Revolutionary unions and general strikes', 'I084'),
   ('Organised anarchist groups with a shared line', 'I085'),
   ('Uprisings now, without formal organisation', 'I087'),
   ('Free towns run by citizens\' assemblies', 'I092'),
   ('One federation for every kind of anarchist', 'I086'),
   ('Not through "the left": reject leftist organisation and work itself', 'I095')])

N('A5', 'Should we abandon farming and civilisation itself?',
  'Anarcho-primitivists want to return to hunting and gathering; green anarchists want ecological communities.',
  [('Yes', 'I094'), ('No', 'I093')])

# ---------------------------------------------------------------- religion
N('R1', 'Which religion?', 'Choose the faith that should guide the law.',
  [('Christianity', 'R2'), ('Islam', 'R3'), ('Judaism', 'R4'), ('Hinduism', 'R5'), ('Buddhism', 'R6')])

N('R2', 'What should a Christian state look like?',
  'These are the main forms of Christian rule.',
  [('A king ruling by the grace of God', 'M1'),
   ('Church and state in harmony, as in Orthodox Byzantium', 'I120'),
   ('The state under the Catholic Church', 'I114'),
   ('God\'s law from the Bible as the law of the land', 'I116'),
   ('A Christian nation: faith is the heart of national identity', 'I115'),
   ('No ruler but God: no state at all', 'I091')])

N('R3', 'What kind of Islamic state?',
  'These are the main forms of Islamic politics that want Islamic law.',
  [('Rule by Islamic scholars, as in Iran', 'I124'),
   ('One caliphate for all Muslims', 'R3b'),
   ('Islamic law through elections and a mass movement', 'I123'),
   ('Follow the first generations of Muslims strictly; stay out of party politics', 'I126')])

N('R3b', 'Should armed struggle be used to create it?',
  'Hizb ut-Tahrir rejects armed struggle; Salafi-jihadists use it.',
  [('Yes', 'I127'), ('No', 'I128')])

N('R4', 'Which comes closest?', 'The main Jewish religious currents in politics.',
  [('Settling the whole Land of Israel is a religious duty', 'R4b'),
   ('Living by the Torah in our communities comes first; the state is secondary', 'I130')])

N('R4b', 'Should non-Jews be removed from the land?',
  'Kahanism says yes; mainstream religious Zionism does not.',
  [('Yes', 'I131'), ('No', 'I129')])

N('R5', 'Which comes closest?', 'The two main Hindu political traditions.',
  [('India as a Hindu nation', 'I132'),
   ('Non-violence, truth and self-ruling villages', 'I133')])

N('R6', 'Which comes closest?', 'Buddhist politics can be national or reforming.',
  [('Protect the Buddhist nation and its majority', 'I135'),
   ('Use Buddhist ethics to change society', 'I136')])

N('R10', 'What does your faith lead you to in politics?', 'Choose the closest.',
  [('Fighting poverty, and capitalism itself', 'R11'),
   ('Defending family and community in a democracy', 'R12'),
   ('Changing society through non-violence and moral example', 'R13'),
   ('Defending my nation and my faith together', 'R14')])

N('R11', 'Which faith?', 'Each faith has its own socialist tradition.',
  [('Christianity', 'R11c'), ('Islam', 'I125'), ('Judaism', 'I138'), ('Hinduism', 'I139'), ('Buddhism', 'I134')])

N('R11c', 'Which comes closest?', 'The main Christian traditions on the left.',
  [('The Church on the side of the poor, using Marxist analysis', 'I117'),
   ('Socialism as the Christian way', 'I137'),
   ('Reform society by Christian ethics', 'I119'),
   ('Spread property as widely as possible, against big capital', 'I118')])

N('R12', 'Which comes closest?', 'Religious democratic traditions.',
  [('A Christian-inspired party in a democracy', 'I113'),
   ('A Muslim-inspired conservative party in a democracy', 'I122'),
   ('Bringing Islam together with modern science and democracy', 'I121')])

N('R13', 'Which comes closest?', 'Faith-based movements for non-violent change.',
  [('Gandhi: non-violence, truth, self-rule', 'I133'),
   ('Buddhist ethics in social action', 'I136'),
   ('Christian: love and non-violence; no state', 'I091'),
   ('Christian: reform society through the Gospel', 'I119')])

N('R14', 'Which faith?', 'Religious nationalism exists in several faiths.',
  [('Christianity', 'R14c'), ('Hinduism', 'I132'), ('Buddhism', 'I135'), ('Judaism', 'I129')])

N('R14c', 'Which comes closest?', 'Christian national traditions.',
  [('A Christian nation', 'I115'),
   ('Orthodox Church and state together', 'I120'),
   ('A monarch by the grace of God', 'M1')])

# ---------------------------------------------------------------- extras
F = ['Liberalism', 'Conservatism', 'Socialism', 'Anarchism', 'Fascism', 'Religious politics']
EXTRAS = [
    dict(id='green', q='Is protecting the environment one of your top priorities?',
         help='Climate, nature, pollution, animals.',
         options=[
             dict(label='Yes', mod={'Liberalism': 'green', 'Conservatism': 'green', 'Socialism': 'eco-socialist',
                                    'Anarchism': 'green', 'Fascism': 'eco-fascist', 'Religious politics': 'eco-theological'}),
             dict(label='Yes, and new technology will solve it', families=['Liberalism', 'Conservatism'], mod='ecomodernist'),
             dict(label='No')]),
    dict(id='women', q="Is equality for women one of your top priorities?",
         help='Equal pay, rights, safety and an end to discrimination against women.', families=F[:4] + ['Religious politics'],
         options=[
             dict(label="Yes, and women's oppression is rooted in class society", families=['Socialism'], mod='Marxist feminist'),
             dict(label='Yes', mod={'Liberalism': 'liberal feminist', 'Conservatism': 'conservative feminist',
                                    'Socialism': 'socialist feminist', 'Anarchism': 'anarcha-feminist',
                                    'Religious politics': 'religious feminist'}),
             dict(label='No')]),
    dict(id='lgbt', q='Is equality for LGBT people one of your top priorities?',
         help='Gay, lesbian, bisexual and trans people.', families=['Liberalism', 'Socialism', 'Anarchism'],
         options=[dict(label='Yes', mod='queer'), dict(label='No')]),
    dict(id='populist', q='Do you see politics as ordinary people against a corrupt elite?',
         help='Populists say the elite (politicians, media, big business) betrays the real people.',
         families=['Liberalism', 'Conservatism', 'Socialism'], skip=['I111'],
         options=[dict(label='Yes', mod={'Liberalism': 'populist', 'Conservatism': 'populist', 'Socialism': 'left-populist'}),
                  dict(label='No')]),
    dict(id='nation', q='Is your national identity central to your politics?',
         help='Your nation, its language, history and culture.', families=['Liberalism', 'Conservatism'],
         skip=['I034', 'I111', 'I033'],
         options=[dict(label='Yes', mod='nationalist'), dict(label='No')]),
    dict(id='antiimp', q='Is freeing nations from imperialism central to your politics?',
         help='Imperialism: rich powers dominating poorer countries, by war, debt or control of their resources.',
         families=['Socialism'], options=[dict(label='Yes', mod='anti-imperialist'), dict(label='No')]),
    dict(id='world', q='Should countries work together through global institutions?',
         help='For example the UN, international courts, or a world federation.', families=['Liberalism'],
         options=[dict(label='Yes, to spread democracy and human rights', mod='internationalist'),
                  dict(label='Yes, I am first a citizen of the world', mod='cosmopolitan'),
                  dict(label='No')]),
    dict(id='multi', q="Should the state protect the traditions of the country's different cultural groups?",
         help='For example language rights or recognition for minorities and immigrant communities.', families=['Liberalism'],
         options=[dict(label='Yes', mod='multiculturalist'), dict(label='No')]),
    dict(id='rural', q='Should small farmers and rural life be the backbone of the country?',
         help='Agrarians put the countryside and farming families at the centre.', families=['Conservatism', 'Socialism'],
         options=[dict(label='Yes', mod='agrarian'), dict(label='No')]),
    dict(id='faith', q='Is your faith an important part of your politics (without wanting religious law)?',
         help='For example Christian values guiding your vote.', families=['Conservatism'],
         options=[dict(label='Yes', mod='religious'), dict(label='No')]),
    dict(id='cyber', q='Should the economy be planned with computers and modern data?',
         help='Cybernetic socialism: computer planning instead of markets (e.g. Chile\'s Cybersyn, 1971–73).',
         families=['Socialism'], options=[dict(label='Yes', mod='cybernetic'), dict(label='No')]),
    dict(id='atheist', q='Should the state actively promote atheism?',
         help='Not just separating church and state, but teaching against religion.', families=['Socialism'],
         options=[dict(label='Yes', mod='state-atheist'), dict(label='No')]),
    dict(id='peace', q='Do you reject all violence, even in a revolution or a war of defence?',
         help='Pacifism: no violence under any circumstances.', families=['Liberalism', 'Socialism', 'Anarchism', 'Religious politics'],
         options=[dict(label='Yes', mod={'Liberalism': 'pacifist', 'Socialism': 'pacifist', 'Anarchism': 'anarcho-pacifist',
                                         'Religious politics': 'pacifist'}), dict(label='No')]),
    dict(id='indig', q='Is indigenous self-government central to your politics?',
         help='Indigenous peoples governing their own lands.', families=['Anarchism', 'Socialism'],
         options=[dict(label='Yes', mod='indigenist'), dict(label='No')]),
    dict(id='pan', q='Should your nation unite with related peoples into one bloc?',
         help='For example pan-European or pan-Slavic unity.', families=['Fascism'],
         options=[dict(label='Yes', mod='pan-nationalist'), dict(label='No')]),
]

# ---------------------------------------------------------------- checks + write
root = pathlib.Path(__file__).resolve().parents[1]
ideos = {i['id']: i for i in json.load(open(root / 'src/data/ideologies.json'))}
isres = lambda t: re.fullmatch(r'I\d{3}', t) is not None
for nid, n in NODES.items():
    for o in n['options']:
        t = o['to']
        assert (t in ideos) if isres(t) else (t in NODES), (nid, t)
seen, reached = set(), set()
def walk(n):
    if n in seen: return
    seen.add(n)
    for o in NODES[n]['options']:
        (reached.add(o['to']) if isres(o['to']) else walk(o['to']))
walk('T1')
missing = sorted(set(ideos) - reached)
unused = sorted(set(NODES) - seen)
print(f'{len(NODES)} questions, {len(reached)}/{len(ideos)} ideologies reachable')
if missing: print('MISSING:', [ideos[m]['name'] for m in missing])
if unused: print('UNUSED NODES:', unused)
# longest path
import functools
@functools.lru_cache(None)
def depth(n, stack=()):
    return 1 + max((0 if isres(o['to']) else depth(o['to'])) for o in NODES[n]['options'])
print('longest path:', depth('T1'))
json.dump(dict(root='T1', nodes=NODES, extras=EXTRAS), open(root / 'src/data/sorter.json', 'w'), ensure_ascii=False, indent=1)
