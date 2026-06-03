export function getSessionDurationMinutes(entryTime, exitTime) {
  if (!entryTime) return 0;
  const start = new Date(entryTime);
  const end = exitTime ? new Date(exitTime) : new Date();
  return Math.max(0, Math.round((end - start) / 60000));
}

export function sortTicketsNewestFirst(tickets) {
  return [...tickets].sort(
    (a, b) => new Date(b.entryTime) - new Date(a.entryTime)
  );
}

export function computeHistoryStats(tickets) {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  let totalDurationMinutes = 0;
  let sessionsThisMonth = 0;

  for (const ticket of tickets) {
    if (ticket.entryTime) {
      const entry = new Date(ticket.entryTime);
      if (entry >= monthStart) sessionsThisMonth += 1;
    }
    totalDurationMinutes += getSessionDurationMinutes(
      ticket.entryTime,
      ticket.exitTime
    );
  }

  return {
    totalSessions: tickets.length,
    totalDurationMinutes,
    sessionsThisMonth,
  };
}

export function formatTotalDuration(totalMinutes) {
  if (totalMinutes <= 0) return "0m";
  if (totalMinutes < 60) return `${totalMinutes}m`;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours >= 24) {
    const days = Math.floor(hours / 24);
    const remHours = hours % 24;
    return remHours
      ? `${days}d ${remHours}h`
      : minutes
        ? `${days}d ${minutes}m`
        : `${days}d`;
  }
  return minutes ? `${hours}h ${minutes}m` : `${hours}h`;
}
