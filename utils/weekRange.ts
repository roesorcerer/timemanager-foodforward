export const getCurrentWeekRange = (): { startDate: string; endDate: string; label: string } => {
  const now = new Date();
  const start = new Date(now);
  start.setDate(start.getDate() - start.getDay() + 1); // Monday

  const end = new Date(start);
  end.setDate(start.getDate() + 6); // Sunday

  const formatDate = (date: Date): string => date.toISOString().split('T')[0];
  const startDate = formatDate(start);
  const endDate = formatDate(end);

  const label = `Week of ${start.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric'
  })} to ${end.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric'
  })}`;

  return { startDate, endDate, label };
};
