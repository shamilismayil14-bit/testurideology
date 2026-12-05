// Foreign policy test: doctrine statements and conflicts, scored on six dimensions.
// Every dimension runs from -2 to +2 toward its first pole. Answers: -2..+2, or don't know (left out).

export type Dim = 'interv' | 'west' | 'multi' | 'force' | 'values' | 'antiimp'

export const DIMS: { id: Dim; poles: [string, string]; colours: [string, string]; about: string }[] = [
  { id: 'interv', poles: ['Interventionist', 'Non-interventionist'], colours: ['#C2410C', '#0E7490'], about: 'Should your country get involved in other countries\' conflicts?' },
  { id: 'west', poles: ['Western bloc', 'Anti-Western bloc'], colours: ['#1D4ED8', '#B91C1C'], about: 'Which side of today\'s great-power rivalry you lean to.' },
  { id: 'multi', poles: ['Multilateral', 'Sovereigntist'], colours: ['#0F766E', '#7C2D12'], about: 'Act through the UN, courts and treaties, or decide alone.' },
  { id: 'force', poles: ['Hawkish', 'Pacifist'], colours: ['#4D7C0F', '#38BDF8'], about: 'How willing you are to use military force.' },
  { id: 'values', poles: ['Idealist', 'Realist'], colours: ['#9333EA', '#475569'], about: 'Foreign policy for principles (democracy, human rights) or for national interest.' },
  { id: 'antiimp', poles: ['Anti-imperialist', 'Great-power order'], colours: ['#DC2626', '#A16207'], about: 'Oppose domination by any great power, or accept that great powers keep order and spheres of influence.' },
]

export interface Doctrine { kind: 'statement'; id: string; text: string; help: string; w: Partial<Record<Dim, number>> }
export interface Side { name: string; case: string; w: Partial<Record<Dim, number>> }
export interface Conflict { kind: 'conflict'; id: string; name: string; years: string; about: string; a: Side; b: Side; neither: Partial<Record<Dim, number>> }
export type ForeignItem = Doctrine | Conflict

export const DOCTRINES: Doctrine[] = [
  { kind: 'statement', id: 'd1', text: 'My country should be part of military alliances like NATO.', help: 'Alliances promise that members defend each other if one is attacked.', w: { west: 1.5, interv: 0.5, multi: 0.5 } },
  { kind: 'statement', id: 'd2', text: 'A country should only use force abroad with the approval of the UN Security Council.', help: 'Under the UN Charter, force is legal only in self-defence or with Security Council approval.', w: { multi: 2, interv: -0.5 } },
  { kind: 'statement', id: 'd3', text: 'Spreading democracy abroad can be worth a war.', help: 'For example removing a dictator by force so that elections can be held.', w: { values: 1, interv: 2, force: 1.5, antiimp: -1 } },
  { kind: 'statement', id: 'd4', text: 'Foreign policy should serve our national interest, not moral ideals.', help: 'Realists say states should look after their own security and wealth first.', w: { values: -2 } },
  { kind: 'statement', id: 'd5', text: 'Serious human rights abuses in another country justify sanctions against it.', help: 'Sanctions limit trade, money or travel to pressure a government.', w: { values: 1.5, interv: 0.5 } },
  { kind: 'statement', id: 'd6', text: 'My country should stay out of other countries\' wars.', help: 'No troops, no weapons and no taking sides.', w: { interv: -2, force: -0.5 } },
  { kind: 'statement', id: 'd7', text: 'War is never justified, even in self-defence.', help: 'This is the strict pacifist position.', w: { force: -2, interv: -0.5 } },
  { kind: 'statement', id: 'd8', text: 'A strong army is the best way to keep the peace.', help: 'The idea of deterrence: nobody attacks a country that can hit back hard.', w: { force: 2 } },
  { kind: 'statement', id: 'd9', text: 'The United States is the main threat to world peace.', help: '', w: { west: -2, antiimp: 1 } },
  { kind: 'statement', id: 'd10', text: 'Russia and China are the main threats to world peace.', help: '', w: { west: 2 } },
  { kind: 'statement', id: 'd11', text: 'Great powers should respect each other\'s spheres of influence.', help: 'A sphere of influence is a region where one great power expects the others to stay out, like Russia in its neighbourhood or the US in Latin America.', w: { antiimp: -2, values: -1 } },
  { kind: 'statement', id: 'd12', text: 'Western and Russian or Chinese domination of other countries should be opposed equally.', help: 'Some call this "neither Washington nor Moscow".', w: { antiimp: 2, values: 0.5 } },
  { kind: 'statement', id: 'd13', text: 'People living under foreign occupation have the right to armed resistance.', help: '', w: { antiimp: 1.5, force: 0.5 } },
  { kind: 'statement', id: 'd14', text: 'International courts should be able to put heads of state on trial.', help: 'Like the International Criminal Court in The Hague.', w: { multi: 2, values: 1 } },
  { kind: 'statement', id: 'd15', text: 'Economic sanctions mostly hurt ordinary people and should be avoided.', help: '', w: { interv: -1, values: -0.5, multi: -0.5 } },
  { kind: 'statement', id: 'd16', text: 'Countries defending themselves from an invasion should be sent weapons.', help: '', w: { interv: 1, force: 1, antiimp: 0.5 } },
  { kind: 'statement', id: 'd17', text: 'Nuclear weapons should be abolished everywhere.', help: '', w: { force: -1.5, multi: 1 } },
  { kind: 'statement', id: 'd18', text: 'Rich countries have a duty to give aid to poor countries.', help: '', w: { multi: 1, values: 1 } },
  { kind: 'statement', id: 'd19', text: 'My country should not take sides between the United States and China.', help: 'This is often called non-alignment.', w: { west: -0.5, antiimp: 1 } },
  { kind: 'statement', id: 'd20', text: 'Foreign military bases should be closed.', help: 'For example US bases in Europe, Asia and the Middle East, or Russian bases abroad.', w: { interv: -1.5, antiimp: 1.5, west: -0.5 } },
]

