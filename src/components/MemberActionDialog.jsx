import { FiLoader, FiLogOut, FiTrash2 } from "react-icons/fi";
import DriveDialog from "./DriveDialog";

export default function MemberActionDialog({ selection, isSelf, busy, error, onCancel, onConfirm }) {
  const { user, action } = selection;
  const deleting = action === "delete";
  const Icon = deleting ? FiTrash2 : FiLogOut;
  const title = deleting ? "Delete account" : isSelf ? "Log out" : "Log out member";
  const description = deleting
    ? "This removes the member from the directory and ends their active sessions."
    : isSelf
      ? "You’ll be signed out on every device, including this one."
      : "This signs the member out on every device. They can sign in again.";

  return (
    <DriveDialog onClose={onCancel} describedBy="member-action-description member-action-identity">
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className={`grid size-10 shrink-0 place-items-center rounded-xl border ${deleting ? "border-[#e5cfc0] bg-[#f3e6db] text-[#914830]" : "border-[#cbd5c4] bg-[#e8ecdf] text-[#345641]"}`}>
          <Icon className="size-5" />
        </span>
        <h2 id="drive-dialog-title" className="font-[Georgia,serif] text-[clamp(1.65rem,4vw,2.1rem)] leading-tight tracking-[-.045em]">
          {title}?
        </h2>
      </div>
      <p id="member-action-description" className="mt-4 text-sm leading-6 text-[#536257]">{description}</p>
      <div id="member-action-identity" className="my-5 flex items-center gap-3 rounded-lg border border-[#dddacb] bg-[#f1efe5] px-4 py-3">
        <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-[#e1e5d5] font-[Georgia,serif] text-xl text-[#34503c] uppercase italic">
          {(user.name || user.email || "?").trim().slice(0, 1)}
        </span>
        <div className="min-w-0 wrap-anywhere">
          <strong className="block text-sm font-semibold">{user.name}</strong>
          <span className="text-xs leading-5 text-[#576359]">{user.email}</span>
        </div>
      </div>
      {error && <p role="alert" className="mb-4 rounded-md bg-[#f5e5db] px-3 py-2 text-sm text-[#813b2d]">{error}</p>}
      <div className="flex flex-wrap justify-end gap-2 border-t border-[#dad8c9] pt-4">
        <button type="button" autoFocus onClick={onCancel} disabled={busy} className="min-h-11 cursor-pointer rounded-md border border-[#c8cabe] px-4 text-sm font-semibold enabled:hover:bg-[#efeee4] disabled:cursor-default disabled:opacity-60">
          Cancel
        </button>
        <button type="button" onClick={onConfirm} disabled={busy} className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold text-[#fffbf1] disabled:cursor-wait ${deleting ? "bg-[#8b4433] enabled:hover:bg-[#733626]" : "bg-[#244737] enabled:hover:bg-[#17392c]"}`}>
          {busy && <FiLoader aria-hidden="true" className="size-4 motion-safe:animate-spin" />}
          {busy ? (deleting ? "Deleting…" : "Logging out…") : title}
        </button>
      </div>
    </DriveDialog>
  );
}
