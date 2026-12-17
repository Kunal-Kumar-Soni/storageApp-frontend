import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiClock,
  FiFile,
  FiFolder,
  FiMoreHorizontal,
  FiRotateCcw,
  FiTrash2,
} from "react-icons/fi";
import { AccountPage } from "./AccountLayout";
import { ActionMenu, menuAction } from "./components/ContextMenu";
import DriveDialog from "./components/DriveDialog";
import { deleteItemForever, emptyTrash, getTrash, restoreItem } from "./api/trashApi";
import { formatSize } from "../utils/formatSize";
import basketImage from "./assets/trash-basket.webp";

const listPadding = "pr-2 pl-4 max-[360px]:pr-1 max-[360px]:pl-3 sm:px-6";
const rowLayout = `${listPadding} grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 py-4 max-[370px]:gap-x-1.5 md:grid-cols-[auto_minmax(0,1fr)_auto_auto] md:gap-x-4`;
const countdownPosition = "md:col-start-3 md:row-span-2 md:row-start-1 md:min-w-28";
const actionsPosition = "col-start-3 row-span-2 row-start-1 md:col-start-4";
const button =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md px-3 text-sm font-semibold transition-colors disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2";

function Spinner() {
  return (
    <span
      aria-hidden="true"
      className="size-4 shrink-0 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin"
    />
  );
}

function TrashSkeleton() {
  return (
    <div aria-hidden="true" className="divide-y divide-[#dedecf]">
      {[1, 2, 3].map((row) => (
        <div key={row} className={rowLayout}>
          <span className="row-span-2 size-10 rounded-lg bg-[#e8e8db] max-[360px]:size-8" />
          <span className="h-2 w-28 max-w-full rounded-full bg-[#d9ddce]" />
          <div className="flex gap-3 md:contents">
            <span className="h-1.5 w-16 rounded-full bg-[#e4e6db]" />
            <span className={`${countdownPosition} h-2 w-20 rounded-full bg-[#e4e6db]`} />
          </div>
          <div className={`${actionsPosition} size-11 rounded-full bg-[#eeeee3] md:size-9`} />
        </div>
      ))}
    </div>
  );
}

const dayMs = 24 * 60 * 60 * 1000;
const retentionDays = 30;

function daysUntilCleanup(item, now) {
  const expiry = item.expiresAt
    ? Date.parse(item.expiresAt)
    : Date.parse(item.deletedAt) + retentionDays * dayMs;
  if (!Number.isFinite(expiry)) return null;
  // Cleanup runs at the first midnight IST on or after expiry.
  const istOffset = 330 * 60 * 1000;
  const cleanupAt = Math.ceil((expiry + istOffset) / dayMs) * dayMs - istOffset;
  // Exclude the cleanup midnight itself: an item due tonight has 0 days left.
  const daysLeft = Math.ceil((cleanupAt - now) / dayMs) - 1;
  return Math.min(retentionDays, Math.max(0, daysLeft));
}