// Each side's case is told in its own terms, in a sentence or two. Choosing a side counts its weights in full;
// leaning toward it counts half. "Neither" counts the neither weights.
export const CONFLICTS: Conflict[] = [
  { kind: 'conflict', id: 'c1', name: 'Korean War', years: '1950–53', about: 'North Korea invaded the South; a US-led UN force and later China joined in.',
    a: { name: 'South Korea and the UN coalition', case: 'The North invaded without provocation, and the UN Security Council authorised a force to push it back.', w: { west: 1, multi: 0.5, force: 0.5 } },
    b: { name: 'North Korea and China', case: 'Korea was one nation divided by foreign powers; the North and China fought to unite it and keep US forces away from China\'s border.', w: { west: -1, antiimp: 0.5 } },
    neither: { force: -0.5 } },
  { kind: 'conflict', id: 'c2', name: 'Vietnam War', years: '1955–75', about: 'Communist North Vietnam and the Viet Cong fought South Vietnam and the United States.',
    a: { name: 'South Vietnam and the United States', case: 'They were defending an independent South from a communist takeover backed by the Soviet Union and China.', w: { west: 1, interv: 1, antiimp: -1, force: 0.5 } },
    b: { name: 'North Vietnam and the Viet Cong', case: 'They were finishing a war of independence against France and then the US, to reunite the country.', w: { west: -1, antiimp: 1.5 } },
    neither: { force: -0.5 } },
  { kind: 'conflict', id: 'c3', name: 'Suez Crisis', years: '1956', about: 'Egypt nationalised the Suez Canal; Britain, France and Israel invaded. The US and USSR forced them to withdraw.',
    a: { name: 'Britain, France and Israel', case: 'Egypt seized an international waterway and threatened Israel; they acted to secure the canal.', w: { antiimp: -1.5, interv: 1, multi: -1, force: 0.5 } },
    b: { name: 'Egypt', case: 'The canal was on Egyptian land; nationalising it was a sovereign right, and the invasion was colonial aggression.', w: { antiimp: 1.5, multi: 0.5 } },
    neither: {} },
  { kind: 'conflict', id: 'c4', name: 'Hungarian Revolution', years: '1956', about: 'Hungarians rose against their Soviet-backed government; Soviet troops crushed the uprising.',
    a: { name: 'The Hungarian revolutionaries', case: 'They wanted national independence, free elections and workers\' councils, and an end to Soviet control.', w: { antiimp: 1, west: 0.5, values: 1 } },
    b: { name: 'The Soviet intervention', case: 'Moscow said it was defending socialism from counter-revolution and keeping the Warsaw Pact together.', w: { west: -1, antiimp: -1.5, interv: 0.5 } },
    neither: {} },
  { kind: 'conflict', id: 'c5', name: 'Bay of Pigs invasion', years: '1961', about: 'Cuban exiles trained and armed by the CIA landed in Cuba to overthrow Fidel Castro and were defeated.',
    a: { name: 'The US-backed exiles', case: 'They wanted to free Cuba from a new dictatorship aligned with the Soviet Union.', w: { west: 1, interv: 1.5, antiimp: -1 } },
    b: { name: 'Castro\'s Cuba', case: 'Cuba was defending its revolution and sovereignty against an invasion organised by a foreign power.', w: { west: -1, antiimp: 1.5 } },
    neither: {} },
  { kind: 'conflict', id: 'c6', name: 'Soviet–Afghan War', years: '1979–89', about: 'The Soviet Union sent troops to support Afghanistan\'s communist government against mujahideen rebels backed by the US, Pakistan and Saudi Arabia.',
    a: { name: 'The Soviet Union and the Afghan government', case: 'They were defending a modernising government (land reform, women\'s education) from armed religious rebels.', w: { west: -1, interv: 0.5, antiimp: -0.5 } },
    b: { name: 'The mujahideen', case: 'They were resisting a foreign occupation and a government that had seized power in a coup.', w: { west: 0.5, antiimp: 1 } },
    neither: { force: -0.5 } },
  { kind: 'conflict', id: 'c7', name: 'Falklands War', years: '1982', about: 'Argentina\'s military government occupied the British-held Falkland Islands; Britain retook them.',
    a: { name: 'The United Kingdom', case: 'The islanders are British and wanted to stay British; Argentina invaded them.', w: { west: 0.5, force: 0.5, antiimp: -0.5 } },
    b: { name: 'Argentina', case: 'The Malvinas are Argentine territory taken by Britain in 1833, a colonial leftover.', w: { antiimp: 1, west: -0.5 } },
    neither: { force: -0.5 } },
  { kind: 'conflict', id: 'c8', name: 'Gulf War', years: '1990–91', about: 'Iraq invaded and annexed Kuwait; a US-led coalition authorised by the UN drove it out.',
    a: { name: 'The UN-backed coalition', case: 'One state had swallowed another; the UN authorised force to restore Kuwait\'s independence.', w: { multi: 1.5, force: 1, west: 0.5 } },
    b: { name: 'Iraq', case: 'Iraq called Kuwait a province split off by Britain, and accused it of stealing Iraqi oil.', w: { west: -1, multi: -0.5 } },
    neither: { force: -0.5 } },
  { kind: 'conflict', id: 'c9', name: 'NATO bombing of Yugoslavia (Kosovo)', years: '1999', about: 'NATO bombed Yugoslavia for 78 days, without a UN mandate, to stop the Serbian campaign in Kosovo.',
    a: { name: 'NATO and the Kosovo Albanians', case: 'Force was needed to stop ethnic cleansing when the UN was blocked.', w: { values: 1.5, interv: 1.5, west: 1, multi: -0.5 } },
    b: { name: 'Yugoslavia (Serbia)', case: 'Kosovo was part of Serbia, and NATO attacked a sovereign state without UN approval.', w: { west: -1, multi: 0.5, antiimp: 0.5 } },
    neither: { force: -0.5 } },
  { kind: 'conflict', id: 'c10', name: 'Iraq War', years: '2003–11', about: 'A US-led coalition invaded Iraq and overthrew Saddam Hussein, without UN Security Council approval.',
    a: { name: 'The US-led coalition', case: 'Saddam Hussein was a brutal dictator said to have weapons of mass destruction; removing him would bring democracy.', w: { interv: 2, west: 1, multi: -1.5, force: 1, values: 0.5 } },
    b: { name: 'Opponents of the invasion', case: 'The war was illegal, the weapons were not found, and it caused hundreds of thousands of deaths and regional chaos.', w: { interv: -1, multi: 1, antiimp: 1 } },
    neither: {} },
  { kind: 'conflict', id: 'c11', name: 'Libya intervention', years: '2011', about: 'During an uprising against Muammar Gaddafi, NATO enforced a UN-authorised no-fly zone and bombed his forces.',
    a: { name: 'The NATO-backed rebels', case: 'Gaddafi threatened a massacre in Benghazi; the UN authorised protecting civilians.', w: { interv: 1, values: 1, multi: 0.5, west: 0.5 } },
    b: { name: 'Gaddafi\'s government', case: 'NATO went beyond its mandate into regime change, leaving Libya in civil war.', w: { interv: -1, antiimp: 1, west: -0.5 } },
    neither: {} },
  { kind: 'conflict', id: 'c12', name: 'Syrian Civil War', years: '2011–24', about: 'Bashar al-Assad\'s government, backed by Russia and Iran, fought rebel groups backed by Turkey, Gulf states and the West. Assad fell in December 2024.',
    a: { name: 'Assad\'s government', case: 'A sovereign state was fighting armed groups, many of them jihadist and foreign-funded.', w: { west: -1, values: -0.5, antiimp: -0.5 } },
    b: { name: 'The opposition', case: 'People rose against a dictatorship that answered peaceful protest with mass killing.', w: { west: 0.5, values: 1 } },
    neither: { force: -0.5 } },
  { kind: 'conflict', id: 'c13', name: 'Russia–Ukraine war', years: '2022–', about: 'Russia launched a full-scale invasion of Ukraine in February 2022.',
    a: { name: 'Ukraine', case: 'Ukraine is defending its independence and borders against an invasion, as the UN Charter allows.', w: { west: 1.5, antiimp: 1, multi: 0.5 } },
    b: { name: 'Russia', case: 'Russia says NATO expansion threatened it and that it protects Russian speakers in Ukraine\'s east.', w: { west: -1.5, antiimp: -1 } },
    neither: { force: -1, interv: -0.5 } },
  { kind: 'conflict', id: 'c14', name: 'Gaza war', years: '2023–', about: 'After the Hamas-led attack on Israel of 7 October 2023, Israel launched a war in Gaza with very high Palestinian casualties.',
    a: { name: 'Israel', case: 'Israel says it is defending itself after the deadliest attack in its history and fighting to free hostages and destroy Hamas.', w: { west: 1, antiimp: -1, force: 0.5 } },
    b: { name: 'The Palestinians', case: 'Palestinians say they are resisting decades of occupation and blockade, and that the war is collective punishment.', w: { antiimp: 1.5, west: -0.5 } },
    neither: { force: -0.5 } },
  { kind: 'conflict', id: 'c15', name: 'War with Iran', years: '2026–', about: 'In 2026 the United States and Israel went to war with Iran; strikes killed Supreme Leader Ali Khamenei.',
    a: { name: 'The United States and Israel', case: 'They say Iran was close to a nuclear weapon and arms groups across the region.', w: { west: 1.5, interv: 1.5, multi: -1, force: 1 } },
    b: { name: 'Iran', case: 'Iran says it was attacked without UN approval and is defending its sovereignty.', w: { west: -1.5, antiimp: 1 } },
    neither: { force: -0.5, interv: -0.5 } },
  { kind: 'conflict', id: 'c16', name: 'US seizure of Nicolás Maduro', years: '2026', about: 'In January 2026 a US military operation seized Venezuela\'s president Nicolás Maduro; his vice-president Delcy Rodríguez took over.',
    a: { name: 'The US operation', case: 'Supporters say Maduro had stolen the 2024 election and ran a criminal government.', w: { interv: 2, west: 1, antiimp: -1.5, multi: -1 } },
    b: { name: 'Venezuela\'s government', case: 'Opponents say it was an illegal attack on a sovereign country to control its oil.', w: { antiimp: 1.5, west: -1, multi: 0.5 } },
    neither: {} },
  { kind: 'conflict', id: 'c17', name: 'Sudanese civil war', years: '2023–', about: 'Sudan\'s army and the paramilitary Rapid Support Forces have been at war since April 2023, causing one of the world\'s worst humanitarian crises.',
    a: { name: 'The Sudanese Armed Forces', case: 'The army says it is the legitimate state defending the country from a rebel militia.', w: { force: 0.5 } },
    b: { name: 'The Rapid Support Forces', case: 'The RSF says it is fighting the old Islamist-military elite.', w: { force: 0.5 } },
    neither: { force: -0.5, multi: 0.5 } },
]

