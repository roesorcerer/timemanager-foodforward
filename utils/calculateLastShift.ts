export interface ShiftDetails {
  shiftDate: string;
  durationHours: number;
  total: number; // this can be used if needed, but we'll compute total separately
}

export function calculateLastShiftFromLogs(
  clockLogs: Array<{ type: "in" | "out"; timestamp: string }>
): ShiftDetails {
  let lastShift: { inTime: Date; outTime: Date } | null = null;
  let lastIn: Date | null = null;
  
  // Iterate through the logs in order.
  // (Assumes logs are in chronological order.)
  for (let log of clockLogs) {
    if (log.type === "in") {
      lastIn = new Date(log.timestamp);
    } else if (log.type === "out" && lastIn) {
      // When we hit an "out", pair it with the last "in"
      lastShift = { inTime: lastIn, outTime: new Date(log.timestamp) };
      lastIn = null; // Reset for next pairing
    }
  }
  
  if (lastShift) {
    const durationHours =
      (lastShift.outTime.getTime() - lastShift.inTime.getTime()) / (1000 * 60 * 60);
    return {
      shiftDate: lastShift.inTime.toLocaleDateString(),
      durationHours,
      total: 0,
    };
  }
  
  return { shiftDate: "N/A", durationHours: 0, total: 0 };
}

export function calculateTotalHoursFromLogs(
  clockLogs: Array<{ type: "in" | "out"; timestamp: string }>
): number {
  let total = 0;
  let lastIn: Date | null = null;

  // Iterate over each log entry.
  for (const log of clockLogs) {
    if (log.type === "in") {
      lastIn = new Date(log.timestamp);
    } else if (log.type === "out" && lastIn) {
      const outTime = new Date(log.timestamp);
      const sessionHours = (outTime.getTime() - lastIn.getTime()) / (1000 * 60 * 60);
      total += sessionHours;
      lastIn = null; // reset for next pair
    }
  }

  return total;
}

