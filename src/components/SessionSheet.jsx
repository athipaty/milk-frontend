import { useState } from "react";
import { checkSession, clock, dayKey } from "../utils/date";

const field = "w-full min-w-0 h-12 bg-slate-100 rounded-xl px-3 text-base text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500";
const OFFLINE = "Not saved: couldn't reach the server. Your entry is still here, so try again.";

// One sheet for adding (record = null) and editing.
export default function SessionSheet({ record, now, onSave, onDelete, onClose }) {
  const [amount, setAmount] = useState(record ? String(record.amount) : "");
  const [pickedDate, setPickedDate] = useState(record ? dayKey(record.startTime) : null);
  const [start, setStart] = useState(record ? clock(record.startTime) : "");
  const [end, setEnd] = useState(record ? clock(record.endTime) : "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const date = pickedDate ?? dayKey(now); // follows today until someone picks a date

  const run = async (action, failure) => {
    setBusy(true);
    setError("");
    try {
      await action();
      onClose();
    } catch {
      setError(failure);
      setBusy(false);
    }
  };
  const submit = (e) => {
    e.preventDefault();
    const { value, error } = checkSession({ amount, date, start, end }, new Date());
    if (error) return setError(error);
    run(() => onSave(record?._id, value), OFFLINE);
  };
  const time = (id, label, value, set) => (
    <div className="flex-1 min-w-0">
      <div className="flex justify-between items-center">
        <label htmlFor={id} className="text-sm font-medium text-slate-600">{label}</label>
        <button type="button" onClick={() => { set(clock(new Date())); if (!record) setPickedDate(null); }}
          className="min-h-[36px] px-2 text-sm font-semibold text-blue-700">Now</button>
      </div>
      <input id={id} type="time" value={value} onChange={(e) => set(e.target.value)} className={field} />
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-end" onClick={busy ? undefined : onClose}>
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Session"
        className="w-full max-w-md mx-auto bg-white rounded-t-3xl p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] space-y-3 max-h-full overflow-y-auto">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-bold text-slate-800">{record ? "Edit session" : "Log a session"}</h2>
          <button type="button" onClick={onClose} disabled={busy} className="min-h-[44px] px-2 font-semibold text-slate-500">Cancel</button>
        </div>
        <div>
          <label htmlFor="amount" className="text-sm font-medium text-slate-600">Amount (ml)</label>
          <input id="amount" type="number" inputMode="numeric" min="1" value={amount}
            onChange={(e) => setAmount(e.target.value)} className={`${field} mt-1`} />
          <div className="flex gap-2 mt-2">
            {[60, 90, 120, 150].map((n) => (
              <button type="button" key={n} onClick={() => setAmount(String(n))}
                className={`flex-1 h-11 rounded-xl font-semibold ${Number(amount) === n ? "bg-blue-600 text-white" : "bg-blue-50 text-blue-700"}`}>{n}</button>
            ))}
          </div>
        </div>
        <div className="flex gap-3">
          {time("start", "Start", start, setStart)}
          {time("end", "End", end, setEnd)}
        </div>
        <div>
          <label htmlFor="date" className="text-sm font-medium text-slate-600">Start date</label>
          <input id="date" type="date" value={date} max={dayKey(now)} onChange={(e) => setPickedDate(e.target.value)} className={`${field} mt-1`} />
        </div>
        {error && <p role="alert" className="bg-red-50 text-red-700 rounded-xl p-3 text-sm font-medium">{error}</p>}
        {confirming ? (
          <div className="flex gap-2">
            <button type="button" disabled={busy} onClick={() => setConfirming(false)}
              className="flex-1 h-12 rounded-xl bg-slate-100 font-semibold text-slate-700">Keep it</button>
            <button type="button" disabled={busy}
              onClick={() => run(() => onDelete(record._id), "Not deleted: couldn't reach the server. Try again.")}
              className="flex-1 h-12 rounded-xl bg-red-600 text-white font-bold disabled:opacity-60">{busy ? "Deleting…" : "Yes, delete"}</button>
          </div>
        ) : (
          <div className="flex gap-2">
            {record && <button type="button" disabled={busy} onClick={() => setConfirming(true)}
              className="h-12 px-4 rounded-xl bg-red-50 text-red-700 font-semibold">Delete</button>}
            <button type="submit" disabled={busy}
              className="flex-1 h-12 rounded-xl bg-blue-600 text-white font-bold disabled:opacity-60">{busy ? "Saving…" : "Save"}</button>
          </div>
        )}
      </form>
    </div>
  );
}
