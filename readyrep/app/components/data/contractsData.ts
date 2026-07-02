// export const contracts = Array.from({ length: 120 }, (_, i) => {
//   const statuses = ["ACTIVE", "EXPIRING", "EXPIRED"] as const;

//   return {
//     id: 2450 + i,
//     type: ["Fixed", "Load Following", "Block and Index"][i % 3],
//     meterCount: Math.floor(Math.random() * 5) + 1,
//     amendments: Math.floor(Math.random() * 3),
//     status: statuses[i % 3],
//     startDate: "1/1/2025",
//     endDate: "1/1/2027",
//     documents: [],
//   };
// });

// Client-side mutable status overrides (persists across route navigations in the same session)
const _statusOverrides = new Map<number, string>();

export function overrideContractStatus(id: number, status: string): void {
  _statusOverrides.set(id, status);
}

export function getEffectiveStatus(id: number, defaultStatus: string): string {
  return _statusOverrides.get(id) ?? defaultStatus;
}

export type Contract = {
  id: number;
  type: string;
  meterCount: number;
  amendments: number;
  status: string;
  startDate: string;
  endDate: string;
  documents?: { name: string; type: string; signedDate: string }[];
  term?: string;
  daysRemaining?: number;
  utility?: string;
  usage?: number[];
  temperature?: number[];
};

export const contracts: Contract[] = Array.from({ length: 50 }, (_, i) => {
  const id = 2400 + i;

  return {
    id,
    type: ["Fixed", "Load Following", "Block and Index"][i % 3],
    meterCount: (i % 5) + 1,
    amendments: i % 3,
    status: ["ACTIVE", "EXPIRING", "EXPIRED"][i % 3],
    startDate: "8/1/2024",
    endDate: "8/1/2026",

    documents: [
      {
        name: `Contract Agreement #${id}`,
        type: "Agreement",
        signedDate: "8/1/2024",
      },
      {
        name: `Meter Addendum #${id}`,
        type: "Amendment",
        signedDate: "9/15/2024",
      },
      {
        name: `Letter of Authorization #${id}`,
        type: "Authorization",
        signedDate: "10/10/2024",
      },
    ],

    // ✅ extra details
    term: "36 Month",
    daysRemaining: 30 + i,
    utility: "--",

    // ✅ chart dummy data (31 days)
    usage: Array.from({ length: 31 }, () =>
      Math.floor(Math.random() * 8 + 5)
    ),

    temperature: Array.from({ length: 31 }, () =>
      Math.floor(Math.random() * 30 + 60)
    ),
  };
});