import { dayKey, durationMinutes, formatMinutes } from "../utils/date";

export default function Summary({ records, now }) {
  const today = records?.filter((r) => dayKey(r.startTime) === dayKey(now)) ?? [];
  const total = today.reduce((s, r) => s + Number(r.amount), 0);
  const last = records?.[0];
  const n = today.length;
  const mins = today.reduce((s, r) => s + durationMinutes(r.startTime, r.endTime), 0);
  const stats = [
    [n, n === 1 ? "session" : "sessions"],
    [n ? `${Math.round(total / n)} ml` : "–", "average"],
    [n ? `${Math.round(mins / n)} min` : "–", "avg length"],
  ];
  return (
    <section className="bg-blue-600 text-white rounded-3xl p-5">
      <div className="flex justify-between items-end gap-3">
        <div>
          <p className="text-sm text-blue-100">Today</p>
          <p className="text-5xl font-extrabold tracking-tight tabular-nums">
            {records ? total : "–"}<span className="text-xl font-semibold text-blue-200 ml-1">ml</span>
          </p>
        </div>
        {last && (
          <div className="text-right">
            <p className="text-sm text-blue-100">Last session</p>
            <p className="text-lg font-bold">
              {formatMinutes(Math.max(0, durationMinutes(last.endTime, now)))} ago
            </p>
          </div>
        )}
      </div>
      {records && (
        <div className="grid grid-cols-3 mt-4 pt-3 border-t border-blue-400/60">
          {stats.map(([v, l]) => (
            <p key={l} className="text-sm text-blue-100">
              <b className="block text-base text-white tabular-nums">{v}</b>{l}
            </p>
          ))}
        </div>
      )}
    </section>
  );
}
