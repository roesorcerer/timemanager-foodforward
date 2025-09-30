export const getCurrentWeekRange = () => {
  const now = new Date(); 
  const day = now.getDay(); 
  const start = new Date(now);
  start.setDate(start.getDate() - day + 1); 
  const end = new Date(start);
  end.setDate(start.getDate() + 6); 

  const format = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  return {
    startDate: format(start),
    endDate: format(end),
    label: `Week of ${start.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} to ${end.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`
  };
};
