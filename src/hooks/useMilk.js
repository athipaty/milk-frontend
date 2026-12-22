import { useCallback, useEffect, useRef, useState } from "react";
import { fetchMilk, createMilk, updateMilk, deleteMilk } from "../api/milkApi";

const newestFirst = (list) =>
  [...list].sort((a, b) => new Date(b.startTime) - new Date(a.startTime));

export default function useMilk() {
  const [records, setRecords] = useState(null); // null = not loaded yet
  const [error, setError] = useState(false);

  const changes = useRef(0);

  const reload = useCallback(() => {
    const before = changes.current;
    return fetchMilk().then(
      ({ data }) => {
        // Something was saved while this was loading, so this list is out of date.
        // The save starts its own reload.
        if (before !== changes.current) return;
        setRecords(newestFirst(data || []));
        setError(false);
      },
      () => setError(true)
    );
  }, []);

  useEffect(() => {
    reload();
    const onVisible = () => document.visibilityState === "visible" && reload();
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [reload]);

  // Both reject on failure, so the form can stay open and say so.
  const save = async (id, value) => {
    const { data } = id
      ? await updateMilk(id, value)
      : await createMilk({ ...value, type: "breast" });
    if (!data) throw new Error("Record no longer exists");
    changes.current++;
    setRecords((list) => list && newestFirst([...list.filter((r) => r._id !== data._id), data]));
    reload();
  };
  const remove = async (id) => {
    await deleteMilk(id);
    changes.current++;
    setRecords((list) => list && list.filter((r) => r._id !== id));
    reload();
  };

  return { records, error, reload, save, remove };
}
