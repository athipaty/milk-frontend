import { useState } from "react";
import useMilk from "../hooks/useMilk";
import useNow from "../hooks/useNow";
import Summary from "../components/Summary";
import Week from "../components/Week";
import TimeOfDayChart from "../components/TimeOfDayChart";
import History from "../components/History";
import SessionSheet from "../components/SessionSheet";

export default function App() {
  const { records, error, reload, save, remove } = useMilk();
  const now = useNow();
  const [sheet, setSheet] = useState(null); // null, "new" or a record

  return (
    <div className="min-h-screen bg-slate-100 pb-28">
      <header className="bg-white px-4 py-3">
        <h1 className="max-w-md mx-auto text-lg font-bold text-slate-800">🍼 Milk Tracker</h1>
      </header>
      <main className="max-w-md mx-auto px-4 pt-4 space-y-4">
        {error && (
          <div role="alert" className="bg-red-50 text-red-700 rounded-2xl p-3 text-sm font-medium flex items-center gap-2">
            <span className="flex-1">{records ? "Couldn't refresh. Showing the last loaded records." : "Couldn't load your records."}</span>
            <button onClick={reload} className="min-h-[44px] px-3 font-bold">Try again</button>
          </div>
        )}
        <Summary records={records} now={now} />
        {!records && !error && (
          <p role="status" className="bg-white rounded-3xl p-5 text-slate-600 text-center">
            Loading your records… The server can take up to a minute to wake up.
          </p>
        )}
        {records?.length === 0 && <p className="py-8 text-center text-slate-500">No sessions yet. Log your first one below.</p>}
        {records?.length > 0 && (
          <>
            <History records={records} now={now} onEdit={setSheet} />
            <Week records={records} now={now} />
            <TimeOfDayChart records={records} />
          </>
        )}
      </main>
      <div className="fixed bottom-0 inset-x-0 z-20 bg-white border-t border-slate-200 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <button id="log" onClick={() => setSheet("new")}
          className="block w-full max-w-md mx-auto h-12 rounded-xl bg-blue-600 text-white font-bold">＋ Log a session</button>
      </div>
      {sheet && (
        <SessionSheet key={sheet._id ?? "new"} record={sheet === "new" ? null : sheet} now={now}
          onSave={save} onDelete={remove} onClose={() => setSheet(null)} />
      )}
    </div>
  );
}