function TrashRow({ item, now, action, disabled, onRestore, onDelete }) {
  const [actionsOpen, setActionsOpen] = useState(false);
  const actionsRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    if (!actionsOpen) return;
    function dismissOutside(event) {
      if (!actionsRef.current?.contains(event.target)) setActionsOpen(false);
    }
    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("focusin", dismissOutside);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("focusin", dismissOutside);
    };
  }, [actionsOpen]);

  const days = daysUntilCleanup(item, now);
  const folder = item.type === "directory";
  const Icon = folder ? FiFolder : FiFile;
  const type = folder ? "Folder" : "File";
  const size = Number.isFinite(item.size) ? formatSize(item.size) : null;
  return (
    <li
      className={`${rowLayout} last:rounded-b-[7px] ${action ? "bg-[#ecefe4]" : ""}`}
      aria-busy={Boolean(action)}
      onContextMenu={(event) => {
        if (disabled) return;
        event.preventDefault();
        triggerRef.current.focus({ preventScroll: true });
        setActionsOpen(true);
      }}
    >
      <span
        aria-hidden="true"
        className={`row-span-2 grid size-10 place-items-center rounded-lg border max-[360px]:size-8 ${folder ? "border-[#ded3b9] bg-[#f0e8d5] text-[#876c39]" : "border-[#cfdacc] bg-[#e7ede2] text-[#416050]"}`}
      >
        <Icon className="size-5" />
      </span>
      <strong className="text-[15px] leading-5 font-semibold wrap-anywhere text-[#213d30] max-md:truncate md:text-sm">
        {item.name}
      </strong>
      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 max-[340px]:gap-x-2 md:contents">
        <p className="col-start-2 row-start-2 text-xs leading-5 whitespace-nowrap text-[#58675b] max-[360px]:text-[11px]">
          <span className={size ? "max-md:sr-only" : undefined}>{type}{size && " · "}</span>
          {size}
        </p>
        {days !== null && (
          <span className={`${countdownPosition} flex items-center whitespace-nowrap md:h-6 md:border-r md:border-[#d8dacb] md:pr-4`}>
            {days === 0 ? (
              <span className="inline-flex min-h-5 items-center gap-1 rounded-full bg-[#f9e2db] px-2 py-0.5 text-xs font-bold text-[#982f22] ring-1 ring-[#e9b6a8] ring-inset max-[360px]:gap-0.5 max-[360px]:px-1 max-[390px]:px-1.5 max-[390px]:text-[11px] max-[390px]:tracking-tight md:gap-1.5 md:px-2.5 md:py-1">
                <FiClock className="size-3.5 shrink-0 max-[390px]:size-3" aria-hidden="true" />
                <span className="leading-4 max-[390px]:relative max-[390px]:top-[0.5px] max-[390px]:[text-box:trim-both_cap_alphabetic]">
                  Deletes tonight
                </span>
              </span>
            ) : (
              <span className={`inline-flex items-center gap-1 text-xs font-medium tabular-nums md:gap-1.5 md:text-[13px] ${days <= 3 ? "text-[#91452e]" : "text-[#58675b]"}`}>
                <FiClock className="size-3 md:size-3.5" aria-hidden="true" />
                {`${days} ${days === 1 ? "day" : "days"} left`}
              </span>
            )}
          </span>
        )}
      </div>
      <div
        ref={actionsRef}
        className={`${actionsPosition} relative -my-3 py-3`}
        onKeyDown={(event) => {
          if (event.key === "Escape" && actionsOpen) {
            setActionsOpen(false);
            triggerRef.current.focus();
          }
        }}
      >
        <button
          ref={triggerRef}
          type="button"
          className="grid size-11 cursor-pointer place-items-center rounded-full text-[#325346] enabled:hover:bg-[#d9dece] disabled:cursor-default aria-expanded:outline-2 aria-expanded:outline-offset-2 aria-expanded:outline-[#40866c] md:size-9 md:aria-expanded:outline-3 md:aria-expanded:outline-offset-3"
          aria-label={`Actions for ${item.name}`}
          aria-expanded={actionsOpen}
          disabled={disabled}
          onClick={() => setActionsOpen((open) => !open)}
        >
          {action ? <Spinner /> : <FiMoreHorizontal aria-hidden="true" />}
        </button>
        {actionsOpen && (
          <ActionMenu name={item.name}>
            <button
              type="button"
              className={menuAction}
              disabled={disabled}
              onClick={() => {
                setActionsOpen(false);
                onRestore();
              }}
            >
              <FiRotateCcw aria-hidden="true" /> Restore
            </button>
            <button
              type="button"
              className={`${menuAction} text-[#8e3a33]`}
              disabled={disabled}
              onClick={() => {
                setActionsOpen(false);
                triggerRef.current.focus();
                onDelete();
              }}
            >
              <FiTrash2 aria-hidden="true" /> Delete forever
            </button>
          </ActionMenu>
        )}
      </div>
    </li>
  );
}

