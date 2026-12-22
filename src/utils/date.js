// Every date and time uses the phone's own time zone, so days and clock times always agree.
const day = new Intl.DateTimeFormat("en-CA");
export const dayKey = (d) => day.format(new Date(d));
export const clock = (d) =>
  new Date(d).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
export const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
export const durationMinutes = (a, b) => Math.round((new Date(b) - new Date(a)) / 60000);
export function formatMinutes(m) {
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  if (h >= 48) return `${Math.floor(h / 24)} days`;
  return m % 60 ? `${h}h ${m % 60}m` : `${h}h`;
}

const MAX_MINUTES = 240;

// Turns form values into a record, or an error the person can act on.
export function checkSession({ amount, date, start, end }, now) {
  if (!amount || !date || !start || !end) return { error: "Fill in the times and the amount." };
  if (!(Number(amount) > 0)) return { error: "The amount must be more than 0 ml." };
  const startTime = new Date(`${date}T${start}`);
  let endTime = new Date(`${date}T${end}`);
  if (endTime.getTime() === startTime.getTime())
    return { error: "Start and end are the same time." };
  if (endTime < startTime) endTime = addDays(endTime, 1); // passed midnight
  const mins = durationMinutes(startTime, endTime);
  if (mins > MAX_MINUTES)
    return { error: `Those times make a ${formatMinutes(mins)} session. Check start and end.` };
  if (endTime > now) return { error: "That session ends in the future. Check the date and times." };
  return { value: { amount: Number(amount), startTime, endTime } };
}
