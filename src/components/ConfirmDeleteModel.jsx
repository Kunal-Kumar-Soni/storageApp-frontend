import DriveDialog from "./DriveDialog";
function ConfirmDeleteModal({ item, onConfirm, onCancel }) {
  if (!item) return null;

  return (
    <DriveDialog onClose={onCancel}>
      <p className="text-xs font-bold uppercase tracking-[.16em] text-rose-600">
        This action cannot be undone
      </p>
      <h2
        id="drive-dialog-title"
        className="mt-2 font-[Georgia,serif] text-[2rem] leading-[1.15] font-normal tracking-[-.045em] text-slate-900"
      >
        Delete {item.isDirectory ? "folder" : "file"}?
      </h2>
      <p className="mb-6 mt-2 text-sm leading-6 text-slate-500">
        Are you sure you want to delete the "{item.name}" {item.isDirectory ? "folder" : "file"}?
      </p>
      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <button
          className="rounded-[5px] bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700"
          onClick={() => onConfirm(item)}
        >
          Yes, Delete
        </button>
        <button
          className="rounded-[5px] px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
          autoFocus
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    </DriveDialog>
  );
}

export default ConfirmDeleteModal;
