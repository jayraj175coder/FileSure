export interface CinSegment {
  key: string;
  code: string;
  label: string;
  meaning: string;
  tone: string;
}

const STATE_CODES: Record<string, string> = {
  AP: 'Andhra Pradesh',
  AR: 'Arunachal Pradesh',
  AS: 'Assam',
  BR: 'Bihar',
  CG: 'Chhattisgarh',
  CH: 'Chandigarh',
  CT: 'Chhattisgarh',
  DD: 'Daman & Diu',
  DL: 'Delhi',
  DN: 'Dadra & Nagar Haveli',
  GA: 'Goa',
  GJ: 'Gujarat',
  HP: 'Himachal Pradesh',
  HR: 'Haryana',
  JH: 'Jharkhand',
  JK: 'Jammu & Kashmir',
  KA: 'Karnataka',
  KL: 'Kerala',
  LA: 'Ladakh',
  LD: 'Lakshadweep',
  MH: 'Maharashtra',
  ML: 'Meghalaya',
  MN: 'Manipur',
  MP: 'Madhya Pradesh',
  MZ: 'Mizoram',
  NL: 'Nagaland',
  OR: 'Odisha',
  OD: 'Odisha',
  PB: 'Punjab',
  PY: 'Puducherry',
  RJ: 'Rajasthan',
  SK: 'Sikkim',
  TG: 'Telangana',
  TN: 'Tamil Nadu',
  TR: 'Tripura',
  TS: 'Telangana',
  UK: 'Uttarakhand',
  UP: 'Uttar Pradesh',
  UR: 'Uttarakhand',
  WB: 'West Bengal',
};

const ENTITY_TYPES: Record<string, string> = {
  PTC: 'Private Limited',
  PLC: 'Public Limited',
  OPC: 'One Person Company',
  FLC: 'Foreign Company',
  FTC: 'Foreign Subsidiary',
  GOI: 'Government Company',
  NPL: 'Section 8 / Not-for-Profit',
  SGC: 'State Govt. Company',
  GAP: 'General Assoc. / Public',
  GAT: 'General Assoc. / Private',
  ULT: 'Unlimited Company',
};

/**
 * Decodes a standard 21-character Indian CIN into 6 labeled segments.
 * Returns null if the identifier is not a standard CIN (e.g., LLPIN).
 */
export function decodeCin(rawCin: string): CinSegment[] | null {
  const cin = rawCin.trim().toUpperCase();
  const match = cin.match(/^([LU])(\d{5})([A-Z]{2})(\d{4})([A-Z]{3})(\d{6})$/);
  if (!match) return null;

  const [, listing, nic, stateCode, year, entityType, seq] = match;

  return [
    {
      key: 'listing',
      code: listing,
      label: 'Listing',
      meaning: listing === 'L' ? 'Listed' : 'Unlisted',
      tone: 'border-indigo-200 bg-indigo-50 text-indigo-900',
    },
    {
      key: 'nic',
      code: nic,
      label: 'NIC Code',
      meaning: 'Industry class',
      tone: 'border-slate-200 bg-slate-50 text-slate-800',
    },
    {
      key: 'state',
      code: stateCode,
      label: 'State',
      meaning: STATE_CODES[stateCode] ?? 'India',
      tone: 'border-sky-200 bg-sky-50 text-sky-900',
    },
    {
      key: 'year',
      code: year,
      label: 'Inc. Year',
      meaning: `Est. ${year}`,
      tone: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    },
    {
      key: 'type',
      code: entityType,
      label: 'Class',
      meaning: ENTITY_TYPES[entityType] ?? 'Company',
      tone: 'border-amber-200 bg-amber-50 text-amber-950',
    },
    {
      key: 'seq',
      code: seq,
      label: 'RoC No.',
      meaning: 'Registry ID',
      tone: 'border-violet-200 bg-violet-50 text-violet-900',
    },
  ];
}
