import DriveDialog from "./DriveDialog";
import { useEffect, useRef } from "react";

function RenameModal({ renameType, renameValue, setRenameValue, onClose, onRenameSubmit }) {
  const inputRef = useRef(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
      const dotIndex = renameValue.lastIndexOf(".");
      if (dotIndex > 0) {
        inputRef.current.setSelectionRange(0, dotIndex);
      } else {
        inputRef.current.select();
      }
    }
  }, []);

  return (
    <DriveDialog onClose={onClose}>
      <h2
        id="drive-dialog-title"
        className="mt-2 font-[Georgia,serif] text-[2rem] leading-[1.15] font-normal tracking-[-.045em] text-slate-900"
      >
        Rename {renameType === "file" ? "File" : "Folder"}
      </h2>
      <form onSubmit={onRenameSubmit}>
        <input
          ref={inputRef}
          aria-label="New name"
          type="text"
          className="mt-5 w-full rounded-sm bg-[#fffdf8] border border-slate-200 px-3 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          placeholder="Enter new name"
          value={renameValue}
          onChange={(e) => setRenameValue(e.target.value)}
        />
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            className="rounded-[5px] bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            type="submit"
          >
            Save
          </button>
          <button
            className="rounded-[5px] px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
            type="button"
            onClick={onClose}
          >
            Cancel
          </button>
        </div>
      </form>
    </DriveDialog>
  );
}

export default RenameModal;
