export function isToday(isoString) {
  if (!isoString) return false;
  const date = new Date(isoString);
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

export function getTodaySessions(sessions) {
  return sessions
    .filter((s) => isToday(s.entryTime))
    .sort((a, b) => new Date(b.entryTime) - new Date(a.entryTime));
}
