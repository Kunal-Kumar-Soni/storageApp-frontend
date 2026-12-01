import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiFile, FiFolder, FiRotateCcw, FiTrash2 } from "react-icons/fi";
import { AccountPage } from "./AccountLayout";
import DriveDialog from "./components/DriveDialog";
import { deleteItemForever, emptyTrash, getTrash, restoreItem } from "./api/trashApi";
import { formatSize } from "../utils/formatSize";
import basketImage from "./assets/trash-basket.webp";

const rowLayout =
  "grid grid-cols-[minmax(0,1fr)] items-center gap-3 px-4 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:px-6";
const button =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md px-3 text-sm font-semibold transition-colors disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2";

function Spinner() {
  return <span aria-hidden="true" className="size-4 shrink-0 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin" />;
}

function TrashSkeleton() {
  return (
    <div aria-hidden="true" className="divide-y divide-[#dedecf]">
      {[1, 2, 3].map(row => (
        <div key={row} className={rowLayout}>
          <div className="flex items-center gap-3">
            <span className="size-10 rounded-lg bg-[#e8e8db]" />
            <div className="grid gap-2">
              <span className="h-2 w-28 rounded-full bg-[#d9ddce]" />
              <span className="h-1.5 w-16 rounded-full bg-[#e4e6db]" />
            </div>
          </div>
          <div className="hidden h-9 w-52 rounded-md bg-[#eeeee3] sm:block" />
        </div>
      ))}
    </div>
  );
}

function TrashRow({ item, action, disabled, onRestore, onDelete }) {
  const folder = item.type === "directory";
  const Icon = folder ? FiFolder : FiFile;
  return (
    <li className={`${rowLayout} ${action ? "bg-[#ecefe4]" : ""}`} aria-busy={Boolean(action)}>
      <div className="flex min-w-0 items-center gap-3">
        <span aria-hidden="true" className={`grid size-10 shrink-0 place-items-center rounded-lg border ${folder ? "border-[#ded3b9] bg-[#f0e8d5] text-[#876c39]" : "border-[#cfdacc] bg-[#e7ede2] text-[#416050]"}`}>
          <Icon className="size-5" />
        </span>
        <div className="min-w-0">
          <strong className="block text-sm font-semibold wrap-anywhere text-[#213d30]">{item.name}</strong>
          <p className="mt-0.5 text-xs leading-5 text-[#58675b]">
            {folder ? "Folder" : "File"}{Number.isFinite(item.size) && ` · ${formatSize(item.size)}`}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1 sm:gap-2">
        <button type="button" disabled={disabled} className={`${button} min-w-26 border border-[#c6d1bf] bg-[#e8eddf] text-[#294b36] enabled:hover:bg-[#dce5d3]`} onClick={onRestore}>
          {action === "restore" ? <Spinner /> : <FiRotateCcw aria-hidden="true" />}
          {action === "restore" ? "Restoring…" : "Restore"}
        </button>
        <button type="button" disabled={disabled} className={`${button} min-w-30 text-[#824535] enabled:hover:bg-[#f1e5d9]`} onClick={onDelete}>
          {action === "delete" ? <Spinner /> : <FiTrash2 aria-hidden="true" />}
          {action === "delete" ? "Deleting…" : "Delete forever"}
        </button>
      </div>
    </li>
  );
}

