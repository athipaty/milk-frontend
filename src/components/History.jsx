import { useState } from "react";
import { addDays, clock, dayKey, durationMinutes, formatMinutes } from "../utils/date";

const PAGE = 3;

export default function History({ records, now, onEdit }) {
  const [shown, setShown] = useState(PAGE);
  const byDay = {};
  for (const r of records) (byDay[dayKey(r.startTime)] ??= []).push(r);
  const days = Object.entries(byDay);
  const name = (key) =>
    key === dayKey(now) ? "Today"
      : key === dayKey(addDays(now, -1)) ? "Yesterday"
        : new Date(`${key}T12:00`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

  return (
    <section className="space-y-4">
      {days.slice(0, shown).map(([key, list]) => (
        <div key={key}>
          <h2 className="flex justify-between px-1 mb-1.5 font-bold text-slate-800">
            {name(key)}
            <span className="font-medium text-slate-500 tabular-nums">
              {list.reduce((s, r) => s + Number(r.amount), 0)} ml
            </span>
          </h2>
          <ul className="bg-white rounded-3xl divide-y divide-slate-100 overflow-hidden">
            {list.map((r) => (
              <li key={r._id}>
                <button onClick={() => onEdit(r)} data-id={r._id}
                  className="w-full min-h-[56px] px-4 flex items-center gap-3 text-left active:bg-slate-50">
                  <b className="w-16 text-blue-700 tabular-nums">{r.amount} ml</b>
                  <span className="flex-1 text-slate-700 text-sm tabular-nums">
                    {clock(r.startTime)} – {clock(r.endTime)}
                    <span className="block text-slate-500">{formatMinutes(durationMinutes(r.startTime, r.endTime))}</span>
                  </span>
                  <span className="text-sm font-semibold text-blue-700">Edit</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {days.length > shown && (
        <button onClick={() => setShown(shown + 7)}
          className="w-full min-h-[44px] font-semibold text-blue-700">Show older days</button>
      )}
    </section>
  );
}
