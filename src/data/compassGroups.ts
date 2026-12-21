// Ideologies shown as groups on the compass, as the user listed them (21 Dec 2026).
// Every ideology is either in exactly one group or in LEFT_OUT (checked by compassGroups.test.ts).
export interface CGroup { id: string; name: string; members: string[] }

export const COMPASS_GROUPS: CGroup[] = [
  { id: 'ml', name: 'Marxism-Leninism', members: ['I051', 'I052', 'I053', 'I054', 'I055', 'I056', 'I057', 'I058', 'I059', 'I060'] },
  { id: 'leftcom', name: 'Left communism', members: ['I061', 'I070', 'I071', 'I072', 'I073', 'I079', 'I074', 'I075', 'I076', 'I077', 'I078'] },
  { id: 'demsoc', name: 'Democratic and market socialism', members: ['I039', 'I040', 'I041', 'I042', 'I043', 'I046', 'I047', 'I080'] },
  { id: 'socdem', name: 'Social democracy', members: ['I015'] },
  { id: 'tp', name: 'Third Position', members: ['I099', 'I107', 'I108'] },
  { id: 'centre', name: 'Centrism', members: ['I010', 'I013', 'I016'] },
  { id: 'ethsoc', name: 'Christian, ethical and utopian socialism', members: ['I038', 'I044', 'I045', 'I117', 'I119', 'I125', 'I133', 'I134', 'I136', 'I137', 'I138', 'I139'] },
  { id: 'socanar', name: 'Social anarchism', members: ['I082', 'I083', 'I084', 'I085', 'I086', 'I087', 'I090', 'I092', 'I096'] },
  { id: 'anar', name: 'Other anarchism', members: ['I081', 'I088', 'I089', 'I091', 'I093', 'I094', 'I095'] },
  { id: 'fasc', name: 'Fascism and Nazism', members: ['I097', 'I098', 'I100', 'I101', 'I102', 'I103', 'I104', 'I105', 'I106', 'I109', 'I110', 'I112'] },
  { id: 'mon', name: 'Monarchism and feudalism', members: ['I018', 'I019', 'I020', 'I021', 'I022', 'I023', 'I024', 'I025', 'I026', 'I027', 'I036', 'I037'] },
  { id: 'libt', name: 'Libertarianism', members: ['I006', 'I007', 'I011', 'I014'] },
  { id: 'paleo', name: 'Paleolibertarianism and anarcho-capitalism', members: ['I008', 'I009'] },
  { id: 'lib', name: 'Liberalism', members: ['I001', 'I002', 'I003', 'I004', 'I005', 'I012'] },
  { id: 'con', name: 'Conservatism', members: ['I017', 'I028', 'I029', 'I030', 'I031', 'I032', 'I033', 'I034', 'I035', 'I111'] },
  { id: 'theo', name: 'Theocracy and religious nationalism', members: ['I114', 'I115', 'I116', 'I120', 'I123', 'I124', 'I126', 'I127', 'I128', 'I129', 'I130', 'I131', 'I132', 'I135'] },
  { id: 'reldem', name: 'Religious democracy', members: ['I113', 'I118', 'I121', 'I122'] },
]

/** Not shown on the compass, by the user's choice: Trotskyism and its offshoots, classical and Austro-Marxism,
 *  orthodox (Kautskyan) Marxism, and patriotic socialism. They stay in the library. */
export const LEFT_OUT = ['I048', 'I049', 'I050', 'I062', 'I063', 'I064', 'I065', 'I066', 'I067', 'I068', 'I069', 'I140']