export default function TrashPage() {
  const [items, setItems] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(null);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const requestScope = useRef(null);
  const navigate = useNavigate();

  const load = useCallback(async (signal, completedItem) => {
    setLoading(true);
    try {
      const latest = await getTrash(signal);
      if (!signal.aborted) {
        setItems(latest);
        setError("");
      }
    } catch (err) {
      if (signal.aborted) return;
      if (err.response?.status === 401) {
        navigate("/login", { replace: true });
        return;
      }
      if (completedItem) {
        // The mutation succeeded. Keep its result even if reconciliation fails.
        setItems(previous => previous.filter(item => item !== completedItem));
        setError("The change was saved. Reload to see the latest Trash contents.");
      } else {
        setError(err.response?.data?.error || "Couldn’t load Trash.");
      }
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    const controller = new AbortController();
    requestScope.current = controller;
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  async function update(item, action) {
    if (pending || loading) return;
    const { signal } = requestScope.current;
    const deleting = action === "delete";
    setPending({ item, action });
    setError("");
    setAnnouncement(`${deleting ? "Deleting" : "Restoring"} ${item.name}…`);
    try {
      if (deleting) await deleteItemForever(item);
      else await restoreItem(item);
      if (signal.aborted) return;
      setSelected(null);
      // A restored folder can reveal more trashed items. Keep the current rows
      // until the server confirms what belongs in the list, even for the last row.
      await load(signal, item);
      if (!signal.aborted) setAnnouncement(`${item.name} ${deleting ? "permanently deleted" : "restored to your drive"}.`);
    } catch (err) {
      if (signal.aborted) return;
      if (err.response?.status === 401) navigate("/login", { replace: true });
      else setError(err.response?.data?.error || `Couldn’t ${action} this item. Please try again.`);
      setAnnouncement("");
    } finally {
      if (!signal.aborted) setPending(null);
    }
  }

  async function clearTrash() {
    if (pending || loading) return;
    const { signal } = requestScope.current;
    setPending({ action: "empty" });
    setError("");
    try {
      await emptyTrash();
      if (signal.aborted) return;
      setItems([]);
      setSelected(null);
      setAnnouncement("Trash emptied.");
    } catch (err) {
      if (signal.aborted) return;
      if (err.response?.status === 401) navigate("/login", { replace: true });
      else setError(err.response?.data?.error || "Couldn’t empty Trash. Please try again.");
    } finally {
      if (!signal.aborted) setPending(null);
    }
  }

  const emptyingAll = selected === "all";

  function closeDialog() {
    if (pending) return;
    setSelected(null);
    setError("");
  }

  const busy = loading || Boolean(pending);
  return (
    <AccountPage>
      <main className="mx-auto max-w-page pt-5 sm:pt-8">
        <header className="grid overflow-hidden rounded-lg bg-[#1c4033] text-[#fff7e6] sm:grid-cols-[minmax(0,1fr)_min(30%,20rem)]">
          <div className="self-center px-[clamp(1.5rem,4vw,3.75rem)] py-[clamp(2rem,4vw,3.75rem)]">
            <h1 className="font-[Georgia,serif] text-[clamp(3rem,5vw,4.75rem)] leading-none tracking-[-.055em]">Trash</h1>
            <p className="mt-4 max-w-[48ch] text-sm leading-6 text-[#dce4d6]">Restore deleted items to your drive or remove them permanently.</p>
          </div>
          <div className="relative hidden bg-[#d8bf96] sm:block">
            <img src={basketImage} alt="" className="absolute inset-0 size-full object-cover" width="1080" height="720" />
          </div>
        </header>

        <section aria-labelledby="trash-list-title" className="mt-6 overflow-hidden rounded-lg border border-[#d3d4c5] bg-[#f9f8f0] sm:mt-8">
          <div className="relative flex items-center justify-between gap-3 border-b border-[#d3d4c5] bg-[#eeefe4] px-4 py-4 sm:px-6">
            <div className="flex items-center gap-2">
              <h2 id="trash-list-title" className="font-[Georgia,serif] text-2xl tracking-[-.04em]">Deleted items</h2>
            {items && <span className="rounded-full border border-[#c2cbb9] px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[#47604d]">{items.length}</span>}
            </div>
            {items?.length > 0 && (
              <button type="button" disabled={busy} onClick={() => { setError(""); setSelected("all"); }}
                className={`${button} border border-[#d9c4b7] text-[#824535] enabled:hover:bg-[#f1e5d9]`}>
                <FiTrash2 aria-hidden="true" /> Empty Trash
              </button>
            )}
            {loading && items === null && <span role="status" className="text-xs text-[#546452]">Loading Trash…</span>}
            {loading && items === null && <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden"><span className="block h-full w-1/3 bg-[#b8a06b] motion-safe:animate-loading-sweep" /></span>}
          </div>

          {error && !selected && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e3d4c4] bg-[#f5ecdf] px-4 py-2 text-sm text-[#804534] sm:px-6">
              <p role="alert">{error}</p>
              <button type="button" className={button} disabled={busy} onClick={() => load(requestScope.current.signal)}>
                {loading ? <><Spinner /> Reloading…</> : "Reload"}
              </button>
            </div>
          )}
          {items === null && loading && <TrashSkeleton />}
          {items?.length > 0 && (
            <ul className="divide-y divide-[#dedecf]">
              {items.map(item => (
                <TrashRow key={`${item.type}-${item._id}`} item={item} disabled={busy}
                  action={pending?.item === item ? pending.action : null}
                  onRestore={() => update(item, "restore")}
                  onDelete={() => { setError(""); setSelected(item); }}
                />
              ))}
            </ul>
          )}
          {items?.length === 0 && !error && (
            <div className="grid min-h-48 place-content-center justify-items-center gap-4 px-4 text-center">
              <span className="grid size-12 place-items-center rounded-xl border border-[#ced6c5] bg-[#e7ecdf] text-[#46604b]"><FiTrash2 aria-hidden="true" className="size-5" /></span>
              <h3 className="font-[Georgia,serif] text-2xl tracking-[-.04em]">Your trash is empty</h3>
            </div>
          )}
        </section>
        <p role="status" className="sr-only">{announcement}</p>
        {selected && (
          <DriveDialog onClose={closeDialog} describedBy="trash-delete-description">
            <h2 id="drive-dialog-title" className="font-[Georgia,serif] text-3xl tracking-[-.045em]">{emptyingAll ? "Empty Trash?" : "Delete permanently?"}</h2>
            <p id="trash-delete-description" className="my-4 text-sm leading-6 wrap-anywhere text-[#586459]">
              {emptyingAll ? "All files and folders in Trash will be permanently deleted. This cannot be undone." : <>“{selected.name}”{selected.type === "directory" ? " and its contents" : ""} will be permanently deleted.</>}
            </p>
            {error && <p role="alert" className="mb-4 rounded-md bg-[#f5e5db] px-3 py-2 text-sm text-[#813b2d]">{error}</p>}
            <div className="flex flex-wrap justify-end gap-2 border-t border-[#d5d5c6] pt-4">
              <button type="button" autoFocus className={`${button} border border-[#c8cabe] enabled:hover:bg-[#efeee4]`} disabled={!!pending} onClick={closeDialog}>Cancel</button>
              <button type="button" className={`${button} min-w-32 bg-[#884435] text-[#fff8ed] enabled:hover:bg-[#733929]`} disabled={!!pending} onClick={emptyingAll ? clearTrash : () => update(selected, "delete")}>
                {pending ? <><Spinner /> {emptyingAll ? "Emptying…" : "Deleting…"}</> : emptyingAll ? "Empty Trash" : "Delete forever"}
              </button>
            </div>
          </DriveDialog>
        )}
      </main>
    </AccountPage>
  );
}
