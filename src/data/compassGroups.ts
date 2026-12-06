// Ideologies that land close together on the compass are shown as one named group, so dots don't pile up.
// Every ideology is in exactly one group (checked by compassGroups.test.ts). Positions are worked out from members.
export interface CGroup { id: string; name: string; members: string[] }

export const COMPASS_GROUPS: CGroup[] = [
  { id: 'ml', name: 'Marxism-Leninism and Maoism', members: ['I051', 'I052', 'I053', 'I054', 'I055', 'I056', 'I057', 'I058', 'I059', 'I060'] },
  { id: 'trot', name: 'Trotskyism and classical Marxism', members: ['I048', 'I049', 'I050', 'I062', 'I063', 'I064', 'I065', 'I066', 'I067', 'I068', 'I069', 'I072'] },
  { id: 'council', name: 'Council communism and Western Marxism', members: ['I047', 'I061', 'I070', 'I071', 'I073', 'I074', 'I075', 'I076', 'I077', 'I078', 'I079'] },
  { id: 'demsoc', name: 'Democratic and market socialism', members: ['I038', 'I039', 'I040', 'I041', 'I042', 'I043', 'I044', 'I046', 'I080'] },
  { id: 'ethsoc', name: 'Christian and ethical socialism', members: ['I045', 'I117', 'I119', 'I133', 'I136', 'I137', 'I139'] },
  { id: 'patsoc', name: 'Patriotic socialism', members: ['I140'] },
  { id: 'faithsoc', name: 'Faith-based socialism', members: ['I125', 'I134', 'I138'] },
  { id: 'anarcom', name: 'Social anarchism', members: ['I082', 'I083', 'I084', 'I085', 'I086', 'I087', 'I090', 'I091', 'I092', 'I093', 'I094', 'I095', 'I096'] },
  { id: 'anarind', name: 'Individualist anarchism and mutualism', members: ['I081', 'I088', 'I089'] },
  { id: 'socdem', name: 'Social democracy and the liberal centre', members: ['I002', 'I004', 'I010', 'I011', 'I013', 'I015', 'I016'] },
  { id: 'cdem', name: 'Christian and Muslim democracy', members: ['I113', 'I121'] },
  { id: 'lib', name: 'Classical liberalism and libertarianism', members: ['I001', 'I003', 'I005', 'I006', 'I007', 'I008', 'I009', 'I012', 'I014'] },
  { id: 'natcon', name: 'National and populist conservatism', members: ['I028', 'I030', 'I031', 'I032', 'I034', 'I035', 'I111'] },
  { id: 'mon', name: 'Monarchism and traditional conservatism', members: ['I017', 'I018', 'I019', 'I020', 'I021', 'I022', 'I023', 'I024', 'I025', 'I026', 'I027', 'I029', 'I033', 'I036', 'I037'] },
  { id: 'theo', name: 'Theocracy and religious nationalism', members: ['I114', 'I115', 'I116', 'I118', 'I120', 'I122', 'I123', 'I124', 'I126', 'I127', 'I128', 'I129', 'I130', 'I131', 'I132', 'I135'] },
  { id: 'strass', name: 'Strasserism and National Bolshevism', members: ['I099', 'I108'] },
  { id: 'fasc', name: 'Fascism and national socialism', members: ['I097', 'I098', 'I100', 'I101', 'I102', 'I103', 'I104', 'I105', 'I106', 'I107', 'I109', 'I110', 'I112'] },
]