export const ITEMS: ForeignItem[] = [...DOCTRINES, ...CONFLICTS]

// Result types: a position on each dimension, in DIMS order
export const TYPES: { id: string; name: string; v: number[]; desc: string }[] = [
  { id: 'libint', name: 'Liberal internationalist', v: [1, 1, 2, 0.5, 1.5, 0], desc: 'You want a rules-based world: international law, institutions like the UN and alliances of democracies, with force as a last resort for human rights.' },
  { id: 'neocon', name: 'Neoconservative', v: [2, 2, -1, 2, 1, -1], desc: 'You favour a strong Western-led order, defended and spread by military power, even without international approval.' },
  { id: 'realist', name: 'Realist', v: [0, 0.5, -0.5, 1, -2, -1], desc: 'You see a world of competing powers. Foreign policy should serve the national interest and balance power, not chase ideals.' },
  { id: 'nonint', name: 'Non-interventionist', v: [-2, 0, -1.5, 0, -0.5, 0.5], desc: 'You want your country to stay out of other countries\' wars and alliances and look after itself.' },
  { id: 'campist', name: 'Campist', v: [0, -2, -0.5, 1, -1, 1], desc: 'You see the US-led West as the main problem and side with the states that oppose it.' },
  { id: 'thirdcamp', name: 'Neither Washington nor Moscow', v: [-0.5, 0, 0.5, 0, 1.5, 2], desc: 'You oppose every great power\'s domination equally and side with peoples, not states.' },
  { id: 'nonaligned', name: 'Non-aligned', v: [-1, -0.5, 1, 0, 0, 1.5], desc: 'You want independence from both blocs, sovereignty for every nation and a fairer world order for the Global South.' },
  { id: 'pacifist', name: 'Pacifist', v: [-1.5, 0, 1, -2, 1.5, 1], desc: 'You reject war and the arms race, and want conflicts settled by negotiation, law and disarmament.' },
]
