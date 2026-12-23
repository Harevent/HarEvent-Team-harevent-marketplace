export const AVAILABILITY_STORAGE_KEY = "harevent_vendor_availability";

export const CALENDAR_STATE_LABELS = {
  booked: "Booked",
  blocked: "Blocked",
  available: "Available",
};

export function getNextThreeMonths() {
  const now = new Date();
  const baseYear = now.getFullYear();
  const baseMonth = now.getMonth();

  return [0, 1, 2].map((offset) => {
    const date = new Date(baseYear, baseMonth + offset, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

    return {
      key,
      year: date.getFullYear(),
      monthIndex: date.getMonth(),
      label: date.toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric",
      }),
      shortLabel: date.toLocaleDateString("en-IN", {
        month: "short",
        year: "numeric",
      }),
    };
  });
}

export function getMonthGrid(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1).getDay();
  const totalDays = new Date(year, monthIndex + 1, 0).getDate();
  const cells = [];

  for (let i = 0; i < firstDay; i += 1) cells.push(null);
  for (let day = 1; day <= totalDays; day += 1) cells.push(day);

  return cells;
}

export function createInitialCalendarMap(months) {
  return {
    [months[0].key]: {
      9: { state: "booked", note: "Anniversary Dinner — Mumbai" },
      18: { state: "booked", note: "Deshmukh Wedding Mandap — Pune" },
      22: { state: "blocked", note: "Warehouse inventory check" },
    },
    [months[1].key]: {
      9: { state: "booked", note: "Nair 25th Anniversary (booked)" },
      14: { state: "blocked", note: "Team holiday" },
    },
    [months[2].key]: {
      6: { state: "booked", note: "Kulkarni Reception Decor" },
    },
  };
}

export function readAvailabilityMap(months) {
  try {
    const raw = localStorage.getItem(AVAILABILITY_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;

    if (parsed && typeof parsed === "object") {
      return parsed;
    }
  } catch {
    // Fall through to the seeded calendar when storage is unavailable.
  }

  return createInitialCalendarMap(months);
}

export function writeAvailabilityMap(map) {
  try {
    localStorage.setItem(AVAILABILITY_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage failures so the dashboard keeps working.
  }
}
