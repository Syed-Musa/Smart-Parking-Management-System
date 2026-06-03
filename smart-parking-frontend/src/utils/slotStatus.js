export const SLOT_STATUS = {
  AVAILABLE: "AVAILABLE",
  OCCUPIED: "OCCUPIED",
  RESERVED: "RESERVED",
  MAINTENANCE: "MAINTENANCE",
};

export const SLOT_FILTER_ALL = "ALL";

export const SLOT_STATUS_CONFIG = {
  [SLOT_STATUS.AVAILABLE]: {
    label: "Available",
    shortLabel: "Free",
    description: "Ready for immediate parking",
    filterLabel: "Available",
    cardClass:
      "border-emerald-500/45 bg-emerald-500/12 hover:border-emerald-400/80 hover:bg-emerald-500/20 hover:shadow-emerald-500/25",
    dotClass: "bg-emerald-500",
    badgeClass: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 ring-emerald-500/30",
    textClass: "text-emerald-700 dark:text-emerald-400",
    glowClass: "from-emerald-500/25",
  },
  [SLOT_STATUS.OCCUPIED]: {
    label: "Occupied",
    shortLabel: "Busy",
    description: "Vehicle currently parked in this bay",
    filterLabel: "Occupied",
    cardClass:
      "border-rose-500/45 bg-rose-500/12 hover:border-rose-400/80 hover:bg-rose-500/20 hover:shadow-rose-500/25",
    dotClass: "bg-rose-500",
    badgeClass: "bg-rose-500/15 text-rose-700 dark:text-rose-400 ring-rose-500/30",
    textClass: "text-rose-700 dark:text-rose-400",
    glowClass: "from-rose-500/25",
  },
  [SLOT_STATUS.RESERVED]: {
    label: "Reserved",
    shortLabel: "Held",
    description: "Held for an upcoming booking",
    filterLabel: "Reserved",
    cardClass:
      "border-purple-500/45 bg-purple-500/12 hover:border-purple-400/80 hover:bg-purple-500/20 hover:shadow-purple-500/25",
    dotClass: "bg-purple-500",
    badgeClass: "bg-purple-500/15 text-purple-700 dark:text-purple-400 ring-purple-500/30",
    textClass: "text-purple-700 dark:text-purple-400",
    glowClass: "from-purple-500/25",
  },
  [SLOT_STATUS.MAINTENANCE]: {
    label: "Maintenance",
    shortLabel: "Service",
    description: "Temporarily out of service",
    filterLabel: "Maintenance",
    cardClass:
      "border-slate-500/45 bg-slate-500/12 hover:border-slate-400/80 hover:bg-slate-500/20 hover:shadow-slate-500/20",
    dotClass: "bg-slate-500",
    badgeClass: "bg-slate-500/15 text-slate-700 dark:text-slate-400 ring-slate-500/30",
    textClass: "text-slate-600 dark:text-slate-400",
    glowClass: "from-slate-500/20",
  },
};

/** Primary filter tabs (AVAILABLE · OCCUPIED · RESERVED) */
export const FILTER_TABS = [
  { id: SLOT_FILTER_ALL, label: "All bays" },
  { id: SLOT_STATUS.AVAILABLE, label: "Available" },
  { id: SLOT_STATUS.OCCUPIED, label: "Occupied" },
  { id: SLOT_STATUS.RESERVED, label: "Reserved" },
];

export function getSlotStatusConfig(status) {
  return (
    SLOT_STATUS_CONFIG[status] ?? SLOT_STATUS_CONFIG[SLOT_STATUS.AVAILABLE]
  );
}

export function countSlotsByStatus(slots) {
  return slots.reduce(
    (acc, slot) => {
      const key = slot.status ?? SLOT_STATUS.AVAILABLE;
      if (acc[key] !== undefined) acc[key] += 1;
      acc.total += 1;
      return acc;
    },
    {
      AVAILABLE: 0,
      OCCUPIED: 0,
      RESERVED: 0,
      MAINTENANCE: 0,
      total: 0,
    }
  );
}

export function filterSlotsByStatus(slots, filter) {
  if (!filter || filter === SLOT_FILTER_ALL) return slots;
  return slots.filter((slot) => slot.status === filter);
}
