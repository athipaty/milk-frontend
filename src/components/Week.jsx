import { addDays, dayKey } from "../utils/date";

export default function Week({ records, now }) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(now, i - 6);
    const key = dayKey(d);
    const ml = records
      .filter((r) => dayKey(r.startTime) === key)
      .reduce((s, r) => s + Number(r.amount), 0);
    return { key, ml, label: i === 6 ? "Today" : d.toLocaleDateString("en-GB", { weekday: "short" }) };
  });
  const max = Math.max(...days.map((d) => d.ml), 1);
  return (
    <section className="bg-white rounded-3xl p-5">
      <h2 className="font-bold text-slate-800 mb-3">Last 7 days, ml per day</h2>
      <div className="flex gap-2">
        {days.map((d, i) => (
          <div key={d.key} className="flex-1 min-w-0 text-center">
            <div className="h-28 flex flex-col justify-end">
              <span className="text-xs font-semibold text-slate-600 tabular-nums">{d.ml || ""}</span>
              <div
                className={`rounded-t-md ${i === 6 ? "bg-blue-600" : "bg-blue-200"}`}
                style={{ height: `${Math.max((d.ml / max) * 80, 3)}%` }}
              />
            </div>
            <span className={`text-xs ${i === 6 ? "font-bold text-blue-700" : "text-slate-500"}`}>{d.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