export default function TrashPage() {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const refreshClock = () => setNow(Date.now());
    const timer = window.setInterval(refreshClock, 60_000);
    window.addEventListener("focus", refreshClock);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refreshClock);
    };
  }, []);

  const [items, setItems] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(null);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const requestScope = useRef(null);
  const navigate = useNavigate();

  const load = useCallback(
    async (signal, completedItem) => {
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
          setItems((previous) => previous.filter((item) => item !== completedItem));
          setError("The change was saved. Reload to see the latest Trash contents.");
        } else {
          setError(err.response?.data?.error || "Couldn’t load Trash.");
        }
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    },
    [navigate],
  );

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
      if (!signal.aborted)
        setAnnouncement(
          `${item.name} ${deleting ? "permanently deleted" : "restored to your drive"}.`,
        );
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
            <h1 className="font-[Georgia,serif] text-[clamp(3rem,5vw,4.75rem)] leading-none tracking-[-.055em]">
              Trash
            </h1>
            <p className="mt-4 max-w-[48ch] text-sm leading-6 text-[#dce4d6]">
              Restore deleted items to your drive or remove them permanently.
            </p>
          </div>
          <div className="relative hidden bg-[#d8bf96] sm:block">
            <img
              src={basketImage}
              alt=""
              className="absolute inset-0 size-full object-cover"
              width="1080"
              height="720"
            />
          </div>
        </header>

        <section
          aria-labelledby="trash-list-title"
          className="mt-6 rounded-lg border border-[#d3d4c5] bg-[#f9f8f0] sm:mt-8"
        >
          <div className={`${listPadding} relative flex items-center justify-between gap-2 rounded-t-[7px] border-b border-[#d3d4c5] bg-[#eeefe4] py-2 md:py-4`}>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <h2 id="trash-list-title" className="font-[Georgia,serif] text-xl tracking-[-.04em] max-[360px]:text-lg sm:text-2xl">
                Deleted items
              </h2>
              {items && (
                <span className="rounded-full border border-[#c2cbb9] px-1.5 py-0.5 text-xs font-semibold tabular-nums text-[#47604d] md:px-2.5">
                  {items.length}
                </span>
              )}
            </div>
            {items?.length > 0 && (
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setError("");
                  setSelected("all");
                }}
                className={`${button} border-[#d9c4b7] text-[#824535] enabled:hover:bg-[#f1e5d9] max-md:gap-1.5 max-md:px-2 max-md:text-[13px] md:border`}
              >
                <FiTrash2 aria-hidden="true" /> Empty Trash
              </button>
            )}
            {loading && items === null && (
              <span role="status" className="text-xs text-[#546452]">
                Loading Trash…
              </span>
            )}
            {loading && items === null && (
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden"
              >
                <span className="block h-full w-1/3 bg-[#b8a06b] motion-safe:animate-loading-sweep" />
              </span>
            )}
          </div>

          {error && !selected && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e3d4c4] bg-[#f5ecdf] px-4 py-2 text-sm text-[#804534] sm:px-6">
              <p role="alert">{error}</p>
              <button
                type="button"
                className={button}
                disabled={busy}
                onClick={() => load(requestScope.current.signal)}
              >
                {loading ? (
                  <>
                    <Spinner /> Reloading…
                  </>
                ) : (
                  "Reload"
                )}
              </button>
            </div>
          )}
          {items === null && loading && <TrashSkeleton />}
          {items?.length > 0 && (
            <ul className="divide-y divide-[#dedecf]">
              {items.map((item) => (
                <TrashRow
                  key={`${item.type}-${item._id}`}
                  item={item}
                  now={now}
                  disabled={busy}
                  action={pending?.item === item ? pending.action : null}
                  onRestore={() => update(item, "restore")}
                  onDelete={() => {
                    setError("");
                    setSelected(item);
                  }}
                />
              ))}
            </ul>
          )}
          {items?.length === 0 && !error && (
            <div className="grid min-h-48 place-content-center justify-items-center gap-4 px-4 text-center">
              <span className="grid size-12 place-items-center rounded-xl border border-[#ced6c5] bg-[#e7ecdf] text-[#46604b]">
                <FiTrash2 aria-hidden="true" className="size-5" />
              </span>
              <h3 className="font-[Georgia,serif] text-2xl tracking-[-.04em]">
                Your trash is empty
              </h3>
            </div>
          )}
        </section>
        <p role="status" className="sr-only">
          {announcement}
        </p>
        {selected && (
          <DriveDialog onClose={closeDialog} describedBy="trash-delete-description">
            <h2
              id="drive-dialog-title"
              className="font-[Georgia,serif] text-3xl tracking-[-.045em]"
            >
              {emptyingAll ? "Empty Trash?" : "Delete permanently?"}
            </h2>
            <p
              id="trash-delete-description"
              className="my-4 text-sm leading-6 wrap-anywhere text-[#586459]"
            >
              {emptyingAll ? (
                "All files and folders in Trash will be permanently deleted. This cannot be undone."
              ) : (
                <>
                  “{selected.name}”{selected.type === "directory" ? " and its contents" : ""} will
                  be permanently deleted.
                </>
              )}
            </p>
            {error && (
              <p
                role="alert"
                className="mb-4 rounded-md bg-[#f5e5db] px-3 py-2 text-sm text-[#813b2d]"
              >
                {error}
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-2 border-t border-[#d5d5c6] pt-4">
              <button
                type="button"
                autoFocus
                className={`${button} border border-[#c8cabe] enabled:hover:bg-[#efeee4]`}
                disabled={!!pending}
                onClick={closeDialog}
              >
                Cancel
              </button>
              <button
                type="button"
                className={`${button} min-w-32 bg-[#884435] text-[#fff8ed] enabled:hover:bg-[#733929]`}
                disabled={!!pending}
                onClick={emptyingAll ? clearTrash : () => update(selected, "delete")}
              >
                {pending ? (
                  <>
                    <Spinner /> {emptyingAll ? "Emptying…" : "Deleting…"}
                  </>
                ) : emptyingAll ? (
                  "Empty Trash"
                ) : (
                  "Delete forever"
                )}
              </button>
            </div>
          </DriveDialog>
        )}
      </main>
    </AccountPage>
  );
}
