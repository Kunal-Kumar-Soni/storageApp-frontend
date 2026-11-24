import DriveDialog from "./DriveDialog";
import { formatSize } from "../../utils/formatSize";
function DetailsPopup({ item, onClose }) {
  if (!item) return null;
  const { name, isDirectory, size, createdAt, updatedAt } = item;

  return (
    <DriveDialog onClose={onClose}>
      <p className="text-xs font-bold uppercase tracking-[.16em] text-blue-600">File information</p>
      <h2
        id="drive-dialog-title"
        className="mt-2 truncate font-[Georgia,serif] text-[2rem] leading-[1.15] font-normal tracking-[-.045em] text-slate-900"
      >
        {name}
      </h2>
      <div className="mt-5 divide-y divide-slate-100 rounded-xl border border-slate-100 text-sm">
        <div className="flex justify-between gap-4 p-3">
          <span className="font-medium text-slate-500">Name</span>
          <span className="truncate font-semibold text-slate-800">{name}</span>
        </div>
        {/* <div>
          <span className="font-semibold">Path:</span> {path}
        </div> */}
        <div className="flex justify-between gap-4 p-3">
          <span className="font-medium text-slate-500">Size</span>
          <span className="font-semibold text-slate-800">{formatSize(size)}</span>
        </div>
        <div className="flex justify-between gap-4 p-3">
          <span className="font-medium text-slate-500">Created</span>
          <span className="text-right font-semibold text-slate-800">
            {new Date(createdAt).toLocaleString()}
          </span>
        </div>
        <div className="flex justify-between gap-4 p-3">
          <span className="font-medium text-slate-500">Updated</span>
          <span className="text-right font-semibold text-slate-800">
            {new Date(updatedAt).toLocaleString()}
          </span>
        </div>
        {isDirectory && (
          <>
            {/* <div>
              <span className="font-semibold">Files:</span> {numberOfFiles}
            </div>
            <div>
              <span className="font-semibold">Folders:</span> {numberOfFolders}
            </div> */}
          </>
        )}
      </div>
      <div className="mt-6 flex justify-end">
        <button
          className="rounded-[5px] bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
          onClick={onClose}
        >
          Close
        </button>
      </div>
    </DriveDialog>
  );
}

export default DetailsPopup;
